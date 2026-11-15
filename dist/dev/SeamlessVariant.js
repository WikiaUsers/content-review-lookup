/**
 * Seamless Variant
 *
 * Switches language variants without reloading the page,
 * dynamically updating page content while supporting browser history navigation.
 *
 * @author 0.Phixley ([[User:0.Phixley]])
 * @requires MediaWiki
 * @requires jQuery
 */

(() => {
    let $main = $('.mw-parser-output').first(),
        $variants = $('.page-header__variants').first(),
        controller;
    if (!$main.length) return;

    const $originalMain = $main,
        $originalVariants = $variants.clone(true, true),

        // Synchronize collapsible states by element order.
        syncCollapsible = ($source, $target) => {
            const $sourceItems = $source.find('.mw-collapsible'),
                $targetItems = $target.find('.mw-collapsible');

            $sourceItems.each(function (i) {
                const target = $targetItems[i];
                if (!target) return;

                target.classList.toggle('mw-collapsed', this.classList.contains('mw-collapsed'));
                target.style.display = this.style.display === 'none' ? 'none' : '';
            });
        },

        loadVariant = (url, push) => {
            const target = new URL(url, location.href);
            if (!target.searchParams.has('variant')) return;

            if (controller) controller.abort();
            controller = new AbortController();
            const signal = controller.signal;

            // Fetch parsed content and the target page in parallel.
            return Promise.all([
                fetch(`${mw.util.wikiScript('api')}?${new URLSearchParams({
                    action: 'parse',
                    page: mw.config.get('wgPageName'),
                    prop: 'text',
                    variant: target.searchParams.get('variant'),
                    usearticle: '1',
                    format: 'json',
                    formatversion: '2'
                })}`, {
                    credentials: 'same-origin',
                    signal
                }).then(response => {
                    if (!response.ok)
                        throw new Error(`API HTTP ${response.status}`);
                    return response.json();
                }),
                fetch(target.href, {
                    credentials: 'same-origin',
                    signal
                }).then(response => {
                    if (!response.ok)
                        throw new Error(`Page HTTP ${response.status}`);
                    return response.text();
                })
            ])
                .then(([data, pageHtml]) => {
                    if (signal.aborted) return;
                    if (!data.parse || !data.parse.text)
                        throw new Error('Invalid API response');

                    const parser = new DOMParser(),
                        apiDoc = parser.parseFromString(data.parse.text, 'text/html'),
                        pageDoc = parser.parseFromString(pageHtml, 'text/html'),
                        $newMain = $(apiDoc.body).children('.mw-parser-output').first(),
                        $newVariants = $(pageDoc).find('.page-header__variants').first();

                    if (!$newMain.length)
                        throw new Error('Missing .mw-parser-output');
                    if ($variants.length && !$newVariants.length)
                        throw new Error('Missing .page-header__variants');

                    // Preserve the previous content for state synchronization.
                    const $previousMain = $main;
                    $main.replaceWith($newMain);
                    $main = $newMain;

                    if ($variants.length) {
                        $variants.replaceWith($newVariants);
                        $variants = $newVariants;
                    }

                    if (push) history.pushState({}, '', target.href);

                    // Initialize collapsibles before restoring their states.
                    return mw.loader.using(['jquery.makeCollapsible']).then(() => {
                        if (signal.aborted) return;

                        $main.find('.mw-collapsible').makeCollapsible();
                        syncCollapsible($previousMain, $main);
                        mw.hook('wikipage.content').fire($main);
                    });
                })
                .catch(error => {
                    if (error.name === 'AbortError') return;
                    mw.notify('Failed to switch variant. Please try again.',
                        { type: 'error', tag: 'variant-error' });

                    if (push) location.href = target.href;
                    else location.reload();
                });
        };

    // Intercept variant links only.
    $(document).on('click', '.page-header__variants a[href]', function (e) {
        if (e.defaultPrevented
            || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey
            || (this.target && this.target !== '_self') || this.hasAttribute('download')
        ) return;

        const url = new URL(this.href, location.href);
        if (url.origin !== location.origin
            || url.pathname !== location.pathname
            || !url.searchParams.has('variant')
        ) return;

        e.preventDefault();
        $(this).html($('<img>', {
            src: 'https://static.wikia.nocookie.net/dev/images/4/42/Loading.gif',
            alt: 'Loading...'
        })).attr('aria-busy', 'true');

        loadVariant(url.href, true);
    });

    // Restore the original DOM when navigating back to the default variant.
    window.addEventListener('popstate', () => {
        if (new URL(location.href).searchParams.has('variant')) {
            loadVariant(location.href, false);
        } else {
            if (controller) controller.abort();

            // Preserve the latest collapsible states before restoring the original content.
            syncCollapsible($main, $originalMain);
            $main.replaceWith($originalMain);
            $main = $originalMain;

            // Restore the untouched variant selector snapshot.
            if ($originalVariants.length) {
                $variants.replaceWith($originalVariants);
                $variants = $originalVariants;
            }

            mw.hook('wikipage.content').fire($main);
        }
    });
})();