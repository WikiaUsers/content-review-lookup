jQuery(function ($) {
  //HALL OF FAME LOGIC STARTS HERE
  (function () {
    function initialiseHallOfFame(container) {
      var slider = container.querySelector(".hof-slider");
      var slides = container.querySelectorAll(".hof-slide");
      var previousButton = container.querySelector(".hof-prev");
      var nextButton = container.querySelector(".hof-next");
      var smallPreviousButton = container.querySelector(".hof-small-prev");
      var smallNextButton = container.querySelector(".hof-small-next");
      var currentLabel = container.querySelector(".hof-current");
      var totalLabel = container.querySelector(".hof-total");
      var progress = container.querySelector(".hof-progress");
      var progressFill = container.querySelector(".hof-progress-fill");
      var currentIndex = 0;

      if (!slider || !slides.length) {
        return;
      }

      container.classList.toggle("hof-single-slide", slides.length === 1);

      function updateSlider() {
        slider.style.transform = "translateX(-" + currentIndex * 100 + "%)";

        if (currentLabel) {
          currentLabel.textContent = String(currentIndex + 1).padStart(
            2,
            "0"
          );
        }

        if (totalLabel) {
          totalLabel.textContent = String(slides.length).padStart(2, "0");
        }

        if (progressFill) {
          progressFill.style.width =
            ((currentIndex + 1) / slides.length) * 100 + "%";
        }
      }

      function goNext() {
        currentIndex = (currentIndex + 1) % slides.length;
        updateSlider();
      }

      function goPrevious() {
        currentIndex = (currentIndex - 1 + slides.length) % slides.length;
        updateSlider();
      }

      var touchStartX = null;
      var touchStartY = null;
      var touchStartTime = 0;
      var minimumSwipeDistance = 50;
      var maximumSwipeDuration = 900;

      function resetTouch() {
        touchStartX = null;
        touchStartY = null;
        touchStartTime = 0;
      }

      container.addEventListener(
        "touchstart",
        function (event) {
          if (slides.length < 2 || event.touches.length !== 1) {
            resetTouch();
            return;
          }

          touchStartX = event.touches[0].clientX;
          touchStartY = event.touches[0].clientY;
          touchStartTime = Date.now();
        },
        { passive: true }
      );

      container.addEventListener(
        "touchend",
        function (event) {
          if (
            slides.length < 2 ||
            touchStartX === null ||
            touchStartY === null ||
            !event.changedTouches.length
          ) {
            resetTouch();
            return;
          }

          var touchEndX = event.changedTouches[0].clientX;
          var touchEndY = event.changedTouches[0].clientY;
          var horizontalDistance = touchEndX - touchStartX;
          var verticalDistance = touchEndY - touchStartY;
          var swipeDuration = Date.now() - touchStartTime;
          var isHorizontalSwipe =
            Math.abs(horizontalDistance) >= minimumSwipeDistance &&
            Math.abs(horizontalDistance) > Math.abs(verticalDistance) * 1.2;

          resetTouch();

          if (!isHorizontalSwipe || swipeDuration > maximumSwipeDuration) {
            return;
          }

          if (horizontalDistance < 0) {
            goNext();
          } else {
            goPrevious();
          }
        },
        { passive: true }
      );

      container.addEventListener("touchcancel", resetTouch, {
        passive: true
      });

      function activateOnKeyboard(element, action) {
        if (!element) {
          return;
        }

        element.addEventListener("keydown", function (event) {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            action();
          }
        });
      }

      if (nextButton) {
        nextButton.addEventListener("click", goNext);
      }

      if (previousButton) {
        previousButton.addEventListener("click", goPrevious);
      }

      if (smallNextButton) {
        smallNextButton.addEventListener("click", goNext);
      }

      if (smallPreviousButton) {
        smallPreviousButton.addEventListener("click", goPrevious);
      }

      activateOnKeyboard(nextButton, goNext);
      activateOnKeyboard(previousButton, goPrevious);
      activateOnKeyboard(smallNextButton, goNext);
      activateOnKeyboard(smallPreviousButton, goPrevious);

      if (progress) {
        progress.addEventListener("click", function (event) {
          var bounds = progress.getBoundingClientRect();
          var percentage = (event.clientX - bounds.left) / bounds.width;
          currentIndex = Math.max(
            0,
            Math.min(
              Math.floor(percentage * slides.length),
              slides.length - 1
            )
          );
          updateSlider();
        });
      }

      container.setAttribute("tabindex", "0");
      container.addEventListener("keydown", function (event) {
        if (event.key === "ArrowRight") {
          goNext();
        } else if (event.key === "ArrowLeft") {
          goPrevious();
        }
      });

      updateSlider();
    }

    function initialiseAll() {
      document
        .querySelectorAll(".hof-container")
        .forEach(initialiseHallOfFame);
    }

    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", initialiseAll);
    } else {
      initialiseAll();
    }
  })();
  //HALL OF FAME LOGIC ENDS HERE
});