using MediaBrowser.Common.Plugins;

namespace Jellyfin.Plugin.SettingsSearch;

public sealed class Plugin : BasePlugin
{
    public static readonly Guid PluginId = Guid.Parse("066becde-e417-4290-a769-8731c85974c0");
    public static readonly Version PluginVersion = typeof(Plugin).Assembly.GetName().Version!;
    public const string PluginName = "Jellyfin Settings Search";

    private readonly InjectorRegistration _registration;

    public Plugin(InjectorRegistration registration)
    {
        _registration = registration;
        var assembly = typeof(Plugin).Assembly;
        SetAttributes(assembly.Location, Path.GetDirectoryName(assembly.Location)!, PluginVersion);
    }

    public override Guid Id => PluginId;
    public override string Name => PluginName;
    public override string Description => "Find settings in Jellyfin Web by page, field label, or property name.";

    public override void OnUninstalling() => _registration.Unregister();
}
