/**
 * Vertical Tab Navigation Script for Fandom MediaWiki
 * Enhances .tabber-vertical elements with optional navigation arrows,
 * smooth scrolling on tab switches, and keyboard arrow support.
 */
mw.hook('wikipage.content').add(function ($content) {
    'use strict';

    /**
     * Helper function to cycle to the next or previous tab.
     */
    function changeTab($tabber, direction) {
        var $tabs = $tabber.find('.wds-tabs__tab');
        if ($tabs.length === 0) return;

        var currentIndex = $tabs.index($tabs.filter('.wds-is-current'));
        var newIndex = direction === 'next'
            ? (currentIndex + 1) % $tabs.length
            : (currentIndex - 1 + $tabs.length) % $tabs.length;

        $tabs.eq(newIndex).trigger('click');
    }

    // Process each vertical tabber instance on the page
    $('.tabber-vertical').each(function() {
        var $tabber = $(this);
        
        // Prevent nesting conflicts by ignoring tabbers inside other content blocks
        if ($tabber.parents('.wds-tab__content').length > 0) return;

        var useArrows = $tabber.attr('data-arrows') === 'true';
        var $tabs = $tabber.find('.wds-tabs__tab');
        var $contents = $tabber.find('.wds-tab__content');

        if ($tabs.length === 0 || $contents.length === 0) return;

        // Initialize navigation arrows if enabled via data-arrows="true"
        if (useArrows) {
            $contents.each(function() {
                var $content = $(this);
                if ($content.find('.tab-nav-arrows').length > 0) return;

                // Create the wrapper for previous/next floating arrows
                var $navContainer = $(
                    '<div class="tab-nav-arrows" style="position: fixed; transform: translateY(-50%); display: flex; justify-content: space-between; pointer-events: none; z-index: 99;"></div>'
                );

                var btnStyle = 'pointer-events: auto; background: rgba(0, 0, 0, 0.8); color: white; border: 1px solid rgba(255, 255, 255, 0.3); border-radius: 50%; width: 42px; height: 42px; font-size: 18px; cursor: pointer; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 10px rgba(0,0,0,0.5); transition: background 0.2s;';

                var $prevBtn = $('<button class="tab-prev-btn" title="Previous Tab" style="' + btnStyle + ' margin-left: -21px;">&#10094;</button>');
                var $nextBtn = $('<button class="tab-next-btn" title="Next Tab" style="' + btnStyle + ' margin-right: -21px;">&#10095;</button>');

                // Hover styles
                $prevBtn.hover(
                    function() { $(this).css('background', 'rgba(92, 172, 247, 0.9)'); },
                    function() { $(this).css('background', 'rgba(0, 0, 0, 0.8)'); }
                );
                $nextBtn.hover(
                    function() { $(this).css('background', 'rgba(92, 172, 247, 0.9)'); },
                    function() { $(this).css('background', 'rgba(0, 0, 0, 0.8)'); }
                );

                // Click bindings
                $prevBtn.on('click', function(e) {
                    e.preventDefault();
                    changeTab($tabber, 'prev');
                });

                $nextBtn.on('click', function(e) {
                    e.preventDefault();
                    changeTab($tabber, 'next');
                });

                $navContainer.append($prevBtn).append($nextBtn);
                $content.append($navContainer);
            });

            /**
             * Dynamically calculates and synchronizes arrow positions based on window scroll and resizing.
             */
            var syncArrowBounds = function() {
                var tabberRect = $tabber[0].getBoundingClientRect();

                // Hide arrows if the tabber is off-screen
                if (tabberRect.bottom < 50 || tabberRect.top > window.innerHeight) {
                    $tabber.find('.tab-nav-arrows').hide();
                    return;
                }

                var centerY = tabberRect.top + (tabberRect.height / 2);

                if (tabberRect.height > window.innerHeight) {
                    var visibleTop = Math.max(tabberRect.top, 50);
                    var visibleBottom = Math.min(tabberRect.bottom, window.innerHeight);
                    centerY = visibleTop + ((visibleBottom - visibleTop) / 2);
                }

                $contents.each(function() {
                    var $c = $(this);
                    var $arrows = $c.find('.tab-nav-arrows');

                    if (!$c.hasClass('wds-is-current')) {
                        $arrows.hide();
                        return;
                    }

                    var contentRect = $c[0].getBoundingClientRect();

                    // Guard against zero-width elements during initial paint
                    if (contentRect.width === 0) return;

                    $arrows.show().css({
                        top: centerY + 'px',
                        left: contentRect.left + 'px',
                        width: contentRect.width + 'px'
                    });
                });
            };

            // Use a MutationObserver to detect when Fandom changes the active tab class
            $contents.each(function() {
                var observer = new MutationObserver(function(mutations) {
                    mutations.forEach(function(mutation) {
                        if (mutation.attributeName === 'class') {
                            // Wait for the next paint frame so layout dimensions are fully calculated
                            requestAnimationFrame(function() {
                                requestAnimationFrame(syncArrowBounds);
                            });
                        }
                    });
                });
                observer.observe(this, { attributes: true });
            });

            syncArrowBounds();
            $(window).on('resize scroll', syncArrowBounds);
        }
        
        // Tab selection event handler with smooth scroll support
        $tabs.on('click', function(e) {
            if ($(e.target).closest('.wds-tab__content').length > 0) return;
            if ($(this).closest('.tabber-vertical')[0] !== $tabber[0]) return;

            setTimeout(function() {
                var $activeContent = $contents.filter('.wds-is-current');
                
                if ($activeContent.length > 0) {
                    var contentEl = $activeContent[0];
                    contentEl.scrollTop = 0;
                    
                    var tabberTop = $tabber[0].getBoundingClientRect().top + window.pageYOffset;
                    window.scrollTo({
                        top: tabberTop - 70,
                        behavior: 'smooth'
                    });
                }
            }, 60);
        });
    });

    // Global keyboard navigation (Arrow keys)
    $(document).on('keydown', function(e) {
        if ($(e.target).is('input, textarea, [contenteditable="true"]')) return;

        var $activeTabber = $('.tabber-vertical').first();
        if ($activeTabber.length === 0) return;

        if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
            e.preventDefault();
            changeTab($activeTabber, 'prev');
        } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
            e.preventDefault();
            changeTab($activeTabber, 'next');
        }
    });
});