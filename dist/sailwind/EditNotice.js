(function () {
    'use strict';

    var MAX_EDITS = 50;
    var editCount = mw.config.get('wgUserEditCount');

    // Skip entirely for experienced editors (anonymous users have null, so they still see it)
    if (typeof editCount === 'number' && editCount > MAX_EDITS) {
        return;
    }

    var BANNER_ID = 'sw-friendly-editnotice';
    var dismissed = false;
    var checkTimer = null;

    function createBanner() {
        var box = document.createElement('div');
        box.id = BANNER_ID;
        box.setAttribute('contenteditable', 'false');
        box.setAttribute(
            'style',
            'display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; ' +
            'background: linear-gradient(180deg, #233b30 0%, #1b2e25 100%); ' +
            'border: 1px solid rgba(82, 183, 136, 0.45); ' +
            'border-left: 4px solid #52b788; ' +
            'border-radius: 3px; ' +
            'padding: 10px 14px; ' +
            'margin: 12px 16px; ' +
            'color: #edf6f1; ' +
            'font-family: inherit; ' +
            'font-size: 13px; ' +
            'line-height: 1.45; ' +
            'box-shadow: 0 2px 6px rgba(0, 0, 0, 0.25); ' +
            'user-select: none;'
        );

        var textWrap = document.createElement('div');
        textWrap.innerHTML =
            '<div style="font-weight: 700; font-size: 14px; color: #b7e4c7; margin-bottom: 3px;">' +
                'New to editing? You\'re all good—you can\'t break anything!' +
            '</div>' +
            'Every edit is saved in page history, so mistakes are always reversible. ' +
            'If you don\'t know wiki formatting, templates, or tables, just type updated prices, ' +
            'stats, or notes in plain English anywhere on the page and hit Save—a moderator will clean up the layout later.';

        var closeBtn = document.createElement('button');
        closeBtn.type = 'button';
        closeBtn.textContent = '×';
        closeBtn.setAttribute('aria-label', 'Dismiss notice');
        closeBtn.setAttribute(
            'style',
            'background: transparent; border: none; color: #b7e4c7; ' +
            'font-size: 18px; line-height: 1; cursor: pointer; ' +
            'padding: 0 2px; flex-shrink: 0; opacity: 0.8;'
        );
        closeBtn.addEventListener('click', function () {
            dismissed = true;
            if (box.parentNode) {
                box.parentNode.removeChild(box);
            }
        });

        box.appendChild(textWrap);
        box.appendChild(closeBtn);
        return box;
    }

    function mountBanner() {
        if (dismissed || document.getElementById(BANNER_ID)) {
            return;
        }

        // VisualEditor & 2017 Source Editor
        var veSurface =
            document.querySelector('.ve-init-mw-desktopArticleTarget .ve-ui-surface') ||
            document.querySelector('.ve-ui-surface');

        if (veSurface) {
            var ceSurface = veSurface.querySelector('.ve-ce-surface');
            if (ceSurface && ceSurface.parentNode === veSurface) {
                veSurface.insertBefore(createBanner(), ceSurface);
            } else {
                veSurface.insertBefore(createBanner(), veSurface.firstChild);
            }
            return;
        }

        // Classic Source Editor fallback
        var classicTarget =
            document.querySelector('.wikiEditor-ui') ||
            document.querySelector('#wpTextbox1') ||
            document.querySelector('#editform');

        if (classicTarget && classicTarget.parentNode) {
            classicTarget.parentNode.insertBefore(createBanner(), classicTarget);
        }
    }

    function scheduleMount() {
        if (dismissed || document.getElementById(BANNER_ID) || checkTimer) {
            return;
        }
        checkTimer = setTimeout(function () {
            checkTimer = null;
            mountBanner();
        }, 150);
    }

    function init() {
        mountBanner();

        if (typeof MutationObserver === 'function' && document.body) {
            var observer = new MutationObserver(scheduleMount);
            observer.observe(document.body, { childList: true, subtree: true });
        }
    }

    mw.hook('ve.activationComplete').add(mountBanner);
    mw.hook('wikipage.editform').add(mountBanner);
    $(init);
})();