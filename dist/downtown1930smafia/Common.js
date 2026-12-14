/********** 
THE MAIN CSS OF THE FANDOM WIKI LIES IN HERE. THIS NOTE IS FOR EVERYONE EXCEPT THE WIKI BUREAUCRATS AND OWNER.
CHANGING THE CODE WITHOUT ANY PERMISSION OR APPROVAL FROM THE WIKI'S CURRENT BUREAUCRAT WILL RESULT IN A TEMPORARY BAN OF 2 DAYS. PLEASE DO NOT GIVE EXCUSES OF EDITING THE CODE ACCIDENTALLY OR TAMPERING / MESSING WITH THE FONT FILES.
PROCEED AT YOUR OWN RISK. 
**********/

importArticles({
  type: "script",
  articles: ["u:dev:MediaWiki:PatrolPanel.js", "u:templates:MediaWiki:Tabs.js"]
});

/* BEGIN SHARED ENTRANCE TRIGGER */
/* Start each entrance once, when its visibility and readiness conditions agree. */
const d1930WaitForEntrance = (function () {
  var motion = window.matchMedia("(prefers-reduced-motion: reduce)");

  return function (element, threshold, finishEntrance, observationTarget = element) {
    if (motion.matches || !("IntersectionObserver" in window)) {
      finishEntrance(false);
      return;
    }

    var ready = false;
    var visible = false;
    var finished = false;

    function finish(animate) {
      if (finished) {
        return;
      }
      finished = true;
      observer.disconnect();
      document.removeEventListener("visibilitychange", tryStart);
      element.removeEventListener("focusin", showWithoutAnimation);
      if (motion.removeEventListener) {
        motion.removeEventListener("change", motionChanged);
      }
      finishEntrance(animate);
    }

    function showWithoutAnimation() {
      finish(false);
    }

    function motionChanged(event) {
      if (event.matches) {
        showWithoutAnimation();
      }
    }

    function tryStart() {
      if (
        ready &&
        visible &&
        !document.hidden &&
        document.documentElement.contains(element)
      ) {
        finish(!motion.matches);
      }
    }

    var observer = new IntersectionObserver(function (entries) {
      var entry = entries[entries.length - 1];
      var rect = entry.boundingClientRect;
      var viewport = entry.rootBounds;
      var intersects = entry.isIntersecting && rect.width > 0 && rect.height > 0;
      visible = intersects && entry.intersectionRatio >= threshold;

      if (intersects && !visible && viewport) {
        // Keep oversized content usable when the viewport cannot reach the threshold.
        var maxVisible =
          Math.min(1, viewport.width / rect.width) *
          Math.min(1, viewport.height / rect.height);
        if (maxVisible < threshold) {
          showWithoutAnimation();
          return;
        }
      }

      tryStart();
    }, { threshold: [0, threshold] });

    element.addEventListener("focusin", showWithoutAnimation);
    document.addEventListener("visibilitychange", tryStart);
    if (motion.addEventListener) {
      motion.addEventListener("change", motionChanged);
    }
    observer.observe(observationTarget);

    var fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
    fontsReady.then(function () {
      ready = true;
      tryStart();
    }, showWithoutAnimation);
  };
})();
/* END SHARED ENTRANCE TRIGGER */

/* Child animations wait for their enclosing main-page box to settle. */
const d1930MainBoxSelector =
  ".d1930-welcome-box, .d1930-live-rooms-box, " +
  ".d1930-overview-row > .downtownmafia-infobox, .d1930-showcase-section > .downtownmafia-infobox, " +
  ".d1930-summary-row > .downtownmafia-infobox, .d1930-box-from-right, .d1930-box-from-left";

