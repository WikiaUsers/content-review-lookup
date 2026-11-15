jQuery(function ($) {
  // Random Letter Reveal STARTS HERE
  (function () {
    var element = document.getElementById("scramble");
    if (
      !element ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    var original = element.textContent;
    var characters = Array.from(original);
    var alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ1234567890~!@#$%^&*()_+-=";
    var started = false;

    function start() {
      if (started) {
        return;
      }
      started = true;
      mw.loader
        .getScript(
          "https://cdn.jsdelivr.net/npm/animejs@4.5.0/dist/bundles/anime.umd.min.js"
        )
        .then(function () {
          if (
            !window.anime ||
            typeof window.anime.createTimer !== "function"
          ) {
            throw new Error("Anime.js unavailable");
          }
          if (
            window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
            !document.documentElement.contains(element)
          ) {
            return;
          }
          var duration = Math.max(900, characters.length * 100);
          window.anime.createTimer({
            duration: duration,
            frameRate: 30,
            onUpdate: function (timer) {
              var revealed = Math.floor(
                Math.min(timer.currentTime / duration, 1) * characters.length
              );
              element.textContent = characters
                .map(function (character, index) {
                  return index < revealed || /\s/.test(character)
                    ? character
                    : alphabet.charAt(
                        Math.floor(Math.random() * alphabet.length)
                      );
                })
                .join("");
            },
            onComplete: function () {
              element.textContent = original;
            }
          });
        })
        .catch(function () {
          element.textContent = original;
        });
    }

    if ("IntersectionObserver" in window) {
      var observer = new IntersectionObserver(
        function (entries) {
          if (
            entries.some(function (entry) {
              return entry.isIntersecting && entry.intersectionRatio >= 0.5;
            })
          ) {
            observer.disconnect();
            start();
          }
        },
        { threshold: 0.5 }
      );
      observer.observe(element);
    } else {
      start();
    }
  })();

  // Random Letter Reveal ENDS HERE
});