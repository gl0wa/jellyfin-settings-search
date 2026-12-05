const assert = require('node:assert/strict');
const { after, before, test } = require('node:test');
const { readFileSync } = require('node:fs');
const { resolve } = require('node:path');
const { chromium } = require('playwright');

const source = resolve(process.env.JSS_SCRIPT || 'settings-search.js');
const origin = 'https://jellyfin.example';
const markup = `<details><summary>Options</summary><label for="textScale">Subtitle scale</label>
    <input id="textScale" name="TextScale" type="number"><script>window.markupExecuted = true</script></details>`;
const pluginPages = [
    { Name: 'subtitles', DisplayName: 'Open Subtitles' },
    { Name: 'subtitlesjs', DisplayName: 'Open Subtitles' },
    { Name: 'Jellyfin Enhanced', EnableInMainMenu: true }
];
let browser;

before(async () => { browser = await chromium.launch(); });
after(async () => { await browser?.close(); });

async function fixture(t, { admin = true, pluginError = false, holdFields = false, loadThroughInjector = false } = {}) {
    const page = await browser.newPage();
    page.setDefaultTimeout(4000);
    t.after(() => page.close());
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    t.after(() => assert.deepEqual(errors, []));
    await page.route(`${origin}/web/index.html`, route => route.fulfill({ contentType: 'text/html', body: '<!doctype html><body></body>' }));
    await page.goto(`${origin}/web/index.html#/dashboard`);
    await page.evaluate(({admin, pluginError, holdFields, pluginPages, markup, script}) => {
        let fieldsReady = Promise.resolve();
        if (holdFields) fieldsReady = new Promise(resolve => { window.releaseFields = resolve; });
        window.pluginRequests = 0;
        window.ApiClient = {
            getCurrentUserId: () => 'user',
            getCurrentUser: async () => ({ Id: 'user', Policy: { IsAdministrator: admin } }),
            getUrl: (path, params) => `/base/${path}${params ? '?' + new URLSearchParams(params) : ''}`,
            ajax: async ({ type, url, dataType }) => {
                if (type !== 'GET' || url !== '/base/SettingsSearch/script.js' || dataType !== 'text') throw Error('unexpected script request');
                return script;
            },
            get: async path => {
                window.pluginRequests++;
                if (pluginError) throw Error('unavailable');
                if (path === '/base/web/ConfigurationPages') return pluginPages;
                if (path === '/base/web/ConfigurationPage?name=subtitles') {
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
            } else {
                section.innerHTML = '<label for="serverLabel">Server label</label><input id="serverLabel">';
            }
            document.body.append(section);
        };
        mountPage();
        window.addEventListener('hashchange', () => setTimeout(mountPage, 150));
    }, {admin, pluginError, holdFields, pluginPages, markup, script: loadThroughInjector ? readFileSync(source, 'utf8') : ''});
    const entrypoint = loadThroughInjector ? resolve('plugin/load-settings-search.js') : source;
    await page.addScriptTag({path: entrypoint});
    return { page, trigger: page.getByRole('button', {name: /Find settings/}), input: page.getByRole('combobox') };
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
    await page.getByText('No matching settings.').waitFor();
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
