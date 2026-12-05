# Jellyfin Settings Search

[![Test](https://github.com/gl0wa/jellyfin-settings-search/actions/workflows/test.yml/badge.svg)](https://github.com/gl0wa/jellyfin-settings-search/actions/workflows/test.yml)
[![Latest release](https://img.shields.io/github/v/release/gl0wa/jellyfin-settings-search)](https://github.com/gl0wa/jellyfin-settings-search/releases/latest)
![Jellyfin 12](https://img.shields.io/badge/Jellyfin-12.x-00a4dc)
[![License: GPL-3.0](https://img.shields.io/badge/license-GPL--3.0-blue)](LICENSE)

A command palette for the Jellyfin admin dashboard. Press **Ctrl+K** (**⌘K** on a Mac), type what you are looking for, and jump straight to the setting. The matching control is scrolled into view and highlighted.

![Typing "hw accel" and "paralel scan" in the palette, then landing on the highlighted setting](images/demo.gif)

- **Every dashboard setting, before you visit it.** Around 120 fields from Jellyfin's own dashboard pages, such as *Parallel library scan tasks limit*, *Known proxies* and *Tone mapping mode*, are bundled.
- **Plugin settings too.** Configuration pages of installed plugins are indexed automatically. [Jellyfin Enhanced](https://github.com/n00bcodr/Jellyfin-Enhanced) gets a bundled catalog of its roughly 300 settings, with the section each one lives in.
- **Forgiving search.** Typos (`trancoding`), abbreviations (`hw accel`, `hdr`, `ssl`) and property names (`EnableHardwareEncoding`) all work. Matches are highlighted.
- **Recent results** appear first when you open the palette.
- **Keyboard first, touch friendly.** Use ↑ ↓ Enter Esc, or the **Find settings** button on dashboard pages.
- **Admin only and read-only.** Regular users never load it, and opening a result never changes a setting.

| Palette | Result |
| --- | --- |
| ![Palette showing tone mapping results](images/palette.png) | ![Parallel library scan tasks limit highlighted on the General page](images/highlight.png) |

## Requirements

| | Version |
| --- | --- |
| Jellyfin server and web | 12.0 or later |
| [JavaScript Injector](https://github.com/n00bcodr/Jellyfin-JavaScript-Injector) | 4.1 or later |
| Browser | Any current browser (Jellyfin Web). Native TV and mobile apps do not run injected scripts. |
| Jellyfin Enhanced (optional) | 12.x for the bundled catalog |

## Install

1. Install **JavaScript Injector** by following [its instructions](https://github.com/n00bcodr/Jellyfin-JavaScript-Injector#-installation).
2. In **Dashboard → Plugins → Repositories**, add this repository URL:

   ```text
   https://raw.githubusercontent.com/gl0wa/jellyfin-settings-search/main/manifest.json
   ```

3. Open **Catalog**, find **Jellyfin Settings Search**, and install it.
4. Restart Jellyfin, then reload Jellyfin Web while signed in as an administrator.

The plugin registers its browser script with JavaScript Injector automatically. Updates and uninstalling work from **Dashboard → Plugins** like any other plugin.

<details>
<summary>Install without the server plugin (inline script)</summary>

Each [release](https://github.com/gl0wa/jellyfin-settings-search/releases/latest) also contains `settings-search.js`. In **Dashboard → Plugins → JavaScript Injector**, add a custom script named **Jellyfin Settings Search** and paste in the file's contents. Turn on **Enabled** and **Requires authentication**, leave **Script URL** empty, save, and reload Jellyfin Web. You update this copy by hand. If you later install the catalog plugin, delete the inline copy.
</details>

## Using it

| Key | Action |
| --- | --- |
| Ctrl+K / ⌘K | Open or close the palette (anywhere in Jellyfin Web, except during playback) |
| ↑ ↓, Page Up / Page Down | Move through results |
| Enter | Open the selected result |
| Esc | Close |

Search by page name (`networking`), setting label (`known proxies`), property name (`KnownProxies`) or plugin name (`open subtitles password`). Some settings only appear after you enable another one, such as tone mapping options that need hardware acceleration. When the setting you picked isn't visible, the palette opens its page and tells you so.

### What is indexed

- **Jellyfin dashboard:** every page, plus the fields on the dashboard pages of Jellyfin Web 12.x. The field catalog is generated from Jellyfin Web's source and uses its English labels. When you open the palette on a dashboard page, the labels shown in your own language are added as well.
- **Plugins:** every plugin configuration page, and the labeled controls in its markup. The markup is parsed into an inert template, so plugin scripts never run. Controls that a plugin builds with JavaScript become searchable after you open the palette on that plugin's page.
- **Jellyfin Enhanced:** a generated catalog of its admin settings, used when Enhanced 12.x is installed.
- **User settings** (per-user pages such as a user's parental controls) are not indexed yet.

## Privacy and security

The palette runs entirely in your browser. It reads Jellyfin's plugin page list, plugin configuration markup and installed plugin versions through your own session, and stores the last five results you opened in `localStorage`. It sends nothing anywhere else and has no analytics. The server endpoint that serves the script requires an administrator. To report a vulnerability, see [SECURITY.md](SECURITY.md).

## Troubleshooting

- **The palette doesn't appear.** Check that both plugins show *Active* in **Dashboard → Plugins**, that you restarted Jellyfin after installing, and that you are signed in as an administrator. Then reload the page. The server log shows `Registered Settings Search with JavaScript Injector` on startup.
- **Turning it off.** Disable **Jellyfin Settings Search** in **Dashboard → Plugins**, not the entry in JavaScript Injector. Injector re-enables plugin-registered scripts when Jellyfin starts. Tabs that are already open keep the palette until they reload.
- **A setting isn't found.** Open the palette on the page that contains it, which indexes everything rendered there, or [open an issue](https://github.com/gl0wa/jellyfin-settings-search/issues/new/choose) with the setting and plugin version.
- **Ctrl+K conflicts with another shortcut.** The palette doesn't respond during video playback or in full screen. Elsewhere it takes Ctrl+K only while you are signed in as an administrator.

## Development

```sh
npm ci
npx playwright install --with-deps --only-shell chromium
npm test
```

The browser tests drive the palette against a local fixture of Jellyfin Web's APIs and markup. Build the server plugin with the .NET SDK pinned in `global.json`:

```sh
dotnet restore plugin/Jellyfin.Plugin.SettingsSearch.csproj --locked-mode
dotnet build plugin/Jellyfin.Plugin.SettingsSearch.csproj --no-restore -c Release
python3 scripts/package-plugin.py dist/Jellyfin.Plugin.SettingsSearch.zip
```

**Catalogs.** `catalogs.json` pins the Jellyfin Web and Jellyfin Enhanced versions the bundled field catalogs come from. CI fails when `settings-search.js` doesn't match them. To update, change the pins, check out both repositories at those tags, and run:

```sh
node scripts/generate-catalogs.mjs --web ../jellyfin-web --enhanced ../Jellyfin-Enhanced
```

**Releasing.** Update the version in `plugin/Jellyfin.Plugin.SettingsSearch.csproj` and `package.json`, add a section to `CHANGELOG.md`, and push a `vX.Y.Z` tag. The release workflow builds from the tag, publishes the ZIP, the inline script and checksums, and adds the version to `manifest.json`.

## How this was built

This plugin was written with AI coding assistants (Claude, Codex and Muse Spark), which also reviewed it independently. Every release is tested by its browser test suite and checked by hand on clean Jellyfin 12.0 and 12.4 servers.

## License

[GNU GPL version 3](LICENSE). The bundled field catalogs are derived from Jellyfin Web (GPL-2.0-or-later) and Jellyfin Enhanced (GPL-3.0); see [NOTICE.md](NOTICE.md). This project is not affiliated with the Jellyfin project.
