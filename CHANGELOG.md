# Changelog

## 0.3.1

- Register with JavaScript Injector after Jellyfin is restarted from the dashboard. A dashboard restart that also updated Injector (for example to 4.2) left Settings Search unregistered, so an upgraded palette wasn't served until the next full server restart.

## 0.3.0

- Search about 120 Jellyfin dashboard settings before visiting their pages. The catalog is generated from Jellyfin Web 12.4.
- Regenerate the Jellyfin Enhanced catalog from its source (12.18). It now covers about 300 settings and shows the section each lives in.
- Tolerate typos and common abbreviations (`hw accel`, `hdr`, `ssl`), rank results, and highlight matched words.
- Show recently opened results when the palette opens, with a hint footer, result counts, Page Up and Page Down, and Ctrl+K or ⌘K to close.
- Fix plugin pages and plugin fields not loading on Jellyfin 12.4 servers.
- Make Jellyfin's dropdown settings (for example *Hardware acceleration*) searchable and highlighted, and focus the visible control.
- Follow Jellyfin's in-app navigation, so the palette never indexes or highlights a field on the wrong page.
- Load the palette when an administrator signs in after a regular user in the same tab.
- Explain when a chosen setting isn't currently shown on its page, and report plugin pages that failed to load.
- Show readable labels for plugin fields that use translation placeholders.
- Install on any Jellyfin 12 server (targetAbi 12.0), add a catalog image, and build releases reproducibly in CI.

## 0.2.0

- First Plugin Catalog release for Jellyfin 12.4. Requires JavaScript Injector 4.1 or later.
