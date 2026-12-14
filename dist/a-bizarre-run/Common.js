/* Any JavaScript here will be loaded for all users on every page load. */
/* ===== Update countdown ===== */
$(function () {
  function pad(n) { return String(n).padStart(2, '0'); }

  function parseDate(str) {
    var m = /^\s*(\d{4})-(\d{1,2})-(\d{1,2})(?:[ T]+(\d{1,2}):(\d{2})(?::(\d{2}))?)?/.exec(str || '');
    if (!m) return null;
    return Date.UTC(+m[1], m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0), +(m[6] || 0));
  }

  function tick() {
    document.querySelectorAll('.update-countdown').forEach(function (box) {
      var out = box.querySelector('.uc-timer');
      var target = parseDate(box.getAttribute('data-date'));
      var left = target ? Math.floor((target - Date.now()) / 1000) : 0;
      if (left <= 0) { out.textContent = '00:00:00'; return; }

      var d = Math.floor(left / 86400);
      var h = Math.floor((left % 86400) / 3600);
      var m = Math.floor((left % 3600) / 60);
      var s = left % 60;
      out.textContent = (d ? d + 'd ' : '') + pad(h) + ':' + pad(m) + ':' + pad(s);
    });
  }

  tick();
  setInterval(tick, 1000);
});