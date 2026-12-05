using MediaBrowser.Common.Api;
using MediaBrowser.Common.Plugins;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Jellyfin.Plugin.SettingsSearch;

[ApiController]
[Route("SettingsSearch")]
[Authorize(Policy = Policies.RequiresElevation)]
public sealed class ScriptController(IPluginManager plugins) : ControllerBase
{
    [HttpGet("script.js")]
    [ResponseCache(NoStore = true, Location = ResponseCacheLocation.None)]
    public IActionResult GetScript()
    {
        if (plugins.GetPlugin(Plugin.PluginId, Plugin.PluginVersion)?.IsEnabledAndSupported != true)
        {
            return NotFound();
        }

        return File(
            typeof(Plugin).Assembly.GetManifestResourceStream("Jellyfin.Plugin.SettingsSearch.settings-search.js")!,
            "application/javascript");
    }
}