const d1930MainBoxEntrance = (function () {
  const entrances = new WeakMap();
  const triggers = new WeakMap();
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");

  function waitForTrigger(element, limitToViewport) {
    if (!triggers.has(element)) {
      triggers.set(element, new Promise(function (resolve) {
        if (!limitToViewport) {
          d1930WaitForEntrance(element, 0.3, resolve);
          return;
        }

        const marker = document.createElement("span");
        marker.className = "d1930-side-box-trigger";
        marker.setAttribute("aria-hidden", "true");
        element.prepend(marker);
        d1930WaitForEntrance(element, 0.3, function (animate) {
          marker.remove();
          resolve(animate);
        }, marker);
      }));
    }
    return triggers.get(element);
  }

  return function (element) {
    const box = element.closest(d1930MainBoxSelector);
    if (!box || mw.config.get("wgAction") !== "view") {
      return null;
    }
    if (!entrances.has(box)) {
      const overviewRow = box.closest(".d1930-overview-row");
      const summaryRow = box.closest(".d1930-summary-row");
      const fromRight = overviewRow && box !== overviewRow.querySelector(":scope > .downtownmafia-infobox");
      const isLiveRooms = box.classList.contains("d1930-live-rooms-box");
      const sideFromRight = box.classList.contains("d1930-box-from-right");
      const sideEntrance = sideFromRight || box.classList.contains("d1930-box-from-left");
      let enteredClass = "d1930-welcome-box-entered";
      let startTransform = "perspective(1100px) translate3d(0, -34px, 56px) rotateX(9deg)";
      let delay = 0;
      if (summaryRow) {
        const boxes = Array.from(summaryRow.querySelectorAll(":scope > .downtownmafia-infobox"));
        enteredClass = "d1930-summary-box-entered";
        delay = boxes.indexOf(box) * 400;
      } else if (overviewRow) {
        enteredClass = "d1930-overview-box-entered";
        startTransform = fromRight ? "translateX(32px)" : "translateX(-32px)";
        delay = fromRight ? 500 : 0;
      } else if (isLiveRooms) {
        enteredClass = "d1930-live-rooms-box-entered";
        startTransform = "translateX(-32px)";
      } else if (box.closest(".d1930-showcase-section")) {
        enteredClass = "d1930-showcase-box-entered";
        startTransform = "translateX(32px)";
      } else if (sideEntrance) {
        enteredClass = "d1930-side-box-entered";
        startTransform = sideFromRight ? "translateX(32px)" : "translateX(-32px)";
      }
      entrances.set(box, new Promise(function (resolve) {
        function show() {
          box.classList.add(enteredClass);
          resolve();
        }

        waitForTrigger(summaryRow || overviewRow || box, sideEntrance).then(function (animate) {
          if (!animate) {
            show();
            return;
          }

          const animation = box.animate(
            [
              { opacity: 0, transform: startTransform },
              { opacity: 1, transform: "none" }
            ],
            {
              duration: 900,
              delay: delay,
              easing: "cubic-bezier(.19, .72, .25, 1)",
              fill: "both"
            }
          );
          function finishOnFocus() {
            animation.finish();
          }
          function finishOnMotionChange(event) {
            if (event.matches) {
              animation.finish();
            }
          }
          function settle() {
            box.removeEventListener("focusin", finishOnFocus);
            motion.removeEventListener("change", finishOnMotionChange);
            show();
            animation.cancel();
          }

          box.addEventListener("focusin", finishOnFocus);
          motion.addEventListener("change", finishOnMotionChange);
          animation.finished.then(settle, settle);
        });
      }));
    }
    return entrances.get(box);
  };
})();

/* Configure the UTC clock before its existing ImportJS entry runs. */
window.DisplayClockJS = {
  format:
    "%2H : %2M : %2S | %{Sunday;Monday;Tuesday;Wednesday;Thursday;Friday;Saturday}w | %B %2d, %Y",
  hoverText:
    "In this town, timing is everything. Miss it, and you’re yesterday’s news.",
  interval: 500
};

