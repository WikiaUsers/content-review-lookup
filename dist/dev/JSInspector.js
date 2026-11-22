/**
 * JS Inspector
 *
 * @file JSInspector.js ([[w:c:dev:MediaWiki:JSInspector.js]])
 * @file JSInspector/style.css ([[w:c:dev:MediaWiki:JSInspector/style.css]])
 * @author 0.Phixley ([[User:0.Phixley]])
 * @version 1.1.0
 * @license CC BY-SA 3.0
 * 
 * @description Conveniently display the review status of a local MediaWiki JavaScript page linked to.
 * 
 * @requires MediaWiki (mw.config, mw.util, mw.loader, mw.hook)
 * @requires jQuery
 * @requires ContentReview (.content-review__widget)
 * @requires i18n ([[w:c:dev:MediaWiki:I18n-js/code.js]], Desktop mode only)
 * 
 * @example
 * // Configure JSInspector before loading the script.
 * window.JSInspectorConfig = {
 *    widgetSelector: '.content-review__widget',
 *    displayMode: 'tooltip',
 *    bridgeHeight: 1,
 *    showLatestRevision: true,
 *    showLastReviewedRevision: false,
 *    showLiveRevision: false
 * };
 * 
 * @see [[w:c:dev:JSInspector]]
 */

