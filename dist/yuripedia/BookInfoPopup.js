/**
 * Book Information Popup Module (English Version)
 * Extracts volume data from English volume tables and loads
 * Summary + Chapters from corresponding File pages.
 * Automatically maintains categories for missing sections.
 */
(function (global, $) {

    function setupBookInfoButtons() {
        var $tables = $('.volume-table.has-book-info');

        $tables.each(function () {
            var $table = $(this);
            var volumes = extractVolumeData($table);

            if (!volumes.length) {
                console.warn('No volume data found in table:', $table);
                return;
            }

            var $container = $('<div class="book-info-wrapper"></div>');
            var $button = $('<button>')
                .addClass('book-info-button cdx-button')
                .text('Show Details')
                .css('display', 'block');

            $table.before($container);
            $container.append($button);

            var popupContent = createPopupContent(volumes);

            var popup = PopupGenerator.createPopup({
                introText: $button,
                headerText: 'Volume Details',
                content: popupContent,
                appendTo: $container,
                mode: 'add'
            });

            popup.popupElement
                .find('.book-info-container')
                .data('volumes', volumes);

            setTimeout(function () {
                var $first = popup.popupElement.find('.volume-list-item:first');
                if ($first.length) {
                    $first.trigger('click');
                }
            }, 50);

            $container.data('popup-instance', popup);
        });
    }

    function createPopupContent(volumes) {
        var html = ['<div class="book-info-container">'];

        html.push('<div class="volume-list">');

        volumes.forEach(function (vol, index) {
            html.push(
                '<div class="volume-list-item" data-index="',
                index,
                '">',
                mw.html.escape(vol.name),
                '</div>'
            );
        });

        html.push('</div>');

        html.push(
            '<div class="volume-details">',
            '<div class="volume-details-content"></div>',
            '</div>',
            '</div>'
        );

        return html.join('');
    }

    function extractVolumeData($table) {
        var volumes = [];
        var $rows = $table.find('tr');

        var volumeRow = findRowByHeader($rows, 'Vol.');
        var coverRow = findRowByHeader($rows, 'Cover');
        var jpReleaseRow = findRowByHeader($rows, 'Japanese Release');
        var enReleaseRow = findRowByHeader($rows, 'English Release');
        var jpIsbnRow = findRowByHeader($rows, 'JP ISBN');
        var enIsbnRow = findRowByHeader($rows, 'EN ISBN');

        if (!volumeRow || !coverRow) {
            console.error('Required rows not found (Vol. or Cover).');
            return volumes;
        }

        $(volumeRow).find('td').each(function (index) {
            try {
                var $coverCell = $(coverRow).find('td').eq(index);
                var $jpReleaseCell = jpReleaseRow ? $(jpReleaseRow).find('td').eq(index) : null;
                var $enReleaseCell = enReleaseRow ? $(enReleaseRow).find('td').eq(index) : null;
                var $jpIsbnCell = jpIsbnRow ? $(jpIsbnRow).find('td').eq(index) : null;
                var $enIsbnCell = enIsbnRow ? $(enIsbnRow).find('td').eq(index) : null;

                volumes.push({
                    name: $(this).text().trim(),
                    coverHtml: fixLazyLoadedImages($coverCell.html()),
                    coverUrl: extractCoverUrl($coverCell),
                    jpRelease: $jpReleaseCell ? $jpReleaseCell.text().trim() : '—',
                    enRelease: $enReleaseCell ? $enReleaseCell.text().trim() : '—',
                    jpISBN: $jpIsbnCell ? $jpIsbnCell.text().trim() : '—',
                    enISBN: $enIsbnCell ? $enIsbnCell.text().trim() : '—'
                });

            } catch (e) {
                console.error('Error extracting volume data:', e);
            }
        });

        return volumes;
    }

    function fixLazyLoadedImages(html) {
        if (!html) return html;

        var $temp = $('<div>').html(html);

        $temp.find('img').each(function () {
            var $img = $(this);

            var dataSrc = $img.attr('data-src') || $img.attr('data-srcset');

            if (dataSrc) {
                $img.attr('src', dataSrc)
                    .removeAttr('data-src')
                    .removeAttr('data-srcset')
                    .removeClass('lazyload')
                    .css({
                        opacity: 1,
                        display: 'block'
                    });
            }
        });

        return $temp.html();
    }

    function extractCoverUrl($cell) {
        try {
            var $img = $cell.find('img');

            if ($img.length) {
                return $img.attr('data-src') || $img.attr('src') || '';
            }

            return '';
        } catch (e) {
            console.error('Error extracting cover URL:', e);
            return '';
        }
    }

    function findRowByHeader($rows, headerText) {
        var found = null;

        $rows.each(function () {
            var $headerCell = $(this).find('th:first');

            if ($headerCell.length && $headerCell.text().trim() === headerText) {
                found = this;
                return false;
            }
        });

        return found;
    }

    function loadVolumeDetails(volume, $detailsContainer) {
        if (!$detailsContainer.length) return;

        $detailsContainer.empty().html('<div class="book-info-loading">Loading...</div>');

        var imageName = extractImageName(volume.coverUrl);
        var isPlaceholder = !imageName;

        if (isPlaceholder) {
            imageName = 'Placeholder Poster.png';
        }

        var coverSrc = isPlaceholder
            ? 'https://static.wikia.nocookie.net/yuripedia/images/0/09/Placeholder_Poster.png/revision/latest?cb=20260207031906'
            : volume.coverUrl;

        var detailsHtml = [
            '<div class="volume-detail">',
            '<div class="volume-cover">',
            '<img src="' + mw.html.escape(coverSrc) + '" alt="' + (isPlaceholder ? 'Placeholder' : mw.html.escape(volume.name)) + '" style="width:200px; height:auto;">',
            '</div>',
            '<h3 class="volume-title">', mw.html.escape(volume.name), '</h3>',
            '<div class="volume-jp-release"><strong>Japanese Release:</strong> ', mw.html.escape(volume.jpRelease) || '—', '</div>',
            '<div class="volume-en-release"><strong>English Release:</strong> ', mw.html.escape(volume.enRelease) || '—', '</div>',
            '<div class="volume-jp-isbn"><strong>JP ISBN:</strong> ', mw.html.escape(volume.jpISBN) || '—', '</div>',
            '<div class="volume-en-isbn"><strong>EN ISBN:</strong> ', mw.html.escape(volume.enISBN) || '—', '</div>',
            '<div class="volume-summary">',
            '<span>Summary</span>',
            '<div class="summary-content book-info-loading-content">Loading...</div>',
            '</div>',
            '<div class="volume-chapters">',
            '<div class="chapters-content book-info-loading-content">Loading...</div>',
            '</div>',
            '</div>'
        ].join('');

        $detailsContainer.html(detailsHtml);

        var $summary = $detailsContainer.find('.summary-content');
        var $chapters = $detailsContainer.find('.chapters-content');

        if (imageName) {
            mw.loader.using(['jquery.makeCollapsible', 'mediawiki.util'], function () {
                loadPageSections(
                    'File:' + imageName,
                    $summary,
                    $chapters,
                    !isPlaceholder
                );
            });
        } else {
            $summary.html('<em>(Summary not available)</em>');
            $chapters.html('<em>(Chapters not available)</em>');
        }
    }

    function extractImageName(url) {
        if (!url) return '';

        var match = url.match(/[^\/]+\.(jpg|png|jpeg|gif)/i);

        return match ? decodeURIComponent(match[0]) : '';
    }

    /**
     * Loads both Summary and Chapters from a File page.
     * Checks both sections before updating maintenance categories.
     */
    function loadPageSections(pageTitle, $summary, $chapters, categorize) {
        $.ajax({
            url: mw.util.wikiScript('api'),
            data: {
                action: 'parse',
                page: pageTitle,
                prop: 'sections',
                format: 'json'
            },
            dataType: 'json',

            success: function (data) {
                if (!data.parse || !data.parse.sections) {
                    $summary.html('<div class="book-info-error">Failed to load page data.</div>');
                    $chapters.html('<div class="book-info-error">Failed to load page data.</div>');
                    return;
                }

                var sections = data.parse.sections;

                var summarySection = sections.find(function (sec) {
                    return sec.line === 'Summary';
                });

                var chaptersSection = sections.find(function (sec) {
                    return sec.line === 'Chapters';
                });

                if (summarySection) {
                    loadSectionContent(pageTitle, summarySection.index, $summary);
                } else {
                    $summary.html('<div class="book-info-no-content">Section "Summary" not found.</div>');
                }

                if (chaptersSection) {
                    loadSectionContent(pageTitle, chaptersSection.index, $chapters);
                } else {
                    $chapters.html('<div class="book-info-no-content">Section "Chapters" not found.</div>');
                }

                if (categorize) {
                    updateMissingSectionCategories(
                        pageTitle,
                        !summarySection,
                        !chaptersSection
                    );
                }
            },

            error: function () {
                $summary.html('<div class="book-info-error">Failed to load section.</div>');
                $chapters.html('<div class="book-info-error">Failed to load section.</div>');
            }
        });
    }

    /**
     * Updates both maintenance categories in a single API edit.
     */
    function updateMissingSectionCategories(pageTitle, missingSummary, missingChapters) {
        var categories = {
            summary: 'Books Missing Summaries',
            chapters: 'Books Missing Chapters'
        };

        mw.loader.using('mediawiki.api', function () {
            var api = new mw.Api();

            api.get({
                action: 'query',
                prop: 'revisions',
                titles: pageTitle,
                rvprop: 'ids|content',
                rvslots: 'main'
            }).then(function (data) {
                var pages = data.query.pages;
                var page = Object.values(pages)[0];

                if (!page || !page.revisions || !page.revisions.length) {
                    console.warn('Could not retrieve File page:', pageTitle);
                    return;
                }

                var revision = page.revisions[0];

                var content = revision.slots && revision.slots.main
                    ? (revision.slots.main.content || revision.slots.main['*'])
                    : revision['*'];

                if (typeof content !== 'string') {
                    console.error('Could not read File page content:', pageTitle);
                    return;
                }

                var originalContent = content;

                var categoryNames = [
                    categories.summary,
                    categories.chapters
                ];

                categoryNames.forEach(function (category, index) {
                    var missing = index === 0 ? missingSummary : missingChapters;

                    var escapedCategory = category.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

                    var categoryRegex = new RegExp(
                        '^\\s*\\[\\[Category:\\s*' + escapedCategory + '\\s*\\]\\]\\s*$',
                        'gim'
                    );

                    var hasCategory = categoryRegex.test(content);

                    if (missing && !hasCategory) {
                        content += '\n[[Category:' + category + ']]';
                    } else if (!missing && hasCategory) {
                        content = content.replace(categoryRegex, '');
                    }
                });

                if (content === originalContent) {
                    return;
                }

                api.postWithToken('csrf', {
                    action: 'edit',
                    title: pageTitle,
                    text: content,
                    baserevid: revision.revid,
                    summary: 'Updating missing book section maintenance categories',
                    bot: 1
                }).fail(function (error) {
                    console.error('Failed to update maintenance categories:', error);
                });

            }).fail(function (error) {
                console.error('Failed to retrieve File page:', error);
            });
        });
    }

    function loadSectionContent(pageTitle, sectionIndex, $container) {
        $.ajax({
            url: mw.util.wikiScript('api'),
            data: {
                action: 'parse',
                page: pageTitle,
                section: sectionIndex,
                prop: 'text',
                format: 'json'
            },
            dataType: 'json',

            success: function (data) {
                if (data.parse && data.parse.text && data.parse.text['*']) {
                    $container.html(fixLazyLoadedImages(data.parse.text['*']));

                    if (typeof $.fn.makeCollapsible === 'function') {
                        $container.find('.mw-collapsible').makeCollapsible();
                    }
                } else {
                    $container.html('<div class="book-info-no-content">No content available.</div>');
                }
            },

            error: function () {
                $container.html('<div class="book-info-error">Failed to load content.</div>');
            }
        });
    }

    function init() {
        $(function () {
            setupBookInfoButtons();

            $(document).on('click', '.volume-list-item', function () {
                var $this = $(this);
                var $container = $this.closest('.book-info-container');
                var volumes = $container.data('volumes');
                var index = $this.data('index');

                if (volumes && volumes[index]) {
                    $this.addClass('active').siblings().removeClass('active');

                    loadVolumeDetails(
                        volumes[index],
                        $container.find('.volume-details-content')
                    );
                }
            });
        });
    }

    global.BookInfoPopup = global.BookInfoPopup || { init: init };

    init();

})(window, jQuery);