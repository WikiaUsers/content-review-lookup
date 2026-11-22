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

  return function (element, threshold, finishEntrance) {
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
      clearTimeout(loadTimeout);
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

    var loadTimeout = setTimeout(showWithoutAnimation, 12000);
    element.addEventListener("focusin", showWithoutAnimation);
    document.addEventListener("visibilitychange", tryStart);
    if (motion.addEventListener) {
      motion.addEventListener("change", motionChanged);
    }
    observer.observe(element);

    var fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
    fontsReady.then(function () {
      clearTimeout(loadTimeout);
      ready = true;
      tryStart();
    }, showWithoutAnimation);
  };
})();
/* END SHARED ENTRANCE TRIGGER */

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
    start(d1930WaitForEntrance);
  }

  mw.hook("d1930.page-reveals").add(startWithEntranceTrigger);
  mw.hook("d1930.gallery-slider").add(startWithEntranceTrigger);

  // WDS menus can be created after startup, including on pages without the header.
  loadFeatures([
    "MediaWiki:PageReveals.js",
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