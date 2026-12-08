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
    private static readonly Guid InjectorId = Guid.Parse("f5a34f7b-2e8a-4e6a-a722-3a216a81b374");

    // Restarting from the dashboard reloads plugins in the same process, so older copies of
    // Injector's assembly stay loaded with a disposed service provider. Use the one Jellyfin
    // loaded for the current Injector plugin, falling back to the most recently loaded copy.
    private Type? FindInjectorInterface() => (plugins.Plugins
            .FirstOrDefault(plugin => plugin.Id == InjectorId && plugin.Instance is not null)?.Instance!.GetType().Assembly
        ?? AppDomain.CurrentDomain.GetAssemblies().LastOrDefault(assembly => assembly.GetName().Name == InjectorAssembly))?
        .GetType(InjectorAssembly + ".PluginInterface");

    public Task StartAsync(CancellationToken cancellationToken)
    {
        if (plugins.GetPlugin(Plugin.PluginId, Plugin.PluginVersion)?.IsEnabledAndSupported != true)
        {
            return Task.CompletedTask;
        }

        try
        {
            var register = FindInjectorInterface()?.GetMethods(BindingFlags.Public | BindingFlags.Static)
                .SingleOrDefault(method => method.Name == "RegisterScript" && method.ReturnType == typeof(bool) &&
                    method.GetParameters() is [{ ParameterType.Name: "JObject" }]);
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
            var parse = register.GetParameters()[0].ParameterType.GetMethod("Parse", BindingFlags.Public | BindingFlags.Static, [typeof(string)]);
            if (parse?.Invoke(null, [json]) is not { } payload || register.Invoke(null, [payload]) is not true)
            {
                logger.LogWarning("JavaScript Injector rejected the Settings Search script registration.");
            }
            else
            {
                logger.LogInformation("Registered Settings Search with JavaScript Injector.");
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
            var unregister = FindInjectorInterface()?.GetMethod("UnregisterScript", BindingFlags.Public | BindingFlags.Static, [typeof(string)]);
            if (unregister is null)
            {
                logger.LogWarning("JavaScript Injector was not found; remove the Settings Search entry from it manually if it remains.");
            }
            else if (unregister.Invoke(null, [ScriptId]) is not true)
            {
                logger.LogWarning("JavaScript Injector did not remove the Settings Search script.");
            }
        }
        catch (Exception exception)
        {
            logger.LogWarning(exception, "Settings Search could not unregister from JavaScript Injector.");
        }
    }
}
