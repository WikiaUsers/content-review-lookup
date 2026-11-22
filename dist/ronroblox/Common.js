/* Any JavaScript here will be loaded for all users on every page load.  */

// Template:Tabs
$(function() {
	// If a sub-tab is 'selected', also make the parent tabs also 'selected'
	$('.at-selected').parents('.article-tabs li').each(function () {
		$(this).addClass('at-selected');
	});

	// Margin fix
	$('.article-tabs .at-selected .article-tabs').each(function () {
		// Get height of subtabsp
		var $TabsHeight = $(this).height();

		// Increase bottom margin of main tabs
		$(this).parents('.article-tabs').last().css('margin-bottom' , '+=' + $TabsHeight);
	});
});
// END of Template:Tabs

// tooltip thing
window.tooltips_config = {
    offsetX: 5,
    offsetY: 10,
    waitForImages: false,
    events: ['CustomEvent'],
    noCSS: false,
};
// end of tooltip thing

// UserTags Configuration
window.UserTagsJS = {
	modules: {},
	tags: {
		/* group: { associated tag data } */
		// staff ranks
		'head-of-wiki': {u:'Head of Wiki', order:-1, link:'Project:Wiki_Staff#Bureaucrats'},
		'founder': {u:'Founder', order:-1, link:'Project:Wiki_Staff#Bureaucrats'},
		'bureaucrat': {u:'Bureaucrat', order:1, link:'Project:Wiki_Staff#Bureaucrats'},
		'administrator': {u:'Administrator', order:1, link:'Project:Wiki_Staff#Administrators'},
		'dual-moderator': {u:'Dual Moderator', order:2, link:'Project:Wiki_Staff#Dual_Moderators'},
		'content-moderator': {u:'Content Moderator', order:2, link:'Project:Wiki_Staff#Content_Moderators'},
		'threadmoderator': {u:'Discussions Moderator', order:2, link:'Project:Wiki_Staff#Discussions_Moderators'},
		'ron-hos': {u:'RON Head of Staff', order:3, link:'Rise_of_Nations_Staff#Administrative'},
		'ron-senior-administrator': {u:'RON Senior Administrator', order:3, link:'Rise_of_Nations_Staff#Administrative'},
		// wiki contributor
		'wiki-contributor': {u:'Wiki Contributor', order:4, link:'Project:Wiki_Contributors'},
		// former wiki staff
		'former-bureau': {u:'Former Bureaucrat', order:5, link:'Project:Wiki_Staff#Former_Bureaucrats'},
		'former-admin': {u:'Former Administrator', order:6, link:'Project:Wiki_Staff#Former_Administrators'},
		'former-dual': {u:'Former Dual Moderator', order:7, link:'Project:Wiki_Staff#Former_Dual_Moderators'},		
		'former-cm': {u:'Former Content Moderator', order:7, link:'Project:Wiki_Staff#Former_Content_Moderators'},		
		'former-dm': {u:'Former Discussions Moderator', order:7, link:'Project:Wiki_Staff#Former_Discussions_Moderators'},			
	}
};

UserTagsJS.modules.implode = {
	// Merge sysop/mod ranks into a single tag
	'administrator': ['sysop'],
	'dual-moderator': ['content-moderator', 'threadmoderator'],
};

UserTagsJS.modules.metafilter = {
	// Hide redundant lower ranks when a higher rank is present
	'administrator':     ['bureaucrat'],
	'sysop':             ['bureaucrat', 'ron-hos'],
	'content-moderator': ['administrator', 'dual-moderator'],
	'threadmoderator':   ['administrator', 'dual-moderator'],
	'dual-moderator':    ['administrator'],
};

