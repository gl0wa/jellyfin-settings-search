using System.Reflection;
using System.Text.Json;
using MediaBrowser.Common.Plugins;
using MediaBrowser.Controller;
using MediaBrowser.Controller.Plugins;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;

namespace Jellyfin.Plugin.SettingsSearch;

public sealed class PluginServices : IPluginServiceRegistrator
{
    public void RegisterServices(IServiceCollection services, IServerApplicationHost applicationHost)
    {
        services.AddSingleton<InjectorRegistration>();
        services.AddHostedService<InjectorRegistration>(services => services.GetRequiredService<InjectorRegistration>());
    }
}

public sealed class InjectorRegistration(IPluginManager plugins, ILogger<InjectorRegistration> logger) : IHostedService
{
    private const string InjectorAssembly = "Jellyfin.Plugin.JavaScriptInjector";
    private const string ScriptId = "gl0wa.jellyfin-settings-search";

    private static Type? FindInjectorInterface() => AppDomain.CurrentDomain.GetAssemblies()
        .FirstOrDefault(assembly => assembly.GetName().Name == InjectorAssembly)?
        .GetType(InjectorAssembly + ".PluginInterface");

    public Task StartAsync(CancellationToken cancellationToken)
    {
        if (plugins.GetPlugin(Plugin.PluginId, Plugin.PluginVersion)?.IsEnabledAndSupported != true)
        {
            return Task.CompletedTask;
        }

        try
        {
            var register = FindInjectorInterface()?.GetMethod("RegisterScript");
            if (register is null)
            {
                logger.LogWarning("Settings Search requires JavaScript Injector 4.1 or later. Install it and restart Jellyfin.");
                return Task.CompletedTask;
            }

            using var reader = new StreamReader(typeof(Plugin).Assembly
                .GetManifestResourceStream("Jellyfin.Plugin.SettingsSearch.load-settings-search.js")!);
            var json = JsonSerializer.Serialize(new
            {
                id = ScriptId,
                name = Plugin.PluginName,
                script = reader.ReadToEnd(),
                enabled = true,
                requiresAuthentication = true,
                pluginId = Plugin.PluginId.ToString(),
                pluginName = Plugin.PluginName,
                pluginVersion = Plugin.PluginVersion.ToString()
            });

            // Use Injector's JObject type from its own assembly load context.
            var parse = register.GetParameters()[0].ParameterType.GetMethod("Parse", [typeof(string)]);
            if (parse?.Invoke(null, [json]) is not { } payload || register.Invoke(null, [payload]) is not true)
            {
                logger.LogWarning("JavaScript Injector could not register Settings Search.");
            }
        }
        catch (Exception exception)
        {
            logger.LogWarning(exception, "Settings Search could not register with JavaScript Injector.");
        }

        return Task.CompletedTask;
    }

    public Task StopAsync(CancellationToken cancellationToken) => Task.CompletedTask;

    public void Unregister()
    {
        try
        {
            FindInjectorInterface()?.GetMethod("UnregisterScript")?.Invoke(null, [ScriptId]);
        }
        catch (Exception exception)
        {
            logger.LogWarning(exception, "Settings Search could not unregister from JavaScript Injector.");
        }
    }
}
