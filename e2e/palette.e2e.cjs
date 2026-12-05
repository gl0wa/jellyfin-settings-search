// End-to-end tests against a real Jellyfin server prepared by e2e/server.mjs.
//   JELLYFIN_URL=http://127.0.0.1:8096 E2E_ADMIN_PASSWORD=… E2E_USER_PASSWORD=… npm run test:e2e
const assert = require('node:assert/strict');
const { after, before, test } = require('node:test');
const { chromium } = require('playwright');

const base = process.env.JELLYFIN_URL || 'http://127.0.0.1:8096';
const adminPassword = process.env.E2E_ADMIN_PASSWORD;
const userPassword = process.env.E2E_USER_PASSWORD;
const screenshots = process.env.E2E_SCREENSHOTS;
let browser;
let adminState;

// Signing in is a same-document hash change; waiting for a page `load` event is timing dependent.
const atHome = page => page.waitForFunction(() => location.hash.startsWith('#/home'), null, { timeout: 30000 });

async function signIn(page, name, password) {
    await page.goto(`${base}/web/#/login`);
    const manual = page.locator('#txtManualName');
    await manual.or(page.locator('.btnManual')).first().waitFor({ timeout: 30000 });
    if (!await manual.isVisible()) await page.locator('.btnManual').click();
    await manual.fill(name);
    await page.locator('#txtManualPassword').fill(password);
    await page.locator('#txtManualPassword').press('Enter');
    await atHome(page);
}

before(async () => {
    assert.ok(adminPassword && userPassword, 'E2E_ADMIN_PASSWORD and E2E_USER_PASSWORD are required');
    browser = await chromium.launch();
    const page = await browser.newPage();
    await signIn(page, 'admin', adminPassword);
    adminState = await page.context().storageState();
    await page.close();
});
after(async () => { await browser?.close(); });

async function adminPage(t, hash = '#/dashboard', viewport = { width: 1280, height: 800 }) {
    const context = await browser.newContext({ storageState: adminState, viewport });
    t.after(() => context.close());
    const page = await context.newPage();
    page.setDefaultTimeout(15000);
    const errors = [];
    page.on('pageerror', error => { if (/settings.search/i.test(error.stack || error.message)) errors.push(error.message); });
    page.on('console', message => { if (/settings search/i.test(message.text()) && message.type() !== 'log') errors.push(message.text()); });
    t.after(() => assert.deepEqual(errors, []));
    await page.goto(`${base}/web/${hash}`);
    const trigger = page.locator('#jellyfin-settings-search-trigger');
    await trigger.waitFor({ timeout: 30000 });
    const input = page.getByRole('combobox', { name: 'Search settings' });
    return { page, trigger, input, shot: name => screenshots && page.screenshot({ path: `${screenshots}/${name}.png` }) };
}

const target = page => page.locator('.jellyfin-settings-search-target').first();
const option = (page, name) => page.locator('#jellyfin-settings-search [role=option]').filter({ hasText: name }).first();

test('the palette opens with Ctrl+K and lists dashboard pages', async t => {
    const { page, input, shot } = await adminPage(t);
    await page.keyboard.press('Control+k');
    await input.waitFor();
    await option(page, 'Networking').waitFor();
    await shot('palette-empty');
});

test('a bundled dashboard field is found with a typo and highlighted on its page', async t => {
    const { page, input, shot } = await adminPage(t);
    await page.keyboard.press('Control+k');
    await input.fill('paralel scan');
    await option(page, /Parallel library scan tasks limit/).waitFor();
    await input.fill('tone mapping');
    await option(page, /tone mapping/i).waitFor();
    await shot('palette-search');
    await input.fill('parallel library scan');
    await input.press('Enter');
    await page.waitForURL(/dashboard\/settings/);
    await target(page).waitFor();
    await shot('highlight-field');
});

