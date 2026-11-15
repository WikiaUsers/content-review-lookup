mw.hook("d1930.gallery-slider").fire(function (d1930WaitForEntrance) {
  jQuery(function ($) {
    // Custom Gallery Slider STARTS HERE

    (() => {
      const entranceThreshold = 0.9;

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
        if (!slider || !strip || !leftArrow || !rightArrow) return;

        const slides = Array.from(slider.querySelectorAll(":scope > .slide"));
        const thumbnails = Array.from(strip.querySelectorAll(":scope > .thumb-wrapper"));
        if (!slides.length || thumbnails.length !== slides.length) return;

        const media = slides.map((slide) =>
          Array.from(slide.children).find(
            (child) => child.matches("img") || child.querySelector("img")
          )
        );
        if (media.includes(undefined) || thumbnails.some((thumb) => !thumb.querySelector("img"))) return;

        // Keep the gallery on screen if the fallback was already shown.
        const bounds = container.getBoundingClientRect();
        const viewport = document.documentElement;
        const fallbackVisible =
          bounds.width > 0 &&
          bounds.height > 0 &&
          bounds.bottom > 0 &&
          bounds.top < viewport.clientHeight &&
          bounds.right > 0 &&
          bounds.left < viewport.clientWidth &&
          window.getComputedStyle(container).visibility === "visible";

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

        const imageFrames = media.map((element) => {
          if (element.matches("img")) {
            const frame = document.createElement("div");
            frame.className = "d1930-gallery-media";
            element.before(frame);
            frame.append(element);
            prepareGalleryImage(element, false);
            return frame;
          }
          element.classList.add("d1930-gallery-media");
          prepareGalleryImage(element.querySelector("img"), false);
          return element;
        });

        let currentIndex = 0;
        let swipeStart = null;
        let lastThumbScroll = -Infinity;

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
          // The first row of the active slide contains only the image.
          const height = imageFrames[currentIndex].offsetHeight;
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
          const previousFrame = imageFrames[currentIndex];
          currentIndex = (index + slides.length) % slides.length;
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
            const activeFrame = imageFrames[currentIndex];
            if (previousFrame !== activeFrame) layoutObserver.unobserve(previousFrame);
            layoutObserver.observe(activeFrame);
          }
          centerArrows();
          keepThumbnailVisible();
        }

        // Prepare thumbnail images and both reveal passes.
        function prepareThumbnail(thumb, index) {
          const image = thumb.querySelector("img");
          thumb.style.setProperty("--thumb-frame-delay", `${340 + index * 150}ms`);
          thumb.style.setProperty("--thumb-photo-delay", `${(thumbnails.length - 1 - index) * 150}ms`);
          thumb.dataset.state = "loading";
          const captionElement = slides[index].querySelector(".caption");
          const caption =
            slides[index].dataset.caption ||
            (captionElement && captionElement.textContent.trim());
          const label = `Show slide ${index + 1} of ${slides.length}`;
          addControl(thumb, caption ? `${label}: ${caption}` : label, () => goToSlide(index));
          prepareGalleryImage(image, true);

          let imageReady;
          if (typeof image.decode === "function") {
            imageReady = image.decode();
          } else if (image.complete) {
            imageReady = Promise.resolve();
          } else {
            imageReady = new Promise((resolve) => {
              image.addEventListener("load", resolve, { once: true });
              image.addEventListener("error", resolve, { once: true });
            });
          }

          return imageReady.then(() => {
            thumb.dataset.state = image.naturalWidth > 0 ? "ready" : "error";
          }, () => {
            thumb.dataset.state = "error";
          });
        }

        function enter(animate) {
          if (container.classList.contains("is-entered")) return;
          container.classList.remove("is-awaiting");
          container.classList.add("is-entered");
          if (animate) {
            container.classList.add("is-entering");
            const frameAnimations = thumbnails.flatMap((thumb) =>
              typeof thumb.getAnimations === "function" ? thumb.getAnimations() : []);
            // Start the reverse pass after all frames have landed and the photos are ready.
            Promise.allSettled([...frameAnimations.map((animation) => animation.finished), ...thumbnailLoads])
              .then(() => container.classList.add("has-thumbnail-photos"));
          }

          const interval = setInterval(() => {
            if (!container.isConnected) {
              clearInterval(interval);
              return;
            }
            if (swipeStart || performance.now() - lastThumbScroll < 750) return;
            if (!slides[currentIndex].contains(document.activeElement)) goToSlide(currentIndex + 1);
          }, 5000);
        }

        // Swipe navigation for touch screens
        stage.addEventListener("pointerdown", (event) => {
          if (
            !event.isPrimary ||
            event.pointerType !== "touch" ||
            event.target.closest("a, button, [role='button']")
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

        const thumbnailLoads = thumbnails.map(prepareThumbnail);
        addControl(leftArrow, "Previous slide", () => goToSlide(currentIndex - 1));
        addControl(rightArrow, "Next slide", () => goToSlide(currentIndex + 1));
        if (layoutObserver) layoutObserver.observe(strip);
        goToSlide(0);

        if (!fallbackVisible) container.classList.add("is-awaiting");
        d1930WaitForEntrance(container, entranceThreshold, (animate) => {
          if (animate && fallbackVisible) container.classList.add("is-entering-from-visible");
          enter(animate);
        });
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