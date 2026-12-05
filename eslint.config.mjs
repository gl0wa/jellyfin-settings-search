import js from '@eslint/js';
import globals from 'globals';

export default [
    { ignores: ['node_modules/', 'dist/', 'plugin/bin/', 'plugin/obj/'] },
    js.configs.recommended,
    {
        rules: {
            eqeqeq: ['error', 'always'],
            'no-implicit-globals': 'error',
            'no-shadow': 'error',
            'prefer-const': 'error'
        }
    },
    {
        // Browser scripts injected into Jellyfin Web.
        files: ['settings-search.js', 'plugin/load-settings-search.js'],
        languageOptions: { sourceType: 'script', globals: { ...globals.browser } }
    },
    {
        // Tests pass functions to page.evaluate, which run in the browser and often reuse outer names.
        files: ['**/*.cjs'],
        languageOptions: { sourceType: 'commonjs', globals: { ...globals.node, ...globals.browser, ApiClient: 'readonly' } },
        rules: { 'no-shadow': 'off' }
    },
    {
        files: ['**/*.mjs'],
        languageOptions: { globals: { ...globals.node } }
    }
];
