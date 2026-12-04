# Jellyfin Settings Search

Find an admin setting in Jellyfin Web 12.4. Press **Ctrl+K** or **⌘K**, or click **Find settings** in the Dashboard. Type a page name or a keyword such as `hardware acceleration`, `subtitles`, or `intro`. Use the arrow keys to select a result, Enter to open it, and Escape to close the search.

The search opens the matching dashboard or plugin page. Dashboard keywords are maintained in `settings-search.js`. Plugin pages come from Jellyfin's configuration-page API on each open. Search labels and keywords are in English. The script runs in the web client and checks the signed-in user's Jellyfin admin policy before opening the search.

## Install or update

1. Open **Dashboard → Plugins → JavaScript Injector**.
2. Add or edit the custom script named **Jellyfin Settings Search** and paste the contents of `settings-search.js` into the inline editor.
3. Enable **Enabled** and **Requires authentication**, leave **Script URL** empty, and save.
4. Reload Jellyfin Web. No server restart is needed.

To remove it, disable or delete the custom script in JavaScript Injector and reload open Jellyfin Web tabs.

This setup uses the existing [JavaScript Injector](https://github.com/n00bcodr/Jellyfin-JavaScript-Injector) plugin. The private GitHub repository is the source of the script, and Jellyfin serves the saved inline copy.
