const assert = require('node:assert/strict');
const { after, before, test } = require('node:test');
const { readFileSync } = require('node:fs');
const { resolve } = require('node:path');
const { chromium } = require('playwright');

const source = resolve(process.env.JSS_SCRIPT || 'settings-search.js');
const origin = 'https://jellyfin.example';
const markup = `<details><summary>Options</summary><label for="textScale">Subtitle scale</label>
    <input id="textScale" name="TextScale" type="number"><script>window.markupExecuted = true</script></details>
    <input is="emby-input" type="text" id="apiUser" label="\${LabelUsername}">`;
const pluginPages = [
    { Name: 'subtitles', DisplayName: 'Open Subtitles' },
    { Name: 'subtitlesjs', DisplayName: 'Open Subtitles' },
    { Name: 'Jellyfin Enhanced', EnableInMainMenu: true }
];
let browser;

before(async () => { browser = await chromium.launch(); });
after(async () => { await browser?.close(); });

async function fixture(t, { admin = true, pluginError = false, holdFields = false, loadThroughInjector = false, failPage = false } = {}) {
    const page = await browser.newPage();
    page.setDefaultTimeout(4000);
    t.after(() => page.close());
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    t.after(() => assert.deepEqual(errors, []));
    await page.route(`${origin}/web/index.html`, route => route.fulfill({ contentType: 'text/html', body: '<!doctype html><body></body>' }));
    await page.goto(`${origin}/web/index.html#/dashboard`);
    await page.evaluate(({admin, pluginError, holdFields, pluginPages, markup, script, failPage}) => {
        let fieldsReady = Promise.resolve();
        if (holdFields) fieldsReady = new Promise(resolve => { window.releaseFields = resolve; });
        window.pluginRequests = 0;
        window.scriptRequests = 0;
        window.currentUser = { Id: 'user', Policy: { IsAdministrator: admin } };
        // Mirrors jellyfin-apiclient: getJSON parses, ajax with dataType 'text' returns text, get returns a Response.
        window.ApiClient = {
            serverId: () => 'server',
            getCurrentUserId: () => window.currentUser.Id,
            getCurrentUser: async () => window.currentUser,
            getUrl: (path, params) => `/base/${path}${params ? '?' + new URLSearchParams(params) : ''}`,
            get: async () => new Response('{}'),
            getJSON: async url => {
                window.pluginRequests++;
                if (pluginError) throw Error('unavailable');
                if (url === '/base/web/ConfigurationPages') return pluginPages;
                if (url === '/base/Plugins') return [{ Name: 'Jellyfin Enhanced', Version: '12.18.0.0', Status: 'Active' }];
                throw Error(`unexpected JSON request ${url}`);
            },
            ajax: async ({ type, url, dataType }) => {
                if (type !== 'GET' || dataType !== 'text') throw Error('unexpected request');
                if (url === '/base/SettingsSearch/script.js') {
                    window.scriptRequests++;
                    return script;
                }
                window.pluginRequests++;
                if (url === '/base/web/ConfigurationPage?name=subtitles') {
                    if (failPage) throw Error('unavailable');
                    await fieldsReady;
                    return markup;
                }
                return '<div></div>';
            }
        };
        const toggle = '<label><input id="longPress2xEnabled" type="checkbox">Long press for 2x speed</label>';
        window.JellyfinEnhanced = {
            async showEnhancedPanel() {
                const panel = document.createElement('div');
                panel.id = 'jellyfin-enhanced-panel';
                panel.innerHTML = `<button class="tab-button" data-tab="playback">Playback</button><section hidden>${toggle}</section>`;
                panel.querySelector('button').onclick = () => { panel.querySelector('section').hidden = false; };
                document.body.append(panel);
            }
        };
        const mountPage = () => {
            document.querySelector('[data-role="page"]')?.remove();
            const section = document.createElement('section');
            section.dataset.role = 'page';
            // Real Jellyfin page ids (see dashboardPageIds); plugin pages carry pluginConfigurationPage.
            section.id = { '#/dashboard': 'dashboardPage', '#/dashboard/playback/transcoding': 'encodingSettingsPage',
                '#/dashboard/keys': 'apiKeysPage' }[location.hash] || 'pluginPage';
            if (location.hash.startsWith('#/configurationpage')) section.classList.add('pluginConfigurationPage');
            if (location.hash.includes('Jellyfin%20Enhanced')) {
                section.id = 'JellyfinEnhancedPage';
                section.innerHTML = `<button class="jellyfin-tab-button" data-tab="playback">Playback</button><div id="playback" class="jellyfin-tab-content" hidden>${toggle}</div>`;
                section.querySelector('button').onclick = event => {
                    event.currentTarget.classList.add('active');
                    section.querySelector('#playback').hidden = false;
                    history.replaceState(null, '', `${location.hash}&tab=playback`);
                };
            } else if (location.hash.includes('name=subtitles')) {
                section.innerHTML = markup;
            } else if (location.hash === '#/dashboard/playback/transcoding') {
                // Jellyfin's MUI select: the property is on an aria-hidden input, the label on the combobox.
                section.innerHTML = `<div class="MuiFormControl-root"><label id="hw-label">Hardware acceleration</label>
                    <div class="MuiInputBase-root"><div role="combobox" tabindex="0" aria-labelledby="hw-label hw-value" id="hw-value">None</div>
                    <input aria-hidden="true" tabindex="-1" class="MuiSelect-nativeInput" name="HardwareAccelerationType" value="none"></div></div>`;
            } else {
                section.innerHTML = '<label for="serverLabel">Server label</label><input id="serverLabel">';
            }
            document.body.append(section);
            section.dispatchEvent(new CustomEvent('viewshow', { bubbles: true }));
        };
        mountPage();
        window.addEventListener('hashchange', () => setTimeout(mountPage, 150));
        // Jellyfin's router navigates with pushState, which fires no hashchange.
        window.routerNavigate = hash => { history.pushState(null, '', hash); setTimeout(mountPage, 150); };
    }, {admin, pluginError, holdFields, pluginPages, markup, failPage, script: loadThroughInjector ? readFileSync(source, 'utf8') : ''});
    const entrypoint = loadThroughInjector ? resolve('plugin/load-settings-search.js') : source;
    await page.addScriptTag({path: entrypoint});
    return { page, trigger: page.getByRole('button', {name: /Find settings/}), input: page.getByRole('combobox', {name: 'Search settings'}) };
}

