/* =======================================================
   NOTICE DISMISS
======================================================= */

// Checks if the "OK_image" is clicked, then fades out the notice.

document.getElementById("OK_image").addEventListener("click", function () {
    $("#notice").fadeOut(400, function () {
        this.style.display = "none";
    });
});


/* =======================================================
   COLLAPSIBLE H2 SECTIONS
======================================================= */

mw.hook('wikipage.content').add(function ($content) {
    $content.find('.mw-parser-output > h2, .mw-parser-output > .mw-heading2')
        .each(function () {
            var $header = $(this);

            if ($header.hasClass('bm-collapsible-heading')) return;

            var $section = $header.nextUntil(
                'h1, h2, .mw-heading1, .mw-heading2, .catlinks, .printfooter'
            );

            if (!$section.length) return;

            $header.addClass('bm-collapsible-heading');

            var $toggle = $('<button>', {
                class: 'bm-section-toggle',
                type: 'button',
                'aria-expanded': 'true',
                'aria-label': 'Toggle section'
            });

            $header.append($toggle);

            $header.on('click', function (e) {
                if ($(e.target).closest('a, .mw-editsection').length) return;

                var collapsed = $header.toggleClass(
                    'bm-section-collapsed'
                ).hasClass('bm-section-collapsed');

                $section.toggle(!collapsed);
                $toggle.attr('aria-expanded', String(!collapsed));
            });
        });
});