# Jellyfin Settings Search

Find settings in Jellyfin Web by page title, field label, or property name. Click **Find settings** in the Dashboard or press **Ctrl+K** or **⌘K**. Type a search, use the arrow keys to select a result, and press Enter to open it. Escape closes the search.

Try `hardware acceleration`, `subtitles`, or `LongPress2xEnabled`. Field results open the page and highlight the control when it is available. For the long-press setting, **Jellyfin Enhanced · Personal** opens your toggle, and **Jellyfin Enhanced** opens the admin default under Playback.

## Install from the Jellyfin Plugin Catalog

The server plugin targets **Jellyfin 12.4** and requires **JavaScript Injector 4.1 or later**. The Jellyfin Enhanced integration is optional and targets Enhanced 12.18. The palette is for administrators using Jellyfin Web in a browser with native dialog support.

1. Install [JavaScript Injector](https://github.com/n00bcodr/Jellyfin-JavaScript-Injector#-installation).
2. In **Dashboard → Plugins → Repositories**, add a repository called **Jellyfin Settings Search** with this URL.

   ```text
   https://raw.githubusercontent.com/gl0wa/jellyfin-settings-search/main/manifest.json
   ```

3. Open **Catalog** and install **Jellyfin Settings Search**.
4. If you previously added **Jellyfin Settings Search** as a custom script in JavaScript Injector, disable that custom entry so the catalog version can take over.
5. Restart Jellyfin once, then reload Jellyfin Web as an administrator.

Manage updates and uninstall from **Dashboard → Plugins**. The plugin registers its browser script with JavaScript Injector automatically.

### Install as an inline script

The [latest release](https://github.com/gl0wa/jellyfin-settings-search/releases/latest) also includes `settings-search.js` for manual installation. In **Dashboard → Plugins → JavaScript Injector**, add or edit a custom script called **Jellyfin Settings Search** and paste the downloaded code. Enable **Enabled** and **Requires authentication**, leave **Script URL** empty, and save. Reload Jellyfin Web. Updating or removing the inline script takes effect on browser reload.

## Search coverage

- Dashboard page names and keywords work immediately. Opening the palette on a dashboard page adds that page's rendered fields to the in-memory index.
- Plugin page names and labeled controls found in their configuration markup are indexed automatically. Controls rendered dynamically by a plugin can be indexed by opening the palette on its page.
- The bundled, English-language Jellyfin Enhanced catalog makes fields searchable before visiting the plugin. If the destination control is gated by a prerequisite setting, the result opens its page.

Search uses Jellyfin's configuration-page endpoints and reads labels and field identifiers. Search queries stay in the browser. The script sends no analytics and does not change settings when you open a search result.

## Development

```sh
npm ci
npx playwright install --with-deps --only-shell chromium
npm test
```

Build the server plugin with the .NET SDK in `global.json`.

```sh
dotnet restore plugin/Jellyfin.Plugin.SettingsSearch.csproj --locked-mode
dotnet build plugin/Jellyfin.Plugin.SettingsSearch.csproj --no-restore -c Release
python3 scripts/package-plugin.py dist/Jellyfin.Plugin.SettingsSearch.zip
```

The browser suite uses a local fixture for Jellyfin's Web APIs and the Enhanced controls. Changes to live Jellyfin versions or plugins should also be checked in a fresh browser session.

## License

[GNU GPL version 3](LICENSE). See [third-party attribution](NOTICE.md) for the Jellyfin Enhanced field catalog.
