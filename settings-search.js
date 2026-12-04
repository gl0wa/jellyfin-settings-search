(() => {
    'use strict';

    const id = 'jellyfin-settings-search';
    if (document.getElementById(id) || typeof HTMLDialogElement === 'undefined') return;

    // The paths come from Jellyfin Web 12.4's dashboard route table.
    const dashboard = [
        ['Dashboard', '', 'server overview activity sessions devices'],
        ['Activity', 'activity', 'audit events history logins'],
        ['Backups', 'backups', 'restore database'],
        ['Branding', 'branding', 'css login disclaimer custom styling'],
        ['Devices', 'devices', 'clients sessions'],
        ['General', 'settings', 'server name language metadata cache settings'],
        ['API Keys', 'keys', 'token authentication jellystat'],
        ['Libraries', 'libraries', 'scan folders movies shows music'],
        ['Library Display', 'libraries/display', 'images covers seasons collections'],
        ['Library Metadata', 'libraries/metadata', 'providers download artwork language'],
        ['NFO Settings', 'libraries/nfo', 'metadata save artwork'],
        ['Live TV', 'livetv', 'tuner m3u channels epg guide'],
        ['Recordings', 'livetv/recordings', 'dvr path live tv'],
        ['Logs', 'logs', 'errors ffmpeg diagnostics'],
        ['Networking', 'networking', 'remote access ports proxy base url https lan ip'],
        ['Resume', 'playback/resume', 'playback continue watching watched threshold position'],
        ['Streaming', 'playback/streaming', 'playback bitrate remote quality bandwidth'],
        ['Transcoding', 'playback/transcoding', 'playback ffmpeg hardware acceleration subtitles tone mapping vaapi qsv nvenc gpu'],
        ['Trickplay', 'playback/trickplay', 'playback preview thumbnails seek scrubbing'],
        ['Plugins', 'plugins', 'catalog install uninstall addons extensions'],
        ['Plugin Repositories', 'plugins/repositories', 'catalog sources manifest urls'],
        ['Scheduled Tasks', 'tasks', 'jobs library scan refresh triggers maintenance'],
        ['Users', 'users', 'accounts access passwords permissions parental controls']
    ].map(([title, path, keywords]) => ({
        title,
        group: 'Dashboard',
        href: path ? `#/dashboard/${path}` : '#/dashboard',
        keywords
    }));

    const normalize = value => value.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().trim();
    const readableName = value => value.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/[_-]+/g, ' ');
    const compact = value => normalize(value).replace(/[^\p{L}\p{N}]/gu, '');

    function pluginPages(pages) {
        const names = new Set(pages.map(page => normalize(page.Name || '')));
        const seen = new Set();
        return pages.flatMap(({ Name, DisplayName, EnableInMainMenu }) => {
            if (!Name || seen.has(Name) || /\.(?!html?$)\w+$/i.test(Name)) return [];
            const name = normalize(Name);
            // Some plugins register auxiliary resources without a file extension.
            const resourceOwner = name.replace(/(?:js|css|notice)$/, '');
            if (resourceOwner !== name && names.has(resourceOwner)) return [];
            seen.add(Name);
            const plugin = DisplayName || readableName(Name);
            const label = readableName(Name);
            const title = !EnableInMainMenu && DisplayName && !compact(plugin).includes(compact(label))
                ? `${plugin} · ${label}` : plugin;
            return [{
                title,
                group: 'Plugin',
                href: `#/configurationpage?name=${encodeURIComponent(Name)}`,
                keywords: Name,
                mainMenu: Boolean(EnableInMainMenu)
            }];
        });
    }

    function find(entries, query) {
        const phrase = normalize(query);
        if (!phrase) return entries.slice(0, 8);
        const words = phrase.split(/\s+/);
        return entries.map(entry => {
            const title = normalize(entry.title);
            const text = `${title} ${normalize(entry.group)} ${normalize(entry.keywords)}`;
            const rank = title === phrase ? 0 : title.startsWith(phrase) ? 1 : title.includes(phrase) ? 2 : 3;
            return { entry, rank, matches: words.every(word => text.includes(word)) };
        }).filter(result => result.matches)
            .sort((a, b) => a.rank - b.rank || Number(Boolean(b.entry.mainMenu)) - Number(Boolean(a.entry.mainMenu)))
            .slice(0, 20).map(result => result.entry);
    }

    const shortcut = /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘K' : 'Ctrl+K';
    const button = document.createElement('button');
    button.id = `${id}-trigger`;
    button.type = 'button';
    button.textContent = `Find settings · ${shortcut}`;
    button.hidden = true;
    button.setAttribute('aria-haspopup', 'dialog');

    const dialog = document.createElement('dialog');
    dialog.id = id;
    dialog.setAttribute('aria-labelledby', `${id}-title`);
    dialog.innerHTML = `
        <header>
            <h2 id="${id}-title">Find settings</h2>
            <button type="button" class="jss-close" aria-label="Close settings search">×</button>
        </header>
        <input type="search" role="combobox" aria-label="Search settings" aria-autocomplete="list"
            aria-controls="${id}-results" aria-expanded="true" placeholder="Try transcoding or subtitles"
            autocomplete="off" autofocus>
        <div id="${id}-results" role="listbox" aria-label="Matching settings"></div>
        <div class="jss-status" role="status"></div>
    `;

    const style = document.createElement('style');
    style.textContent = `
        #${id}-trigger { position: fixed; inset-inline-end: 1rem; bottom: 1rem; z-index: 20;
            padding: .6rem .9rem; border: 1px solid #536a7b; border-radius: .45rem;
            background: #19242d; color: #fff; font: inherit; cursor: pointer; }
        #${id} { width: min(36rem, calc(100vw - 3rem)); max-height: 85vh; box-sizing: border-box;
            padding: 1.15rem; color: #f2f5f7; background: #182129; border: 1px solid #536a7b;
            border-radius: .75rem; box-shadow: 0 1rem 4rem #0008; }
        #${id}::backdrop { background: #000a; }
        #${id} header { display: flex; justify-content: space-between; align-items: center; gap: .75rem; }
        #${id} h2 { margin: 0; font-size: 1.2rem; }
        #${id} button, #${id} input { font: inherit; }
        #${id} button { cursor: pointer; }
        #${id} .jss-close { background: transparent; border: 0; color: inherit; font-size: 1.6rem; padding: 0 .4rem; }
        #${id} input { box-sizing: border-box; width: 100%; margin: .85rem 0 .5rem; padding: .7rem;
            border: 1px solid #6b8497; border-radius: .35rem; background: #0e161d; color: inherit; }
        #${id} :focus-visible, #${id}-trigger:focus-visible { outline: 2px solid #83d9ff; outline-offset: 2px; }
        #${id}-results { max-height: min(52vh, 23rem); overflow-y: auto; }
        #${id} [role="option"] { width: 100%; display: flex; justify-content: space-between;
            gap: 1rem; padding: .6rem .7rem; border: 0; border-radius: .3rem; text-align: start;
            background: transparent; color: inherit; }
        #${id} [role="option"]:hover, #${id} [aria-selected="true"] { background: #2b4659; }
        #${id} .jss-group, #${id} .jss-status { color: #bacbd8; font-size: .86em; }
        #${id} .jss-status:not(:empty) { padding-top: .55rem; }
    `;
    document.head.append(style);
    document.body.append(button, dialog);

    const input = dialog.querySelector('input');
    const list = dialog.querySelector('[role="listbox"]');
    const status = dialog.querySelector('[role="status"]');
    let admin;
    let pending = 0;
    let entries = dashboard;
    let options = [];
    let selected = -1;
    let pluginStatus = '';
    let opening = 0;

    function currentAdmin() {
        return admin?.client === window.ApiClient && admin?.userId === window.ApiClient?.getCurrentUserId?.()
            ? admin : undefined;
    }

    async function refreshAccess() {
        const request = ++pending;
        const client = window.ApiClient;
        const userId = client?.getCurrentUserId?.();
        const user = userId ? await client.getCurrentUser().catch(() => null) : null;
        if (request !== pending || client !== window.ApiClient || userId !== client?.getCurrentUserId?.()) return;
        admin = user?.Id === userId && user?.Policy?.IsAdministrator === true ? { client, userId } : undefined;
        button.hidden = !admin || !/^#\/(?:dashboard(?:[/?]|$)|configurationpage\?)/.test(window.location.hash);
        if (!admin && dialog.open) dialog.close();
    }

    function select(index, scroll = false) {
        if (selected !== -1) options[selected].setAttribute('aria-selected', 'false');
        selected = index;
        const option = options[index];
        if (!option) {
            input.removeAttribute('aria-activedescendant');
            return;
        }
        option.setAttribute('aria-selected', 'true');
        input.setAttribute('aria-activedescendant', option.id);
        if (scroll) option.scrollIntoView({ block: 'nearest' });
    }

    function render() {
        const previous = list.scrollTop;
        selected = -1;
        options = find(entries, input.value).map((entry, index) => {
            const option = document.createElement('button');
            option.type = 'button';
            option.id = `${id}-option-${index}`;
            option.tabIndex = -1;
            option.setAttribute('role', 'option');
            option.setAttribute('aria-selected', 'false');
            const title = document.createElement('span');
            title.textContent = entry.title;
            const group = document.createElement('span');
            group.className = 'jss-group';
            group.textContent = entry.group;
            option.append(title, group);
            option.addEventListener('click', () => {
                dialog.close();
                if (currentAdmin()) window.location.hash = entry.href;
            });
            return option;
        });
        list.replaceChildren(...options);
        list.scrollTop = previous;
        select(options.length ? 0 : -1);
        status.textContent = [options.length ? '' : 'No matching settings.', pluginStatus].filter(Boolean).join(' ');
    }

    async function open() {
        const access = currentAdmin();
        if (!access || dialog.open) return;
        input.value = '';
        entries = dashboard;
        pluginStatus = 'Loading plugin settings…';
        dialog.showModal();
        render();
        input.focus();
        const request = ++opening;
        const stillOpen = () => request === opening && dialog.open &&
            currentAdmin()?.userId === access.userId && window.ApiClient === access.client;
        try {
            const { client } = access;
            const pages = await client.get(client.getUrl('web/ConfigurationPages'));
            if (!stillOpen()) return;
            entries = [...dashboard, ...pluginPages(pages)];
            pluginStatus = '';
        } catch {
            if (!stillOpen()) return;
            pluginStatus = 'Plugin settings are temporarily unavailable.';
        }
        render();
    }

    input.addEventListener('input', () => {
        list.scrollTop = 0;
        render();
    });
    input.addEventListener('keydown', event => {
        if (event.isComposing || !options.length) return;
        if (event.key === 'Enter') {
            event.preventDefault();
            options[selected]?.click();
        } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            const direction = event.key === 'ArrowDown' ? 1 : -1;
            select((selected + direction + options.length) % options.length, true);
        }
    });
    dialog.addEventListener('keydown', event => {
        if (event.key !== 'Escape' || event.isComposing) return;
        event.preventDefault();
        event.stopPropagation();
        dialog.close();
    });
    button.addEventListener('click', open);
    dialog.querySelector('.jss-close').addEventListener('click', () => dialog.close());
    window.addEventListener('hashchange', () => {
        if (dialog.open) dialog.close();
        refreshAccess();
    });
    window.addEventListener('focus', refreshAccess);
    window.addEventListener('keydown', event => {
        if ((!event.ctrlKey && !event.metaKey) || event.altKey || event.shiftKey || event.isComposing || event.key.toLowerCase() !== 'k') return;
        if (!currentAdmin() || document.fullscreenElement || /^#\/(?:video|playback)(?:[/?]|$)/.test(window.location.hash)) return;
        event.preventDefault();
        event.stopPropagation();
        if (!event.repeat) open();
    }, true);
    refreshAccess();
})();
