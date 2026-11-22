/* Any JavaScript here will be loaded for all users on every page load. */
/* WEEKLY COUNTDOWN WITH EKG MONITOR */
(function () {
  'use strict';

  function initCardCountdowns(root) {
    root = (root && root.jquery) ? root[0] : (root || document);
    if (!root || !root.querySelectorAll) return;

    Array.prototype.forEach.call(root.querySelectorAll('.card-countdown'), function (card) {
      if (card.dataset.ekgInitialized) return;
      card.dataset.ekgInitialized = 'true';

      var targetDay = parseInt(card.dataset.targetDay || '0', 10);
      var targetHour = parseInt(card.dataset.targetHour || '15', 10);
      var targetMinute = parseInt(card.dataset.targetMinute || '0', 10);

      var digitEls = card.querySelectorAll('.digits');
      var els = {
        days: card.querySelector('[data-unit="days"]') || digitEls[0],
        hrs: card.querySelector('[data-unit="hrs"]') || digitEls[1],
        min: card.querySelector('[data-unit="min"]') || digitEls[2],
        sec: card.querySelector('[data-unit="sec"]') || digitEls[3],
        localTime: card.querySelector('.local-time')
      };

      function getNextTargetUTC() {
        var now = new Date();
        var target = new Date(Date.UTC(
          now.getUTCFullYear(),
          now.getUTCMonth(),
          now.getUTCDate(),
          targetHour,
          targetMinute,
          0,
          0
        ));
        var currentDay = now.getUTCDay();
        var daysUntil = (targetDay - currentDay + 7) % 7;
        target.setUTCDate(target.getUTCDate() + daysUntil);
        if (target.getTime() <= now.getTime()) {
          target.setUTCDate(target.getUTCDate() + 7);
        }
        return target;
      }

      var targetDate = getNextTargetUTC();

      if (els.localTime) {
        try {
          var localFormatter = new Intl.DateTimeFormat(undefined, {
            weekday: 'short',
            hour: '2-digit',
            minute: '2-digit',
            timeZoneName: 'short'
          });
          els.localTime.textContent = 'Sunday 15:00 UTC // ' + localFormatter.format(targetDate);
        } catch (e) {}
      }

      var isCritical = false;
      var timerId = null;
      var rafId = null;
      var stopped = false;

      function pad(n) {
        return n < 10 ? '0' + n : String(n);
      }

      function stopAll() {
        stopped = true;
        if (timerId) clearInterval(timerId);
        if (rafId) cancelAnimationFrame(rafId);
      }

      function updateTimer() {
        if (!card.isConnected) { stopAll(); return; }

        var now = Date.now();
        var diff = targetDate.getTime() - now;

        if (diff <= 0) {
          targetDate = getNextTargetUTC();
          diff = targetDate.getTime() - now;
        }

        var totalSeconds = Math.floor(diff / 1000);
        var d = Math.floor(totalSeconds / 86400);
        var h = Math.floor((totalSeconds % 86400) / 3600);
        var m = Math.floor((totalSeconds % 3600) / 60);
        var s = totalSeconds % 60;

        if (els.days) els.days.textContent = pad(d);
        if (els.hrs) els.hrs.textContent = pad(h);
        if (els.min) els.min.textContent = pad(m);
        if (els.sec) els.sec.textContent = pad(s);

        var criticalNow = totalSeconds < 3600;
        if (criticalNow !== isCritical) {
          isCritical = criticalNow;
          card.classList.toggle('is-critical', isCritical);
        }
      }

      updateTimer();
      timerId = setInterval(updateTimer, 1000);

      var ekgWrap = card.querySelector('.ekg-wrap');
      var canvas = card.querySelector('.ekg-canvas');
      if (!canvas && ekgWrap) {
        ekgWrap.innerHTML = '';
        canvas = document.createElement('canvas');
        canvas.className = 'ekg-canvas';
        ekgWrap.appendChild(canvas);
      }
      if (!canvas) return;

      var ctx = canvas.getContext('2d');
      if (!ctx) return;

      var width = 300;
      var height = 44;
      var dpr = window.devicePixelRatio || 1;

      function resizeCanvas() {
        var rect = canvas.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          width = rect.width;
          height = rect.height;
        }
        dpr = window.devicePixelRatio || 1;
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }

      resizeCanvas();
      window.addEventListener('resize', resizeCanvas);
      if (window.ResizeObserver) {
        new ResizeObserver(resizeCanvas).observe(canvas);
      }

      function createBeatProfile(critical) {
        var baseWidth = critical ? 105 : 155;
        return {
          width: baseWidth * (0.84 + Math.random() * 0.34),
          pAmp: 0.13 + Math.random() * 0.08,
          qAmp: 0.16 + Math.random() * 0.10,
          rAmp: 0.74 + Math.random() * 0.24,
          sAmp: 0.28 + Math.random() * 0.16,
          tAmp: 0.20 + Math.random() * 0.11,
          tShift: (Math.random() - 0.5) * 0.03
        };
      }

      var currentBeat = createBeatProfile(false);
      var beatProgress = 0;

      function getOrganicEkgAmplitude(phase, beat, totalDist) {
        var val = 0;
        if (phase > 0.14 && phase < 0.24) {
          val = -beat.pAmp * Math.sin(((phase - 0.14) / 0.10) * Math.PI);
        } else if (phase >= 0.31 && phase < 0.34) {
          val = beat.qAmp * Math.sin(((phase - 0.31) / 0.03) * Math.PI);
        } else if (phase >= 0.34 && phase < 0.39) {
          val = -beat.rAmp * Math.sin(((phase - 0.34) / 0.05) * Math.PI);
        } else if (phase >= 0.39 && phase < 0.43) {
          val = beat.sAmp * Math.sin(((phase - 0.39) / 0.04) * Math.PI);
        } else if (phase >= (0.55 + beat.tShift) && phase < (0.70 + beat.tShift)) {
          val = -beat.tAmp * Math.sin(((phase - (0.55 + beat.tShift)) / 0.15) * Math.PI);
        }
        var respDrift = Math.sin(totalDist * 0.015) * 0.035;
        var sensorNoise = (Math.random() - 0.5) * 0.035;
        return val + respDrift + sensorNoise;
      }

      var scanX = 0;
      var totalDistance = 0;
      var lastTime = performance.now();
      var points = [];

      function drawGrid() {
        ctx.strokeStyle = 'rgba(63, 174, 106, 0.08)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (var x = 0; x < width; x += 10) {
          ctx.moveTo(x, 0);
          ctx.lineTo(x, height);
        }
        for (var y = 0; y < height; y += 10) {
          ctx.moveTo(0, y);
          ctx.lineTo(width, y);
        }
        ctx.stroke();
      }

      function renderEkg(now) {
        if (stopped) return;
        if (!card.isConnected) { stopAll(); return; }

        var dt = (now - lastTime) / 1000;
        lastTime = now;
        if (dt > 0.1) dt = 0.016;

        var speed = isCritical ? 135 : 85;
        var stepDist = speed * dt;
        var prevX = scanX;
        scanX += stepDist;

        if (scanX >= width) {
          scanX = scanX % width;
          prevX = 0;
        }

        var steps = Math.max(1, Math.ceil(scanX - prevX));
        var subStep = stepDist / steps;

        for (var i = 1; i <= steps; i++) {
          var currX = prevX + (scanX - prevX) * (i / steps);
          beatProgress += subStep;
          totalDistance += subStep;

          if (beatProgress >= currentBeat.width) {
            beatProgress -= currentBeat.width;
            currentBeat = createBeatProfile(isCritical);
          }

          var phase = beatProgress / currentBeat.width;
          var amp = getOrganicEkgAmplitude(phase, currentBeat, totalDistance);
          var currY = (height / 2) + amp * (height * 0.44);

          points.push({ x: currX, y: currY, time: now });
        }

        var maxAge = isCritical ? 1400 : 2200;
        while (points.length > 0 && now - points[0].time > maxAge) {
          points.shift();
        }

        ctx.clearRect(0, 0, width, height);
        drawGrid();

        var baseColor = isCritical ? '255, 90, 105' : '87, 224, 138';

        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        for (var j = 1; j < points.length; j++) {
          var p1 = points[j - 1];
          var p2 = points[j];
          if (p2.x < p1.x) continue;

          var age = now - p2.time;
          var alpha = Math.max(0, 1 - age / maxAge);

          ctx.strokeStyle = 'rgba(' + baseColor + ', ' + alpha.toFixed(2) + ')';
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.stroke();
        }

        if (points.length > 0) {
          var head = points[points.length - 1];
          ctx.save();
          ctx.fillStyle = '#ffffff';
          ctx.shadowColor = 'rgb(' + baseColor + ')';
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.arc(head.x, head.y, 2.3, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        rafId = requestAnimationFrame(renderEkg);
      }

      rafId = requestAnimationFrame(renderEkg);
    });
  }

  window.initCardCountdowns = initCardCountdowns;

  function boot() {
    initCardCountdowns(document);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  if (window.MutationObserver) {
    var scheduled = false;
    new MutationObserver(function () {
      if (scheduled) return;
      scheduled = true;
      requestAnimationFrame(function () {
        scheduled = false;
        boot();
      });
    }).observe(document.documentElement, { childList: true, subtree: true });
  }
})();