UserTagsJS.modules.custom = {
	/* 'user': [groups] */
	// Current Staff
	
	// Bureaucrats
	'SuperGlitchyTheo': ['head-of-wiki','bureaucrat'],
	'3meraldKv': ['founder'],
	// Administrators
    'Standoffiish': ['administrator','wiki-contributor','former-bureau'],
	'Dxrknrg': ['administrator','wiki-contributor'],
	'Antiverta': ['administrator','wiki-contributor'],
	
	// Dual Moderators

	// Content Moderators
	'Mysþıc': ['content-moderator','wiki-contributor'],
	'Sorayaann': ['content-moderator','wiki-contributor'],
	// Junior Content Moderators

	// Discussions Moderators
	'YugoMafia': ['threadmoderator'],
	'RXRunner27': ['threadmoderator'],
	// Junior Discussion Moderators

	// RON Senior Staff
	'FamicomBruv': ['ron-senior-administrator','retired-staff'],
	
	// Wiki Contributors
	'Cipherusxzy': ['wiki-contributor'],
	'HaHaBlah': ['wiki-contributor','former-admin'],
	'RyeThePies': ['wiki-contributor','former-cm'],
	'Thethingiforgor': ['wiki-contributor'],
	'Pro10boy2228': ['wiki-contributor'],
	'Blazarvortexd': ['wiki-contributor'],
	'Ameer.Jor': ['wiki-contributor'],
	'The Dimensional Doctor': ['wiki-contributor'],
	'Fish The 4th': ['wiki-contributor'],
	'IvoryCreamy': ['wiki-contributor'],
	
	// Retired Wiki Staff
	// Retired Bureaucrats
	'RabbyDevs': ['former-bureau'],
	'Aurawra': ['former-bureau'],
	'TheRichSeries': ['former-bureau'],
	'ZackRoN00': ['former-bureau'],
	'MP1Player': ['former-bureau'],
	'HolyMoa': ['former-bureau'],
	
	// Retired Administrators
	'Yxrae': ['former-admin'],
	'GrayshaValor': ['former-admin'],
	'Man with no name or life': ['former-admin'],
	'RedElephantKing': ['former-admin'],
	'Arrokotth': ['former-admin'],
	'Vector Sigma': ['former-admin'],
	'Zidium': ['former-admin'],
	'OfficialKhrome': ['former-admin'],
	'DefoNotSyki': ['former-admin'],
	'LollipopWut': ['former-admin'],
	
	// Retired Dual Moderators
	'Awsomemysticcheese': ['former-dual'],
	'YesIHaveAnAccount': ['former-dual'],
	'Superduperwhoopershmooperregularperson': ['former-dual'],
	'Polloloko0o': ['former-dual'],
	
	// Retired Content Moderators
	'Bazyli123': ['former-cm'],
	'PenguinTech': ['former-cm'],
	'Eddy0725': ['former-cm'],
	'Nikograd': ['former-cm'],
	'Jjc0308': ['former-cm'],
	'Piteous': ['former-cm'],
	'CrusaderRosehip': ['former-cm'],
	'Pancake1824': ['former-cm'],
	'Imnotacan': ['former-cm'],
	'JHRacer': ['former-cm'],
	'NoobINFe': ['former-cm'],
	'S9 Closing Logo WikiReturnss': ['former-cm'],
	'TheSeal27': ['former-cm'],
	'Mylan389': ['former-cm'],
	'The Ukulele Man': ['former-cm'],
	'Alan Builder': ['former-cm'],
	'Kaisergluck': ['former-cm'],
	'DarkTonics': ['former-cm'],
	'Therealusman': ['former-cm'],
	'Zarc.0724': ['former-cm'],
	'Quinncm': ['former-cm'],
	'DragooNit': ['former-cm'],
	'Silkened': ['former-cm'],
	
	// Retired Discussions Moderators
	'CreeperSPG': ['former-dm'],
	'CrunchMCMunch': ['former-dm'],
	'Feepemaster': ['former-dm'],
	'Adogeeats25': ['former-dm'],
	'Nexandr': ['former-dm'],
	'Hisslandia': ['former-dm'],
	'The Shashophille': ['former-dm'],
	'Kaiyie': ['former-dm'],
};

//* LockOldComments.js Configuration *//
window.lockOldComments = (window.lockOldComments || {});
window.lockOldComments.limit = 30;
window.lockOldComments.addNoteAbove = true;

