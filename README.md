# Jellyfin Settings Search

Find an admin setting in Jellyfin Web 12.4. Press **Ctrl+K** or **⌘K**, or click **Find settings** in the Dashboard. Type a page name or a keyword such as `hardware acceleration`, `subtitles`, or `intro`. Use the arrow keys to select a result, Enter to open it, and Escape to close the search.

Search by page title, field label, or property name. Selecting a field opens its page, scrolls to the control, and highlights it. Try `long press`, `speed`, or `LongPress2xEnabled` for two Jellyfin Enhanced results:

- **Personal** opens the current user's toggle in the Enhanced panel.
- **Jellyfin Enhanced** opens the admin default under Playback. Enhanced manages how this default applies to users.

The index reads labeled controls from installed plugins' configuration markup and any dashboard or plugin page where you open the search. It includes a field list from the Jellyfin Enhanced 12.18 admin schema so its generated controls are searchable before visiting the plugin. Fields that other plugins create only after loading become searchable after opening the palette on those pages. A result can still open its page when a control is hidden by a prerequisite setting.

The palette runs in Jellyfin Web and checks the signed-in user's Jellyfin admin policy. The bundled labels and keywords are in English.

## Install or update

1. Open **Dashboard → Plugins → JavaScript Injector**.
2. Add or edit the custom script named **Jellyfin Settings Search** and paste the contents of `settings-search.js` into the inline editor.
3. Enable **Enabled** and **Requires authentication**, leave **Script URL** empty, and save.
4. Reload Jellyfin Web. No server restart is needed.

To remove it, disable or delete the custom script in JavaScript Injector and reload open Jellyfin Web tabs.

This setup uses the existing [JavaScript Injector](https://github.com/n00bcodr/Jellyfin-JavaScript-Injector) plugin. The private GitHub repository is the source of the script, and Jellyfin serves the saved inline copy.
