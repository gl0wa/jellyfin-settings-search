(async () => {
    const client = window.ApiClient;
    if (!client || document.getElementById('jellyfin-settings-search')) return;

    try {
        const user = await client.getCurrentUser();
        if (!user?.Policy?.IsAdministrator || user.Id !== client.getCurrentUserId()) return;

        const source = await client.ajax({
            type: 'GET',
            url: client.getUrl('SettingsSearch/script.js'),
            dataType: 'text'
        });
        if (!source || window.ApiClient !== client || user.Id !== client.getCurrentUserId()) return;
        const script = document.createElement('script');
        script.textContent = source;
        document.head.append(script);
        script.remove();
    } catch (error) {
        // Injector can still have this registration after the server plugin is disabled.
        if ((error?.status ?? error?.statusCode) !== 404) console.warn('Settings Search could not load.', error);
    }
})();
