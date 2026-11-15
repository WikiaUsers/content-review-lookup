/********* UTC Clock Format Starts HERE **********/
(function () {
  "use strict";
  var weekdays = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday"
  ];
  var months = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December"
  ];
  function pad(value) {
    return String(value).padStart(2, "0");
  }
  function face(date) {
    return (
      pad(date.getUTCHours()) +
      " : " +
      pad(date.getUTCMinutes()) +
      " : " +
      pad(date.getUTCSeconds()) +
      " | " +
      weekdays[date.getUTCDay()] +
      " | " +
      months[date.getUTCMonth()] +
      " " +
      pad(date.getUTCDate()) +
      ", " +
      date.getUTCFullYear()
    );
  }
  mw.hook("dev.utc-clock").add(function (clock) {
    if (!clock || !clock.$el || !clock.$el[0] || clock.d1930AlignedTimer) {
      return;
    }
    clock.d1930AlignedTimer = true;
    var element = clock.$el[0];
    var localTime = new Intl.DateTimeFormat(undefined, {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false
    });
    var localDate = new Intl.DateTimeFormat(undefined, {
      weekday: "long",
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
    // Replace the original timer rather than running a second clock beside it.
    clearInterval(clock.interval);
    clock.interval = null;
    clock.update = function () {
      if (
        !document.documentElement.contains(element) ||
        !clock.$el.data("UTCClock")
      ) {
        return;
      }
      var now = new Date();
      var text = face(now);
      if (element.textContent !== text) {
        element.textContent = text;
        element.title =
          "In this town, timing is everything. Miss it, and you’re yesterday’s news. Local time: " +
          localTime.format(now) +
          " | " +
          localDate.format(now);
      }
    };
    function tick() {
      clearTimeout(clock.interval);
      clock.interval = null;
      if (
        document.hidden ||
        !document.documentElement.contains(element) ||
        !clock.$el.data("UTCClock")
      ) {
        return;
      }
      clock.update();
      // Re-align after a busy frame, a suspended tab or a system-clock change.
      clock.interval = setTimeout(tick, 1000 - (Date.now() % 1000) + 5);
    }
    document.addEventListener("visibilitychange", tick);
    window.addEventListener("pageshow", tick);
    tick();
  });
})();
/********* UTC Clock Format Ends HERE **********/