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
mw.loader.using(['mediawiki.util', 'mediawiki.api']).then(function() {
    
    var modalHTML = `
    <div id="mc-modal-overlay" style="display: none; position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; background: rgba(0,0,0,0.9); z-index: 99999; align-items: center; justify-content: center; padding: 20px; box-sizing: border-box;">
        <div id="mc-modal-content" style="position: relative; width: 100%; height: 100%; max-width: 1400px; background: #111; border: 2px solid #800000; border-radius: 8px; display: flex; flex-direction: column; overflow: hidden; box-shadow: 0 0 30px rgba(0,0,0,0.9);">
            
            <div id="mc-modal-header" style="position: relative; z-index: 10; display: flex; justify-content: space-between; align-items: center; padding: 10px 20px; background: #1a1a1b; border-bottom: 1px solid #3a3a3b; color: white; flex-shrink: 0;">
                <span style="font-weight: bold; font-size: 18px; letter-spacing: 1px; text-transform: uppercase; display: flex; align-items: center;">
                    <span class="mc-beta-badge">BETA</span>Modifier Calculator
                </span>
                <div style="display: flex; align-items: center;">
                    <label style="display: flex; align-items: center; gap: 6px; font-size: 13px; color: #aaa; cursor: pointer; margin-right: 20px; user-select: none;">
                        <input type="checkbox" id="mc-sticky-controls-toggle" style="width: 14px; height: 14px; accent-color: #800000; cursor: pointer;">
                        Pin Controls
                    </label>
                    <a href="/wiki/Modifier_Calculator" target="_blank" rel="noopener" style="color: #86abe5; text-decoration: none; margin-right: 15px; font-size: 13px;">View Documentation ↗</a>
                    <button id="mc-close-modal" style="background: none; border: none; color: #888; font-size: 28px; cursor: pointer; line-height: 1;">&times;</button>
                </div>
            </div>

            <div id="mc-modal-body" style="flex: 1; background: #111; color: #fff; padding: 20px; box-sizing: border-box; opacity: 0; transition: opacity 0.1s ease-in-out; overflow-y: auto; position: relative;">
                <div style="text-align: center; color: #888; margin-top: 50px;">Loading calculator...</div>
            </div>
        </div>
    </div>`;
    $('body').append(modalHTML);

    var $overlay = $('#mc-modal-overlay');
    var $body = $('#mc-modal-body');
    var hasLoaded = false;
    var $stickyWrapper = null;

    function updateStickyState() {
        if (!$stickyWrapper || !$stickyWrapper.length) return;
        var isEnabled = $('#mc-sticky-controls-toggle').prop('checked');
        var hasModifiers = $stickyWrapper.closest('#mc-wrap').find('#mc-sections .mc-section').length > 0;

        if (isEnabled && hasModifiers) {
            $stickyWrapper.addClass('sticky-active');
        } else {
            $stickyWrapper.removeClass('sticky-active');
        }
        
        localStorage.setItem('mcStickyControls', isEnabled ? 'true' : 'false');
    }

    $(document).on('change', '#mc-sticky-controls-toggle', updateStickyState);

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
            
            var $sections = $wrap.find('#mc-sections');
            if ($sections.length > 0) {
                var listObserver = new MutationObserver(function() {
                    updateStickyState();
                });
                listObserver.observe($sections[0], { childList: true, subtree: true });
            }

            updateStickyState();
            $body.css('opacity', '1');
        }
    }

    $(document).on('click', '#mc-open-modal-btn', function(e) {
        e.preventDefault();
        
        var isStickySaved = localStorage.getItem('mcStickyControls') !== 'false';
        $('#mc-sticky-controls-toggle').prop('checked', isStickySaved);

        $overlay.css('display', 'flex');
        $('body').css('overflow', 'hidden');

        if (!hasLoaded) {
            $body.css('opacity', '0');
            
            new mw.Api().get({
                action: 'parse',
                page: 'Template:ModifierTool',
                format: 'json'
            }).done(function(data) {
                if (data && data.parse && data.parse.text && data.parse.text['*']) {
                    $body.html(data.parse.text['*']);
                } else {
                    $body.html('<div style="color: #f44336; text-align: center; margin-top: 50px;">Failed to load calculator data. Please try again.</div>');
                    $body.css('opacity', '1');
                    return;
                }
                hasLoaded = true;
                mw.hook('wikipage.content').fire($body);

                var observer = new MutationObserver(function(mutations) {
                    if ($body.find('#mc-wrap > .mc-row').length > 0) {
                        observer.disconnect();
                        wrapControls();
                    }
                });
                observer.observe($body[0], { childList: true, subtree: true });

                setTimeout(function() { $body.css('opacity', '1'); }, 1000);

            }).fail(function() {
                $body.html('<div style="color: #f44336; text-align: center; margin-top: 50px;">Failed to load calculator data. Please try again.</div>');
                $body.css('opacity', '1');
            });
        } else {
            updateStickyState();
            $body.css('opacity', '1');
        }
    });

    function closeModal() {
        $overlay.hide();
        $('body').css('overflow', '');
    }
    $(document).on('click', '#mc-close-modal', closeModal);
    $overlay.on('click', function(e) { if (e.target === e.currentTarget) closeModal(); });
    $(document).on('keydown', function(e) { if (e.key === "Escape" && $overlay.is(':visible')) closeModal(); });

    var railTries = 0;
    var checkRail = setInterval(function() {
        if (++railTries > 150) { clearInterval(checkRail); return; }
        
        var $rail = $('#WikiaRail');
        
        if ($rail.length) {
            clearInterval(checkRail);
            
            if ($('#mc-open-modal-btn').length === 0) {
                var railHTML = `
                <div id="mc-custom-rail-module-wrapper" style="width: 100%;">
                    <div id="mc-custom-rail-module" class="rail-module" style="background: #1a1a1b; border: 1px solid #3a3a3b; border-radius: 6px; padding: 16px; color: #fff; text-align: center; margin-bottom: 16px; box-sizing: border-box; width: 100% !important; min-width: 100% !important; box-shadow: 0 2px 4px rgba(0,0,0,0.2);">
                        <h3 style="margin-top: 0; font-size: 15px; color: #fff; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 8px; display: flex; justify-content: center; align-items: center;">
                            <span class="mc-beta-badge">BETA</span>Modifier Calculator
                        </h3>
                        <p style="font-size: 13px; color: #888; margin-bottom: 16px; line-height: 1.4;">Calculate how modifiers affect your stats in-game.</p>
                        <button id="mc-open-modal-btn" class="wds-button" style="width: 100%; background: #800000; color: #fff; border: none; padding: 10px; border-radius: 4px; cursor: pointer; font-weight: bold; font-size: 14px; box-sizing: border-box;">
                            Launch Calculator
                        </button>
                    </div>
                    <hr style="border: none !important; border-top: 1px solid #3a3a3b !important; margin: 15px 0 !important;">
                </div>`;
                
                var $wrapper = $(railHTML);
                
                var enforcePosition = function() {
                    var $discord = $rail.find('.discord-module, [class*="discord"]').first();
                    var $recentImages = $rail.find('.rail-module').filter(function() {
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

                var observer = new MutationObserver(function() {
                    enforcePosition();
                });

                observer.observe($rail[0], { childList: true });
                
                setTimeout(function() {
                    observer.disconnect();
                }, 5000);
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