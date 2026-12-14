/*
 * XRMPE Sound Engine v1.3.1 — Fandom-only audio sources
 * Procedural interface sounds and external signal recordings.
 * Install as [[MediaWiki:SoundEngine.js]]. [[MediaWiki:Map.js]] and [[MediaWiki:MapEditor.js]] load this module.
 */

(function (window) {
  'use strict';
  if (window.XRMPE_SoundEngine) return;

  var STORAGE_ENABLED = 'xrmpe.sound.enabled';
  var STORAGE_VOLUME = 'xrmpe.sound.volume';
  var audioContext = null;
  var masterGain = null;
  var enabled = true;
  var volume = 0.34;
  var lastPlayed = Object.create(null);
  var unlocked = false;
  var activeFileAudio = null;

  function readSettings() {
    try {
      var savedEnabled = window.localStorage.getItem(STORAGE_ENABLED);
      var savedVolume = parseFloat(window.localStorage.getItem(STORAGE_VOLUME));
      if (savedEnabled === '0') enabled = false;
      if (savedEnabled === '1') enabled = true;
      if (isFinite(savedVolume)) volume = Math.max(0, Math.min(1, savedVolume));
      /* Retire the old multi-profile preference. The engine now has one sound palette. */
      window.localStorage.removeItem('xrmpe.sound.profile');
    } catch (error) {}
  }

  function persist(key, value) {
    try { window.localStorage.setItem(key, String(value)); } catch (error) {}
  }

  function applyMasterVolume() {
    if (masterGain && audioContext) {
      masterGain.gain.setTargetAtTime(enabled ? volume : 0, audioContext.currentTime, 0.025);
    }
  }

  function getContext() {
    if (audioContext) return audioContext;
    var AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    try {
      audioContext = new AudioContextClass();
      masterGain = audioContext.createGain();
      masterGain.gain.value = enabled ? volume : 0;
      masterGain.connect(audioContext.destination);
      return audioContext;
    } catch (error) {
      audioContext = null;
      masterGain = null;
      return null;
    }
  }

  function makeTone(ctx, config) {
    config = config || {};
    var oscillator = ctx.createOscillator();
    var gain = ctx.createGain();
    var filter = null;
    var start = ctx.currentTime + (config.delay || 0);
    var duration = config.duration || 0.04;
    var peak = config.gain || 0.025;
    var attack = Math.max(0.002, Math.min(config.attack || 0.006, duration * 0.35));
    oscillator.type = config.type || 'sine';
    oscillator.frequency.setValueAtTime(Math.max(35, config.from || 440), start);
    if (config.to) oscillator.frequency.exponentialRampToValueAtTime(Math.max(35, config.to), start + duration);
    if (config.filterFrequency) {
      filter = ctx.createBiquadFilter();
      filter.type = config.filterType || 'lowpass';
      filter.frequency.setValueAtTime(config.filterFrequency, start);
      filter.Q.value = config.q || 0.7;
      oscillator.connect(filter);
      filter.connect(gain);
    } else {
      oscillator.connect(gain);
    }
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), start + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    gain.connect(masterGain);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.015);
  }

  function makeNoise(ctx, duration, peak, delay, options) {
    options = options || {};
    var length = Math.max(1, Math.floor(ctx.sampleRate * duration));
    var buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    var channel = buffer.getChannelData(0);
    var last = 0;
    for (var i = 0; i < length; i++) {
      var white = Math.random() * 2 - 1;
      /* A little correlated noise sounds more like a physical switch than raw hiss. */
      last = last * (options.smoothing === undefined ? 0.22 : options.smoothing) + white * (1 - (options.smoothing === undefined ? 0.22 : options.smoothing));
      var fade = 1 - i / length;
      channel[i] = last * (options.fadePower || 1.65) * Math.pow(fade, options.fadePower || 1.65);
    }
    var source = ctx.createBufferSource();
    var filter = ctx.createBiquadFilter();
    var gain = ctx.createGain();
    var start = ctx.currentTime + (delay || 0);
    source.buffer = buffer;
    filter.type = options.filterType || 'bandpass';
    filter.frequency.value = options.frequency || 1800;
    filter.Q.value = options.q || 0.8;
    gain.gain.setValueAtTime(Math.max(0.0001, peak), start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(masterGain);
    source.start(start);
    source.stop(start + duration + 0.008);
  }

  function softSwitch(ctx, strength, delay) {
    strength = strength || 1;
    delay = delay || 0;
    makeNoise(ctx, 0.009, 0.012 * strength, delay, { frequency: 2450, q: 1.1, filterType: 'bandpass', smoothing: 0.12 });
    makeTone(ctx, { from: 205, to: 112, duration: 0.043, gain: 0.035 * strength, type: 'triangle', filterFrequency: 760, delay: delay });
    makeTone(ctx, { from: 1180, to: 760, duration: 0.018, gain: 0.0065 * strength, type: 'sine', filterFrequency: 2400, delay: delay + 0.004 });
  }

  function synthesize(name, ctx) {
    switch (name) {
      case 'hover':
        makeNoise(ctx, 0.007, 0.0045, 0, { frequency: 2100, q: 1.2, filterType: 'bandpass', smoothing: 0.08 });
        makeTone(ctx, { from: 690, to: 560, duration: 0.022, gain: 0.0055, type: 'sine', filterFrequency: 1800 });
        break;
      case 'click':
        softSwitch(ctx, 1);
        break;
      case 'open':
        softSwitch(ctx, 0.92);
        makeTone(ctx, { from: 142, to: 218, duration: 0.105, gain: 0.021, type: 'sine', filterFrequency: 620, delay: 0.018 });
        makeTone(ctx, { from: 390, to: 470, duration: 0.052, gain: 0.009, type: 'sine', filterFrequency: 1250, delay: 0.066 });
        break;
      case 'close':
        makeNoise(ctx, 0.012, 0.012, 0, { frequency: 1650, q: 0.9, filterType: 'bandpass' });
        makeTone(ctx, { from: 184, to: 102, duration: 0.075, gain: 0.025, type: 'triangle', filterFrequency: 620 });
        makeTone(ctx, { from: 430, to: 290, duration: 0.026, gain: 0.006, type: 'sine', delay: 0.012 });
        break;
      case 'tab':
        makeNoise(ctx, 0.006, 0.007, 0, { frequency: 1950, q: 1.25, filterType: 'bandpass' });
        makeTone(ctx, { from: 315, to: 220, duration: 0.027, gain: 0.014, type: 'triangle', filterFrequency: 950 });
        break;
      case 'inventory':
        softSwitch(ctx, 1.08);
        makeTone(ctx, { from: 96, to: 72, duration: 0.13, gain: 0.024, type: 'sine', filterFrequency: 330, delay: 0.025 });
        makeTone(ctx, { from: 510, to: 390, duration: 0.036, gain: 0.008, type: 'triangle', filterFrequency: 1450, delay: 0.055 });
        break;
      case 'select':
        makeNoise(ctx, 0.007, 0.008, 0, { frequency: 2250, q: 1.15, filterType: 'bandpass' });
        makeTone(ctx, { from: 260, to: 190, duration: 0.034, gain: 0.018, type: 'triangle', filterFrequency: 1000 });
        break;
      case 'success':
        makeTone(ctx, { from: 392, to: 448, duration: 0.075, gain: 0.018, type: 'sine', filterFrequency: 1500 });
        makeTone(ctx, { from: 520, to: 585, duration: 0.09, gain: 0.016, type: 'sine', filterFrequency: 1750, delay: 0.075 });
        makeNoise(ctx, 0.008, 0.0045, 0.072, { frequency: 2200, q: 1, filterType: 'bandpass' });
        break;
      case 'error':
        makeNoise(ctx, 0.018, 0.014, 0, { frequency: 520, q: 0.65, filterType: 'lowpass', smoothing: 0.38 });
        makeTone(ctx, { from: 172, to: 118, duration: 0.12, gain: 0.031, type: 'triangle', filterFrequency: 520 });
        break;
      case 'itemHover':
        makeNoise(ctx, 0.0055, 0.0035, 0, { frequency: 2600, q: 1.3, filterType: 'bandpass' });
        makeTone(ctx, { from: 510, to: 430, duration: 0.018, gain: 0.0045, type: 'sine', filterFrequency: 1500 });
        break;
      case 'radar':
        makeTone(ctx, { from: 610, to: 520, duration: 0.105, gain: 0.019, type: 'sine', filterFrequency: 1350 });
        makeTone(ctx, { from: 820, to: 700, duration: 0.072, gain: 0.006, type: 'sine', delay: 0.105, filterFrequency: 1450 });
        makeTone(ctx, { from: 570, to: 490, duration: 0.055, gain: 0.0032, type: 'sine', delay: 0.19, filterFrequency: 1150 });
        break;
      case 'mechanical':
        softSwitch(ctx, 1.18);
        makeTone(ctx, { from: 118, to: 74, duration: 0.09, gain: 0.033, type: 'triangle', filterFrequency: 480, delay: 0.014 });
        makeTone(ctx, { from: 740, to: 460, duration: 0.032, gain: 0.009, type: 'sine', filterFrequency: 1650, delay: 0.025 });
        break;
      case 'radio':
        makeNoise(ctx, 0.085, 0.018, 0, { frequency: 1250, q: 0.7, filterType: 'bandpass', smoothing: 0.30 });
        makeTone(ctx, { from: 360, to: 420, duration: 0.092, gain: 0.013, type: 'sine', filterFrequency: 980, delay: 0.018 });
        makeNoise(ctx, 0.028, 0.008, 0.092, { frequency: 1800, q: 0.95, filterType: 'bandpass', smoothing: 0.24 });
        break;
      case 'scan':
        makeTone(ctx, { from: 165, to: 435, duration: 0.24, gain: 0.025, type: 'sine', filterFrequency: 760 });
        makeTone(ctx, { from: 690, to: 560, duration: 0.08, gain: 0.008, type: 'sine', filterFrequency: 1250, delay: 0.16 });
        makeNoise(ctx, 0.055, 0.005, 0.105, { frequency: 850, q: 0.65, filterType: 'lowpass', smoothing: 0.4 });
        break;
      case 'pda':
        softSwitch(ctx, 0.72);
        makeTone(ctx, { from: 335, to: 405, duration: 0.045, gain: 0.009, type: 'sine', filterFrequency: 1050, delay: 0.04 });
        makeTone(ctx, { from: 510, to: 470, duration: 0.035, gain: 0.006, type: 'sine', filterFrequency: 1350, delay: 0.092 });
        break;
      case 'paper':
        makeNoise(ctx, 0.105, 0.014, 0, { frequency: 1250, q: 0.55, filterType: 'lowpass', smoothing: 0.56, fadePower: 1.1 });
        makeNoise(ctx, 0.067, 0.009, 0.061, { frequency: 2100, q: 0.75, filterType: 'bandpass', smoothing: 0.46, fadePower: 1.2 });
        makeNoise(ctx, 0.042, 0.006, 0.115, { frequency: 780, q: 0.55, filterType: 'lowpass', smoothing: 0.62, fadePower: 1.1 });
        break;
      case 'ready':
        makeTone(ctx, { from: 320, to: 370, duration: 0.085, gain: 0.012, type: 'sine', filterFrequency: 1050 });
        makeTone(ctx, { from: 415, to: 470, duration: 0.09, gain: 0.013, type: 'sine', filterFrequency: 1250, delay: 0.105 });
        makeTone(ctx, { from: 535, to: 570, duration: 0.12, gain: 0.014, type: 'sine', filterFrequency: 1450, delay: 0.22 });
        break;
      default:
        softSwitch(ctx, 0.8);
    }
  }

  /* Only load audio hosted by Fandom or by this wiki itself. */
  function isAllowedAudioUrl(value) {
    if (!value || !window.URL || !window.location) return '';
    try {
      var parsed = new window.URL(String(value), window.location.href);
      var protocol = parsed.protocol.toLowerCase();
      var host = parsed.hostname.toLowerCase();
      var currentHost = String(window.location.hostname || '').toLowerCase();
      var fandomHost = host === 'fandom.com' || /\.fandom\.com$/.test(host) ||
        host === 'wikia.com' || /\.wikia\.com$/.test(host) ||
        host === 'wikia.org' || /\.wikia\.org$/.test(host) ||
        host === 'wikia.nocookie.net' || /\.wikia\.nocookie\.net$/.test(host);

      if (protocol !== 'https:' && protocol !== 'http:') return '';
      if (host !== currentHost && !fandomHost) return '';
      return parsed.href;
    } catch (error) {
      return '';
    }
  }

  function resolveAudioUrl(fileName) {
    var raw = String(fileName || '').trim();
    if (!raw) return '';

    /* Explicit URL inputs are accepted only when their host belongs to Fandom. */
    if (/^(?:https?:)?\/\//i.test(raw)) {
      return isAllowedAudioUrl(raw);
    }

    /* Reject non-web schemes, including blob:, data: and javascript:. */
    if (/^[a-z][a-z0-9+.-]*:/i.test(raw)) return '';

    /* Root-relative paths stay on the current wiki host and are checked again. */
    if (raw.charAt(0) === '/') {
      return isAllowedAudioUrl(raw);
    }

    raw = raw.replace(/^(?:Файл|File|Media|Медиа):/i, '').trim().replace(/ /g, '_');
    if (!raw) return '';

    try {
      var fileUrl = '';
      if (window.mw && window.mw.util && typeof window.mw.util.getUrl === 'function') {
        fileUrl = window.mw.util.getUrl('Special:FilePath/' + raw);
      } else {
        var path = window.location.pathname || '/wiki/';
        var wikiIndex = path.indexOf('/wiki/');
        var prefix = wikiIndex >= 0 ? path.slice(0, wikiIndex + 6) : '/wiki/';
        fileUrl = (window.location.origin || '') + prefix + 'Special:FilePath/' + encodeURIComponent(raw).replace(/%2F/gi, '/');
      }
      return isAllowedAudioUrl(fileUrl);
    } catch (error) {
      return '';
    }
  }

  function stopFile() {
    var audio = activeFileAudio;
    if (!audio) return false;
    activeFileAudio = null;
    audio.onended = null;
    audio.onerror = null;
    try { audio.pause(); } catch (error) {}
    try { audio.currentTime = 0; } catch (error) {}
    return true;
  }

  function playFile(fileName) {
    if (!enabled || volume <= 0 || !window.Audio) return false;
    var url = resolveAudioUrl(fileName);
    /* Defense in depth: never pass an unchecked source to the Audio element. */
    url = isAllowedAudioUrl(url);
    if (!url) return false;
    stopFile();
    var audio;
    try {
      audio = new window.Audio();
      audio.preload = 'auto';
      audio.volume = volume;
      audio.src = url;
      activeFileAudio = audio;
      audio.onended = function () { if (activeFileAudio === audio) activeFileAudio = null; };
      audio.onerror = function () {
        if (activeFileAudio === audio) activeFileAudio = null;
        if (window.console && console.warn) console.warn('[XRMPE SoundEngine] Не удалось загрузить аудиофайл: ' + url);
      };
      var result = audio.play();
      if (result && typeof result.then === 'function') {
        return result.then(function () { return true; }).catch(function (error) {
          if (activeFileAudio === audio) activeFileAudio = null;
          if (window.console && console.warn) console.warn('[XRMPE SoundEngine] Браузер не разрешил воспроизведение аудиофайла.', error);
          return false;
        });
      }
      return true;
    } catch (error) {
      if (activeFileAudio === audio) activeFileAudio = null;
      if (window.console && console.warn) console.warn('[XRMPE SoundEngine] Ошибка запуска аудиофайла.', error);
      return false;
    }
  }

  function play(name) {
    name = String(name || 'click');
    if (!enabled || volume <= 0) return false;
    var now = Date.now();
    var cooldown = name === 'radar' ? 280 : (name === 'radio' || name === 'scan' ? 220 : (name === 'hover' || name === 'itemHover' ? 115 : 65));
    if (lastPlayed[name] && now - lastPlayed[name] < cooldown) return false;
    lastPlayed[name] = now;
    var ctx = getContext();
    if (!ctx || !masterGain) return false;
    masterGain.gain.setTargetAtTime(volume, ctx.currentTime, 0.018);
    if (ctx.state === 'suspended') {
      ctx.resume().then(function () {
        unlocked = true;
        if (enabled && audioContext === ctx) synthesize(name, ctx);
      }).catch(function () {});
      return true;
    }
    synthesize(name, ctx);
    unlocked = true;
    return true;
  }

  function setEnabled(value) {
    enabled = !!value;
    persist(STORAGE_ENABLED, enabled ? '1' : '0');
    applyMasterVolume();
    if (!enabled) stopFile();
    return enabled;
  }

  function setVolume(value) {
    var next = Number(value);
    if (!isFinite(next)) return volume;
    volume = Math.max(0, Math.min(1, next));
    persist(STORAGE_VOLUME, volume);
    applyMasterVolume();
    if (activeFileAudio) {
      try { activeFileAudio.volume = volume; } catch (error) {}
      if (volume <= 0) stopFile();
    }
    return volume;
  }

  function getProfile() { return 'tactical'; }
  function getProfileLabel() { return 'Тактический'; }
  function setProfile() { return 'tactical'; }
  function cycleProfile() { return 'tactical'; }

  readSettings();
  window.XRMPE_SoundEngine = {
    version: '1.3.0',
    play: play,
    playFile: playFile,
    stopFile: stopFile,
    isFilePlaying: function () { return !!activeFileAudio && !activeFileAudio.paused; },
    setEnabled: setEnabled,
    isEnabled: function () { return enabled; },
    toggle: function () { return setEnabled(!enabled); },
    setVolume: setVolume,
    getVolume: function () { return volume; },
    setProfile: setProfile,
    getProfile: getProfile,
    getProfileLabel: getProfileLabel,
    cycleProfile: cycleProfile,
    getProfiles: function () { return [{ id: 'tactical', label: 'Тактический' }]; },
    unlock: function () {
      var ctx = getContext();
      if (!ctx) return false;
      if (ctx.state === 'suspended') return ctx.resume().then(function () { unlocked = true; return true; }).catch(function () { return false; });
      unlocked = true;
      return true;
    },
    isUnlocked: function () { return unlocked; }
  };
})(window);