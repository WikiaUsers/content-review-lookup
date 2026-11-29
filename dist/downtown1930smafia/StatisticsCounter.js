mw.hook("d1930.statistics-counter-entrance").fire(function (d1930MainBoxEntrance) {
  // Statistics Counter STARTS HERE
  const states = new WeakMap();

  function showCount(element, count) {
    const text = count.toLocaleString("en-US");
    if (element.textContent !== text) {
      element.textContent = text;
    }
  }

  function animateCounter(element, state) {
    const startTime = performance.now();

    function updateCounter(currentTime) {
      const progress = Math.max(0, Math.min((currentTime - startTime) / 4000, 1));
      const easedProgress = 1 - Math.pow(1 - progress, 3);
      showCount(element, Math.floor(easedProgress * state.target));

      if (progress < 1) {
        requestAnimationFrame(updateCounter);
      } else {
        state.finished = true;
      }
    }

    requestAnimationFrame(updateCounter);
  }

  const observer = typeof IntersectionObserver === "function"
    ? new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          const state = states.get(entry.target);
          if (!state.started && entry.isIntersecting && entry.intersectionRatio >= 0.5) {
            state.started = true;
            observer.unobserve(entry.target);
            animateCounter(entry.target, state);
          }
        });
      }, { threshold: 0.5 })
    : null;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  function setCounter(element, target) {
    let state = states.get(element);
    if (!state) {
      state = { target: target, started: false, finished: !observer || reducedMotion.matches };
      states.set(element, state);
      if (!state.finished) {
        showCount(element, 0);
        const entrance = d1930MainBoxEntrance(element);
        if (entrance) {
          entrance.then(function () {
            if (element.isConnected) {
              observer.observe(element);
            }
          });
        } else {
          observer.observe(element);
        }
      }
    }
    state.target = target;
    if (state.finished) {
      showCount(element, target);
    }
  }

  jQuery(function () {
    document.querySelectorAll(".counter[data-target]").forEach(function (element) {
      const target = parseInt(element.getAttribute("data-target").replace(/,/g, ""), 10);
      if (Number.isFinite(target)) {
        setCounter(element, target);
      }
    });
    // Live widgets can register a count when their first value arrives.
    mw.hook("d1930.statistics-counter").fire(setCounter);
  });
  // Statistics Counter ENDS HERE
});