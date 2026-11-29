mw.hook("d1930.page-reveals").fire(function (d1930WaitForEntrance) {
  /* Use the shared entrance for the desktop page actions. */
  jQuery(function () {
    var actions = document.querySelector("#p-views");
    if (!actions || !actions.querySelector(".page-header__action-button") ||
        actions.classList.contains("d1930-header-actions-managed")) {
      return;
    }

    actions.classList.add("d1930-header-actions-managed");
    if (actions.contains(document.activeElement)) {
      return;
    }

    actions.classList.add("d1930-header-actions-waiting");
    d1930WaitForEntrance(actions, 0.5, function (animate) {
      if (animate) {
        actions.classList.add("d1930-header-actions-entering");
      }
      actions.classList.remove("d1930-header-actions-waiting");
    });
  });

  /* Reveal the top-level article comment composer after Fandom mounts it. */
  (function () {
    var motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mw.config.get("wgAction") !== "view" || !mw.config.get("wgUserName") || motion.matches) {
      return;
    }

    var html = document.documentElement;
    var pendingClass = "d1930-comment-composer-pending";
    var enteringClass = "d1930-comment-composer-entering";
    html.classList.add(pendingClass);

    jQuery(function () {
      var comments = document.getElementById("articleComments");
      if (!comments) {
        html.classList.remove(pendingClass);
        return;
      }

      var observer = new MutationObserver(findComposer);

      function findComposer() {
        var composer = comments.querySelector(
          '[class*="InlineEntityFormWrapper_inline-entity-form-wrapper__"]' +
          ':not([class*="Comment_wrapper__"] *)'
        );
        if (!composer) {
          return;
        }
        observer.disconnect();
        if (composer.contains(document.activeElement)) {
          html.classList.remove(pendingClass);
          return;
        }

        d1930WaitForEntrance(composer, 0.5, function (animate) {
          if (animate) {
            function stopEntrance() {
              composer.classList.remove(enteringClass);
              composer.removeEventListener("focusin", stopEntrance);
              composer.removeEventListener("animationend", onAnimationStop);
              composer.removeEventListener("animationcancel", onAnimationStop);
            }

            function onAnimationStop(event) {
              if (event.target === composer &&
                  (event.animationName === "d1930-comment-border-sweep" ||
                   event.type === "animationcancel")) {
                stopEntrance();
              }
            }

            composer.addEventListener("focusin", stopEntrance);
            composer.addEventListener("animationend", onAnimationStop);
            composer.addEventListener("animationcancel", onAnimationStop);
            composer.classList.add(enteringClass);
          }
          html.classList.remove(pendingClass);
        });
      }

      observer.observe(comments, { childList: true, subtree: true });
      findComposer();
    });
  })();

  /* Reveal each top-level article comment card once as it comes into view. */
  (function () {
    var motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mw.config.get("wgAction") !== "view" || !mw.config.get("wgUserName") ||
        motion.matches || !("IntersectionObserver" in window)) {
      return;
    }

    var html = document.documentElement;
    var managedClass = "d1930-comment-cards-managed";
    var readyClass = "d1930-comment-card-ready";
    var enteringClass = "d1930-comment-card-entering";
    var cardSelector = '[class*="Comment_wrapper__"]:not([class*="Comment_wrapper__"] *)';
    html.classList.add(managedClass);

    jQuery(function () {
      var comments = document.getElementById("articleComments");
      if (!comments || motion.matches) {
        html.classList.remove(managedClass);
        return;
      }

      var pending = new Set();
      var revealThreshold = 0.2;
      var viewportObserver = new IntersectionObserver(function (entries) {
        if (document.hidden) {
          return;
        }

        entries.forEach(function (entry) {
          var bounds = entry.boundingClientRect;
          if (!entry.isIntersecting || !bounds.width || !bounds.height) {
            return;
          }

          var viewport = entry.rootBounds;
          var tooTall = viewport && bounds.height * revealThreshold > viewport.height;
          if (entry.intersectionRatio >= revealThreshold || tooTall) {
            reveal(entry.target, !motion.matches);
          }
        });
      }, { threshold: [0, revealThreshold] });

      function reveal(card, animate) {
        if (!pending.delete(card)) {
          return;
        }
        viewportObserver.unobserve(card);
        if (animate && !card.contains(document.activeElement)) {
          card.classList.add(enteringClass);
        }
        card.classList.add(readyClass);
      }

      function registerCards() {
        pending.forEach(function (card) {
          if (!comments.contains(card)) {
            viewportObserver.unobserve(card);
            pending.delete(card);
          }
        });

        comments.querySelectorAll(cardSelector).forEach(function (card) {
          if (pending.has(card) || card.classList.contains(readyClass)) {
            return;
          }
          pending.add(card);
          if (card.contains(document.activeElement)) {
            reveal(card, false);
          } else {
            viewportObserver.observe(card);
          }
        });
      }

      function refreshVisibleCards() {
        if (!document.hidden) {
          pending.forEach(function (card) {
            viewportObserver.unobserve(card);
            viewportObserver.observe(card);
          });
        }
      }

      function finishAnimation(event) {
        if (event.animationName === "d1930-header-action-settle") {
          event.target.classList.remove(enteringClass);
        }
      }

      comments.addEventListener("animationend", finishAnimation);
      comments.addEventListener("animationcancel", finishAnimation);
      comments.addEventListener("focusin", function (event) {
        var card = event.target.closest(cardSelector);
        if (card) {
          reveal(card, false);
          card.classList.remove(enteringClass);
        }
      });

      var mutationObserver = new MutationObserver(registerCards);
      mutationObserver.observe(comments, { childList: true, subtree: true });
      document.addEventListener("visibilitychange", refreshVisibleCards);
      motion.addEventListener("change", function stopMotion(event) {
        if (event.matches) {
          html.classList.remove(managedClass);
          document.removeEventListener("visibilitychange", refreshVisibleCards);
          mutationObserver.disconnect();
          viewportObserver.disconnect();
          pending.clear();
          motion.removeEventListener("change", stopMotion);
        }
      });
      registerCards();
    });
  })();

  /* Smooth native article editor resizing and older-reply expansions. */
  (function () {
    if (mw.config.get("wgAction") !== "view" || !mw.config.get("wgUserName") ||
        !Element.prototype.animate || !("ResizeObserver" in window)) {
      return;
    }

    var motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    var composerSelector = '[class*="InlineEntityFormWrapper_inline-entity-form-wrapper__"]';
    var threadSelector = '[class*="Comment_wrapper__"]';
    var editorSelector = '[contenteditable="true"], [contenteditable="plaintext-only"], textarea';
    var replyMarker = 'time, [class*="ActionDropdown_action-dropdown__"]';
    var pending = new Set();
    var running = new Set();

    function animateHeight(element, height, startHeight, replyFraction) {
      var layout = { boxSizing: "border-box", overflow: "clip", minHeight: "0px" };
      var from = Object.assign({ height: startHeight + "px" }, layout);
      var to = Object.assign({ height: height + "px" }, layout);

      if (replyFraction !== undefined) {
        var style = getComputedStyle(element);
        ["paddingBlockStart", "paddingBlockEnd", "marginBlockStart", "marginBlockEnd"].forEach(function (prop) {
          to[prop] = style[prop];
          from[prop] = (parseFloat(style[prop]) || 0) * replyFraction + "px";
        });
        from.opacity = 0;
        to.opacity = 1;
      }

      var animation = element.animate([from, to], {
        id: "d1930-comment-expand",
        duration: 300,
        easing: "cubic-bezier(.2, .72, .3, 1)",
        fill: "backwards"
      });
      running.add(animation);
      function finished() { running.delete(animation); }
      animation.finished.then(finished, finished);
    }

    function watchChange(key, scope, resizeTarget, measure) {
      if (pending.has(key) || motion.matches || document.hidden) {
        return;
      }
      pending.add(key);
      var observer = new MutationObserver(check);
      var resize = resizeTarget ? new ResizeObserver(function () { check([]); }) : null;
      var timeout = setTimeout(stop, 10000);

      function stop() {
        observer.disconnect();
        if (resize) {
          resize.disconnect();
        }
        clearTimeout(timeout);
        pending.delete(key);
      }

      function check(records) {
        if (!scope.isConnected || motion.matches || document.hidden) {
          stop();
          return;
        }

        var expand = measure(records);
        if (expand) {
          stop();
          expand();
        }
      }

      observer.observe(scope, { childList: true, subtree: true,
        attributes: Boolean(resizeTarget), attributeFilter: resizeTarget ? ["contenteditable", "class"] : undefined });
      if (resize) {
        resize.observe(resizeTarget);
      }
    }

    function watchEditor(comments, event, closing) {
      var composer = event.target.closest(composerSelector);
      if (!composer || !comments.contains(composer) ||
          Boolean(composer.querySelector(editorSelector)) !== closing) {
        return;
      }

      var thread = composer.closest(threadSelector);
      var scope = thread || comments;
      var height = composer.offsetHeight;
      if (!height || pending.has(composer)) {
        return;
      }
      var before = new Set(scope.querySelectorAll(composerSelector));

      watchChange(composer, scope, composer, function () {
        var current = scope.contains(composer) ? composer :
          Array.from(scope.querySelectorAll(composerSelector)).find(function (candidate) {
            return !before.has(candidate) && candidate.closest(threadSelector) === thread;
          });
        if (!current || Boolean(current.querySelector(editorSelector)) === closing) {
          return;
        }

        // If Cancel or reopen interrupts a resize, continue from the visible height.
        var previous = current.getAnimations().find(function (animation) {
          return animation.id === "d1930-comment-expand";
        });
        var startHeight = previous ? current.offsetHeight : height;
        if (previous) {
          previous.cancel();
        }

        var nextHeight = current.offsetHeight;
        var distance = closing ? startHeight - nextHeight : nextHeight - startHeight;
        if (distance > 2) {
          return function () { animateHeight(current, nextHeight, startHeight); };
        }
      });
    }

    function watchReplies(thread) {
      if (pending.has(thread)) {
        return;
      }

      var original = new Set(thread.querySelectorAll("*"));
      original.add(thread);
      var height = thread.offsetHeight;

      watchChange(thread, thread, null, function (records) {
        var replies = new Set();
        records.forEach(function (record) {
          record.addedNodes.forEach(function (node) {
            if (node.nodeType !== 1 || original.has(node) || !thread.contains(node)) {
              return;
            }

            // Use the whole inserted reply, rather than its individual author or text nodes.
            while (node.parentElement && !original.has(node.parentElement)) {
              node = node.parentElement;
            }
            if (!node.offsetHeight || node.matches(composerSelector) || node.querySelector(composerSelector)) {
              return;
            }

            var markers = Array.from(node.querySelectorAll(replyMarker));
            if (markers.length && markers.every(function (marker) { return !original.has(marker); })) {
              replies.add(node);
            }
          });
        });

        if (!replies.size) {
          return;
        }

        var sizes = Array.from(replies, function (reply) {
          var style = getComputedStyle(reply);
          return {
            node: reply,
            height: reply.offsetHeight,
            space: reply.offsetHeight + (parseFloat(style.marginBlockStart) || 0) +
              (parseFloat(style.marginBlockEnd) || 0)
          };
        });
        var total = sizes.reduce(function (sum, reply) { return sum + reply.space; }, 0);
        var added = Math.max(0, thread.offsetHeight - height);
        // Reuse any space freed by the button or loader before growing the remaining height.
        var fraction = total > 0 ? Math.max(0, Math.min(1, 1 - added / total)) : 0;
        return function () {
          sizes.forEach(function (reply) {
            animateHeight(reply.node, reply.height, reply.height * fraction, fraction);
          });
        };
      });
    }

    jQuery(function () {
      var comments = document.getElementById("articleComments");
      if (!comments) {
        return;
      }

      function prepareEditor(event) {
        if (!motion.matches && !document.hidden && event.target instanceof Element) {
          watchEditor(comments, event, false);
        }
      }

      comments.addEventListener("pointerdown", prepareEditor, true);
      comments.addEventListener("focusin", prepareEditor, true);
      comments.addEventListener("click", function (event) {
        if (motion.matches || document.hidden || !(event.target instanceof Element)) {
          return;
        }

        var button = event.target.closest('button, [role="button"], a');
        var thread = button && button.closest(threadSelector);
        function matchesLabel(expected) {
          return button && [button.textContent, button.getAttribute("aria-label")].some(function (label) {
            return (label || "").trim().replace(/\s+/g, " ").toLowerCase() === expected;
          });
        }
        if (thread && matchesLabel("view more replies")) {
          watchReplies(thread);
        } else if (matchesLabel("cancel")) {
          watchEditor(comments, event, true);
        } else {
          prepareEditor(event);
        }
      }, true);

      motion.addEventListener("change", function (event) {
        if (event.matches) {
          running.forEach(function (animation) { animation.cancel(); });
        }
      });
    });
  })();

  /* BEGIN  INFOBOX TEXT REVEAL */
  (function () {
    "use strict";
    if (mw.config.get("wgAction") !== "view" || !Element.prototype.animate) {
      return;
    }
    var motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    var pending = new Map();
    function prepare(box) {
      if (box.dataset.d1930TextPrepared || motion.matches) {
        return;
      }
      box.dataset.d1930TextPrepared = "1";
      var walker = document.createTreeWalker(box, NodeFilter.SHOW_TEXT);
      var nodes = [],
        parts = [],
        letters = [],
        animations = [],
        restored = false;
      while (walker.nextNode()) {
        var node = walker.currentNode;
        if (
          node.nodeValue.trim() &&
          !node.parentElement.closest('script, style, svg, [aria-hidden="true"]')
        ) {
          nodes.push(node);
        }
      }
      function restore() {
        if (restored) {
          return;
        }
        restored = true;
        parts.forEach(function (part) {
          if (part.wrapper.parentNode) {
            part.wrapper.replaceWith(part.node);
          }
        });
        pending.delete(box);
      }
      function play() {
        if (restored) {
          return;
        }
        if (motion.matches) {
          restore();
          return;
        }
        try {
          var step = Math.min(12, 1200 / Math.max(1, letters.length - 1));
          animations = letters.map(function (letter, index) {
            return letter.animate(
              [
                { opacity: 0, transform: "translateY(5px)" },
                { opacity: 1, transform: "translateY(0)" }
              ],
              {
                duration: 180,
                delay: index * step,
                easing: "cubic-bezier(0.33, 1, 0.68, 1)",
                fill: "both"
              }
            );
          });
          Promise.all(
            animations.map(function (animation) {
              return animation.finished.catch(function () {});
            })
          ).then(restore);
        } catch (error) {
          restore();
        }
      }
      try {
        nodes.forEach(function (node) {
          var chars =
            typeof Intl.Segmenter === "function"
              ? Array.from(
                  new Intl.Segmenter(undefined, {
                    granularity: "grapheme"
                  }).segment(node.nodeValue),
                  function (part) {
                    return part.segment;
                  }
                )
              : Array.from(node.nodeValue);
          var wrapper = document.createElement("span");
          chars.forEach(function (char) {
            if (/^\s+$/.test(char)) {
              wrapper.appendChild(document.createTextNode(char));
              return;
            }
            var span = document.createElement("span");
            span.textContent = char;
            span.style.display = "inline-block";
            span.style.opacity = "0";
            letters.push(span);
            wrapper.appendChild(span);
          });
          node.parentNode.replaceChild(wrapper, node);
          parts.push({ wrapper: wrapper, node: node });
        });
        box.classList.add("d1930-infobox-text-ready");
        pending.set(box, function () {
          animations.forEach(function (animation) {
            animation.cancel();
          });
          restore();
        });
        d1930WaitForEntrance(box, 0.5, function (animate) {
          if (animate) {
            play();
          } else {
            restore();
          }
        });
      } catch (error) {
        box.classList.add("d1930-infobox-text-ready");
        restore();
      }
    }
    if (motion.addEventListener) {
      motion.addEventListener("change", function (event) {
        if (event.matches) {
          pending.forEach(function (cancel) {
            cancel();
          });
        }
      });
    }
    mw.hook("wikipage.content").add(function ($content) {
      $content
        .find(".mw-parser-output aside.portable-infobox")
        .add($content.filter(".mw-parser-output").find("aside.portable-infobox"))
        .each(function () {
          prepare(this);
        });
    });
  })();
  /* END  INFOBOX TEXT REVEAL */

  /* BEGIN  PAGE TITLE AND SECTION REVEALS */
  (function () {
    "use strict";
    if (mw.config.get("wgAction") !== "view" || !Element.prototype.animate) {
      document.documentElement.classList.add("d1930-page-reveal-ready");
      return;
    }

    var motion = window.matchMedia("(prefers-reduced-motion: reduce)");

    function reveal(target, heading) {
      if (!target || target.dataset.d1930Revealed || motion.matches) {
        return;
      }
      var label = target.textContent;
      if (!label.trim()) {
        return;
      }
      target.dataset.d1930Revealed = "1";
      var isBoxHeading = target.classList.contains("d1930-main-box-heading");

      var oldLabel = heading.getAttribute("aria-label");
      var walker = document.createTreeWalker(target, NodeFilter.SHOW_TEXT);
      var nodes = [];
      while (walker.nextNode()) {
        nodes.push(walker.currentNode);
      }
      var replacements = [];
      var spans = [];
      var animations = [];
      var restored = false;
      var onMotionChange;

      function restore() {
        if (restored) {
          return;
        }
        restored = true;
        if (isBoxHeading) {
          target.classList.remove("d1930-box-heading-revealing");
        }
        replacements.forEach(function (part) {
          if (part.wrapper.parentNode) {
            part.wrapper.replaceWith(part.node);
          }
        });
        if (oldLabel === null) {
          heading.removeAttribute("aria-label");
        } else {
          heading.setAttribute("aria-label", oldLabel);
        }
        if (onMotionChange && motion.removeEventListener) {
          motion.removeEventListener("change", onMotionChange);
        }
      }

      try {
        if (isBoxHeading) {
          target.classList.add("d1930-box-heading-revealing");
        }
        nodes.forEach(function (node) {
          if (!node.nodeValue || !node.nodeValue.trim()) {
            return;
          }
          var chars =
            typeof Intl.Segmenter === "function"
              ? Array.from(
                  new Intl.Segmenter(undefined, {
                    granularity: "grapheme"
                  }).segment(node.nodeValue),
                  function (part) {
                    return part.segment;
                  }
                )
              : Array.from(node.nodeValue);
          var wrapper = document.createElement("span");
          wrapper.setAttribute("aria-hidden", "true");
          chars.forEach(function (char) {
            if (/^\s+$/.test(char)) {
              wrapper.appendChild(document.createTextNode(char));
            } else {
              var span = document.createElement("span");
              span.textContent = char;
              span.style.display = "inline-block";
              spans.push(span);
              wrapper.appendChild(span);
            }
          });
          node.parentNode.replaceChild(wrapper, node);
          replacements.push({ wrapper: wrapper, node: node });
        });
        heading.setAttribute("aria-label", oldLabel === null ? label : oldLabel);
        animations = spans.map(function (span, index) {
          return span.animate(
            [
              { opacity: 0, transform: "translateY(5px)" },
              { opacity: 1, transform: "translateY(0)" }
            ],
            {
              duration: 360,
              delay: 120 + index * 65,
              easing: "cubic-bezier(0.33, 1, 0.68, 1)",
              fill: "both"
            }
          );
        });
        onMotionChange = function (event) {
          if (event.matches) {
            animations.forEach(function (animation) {
              animation.cancel();
            });
            restore();
          }
        };
        if (motion.addEventListener) {
          motion.addEventListener("change", onMotionChange);
        }
        Promise.all(
          animations.map(function (animation) {
            return animation.finished.catch(function () {});
          })
        ).then(restore);
      } catch (error) {
        animations.forEach(function (animation) {
          animation.cancel();
        });
        restore();
      }
    }

    function queueReveal(heading, target) {
      if (!target || heading.dataset.d1930Observed || motion.matches) {
        return;
      }
      heading.dataset.d1930Observed = "1";
      target.classList.add("d1930-page-reveal-waiting");
      d1930WaitForEntrance(heading, 0.5, function (animate) {
        target.classList.remove("d1930-page-reveal-waiting");
        if (animate) {
          reveal(target, heading);
        }
      });
    }

    function prepareHeadings($content) {
      $content
        .find(".mw-parser-output h2")
        .add($content.filter(".mw-parser-output").find("h2"))
        .each(function () {
          queueReveal(this, this.querySelector(".mw-headline"));
        });

      if (mw.config.get("wgPageName") === "Downtown_1930s_Mafia_Wiki") {
        $content
          .find(".d1930-main-box-heading")
          .addBack(".d1930-main-box-heading")
          .each(function () {
            queueReveal(this.closest("h1") || this, this);
          });
      }
    }

    // The live widget creates its heading after the wiki content hook may have run.
    mw.hook("d1930.live-rooms-ready").add(function () {
      document.querySelectorAll(".d1930-live-rooms .lr-title").forEach(function (heading) {
        queueReveal(heading, heading);
      });
    });

    var ready = false;
    mw.hook("wikipage.content").add(function ($content) {
      if (ready) {
        prepareHeadings($content);
      }
    });
    $(function () {
      try {
        var title = document.querySelector("h1.page-header__title");
        if (title) {
          queueReveal(title, title.querySelector(".mw-page-title-main") || title);
        }
        prepareHeadings($(".mw-parser-output"));
        ready = true;
      } finally {
        document.documentElement.classList.add("d1930-page-reveal-ready");
      }
    });
  })();
  /* END  PAGE TITLE AND SECTION REVEALS */
});