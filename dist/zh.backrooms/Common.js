/* <nowiki> */
// = [[T:CSS]]相关 & css-toggler =
(() => {
    const tCSS = window.tCSS = window.tCSS || {},
        $body = $('body');
    let masterEnabled = !!tCSS.masterEnabled;

    const updateAll = () => {
        $('style.import-css').each(function () {
            $(this).data('tCSSUpdate')();
        });
    };

    Object.defineProperty(tCSS, 'masterEnabled', {
        configurable: true,
        enumerable: true,
        get: () => masterEnabled,
        set: value => {
            masterEnabled = !!value;
            updateAll();
        }
    });

    // Theme observer
    new MutationObserver(updateAll).observe($body[0], {
        attributes: true,
        attributeFilter: ['data-theme']
    });

    // Core
    mw.hook('wikipage.content').add(() => {
        $(document)
            .off('click.tCSSMaster', '.css-toggler').on('click.tCSSMaster', '.css-toggler', () => {
                tCSS.masterEnabled = !tCSS.masterEnabled;
            });
        $('.css-toggler').css('cursor', 'pointer');

        $('span.import-css').each(function () {
            const $this = $(this),
                css = mw.util.addCSS($this.attr('data-css')),
                trigger = $this.attr('data-trigger'),
                theme = $this.attr('data-theme'),
                hasTrigger = !!trigger && trigger !== 'none',
                hasTheme = theme === 'light' || theme === 'dark',
                $trigger = hasTrigger
                    ? $(`.csstrigger-${trigger}`).css('cursor', 'pointer')
                    : $();
            let triggerEnabled = !hasTrigger;
            const update = () => {
                const themeEnabled = !hasTheme || $body.attr('data-theme') === theme;
                css.disabled = !masterEnabled || !triggerEnabled || !themeEnabled;
            };

            $(css.ownerNode)
                .addClass('import-css')
                .attr({
                    'data-css-hash': $this.attr('data-css-hash'),
                    'data-from': $this.attr('data-from'),
                    'data-trigger': trigger,
                    'data-theme': theme
                })
                .data('tCSSUpdate', update);

            if ($trigger.length) {
                $trigger.on('click.tCSSTrigger', () => {
                    triggerEnabled = !triggerEnabled;
                    update();
                });
            }

            update();
        });
    });
})();

// = 其他 =
(() => {
    'use strict';
    const $body = $('body'),
        $head = $('head'),
        config = mw.config,
        wgCategories = config.get('wgCategories'),
        wgScript = config.get('wgScript');

    // 自定快捷重定向
    mw.hook('wikiEditor.toolbarReady').add(() => {
        const options = $('.tool[rel="redirect"]').data('action').options;
        options.peri = '目标页面';
        options.post = ']]\n[[Category:重定向页面]]';
    });

    // Fandom Compass徽章
    (() => {
        const $img = $('<img>', {
            title: '本站点已是Fandom Compass计划的成员之一。'
        }),
            changeSrc = () => {
                $img.attr(
                    'src',
                    $body.attr('data-theme') === 'dark'
                        ? '//images.wikia.nocookie.net/backrooms/zh/images/c/ca/Fandom_Compass_dark.png'
                        : '//images.wikia.nocookie.net/backrooms/zh/images/1/18/Fandom_Compass_light.png'
                );
            };
        $('<a>', {
            class: 'compass-wiki-badge',
            href: '//community.fandom.com/wiki/Fandom_Compass'
        })
            .append($img)
            .appendTo('.fandom-community-header__community-name-wrapper');
        changeSrc();
        new MutationObserver(changeSrc)
            .observe($body[0], {
                attributes: true,
                attributeFilter: ['data-theme']
            });
    })();

    mw.hook('wikipage.content').add(() => {
        // [[Template:JSImport]]
        if (wgCategories.includes('引入JS脚本的页面')) {
            $('span.import-js').each(function () {
                $(this).attr('data-articles').split('|').forEach(article => {
                    article = article.trim();
                    if (!/^MediaWiki:/i.test(article)) return;
                    $(`script[data-from="${article}"]`).remove();
                    $('<script>', {
                        class: 'import-js',
                        type: 'text/javascript',
                        src: `${wgScript}?action=raw&ctype=text/javascript&title=${encodeURIComponent(article)}`,
                        'data-from': article
                    })
                        .appendTo($head);
                });
            });
        }

        // 页顶音频控件
        $(document)
            .off('click.audioToggler', '.audio-toggler').on('click.audioToggler', '.audio-toggler', () => {
                $('audio').each(function () {
                    this.paused || this.ended
                        ? this.play()
                        : this.pause();
                });
            });

        // 遥控音频
        $('.js-action-play').each(function () {
            const $button = $(this),
                target = $(`.media-id-${$button.attr('data-media-id')} .mw-file-element`)[0];
            if (!target) return;
            $button
                .css('cursor', 'pointer')
                .off('click.audioPlay').on('click.audioPlay', () => {
                    target.paused || target.ended
                        ? target.play()
                        : target.pause();
                });
        });

        // [[Template:SitenoticeTab]]
        $('.sitenotice-tab-container').each(function () {
            const $container = $(this),
                $tabs = $container.children('.sitenotice-tab'),
                $tabNo = $container.find('.sitenotice-tab-no'),
                switchTab = offset => {
                    let no = Number($tabNo.text()) + offset,
                        count = $tabs.length;

                    if (no < 1) no = count;
                    if (no > count) no = 1;

                    $tabs.hide().eq(no - 1).show();
                    $tabNo.text(no);
                };

            $container.find('.sitenotice-tab-arrow.prev')
                .off('click.sitenoticeTab').on('click.sitenoticeTab', () => switchTab(-1));

            $container.find('.sitenotice-tab-arrow.next')
                .off('click.sitenoticeTab').on('click.sitenoticeTab', () => switchTab(1));
        });

        // 修复讨论板链接
        $('a[target="_blank"]').each(function () {
            try {
                const $this = $(this),
                    url = new URL($this.attr('href'), location.origin);
                if (
                    url.origin === location.origin &&
                    (url.pathname === '/zh/f' || url.pathname.startsWith('/zh/f/'))
                ) $this.removeAttr('target');
            } catch (e) { }
        });
    });
})();
/* </nowiki> */