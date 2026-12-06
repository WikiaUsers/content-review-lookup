/* Any JavaScript here will be loaded for all users on every page load. */
/* Scourge Deployment Pure HTML 7-Segment LCD Countdown */
(function () {
    var SEGMENTS = {
        '0': '1111110',
        '1': '0110000',
        '2': '1101101',
        '3': '1111001',
        '4': '0110011',
        '5': '1011011',
        '6': '1011111',
        '7': '1110000',
        '8': '1111111',
        '9': '1111011'
    };

    var NAMES = ['seg-a', 'seg-b', 'seg-c', 'seg-d', 'seg-e', 'seg-f', 'seg-g'];

    function renderDigit(ch) {
        var mask = SEGMENTS[ch] || '0000000';
        var html = '<span class="scourge-7seg">';
        for (var i = 0; i < 7; i++) {
            var state = mask.charAt(i) === '1' ? 'on' : 'off';
            html += '<span class="seg ' + NAMES[i] + ' ' + state + '"></span>';
        }
        html += '</span>';
        return html;
    }

    function initScourgeTimer() {
        var el = document.querySelector('.scourge-lcd-wrapper');
        if (!el) return;

        var targetStr = el.getAttribute('data-target') || 'February 17, 2027 00:00:00 EDT';
        var targetDate = new Date(targetStr).getTime();
        if (isNaN(targetDate)) return;

        function pad(n) {
            return n < 10 ? '0' + n : '' + n;
        }

        function update() {
            var diff = targetDate - new Date().getTime();

            if (diff <= 0) {
                el.style.display = 'none';
                var rel = document.querySelector('.scourge-released');
                if (rel) rel.style.display = 'block';
                return;
            }

            var d = pad(Math.floor(diff / 86400000));
            var h = pad(Math.floor((diff / 3600000) % 24));
            var m = pad(Math.floor((diff / 60000) % 60));
            var s = pad(Math.floor((diff / 1000) % 60));

            var groups = [d, h, m, s];
            var html = '<div class="scourge-lcd-screen">';
            for (var g = 0; g < groups.length; g++) {
                html += '<div class="scourge-digit-pair">';
                for (var c = 0; c < groups[g].length; c++) {
                    html += renderDigit(groups[g].charAt(c));
                }
                html += '</div>';
            }
            html += '</div>';
            el.innerHTML = html;
        }

        update();
        setInterval(update, 1000);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initScourgeTimer);
    } else {
        initScourgeTimer();
    }
})();

$(function() {
    var $wrap = $('.synopsis-slider-wrap');
    if (!$wrap.length) return;

    setInterval(function() {
        var title = $wrap.find('.wikia-slideshow-images li.active .wikia-slideshow-caption-title').text().trim();
        if (title) {
            $('.synopsis-main-title').text(title.toUpperCase());
        }
    }, 300);
});


$(function() {
    $('.custom-mp-slider').each(function() {
        var $slider = $(this);
        var $slides = $slider.find('.custom-mp-slide');

        if (!$slides.length) return;

        var current = 0;
        var slideTimer = null;

        function showSlide(index) {
            current = (index + $slides.length) % $slides.length;

            $slides.removeClass('active');
            $slides.eq(current).addClass('active');

            $slides.each(function() {
                var $dots = $(this).find('.custom-mp-dot');

                $dots.removeClass('active');
                $dots.eq(current).addClass('active');
            });
        }

        function restartTimer() {
            clearInterval(slideTimer);

            slideTimer = setInterval(function() {
                showSlide(current + 1);
            }, 6000);
        }

        $slider.on('click', '.custom-mp-next', function(event) {
            event.preventDefault();
            showSlide(current + 1);
            restartTimer();
        });

        $slider.on('click', '.custom-mp-prev', function(event) {
            event.preventDefault();
            showSlide(current - 1);
            restartTimer();
        });

        $slider.on('click', '.custom-mp-dot', function(event) {
            event.preventDefault();

            var $dot = $(this);

            var href = $dot.is('a')
                ? $dot.attr('href')
                : $dot.find('a[href*="#slide-"]').first().attr('href');

            var match = (href || '').match(/#slide-(\d+)/);

            if (!match) return;

            var index = parseInt(match[1], 10) - 1;

            showSlide(index);
            restartTimer();
        });

        showSlide(0);
        restartTimer();
    });
});

$(function() {
  $('.gda-digital-clock .countdown').each(function() {
    var $el = $(this);
    var targetText = $el.find('.countdowndate').text().trim() || "February 17, 2027 00:00:00 EDT";
    var targetTime = new Date(targetText).getTime();

    if (isNaN(targetTime)) return;

    function tick() {
      var now = Date.now();
      var diff = targetTime - now;

      if (diff <= 0) {
        $el.text("00:00:00:00");
        return;
      }

      var d = String(Math.floor(diff / (1000 * 60 * 60 * 24))).padStart(2, '0');
      var h = String(Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))).padStart(2, '0');
      var m = String(Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))).padStart(2, '0');
      var s = String(Math.floor((diff % (1000 * 60)) / 1000)).padStart(2, '0');

      $el.text(d + ':' + h + ':' + m + ':' + s);
    }

    $el.show();
    tick();
    setInterval(tick, 1000);
  });
});