/* BEGIN LOCAL FEATURE IMPORTS */
(function () {
  "use strict";

  var requested = Object.create(null);
  var features = [
    [".slider-container", "MediaWiki:GallerySlider.js"],
    [".hof-container", "MediaWiki:HallOfFame.js"],
    [".d1930-live-rooms", "MediaWiki:LiveRooms.js"],
    [".d1930-welcome", "MediaWiki:WelcomeAnimation.js"],
    [".page-footer__categories", "MediaWiki:CategoryPanelMotion.js"],
    [".text-sequence", "MediaWiki:TextSequence.js"],
    ["#scramble", "MediaWiki:RandomLetterReveal.js"],
    [".counter, .d1930-live-rooms", "MediaWiki:StatisticsCounter.js"]
  ];

  function loadFeatures(titles) {
    var pending = titles.filter(function (title) {
      if (requested[title]) {
        return false;
      }
      requested[title] = true;
      return true;
    });
    if (!pending.length) {
      return;
    }

    importArticles({ type: "script", articles: pending }).catch(function (error) {
      pending.forEach(function (title) {
        delete requested[title];
      });
      console.warn("Could not load wiki feature scripts:", pending, error);
    });
  }

  function startWithEntranceTrigger(start) {
    start(function (element, threshold, enter) {
      const entrance = d1930MainBoxEntrance(element);
      if (entrance) {
        entrance.then(function () {
          if (element.isConnected) {
            d1930WaitForEntrance(element, threshold, enter);
          }
        });
      } else {
        d1930WaitForEntrance(element, threshold, enter);
      }
    });
  }

  mw.hook("d1930.page-reveals").add(startWithEntranceTrigger);
  mw.hook("d1930.gallery-slider").add(startWithEntranceTrigger);
  function startWithBoxEntrance(start) {
    start(d1930MainBoxEntrance);
  }

  mw.hook("d1930.welcome-animation").add(startWithBoxEntrance);
  mw.hook("d1930.live-rooms-entrance").add(startWithBoxEntrance);
  mw.hook("d1930.statistics-counter-entrance").add(startWithBoxEntrance);

  // WDS menus can be created after startup, including on pages without the header.
  loadFeatures([
    "MediaWiki:PageReveals.js",
    "MediaWiki:CommentPlaceholders.js",
    "MediaWiki:ClockFormatting.js",
    "MediaWiki:WikiNavigationMotion.js"
  ]);

  jQuery(function () {
    var pageName = mw.config.get("wgPageName");
    if (pageName === "Crime_Investigation_Department_(CID)") {
      loadFeatures(["MediaWiki:Magnifier.js"]);
    }
    if (String(pageName).replace(/[ _]/g, "").toLowerCase() === "ayush") {
      loadFeatures(["MediaWiki:Mercedes.js"]);
    }
  });

  function loadWidgets(root) {
    var $root = jQuery(root);
    $root.find(d1930MainBoxSelector).addBack(d1930MainBoxSelector).each(function () {
      d1930MainBoxEntrance(this);
    });
    var titles = features.filter(function (feature) {
      return $root.is(feature[0]) || $root.find(feature[0]).length > 0;
    }).map(function (feature) {
      return feature[1];
    });
    loadFeatures(titles);
  }

  mw.hook("wikipage.content").add(loadWidgets);
  jQuery(function () {
    loadWidgets(document);
  });
})();
/* END LOCAL FEATURE IMPORTS */

(() => {
  const retryParameter = "d1930-image-retry";
  const retryCounts = new WeakMap();

  function retryWikiImage(image) {
    if (!(image instanceof HTMLImageElement)) return;
    const attempts = retryCounts.get(image) || 0;
    if (attempts >= 3) return;

    const failedSource = image.currentSrc || image.getAttribute("src");
    if (!failedSource) return;

    let retryUrl;
    try {
      retryUrl = new URL(failedSource, document.baseURI);
    } catch (error) {
      return;
    }

    if (retryUrl.origin !== "https://static.wikia.nocookie.net" ||
        !/^\/downtown_1930s_mafia\/images\/[\da-f]\/[\da-f]{2}\/[^/]+\/revision\//i.test(retryUrl.pathname) ||
        (attempts === 0 && retryUrl.searchParams.has(retryParameter))) return;

    // Retry the thumbnail under another cache key, then without its cache version.
    if (attempts === 2) {
      // A few files still load when Fandom's resizer cannot serve their thumbnails.
      const originalPath = retryUrl.pathname.replace(/\/scale-to-(?:width|height)(?:-down)?\/\d+$/, "");
      if (originalPath === retryUrl.pathname) return;
      retryUrl.pathname = originalPath;
      retryUrl.searchParams.delete("cb");
      retryUrl.searchParams.delete(retryParameter);
    } else if (attempts === 1 && retryUrl.searchParams.has("cb")) {
      retryUrl.searchParams.delete("cb");
      retryUrl.searchParams.delete(retryParameter);
    } else {
      retryUrl.searchParams.set(retryParameter, String(attempts + 1));
    }
    retryCounts.set(image, attempts + 1);

    // Otherwise the browser can select the failed srcset candidate again.
    const picture = image.parentElement;
    if (picture && picture.localName === "picture") {
      for (const source of picture.querySelectorAll(":scope > source[srcset]")) {
        source.removeAttribute("srcset");
      }
    }
    image.removeAttribute("srcset");
    image.src = retryUrl.href;
  }

  document.addEventListener("error", (event) => retryWikiImage(event.target), true);

  // The shared script may load after an eager image has already failed.
  mw.hook("wikipage.content").add(($content) => {
    const content = $content[0];
    if (!content) return;

    for (const image of content.querySelectorAll("img")) {
      if (image.complete && image.naturalWidth === 0) retryWikiImage(image);
    }
  });
})();