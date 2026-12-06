mw.hook('wikipage.content').add(function ($content) {
    $content.find('.custom-hero-slider').each(function () {
        var slider = this;
        var slides = slider.querySelectorAll('.custom-slide');
        var trackWrapper = slider.querySelector('.custom-slider-track-wrapper');
        var track = slider.querySelector('.custom-slider-track');
        var thumb = slider.querySelector('.custom-slider-thumb');

        if (slides.length <= 1 || !track || !thumb) return;

        var currentIndex = 0;
        var isDragging = false;
        var autoPlayTimer = null;

        function goToSlide(index, updateThumb) {
            if (index < 0) index = 0;
            if (index >= slides.length) index = slides.length - 1;
            currentIndex = index;

            for (var i = 0; i < slides.length; i++) {
                slides[i].classList.toggle('active', i === currentIndex);
            }

            if (updateThumb) {
                var percent = (currentIndex / (slides.length - 1)) * 100;
                thumb.style.left = percent + '%';
            }
        }

        function handleDrag(clientX) {
            var rect = track.getBoundingClientRect();
            var ratio = (clientX - rect.left) / rect.width;
            ratio = Math.max(0, Math.min(1, ratio));

            // Move circle smoothly with cursor
            thumb.style.left = (ratio * 100) + '%';

            // Switch image based on position along the line
            var targetIndex = Math.round(ratio * (slides.length - 1));
            if (targetIndex !== currentIndex) {
                goToSlide(targetIndex, false);
            }
        }

        function startAutoPlay() {
            stopAutoPlay();
            autoPlayTimer = setInterval(function () {
                var nextIndex = (currentIndex + 1) % slides.length;
                goToSlide(nextIndex, true);
            }, 5000); // Advances every 5 seconds
        }

        function stopAutoPlay() {
            if (autoPlayTimer) clearInterval(autoPlayTimer);
        }

        // Mouse Events
        trackWrapper.addEventListener('mousedown', function (e) {
            isDragging = true;
            slider.classList.add('is-dragging');
            stopAutoPlay();
            handleDrag(e.clientX);
        });

        document.addEventListener('mousemove', function (e) {
            if (!isDragging) return;
            handleDrag(e.clientX);
        });

        document.addEventListener('mouseup', function () {
            if (!isDragging) return;
            isDragging = false;
            slider.classList.remove('is-dragging');
            // Snap circle cleanly to the active slide's spot
            goToSlide(currentIndex, true);
            startAutoPlay();
        });

        // Touch Events (for Mobile)
        trackWrapper.addEventListener('touchstart', function (e) {
            isDragging = true;
            slider.classList.add('is-dragging');
            stopAutoPlay();
            handleDrag(e.touches[0].clientX);
        }, { passive: true });

        document.addEventListener('touchmove', function (e) {
            if (!isDragging) return;
            handleDrag(e.touches[0].clientX);
        }, { passive: true });

        document.addEventListener('touchend', function () {
            if (!isDragging) return;
            isDragging = false;
            slider.classList.remove('is-dragging');
            goToSlide(currentIndex, true);
            startAutoPlay();
        });

        // Initialize
        goToSlide(0, true);
        startAutoPlay();
    });
});

mw.hook('wikipage.content').add(function ($content) {
    var modal = document.getElementById('myCustomPopup');
    if (!modal) return;

    var storageKey = 'wiki_hide_popup_v1';

    try {
        if (localStorage.getItem(storageKey) === 'true') {
            return;
        }
    } catch (e) {}

    modal.classList.add('is-open');

    var checkboxWrap = modal.querySelector('.custom-modal-checkbox-wrap');
    var isChecked = false;

    function toggleCheckbox() {
        isChecked = !isChecked;
        checkboxWrap.classList.toggle('is-checked', isChecked);
        checkboxWrap.setAttribute('aria-checked', isChecked ? 'true' : 'false');
    }

    if (checkboxWrap) {
        checkboxWrap.addEventListener('click', toggleCheckbox);
        checkboxWrap.addEventListener('keydown', function (e) {
            if (e.key === ' ' || e.key === 'Enter') {
                e.preventDefault();
                toggleCheckbox();
            }
        });
    }

    function closeModal() {
        if (isChecked) {
            try {
                localStorage.setItem(storageKey, 'true');
            } catch (e) {}
        }
        modal.classList.remove('is-open');
    }

    // Close via bottom "Close" button, top-right "X", backdrop click, or Escape key
    var actionCloseBtn = modal.querySelector('.custom-modal-action-close');
    if (actionCloseBtn) {
        actionCloseBtn.addEventListener('click', closeModal);
    }

    var topCloseBtn = modal.querySelector('.custom-modal-close');
    if (topCloseBtn) {
        topCloseBtn.addEventListener('click', closeModal);
    }

    modal.addEventListener('click', function (e) {
        if (e.target === modal) {
            closeModal();
        }
    });

    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && modal.classList.contains('is-open')) {
            closeModal();
        }
    });
});

window.UserTagsJS = {
	modules: {},
	tags: {
		sotabiased: { u:'Sota Biased'},
		shuntobiased: { u:'Shunto Biased'},
		manatobiased: { u:'Manato Biased'},
		ryuheibiased: { u:'Ryuhei Biased'},
		soyeonbiased: { u: 'Soyeon Biased'},
		junonbiased: { u:'Junon Biased'},
		leobiased: { u:'Leo Biased'},
	}
};

UserTagsJS.modules.custom = {
	'Ms. Chaosing': ['junonbiased']
};