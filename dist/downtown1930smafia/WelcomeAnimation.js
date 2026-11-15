/* BEGIN  WELCOME ANIME: letter reveal, shared bullet underline and neon. */
(function () {
  "use strict";
  if (mw.config.get("wgAction") !== "view") {
    return;
  }
  var libraryPromise;
  var motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var gunSvg =
    '<svg viewBox="0 0 64 32" aria-hidden="true"><g class="d1930-gun-body"><path class="d1930-gun-stroke" d="M5 13h34l4-3h12M39 13h21M12 13l-6 8 8-2 5-6M23 14v5h8l2-5M27 19l-2 6M43 6h8"/></g><path class="d1930-gun-flash" d="m63 13 5 0m-6-4 4-2m-4 10 4 2"/></svg>';

  function library() {
    if (!libraryPromise) {
      libraryPromise = mw.loader
        .getScript(
          "https://cdn.jsdelivr.net/npm/animejs@4.5.0/dist/bundles/anime.umd.min.js"
        )
        .then(function () {
          if (
            !window.anime ||
            typeof window.anime.createTimeline !== "function"
          ) {
            throw new Error("Anime.js unavailable");
          }
          return window.anime;
        });
    }
    return libraryPromise;
  }

  function initialize(element) {
    if (element.dataset.d1930WelcomeReady) {
      return;
    }
    element.dataset.d1930WelcomeReady = "1";
    var fallback = element.querySelector(".d1930-welcome-text");
    if (!fallback) {
      return;
    }
    var text = fallback.textContent.replace(/\s+/g, " ").trim();
    var scene,
      copy,
      glyphs,
      resizeObserver,
      visibilityObserver,
      timeline,
      anime,
      loadTimeout;
    var visible = !("IntersectionObserver" in window);
    var ready = false;
    var started = false;
    var finished = false;
    var resumeOnVisible = false;
    var distance = 0;
    element.classList.add("d1930-welcome-waiting");

    function all(selector) {
      return Array.prototype.slice.call(element.querySelectorAll(selector));
    }

    function one(selector) {
      return element.querySelector(selector);
    }

    function finish() {
      finished = true;
      clearTimeout(loadTimeout);
      if (timeline) {
        timeline.pause();
      }
      element.classList.remove(
        "d1930-welcome-waiting",
        "d1930-welcome-playing",
        "d1930-welcome-paused"
      );
      if (scene) {
        scene.classList.add("d1930-is-lit");
        copy.classList.add("neon-sign");
        all(".d1930-letter-ink").forEach(function (ink) {
          ink.style.opacity = "1";
          ink.style.transform = "none";
        });
        all(".d1930-underline-half").forEach(function (line) {
          line.style.opacity = "1";
          line.style.transform = "scaleX(1)";
        });
        all(".d1930-gun-rig, .d1930-shot, .d1930-impact-ring").forEach(
          function (part) {
            part.style.opacity = "0";
          }
        );
      } else {
        element.classList.add("d1930-welcome-static");
        fallback.classList.add("neon-sign");
      }
      if (visibilityObserver) {
        visibilityObserver.disconnect();
      }
      document.removeEventListener("visibilitychange", tabVisibility);
      motion.removeEventListener("change", motionChanged);
    }

    function layout() {
      if (!document.documentElement.contains(element)) {
        if (resizeObserver) {
          resizeObserver.disconnect();
        }
        window.removeEventListener("resize", layout);
        return;
      }
      var fontSize = 46;
      var copyWidth = copy.offsetWidth || copy.scrollWidth || fontSize * 18.395;
      var copyHeight = copy.offsetHeight || fontSize * 1.5;
      var gutter = 52;
      var sceneWidth = copyWidth + gutter * 2;
      var padding = parseFloat(getComputedStyle(element).paddingLeft) || 18;
      var available = Math.max(1, element.clientWidth - padding * 2);
      var scale = Math.min(1, available / sceneWidth);
      distance = copyWidth / 2;
      scene.style.width = sceneWidth + "px";
      scene.style.height = 24 + copyHeight + 64 + "px";
      scene.style.setProperty("--d1930-scale", scale);
      scene.style.setProperty("--d1930-copy-left", gutter + "px");
      scene.style.setProperty("--d1930-copy-right", gutter + copyWidth + "px");
      scene.style.setProperty(
        "--d1930-track-y",
        24 + copyHeight - fontSize * 0.12 + "px"
      );
      scene.style.setProperty("--d1930-distance", distance + "px");
      scene.style.setProperty("--d1930-line-weight", 1.25 / scale + "px");
      scene.style.setProperty(
        "--d1930-gun-stroke",
        1.5 / Math.sqrt(scale) + "px"
      );
      scene.style.setProperty(
        "--d1930-left-gun",
        gutter - (60 / 64) * 36 + "px"
      );
      scene.style.setProperty(
        "--d1930-right-gun",
        gutter + copyWidth - (4 / 64) * 36 + "px"
      );
      glyphs.forEach(function (glyph) {
        var center = glyph.offsetLeft + glyph.offsetWidth / 2;
        glyph.dataset.arrival = Math.max(
          0,
          Math.min(1, Math.min(center, copyWidth - center) / distance)
        );
        glyph.dataset.side = center < distance ? "left" : "right";
      });
    }

    function mount() {
      scene = document.createElement("div");
      scene.className = "d1930-welcome-scene";
      scene.setAttribute("aria-hidden", "true");
      scene.innerHTML =
        '<div class="d1930-welcome-copy"></div><div class="d1930-gun-rig d1930-gun-left"><div class="d1930-gun-icon">' +
        gunSvg +
        '</div></div><div class="d1930-gun-rig d1930-gun-right"><div class="d1930-gun-icon">' +
        gunSvg +
        '</div></div><div class="d1930-welcome-underline"><span class="d1930-underline-half d1930-line-left"></span><span class="d1930-underline-half d1930-line-right"></span></div><div class="d1930-shot d1930-shot-left"></div><div class="d1930-shot d1930-shot-right"></div><div class="d1930-center-impact"><span class="d1930-impact-ring"></span><span class="d1930-impact-ring d1930-inner-ring"></span></div>';
      copy = scene.querySelector(".d1930-welcome-copy");
      Array.from(text).forEach(function (character) {
        var glyph = document.createElement("span");
        glyph.className =
          "d1930-gun-char" + (character === " " ? " d1930-is-space" : "");
        var ink = document.createElement("span");
        ink.className = "d1930-letter-ink";
        ink.textContent = character;
        glyph.appendChild(ink);
        copy.appendChild(glyph);
      });
      element.appendChild(scene);
      element.classList.add("d1930-welcome-mounted");
      glyphs = all(".d1930-gun-char:not(.d1930-is-space)");
      layout();
      if ("ResizeObserver" in window) {
        resizeObserver = new ResizeObserver(layout);
        resizeObserver.observe(element);
      } else {
        window.addEventListener("resize", layout);
      }
    }

    function play() {
      started = true;
      if (visibilityObserver) {
        visibilityObserver.disconnect();
      }
      element.classList.remove("d1930-welcome-waiting");
      element.classList.add("d1930-welcome-playing");
      var inks = glyphs.map(function (glyph) {
        return glyph.querySelector(".d1930-letter-ink");
      });
      // Letter reveal stays at 1x. Everything after it uses the chosen 0.5x choreography.
      var revealEnd = 120 + (inks.length - 1) * 38 + 240;
      var gunStart = revealEnd + 200;

      function at(milliseconds) {
        return gunStart + milliseconds * 2;
      }
      var fireAt = at(700);
      var travel = 4000;
      var meetAt = fireAt + travel;
      timeline = anime.createTimeline({
        autoplay: false,
        defaults: {
          ease: "out(3)"
        },
        onComplete: finish
      });
      timeline
        .add(
          inks,
          {
            opacity: [0, 1],
            y: [5, 0],
            duration: 240,
            delay: anime.stagger(38)
          },
          120
        )
        .add(
          one(".d1930-gun-left"),
          {
            opacity: [0, 1],
            x: [6, 0],
            duration: 860
          },
          gunStart
        )
        .add(
          one(".d1930-gun-right"),
          {
            opacity: [0, 1],
            x: [-6, 0],
            duration: 860
          },
          gunStart
        )
        .add(
          all(".d1930-gun-body"),
          {
            x: [0, -2, 0],
            rotate: [0, -3, 0],
            duration: 560
          },
          fireAt
        )
        .add(
          all(".d1930-gun-flash"),
          {
            opacity: [0, 0.9, 0],
            duration: 360,
            ease: "linear"
          },
          fireAt
        )
        .add(
          one(".d1930-shot-left"),
          {
            x: [0, distance],
            duration: travel,
            ease: "linear"
          },
          fireAt
        )
        .add(
          one(".d1930-shot-right"),
          {
            x: [0, -distance],
            duration: travel,
            ease: "linear"
          },
          fireAt
        )
        .add(
          all(".d1930-shot"),
          {
            opacity: [0, 1],
            duration: 160
          },
          fireAt
        )
        .add(
          all(".d1930-underline-half"),
          {
            scaleX: [0, 1],
            duration: travel,
            ease: "linear"
          },
          fireAt
        )
        .call(function () {
          all(".d1930-underline-half").forEach(function (line) {
            line.style.opacity = "1";
          });
        }, fireAt);
      glyphs.forEach(function (glyph) {
        timeline.add(
          glyph.querySelector(".d1930-letter-ink"),
          {
            y: [0, -10, 3, 0],
            rotateZ: [0, glyph.dataset.side === "left" ? -3 : 3, 0],
            duration: 1040,
            ease: "out(2)"
          },
          fireAt + Number(glyph.dataset.arrival) * travel
        );
      });
      timeline
        .add(
          all(".d1930-shot"),
          {
            opacity: [1, 0],
            duration: 160
          },
          meetAt
        )
        .add(
          one(".d1930-impact-ring:not(.d1930-inner-ring)"),
          {
            scale: [0.12, 1.8],
            opacity: [0, 0.5, 0],
            duration: 1240,
            ease: "out(2)"
          },
          meetAt
        )
        .add(
          one(".d1930-inner-ring"),
          {
            scale: [0.12, 2],
            opacity: [0, 0.35, 0],
            duration: 1240,
            ease: "out(2)"
          },
          meetAt + 180
        )
        .add(
          all(".d1930-gun-rig"),
          {
            opacity: [1, 0],
            y: [0, 5],
            duration: 700
          },
          meetAt + 440
        )
        .call(function () {
          copy.classList.add("neon-sign");
          scene.classList.add("d1930-is-lit");
        }, at(3500))
        .call(finish, at(4100));
      timeline.resume();
    }

    function tryStart() {
      if (
        !finished &&
        !started &&
        ready &&
        visible &&
        !document.hidden &&
        document.documentElement.contains(element)
      ) {
        play();
      }
    }

    function tabVisibility() {
      if (finished) {
        return;
      }
      if (document.hidden && timeline) {
        resumeOnVisible = !timeline.paused;
        timeline.pause();
        element.classList.add("d1930-welcome-paused");
      } else if (!document.hidden) {
        element.classList.remove("d1930-welcome-paused");
        if (timeline && resumeOnVisible) {
          resumeOnVisible = false;
          timeline.resume();
        } else {
          tryStart();
        }
      }
    }

    function motionChanged() {
      if (motion.matches) {
        finish();
      }
    }
    if (motion.matches) {
      finish();
      return;
    }
    motion.addEventListener("change", motionChanged);
    document.addEventListener("visibilitychange", tabVisibility);
    if ("IntersectionObserver" in window) {
      visibilityObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.target === element) {
              visible = entry.isIntersecting && entry.intersectionRatio >= 0.5;
            }
          });
          tryStart();
        },
        {
          threshold: 0.5
        }
      );
      visibilityObserver.observe(element);
    }
    loadTimeout = setTimeout(function () {
      if (!ready && !finished) {
        finish();
      }
    }, 12000);
    Promise.all([
      library(),
      document.fonts ? document.fonts.ready : Promise.resolve()
    ])
      .then(function (results) {
        if (finished || !document.documentElement.contains(element)) {
          return;
        }
        clearTimeout(loadTimeout);
        anime = results[0];
        mount();
        ready = true;
        tryStart();
      })
      .catch(function (error) {
        if (scene && scene.parentNode) {
          scene.parentNode.removeChild(scene);
        }
        scene = null;
        element.classList.remove("d1930-welcome-mounted");
        finish();
        if (window.console) {
          console.warn("Welcome animation unavailable:", error);
        }
      });
  }

  mw.hook("wikipage.content").add(function ($content) {
    $content
      .find(".d1930-welcome")
      .add($content.filter(".d1930-welcome"))
      .each(function () {
        initialize(this);
      });
  });
})();
/* END  WELCOME ANIME */