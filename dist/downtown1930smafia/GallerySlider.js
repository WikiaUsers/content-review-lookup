mw.hook("d1930.gallery-slider").fire(function (d1930WaitForEntrance) {
  jQuery(function ($) {
    // Custom Gallery Slider STARTS HERE

    (() => {
      const entranceThreshold = 0.9;
      const defaultAutoAdvanceDelay = 5000;
      const thumbnailFrameDelay = 340;
      const thumbnailStagger = 150;
      const thumbnailFrameDuration = 650;
      const playerSelector = "video, audio";

      // Responsive image sources
      function prepareGalleryImage(image, thumbnail) {
        const delayed = image.getAttribute("data-src");
        const existingSet = image.getAttribute("data-srcset");
        const source = delayed || image.getAttribute("src");
        const width = Number(image.getAttribute("width"));
        const original =
          source &&
          source.match(
            /^(https:\/\/static\.wikia\.nocookie\.net\/downtown_1930s_mafia\/images\/[^?#]+\/revision\/latest)(?:\/scale-to-width-down\/\d+)?(\?[^#]*)?$/i
          );

        image.loading = "eager";
        image.classList.remove("lazyload");
        image.removeAttribute("data-src");
        image.removeAttribute("data-srcset");

        if (!original || !width) {
          if (existingSet) image.srcset = existingSet;
          if (delayed) image.src = delayed;
          return;
        }

        const [, base, query = ""] = original;
        const scaled = (size) => `${base}/scale-to-width-down/${size}${query}`;
        if (thumbnail) {
          image.removeAttribute("srcset");
          image.src = width > 256 ? scaled(256) : source;
          return;
        }

        const sizes = [480, 800, 1200, 1600].filter((size) => size < width);
        if (sizes.length) {
          const candidates = sizes.map((size) => `${scaled(size)} ${size}w`);
          if (width <= 1600) candidates.push(`${source} ${width}w`);
          image.sizes = "(orientation: landscape) min(calc(100vw - 2rem), 1000px, 140svh), min(calc(100vw - 2rem), 1000px)";
          image.srcset = candidates.join(", ");
        } else if (existingSet) {
          image.srcset = existingSet;
        }
        image.src = width > 1200 ? scaled(1200) : source;
      }

      // Set up one gallery instance
      function initialiseGallery(container) {
        if (container.classList.contains("d1930-gallery")) return;

        const slider = container.querySelector(":scope > .slider");
        const strip = container.querySelector(":scope > .thumbnail-bar-wrapper");
        const leftArrow = container.querySelector(":scope > .leftArrow");
        const rightArrow = container.querySelector(":scope > .rightArrow");
        if (!slider || !strip || !leftArrow || !rightArrow) {
          container.classList.add("d1930-gallery-static");
          return;
        }

        const slides = Array.from(slider.querySelectorAll(":scope > .slide"));
        const thumbnails = Array.from(strip.querySelectorAll(":scope > .thumb-wrapper"));
        if (!slides.length || thumbnails.length !== slides.length) {
          container.classList.add("d1930-gallery-static");
          return;
        }

        const slideMedia = `img, ${playerSelector}`;
        const media = slides.map((slide) =>
          Array.from(slide.children).find(
            (child) => child.matches(`.d1930-gallery-player, ${slideMedia}`) || child.querySelector(slideMedia)
          )
        );
        if (media.includes(undefined) ||
            thumbnails.some((thumb) => !thumb.querySelector("img, .d1930-gallery-media-thumbnail"))) {
          container.classList.add("d1930-gallery-static");
          return;
        }
        container.classList.remove("d1930-gallery-static");

        const players = media.map((element) =>
          element.matches(playerSelector) ? element : element.querySelector(playerSelector)
        );
        const mediaKinds = media.map((element, index) =>
          element.dataset.mediaKind || (players[index] && players[index].localName)
        );
        const canAutoAdvance = slides.length > 1 && !mediaKinds.some(Boolean);
        const autoAdvanceDelay = Number(container.dataset.advanceMs) || defaultAutoAdvanceDelay;

        const card = document.createElement("div");
        card.className = "d1930-gallery-card";
        const stage = document.createElement("div");
        stage.className = "d1930-gallery-stage";
        slider.before(card);
        stage.append(slider, leftArrow, rightArrow);
        card.append(stage, strip);

        container.classList.add("d1930-gallery");
        container.setAttribute("role", "region");
        if (!container.hasAttribute("aria-label")) container.setAttribute("aria-label", "Gallery");
        strip.setAttribute("role", "group");
        strip.setAttribute("aria-label", "Gallery thumbnails");
        const lastFrameDelay = thumbnailFrameDelay + (thumbnails.length - 1) * thumbnailStagger;

        const mediaFrames = media.map((element, index) => {
          let frame = element;
          if (element.matches(slideMedia)) {
            frame = document.createElement("div");
            element.before(frame);
            frame.append(element);
          }
          frame.classList.add("d1930-gallery-media");
          if (!mediaKinds[index]) prepareGalleryImage(frame.querySelector("img"), false);
          return frame;
        });

        let currentIndex = 0;
        let swipeStart = null;
        let lastThumbScroll = -Infinity;
        let autoAdvanceTimer;
        let pointerOverCard = false;

        function addControl(element, label, activate) {
          if (!element.matches("button")) {
            element.setAttribute("role", "button");
            element.tabIndex = 0;
            element.addEventListener("keydown", (event) => {
              if (event.target !== element || (event.key !== "Enter" && event.key !== " ")) return;
              event.preventDefault();
              activate();
            });
          }
          element.setAttribute("aria-label", label);
          element.addEventListener("click", (event) => {
            event.preventDefault();
            activate();
          });
        }

        // Keep controls aligned with the active image and thumbnail.
        function centerArrows() {
          // The first row of the active slide contains its media.
          const height = mediaFrames[currentIndex].offsetHeight;
          if (height) stage.style.setProperty("--gallery-arrow-center", `${height / 2}px`);
        }

        function keepThumbnailVisible() {
          const active = thumbnails[currentIndex];
          const rightEdge = active.offsetLeft + active.offsetWidth;
          if (active.offsetLeft < strip.scrollLeft) {
            strip.scrollLeft = active.offsetLeft;
          } else if (rightEdge > strip.scrollLeft + strip.clientWidth) {
            strip.scrollLeft = rightEdge - strip.clientWidth;
          }
        }

        const layoutObserver = "ResizeObserver" in window ? new ResizeObserver((entries) => {
          if (!container.isConnected) {
            layoutObserver.disconnect();
            return;
          }
          centerArrows();
          if (entries.some((entry) => entry.target === strip)) keepThumbnailVisible();
        }) : null;

        function goToSlide(index) {
          const previousFrame = mediaFrames[currentIndex];
          const nextIndex = (index + slides.length) % slides.length;
          const previousPlayer = players[currentIndex];
          if (nextIndex !== currentIndex && previousPlayer && !previousPlayer.paused) previousPlayer.pause();
          currentIndex = nextIndex;
          slider.style.transform = `translateX(-${currentIndex * 100}%)`;

          slides.forEach((slide, position) => {
            slide.inert = position !== currentIndex;
          });
          thumbnails.forEach((thumb, position) => {
            const selected = position === currentIndex;
            const thumbnail = thumb.querySelector(".thumbnail");
            if (thumbnail) thumbnail.classList.toggle("active", selected);
            if (selected) thumb.setAttribute("aria-current", "true");
            else thumb.removeAttribute("aria-current");
          });

          if (layoutObserver) {
            const activeFrame = mediaFrames[currentIndex];
            if (previousFrame !== activeFrame) layoutObserver.unobserve(previousFrame);
            layoutObserver.observe(activeFrame);
          }
          centerArrows();
          keepThumbnailVisible();
        }

        // Give each thumbnail its reveal timing and accessible slide label.
        function prepareThumbnail(thumb, index) {
          const image = thumb.querySelector("img");
          thumb.style.setProperty("--thumb-frame-delay", `${thumbnailFrameDelay + index * thumbnailStagger}ms`);
          thumb.style.setProperty("--thumb-photo-delay", `${(thumbnails.length - 1 - index) * thumbnailStagger}ms`);
          const captionElement = slides[index].querySelector(".caption");
          const caption =
            slides[index].dataset.caption ||
            (captionElement && captionElement.textContent.trim());
          const kind = mediaKinds[index];
          const label = `Show ${kind ? `${kind} ` : ""}slide ${index + 1} of ${slides.length}`;
          addControl(thumb, caption ? `${label}: ${caption}` : label, () => goToSlide(index));
          if (!image) {
            thumb.dataset.state = "ready";
            return;
          }

          function updateThumbnailState() {
            thumb.dataset.state = image.naturalWidth > 0 ? "ready" : "error";
          }
          image.addEventListener("load", updateThumbnailState);
          image.addEventListener("error", updateThumbnailState);
          prepareGalleryImage(image, true);
          if (image.complete) updateThumbnailState();
        }

        function scheduleAutoAdvance() {
          clearTimeout(autoAdvanceTimer);
          if (!canAutoAdvance || pointerOverCard || !container.classList.contains("is-entered")) return;
          autoAdvanceTimer = setTimeout(() => {
            if (!container.isConnected) return;
            if (!swipeStart && performance.now() - lastThumbScroll >= 750 &&
                !slides[currentIndex].contains(document.activeElement)) {
              goToSlide(currentIndex + 1);
            }
            scheduleAutoAdvance();
          }, autoAdvanceDelay);
        }

        function enter(animate) {
          if (container.classList.contains("is-entered")) return;
          container.classList.remove("is-awaiting");
          container.classList.add("is-entered");
          if (animate) {
            container.classList.add("is-entering");
            [leftArrow, rightArrow].forEach((arrow, index) => {
              arrow.animate(
                [
                  {
                    visibility: "hidden",
                    opacity: 0,
                    transform: "perspective(1100px) translate3d(0, calc(-50% - 18px), 38px) rotateX(9deg)"
                  },
                  { visibility: "visible", opacity: 1, transform: "translateY(-50%)" }
                ],
                {
                  duration: thumbnailFrameDuration,
                  delay: thumbnailFrameDelay + index * 300,
                  easing: "cubic-bezier(.19, .72, .25, 1)",
                  fill: "backwards"
                }
              );
            });
            // Reveal after the frame pass, even if an individual image is still loading.
            setTimeout(() => {
              if (container.isConnected) container.classList.add("has-thumbnail-photos");
            }, lastFrameDelay + thumbnailFrameDuration);
          }

          if (window.matchMedia("(hover: hover)").matches && card.matches(":hover")) {
            pointerOverCard = true;
          }
          scheduleAutoAdvance();
        }

        card.addEventListener("pointerenter", (event) => {
          if (event.pointerType !== "mouse") return;
          pointerOverCard = true;
          clearTimeout(autoAdvanceTimer);
        });
        card.addEventListener("pointerleave", (event) => {
          if (event.pointerType !== "mouse") return;
          pointerOverCard = false;
          scheduleAutoAdvance();
        });

        // Swipe navigation for touch screens
        stage.addEventListener("pointerdown", (event) => {
          if (
            !event.isPrimary ||
            event.pointerType !== "touch" ||
            event.target.closest(`a, button, [role='button'], ${playerSelector}`)
          ) return;

          swipeStart = { id: event.pointerId, x: event.clientX, y: event.clientY };
          stage.setPointerCapture(event.pointerId);
        });

        stage.addEventListener("pointerup", (event) => {
          if (!swipeStart || swipeStart.id !== event.pointerId) return;

          const horizontal = event.clientX - swipeStart.x;
          const vertical = event.clientY - swipeStart.y;
          swipeStart = null;

          if (Math.abs(horizontal) >= 40 && Math.abs(horizontal) > Math.abs(vertical) * 1.25) {
            goToSlide(currentIndex + (horizontal < 0 ? 1 : -1));
          }
        });

        function cancelSwipe(event) {
          if (swipeStart && swipeStart.id === event.pointerId) swipeStart = null;
        }

        stage.addEventListener("pointercancel", cancelSwipe);
        stage.addEventListener("lostpointercapture", cancelSwipe);
        strip.addEventListener("scroll", () => { lastThumbScroll = performance.now(); }, { passive: true });

        thumbnails.forEach(prepareThumbnail);
        addControl(leftArrow, "Previous slide", () => goToSlide(currentIndex - 1));
        addControl(rightArrow, "Next slide", () => goToSlide(currentIndex + 1));
        if (layoutObserver) layoutObserver.observe(strip);
        goToSlide(0);

        container.classList.add("is-awaiting");
        d1930WaitForEntrance(container, entranceThreshold, enter);
      }

      // Initialize existing galleries and any added later.
      document.querySelectorAll(".slider-container").forEach(initialiseGallery);
      mw.hook("wikipage.content").add(($content) => {
        $content
          .find(".slider-container")
          .addBack(".slider-container")
          .each((_, gallery) => initialiseGallery(gallery));
      });
    })();

    // Custom Gallery Slider ENDS HERE
  });
});