//* Page Purge *//
mw.loader.using('mediawiki.api').then(function () {
    var busy = false;
    $(document).on('click', '.purge-button', function (e) {
        e.preventDefault();
        if (busy) return;
        busy = true;
        var $btn = $(this);
        $btn.text('Refreshing…');
        new mw.Api().post({
            action: 'purge',
            titles: mw.config.get('wgPageName')
        }).then(function () {
            location.reload();
        }, function () {
            $btn.text('Refresh failed, try again');
            setTimeout(function () { busy = false; }, 5000);
        });
    });
});

/* =============================================
   MODIFIER CALCULATOR RIGHT RAIL & MODAL 
   ============================================= */
mw.loader.using(['mediawiki.util', 'mediawiki.api']).then(function () {
    var modalHTML = `
    <div id="mc-modal-overlay" style="display: none; position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; background: rgba(0,0,0,0.9); z-index: 99999; align-items: center; justify-content: center; padding: 20px; box-sizing: border-box;">
        <div id="mc-modal-content" style="position: relative; width: 100%; height: 100%; max-width: 1400px; background: #111; border: 2px solid #800000; border-radius: 8px; display: flex; flex-direction: column; overflow: hidden; box-shadow: 0 0 30px rgba(0,0,0,0.9);">
            
            <div id="mc-modal-header" style="position: relative; z-index: 10; display: flex; justify-content: space-between; align-items: center; padding: 10px 20px; background: #1a1a1b; border-bottom: 1px solid #3a3a3b; color: white; flex-shrink: 0;">
                <span style="font-weight: bold; font-size: 18px; letter-spacing: 1px; text-transform: uppercase; display: flex; align-items: center;">
                    <span class="mc-beta-badge">NEW</span>Modifier Calculator
                </span>
                <div style="display: flex; align-items: center; gap: 14px;">
                    <button type="button" id="mc-jump-top-btn" disabled style="display: inline-flex; align-items: center; justify-content: center; height: 30px; padding: 0 11px; background: #222; color: #777; border: 1px solid #3a3a3b; border-radius: 4px; font-size: 12px; font-weight: 600; line-height: 1; cursor: not-allowed; opacity: 0.45; box-sizing: border-box; transition: opacity 0.15s, color 0.15s, border-color 0.15s, background-color 0.15s;">Jump To Top</button>
                    <label id="mc-sticky-label" style="display: inline-flex; align-items: center; gap: 6px; height: 30px; padding: 0 11px; background: #222; color: #ccc; border: 1px solid #3a3a3b; border-radius: 4px; font-size: 12px; font-weight: 600; line-height: 1; cursor: pointer; user-select: none; box-sizing: border-box; transition: opacity 0.15s, color 0.15s, border-color 0.15s;">
                        <input type="checkbox" id="mc-sticky-controls-toggle" style="width: 14px; height: 14px; margin: 0; accent-color: #800000; cursor: pointer;">
                        Pin Controls
                    </label>
                    <a href="/wiki/Project:Modifier_Calculator" target="_blank" rel="noopener noreferrer" id="mc-doc-link" style="display: inline-flex; align-items: center; justify-content: center; height: 30px; padding: 0 11px; background: #222; color: #86abe5; border: 1px solid #3a3a3b; border-radius: 4px; text-decoration: none; font-size: 12px; font-weight: 600; line-height: 1; box-sizing: border-box; transition: opacity 0.15s, color 0.15s, border-color 0.15s;">View Documentation ↗</a>
                    <button type="button" id="mc-close-modal" aria-label="Close" style="display: inline-flex; align-items: center; justify-content: center; width: 30px; height: 30px; padding: 0; background: #222; color: #aaa; border: 1px solid #3a3a3b; border-radius: 4px; font-size: 20px; font-weight: 600; line-height: 1; cursor: pointer; box-sizing: border-box; transition: opacity 0.15s, color 0.15s, border-color 0.15s;">&times;</button>
                </div>
            </div>

            <div id="mc-modal-body" style="flex: 1; background: #111; color: #fff; padding: 20px; box-sizing: border-box; opacity: 0; transition: opacity 0.1s ease-in-out; overflow-y: auto; overflow-anchor: none; position: relative;">
                <div style="text-align: center; color: #888; margin-top: 50px;">Loading calculator...</div>
            </div>
        </div>
    </div>`;
    $('body').append(modalHTML);

    var $overlay = $('#mc-modal-overlay');
    var $body = $('#mc-modal-body');
    var $jumpTopBtn = $('#mc-jump-top-btn');
    var $stickyToggle = $('#mc-sticky-controls-toggle');
    var $stickyLabel = $('#mc-sticky-label');
    var $docLink = $('#mc-doc-link');
    var $closeBtn = $('#mc-close-modal');
    var hasLoaded = false;
    var $stickyWrapper = null;
    var listObserver = null;
    var stickyStorageKey = 'mcStickyControlsPinned';
    var savedScrollByTab = {
        toggle: 0,
        custom: 0
    };
    var isRestoringScroll = false;

    function saveStickyPreference(enabled) {
        try {
            window.localStorage.setItem(stickyStorageKey, enabled ? 'true' : 'false');
        } catch (err) {
            
        }
    }

    function getActiveTabName() {
        var $panelCustom = $body.find('#mc-panel-custom');
        if ($panelCustom.length && $panelCustom.is(':visible')) return 'custom';
        var $activeTab = $body.find('#mc-main-tabs .mc-tab-active');
        if ($activeTab.length > 0 && $activeTab.attr('data-tab') === 'custom') return 'custom';
        return 'toggle';
    }

    function isCustomTabActive() {
        return getActiveTabName() === 'custom';
    }

    function attachListObserver() {
        if (typeof MutationObserver !== 'function') return;
        if (listObserver) {
            listObserver.disconnect();
            listObserver = null;
        }
        var $sections = $body.find('#mc-sections');
        if ($sections.length > 0) {
            listObserver = new MutationObserver(function () {
                updateStickyState();
            });
            listObserver.observe($sections[0], { childList: true, subtree: true });
        }
    }

    function updateStickyBoxStyle(isChecked) {
        if (isChecked) {
            $stickyLabel.css({
                borderColor: '#800000',
                color: '#fff'
            });
        } else {
            $stickyLabel.css({
                borderColor: '#3a3a3b',
                color: '#ccc'
            });
        }
    }

    function getStickyOffset() {
        var isPinned = $stickyToggle.prop('checked') === true;
        if (!isPinned || !$stickyWrapper || !$stickyWrapper.length || !$stickyWrapper.hasClass('sticky-active')) {
            return 12;
        }
        var height = $stickyWrapper.outerHeight();
        return (typeof height === 'number' && isFinite(height) && height > 0) ? height + 12 : 12;
    }

    function getJumpTarget() {
        if (isCustomTabActive()) return null;
        var isPinned = $stickyToggle.prop('checked') === true;
        if (isPinned) {
            var $sections = $body.find('#mc-sections');
            if ($sections.length && $sections.is(':visible')) return $sections;
        }
        var $wrap = $body.find('#mc-wrap');
        return ($wrap.length && $wrap.is(':visible')) ? $wrap : null;
    }

    function setJumpTopEnabled(enabled) {
        var active = Boolean(enabled) && !isCustomTabActive();
        $jumpTopBtn.prop('disabled', !active);
        if (active) {
            $jumpTopBtn.css({
                opacity: '1',
                color: '#fff',
                borderColor: '#800000',
                cursor: 'pointer'
            });
        } else {
            $jumpTopBtn.css({
                opacity: '0.45',
                color: '#777',
                borderColor: '#3a3a3b',
                cursor: 'not-allowed'
            });
        }
    }

    $jumpTopBtn.on('mouseenter', function () {
        if (!this.disabled) {
            $jumpTopBtn.css('opacity', '0.75');
        }
    });

    $jumpTopBtn.on('mouseleave', function () {
        if (!this.disabled) {
            $jumpTopBtn.css('opacity', '1');
        }
    });

    $stickyLabel.on('mouseenter', function () {
        $stickyLabel.css('opacity', '0.75');
    });

    $stickyLabel.on('mouseleave', function () {
        $stickyLabel.css('opacity', '1');
    });

    $docLink.on('mouseenter', function () {
        $docLink.css({
            opacity: '0.8',
            borderColor: '#555'
        });
    });

    $docLink.on('mouseleave', function () {
        $docLink.css({
            opacity: '1',
            borderColor: '#3a3a3b'
        });
    });

    $closeBtn.on('mouseenter', function () {
        $closeBtn.css({
            opacity: '0.8',
            color: '#fff',
            borderColor: '#555'
        });
    });

    $closeBtn.on('mouseleave', function () {
        $closeBtn.css({
            opacity: '1',
            color: '#aaa',
            borderColor: '#3a3a3b'
        });
    });

    function updateJumpTopButton() {
        if (!$overlay.length || !$overlay.is(':visible') || !$body.length || isCustomTabActive()) {
            setJumpTopEnabled(false);
            return;
        }

        var $target = getJumpTarget();
        if (!$target || !$target.length) {
            setJumpTopEnabled(false);
            return;
        }

        var bodyEl = $body[0];
        var targetEl = $target[0];
        if (!bodyEl || !targetEl || typeof bodyEl.getBoundingClientRect !== 'function' || typeof targetEl.getBoundingClientRect !== 'function') {
            setJumpTopEnabled(false);
            return;
        }

        var bodyRect = bodyEl.getBoundingClientRect();
        var targetRect = targetEl.getBoundingClientRect();
        var visibleTopEdge = bodyRect.top + getStickyOffset();
        var scrolledPast = visibleTopEdge - targetRect.top;

        var isPinned = $stickyToggle.prop('checked') === true;
        var halfwayThreshold;
        if (isPinned) {
            var targetHeight = typeof targetEl.scrollHeight === 'number' && targetEl.scrollHeight > 0
                ? targetEl.scrollHeight
                : targetRect.height;
            halfwayThreshold = Math.max(150, targetHeight * 0.5);
        } else {
            var maxScroll = Math.max(0, (bodyEl.scrollHeight || 0) - (bodyEl.clientHeight || 0));
            halfwayThreshold = Math.max(150, maxScroll * 0.5);
        }

        setJumpTopEnabled(scrolledPast >= halfwayThreshold);
    }

    function updateStickyState() {
        var isEnabled = $stickyToggle.prop('checked') === true;
        updateStickyBoxStyle(isEnabled);

        if (!$stickyWrapper || !$stickyWrapper.length) {
            updateJumpTopButton();
            return;
        }
        var hasModifiers = $stickyWrapper.closest('#mc-wrap').find('#mc-sections .mc-section').length > 0;

        if (isEnabled && hasModifiers) {
            $stickyWrapper.addClass('sticky-active');
        } else {
            $stickyWrapper.removeClass('sticky-active');
        }

        saveStickyPreference(isEnabled);
        updateJumpTopButton();
    }

    $stickyToggle.on('change', updateStickyState);

    $overlay.on('mousedown', '#mc-main-tabs .mc-tab', function () {
        if (!$body.length || !$body[0]) return;
        var currentTab = getActiveTabName();
        if (typeof $body[0].scrollTop === 'number') {
            savedScrollByTab[currentTab] = $body[0].scrollTop;
        }
    });

    $overlay.on('click', '#mc-main-tabs .mc-tab', function () {
        var targetTab = $(this).attr('data-tab') === 'custom' ? 'custom' : 'toggle';
        var desiredScroll = savedScrollByTab[targetTab] || 0;
        var bodyEl = $body[0];
        if (!bodyEl) return;

        var prevBehavior = bodyEl.style.scrollBehavior;
        bodyEl.style.scrollBehavior = 'auto';

        var applyScroll = function () {
            var maxScroll = Math.max(0, (bodyEl.scrollHeight || 0) - (bodyEl.clientHeight || 0));
            isRestoringScroll = true;
            bodyEl.scrollTop = Math.min(desiredScroll, maxScroll);
            isRestoringScroll = false;
            updateJumpTopButton();
        };

        applyScroll();
        if (typeof window.requestAnimationFrame === 'function') {
            window.requestAnimationFrame(function () {
                applyScroll();
                bodyEl.style.scrollBehavior = prevBehavior;
            });
        } else {
            bodyEl.style.scrollBehavior = prevBehavior;
        }
    });

    $jumpTopBtn.on('click', function () {
        if (this.disabled || isCustomTabActive()) return;
        var $target = getJumpTarget();
        if (!$target || !$target.length || !$body.length) return;

        var bodyEl = $body[0];
        var targetEl = $target[0];
        if (!bodyEl || !targetEl || typeof bodyEl.getBoundingClientRect !== 'function' || typeof targetEl.getBoundingClientRect !== 'function') {
            return;
        }

        var bodyRect = bodyEl.getBoundingClientRect();
        var targetRect = targetEl.getBoundingClientRect();
        var currentScroll = typeof bodyEl.scrollTop === 'number' ? bodyEl.scrollTop : 0;
        var destTop = Math.max(0, currentScroll + (targetRect.top - bodyRect.top) - getStickyOffset());

        savedScrollByTab.toggle = destTop;

        if (typeof bodyEl.scrollTo === 'function') {
            bodyEl.scrollTo({
                top: destTop,
                behavior: 'smooth'
            });
        } else {
            bodyEl.scrollTop = destTop;
        }
    });

    $body.on('scroll', function () {
        if (!isRestoringScroll && $body.length && $body[0] && typeof $body[0].scrollTop === 'number') {
            savedScrollByTab[getActiveTabName()] = $body[0].scrollTop;
        }
        updateJumpTopButton();
    });

    function wrapControls() {
        if ($body.find('#mc-sticky-controls').length > 0) return;

        var $wrap = $body.find('#mc-wrap');
        if ($wrap.length === 0) return;

        var $controls = $wrap.find('> .mc-page-header, > .mc-row, > #mc-loaded-chips, > #mc-current-rp-selector, > .mc-result-card, > .mc-tabs');

        if ($controls.length > 0) {
            var $wrapper = $('<div id="mc-sticky-controls" class="mc-sticky-wrapper"></div>');

            $wrapper.append($controls);

            var $panelToggle = $wrap.find('> #mc-panel-toggle');
            var $filtersAndSearch = $panelToggle.children().not('.mc-global-select, #mc-selected-list, #mc-sections');
            $wrapper.append($filtersAndSearch);

            $wrap.prepend($wrapper);

            $stickyWrapper = $wrapper;
            attachListObserver();

            updateStickyState();
            $body.css('opacity', '1');
        }
    }

    $(document).on('click', '#mc-open-modal-btn', function (e) {
        e.preventDefault();

        savedScrollByTab.toggle = 0;
        savedScrollByTab.custom = 0;

        $stickyToggle.prop('checked', false);
        updateStickyBoxStyle(false);

        $overlay.css('display', 'flex');
        $('body').css('overflow', 'hidden');

        if (!hasLoaded) {
            $body.css('opacity', '0');

            new mw.Api().get({
                action: 'parse',
                page: 'Template:ModifierTool',
                format: 'json'
            }).done(function (data) {
                var parsedHtml = data && data.parse && data.parse.text && data.parse.text['*'];
                if (typeof parsedHtml === 'string' && parsedHtml.length > 0) {
                    $body.html(parsedHtml);
                } else {
                    $body.html('<div style="color: #f44336; text-align: center; margin-top: 50px;">Failed to load calculator data. Please try again.</div>');
                    $body.css('opacity', '1');
                    return;
                }
                hasLoaded = true;
                mw.hook('wikipage.content').fire($body);

                if (typeof MutationObserver === 'function') {
                    var observer = new MutationObserver(function () {
                        if ($body.find('#mc-wrap > .mc-row').length > 0) {
                            observer.disconnect();
                            wrapControls();
                        }
                    });
                    observer.observe($body[0], { childList: true, subtree: true });
                }

                setTimeout(function () { $body.css('opacity', '1'); }, 1000);
            }).fail(function () {
                $body.html('<div style="color: #f44336; text-align: center; margin-top: 50px;">Failed to load calculator data. Please try again.</div>');
                $body.css('opacity', '1');
            });
        } else {
            attachListObserver();
            updateStickyState();
            $body.css('opacity', '1');
        }
        updateJumpTopButton();
    });

    function closeModal() {
        if (listObserver) {
            listObserver.disconnect();
            listObserver = null;
        }
        $overlay.hide();
        $('body').css('overflow', '');
        setJumpTopEnabled(false);
    }
    $closeBtn.on('click', closeModal);
    $overlay.on('click', function (e) { if (e.target === e.currentTarget) closeModal(); });
    $(document).on('keydown', function (e) { if (e.key === 'Escape' && $overlay.is(':visible')) closeModal(); });

    var railTries = 0;
    var checkRail = setInterval(function () {
        if (++railTries > 150) { clearInterval(checkRail); return; }

        var $rail = $('#WikiaRail');

        if ($rail.length) {
            clearInterval(checkRail);

            if ($('#mc-open-modal-btn').length === 0) {
                var railHTML = `
                <div id="mc-custom-rail-module-wrapper" style="width: 100%;">
                    <div id="mc-custom-rail-module" class="rail-module" style="background: #1a1a1b; border: 1px solid #3a3a3b; border-radius: 6px; padding: 16px; color: #fff; text-align: center; margin-bottom: 16px; box-sizing: border-box; width: 100% !important; min-width: 100% !important; box-shadow: 0 2px 4px rgba(0,0,0,0.2);">
                        <h3 style="margin-top: 0; font-size: 15px; color: #fff; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 8px; display: flex; justify-content: center; align-items: center;">
                            <span class="mc-beta-badge">NEW</span>Modifier Calculator
                        </h3>
                        <p style="font-size: 13px; color: #888; margin-bottom: 16px; line-height: 1.4;">Calculate how modifiers affect your stats in-game. Currently in beta, expect bugs.</p>
                        <button type="button" id="mc-open-modal-btn" class="wds-button" style="width: 100%; background: #800000; color: #fff; border: none; padding: 10px; border-radius: 4px; cursor: pointer; font-weight: bold; font-size: 14px; box-sizing: border-box;">
                            Launch Calculator
                        </button>
                    </div>
                    <hr style="border: none !important; border-top: 1px solid #3a3a3b !important; margin: 15px 0 !important;">
                </div>`;

                var $wrapper = $(railHTML);

                var enforcePosition = function () {
                    var $discord = $rail.find('.discord-module, [class*="discord"]').first();
                    var $recentImages = $rail.find('.rail-module').filter(function () {
                        return $(this).text().toLowerCase().includes('recent images');
                    }).first();

                    if ($discord.length) {
                        if ($wrapper.prev()[0] !== $discord[0]) {
                            $wrapper.insertAfter($discord);
                        }
                    } else if ($recentImages.length) {
                        if ($wrapper.next()[0] !== $recentImages[0]) {
                            $wrapper.insertBefore($recentImages);
                        }
                    } else {
                        if ($wrapper.parent().length === 0) {
                            $rail.append($wrapper);
                        }
                    }
                };

                enforcePosition();

                if (typeof MutationObserver === 'function') {
                    var observer = new MutationObserver(function () {
                        enforcePosition();
                    });

                    observer.observe($rail[0], { childList: true });

                    setTimeout(function () {
                        observer.disconnect();
                    }, 5000);
                }
            }
        }
    }, 100);
});

// Load External .js
importArticle({
	type: "script",
    articles: [
        'MediaWiki:ModifierCalculator.js',
        'MediaWiki:Pseudo3d.js',
        'MediaWiki:HomepageUpdates.js',
	]
});