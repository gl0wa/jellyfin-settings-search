#!/usr/bin/env node
// Prepares and checks a fresh Jellyfin server for the end-to-end tests.
//
//   node e2e/server.mjs setup  <url> <config-dir>   wizard, users, plugin repositories, dependency installs
//   node e2e/server.mjs verify <url>                waits until every required plugin is Active
//   node e2e/server.mjs restart <url>               restarts Jellyfin in-process, as the dashboard does
//
// Passwords come from E2E_ADMIN_PASSWORD and E2E_USER_PASSWORD. Only use this on a disposable server.
import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const [command, base, configDir] = process.argv.slice(2);
const adminPassword = process.env.E2E_ADMIN_PASSWORD;
const userPassword = process.env.E2E_USER_PASSWORD;
if (!['setup', 'verify', 'restart'].includes(command) || !base || !adminPassword || !userPassword) {
    console.error('usage: E2E_ADMIN_PASSWORD=… E2E_USER_PASSWORD=… node e2e/server.mjs setup|verify|restart <url> [config-dir]');
    process.exit(2);
}

const dependencies = ['JavaScript Injector', 'Jellyfin Enhanced', 'Open Subtitles'];
const required = [...dependencies, 'Jellyfin Settings Search'];
const repositories = [
    { Name: 'Jellyfin Stable', Url: 'https://repo.jellyfin.org/files/plugin/manifest.json', Enabled: true },
    { Name: 'n00bcodr', Url: 'https://raw.githubusercontent.com/n00bcodr/jellyfin-plugins/main/12/manifest.json', Enabled: true }
];
const delay = milliseconds => new Promise(resolve => setTimeout(resolve, milliseconds));

async function request(path, { method = 'GET', body, token } = {}) {
    const headers = { 'Content-Type': 'application/json' };
    headers.Authorization = token
        ? `MediaBrowser Token="${token}"`
        : 'MediaBrowser Client="settings-search-e2e", Device="ci", DeviceId="settings-search-e2e", Version="1.0"';
    const response = await fetch(`${base}${path}`, { method, headers, body: body && JSON.stringify(body) });
    if (!response.ok) throw Error(`${method} ${path}: ${response.status} ${await response.text()}`);
    return response.status === 204 ? null : response.headers.get('content-type')?.includes('json') ? response.json() : response.text();
}

async function waitFor(what, check, seconds = 180) {
    for (let elapsed = 0; elapsed < seconds; elapsed += 2) {
        try {
            const result = await check();
            if (result) return result;
        } catch {
            // Not ready yet.
        }
        await delay(2000);
    }
    throw Error(`Timed out waiting for ${what}`);
}

const signIn = async () => (await request('/Users/AuthenticateByName', {
    method: 'POST', body: { Username: 'admin', Pw: adminPassword }
})).AccessToken;

if (command === 'setup') {
    await waitFor('the startup wizard', () => request('/Startup/Configuration'));
    await request('/Startup/Configuration', { method: 'POST', body: { UICulture: 'en-US', MetadataCountryCode: 'US', PreferredMetadataLanguage: 'en' } });
    await request('/Startup/User');
    await request('/Startup/User', { method: 'POST', body: { Name: 'admin', Password: adminPassword } });
    await request('/Startup/Complete', { method: 'POST' });
    const token = await waitFor('admin sign-in', signIn);
    const info = await request('/System/Info', { token });
    console.log(`Jellyfin ${info.Version}`);
    await request('/Users/New', { method: 'POST', token, body: { Name: 'viewer', Password: userPassword } });
    await request('/Repositories', { method: 'POST', token, body: repositories });
    const packages = await waitFor('the plugin catalog', async () => {
        const list = await request('/Packages', { token });
        return dependencies.every(name => list.some(item => item.name === name)) && list;
    });
    for (const name of dependencies) {
        const item = packages.find(entry => entry.name === name);
        // Without a version, Jellyfin installs the newest version compatible with this server.
        await request(`/Packages/Installed/${encodeURIComponent(name)}?assemblyGuid=${item.guid}`, { method: 'POST', token });
        console.log(`Installing ${name}`);
    }
    const plugins = join(configDir, 'plugins');
    await waitFor('plugin downloads', () => existsSync(plugins) &&
        dependencies.every(name => readdirSync(plugins).some(entry => entry.startsWith(`${name}_`))));
    console.log('Dependencies downloaded. Copy the Settings Search build into plugins/ and restart Jellyfin.');
} else if (command === 'restart') {
    await request('/System/Restart', { method: 'POST', token: await signIn() });
    console.log('Restarting Jellyfin in-process.');
} else {
    const token = await waitFor('Jellyfin after restart', signIn);
    const active = await waitFor('required plugins', async () => {
        const list = await request('/Plugins', { token });
        return required.every(name => list.some(plugin => plugin.Name === name && plugin.Status === 'Active')) && list;
    }, 120);
    for (const plugin of active) console.log(`${plugin.Name} ${plugin.Version} ${plugin.Status}`);
}