((mw, $) => {
    'use strict';

    // Prevent duplicate loading.
    if (window.JSInspectorLoaded) {
        return;
    }
    window.JSInspectorLoaded = true;

    // Blocklist
    if (['JSPages'].includes(mw.config.get('wgCanonicalSpecialPageName'))) {
        return;
    }

    // Configuration
    const config = $.extend(true, {
        widgetSelector: '.content-review__widget',
        displayMode: 'tooltip',
        bridgeHeight: 1,
        showLatestRevision: true,
        showLastReviewedRevision: false,
        showLiveRevision: false
    }, window.JSInspectorConfig || {});

    const displayMode = ['tooltip', 'indicator', 'both'].includes(config.displayMode)
        ? config.displayMode
        : 'tooltip';

    const canHover = window.matchMedia(
        '(hover: hover) and (pointer: fine)'
    ).matches;

    const useTooltip = canHover &&
        ['tooltip', 'both'].includes(displayMode);

    const useIndicator = !canHover ||
        ['indicator', 'both'].includes(displayMode);

    const leaveDelay = 100;
    const fadeDuration = 180;
    const moveDuration = 140;

    // Import stylesheet
    importArticles({
        type: 'style',
        articles: 'u:dev:MediaWiki:JSInspector/style.css'
    });

    // i18n
    let i18n = null;

    const msg = (key, fallback) => {
        return i18n ? i18n.msg(key).plain() : fallback;
    };

    if (useTooltip) {
        mw.hook('dev.i18n').add(i18nl => {
            i18nl.loadMessages('JSInspector', {
                cacheVersion: 1
            }).done(instance => {
                i18n = instance;
            });
        });

        importArticles({
            type: 'script',
            articles: 'u:dev:MediaWiki:I18n-js/code.js'
        });
    }

    // Shared state
    const statusCache = new Map();
    const statusDataCache = new Map();
    const prefetchedPages = new Set();
    const processedLinks = new WeakSet();

    let activeLink = null;
    let fadeTimer = null;
    let hideTimer = null;
    let moveTimer = null;
    let isFading = false;

    // Tooltip elements
    const tooltip = useTooltip ? $('<div>', {
        class: 'js-inspector-tooltip',
        role: 'tooltip'
    }) : null;

    const bridge = useTooltip ? $('<div>', {
        class: 'js-inspector-bridge'
    }) : null;

    const popup = useTooltip
        ? $('<div>', {
            class: 'js-inspector-popup'
        }).append(tooltip, bridge)
            .appendTo('body').hide()
        : null;

    // Get a valid local MediaWiki JavaScript page title.
    const getPageTitle = link => {
        // if (href.indexOf('#') !== -1) {
        //     return null;
        // }

        let url;

        try {
            url = new URL(link.href, location.href);
        } catch (error) {
            return null;
        }

        if (
            url.origin !== location.origin ||
            url.hash ||
            url.search
        ) {
            return null;
        }

        // Match the local wiki path.
        const scriptPath = mw.config.get('wgScriptPath') || '';
        const prefix = `${scriptPath}/wiki/`;

        if (url.pathname.indexOf(prefix) !== 0) {
            return null;
        }

        // Decode the complete title path.
        let pageName;

        try {
            pageName = decodeURIComponent(
                url.pathname.slice(prefix.length)
            ).replace(/_/g, ' ');
        } catch (error) {
            return null;
        }

        // Resolve the dev community interwiki prefix.
        pageName = pageName.replace(/^W:c:dev:/i, '');

        if (!/^MediaWiki:.+\.js$/i.test(pageName)) {
            return null;
        }

        const currentTitle = (mw.config.get('wgPageName') || '')
            .replace(/_/g, ' ');

        return pageName === currentTitle ? null : pageName;
    };

    // Fetch and parse a page's review widget.
    const fetchReviewStatus = pageName => {
        if (statusCache.has(pageName)) {
            return statusCache.get(pageName);
        }

        const request = fetch(mw.util.getUrl(pageName), {
            credentials: 'same-origin'
        }).then(response => {
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }

            return response.text().then(html => ({
                html,
                url: response.url
            }));
        }).then(({ html, url }) => {
            const doc = new DOMParser().parseFromString(html, 'text/html');
            const widget = doc.querySelector(config.widgetSelector);

            if (!widget) {
                return null;
            }

            return Array.from(
                widget.querySelectorAll('.content-review__status')
            ).slice(0, 3).map(node => {
                const match = node.className.match(
                    /content-review__status--([a-z-]+)/
                );

                const link = node.querySelector('a[href]');
                const textNode = node.cloneNode(true);

                textNode.querySelectorAll('a').forEach(anchor => {
                    anchor.remove();
                });

                return {
                    status: match ? match[1] : 'none',
                    revision: link ? link.textContent.trim() : null,
                    url: link
                        ? new URL(link.getAttribute('href'), url).href
                        : null,
                    text: textNode.textContent.trim()
                };
            });
        }).then(status => {
            statusDataCache.set(pageName, status);
            return status;
        });

        statusCache.set(pageName, request);

        request.catch(() => {
            if (statusCache.get(pageName) === request) {
                statusCache.delete(pageName);
            }
        });

        return request;
    };

    // Render review results.
    const renderTooltip = statuses => {
        tooltip.empty();

        const options = [
            config.showLatestRevision,
            config.showLastReviewedRevision,
            config.showLiveRevision
        ];

        const labels = [
            ['latest-revision', 'Latest revision'],
            ['last-reviewed-revision', 'Last reviewed revision'],
            ['live-revision', 'Live revision']
        ];

        const visibleStatuses = statuses
            .map((status, index) => ({ status, index }))
            .filter(item => options[item.index]);

        tooltip.attr(
            'data-status',
            visibleStatuses.length ? visibleStatuses[0].status : 'none'
        );

        visibleStatuses.forEach(({ status, index }) => {
            const row = $('<div>', {
                class: 'js-inspector-tooltip__row'
            });

            $('<span>', {
                class: `js-inspector-tooltip__indicator js-inspector-tooltip__indicator--${status.status}`
            }).appendTo(row);

            if (status.revision && status.url) {
                $('<a>', {
                    class: 'js-inspector-tooltip__link',
                    href: status.url,
                    title: status.revision
                }).text(status.revision)
                    .appendTo(row);
            }

            $('<span>', {
                class: 'js-inspector-tooltip__label'
            }).text(status.text)
                .appendTo(row);

            if (visibleStatuses.length > 1) {
                $('<span>', {
                    class: 'js-inspector-tooltip__type'
                }).text(msg(labels[index][0], labels[index][1]))
                    .prependTo(row);
            }

            tooltip.append(row);
        });
    };

    // Render a review status indicator.
    const renderIndicator = (link, statuses) => {
        const index = [
            config.showLatestRevision,
            config.showLastReviewedRevision,
            config.showLiveRevision
        ].findIndex(Boolean);

        if (index === -1 || !Array.isArray(statuses) || !statuses[index]) {
            return;
        }

        const status = statuses[index];

        $('<span>', {
            class: `js-inspector-tooltip__indicator js-inspector-tooltip__indicator--${status.status}`,
            'aria-hidden': 'true'
        }).insertBefore(link);
    };

    // Render a temporary message.
    const showMessage = message => {
        tooltip.empty().append(
            $('<span>', {
                class: 'js-inspector-tooltip__message'
            }).text(message)
        );
    };

    // Position the popup above its source link.
    const positionPopup = (animate, previousRect) => {
        if (!activeLink) {
            return;
        }

        const wasVisible = (
            popup.is(':visible') &&
            popup.css('visibility') !== 'hidden'
        );

        const shouldAnimate = animate && wasVisible && previousRect;

        clearTimeout(moveTimer);
        popup.removeClass('is-moving');

        // Measure the natural size before applying the target position.
        popup.css({
            display: 'block',
            width: '',
            left: shouldAnimate ? previousRect.left : 0,
            top: shouldAnimate ? previousRect.top : 0,
            visibility: wasVisible ? 'visible' : 'hidden'
        });

        const width = popup.outerWidth();
        const height = tooltip.outerHeight();
        const linkRect = activeLink.getBoundingClientRect();
        const gap = Math.max(0, Number(config.bridgeHeight) || 0);

        const left = Math.max(
            8,
            Math.min(
                linkRect.left + linkRect.width / 2 - width / 2,
                window.innerWidth - width - 8
            )
        );

        const top = Math.max(8, linkRect.top - height - gap);
        const actualGap = Math.max(0, linkRect.top - top - height);

        popup[0].style.setProperty(
            '--js-inspector-bridge-height',
            `${actualGap}px`
        );

        if (shouldAnimate) {
            // Restore the previous dimensions before starting the transition.
            popup.css({
                width: previousRect.width,
                left: previousRect.left,
                top: previousRect.top
            });

            void popup[0].offsetWidth;

            popup.addClass('is-moving').css({
                width,
                left,
                top,
                visibility: 'visible'
            });

            moveTimer = setTimeout(() => {
                popup.removeClass('is-moving');
                moveTimer = null;
            }, moveDuration);
        } else {
            popup.css({
                width: '',
                left,
                top,
                visibility: wasVisible ? 'visible' : 'hidden'
            });
        }
    };

    // Tooltip visibility
    const clearFadeTimer = () => {
        clearTimeout(fadeTimer);
        clearTimeout(hideTimer);

        fadeTimer = null;
        hideTimer = null;
        isFading = false;
    };

    const fadeOutTooltip = () => {
        if (isFading || !activeLink) {
            return;
        }

        isFading = true;

        popup.removeClass('is-visible');

        hideTimer = setTimeout(() => {
            if (isFading) {
                popup.hide().css('width', '').removeClass('is-moving');

                activeLink = null;
                isFading = false;
            }

            hideTimer = null;
        }, fadeDuration);
    };

    const scheduleFadeOut = () => {
        if (!activeLink || fadeTimer !== null || isFading) {
            return;
        }

        fadeTimer = setTimeout(() => {
            fadeTimer = null;
            fadeOutTooltip();
        }, leaveDelay);
    };

    const showTooltip = () => {
        clearFadeTimer();

        popup.show().css('visibility', 'visible');
        popup.addClass('is-visible');
    };

    // Display the result for a link.
    const handleLinkEnter = (link, pageName) => {
        clearFadeTimer();

        const wasVisible = (
            popup.is(':visible') &&
            popup.css('visibility') !== 'hidden'
        );

        const previousRect = wasVisible
            ? popup[0].getBoundingClientRect()
            : null;

        activeLink = link;

        const cached = statusDataCache.has(pageName);

        if (cached) {
            const status = statusDataCache.get(pageName);

            if (Array.isArray(status)) {
                renderTooltip(status);
            } else {
                showMessage(msg('error', 'Unable to retrieve review status.'));
            }

            positionPopup(wasVisible, previousRect);
            showTooltip();
            return;
        }

        showMessage(msg('loading', 'Loading...'));
        positionPopup(wasVisible, previousRect);
        showTooltip();

        fetchReviewStatus(pageName).then(status => {
            if (activeLink !== link) {
                return;
            }

            if (Array.isArray(status)) {
                renderTooltip(status);
            } else {
                showMessage(msg('error', 'Unable to retrieve review status.'));
            }

            positionPopup(false);
        }).catch(() => {
            if (activeLink === link) {
                showMessage(msg('error', 'Unable to retrieve review status.'));
                positionPopup(false);
            }
        });
    };

    // Pointer position helpers.
    const isInside = (rect, x, y) => {
        return (
            x >= rect.left &&
            x <= rect.right &&
            y >= rect.top &&
            y <= rect.bottom
        );
    };

    const updatePointerZone = (x, y) => {
        if (!activeLink) {
            return;
        }

        const linkRect = activeLink.getBoundingClientRect();
        const popupRect = tooltip[0].getBoundingClientRect();
        const bridgeRect = bridge[0].getBoundingClientRect();

        const inLink = isInside(linkRect, x, y);
        const inPopup = isInside(popupRect, x, y);
        const inBridge = isInside(bridgeRect, x, y);

        if (inPopup || inLink || inBridge) {
            clearFadeTimer();
            popup.addClass('is-visible');

            return;
        }

        scheduleFadeOut();
    };

    // Process page content.
    mw.hook('wikipage.content').add($content => {
        $content.find('a[href]').addBack('a[href]').each((_, link) => {
            if (processedLinks.has(link)) return;

            const pageName = getPageTitle(link);
            if (!pageName) return;

            processedLinks.add(link);

            if (useIndicator) {
                fetchReviewStatus(pageName)
                    .then(statuses => {
                        renderIndicator(link, statuses);
                    })
                    .catch(() => { });
            } else if (!prefetchedPages.has(pageName)) {
                prefetchedPages.add(pageName);
                fetchReviewStatus(pageName).catch(() => { });
            }

            if (!useTooltip) return;

            $(link)
                .on('mouseenter.jsInspectorTooltip', () => {
                    handleLinkEnter(link, pageName);
                })
                .on('mouseleave.jsInspectorTooltip', event => {
                    if (activeLink === link) {
                        updatePointerZone(event.clientX, event.clientY);
                    }
                });

            if (link.matches(':hover')) {
                handleLinkEnter(link, pageName);
            }
        });
    });

    if (useTooltip) {
        // Track movement only for link, bridge and tooltip interaction.
        $(document).on('mousemove.jsInspectorTooltip', event => {
            updatePointerZone(event.clientX, event.clientY);
        });

        // Keep the popup anchored to its link when the viewport changes.
        $(window).on('scroll.jsInspectorTooltip resize.jsInspectorTooltip', () => {
            if (activeLink && popup.is(':visible')) {
                positionPopup(false);
            }
        });
    }

})(mediaWiki, jQuery);