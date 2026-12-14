/* Live player count for Fleet Empire (Roblox universe 10765579304).
   Fills elements with the class "fe-live-players" and refreshes every 60 seconds.
   A round button next to the count refreshes it at once (at most every 5 seconds).
   Uses the RoProxy mirror of the public Roblox games API, because games.roblox.com
   does not allow requests from other websites (CORS). */
(function () {
  'use strict';
  var URL = 'https://games.roproxy.com/v1/games?universeIds=10765579304';

  function update() {
    var els = document.querySelectorAll('.fe-live-players');
    if (!els.length) { return Promise.resolve(); }
    return fetch(URL).then(function (r) { return r.json(); }).then(function (d) {
      var n = d && d.data && d.data[0] && d.data[0].playing;
      if (typeof n !== 'number') { return; }
      var txt = n.toLocaleString('en-US');
      for (var i = 0; i < els.length; i++) { els[i].textContent = txt; }
    }).catch(function () {});
  }

  function onRefresh() {
    var btn = this;
    btn.disabled = true;
    btn.classList.add('fe-spin');
    update().then(function () {
      setTimeout(function () { btn.classList.remove('fe-spin'); }, 600);
      setTimeout(function () { btn.disabled = false; }, 5000);
    });
  }

  function addRefreshButtons() {
    var els = document.querySelectorAll('.fe-live-players');
    for (var i = 0; i < els.length; i++) {
      var badge = els[i].closest('.fe-live-badge') || els[i];
      var anchor = badge.closest('a') || badge;
      var next = anchor.nextElementSibling;
      if (next && next.classList.contains('fe-live-refresh')) { continue; }
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'fe-live-refresh';
      btn.title = 'Refresh player count';
      btn.setAttribute('aria-label', 'Refresh player count');
      btn.textContent = '↻';
      btn.addEventListener('click', onRefresh);
      anchor.parentNode.insertBefore(btn, anchor.nextSibling);
    }
  }

  mw.hook('wikipage.content').add(function () {
    addRefreshButtons();
    update();
  });
  setInterval(update, 60000);
})();

/* Poll banner for Fleet Empire players.
   Shows a small "Vote now" bar at the top of articles.
   Not shown on the main page or on pages that already have the {{Poll}} box.
   Hidden for 30 days after the reader clicks "Vote now" or the close button
   (stored in localStorage, no cookies, nothing is sent anywhere). */
(function () {
  'use strict';
  var KEY = 'fe-poll-KPRvmjKX-hidden';
  var POLL = 'https://strawpoll.com/r/KPRvmjKX';
  var DAYS = 30;

  function isHidden() {
    try {
      var t = Number(localStorage.getItem(KEY));
      return Boolean(t) && Date.now() - t < DAYS * 86400000;
    } catch (e) { return false; }
  }

  function hide() {
    try { localStorage.setItem(KEY, String(Date.now())); } catch (e) {}
  }

  function addBanner() {
    if (mw.config.get('wgNamespaceNumber') !== 0 || mw.config.get('wgAction') !== 'view') { return; }
    if (mw.config.get('wgIsMainPage') || isHidden()) { return; }
    if (document.getElementById('fe-poll-banner') || document.querySelector('.fe-poll-box')) { return; }
    var content = document.getElementById('mw-content-text');
    if (!content) { return; }

    var box = document.createElement('div');
    box.id = 'fe-poll-banner';
    box.style.cssText = 'display:flex;align-items:center;justify-content:center;gap:12px;flex-wrap:wrap;' +
      'padding:8px 12px;margin:0 0 12px;border:2px solid #f5c518;border-radius:8px;font-weight:bold;';

    var text = document.createElement('span');
    text.textContent = 'Poll: Do you still want Fleet Empire updates?';

    var link = document.createElement('a');
    link.href = POLL;
    link.target = '_blank';
    link.rel = 'noopener';
    link.className = 'wds-button';
    link.textContent = 'Vote now';
    link.addEventListener('click', hide);

    var close = document.createElement('button');
    close.type = 'button';
    close.textContent = '×';
    close.title = 'Hide';
    close.setAttribute('aria-label', 'Hide poll banner');
    close.style.cssText = 'background:none;border:0;color:inherit;font-size:20px;line-height:1;cursor:pointer;';
    close.addEventListener('click', function () {
      hide();
      box.parentNode.removeChild(box);
    });

    box.appendChild(text);
    box.appendChild(link);
    box.appendChild(close);
    content.insertBefore(box, content.firstChild);
  }

  $(addBanner);
})();

/* Last update line and new update check.
   Elements with the class "fe-last-update-link" show the newest entry of the page "Update History"
   (the first level-2 heading that starts with a date, like "29 November 2026: Railcars Update").
   If Roblox shows a newer game version than that date, the main page says so, and the page
   "Update History" gets a note at the top. Uses the same RoProxy mirror as the live player count. */
