/* Reference: Minecraft Wiki's MediaWiki:Gadget-site.js */
/* <nowiki> */
((mw, $) => {
    'use strict';

    const $loadPage = $('.load-page');

    if (!$loadPage.length)
        return;

    let queue = Promise.resolve();

    const api = new mw.Api(),
        spinnerReady = mw.loader.using('jquery.spinner')
            .then(() => true, () => false),

        setButtonState = (($body, expanded) => {
            const $button = $body.find('.load-page-button').first();

            $button.find('.load-page-button-collapsed')[expanded ? 'hide' : 'show']();
            $button.find('.load-page-button-expanded')[expanded ? 'show' : 'hide']();

            $button.toggleClass('expanded', expanded);
        }),

        collapseLoader = ($body => {
            $body.find('.load-page-content').first().hide();
            setButtonState($body, false);
            $body.removeClass('pageloader-expanded');
        }),

        expandLoader = ($body => {
            $loadPage.each(function () {
                const $other = $(this);

                if ($other[0] !== $body[0] &&
                    $other.hasClass('pageloader-expanded')) {
                    collapseLoader($other);
                }
            });

            $body.find('.load-page-content').first().show();
            setButtonState($body, true);
            $body.addClass('pageloader-expanded');
        }),

        initializeContent = (($container, html) => {
            $container.html(html).removeClass('noscript');

            mw.hook('wikipage.content').fire($container);
        }),

        scrollToButton = ($button => {
            $button[0].scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }),

        notifyError = (error => {
            let errorText = '';

            if (error && error.textStatus)
                errorText = error.textStatus;
            else if (error && error.error)
                errorText = error.error.info;
            else if (typeof error === 'string')
                errorText = error;

            mw.notify(errorText || '页面加载失败，请重试。', {
                title: '页面加载错误',
                autoHide: false
            });
        });

    $loadPage.each(function () {
        const $body = $(this);

        if ($body.data('pageloader-initialized'))
            return;

        const page = $body.data('page');
        if (!page)
            return;

        const template = $body.data('template'),
            $button = $body.find('.load-page-button').first().css('cursor', 'pointer'),
            $contentContainer = $body.find('.load-page-content').first(),
            $spinnerTarget = $button.find('.load-page-spinner').first();

        if (!$button.length || !$contentContainer.length)
            return;

        let $spinner = $();

        $body.data('pageloader-initialized', true);

        $contentContainer.hide();
        $button.find('.load-page-button-expanded').hide();

        $button.on('click', () => {
            if ($body.hasClass('pageloader-contentloaded')) {
                if ($body.hasClass('pageloader-expanded')) {
                    collapseLoader($body);
                } else {
                    expandLoader($body);
                }
                return;
            }

            if ($button.hasClass('loading'))
                return;

            let gotContent = false;

            $('.load-page.pageloader-contentloaded').each(function () {
                const $other = $(this),
                    cachedHTML = $other.data('mw-pageloader-content');

                if ($other.data('page') === page &&
                    typeof cachedHTML === 'string') {

                    initializeContent($contentContainer, cachedHTML);

                    $body.data('mw-pageloader-content', cachedHTML)
                        .addClass('pageloader-contentloaded');

                    expandLoader($body);
                    scrollToButton($button);

                    gotContent = true;

                    return false;
                }
            });

            if (gotContent)
                return;

            $button.addClass('loading').attr('aria-busy', 'true');

            const requestData = {
                action: 'parse',
                prop: 'text|modules|jsconfigvars',
                formatversion: 2,
                variant: mw.config.get('wgUserVariant') ||
                    new URL(location.href).searchParams.get('variant') ||
                    mw.user.options.get('variant'),
                uselang: mw.config.get('wgUserLanguage')
            };

            if (template)
                requestData.page = page;
            else {
                requestData.title = mw.config.get('wgPageName');
                requestData.text = '{{:' + page + '}}';
            }

            const previousRequest = queue,
                request = spinnerReady.then(available => {
                    if (available && $spinnerTarget.length) {
                        if (!$spinner.length) {
                            $spinner = $.createSpinner({
                                size: 'small',
                                type: 'inline'
                            }).appendTo($spinnerTarget);
                        }
                        $spinner.show();
                    }
                    return previousRequest.then(() => api.get(requestData));
                });

            queue = request.then(() => { }, () => { });

            request.then(data => {
                if (data.parse.jsconfigvars)
                    mw.config.set(data.parse.jsconfigvars);

                const modules = data.parse.modules || [],
                    extraModules = (data.parse.modulescripts || [])
                        .concat(data.parse.modulestyles || []);

                return mw.loader.using(modules).then(() => {
                    if (extraModules.length)
                        mw.loader.load(extraModules);

                    const html = data.parse.text;

                    initializeContent($contentContainer, html);

                    $body.data('mw-pageloader-content', html)
                        .addClass('pageloader-contentloaded');

                    expandLoader($body);
                    scrollToButton($button);
                });
            }).catch(notifyError).then(() => {
                $button.removeClass('loading')
                    .removeAttr('aria-busy');

                $spinner.hide();
            }, () => {
                $button.removeClass('loading')
                    .removeAttr('aria-busy');

                $spinner.hide();
            });
        });
    });
})(mediaWiki, jQuery);
/* </nowiki> */