// Registered with JavaScript Injector by the Settings Search plugin. Injector runs this once per page
// load, so it stays resident and loads the palette when an administrator is (or later becomes) signed in.
(() => {
    if (window.jellyfinSettingsSearchLoader) return;
    window.jellyfinSettingsSearchLoader = true;
    let loading = false;
    let again = false;
    let unavailable = false;

    async function load() {
        if (loading) {
            // A sign-in can happen while the previous user's check is pending; check again afterwards.
            again = true;
            return;
        }
        const client = window.ApiClient;
        const userId = client?.getCurrentUserId?.();
        if (unavailable || !userId || document.getElementById('jellyfin-settings-search')) return;
        loading = true;
        try {
            const user = await client.getCurrentUser();
            if (!user?.Policy?.IsAdministrator || user.Id !== userId || window.ApiClient !== client ||
                client.getCurrentUserId() !== userId) return;
            const source = await client.ajax({
                type: 'GET',
                url: client.getUrl('SettingsSearch/script.js'),
                dataType: 'text'
            });
            if (!source || window.ApiClient !== client || client.getCurrentUserId() !== userId ||
                document.getElementById('jellyfin-settings-search')) return;
            const script = document.createElement('script');
            script.textContent = source;
            document.head.append(script);
            script.remove();
        } catch (error) {
            // Injector can keep this registration after the server plugin is disabled.
            if ((error?.status ?? error?.statusCode) === 404) unavailable = true;
            else console.warn('Settings Search could not load.', error);
        } finally {
            loading = false;
            if (again) {
                again = false;
                load();
            }
        }
    }

    // Signing in, switching users and in-app navigation all show a new view.
    document.addEventListener('viewshow', load);
    window.addEventListener('focus', load);
    load();
})();
