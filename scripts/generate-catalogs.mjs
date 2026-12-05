#!/usr/bin/env node
// Regenerates the bundled field catalogs in settings-search.js from upstream source.
//
//   node scripts/generate-catalogs.mjs --web <jellyfin-web checkout> --enhanced <Jellyfin-Enhanced checkout> [--check]
//
// Check out the tags pinned in catalogs.json first. With --check the script fails instead of
// writing when settings-search.js differs from what the pinned sources produce.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const option = name => { const index = args.indexOf(name); return index === -1 ? undefined : args[index + 1]; };
const pins = JSON.parse(readFileSync(join(root, 'catalogs.json'), 'utf8'));
// Labels are plain text: drop markup, then any angle bracket a malformed tag left behind.
const clean = text => text.replace(/<[^>]*>/g, ' ').replace(/[<>]/g, '').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();

// ---- Jellyfin Web dashboard (React pages built with MUI) ----

// Index just past the `>` that closes the JSX opening tag starting at `start`.
function tagEnd(source, start) {
    let depth = 0;
    for (let index = start; index < source.length; index++) {
        const char = source[index];
        if (char === '{') depth++;
        else if (char === '}') depth--;
        else if (char === '>' && depth === 0) return index;
    }
    return source.length;
}

// Value of a top-level JSX attribute in source[start, end): a string literal or globalize.translate('Key').
function attribute(source, start, end, name) {
    let depth = 0;
    for (let index = start; index < end; index++) {
        const char = source[index];
        if (char === '{') depth++;
        else if (char === '}') depth--;
        else if (depth === 0 && /\s/.test(char) && source.startsWith(`${name}=`, index + 1)) {
            const at = index + name.length + 2;
            if (source[at] === '{') {
                let inner = 0;
                let close = at;
                for (; close < end; close++) {
                    if (source[close] === '{') inner++;
                    else if (source[close] === '}' && --inner === 0) break;
                }
                const expression = source.slice(at + 1, close).trim();
                const translated = /^globalize\.translate\(\s*'([^']+)'\s*\)$/.exec(expression);
                if (translated) return { key: translated[1] };
                const literal = /^(['"])([^'"]*)\1$/.exec(expression);
                return literal ? { text: literal[2] } : {};
            }
            const quote = source[at];
            if (quote !== '\'' && quote !== '"') return {};
            return { text: source.slice(at + 1, source.indexOf(quote, at + 1)) };
        }
    }
    return {};
}

function dashboardPageIds(web) {
    const routes = readFileSync(join(web, 'src/apps/dashboard/routes/_asyncRoutes.ts'), 'utf8');
    const ids = [];
    for (const [, path, page = path] of routes.matchAll(/\{\s*path:\s*'([^']*)'(?:,\s*page:\s*'([^']*)')?/g)) {
        if (path.includes(':')) continue;
        const base = join(web, 'src/apps/dashboard/routes', page || 'index');
        const file = [`${base}.tsx`, join(base, 'index.tsx')].find(existsSync);
        if (!file) continue;
        const source = readFileSync(file, 'utf8');
        const start = source.indexOf('<Page');
        if (start === -1) continue;
        const id = attribute(source, start, tagEnd(source, start), 'id').text;
        if (id) ids.push([path, id]);
    }
    return ids;
}

function dashboardFields(web) {
    const strings = JSON.parse(readFileSync(join(web, 'src/strings/en-us.json'), 'utf8'));
    const routes = readFileSync(join(web, 'src/apps/dashboard/routes/_asyncRoutes.ts'), 'utf8');
    const fields = [];
    for (const [, path, page = path] of routes.matchAll(/\{\s*path:\s*'([^']*)'(?:,\s*page:\s*'([^']*)')?/g)) {
        if (!path || path.includes(':')) continue;
        const base = join(web, 'src/apps/dashboard/routes', page);
        const file = [`${base}.tsx`, join(base, 'index.tsx')].find(existsSync);
        if (!file) continue;
        const source = readFileSync(file, 'utf8');
        const seen = new Set();
        for (const tag of source.matchAll(/<(TextField|Checkbox|Switch|Select)\b/g)) {
            const end = tagEnd(source, tag.index);
            const name = attribute(source, tag.index, end, 'name').text;
            if (!name || seen.has(name)) continue;
            let label = attribute(source, tag.index, end, 'label');
            if (!label.key && !label.text) {
                // Checkboxes and switches take their label from the enclosing FormControlLabel.
                const wrapper = source.lastIndexOf('<FormControlLabel', tag.index);
                if (wrapper !== -1 && source.lastIndexOf('</FormControlLabel>', tag.index) < wrapper) {
                    label = attribute(source, wrapper, tagEnd(source, wrapper), 'label');
                }
            }
            const title = clean(label.key ? strings[label.key] || '' : label.text || '');
            if (!title) continue;
            seen.add(name);
            fields.push([path, name, title]);
        }
    }
    return fields;
}

// ---- Jellyfin Enhanced admin page (schema rendered by jeAdmin.js) ----

function enhancedFields(enhanced) {
    const directory = join(enhanced, 'Jellyfin.Plugin.JellyfinEnhanced/Configuration');
    const definitions = [];
    const JEAdmin = new Proxy({ define: sections => definitions.push(sections) }, {
        get: (target, key) => target[key] || (() => undefined)
    });
    const sandbox = { JEAdmin, console: { log() {}, warn() {}, error() {} } };
    sandbox.window = sandbox;
    vm.runInNewContext(readFileSync(join(directory, 'admin/sections.js'), 'utf8'), sandbox, { timeout: 5000 });
    const sections = Object.assign({}, ...definitions);

    // configPage.html places each section in a tab: <div id="tab" class="jellyfin-tab-content"> … data-je-section="id".
    const page = readFileSync(join(directory, 'configPage.html'), 'utf8');
    const tabs = new Map();
    let tab;
    for (const match of page.matchAll(/<div id="([^"]+)" class="jellyfin-tab-content[^"]*"|data-je-section="([^"]+)"/g)) {
        if (match[1]) tab = match[1];
        else if (tab && !tabs.has(match[2])) tabs.set(match[2], tab);
    }

    const fields = new Map();
    for (const [sectionId, section] of Object.entries(sections)) {
        const tabId = tabs.get(sectionId);
        // The Services tab only mirrors cards that live in their feature tabs.
        if (!tabId || tabId === 'services' || tabId === 'overview') continue;
        const sectionTitle = clean(section.title || '');
        const walk = node => {
            if (Array.isArray(node)) return node.forEach(walk);
            if (!node || typeof node !== 'object') return;
            if (typeof node.id === 'string' && typeof node.label === 'string' && node.type && node.type !== 'button') {
                const title = clean(node.label);
                const property = typeof node.prop === 'string' && node.prop.toLowerCase() !== node.id.toLowerCase() ? node.prop : undefined;
                const key = `${tabId}|${node.id}`;
                if (title && !fields.has(key)) {
                    fields.set(key, property ? [tabId, node.id, title, sectionTitle, property] : [tabId, node.id, title, sectionTitle]);
                }
            }
            for (const [key, value] of Object.entries(node)) {
                if (key !== 'options' && value && typeof value === 'object') walk(value);
            }
        };
        walk(section);
    }
    return [...fields.values()];
}

