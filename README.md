# Jellyfin Settings Search

Find settings in Jellyfin Web by page title, field label, or property name. Click **Find settings** in the Dashboard or press **Ctrl+K** or **⌘K**. Type a search, use the arrow keys to select a result, and press Enter to open it. Escape closes the search.

Try `hardware acceleration`, `subtitles`, or `LongPress2xEnabled`. Field results open the page and highlight the control when it is available. For the long-press setting, **Jellyfin Enhanced · Personal** opens your toggle, and **Jellyfin Enhanced** opens the admin default under Playback.

## Install

This script targets **Jellyfin Web 12.4** and was developed with **JavaScript Injector 4.1**. The Jellyfin Enhanced integration targets **Enhanced 12.18** and is optional. The palette uses the current Jellyfin admin session. It runs in a web browser and requires one with native dialog support.

1. Install [JavaScript Injector](https://github.com/n00bcodr/Jellyfin-JavaScript-Injector#-installation).
2. Download `settings-search.js` from the [latest release](https://github.com/gl0wa/jellyfin-settings-search/releases/latest).
3. In **Dashboard → Plugins → JavaScript Injector**, choose **Add Script** and paste the downloaded file into the JavaScript code editor.
4. Name it **Jellyfin Settings Search**. Enable **Enabled** and **Requires authentication**, leave **Script URL** empty, and save.
5. Reload Jellyfin Web as an administrator. The script takes effect without a server restart.

To update or roll back, replace the inline code with the script from the release you want. To remove it, disable or delete the script in JavaScript Injector and reload open Jellyfin Web tabs.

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

The browser suite uses a local fixture for Jellyfin's Web APIs and the Enhanced controls. Changes to live Jellyfin versions or plugins should also be checked in a fresh browser session.

## License

[GNU GPL version 3](LICENSE). See [third-party attribution](NOTICE.md) for the Jellyfin Enhanced field catalog.