test('keyboard search opens dashboard pages and Escape closes the palette', async t => {
    const {page, trigger, input} = await fixture(t, {loadThroughInjector: true});
    await trigger.waitFor();
    await page.keyboard.press('Control+k');
    await input.fill('hardware acceleration');
    await page.getByRole('option', {name: 'Transcoding Dashboard'}).waitFor();
    await input.press('Enter');
    await page.waitForURL('**#/dashboard/playback/transcoding');
    await trigger.click();
    await input.fill('xxxxx');
    await page.getByText(/No settings match “xxxxx”/).waitFor();
    await input.press('Escape');
    await input.waitFor({state: 'hidden'});
});

test('plugin field discovery is inert and opens a collapsed control by property name', async t => {
    const {page, trigger, input} = await fixture(t);
    await trigger.click();
    await input.fill('TextScale');
    await page.getByRole('option', {name: 'Subtitle scale Open Subtitles'}).click();
    const control = page.locator('#textScale.jellyfin-settings-search-target');
    await control.waitFor();
    assert.equal(await control.inputValue(), '');
    assert.equal(await page.evaluate(() => window.markupExecuted), undefined);
    assert.equal(await control.evaluate(element => element === document.activeElement), true);
});

test('async indexing preserves the current keyboard selection', async t => {
    const {page, trigger, input} = await fixture(t, {holdFields: true});
    await trigger.click();
    await input.fill('subtitles');
    await page.getByRole('option', {name: 'Open Subtitles Plugin'}).waitFor();
    await input.press('ArrowDown');
    const activeOption = page.locator('[role=option][aria-selected=true]');
    const initial = await activeOption.textContent();
    await page.evaluate(() => window.releaseFields());
    await page.getByRole('status').filter({hasText: 'Loading plugin settings'}).waitFor({state: 'hidden'});
    assert.equal(await activeOption.textContent(), initial);
});

test('Enhanced admin and personal results highlight their own toggles without changing values', async t => {
    const {page, trigger, input} = await fixture(t);
    await trigger.click();
    await input.fill('LongPress2xEnabled');
    await page.getByRole('option', {name: /Long press\/hold for 2x speed.*Jellyfin Enhanced/i}).click();
    const adminToggle = page.locator('#JellyfinEnhancedPage .jellyfin-settings-search-target input');
    await adminToggle.waitFor();
    assert.equal(await adminToggle.isChecked(), false);
    await trigger.click();
    await input.fill('speed');
    await page.getByRole('option', {name: /Long press for 2x speed.*Personal/i}).click();
    const personalToggle = page.locator('#jellyfin-enhanced-panel .jellyfin-settings-search-target input');
    await personalToggle.waitFor();
    assert.equal(await personalToggle.isChecked(), false);
});