(function () {
  'use strict';
  var PAGE = 'Update History';
  var GAME = 'https://games.roproxy.com/v1/games?universeIds=10765579304';
  var DAY = 86400000;
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July',
    'August', 'September', 'October', 'November', 'December'];
  var done = false;

  function parseDate(s) {
    var m = /^(\d{1,2}) ([A-Z][a-z]+) (\d{4})/.exec(s);
    if (!m) { return null; }
    var mo = MONTHS.indexOf(m[2]);
    return mo < 0 ? null : Date.UTC(+m[3], mo, +m[1]);
  }

  function fmt(t) {
    var d = new Date(t);
    return d.getUTCDate() + ' ' + MONTHS[d.getUTCMonth()] + ' ' + d.getUTCFullYear();
  }

  function pageUrl(anchor) {
    var url = mw.config.get('wgArticlePath').replace('$1', PAGE.replace(/ /g, '_'));
    return anchor ? url + '#' + anchor : url;
  }

  function newest(sections) {
    for (var i = 0; i < sections.length; i++) {
      var s = sections[i];
      if (String(s.level) !== '2') { continue; }
      var text = new DOMParser().parseFromString(s.line, 'text/html').body.textContent;
      var t = parseDate(text);
      if (t !== null) {
        return { time: t, anchor: s.anchor, label: text.replace(/^(\d{1,2} [A-Z][a-z]+ \d{4}):\s*/, '$1 – ') };
      }
    }
    return null;
  }

  function run() {
    var links = document.querySelectorAll('.fe-last-update-link');
    var onHistory = mw.config.get('wgPageName') === PAGE.replace(/ /g, '_') &&
      mw.config.get('wgAction') === 'view';
    if (done || (!links.length && !onHistory)) { return; }
    done = true;
    var api = mw.config.get('wgScriptPath') + '/api.php?action=parse&format=json&formatversion=2' +
      '&prop=sections&page=' + encodeURIComponent(PAGE);
    Promise.all([
      fetch(api, { credentials: 'same-origin' }).then(function (r) { return r.json(); }),
      fetch(GAME).then(function (r) { return r.json(); }).catch(function () { return null; })
    ]).then(function (res) {
      var last = res[0] && res[0].parse && newest(res[0].parse.sections);
      if (!last) { return; }
      var g = res[1] && res[1].data && res[1].data[0];
      var game = g && g.updated ? Date.parse(g.updated) : NaN;
      var gameDay = isNaN(game) ? NaN : Math.floor(game / DAY) * DAY;
      /* one day of tolerance: the in-game log uses US time, Roblox uses UTC */
      var isNew = !isNaN(gameDay) && gameDay > last.time + DAY;
      for (var i = 0; i < links.length; i++) {
        var a = links[i].querySelector('a') || links[i];
        if (isNew) {
          a.textContent = fmt(gameDay) + ' – New update (not in the wiki yet)';
          if (a.href !== undefined) { a.href = pageUrl(''); }
        } else {
          a.textContent = last.label;
          if (a.href !== undefined) { a.href = pageUrl(last.anchor); }
        }
      }
      if (onHistory && isNew && !document.querySelector('.fe-update-notice')) {
        var box = document.createElement('div');
        box.className = 'fe-update-notice';
        box.textContent = 'Roblox shows a newer version of the game from ' + fmt(gameDay) +
          '. It is not in this list yet. If you know what changed, please add it below.';
        var content = document.querySelector('#mw-content-text .mw-parser-output') ||
          document.getElementById('mw-content-text');
        if (content) { content.insertBefore(box, content.firstChild); }
      }
    }).catch(function () {});
  }

  mw.hook('wikipage.content').add(run);
})();

/* Click to copy for game codes (Template:Code, class "fe-code"). */
(function () {
  'use strict';
  function copy(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (ok, fail) {
      var t = document.createElement('textarea');
      t.value = text;
      t.style.position = 'fixed';
      t.style.opacity = '0';
      document.body.appendChild(t);
      t.select();
      var res = false;
      try { res = document.execCommand('copy'); } catch (e) { res = false; }
      document.body.removeChild(t);
      if (res) { ok(); } else { fail(); }
    });
  }

  function onCopy() {
    var el = this;
    copy(el.getAttribute('data-code')).then(function () {
      el.classList.add('fe-code-copied');
      setTimeout(function () { el.classList.remove('fe-code-copied'); }, 1500);
    }).catch(function () {});
  }

  function onKey(e) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onCopy.call(this);
    }
  }

  mw.hook('wikipage.content').add(function ($content) {
    $content.find('.fe-code').each(function () {
      if (this.hasAttribute('data-code')) { return; }
      this.setAttribute('data-code', this.textContent.trim());
      this.setAttribute('role', 'button');
      this.setAttribute('tabindex', '0');
      this.title = 'Click to copy';
      this.addEventListener('click', onCopy);
      this.addEventListener('keydown', onKey);
    });
  });
})();