/* Hatnote link to Guide: pages on articles, breadcrumb back to the article on Guide: pages */
mw.loader.using(['mediawiki.api', 'mediawiki.util']).then(function () {
    'use strict';

    var GUIDE_NS = 112;
    var ICON_FILE = 'Disambig grey.webp';
    var STYLES_PAGE = 'Template:Hatnote/styles.css';
    var MAP_PAGE = 'MediaWiki:Gadget-SeeGuide.json';

    function normalize(title) {
        var t = String(title).replace(/_/g, ' ').replace(/\s+/g, ' ').trim();
        return t.charAt(0).toUpperCase() + t.slice(1);
    }

    function emptyMap() {
        return { guidesByArticle: {}, articlesByGuide: {} };
    }

    var mapPromise = null;
    function loadMap() {
        if (mapPromise) {
            return mapPromise;
        }
        mapPromise = new mw.Api().get({
            action: 'query',
            formatversion: 2,
            prop: 'revisions',
            rvprop: 'content',
            rvslots: 'main',
            titles: MAP_PAGE
        }).then(function (data) {
            var result = emptyMap();
            var page = ((data.query || {}).pages || [])[0];
            var content = page && page.revisions && page.revisions[0] &&
                page.revisions[0].slots.main.content;
            if (!content) {
                return result;
            }

            var raw;
            try {
                raw = JSON.parse(content);
            } catch (e) {
                mw.log.warn('SeeGuide: invalid JSON in ' + MAP_PAGE);
                return result;
            }

            Object.keys(raw).forEach(function (articleKey) {
                var article = normalize(articleKey);
                [].concat(raw[articleKey]).forEach(function (guideKey) {
                    if (typeof guideKey !== 'string') {
                        return;
                    }
                    var guide = normalize(guideKey);
                    (result.guidesByArticle[article] =
                        result.guidesByArticle[article] || []).push(guide);
                    (result.articlesByGuide[guide] =
                        result.articlesByGuide[guide] || []).push(article);
                });
            });
            return result;
        }, function () {
            return emptyMap();
        });
        return mapPromise;
    }

    function existingTitles(titles) {
        if (!titles.length) {
            return $.Deferred().resolve([]).promise();
        }
        return new mw.Api().get({
            action: 'query',
            formatversion: 2,
            prop: 'info',
            titles: titles.slice(0, 50).join('|')
        }).then(function (data) {
            return (((data.query || {}).pages || [])).filter(function (page) {
                return !page.missing && !page.invalid;
            }).map(function (page) {
                return page.title;
            });
        }, function () {
            return [];
        });
    }

    function unique(list) {
        return list.filter(function (item, i) {
            return list.indexOf(item) === i;
        });
    }

    // Hatnote
    function addHatnote() {
        if (!mw.config.get('wgArticleId') || $('#seeguide-box').length) {
            return;
        }

        var title = normalize(mw.config.get('wgTitle'));
        var namespaces = mw.config.get('wgFormattedNamespaces') || {};
        var prefix = (namespaces[GUIDE_NS] || 'Guide') + ':';

        // by naming convention
        var byConvention = new mw.Api().get({
            action: 'query',
            formatversion: 2,

            prop: 'info',
            titles: prefix + title,

            list: 'allpages',
            apnamespace: GUIDE_NS,
            apprefix: title + '/',
            apfilterredir: 'nonredirects',
            aplimit: 20
        }).then(function (data) {
            var query = data.query || {};
            var list = [];
            var main = (query.pages || [])[0];
            if (main && !main.missing && !main.invalid && !main.redirect) {
                list.push(main.title);
            }
            (query.allpages || []).forEach(function (page) {
                list.push(page.title);
            });
            return list;
        }, function () {
            return [];
        });

        // listed in the map
        var byMap = loadMap().then(function (map) {
            return existingTitles(map.guidesByArticle[title] || []);
        });

        $.when(byConvention, byMap).done(function (conventional, mapped) {
            var found = unique(conventional.concat(mapped));
            if (found.length) {
                renderHatnote(found);
            }
        });
    }

    function renderHatnote(found) {
        if (!$('.Hatnote-ntc').length) {
            mw.loader.load(
                mw.util.wikiScript() +
                    '?title=' + encodeURIComponent(STYLES_PAGE) +
                    '&action=raw&ctype=text/css',
                'text/css'
            );
        }

        // Same structure as [[Module:Footer]]
        var $icon = $('<span>').addClass('Hatnote-ntc-icon').append(
            $('<img>')
                .attr({
                    src: mw.util.getUrl('Special:FilePath/' + ICON_FILE, { width: 25 }),
                    width: 25,
                    alt: ''
                })
                .on('error', function () {
                    $icon.remove();
                })
        );

        var $text = $('<div>').addClass('Hatnote-ntc-text');
        $text.append(document.createTextNode(
            found.length === 1 ? 'See the guide: ' : 'See the guides: '
        ));
        found.forEach(function (pageTitle, i) {
            if (i) {
                $text.append(document.createTextNode(' · '));
            }
            $text.append(
                $('<a>').attr('href', mw.util.getUrl(pageTitle)).text(pageTitle)
            );
        });

        var $box = $('<div>')
            .attr('id', 'seeguide-box')
            .addClass('Hatnote-ntc')
            .append($icon, $text);

        var $container = $('#mw-content-text .mw-parser-output').first();
        if (!$container.length) {
            $container = $('#mw-content-text');
        }
        var $lastHatnote = null;
        $container.children().each(function () {
            var $el = $(this);
            if ($el.is('style, link, .mw-empty-elt')) {
                return; // skip
            }
            if ($el.hasClass('Hatnote-ntc')) {
                $lastHatnote = $el;
            } else {
                return false; // stop
            }
        });

        if ($lastHatnote) {
            $lastHatnote.after($box);
        } else {
            $container.prepend($box);
        }
    }

    // Breadcrumb
    function addBreadcrumb() {
        if ($('#seeguide-breadcrumb').length) {
            return;
        }

        var pageName = normalize(mw.config.get('wgPageName'));

        loadMap().then(function (map) {

            var parts = pageName.split('/');
            var candidates = null;
            for (var i = parts.length; i >= 1; i--) {
                var key = parts.slice(0, i).join('/');
                if (map.articlesByGuide[key]) {
                    candidates = map.articlesByGuide[key];
                    break;
                }
            }
            // Fallback
            if (!candidates) {
                var fallback = mw.config.get('wgTitle').split('/')[0];
                candidates = fallback ? [normalize(fallback)] : [];
            }
            return existingTitles(candidates);
        }).done(function (articles) {
            if (articles.length) {
                renderBreadcrumb(articles);
            }
        });
    }

    function renderBreadcrumb(articles) {
        var $links = $('<span>');
        articles.forEach(function (articleTitle, i) {
            if (i) {
                $links.append(document.createTextNode(' | '));
            }
            $links.append(
                $('<bdi>').attr('dir', 'ltr').append(
                    $('<a>')
                        .attr({ href: mw.util.getUrl(articleTitle), title: articleTitle })
                        .text(articleTitle)
                )
            );
        });

        var $subpages = $('.subpages').first();

        if ($subpages.length) {
            var $wrap = $('<span>')
                .attr('id', 'seeguide-breadcrumb')
                .append($links, document.createTextNode(' | '));
            var first = $subpages.contents().get(0);
            if (first && first.nodeType === 3) {
                $(first).after($wrap);
            } else {
                $subpages.prepend(document.createTextNode('< '), $wrap);
            }
            return;
        }

        // Root guide page
        var $crumb = $('<div>')
            .addClass('subpages')
            .attr('id', 'seeguide-breadcrumb')
            .append(document.createTextNode('< '), $links);

        var $subtitle = $('.page-header__page-subtitle').first();
        var $titleWrapper = $('.page-header__title-wrapper').first();
        var $contentSub = $('#contentSub').first();

        if ($subtitle.length) {
            $subtitle.append($crumb);
        } else if ($titleWrapper.length) {
            $titleWrapper.append(
                $('<div>').addClass('page-header__page-subtitle').append($crumb)
            );
        } else if ($contentSub.length) {
            $contentSub.append($crumb);
        } else {
            $('#mw-content-text').prepend($crumb);
        }
    }

    $(function () {
        if (mw.config.get('wgAction') !== 'view') {
            return;
        }
        var ns = mw.config.get('wgNamespaceNumber');
        if (ns === 0) {
            addHatnote();
        } else if (ns === GUIDE_NS) {
            addBreadcrumb();
        }
    });
});