test('regular users cannot open the palette or request plugin metadata', async t => {
    const {page, trigger, input} = await fixture(t, {admin: false});
    await page.keyboard.press('Control+k');
    assert.equal(await trigger.isVisible(), false);
    assert.equal(await input.isVisible(), false);
    assert.equal(await page.evaluate(() => window.pluginRequests), 0);
});

test('dashboard search works when the plugin catalog is unavailable', async t => {
    const {page, trigger, input} = await fixture(t, {pluginError: true});
    await trigger.click();
    await page.getByText('Plugin settings are temporarily unavailable.').waitFor();
    await input.fill('API Keys');
    await page.getByRole('option', {name: 'API Keys Dashboard'}).waitFor();
});

test('typos and partial words still find bundled dashboard fields', async t => {
    const {page, trigger, input} = await fixture(t);
    await trigger.click();
    await input.fill('trancoding');
    await page.getByRole('option', {name: 'Transcoding Dashboard'}).waitFor();
    await input.fill('paralel scan');
    await page.getByRole('option', {name: /Parallel library scan tasks limit.*General/}).waitFor();
    await input.fill('hw accel');
    await page.getByRole('option', {name: /Hardware acceleration.*Transcoding/}).first().waitFor();
    await input.fill('library scan');
    assert.deepEqual(await page.locator('[role=option][aria-selected=true] mark').allTextContents(), ['library', 'scan']);
    await input.fill('EnableHardwareEncoding');
    await page.getByRole('option', {name: /Enable hardware encoding.*Transcoding/i}).waitFor();
});

test('recently opened results are offered first on an empty search', async t => {
    const {page, trigger, input} = await fixture(t);
    await trigger.click();
    await input.fill('API Keys');
    await input.press('Enter');
    await page.waitForURL('**#/dashboard/keys');
    await trigger.click();
    const recent = page.getByRole('group', {name: 'Recent'});
    await recent.getByRole('option', {name: /API Keys/}).waitFor();
    await page.keyboard.press('Control+k');
    await input.waitFor({state: 'hidden'});
});

test('router navigation without hashchange indexes the committed page and closes the palette', async t => {
    const {page, trigger, input} = await fixture(t);
    await page.evaluate(() => window.routerNavigate('#/dashboard/playback/transcoding'));
    await page.locator('[name="HardwareAccelerationType"]').waitFor({state: 'attached'});
    await trigger.click();
    await input.fill('HardwareAccelerationType');
    await page.getByRole('option', {name: /Hardware acceleration.*Transcoding/}).first().click();
    await page.locator('.MuiFormControl-root.jellyfin-settings-search-target').waitFor();
    assert.equal(await page.evaluate(() => document.activeElement.getAttribute('role')), 'combobox');
    await trigger.click();
    await page.evaluate(() => window.routerNavigate('#/dashboard/keys'));
    await input.waitFor({state: 'hidden'});
});

test('before the first viewshow, an outgoing view is not indexed under the new route', async t => {
    const {page, trigger, input} = await fixture(t);
    // The URL already names Transcoding, but the dashboard view is still on screen.
    await page.evaluate(() => history.pushState(null, '', '#/dashboard/playback/transcoding'));
    await trigger.click();
    await input.fill('Server label');
    await page.getByText(/No settings match/).waitFor();
});

test('a field that is not rendered explains why instead of failing silently', async t => {
    const {page, trigger, input} = await fixture(t);
    await trigger.click();
    await input.fill('EnableTonemapping');
    await page.getByRole('option', {name: /tone mapping/i}).first().click();
    await page.getByText(/isn’t shown on this page right now/).waitFor({timeout: 12000});
});

test('plugin placeholders become readable labels and failed pages are reported', async t => {
    const {page, trigger, input} = await fixture(t);
    await trigger.click();
    await input.fill('subtitles username');
    await page.getByRole('option', {name: /^Username.*Open Subtitles/}).waitFor();
    const failing = await fixture(t, {failPage: true});
    await failing.trigger.click();
    await failing.page.getByText(/Settings from 1 plugin page could not be loaded/).waitFor();
});

test('the loader picks up an administrator who signs in after a regular user', async t => {
    const {page} = await fixture(t, {admin: false, loadThroughInjector: true});
    await page.waitForTimeout(300);
    assert.equal(await page.evaluate(() => window.scriptRequests), 0);
    await page.evaluate(() => {
        window.currentUser = { Id: 'admin', Policy: { IsAdministrator: true } };
        window.routerNavigate('#/dashboard');
    });
    await page.getByRole('button', {name: /Find settings/}).waitFor();
    assert.equal(await page.evaluate(() => window.scriptRequests), 1);
});