// ---- Write ----

const target = join(root, 'settings-search.js');
const original = readFileSync(target, 'utf8');
let script = original;
function replace(name, rows) {
    const start = script.includes(`const ${name} = new Map([`) ? `const ${name} = new Map([` : `const ${name} = [`;
    const from = script.indexOf(start);
    const to = script.indexOf('\n    ]', from);
    if (from === -1 || to === -1) throw Error(`settings-search.js: cannot find ${start}`);
    const body = rows.map(row => `        ${JSON.stringify(row)},`).join('\n');
    script = `${script.slice(0, from + start.length)}\n${body}${script.slice(to)}`;
}

const web = option('--web');
const enhanced = option('--enhanced');
if (!web || !enhanced) {
    console.error(`usage: generate-catalogs.mjs --web <jellyfin-web ${pins.jellyfinWeb}> --enhanced <Jellyfin-Enhanced ${pins.jellyfinEnhanced}> [--check]`);
    process.exit(2);
}
const dashboard = dashboardFields(web);
const enhancedRows = enhancedFields(enhanced);
if (dashboard.length < 50 || enhancedRows.length < 100) {
    throw Error(`Suspiciously small catalogs (${dashboard.length} dashboard, ${enhancedRows.length} Enhanced); upstream markup probably changed.`);
}
replace('dashboardPageIds', dashboardPageIds(web));
replace('dashboardFields', dashboard);
replace('enhancedFields', enhancedRows);
script = script.replace(/const enhancedCatalogVersion = '[^']*';/, `const enhancedCatalogVersion = '${pins.jellyfinEnhanced}';`);

if (args.includes('--check')) {
    if (script !== original) {
        console.error('settings-search.js catalogs are out of date. Run scripts/generate-catalogs.mjs without --check.');
        process.exit(1);
    }
    console.log(`Catalogs are current (${dashboard.length} dashboard, ${enhancedRows.length} Enhanced fields).`);
} else {
    writeFileSync(target, script);
    console.log(`Wrote ${dashboard.length} dashboard and ${enhancedRows.length} Enhanced fields.`);
}
