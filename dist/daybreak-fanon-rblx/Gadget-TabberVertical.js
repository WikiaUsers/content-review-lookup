 /*
 * Vertical Tab Navigation Script for Fandom MediaWiki
 * Enhances .tabber-vertical elements with optional sticky headers,
 * navigation arrows, draggable split-pane resizing with persistent sidebar collapse (left) and full-list mode (right),
 * smooth scrolling on tab switches, and keyboard arrow support.
 */
mw.hook('wikipage.content').add(function ($content) {
    'use strict';

    function switchToTab($tabber, newIndex) {
        var $ownWrapper = $tabber.children('.wds-tabber').first();
        if ($ownWrapper.length === 0) $ownWrapper = $tabber;

        var $tabs = $ownWrapper.find('ul.wds-tabs > .wds-tabs__tab, .tab-sticky-group > ul.wds-tabs > .wds-tabs__tab');
        var $contents = $ownWrapper.children('.wds-tab__content');

        if ($tabs.length === 0 || $contents.length === 0) return;

        newIndex = (newIndex + $tabs.length) % $tabs.length;

        // Exit full-list mode if a tab is selected (keeping collapsed mode persistent when using arrows)
        if ($ownWrapper.hasClass('is-full-list')) {
            $ownWrapper.removeClass('is-full-list');
            var $tabList = $ownWrapper.find('ul.wds-tabs').first();
            var savedWidth = $ownWrapper.data('prevTabWidth') || 190;
            $tabList.css('width', savedWidth + 'px');
        }

        $tabs.removeClass('wds-is-current');
        var $targetTab = $tabs.eq(newIndex).addClass('wds-is-current');

        $contents.removeClass('wds-is-current');
        var $targetContent = $contents.eq(newIndex).addClass('wds-is-current');

        $tabber.trigger('verticalTabChanged');

        if ($targetTab.length && $targetTab[0].scrollIntoView) {
            $targetTab[0].scrollIntoView({
                behavior: 'smooth',
                inline: 'center',
                block: 'nearest'
            });
        }

        setTimeout(function() {
            if ($targetContent.length > 0) {
                $targetContent[0].scrollTop = 0;

                var tabberTop = $tabber[0].getBoundingClientRect().top + window.pageYOffset;
                window.scrollTo({
                    top: tabberTop - 70,
                    behavior: 'smooth'
                });
            }
        }, 60);
    }

    function changeTab($tabber, direction) {
        var $ownWrapper = $tabber.children('.wds-tabber').first();
        if ($ownWrapper.length === 0) $ownWrapper = $tabber;
        var $tabs = $ownWrapper.find('ul.wds-tabs > .wds-tabs__tab, .tab-sticky-group > ul.wds-tabs > .wds-tabs__tab');
        
        if ($tabs.length === 0) return;

        var currentIndex = $tabs.index($tabs.filter('.wds-is-current'));
        if (currentIndex === -1) currentIndex = 0;

        var newIndex = direction === 'next'
            ? currentIndex + 1
            : currentIndex - 1;

        switchToTab($tabber, newIndex);
    }

    $('.tabber-vertical').each(function() {
        var $tabber = $(this);

        if ($tabber.parents('.wds-tab__content').length > 0) return;

        var useArrows = $tabber.attr('data-arrows') === 'true';
        var useHeader = $tabber.attr('data-header') === 'true';

        var $ownWrapper = $tabber.children('.wds-tabber').first();
        if ($ownWrapper.length === 0) $ownWrapper = $tabber;

        var $ownTabList = $ownWrapper.children('ul.wds-tabs');
        var $ownTabs = $ownWrapper.find('ul.wds-tabs > .wds-tabs__tab, .tab-sticky-group > ul.wds-tabs > .wds-tabs__tab');
        var $ownContents = $ownWrapper.children('.wds-tab__content');

        if ($ownTabs.length === 0 || $ownContents.length === 0) return;

        var getLabel = function($tab) {
            var $label = $tab.find('.wds-tabs__tab-label').first();
            return $.trim($label.length ? $label.text() : $tab.text());
        };

        if (useHeader) {
            $ownContents.each(function(i) {
                var $c = $(this);
                if ($c.children('.tab-sticky-header').length > 0) return;

                var title = getLabel($ownTabs.eq(i));
                if (!title) return;

                $c.prepend($('<div class="tab-sticky-header"></div>').text(title));
            });

            var $mobileHeader = $tabber.find('.tab-sticky-header-mobile');
            if ($mobileHeader.length === 0) {
                $mobileHeader = $('<div class="tab-sticky-header-mobile"></div>');
                if ($ownTabList.length > 0 && $ownTabList.parent('.tab-sticky-group').length === 0) {
                    var $group = $('<div class="tab-sticky-group"></div>');
                    $ownTabList.before($group);
                    $group.append($ownTabList).append($mobileHeader);
                }
            }

            var updateHeaders = function() {
                var $current = $ownTabs.filter('.wds-is-current').first();
                if ($current.length === 0) $current = $ownTabs.first();
                var currentTitle = getLabel($current);

                $mobileHeader.text(currentTitle);

                var activeIndex = $ownTabs.index($current);
                if (activeIndex !== -1) {
                    var $activeContent = $ownContents.eq(activeIndex);
                    var $desktopHeader = $activeContent.children('.tab-sticky-header');
                    if ($desktopHeader.length > 0) {
                        $desktopHeader.text(currentTitle);
                    }
                }
            };

            updateHeaders();
            $tabber.on('verticalTabChanged', updateHeaders);

            if ($ownTabList.length > 0) {
                new MutationObserver(updateHeaders).observe($ownTabList[0], {
                    attributes: true,
                    attributeFilter: ['class'],
                    subtree: true
                });
            }
        }

        // Draggable Splitter Logic
        if ($ownWrapper.children('.tab-resizer').length === 0) {
            var $resizer = $('<div class="tab-resizer" title="Drag to resize tabs (fully left to collapse, fully right for full list)"></div>');
            var $targetAnchor = $ownWrapper.children('.tab-sticky-group').length > 0
                ? $ownWrapper.children('.tab-sticky-group')
                : $ownTabList;

            $targetAnchor.after($resizer);

            var isDragging = false;

            function onDragStart(e) {
                if (window.innerWidth <= 400) return;
                isDragging = true;
                $resizer.addClass('is-dragging');
                $('body').css('cursor', 'col-resize');
                e.preventDefault();
            }

            function onDragMove(e) {
                if (!isDragging) return;

                var clientX = e.type.indexOf('touch') === 0
                    ? e.originalEvent.touches[0].clientX
                    : e.clientX;

                var wrapperRect = $ownWrapper[0].getBoundingClientRect();
                var newWidth = clientX - wrapperRect.left;
                var totalWidth = wrapperRect.width;

                // 1. Dragged fully to the left (< 65px): collapse sidebar
                if (newWidth <= 65) {
                    if (!$ownWrapper.hasClass('is-sidebar-collapsed')) {
                        $ownWrapper.data('prevTabWidth', Math.min(Math.max($ownTabList.outerWidth(), 140), 300));
                        if ($ownWrapper.hasClass('is-full-list')) $ownWrapper.removeClass('is-full-list');
                        $ownWrapper.addClass('is-sidebar-collapsed');
                    }
                } 
                // 2. Dragged fully to the right (> 75%): expand to full list
                else if (newWidth >= totalWidth * 0.75) {
                    if (!$ownWrapper.hasClass('is-full-list')) {
                        $ownWrapper.data('prevTabWidth', Math.min(Math.max($ownTabList.outerWidth(), 140), 300));
                        if ($ownWrapper.hasClass('is-sidebar-collapsed')) $ownWrapper.removeClass('is-sidebar-collapsed');
                        $ownWrapper.addClass('is-full-list');
                    }
                } 
                // 3. Normal resizing zone
                else {
                    if ($ownWrapper.hasClass('is-sidebar-collapsed')) {
                        $ownWrapper.removeClass('is-sidebar-collapsed');
                    }
                    if ($ownWrapper.hasClass('is-full-list')) {
                        $ownWrapper.removeClass('is-full-list');
                    }
                    var clampedWidth = Math.max(110, Math.min(newWidth, totalWidth * 0.73));
                    $ownTabList.css('width', clampedWidth + 'px');
                }
            }

            function onDragEnd() {
                if (!isDragging) return;
                isDragging = false;
                $resizer.removeClass('is-dragging');
                $('body').css('cursor', '');
                $(window).trigger('resize');
            }

            $resizer.on('mousedown touchstart', onDragStart);
            $(document).on('mousemove touchmove', onDragMove);
            $(document).on('mouseup touchend', onDragEnd);
        }

        if (useArrows) {
            $ownContents.each(function() {
                var $c = $(this);
                if ($c.find('.tab-nav-arrows').length > 0) return;

                var $navContainer = $(
                    '<div class="tab-nav-arrows" style="position: fixed; transform: translateY(-50%); display: flex; justify-content: space-between; pointer-events: none; z-index: 99;"></div>'
                );

                var btnStyle = 'pointer-events: auto; background: rgba(0, 0, 0, 0.8); color: white; border: 1px solid rgba(255, 255, 255, 0.3); border-radius: 50%; width: 42px; height: 42px; font-size: 18px; cursor: pointer; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 10px rgba(0,0,0,0.5); transition: background 0.2s;';

                var $prevBtn = $('<button class="tab-prev-btn" title="Previous Tab" style="' + btnStyle + ' margin-left: -21px;">&#10094;</button>');
                var $nextBtn = $('<button class="tab-next-btn" title="Next Tab" style="' + btnStyle + ' margin-right: -21px;">&#10095;</button>');

                $prevBtn.hover(
                    function() { $(this).css('background', 'rgba(92, 172, 247, 0.9)'); },
                    function() { $(this).css('background', 'rgba(0, 0, 0, 0.8)'); }
                );
                $nextBtn.hover(
                    function() { $(this).css('background', 'rgba(92, 172, 247, 0.9)'); },
                    function() { $(this).css('background', 'rgba(0, 0, 0, 0.8)'); }
                );

                $prevBtn.on('click', function(e) {
                    e.preventDefault();
                    changeTab($tabber, 'prev');
                });

                $nextBtn.on('click', function(e) {
                    e.preventDefault();
                    changeTab($tabber, 'next');
                });

                $navContainer.append($prevBtn).append($nextBtn);
                $c.append($navContainer);
            });

            function syncArrowBounds() {
                var tabberRect = $tabber[0].getBoundingClientRect();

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

                $ownContents.each(function() {
                    var $c = $(this);
                    var $arrows = $c.find('.tab-nav-arrows');

                    if (!$c.hasClass('wds-is-current')) {
                        $arrows.hide();
                        return;
                    }

                    var contentRect = $c[0].getBoundingClientRect();
                    if (contentRect.width === 0) return;

                    $arrows.show().css({
                        top: centerY + 'px',
                        left: contentRect.left + 'px',
                        width: contentRect.width + 'px'
                    });
                });
            }

            $ownContents.each(function() {
                var observer = new MutationObserver(function(mutations) {
                    mutations.forEach(function(mutation) {
                        if (mutation.attributeName === 'class') {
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

        $ownTabs.on('click', function(e) {
            if ($(e.target).closest('.wds-tab__content').length > 0) return;
            if ($(this).closest('.tabber-vertical')[0] !== $tabber[0]) return;

            var clickedIndex = $ownTabs.index(this);
            switchToTab($tabber, clickedIndex);
        });
    });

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