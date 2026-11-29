/* Any JavaScript here will be loaded for all users on every page load. */

/*This function makes navbox links that go to a diff section in the page you're currently looking at no longer display as a link.
This makes its behavior match that of links that go to actual pages rather than sections.*/
$(function () {
    $('.navbox a').each(function () {
        var href = $(this).attr('href');
        if (href && href.charAt(0) === '#') {
            $(this)
                .addClass('mw-selflink selflink')
                .attr('style', 'font-weight:bold !important; color:inherit !important; text-decoration:none !important; pointer-events:none !important;');
        }
    });
});

/*This function resets the timer for the Main Page sliders when you manually click on a particular slide.
It makes sure that there's enough time for the reader to read the slider they wanted instead of it sometimes moving to the next slide early.*/
(function () {
  var orig = window.setTimeout, last = null;

  window.setTimeout = function (fn) {
    var id = orig.apply(window, arguments);
    if (typeof fn === 'function' &&
        /scrollToImage/.test(Function.prototype.toString.call(fn))) {
      last = { id: id, fn: fn, ms: arguments[1] };
    }
    return id;
  };

  document.addEventListener('click', function (e) {
    if (!e.isTrusted || !last) return;
    if (!e.target.closest('.fandom-slider__nav, .fandom-slider__controls')) return;
    clearTimeout(last.id);
    var l = last;
    last = null;
    window.setTimeout(l.fn, l.ms);   // restarts a full interval; the wrapper re-captures it
  }, true);
})();