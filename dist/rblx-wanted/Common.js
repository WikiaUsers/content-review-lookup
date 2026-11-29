/* ====== Link Preview Configuration ====== */

window.pPreview = $.extend(true, window.pPreview, {
    RegExp: (window.pPreview || {}).RegExp || {}
});

/* ====== Disable No Image Placeholder ====== */

window.pPreview.showNoImagePlaceholder = false;

/* Show preview sooner */
window.pPreview.delay = 75;

/* Don't use article details API */
window.pPreview.apid = false;

/* Cache more previews */
window.pPreview.csize = 300;

/* ====== Ignore Gallery Images ====== */

window.pPreview.RegExp.iclasses = [
    "lightbox"
];

window.pPreview.RegExp.iparents = [
    "[id^=flytabs]",
    ".gallery-image-wrapper",
    ".gallery-image-wrapper.accent",
    ".gallery-image",
    ".thumb"
];
/* ====== Follow Mouse Cursor ====== */

$(document).on("mousemove", function (e) {

    const $preview = $(".npage-preview");

    if (!$preview.length) return;

    const offsetX = 24;
    const offsetY = 20;

    $preview.css({
        left: (e.pageX + offsetX) + "px",
        top: (e.pageY + offsetY) + "px"
    });

});

/* ====== Ignore All Infobox Title Images ====== */

window.pPreview.RegExp.iimages = (
    window.pPreview.RegExp.iimages || []
).concat([
    /Title/i
]);

/* ====== Tabber Glides ====== */
(function () {
    function initializeTabUnderline() {
        document.querySelectorAll('.tabber .wds-tabs').forEach(function (tabs) {
            function updateUnderline() {
                const active = tabs.querySelector('.wds-tabs__tab.wds-is-current a');

                if (!active) return;

                const tabsRect = tabs.getBoundingClientRect();
                const activeRect = active.getBoundingClientRect();

                tabs.style.setProperty(
                    '--underline-left',
                    (activeRect.left - tabsRect.left + tabs.scrollLeft) + 'px'
                );

                tabs.style.setProperty(
                    '--underline-top',
                    (activeRect.bottom - tabsRect.top - 4) + 'px'
                );

                tabs.style.setProperty(
                    '--underline-width',
                    activeRect.width + 'px'
                );
            }

            updateUnderline();

            new MutationObserver(updateUnderline).observe(tabs, {
                subtree: true,
                attributes: true,
                attributeFilter: ['class']
            });

            tabs.addEventListener('click', function () {
                requestAnimationFrame(updateUnderline);
                setTimeout(updateUnderline, 100);
            });

            window.addEventListener('resize', updateUnderline);
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initializeTabUnderline);
    } else {
        initializeTabUnderline();
    }
})();