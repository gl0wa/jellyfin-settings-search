/* SPDX-License-Identifier: GPL-3.0-only
 * Enhanced field catalog adapted from Jellyfin Enhanced by n00bcodr and contributors.
 * See NOTICE.md and LICENSE in the source repository.
 */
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

    const enhanced = '#/configurationpage?name=Jellyfin%20Enhanced';
    const enhancedName = 'Jellyfin Enhanced';
    // Field labels and IDs from the Enhanced 12.18.0.0 admin schema, which renders its controls in JavaScript.
    const enhancedFields = [
        ["display","spoilerBlurEnabled","Enable Spoiler Guard"],
        ["display","spoilerBlurMode","Image replacement mode"],
        ["display","spoilerBlurIntensity","Blur intensity"],
        ["display","spoilerBlurArtwork","Also hide the wide backdrop / fanart"],
        ["display","spoilerKeepMoviePosters","Keep movie posters visible"],
        ["display","spoilerKeepSeasonPosters","Keep season posters visible"],
        ["display","spoilerBlurTrickplay","Hide trickplay seek previews"],
        ["display","spoilerBlurStrictRefresh","Strict refresh mode (full page reload after toggle)"],
        ["display","spoilerAutoEnableOnFirstPlay","Auto-enable Spoiler Guard on first play of a new show"],
        ["display","spoilerAutoEnableOnSeerrRequest","Auto-enable Spoiler Guard on Seerr request"],
        ["display","spoilerAutoEnableOnLibraryAdd","Auto-enable Spoiler Guard when new titles are added to the library"],
        ["display","spoilerStripSeriesOverview","Hide TV show descriptions"],
        ["display","spoilerStripOverview","Hide episode descriptions"],
        ["display","spoilerOverviewPlaceholder","Placeholder text"],
        ["display","spoilerStripTags","Hide tags"],
        ["display","spoilerStripChapters","Hide chapter names (keep timestamps)"],
        ["display","spoilerStripTaglines","Hide taglines"],
        ["display","spoilerStripRatings","Hide ratings"],
        ["display","spoilerStripPremiereDate","Hide air date"],
        ["display","spoilerReplaceTitle","Replace episode titles"],
        ["display","spoilerStripCast","Hide cast on unwatched episodes"],
        ["display","spoilerStripCastMode","Cast hiding scope"],
        ["display","spoilerStripReviews","Hide reviews on Spoiler Guard series"],
        ["display","spoilerAdvancedMode","Enable advanced per-category reveals"],
        ["display","spoilerNextEpisodeStripTitle","Next episode: keep title hidden"],
        ["display","spoilerNextEpisodeStripOverview","Next episode: keep description hidden"],
        ["display","spoilerNextEpisodeStripRatings","Next episode: keep ratings hidden"],
        ["display","spoilerNextEpisodeStripImage","Next episode: keep image hidden"],
        ["display","spoilerCurrentSeasonStripTitle","Current season: keep titles hidden"],
        ["display","spoilerCurrentSeasonStripOverview","Current season: keep descriptions hidden"],
        ["display","spoilerCurrentSeasonStripRatings","Current season: keep ratings hidden"],
        ["display","DefaultLanguage","Default UI Language"],
        ["display","mdblistRatingsEnabled","Enable MDBList Ratings"],
        ["display","mdblistRatingsShowOnItemDetails","Show Ratings Row on Item Details"],
        ["display","mdblistRatingsShowPercentSymbol","Show % Symbol"],
        ["display","mdblistRatingsScale","Rating Scale"],
        ["display","mdblistRatingsFetchEnabled","Fetch Ratings from MDBList"],
        ["display","mdblistFetchReserve","Fetch Task Reserve"],
        ["display","mdblistRatingsAutoSyncEnabled","Sync Ratings from MDBList to Jellyfin"],
        ["display","mdblistCommunityRatingSource","Star Rating Source (Community Rating)"],
        ["display","mdblistCommunityRatingFallbackSource","Star Rating Fallback Source"],
        ["display","mdblistCriticRatingSource","Tomato Rating Source (Critic Rating)"],
        ["display","mdblistCriticRatingFallbackSource","Tomato Rating Fallback Source"],
        ["display","mdblistRatingsOverwriteExisting","Overwrite Existing Jellyfin Ratings"],
        ["playback","autoPauseEnabled","Auto-pause on tab switch"],
        ["playback","autoResumeEnabled","Auto-resume on tab switch"],
        ["playback","autoPipEnabled","Auto Picture-in-Picture on tab switch"],
        ["playback","longPress2xEnabled","Long press/hold for 2x speed β"],
        ["playback","showPlaybackRatingBadge","Show Age Rating When Playback Starts"],
        ["playback","pauseScreenEnabled","Enable Custom Pause Screen"],
        ["playback","autoSkipIntro","Auto-skip Intro"],
        ["playback","autoSkipOutro","Auto-skip Outro"],
        ["playback","autoSkipRecap","Auto-skip Recap"],
        ["playback","autoSkipPreview","Auto-skip Preview"],
        ["playback","autoSkipCommercial","Auto-skip Commercial"],
        ["playback","disableCustomSubtitleStyles","Disable Custom Subtitle Styles by default"],
        ["playback","subtitleSyncButtonEnabled","Show Subtitle Sync Button in the Player"],
        ["playback","DefaultSubtitleStyle","Default Subtitle Style"],
        ["playback","DefaultSubtitleSize","Default Subtitle Size"],
        ["playback","DefaultSubtitleFont","Default Subtitle Font"],
        ["playback","DefaultSubtitleTextEffect","Default Subtitle Text Effect"],
        ["playback","HelpPanelAutocloseDelay","Shortcuts Panel Autoclose Delay (ms)"],
        ["playback","ToastDuration","Toast Notification Duration (ms)"],
        ["pages","bookmarksEnabled","Enable Bookmarks Feature"],
        ["pages","bookmarksUseNativeTab","Add Bookmarks as a native Home tab"],
        ["pages","bookmarksUsePluginPages","Use Plugin Pages for Bookmarks Library"],
        ["pages","bookmarksUseCustomTabs","Use Custom Tabs for Bookmarks"],
        ["pages","bookmarksAutoCreateCustomTab","Add the Custom Tabs entry for me"],
        ["pages","hiddenContentEnabled","Enable Hidden Content"],
        ["pages","hiddenContentUseNativeTab","Add Hidden Content as a native Home tab"],
        ["pages","hiddenContentUsePluginPages","Use Plugin Pages for Hidden Content"],
        ["pages","hiddenContentUseCustomTabs","Use Custom Tabs for Hidden Content"],
        ["pages","hiddenContentAutoCreateCustomTab","Add the Custom Tabs entry for me"],
        ["pages","hiddenContentAdmin","Let admins view and manage other users' hidden content"],
        ["pages","hiddenContentDefaultEnabled","Hidden Content enabled by default"],
        ["pages","hiddenContentDefaultShowHideButtons","Show \"Hide\" buttons by default"],
        ["pages","hiddenContentDefaultShowHideConfirmation","Show confirmation dialog before hiding"],
        ["pages","hiddenContentDefaultShowButtonJellyseerr","Show \"Hide\" button on Seerr search results"],
        ["pages","hiddenContentDefaultShowButtonDetails","Show \"Hide\" button on item details pages"],
        ["pages","hiddenContentDefaultShowButtonLibrary","Show \"Hide\" button on library / home cards"],
        ["pages","hiddenContentDefaultShowButtonCast","Show \"Hide\" button on cast / actor cards"],
        ["pages","hiddenContentDefaultFilterLibrary","Filter Library & details pages"],
        ["pages","hiddenContentDefaultFilterSearch","Filter Search results"],
        ["pages","hiddenContentDefaultFilterContinueWatching","Filter Continue Watching"],
        ["pages","hiddenContentDefaultFilterNextUp","Filter Next Up"],
        ["pages","hiddenContentDefaultFilterUpcoming","Filter Upcoming episodes"],
        ["pages","hiddenContentDefaultFilterRecommendations","Filter Suggestions / recommendations"],
        ["pages","hiddenContentDefaultFilterDiscovery","Filter Discovery"],
        ["pages","hiddenContentDefaultFilterCalendar","Filter Calendar"],
        ["pages","hiddenContentDefaultFilterRequests","Filter Requests page"],
        ["pages","hiddenContentDefaultExperimentalHideCollections","Allow hiding collections, libraries, and playlists (experimental)"],
        ["pages","downloadsPageEnabled","Enable Requests Page"],
        ["pages","downloadsUseNativeTab","Add Requests as a native Home tab"],
        ["pages","downloadsUsePluginPages","Use Plugin Pages for Requests"],
        ["pages","downloadsUseCustomTabs","Use Custom Tabs for Requests"],
        ["pages","downloadsAutoCreateCustomTab","Add the Custom Tabs entry for me"],
        ["pages","showDownloadsInRequests","Show Downloads in Requests Page"],
        ["pages","downloadsFilterByUserRequests","Filter Downloads by User Requests"],
        ["pages","downloadsPageShowIssues","Show Seerr Issues Section"],
        ["pages","downloadsShowHistory","Show Download History Section"],
        ["pages","downloadsHistoryAdminOnly","Restrict Download History to Admins"],
        ["pages","downloadsPagePollingEnabled","Enable Auto-Refresh"],
        ["pages","downloadsPollIntervalSeconds","Poll Interval (seconds)"],
        ["pages","calendarPageEnabled","Enable Calendar Page"],
        ["pages","calendarUseNativeTab","Add Calendar as a native Home tab"],
        ["pages","calendarUsePluginPages","Use Plugin Pages"],
        ["pages","calendarUseCustomTabs","Use Custom Tabs"],
        ["pages","calendarAutoCreateCustomTab","Add the Custom Tabs entry for me"],
        ["pages","calendarFirstDayOfWeek","First Day of Week"],
        ["pages","calendarTimeFormat","Time Format"],
        ["pages","calendarHighlightFavorites","Highlight Favorites/Watchlist"],
        ["pages","calendarHighlightWatchedSeries","Highlight Watched Series"],
        ["pages","calendarFilterByLibraryAccess","Filter by Library Access"],
        ["pages","calendarShowOnlyRequested","Show Requested Only (Default)"],
        ["pages","calendarForceOnlyRequested","Force Only Requested Items"],
        ["pages","recommendationsPageEnabled","Enable Recommendations Page"],
        ["pages","recommendationsUseNativeTab","Add Recommendations as a native Home tab"],
        ["pages","recommendationsUsePluginPages","Use Plugin Pages"],
        ["pages","recommendationsUseCustomTabs","Use Custom Tabs"],
        ["pages","recommendationsAutoCreateCustomTab","Add the Custom Tabs entry for me"],
        ["pages","activityFeedEnabled","Enable Activity Feed"],
        ["pages","activityFeedUseNativeTab","Add Activity as a native Home tab"],
        ["pages","activityFeedUsePluginPages","Use Plugin Pages"],
        ["pages","activityFeedUseCustomTabs","Use Custom Tabs"],
        ["pages","activityFeedAutoCreateCustomTab","Add the Custom Tabs entry for me"],
        ["pages","activityFeedShowWatched","Show recently watched"],
        ["pages","activityFeedShowFavorited","Show recently favorited"],
        ["pages","activityFeedShowReviewed","Show recently reviewed"],
        ["pages","activityFeedShowActiveStreams","Show Active Streams section"],
        ["pages","activityFeedOwnOnlyForNonAdmins","Non-admins only see their own activity"],
        ["pages","catchUpEnabled","Enable Catch Up"],
        ["pages","catchUpUseNativeTab","Add Catch Up as a native Home tab"],
        ["pages","catchUpUsePluginPages","Use Plugin Pages"],
        ["pages","catchUpUseCustomTabs","Use Custom Tabs"],
        ["pages","catchUpAutoCreateCustomTab","Add the Custom Tabs entry for me"],
        ["pages","catchUpLogEnabled","Record Catch Up activity"],
        ["pages","leavingSoonPageEnabled","Enable the Leaving Soon page"],
        ["pages","leavingSoonPageUseNativeTab","Add Leaving Soon as a native Home tab"],
        ["pages","leavingSoonPageUsePluginPages","Use Plugin Pages"],
        ["pages","leavingSoonPageUseCustomTabs","Use Custom Tabs"],
        ["pages","leavingSoonPageAutoCreateCustomTab","Add the Custom Tabs entry for me"],
        ["seerr","jellyseerrEnabled","Enable Seerr integration"],
        ["seerr","jellyseerrUrls","Seerr URL(s) (One per line)"],
        ["seerr","jellyseerrUrlMappings","Seerr URL Mappings"],
        ["seerr","jellyseerrShowSearchResults","Show Seerr Results in Search"],
        ["seerr","jellyseerrSearchExcludeLibraryItems","Exclude search items already in library"],
        ["seerr","showCollectionsInSearch","Show Collections in Seerr Results"],
        ["seerr","jellyseerrEnable4kRequests","Enable 4K Requests"],
        ["seerr","jellyseerrEnable4kTvRequests","Enable 4K TV Requests"],
        ["seerr","jellyseerrShowAdvanced","Show advanced request options"],
        ["seerr","jellyseerrSingleSeasonRequestOnly","Only allow requesting one season at a time"],
        ["seerr","jellyseerrShowQuotaInfo","Show request quota info"],
        ["seerr","jellyseerrUseMoreInfoModal","Open results in \"More Info\" modal"],
        ["seerr","jellyseerrAvailablePosterLinksToJellyfin","Link available items' posters straight to Jellyfin"],
        ["seerr","jellyseerrShowReportButton","Show \"Report Issue\" button on items"],
        ["seerr","jellyseerrShowIssueIndicator","Show open issue indicator"],
        ["seerr","showElsewhereOnJellyseerr","Show Streaming Providers on Posters"],
        ["seerr","jellyseerrShowDetailPageLink","Show Seerr link on item detail pages"],
        ["seerr","jellyseerrShowDetailPageLinkAsText","Show as text instead of icon"],
        ["seerr","jellyseerrShowSimilar","Show similar items"],
        ["seerr","jellyseerrShowRecommended","Show recommended items"],
        ["seerr","jellyseerrShowRequestMoreOnSeries","Show \"Request More\" button on Series"],
        ["seerr","jellyseerrExcludeLibraryItems","Exclude items already in library"],
        ["seerr","jellyseerrExcludeBlocklistedItems","Exclude blocklisted items"],
        ["seerr","jellyseerrShowNetworkDiscovery","Show \"More from Network\""],
        ["seerr","jellyseerrShowGenreDiscovery","Show \"More Genre\""],
        ["seerr","jellyseerrShowTagDiscovery","Show \"More Tag\""],
        ["seerr","jellyseerrShowPersonDiscovery","Show \"More from Actor\""],
        ["seerr","jellyseerrShowCollectionDiscovery","Show missing collection movies"],
        ["seerr","jellyseerrFilterYear","Released"],
        ["seerr","jellyseerrFilterScore","Score"],
        ["seerr","jellyseerrFilterVotes","Votes"],
        ["seerr","jellyseerrFilterRuntime","Runtime"],
        ["seerr","jellyseerrFilterGenres","Genres"],
        ["seerr","jellyseerrFilterLanguage","Original language"],
        ["seerr","jellyseerrFilterContentRating","Content rating"],
        ["seerr","jellyseerrFilterStreaming","Streaming services"],
        ["seerr","jellyseerrFilterKeywords","Keywords"],
        ["seerr","jellyseerrFilterRole","Role (actor pages)"],
        ["seerr","autoSeasonRequestEnabled","Enable Automatic Advance Season Requests"],
        ["seerr","autoSeasonRequestRequireAllWatched","Require All Prior Episodes Watched"],
        ["seerr","autoSeasonRequestThresholdValue","Episodes Remaining Threshold"],
        ["seerr","autoMovieRequestEnabled","Enable Auto Movie Requests"],
        ["seerr","autoMovieRequestTriggerOnStart","When movie starts"],
        ["seerr","autoMovieRequestTriggerOnMinutesWatched","After X minutes watched"],
        ["seerr","autoMovieRequestMinutesWatched","Minutes Watched Threshold"],
        ["seerr","autoMovieRequestCheckReleaseDate","Only request if released"],
        ["seerr","autoMovieRequestQualityMode","Quality Profile Mode"],
        ["seerr","autoMovieRequestFallbackOn4k","Use default instead of 4K fallback"],
        ["seerr","autoRequestRemovalEnabled","Remove Watched Requests"],
        ["seerr","triggerSeerrScanOnItemAdded","Trigger Seerr recently-added scan when new Jellyfin items are added"],
        ["seerr","seerrScanDebounceSeconds","Debounce (seconds)"],
        ["seerr","addRequestedMediaToWatchlist","Requested media goes on the requester's watchlist"],
        ["seerr","syncJellyseerrWatchlist","Seerr → Jellyfin: add Seerr watchlist items to Jellyfin"],
        ["seerr","syncJellyfinWatchlistToSeerr","Jellyfin → Seerr: add Jellyfin watchlist items to Seerr"],
        ["seerr","preventWatchlistReAddition","Don't re-add items a user removed from Jellyfin"],
        ["seerr","watchlistMemoryRetentionDays","Remember removed items for (days)"],
        ["seerr","watchlistRemovalSync","When an item is removed from a watchlist"],
        ["seerr","jellyseerrAutoImportUsers","Auto import Jellyfin users to Seerr"],
        ["seerr","jellyseerrDisableCache","Disable server-side response cache"],
        ["seerr","jellyseerrResponseCacheTtlMinutes","Response Cache TTL (min)"],
        ["seerr","jellyseerrUserIdCacheTtlMinutes","User ID Cache TTL (min)"],
        ["arr","bazarrUrl","Bazarr URL"],
        ["arr","bazarrUrlMappings","Bazarr URL Mappings"],
        ["arr","shokoUrl","Shoko URL"],
        ["arr","shokoApiKey","Shoko API Key"],
        ["arr","shokoShowEpisodes","Episodes"],
        ["arr","shokoShowSpecials","Specials"],
        ["arr","shokoShowCredits","Credits (OP/ED)"],
        ["arr","shokoShowTrailers","Trailers"],
        ["arr","shokoShowParodies","Parodies"],
        ["arr","shokoShowOther","Other"],
        ["arr","shokoUrlMappings","Shoko URL Mappings"],
        ["arr","LeavingSoonMaintainerrEnabled","Use Maintainerr"],
        ["arr","LeavingSoonMaintainerrUrl","Maintainerr URL"],
        ["arr","LeavingSoonMaintainerrApiKey","Maintainerr API key"],
        ["arr","ReclaimerrEnabled","Use Reclaimerr"],
        ["arr","ReclaimerrUrl","Reclaimerr URL"],
        ["arr","ReclaimerrApiKey","Reclaimerr API token","ReclaimerrToken"],
        ["arr","ReclaimerrUserRequests","Let users request removals"],
        ["arr","ReclaimerrUserHeader","User header"],
        ["arr","LeavingSoonMaintainerrActions","Mark, keep and postpone from the item menu"],
        ["arr","LeavingSoonHomeRow","Leaving soon home row"],
        ["arr","LeavingSoonHideWatched","Hide watched titles in the home row"],
        ["arr","LeavingSoonRefreshHours","Refresh every (hours)"],
        ["arr","arrLinksEnabled","Enable *arr Links on Detail Pages"],
        ["arr","showArrLinksAsText","Show links as text"],
        ["arr","arrLinksShowStatusSingle","Show status badge for single-instance"],
        ["arr","arrTagsSyncEnabled","Enable Tags Sync"],
        ["arr","arrTagsPrefix","Tag Prefix"],
        ["arr","arrTagsClearOldTags","Clear old tags before sync"],
        ["arr","arrTagsShowAsLinks","Show synced tags as links"],
        ["arr","arrTagsSyncFilter","Sync to Jellyfin Filter"],
        ["arr","arrTagsLinksFilter","Show as Links Filter"],
        ["arr","arrTagsLinksHideFilter","Hide Specific Links Filter"],
        ["elsewhere","DEFAULT_REGION","Default Region"],
        ["elsewhere","elsewhereEnabled","Enable Elsewhere"],
        ["elsewhere","DEFAULT_PROVIDERS","Default Providers"],
        ["elsewhere","IGNORE_PROVIDERS","Ignore Providers"],
        ["elsewhere","ElsewhereUseSeerrRegion","Use each user's Seerr streaming region"],
        ["elsewhere","ElsewhereSeasonProviders","Per-season providers"],
        ["elsewhere","ElsewhereCustomBrandingText","Custom Branding Message"],
        ["elsewhere","ElsewhereCustomBrandingImageUrl","Custom Branding Icon URL"],
        ["elsewhere","reviewsExpandedByDefault","Expand reviews by default"],
        ["elsewhere","showReviews","Show TMDB Reviews"],
        ["elsewhere","showAnilistReviews","Show AniList Reviews"],
        ["elsewhere","reviewTranslationEnabled","Enable Review Translation"],
        ["elsewhere","reviewTranslationUrl","LibreTranslate URL (optional)"],
        ["elsewhere","reviewTranslationApiKey","LibreTranslate API Key (optional)"],
        ["elsewhere","showUserReviews","Enable User Written Reviews"],
        ["elsewhere","hideReviewsFromHiddenUsers","Hide reviews from hidden users"],
        ["elsewhere","hideReviewsFromDisabledUsers","Hide reviews from disabled users"],
        ["elsewhere","mirrorReviewRatingsToJellyfin","Also save review star ratings as the user's Jellyfin rating"],
        ["elsewhere","showUserRatingOnPosters","Show average user rating on poster cards"],
        ["elsewhere","showUserRatingDash","Show a dash on posters for unrated items"],
        ["elsewhere","showReleaseDate","Show Release/Air Date","ShowReleaseDates"],
        ["extras","coloredRatingsEnabled","Colored Ratings Backgrounds"],
        ["extras","themeSelectorEnabled","Theme Selector (Jellyfish)"],
        ["extras","coloredActivityIconsEnabled","Colored Dashboard Icons"],
        ["extras","loginImageEnabled","Profile Picture on Login","EnableLoginImage"],
        ["extras","pluginIconsEnabled","Custom Plugin Menu Icons"],
        ["extras","activeStreamsEnabled","Active Streams Header Widget"],
        ["extras","activeStreamsAllUsers","Show widget to non-admins"],
        ["extras","letterboxdEnabled","Enable Letterboxd Links"],
        ["extras","showLetterboxdLinkAsText","Show link as text"],
        ["extras","metadataIconsEnabled","Enable Metadata Icons (Druidblack)"],
        ["extras","customPluginLinks","Sidebar Custom Links"],
        ["extras","enableCustomSplashScreen","Enable Splash Screen Override"],
        ["extras","splashScreenImageUrl","Splash Screen Image URL"],
        ["admin","analyticsEnabled","Share Anonymous Usage Statistics"],
        ["admin","analyticsShareFeatureFlags","Feature toggle states (on/off only)"],
        ["admin","analyticsShareUsageCounts","Feature usage counts"],
        ["admin","analyticsShareDataSizes","Data file sizes (bytes only, never contents)"],
        ["admin","analyticsReportIntervalDays","Reporting interval (days)"],
        ["admin","maintenanceModeEnabled","Enable Maintenance Mode"],
        ["admin","maintenanceModeDurationMinutes","Duration (minutes)"],
        ["admin","maintenanceModeMessage","Login Page Banner Message"],
        ["admin","maintenanceModeNotificationMessage","Active Session Notification"],
        ["admin","maintenanceModeRemindOnPlayback","Remind on playback start"],
        ["admin","mmAction_accounts","Disable user accounts"],
        ["admin","mmAction_remote","Disable remote connections"],
        ["admin","maintenanceScheduleEnabled","Enable daily maintenance window"],
        ["admin","maintenanceScheduleMessage","Scheduled Banner Message"],
        ["admin","maintenanceScheduleNotificationMessage","Scheduled Session Notification"],
        ["admin","mmSchedAction_accounts","Disable user accounts"],
        ["admin","mmSchedAction_remote","Disable remote connections"],
        ["admin","devMode","Dev Mode"],
        ["keyboard","disableAllShortcuts","Disable Keyboard Shortcuts"],
    ].map(([tab, field, title, property]) => ({
        title, field, tab, group: enhancedName, href: enhanced, keywords: [field, property].filter(Boolean).join(' ')
    }));
    const personalSpeed = {
        title: 'Long Press for 2x Speed (β)', group: 'Jellyfin Enhanced · Personal',
        keywords: 'long press hold longPress2xEnabled playback speed 2×', personal: true
    };

    const normalize = value => value.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().trim();
    const readableName = value => value.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/[_-]+/g, ' ');
    const compact = value => normalize(value).replace(/[^\p{L}\p{N}]/gu, '');

    const fieldSelector = 'input:not([type=hidden],[type=button],[type=submit],[type=reset],[type=file],[type=search]), select, textarea';
    const activePage = '[data-role="page"]:not(.hide):not([hidden]):not([aria-hidden=true])';
    const targetClass = `${id}-target`;

    function pageKey(href) {
        const [path, query] = href.split('?');
        if (path !== '#/configurationpage') return href;
        return `${path}?name=${encodeURIComponent(new URLSearchParams(query).get('name') || '')}`;
    }

    function readFields(root, href, group) {
        const seen = new Set();
        return [...root.querySelectorAll(fieldSelector)].flatMap(control => {
            const field = control.id && !/^(?:[:«]|_r_)/.test(control.id) ? control.id : control.name;
            if (!field || seen.has(field)) return [];
            // Detached plugin markup does not associate explicit `for` labels in every browser.
            const linkedLabel = control.id && root.querySelector(`label[for="${CSS.escape(control.id)}"]`);
            const label = (control.labels?.[0] || linkedLabel || control.closest('label'))?.cloneNode(true);
            label?.querySelectorAll('[aria-hidden=true], .jea-badge, .jea-analytics').forEach(element => element.remove());
            const title = (control.getAttribute('aria-label') || label?.textContent || control.getAttribute('label') || '').replace(/\s+/g, ' ').trim();
            if (!title || /[${}]/.test(title)) return [];
            seen.add(field);
            const tab = control.closest('.jellyfin-tab-content')?.id;
            return [{ title, field, tab, group, href, keywords: `${field} ${control.name} ${readableName(field)}` }];
        });
    }

    async function readPluginFields(client, pages, access) {
        const fields = [];
        // Bound parallel reads. Templates stay detached and their scripts never run.
        for (let offset = 0; offset < pages.length && currentAdmin()?.userId === access.userId && window.ApiClient === client; offset += 4) {
            const batch = await Promise.allSettled(pages.slice(offset, offset + 4).map(async page => {
                const markup = await client.get(client.getUrl('web/ConfigurationPage', { name: page.name }));
                const template = document.createElement('template');
                template.innerHTML = markup;
                return readFields(template.content, page.href, page.title);
            }));
            batch.forEach(result => { if (result.status === 'fulfilled') fields.push(...result.value); });
        }
        return fields;
    }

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
                name: Name,
                group: 'Plugin',
                href: `#/configurationpage?name=${encodeURIComponent(Name)}`,
                keywords: Name,
                mainMenu: Boolean(EnableInMainMenu)
            }];
        });
    }

    function find(entries, query) {
        const phrase = normalize(query).replace(/×/g, 'x');
        if (!phrase) return entries.slice(0, 8);
        const words = phrase.split(/\s+/);
        return entries.map(entry => {
            const title = normalize(entry.title).replace(/×/g, 'x');
            const text = `${title} ${normalize(entry.group)} ${normalize(entry.keywords)} ${normalize(readableName(entry.field || ''))}`;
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
        .${targetClass} { outline: 3px solid #44c7ff; outline-offset: 4px; scroll-margin-block: 4rem; }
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
    let displayedEntries = [];
    let pluginStatus = '';
    let opening = 0;
    let openedOn = '';
    let targetRequest = 0;
    let pluginCache;
    let visitedAccess;
    const visited = new Map();

    function visiblePage() {
        return [...document.querySelectorAll(activePage)].reverse().find(page => page.getClientRects().length);
    }

    function highlight(control) {
        const target = control.closest('.checkboxContainer, .inputContainer, .selectContainer, label') || control;
        target.classList.add(targetClass);
        target.scrollIntoView({ block: 'center' });
        control.focus({ preventScroll: true });
        setTimeout(() => target.classList.remove(targetClass), 4000);
    }

    async function openPersonalSpeed(access, request) {
        const plugin = window.JellyfinEnhanced;
        if (!plugin?.showEnhancedPanel) return;
        if (!document.getElementById('jellyfin-enhanced-panel')) await plugin.showEnhancedPanel();
        if (request !== targetRequest || currentAdmin()?.userId !== access.userId || window.ApiClient !== access.client) return;
        const panel = document.getElementById('jellyfin-enhanced-panel');
        panel?.querySelector('button.tab-button[data-tab="playback"]')?.click();
        const control = panel?.querySelector('#longPress2xEnabled');
        if (control?.getClientRects().length) highlight(control);
    }

    async function navigate(entry, access) {
        const request = ++targetRequest;
        if (entry.personal) {
            await openPersonalSpeed(access, request);
            return;
        }
        const destination = pageKey(entry.href);
        const changingPage = destination !== pageKey(window.location.hash);
        const field = CSS.escape(entry.field || '');
        const selector = entry.field ? `#${field}, [name="${field}"]` : null;
        const previous = changingPage && selector ? visiblePage()?.querySelector(selector) : null;
        if (changingPage) window.location.hash = entry.href;
        if (!selector) return;
        // Jellyfin loads plugin and dashboard views asynchronously. Only unwrap the field on its destination page.
        for (let attempt = 0; attempt < 40; attempt++) {
            await new Promise(resolve => setTimeout(resolve, 125));
            if (request !== targetRequest || currentAdmin()?.userId !== access.userId ||
                window.ApiClient !== access.client || pageKey(window.location.hash) !== destination) return;
            const page = visiblePage();
            if (destination === enhanced && page?.id !== 'JellyfinEnhancedPage') continue;
            const control = page?.querySelector(selector);
            if (control === previous || !control?.matches(fieldSelector)) continue;
            const tab = entry.tab && page.querySelector(`.jellyfin-tab-button[data-tab="${CSS.escape(entry.tab)}"]`);
            if (tab && !tab.classList.contains('active')) {
                tab.click();
                continue;
            }
            for (let details = control.closest('details'); details; details = details.parentElement.closest('details')) {
                details.open = true;
            }
            if (control.getClientRects().length) {
                highlight(control);
                return;
            }
        }
    }

    function combine(fields) {
        const unique = new Map();
        for (const field of fields) {
            const key = `${field.href}|${field.field}`;
            const previous = unique.get(key);
            unique.set(key, previous ? { ...previous, ...field, keywords: `${previous.keywords} ${field.keywords}` } : field);
        }
        return [...unique.values()];
    }

    function loadPlugins(access) {
        const { client, userId } = access;
        if (pluginCache?.client === client && pluginCache.userId === userId && pluginCache.expires > Date.now()) {
            return pluginCache;
        }
        const pages = client.get(client.getUrl('web/ConfigurationPages')).then(pluginPages);
        const cache = { client, userId, pages, expires: Date.now() + 300000 };
        cache.fields = pages.then(list => readPluginFields(client, list, access)).catch(() => {
            if (pluginCache === cache) pluginCache = undefined;
            return [];
        });
        pluginCache = cache;
        return cache;
    }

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

    function render(preserveSelection = false) {
        const active = preserveSelection ? displayedEntries[selected] : undefined;
        const previousScroll = list.scrollTop;
        displayedEntries = find(entries, input.value);
        const activeIndex = active ? displayedEntries.findIndex(entry =>
            entry.href === active.href && entry.field === active.field && entry.personal === active.personal) : -1;
        selected = -1;
        options = displayedEntries.map((entry, index) => {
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
                const access = currentAdmin();
                if (access) navigate(entry, access).catch(error => console.warn('Jellyfin settings search:', error));
            });
            return option;
        });
        list.replaceChildren(...options);
        list.scrollTop = previousScroll;
        select(activeIndex === -1 ? (options.length ? 0 : -1) : activeIndex, activeIndex !== -1);
        status.textContent = pluginStatus || (options.length ? '' : 'No matching settings.');
    }

    async function open() {
        const access = currentAdmin();
        if (!access || dialog.open) return;
        input.value = '';
        if (visitedAccess?.client !== access.client || visitedAccess?.userId !== access.userId) {
            visited.clear();
            visitedAccess = access;
        }
        const here = pageKey(window.location.hash);
        const page = visiblePage();
        const adminPage = dashboard.find(entry => entry.href === here);
        if (page && adminPage) visited.set(here, readFields(page, here, adminPage.title));
        const personal = window.JellyfinEnhanced?.showEnhancedPanel ? [personalSpeed] : [];
        const rendered = [...visited.values()].flat();
        entries = [...dashboard, ...personal, ...rendered];
        pluginStatus = 'Loading plugin settings…';
        openedOn = window.location.hash;
        dialog.showModal();
        render();
        input.focus();
        const request = ++opening;
        const stillOpen = () => request === opening && dialog.open &&
            currentAdmin()?.userId === access.userId && window.ApiClient === access.client;
        try {
            const cache = loadPlugins(access);
            const pages = await cache.pages;
            if (!stillOpen()) return;
            const currentPlugin = pages.find(entry => entry.href === here);
            const livePage = visiblePage();
            if (livePage && currentPlugin) visited.set(here, readFields(livePage, here, currentPlugin.title));
            const defaults = pages.some(entry => entry.name === enhancedName) ? enhancedFields : [];
            const visitedFields = [...visited.values()].flat();
            entries = [...dashboard, ...pages, ...personal, ...combine([...defaults, ...visitedFields])];
            render(true);
            const fields = await cache.fields;
            if (!stillOpen()) return;
            entries = [...dashboard, ...pages, ...personal, ...combine([...defaults, ...fields, ...visitedFields])];
            pluginStatus = '';
        } catch {
            if (!stillOpen()) return;
            pluginStatus = 'Plugin settings are temporarily unavailable.';
        }
        render(true);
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
        if (dialog.open && openedOn !== window.location.hash) dialog.close();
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
