/* Animate the native Categories panel without taking over its toggle. */
(function () {
  "use strict";

  if (mw.config.get("wgAction") !== "view" || !Element.prototype.animate) {
    return;
  }

  const panelSelector = ".page-footer__categories.wds-collapsible-panel";
  const panels = new WeakSet();
  const running = new Set();
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const emptyFrame = { height: "0px", opacity: 0 };
  const layout = { boxSizing: "border-box", overflow: "clip", minHeight: "0px" };

  function prepare(panel) {
    if (panels.has(panel)) {
      return;
    }
    const content = panel.querySelector(":scope > #collapsible-content-categories");
    if (!content) {
      return;
    }
    panels.add(panel);

    let collapsed = panel.classList.contains("wds-is-collapsed");
    let animation;
    let originalDisplay;
    let originalInert;

    function measure() {
      const style = getComputedStyle(content);
      return { height: style.height, opacity: Number(style.opacity) };
    }

    function stop() {
      const previous = animation;
      if (!previous) {
        return;
      }
      animation = null;
      running.delete(stop);
      previous.cancel();
      content.style.setProperty("display", originalDisplay.value, originalDisplay.priority);
      content.inert = originalInert;
    }

    function update() {
      const nextCollapsed = panel.classList.contains("wds-is-collapsed");
      if (collapsed === nextCollapsed) {
        return;
      }
      collapsed = nextCollapsed;
      if (!panel.isConnected || motion.matches || document.hidden) {
        stop();
        return;
      }

      let from;
      if (animation) {
        // A rapid reversal starts at the height already on screen.
        from = measure();
        animation.cancel();
      } else {
        originalDisplay = {
          value: content.style.getPropertyValue("display"),
          priority: content.style.getPropertyPriority("display")
        };
        originalInert = content.inert;
        // Fandom hides the panel immediately on collapse. Keep it in layout until the animation ends.
        content.style.setProperty("display", "block", "important");
        from = collapsed ? measure() : emptyFrame;
      }

      const to = collapsed ? emptyFrame : measure();
      content.inert = collapsed || originalInert;
      const effect = content.animate([
        Object.assign({}, layout, from),
        Object.assign({}, layout, to)
      ], {
        id: "d1930-categories-resize",
        duration: 300,
        easing: "cubic-bezier(.2, .72, .3, 1)",
        fill: "both"
      });
      animation = effect;
      running.add(stop);
      function finish() {
        if (animation === effect) {
          stop();
        }
      }
      effect.finished.then(finish, finish);
    }

    const observer = new MutationObserver(update);
    observer.observe(panel, { attributes: true, attributeFilter: ["class"] });
  }

  function preparePanels() {
    document.querySelectorAll(panelSelector).forEach(prepare);
  }

  function stopAnimations() {
    running.forEach(function (stop) {
      stop();
    });
  }

  motion.addEventListener("change", function (event) {
    if (event.matches) {
      stopAnimations();
    }
  });
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
      stopAnimations();
    }
  });
  mw.hook("wikipage.content").add(preparePanels);
  jQuery(preparePanels);
})();