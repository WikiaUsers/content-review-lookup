/*
EpilepsyWarn
Description: Adds a notice over selected pages for an Epilepsy Warning.
Author: [[User:!Davin012613]]
*/
mw.hook('wikipage.content').add(function ($content) {
    if (!$content.find('.epilepsy-warning-trigger').length &&
        !$content.hasClass('epilepsy-warning-trigger')) {
        return;
    }

    if (document.getElementById('epilepsy-warning-overlay')) {
        return;
    }

    const pageKey = 'epilepsy-warning-' + mw.config.get('wgPageName');

    if (sessionStorage.getItem(pageKey) === 'accepted') {
        return;
    }

    const overlay = document.createElement('div');
    overlay.id = 'epilepsy-warning-overlay';

    overlay.innerHTML = `
        <div class="epilepsy-warning-box">
            <div class="epilepsy-warning-icon">⚠</div>

            <h2>Epilepsy Warning</h2>

            <p>
                This page contains or may contain flashing lights,
                rapidly changing images, visual effects, or other
                potentially triggering visual content.
            </p>

            <p>
                These effects may cause discomfort or pose a risk
                to individuals with photosensitive epilepsy.
            </p>

            <p class="epilepsy-warning-question">
                Do you wish to proceed?
            </p>

            <div class="epilepsy-warning-buttons">
                <button id="epilepsy-proceed">
                    Proceed
                </button>

                <button id="epilepsy-leave">
                    Leave Page
                </button>
            </div>
        </div>
    `;

    document.body.appendChild(overlay);

    document.body.style.overflow = 'hidden';

    document.getElementById('epilepsy-proceed')
        .addEventListener('click', function () {
            sessionStorage.setItem(pageKey, 'accepted');

            overlay.remove();
            document.body.style.overflow = '';
        });

    document.getElementById('epilepsy-leave')
        .addEventListener('click', function () {
            window.location.href = mw.config.get('wgArticlePath')
                .replace('$1', 'Main_Page');
        });
});