mw.hook("d1930.page-reveals").fire(function (d1930WaitForEntrance) {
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