/* Lock Fandom polls after a user has voted */
(function () {
    function lockVotedPolls() {
        $('.ajaxpoll, .poll').each(function () {
            var $poll = $(this);
            // Check if the user already has a checked radio button or voted class
            if ($poll.find('input[type="radio"]:checked, .ajaxpoll-answer-vote').length > 0) {
                $poll.find('input[type="radio"]').prop('disabled', true);
                $poll.find('input[type="submit"], button').hide();
                $poll.find('label, .ajaxpoll-answer').css({
                    'pointer-events': 'none',
                    'cursor': 'default'
                });
            }
        });
    }

    // Run on page load and whenever a poll updates via AJAX
    $(document).ready(lockVotedPolls);
    $(document).ajaxComplete(function (event, xhr, settings) {
        if (settings.url && settings.url.indexOf('ajaxpoll') !== -1) {
            setTimeout(lockVotedPolls, 100);
        }
    });
})();

/* Lock Community Poll once a user has voted */
(function () {
    function lockPollIfVoted() {
        var pollBox = document.querySelector('.invincible-poll-box');
        if (!pollBox) return;

        var checkedRadio = pollBox.querySelector('input[type="radio"]:checked');
        if (checkedRadio) {
            pollBox.classList.add('is-voted');
        }
    }

    // Check repeatedly while AjaxPoll finishes loading, and whenever a user clicks Vote
    var checkInterval = setInterval(lockPollIfVoted, 500);
    setTimeout(function () { clearInterval(checkInterval); }, 10000);

    document.addEventListener('click', function (e) {
        if (e.target && e.target.closest('.invincible-poll-box')) {
            setTimeout(lockPollIfVoted, 800);
            setTimeout(lockPollIfVoted, 2000);
        }
    });
})();

(function() {
  // Function to disable the button and radio options
  function lockPoll(pollElement) {
    const submitBtn = pollElement.querySelector('input[type="submit"]');
    const radios = pollElement.querySelectorAll('input[type="radio"]');

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.value = "VOTED";
      submitBtn.style.opacity = "0.5";
      submitBtn.style.cursor = "not-allowed";
    }

    radios.forEach(function(radio) {
      radio.disabled = true;
    });
  }

  // Watch the page for when AjaxPoll finishes loading the poll HTML
  const observer = new MutationObserver(function() {
    document.querySelectorAll('.d-poll').forEach(function(poll) {
      const form = poll.querySelector('form');
      const pollId = poll.getAttribute('data-id');

      if (!form || !pollId || form.dataset.lockAttached) return;
      form.dataset.lockAttached = "true";

      const storageKey = 'fandom_voted_' + pollId;

      // 1. Check if the user already voted on a previous visit, or if AjaxPoll marks an option checked
      if (localStorage.getItem(storageKey) === 'true' || poll.querySelector('input[type="radio"]:checked')) {
        lockPoll(poll);
      }

      // 2. Lock the poll immediately when they click VOTE
      form.addEventListener('submit', function() {
        localStorage.setItem(storageKey, 'true');
        setTimeout(function() {
          lockPoll(poll);
        }, 300); // Small delay so AjaxPoll registers the vote first
      });
    });
  });

  observer.observe(document.body, { childList: true, subtree: true });
})();