test('a Jellyfin dropdown setting is highlighted and its combobox focused', async t => {
    const { page, input } = await adminPage(t);
    await page.keyboard.press('Control+k');
    await input.fill('hw accel');
    await option(page, /^Hardware acceleration\s*Transcoding/).click();
    await target(page).waitFor();
    const box = await target(page).boundingBox();
    assert.ok(box && box.width > 40 && box.height > 20, `visible highlight, got ${JSON.stringify(box)}`);
    assert.equal(await page.evaluate(() => document.activeElement?.getAttribute('role')), 'combobox');
});

test('a setting that is not rendered explains why', async t => {
    const { page, input } = await adminPage(t);
    await page.keyboard.press('Control+k');
    await input.fill('EnableTonemapping');
    await option(page, /tone mapping/i).click();
    await page.waitForURL(/playback\/transcoding/);
    await page.locator('.jellyfin-settings-search-notice:not([hidden])').waitFor();
});

test('in-app navigation indexes the committed page', async t => {
    const { page, input } = await adminPage(t);
    await page.locator('a[href="#/dashboard/networking"]').first().click();
    await page.locator('#networkingPage').waitFor();
    await page.keyboard.press('Control+k');
    await input.fill('LocalNetworkSubnets');
    const result = option(page, /LAN networks/);
    await result.waitFor();
    assert.match(await result.innerText(), /Networking/);
    await result.click();
    await target(page).waitFor();
});

test('Jellyfin Enhanced settings open on the right tab', async t => {
    const { page, input, shot } = await adminPage(t);
    await page.keyboard.press('Control+k');
    await input.fill('spoiler guard');
    await option(page, /Enable Spoiler Guard/).click({ timeout: 30000 });
    await page.waitForURL(/Jellyfin%20Enhanced/);
    await target(page).waitFor({ timeout: 30000 });
    await shot('highlight-enhanced');
});

test('plugin fields from configuration markup are searchable', async t => {
    const { page, input } = await adminPage(t);
    await page.keyboard.press('Control+k');
    await input.fill('opensubtitles password');
    await option(page, /^Password\s*Open Subtitles/).waitFor({ timeout: 30000 });
});

test('recent results are offered first and Ctrl+K closes the palette', async t => {
    const { page, input } = await adminPage(t);
    await page.keyboard.press('Control+k');
    await input.fill('Known proxies');
    await option(page, /Known proxies/).click();
    await target(page).waitFor();
    await page.keyboard.press('Control+k');
    await page.getByRole('group', { name: 'Recent' }).getByRole('option', { name: /Known proxies/ }).waitFor();
    await page.keyboard.press('Control+k');
    await input.waitFor({ state: 'hidden' });
});

test('the dialog fits a phone screen', async t => {
    const { page, trigger, input, shot } = await adminPage(t, '#/dashboard/settings', { width: 390, height: 800 });
    await trigger.click();
    await input.fill('cache');
    await shot('mobile');
    assert.equal(await page.evaluate(() => document.getElementById('jellyfin-settings-search').scrollWidth <= innerWidth), true);
});

test('regular users get nothing, and an admin signing in later in the same tab gets the palette', async t => {
    const context = await browser.newContext();
    t.after(() => context.close());
    const page = await context.newPage();
    await signIn(page, 'viewer', userPassword);
    await page.waitForTimeout(2000);
    assert.equal(await page.locator('#jellyfin-settings-search').count(), 0);
    const status = await page.evaluate(async () => (await fetch(ApiClient.getUrl('SettingsSearch/script.js'), {
        headers: { Authorization: `MediaBrowser Token="${ApiClient.accessToken()}"` }
    })).status);
    assert.equal(status, 403);
    await page.evaluate(() => ApiClient.logout());
    await page.evaluate(() => { location.hash = '#/login'; });
    const manual = page.locator('#txtManualName');
    await manual.or(page.locator('.btnManual')).first().waitFor();
    if (!await manual.isVisible()) await page.locator('.btnManual').click();
    await manual.fill('admin');
    await page.locator('#txtManualPassword').fill(adminPassword);
    await page.locator('#txtManualPassword').press('Enter');
    await atHome(page);
    await page.evaluate(() => { location.hash = '#/dashboard'; });
    await page.locator('#jellyfin-settings-search-trigger').waitFor({ timeout: 30000 });
});
