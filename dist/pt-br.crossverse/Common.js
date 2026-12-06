
/* Códigos JavaScript aqui colocados serão carregados por todos aqueles que acessarem alguma página deste wiki */
// Aplica glitch na primeira palavra de cada div com .fandom-glitchbox
$(document).ready(function() {
  $('.fandom-glitchbox').each(function() {
    var $box = $(this);
    var text = $box.attr('data-text'); // primeira palavra que vai ter glitch
    if (!text) return;

    // Cria os elementos internos
    var $shadow1 = $('<span class="glitch-shadow1"></span>').text(text);
    var $shadow2 = $('<span class="glitch-shadow2"></span>').text(text);
    var $main = $('<span class="glitch-main"></span>').text(text);

    // Wrapper da primeira palavra
    var $wrapper = $('<span class="glitch-word"></span>').append($shadow1, $shadow2, $main);

    // Substitui a primeira palavra no HTML original
    var html = $box.html();
    var rest = html.replace(text, '').trim();
    $box.empty().append($wrapper).append(' ' + rest);
  });
});

/* ===== ALL FICTION ===== */
(function retry(){var trigger=document.getElementById("all-fiction-trigger");var line=document.getElementById("all-fiction-line");if(!trigger||!line){setTimeout(retry,200);return;}if(trigger.dataset.afInit)return;trigger.dataset.afInit="1";var AUDIO_URL="https://static.wikia.nocookie.net/animeverso/images/5/50/All..._Fiction..._-_Armando_%28youtube%29.mp3/revision/latest?cb=20260316004755&format=original&path-prefix=pt-br";var erased=false;function activate(){if(erased)return;erased=true;try{new Audio(AUDIO_URL).play();}catch(e){}trigger.classList.add("af-hovered");line.classList.add("af-expanded");setTimeout(function(){document.body.classList.add("af-active");},500);}trigger.addEventListener("click",activate);trigger.addEventListener("touchend",activate);trigger.addEventListener("mouseenter",function(){trigger.classList.add("af-hovered");line.classList.add("af-expanded");});trigger.addEventListener("mouseleave",function(){if(erased)return;trigger.classList.remove("af-hovered");line.classList.remove("af-expanded");});})();
/* ===== FIM ALL FICTION ===== */

function getpar(object)
{
var par = $(object)[0].parentNode;
var el = par;
while (el.parentNode) {
if (el.classList.contains("tab") || el.classList.contains("mw-parser-output")) {
return el;
}
el = el.parentNode;
}
return null;
}
mw.loader.using('mediawiki.util').then(function() {
var IndexClick = 0;
function zselector( $content ) {
$(function () {
$('[class|="hh"]').mouseenter(function () {
var cn = $(this).attr('class');
if (typeof cn !== 'undefined') {
ZContent(cn, '1', $(this));
}
});
$('[class|="hh"]').mouseleave(function () {
var cn = $(this).attr('class');
if (typeof cn !== 'undefined') {
ZContent(cn, '2', $(this));
}
});
$('[class|="zz"]').each(function (i, elem) {
if ($(this).css('display') == 'none') {
$(this).css('opacity', 0);
}
});
});
function ZContent(classValue, effect, object) {
if (classValue.split) {
var ID = '';
var par = getpar(object);
var elemClasses = classValue.split(' ');
for (var i = elemClasses.length-1; i >= 0; i--) {
var elemClass = elemClasses[i];
if (elemClass.substring(0, 3) == 'hh-') {
ID = elemClass.substring(3);
if (effect == '1') {
ZEffect(ID,par);
} else if (effect == '2') {
ZEffect('',par);
}
}
}
}
}
function ZEffect(ID,par) {
$('[class|="zz"]').each(function (i, elem) {
var par1= getpar(this);
if(par1 == par)
{
if ($(this).hasClass('zz-' + ID)) {
$(this).css('display', 'block');
$(window).trigger('scroll');
$(this).stop();
$(this).animate({
opacity: 1,
queue: false
}, 10);
} else {
$(this).css('display', 'none');
$(this).stop();
$(this).animate({
opacity: 0,
queue: false
}, 0);
}
}
});
}
}
mw.hook( 'wikipage.content' ).add( zselector );
zselector( mw.util.$content );
});
$(document).ready(function() {
  // Executa só na página Dying Light
  if (mw.config.get('wgPageName') === 'Dying_Light') {
    $('.ayoText').on('click', function() {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      fetch('https://files.catbox.moe/x2bztl.mp3')
        .then(r => r.arrayBuffer())
        .then(b => ctx.decodeAudioData(b))
        .then(buf => {
          const src = ctx.createBufferSource();
          src.buffer = buf;
          src.connect(ctx.destination);
          src.start(0);
        })
        .catch(e => console.error('Erro ao reproduzir áudio:', e));
    });
  }
});

// Configuração do AddRailModule para Discord
window.AddRailModule = ['Template:RailModule'];

// Conversor de texto invertido e de cabeça para baixo
function upsideDownText(text) {
    const map = {
        a:'ɐ', b:'q', c:'ɔ', d:'p', e:'ǝ', f:'ɟ', g:'ƃ', h:'ɥ',
        i:'ᴉ', j:'ɾ', k:'ʞ', l:'l', m:'ɯ', n:'u', o:'o', p:'d',
        q:'b', r:'ɹ', s:'s', t:'ʇ', u:'n', v:'ʌ', w:'ʍ', x:'x',
        y:'ʎ', z:'z',
        A:'∀', B:'𐐒', C:'Ɔ', D:'◖', E:'Ǝ', F:'Ⅎ', G:'פ', H:'H',
        I:'I', J:'ſ', K:'⋊', L:'˥', M:'W', N:'N', O:'O', P:'Ԁ',
        Q:'Ό', R:'ᴚ', S:'S', T:'┴', U:'∩', V:'Λ', W:'M', X:'X',
        Y:'⅄', Z:'Z',
        '0':'0','1':'Ɩ','2':'ᄅ','3':'Ɛ','4':'ㄣ','5':'ϛ','6':'9',
        '7':'ㄥ','8':'8','9':'6',
        '.':'˙',',':"'",'?':'¿','!':'¡',
        "'":',','"':',,','(' : ')',')':'(',
        '[':']',']':'[','{':'}','}':'{'
    };

    return text
        .split('')
        .reverse()
        .map(char => map[char] || char)
        .join('');
}

// Aplica automaticamente em elementos com a classe
document.addEventListener("DOMContentLoaded", function() {
    document.querySelectorAll(".upside-auto").forEach(el => {
        el.innerText = upsideDownText(el.innerText);
    });
});
/* Fim do Texto Invertido */

/* ============================================================
   NADARE · 崩界 (Hōkai) — Colapso da Realidade
   JS escopado + EPÍLOGO (v2 com transição de luz e colapso)
   Colar como BLOCO NOVO no FIM de MediaWiki:Common.js.

   Fluxo:
   ausência > perturbação > sentença > símbolo > pulsações >
   linhas > colapso > clarão > EPÍLOGO > clarão final > página invertida

   O epílogo exibe, sobre a imagem residual:
   “Quando acordei novamente, eu estava em algum lugar
   disforme que não fazia sentido, e o universo, deixando
   apenas a mim, se inverteu･･････”
   ============================================================ */
/* === NADARE COLLAPSE :: INÍCIO === */
(function () {
  'use strict';

  var HAS_MW = !!(window.mw && window.mw.config);
  var TARGET_PAGE = 'Blog_de_usuário:MAUBRUTO/Comandos_legais';
  var SVGNS = 'http://www.w3.org/2000/svg';

  function norm(v) {
    var out = String(v || '').replace(/ /g, '_');
    try { if (out.normalize) out = out.normalize('NFC'); } catch (e) {}
    return out;
  }

  /* Em MediaWiki, o módulo continua isolado na página-alvo e em leitura.
     Fora do MediaWiki ele funciona como demonstração independente. */
  var PAGE = HAS_MW ? norm(mw.config.get('wgPageName')) : norm(location.pathname);
  var ACTION = HAS_MW ? String(mw.config.get('wgAction') || 'view').toLowerCase() : 'view';
  if (HAS_MW && window.top !== window.self) return;
  if (HAS_MW && PAGE !== norm(TARGET_PAGE)) return;
  if (HAS_MW && ACTION !== 'view') return;

  /* ---------- configuração central ---------- */
  var CFG = {
    triggerText: 'Está tudo em ordem.',
    message: '{{user}}, nunca vi uma existência tão desafortunada quanto tu. Está decidido, farei de ti o próximo Nadare.',
    fallbackUser: 'Visitante',
    image: 'https://static.wikia.nocookie.net/animeverso/images/e/ee/Nadare_Para_Mundo_Colapsado_Tentsui.png/revision/latest/scale-to-width-down/800?cb=20261019202927&path-prefix=pt-br',
    storageKey: 'nadareCollapse::' + PAGE,
    reduce: !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches),
    d: {
      absence: 420,
      disturbance: 1400,
      messageIn: 2400,
      messageHold: 2600,
      messageOut: 1500,
      symbolBuild: 2600,
      symbolHold: 1300,
      pulses: 3200,
      risingLines: 3600,
      collapse: 2200,
      whiteout: 1400,
      whiteHold: 800,
      epilogueHold: 9200,
      epilogueOut: 850
    }
  };

  /* ---------- helpers DOM ---------- */
  function el(tag, cls, parent) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (parent) parent.appendChild(n);
    return n;
  }
  function svg(tag, attrs, parent) {
    var n = document.createElementNS(SVGNS, tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { n.setAttribute(k, attrs[k]); });
    if (parent) parent.appendChild(n);
    return n;
  }
  function resolveUser() {
    if (HAS_MW && mw.config.get('wgUserName')) return String(mw.config.get('wgUserName'));
    return (document.body && document.body.getAttribute('data-nadare-user')) || CFG.fallbackUser;
  }

  function later(ms, fn) {
    var id = setTimeout(function () { if (running) fn(); }, ms);
    timers.push(id);
    return id;
  }
  function raf(fn) {
    var id = requestAnimationFrame(fn);
    rafs.push(id);
    return id;
  }
  function every(ms, fn) {
    var id = setInterval(fn, ms);
    intervals.push(id);
    return id;
  }

  /* ---------- estado persistente ---------- */
  function readState() {
    try { var s = sessionStorage.getItem(CFG.storageKey); return s ? JSON.parse(s) : null; }
    catch (e) { return null; }
  }
  function writeState(o) {
    try { sessionStorage.setItem(CFG.storageKey, JSON.stringify(o)); return true; }
    catch (e) { return false; }
  }
  function clearState() {
    try { sessionStorage.removeItem(CFG.storageKey); } catch (e) {}
  }

  /* ---------- fonte traduzível pré-montada ---------- */
  function ensureSource() {
    var s = document.getElementById('nadare-collapse-source');
    if (s) return s;
    var host = document.querySelector('.mw-parser-output') || document.body;
    if (!host) return null;
    s = document.createElement('div');
    s.id = 'nadare-collapse-source';
    s.lang = 'pt-BR';
    s.style.cssText = 'position:absolute!important;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);white-space:normal;';
    var msg = document.createElement('p');
    msg.id = 'nadare-collapse-source-message';
    msg.lang = 'pt-BR';
    msg.textContent = CFG.message.replace('{{user}}', resolveUser());
    var epi = document.createElement('p');
    epi.id = 'nadare-collapse-source-epilogue';
    epi.lang = 'pt-BR';
    [
      'Quando acordei novamente,',
      'eu estava em algum lugar disforme',
      'que não fazia sentido,',
      'e o universo, deixando apenas a mim,',
      'se inverteu･･････'
    ].forEach(function (line) {
      var span = document.createElement('span');
      span.textContent = line + ' ';
      epi.appendChild(span);
    });
    s.appendChild(msg);
    s.appendChild(epi);
    host.appendChild(s);
    return s;
  }
  function currentMessageText() {
    ensureSource();
    var s = document.getElementById('nadare-collapse-source-message');
    var t = (s && s.textContent || '').trim();
    return t || CFG.message.replace('{{user}}', resolveUser());
  }
  function currentEpilogueLines() {
    ensureSource();
    var src = document.getElementById('nadare-collapse-source-epilogue');
    var lines = [];
    if (src) {
      Array.prototype.forEach.call(src.children, function (span) {
        var t = (span.textContent || '').trim();
        if (t) lines.push(t);
      });
    }
    if (!lines.length) {
      lines = [
        'Quando acordei novamente,',
        'eu estava em algum lugar disforme',
        'que não fazia sentido,',
        'e o universo, deixando apenas a mim,',
        'se inverteu･･････'
      ];
    }
    return lines;
  }

  /* ============================================================
     MODO INVERTIDO + RESTAURAÇÃO
     ============================================================ */
  var invertApplied = false;
  var restoreKeyHandler = null;

  function invertTargetEl() {
    var sels = [
      '#page-shell',
      '#nadare-collapse-target',
      '.main-container',
      '#WikiaMainContent',
      '.page__main',
      '#content',
      '.mw-body',
      'body'
    ];
    for (var i = 0; i < sels.length; i++) {
      var e = document.querySelector(sels[i]);
      if (e) return e;
    }
    return document.body;
  }

  function restore() {
    document.documentElement.classList.remove('nadare-collapse-inverted', 'nadare-collapse-locked');
    var targets = document.querySelectorAll('.nadare-collapse-invert-target');
    Array.prototype.forEach.call(targets, function (t) {
      t.classList.remove('nadare-collapse-invert-target');
    });
    var b = document.getElementById('nadare-collapse-restore');
    if (b) b.remove();
    if (restoreKeyHandler) {
      document.removeEventListener('keydown', restoreKeyHandler, true);
      restoreKeyHandler = null;
    }
    clearState();
    invertApplied = false;
    if (stage) teardown();
  }

  function bindRestoreKeys() {
    if (restoreKeyHandler) return;
    restoreKeyHandler = function (e) {
      if (e.key === 'Escape' || e.key === 'Esc') restore();
    };
    document.addEventListener('keydown', restoreKeyHandler, true);
  }

  function mountRestore() {
    if (document.getElementById('nadare-collapse-restore')) return;
    var b = document.createElement('button');
    b.id = 'nadare-collapse-restore';
    b.type = 'button';
    b.textContent = 'restaurar ordem [esc]';
    b.addEventListener('click', restore);
    document.body.appendChild(b);
  }

  function applyInverted(force) {
    if (invertApplied) return;
    var st = readState();
    if (!force) {
      if (!st || !st.inverted) return;
      if (st.page && norm(st.page) !== PAGE) return;
    }
    invertApplied = true;
    var t = invertTargetEl();
    if (t) t.classList.add('nadare-collapse-invert-target');
    document.documentElement.classList.add('nadare-collapse-inverted');
    mountRestore();
    bindRestoreKeys();
  }

  function handleUrlReset() {
    try {
      if (/[?&]nadare=reset\b/.test(location.search)) {
        clearState();
        document.documentElement.classList.remove('nadare-collapse-inverted');
        var targets = document.querySelectorAll('.nadare-collapse-invert-target');
        Array.prototype.forEach.call(targets, function (t) {
          t.classList.remove('nadare-collapse-invert-target');
        });
        if (window.history && history.replaceState) {
          var clean = location.href.replace(/([?&])nadare=reset\b&?/, '$1').replace(/[?&]$/, '');
          history.replaceState(null, '', clean);
        }
      }
    } catch (e) {}
  }

  /* ============================================================
     MÁQUINA DE ESTADOS
     ============================================================ */
  var running = false;
  var phase = 'idle';
  var timers = [], rafs = [], intervals = [];
  var stage = null, ghost = null, symbol = null,
      beamsBox = null, linesBack = null, linesFront = null, msg = null;
  var epilogueNode = null, epilogueBuilt = false;
  var seqKeyHandler = null, skipButton = null;
  var cachedEpiLines = null, cachedEpiLabel = null;
  var imagePreloaded = false;

  function preloadEpilogueImage() {
    if (imagePreloaded) return;
    imagePreloaded = true;
    try {
      var preload = new Image();
      preload.setAttribute('referrerpolicy', 'no-referrer');
      preload.decoding = 'async';
      preload.src = CFG.image;
    } catch (e) {}
  }

  function clearAll() {
    timers.forEach(clearTimeout);
    timers = [];
    rafs.forEach(function (id) { cancelAnimationFrame(id); });
    rafs = [];
    intervals.forEach(clearInterval);
    intervals = [];
  }
  function tween(ms, onU, onD) {
    if (CFG.reduce) { onU(1); if (onD) onD(); return; }
    var start = null;
    raf(function step(ts) {
      if (!running) return;
      if (start === null) start = ts;
      var t = Math.min(1, (ts - start) / ms);
      onU(t);
      if (t < 1) raf(step);
      else if (onD) onD();
    });
  }
  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }
  function lockScroll(on) {
    document.documentElement.classList.toggle('nadare-collapse-locked', !!on);
  }

  /* ---------- palco ---------- */
  function buildStage() {
    ghost = el('div', null, document.body);
    ghost.id = 'nadare-collapse-ghost';
    ghost.setAttribute('aria-hidden', 'true');

    stage = el('div', null, document.body);
    stage.id = 'nadare-collapse-stage';
    stage.setAttribute('role', 'presentation');

    linesBack = el('div', 'nadare-collapse-lines back', stage);
    linesBack.setAttribute('aria-hidden', 'true');

    symbol = el('div', 'nadare-collapse-symbol', stage);
    symbol.setAttribute('aria-hidden', 'true');
    buildSymbolSVG(symbol);

    beamsBox = el('div', 'nadare-collapse-beams', stage);
    beamsBox.setAttribute('aria-hidden', 'true');

    linesFront = el('div', 'nadare-collapse-lines front', stage);
    linesFront.setAttribute('aria-hidden', 'true');

    msg = el('div', 'nadare-collapse-message', stage);
    msg.lang = 'pt-BR';
    var wrap = el('div', 'nadare-collapse-msg-wrap', msg);
    var txt = currentMessageText();
    var real = el('p', 'nadare-collapse-msg-real', wrap);
    real.lang = 'pt-BR';
    real.textContent = txt;
    var g1 = el('p', 'nadare-collapse-msg-ghost g1', wrap);
    g1.setAttribute('aria-hidden', 'true');
    g1.textContent = txt;
    var g2 = el('p', 'nadare-collapse-msg-ghost g2', wrap);
    g2.setAttribute('aria-hidden', 'true');
    g2.textContent = txt;

    var white = el('div', null, stage);
    white.id = 'nadare-collapse-white';
    white.setAttribute('aria-hidden', 'true');

    skipButton = el('button', 'nadare-collapse-skip', stage);
    skipButton.type = 'button';
    skipButton.textContent = 'pular para o epílogo ↓';
    skipButton.addEventListener('click', jumpToEpilogue);
  }

  function buildSymbolSVG(container) {
    var s = svg('svg', { viewBox: '0 0 200 200', role: 'img', 'aria-label': 'Nadare' }, container);
    var g = svg('g', { 'class': 'nadare-collapse-spin' }, s);
    svg('circle', { cx: 100, cy: 100, r: 98, fill: '#ffffff', stroke: '#ffffff', 'stroke-width': 1 }, g);
    svg('path', { d: 'M100 2 a98 98 0 0 1 0 196 a49 49 0 0 1 0 -98 a49 49 0 0 0 0 -98', fill: '#030303' }, g);
    svg('circle', { cx: 100, cy: 51, r: 15, fill: '#030303' }, g);
    svg('circle', { cx: 100, cy: 149, r: 15, fill: '#ffffff' }, g);
    svg('circle', { cx: 100, cy: 100, r: 98, fill: 'none', stroke: '#030303', 'stroke-width': 1.2 }, s);
  }

  /* ---------- perturbação ---------- */
  function startDisturbance() {
    phase = 'disturbance';
    document.documentElement.classList.add('nadare-collapse-disturb');
    if (ghost) ghost.classList.add('is-on');
    later(CFG.disturbance, startMessage);
  }

  /* ---------- sentença ---------- */
  function startMessage() {
    phase = 'message';
    document.documentElement.classList.remove('nadare-collapse-disturb');
    if (ghost) ghost.classList.remove('is-on');
    if (!msg) return;
    msg.classList.add('is-in');
    later(CFG.reduce ? 900 : CFG.d.messageIn + CFG.d.messageHold, function () {
      msg.classList.remove('is-in');
      msg.classList.add('is-out');
      later(CFG.reduce ? 300 : CFG.d.messageOut, function () {
        msg.style.display = 'none';
        startSymbol();
      });
    });
  }

  /* ---------- símbolo ---------- */
  function startSymbol() {
    phase = 'symbol';
    if (!symbol) return;
    symbol.classList.add('is-building');
    tween(CFG.d.symbolBuild, function (t) {
      var e = easeOut(t);
      symbol.style.setProperty('--nadare-reveal', (e * 62).toFixed(2) + '%');
      symbol.style.transform = 'translate(-50%,-50%) scale(' + (0.12 + e * 0.9).toFixed(3) + ')';
      symbol.style.opacity = Math.min(1, e * 1.5).toFixed(3);
    }, function () {
      symbol.style.setProperty('--nadare-reveal', '62%');
      symbol.style.transform = 'translate(-50%,-50%) scale(1)';
      symbol.style.opacity = '1';
      symbol.classList.remove('is-building');
      symbol.classList.add('is-formed');
      later(CFG.reduce ? 350 : CFG.d.symbolHold, startPulses);
    });
  }

  /* ---------- pulsações ---------- */
  function buildBeams() {
    if (!beamsBox) return;
    var n = CFG.reduce ? 0 : 16;
    for (var i = 0; i < n; i++) {
      var b = el('div', 'nadare-collapse-beam', beamsBox);
      var white = i % 2 === 0;
      b.style.setProperty('--ba', (Math.random() * 360).toFixed(1) + 'deg');
      b.style.setProperty('--bc', white ? '#ffffff' : '#030303');
      b.style.setProperty('--bw', (1 + Math.random() * 3).toFixed(1) + 'px');
      b.style.setProperty('--bo', (0.35 + Math.random() * 0.5).toFixed(2));
      b.style.setProperty('--bd', (Math.random() * 2).toFixed(2) + 's');
    }
  }
  function spawnEcho() {
    if (CFG.reduce || !stage) return;
    var e = el('div', 'nadare-collapse-echo', stage);
    var sz = 6 + Math.random() * 12;
    e.style.width = sz + 'vmin';
    e.style.height = sz + 'vmin';
    e.style.left = (Math.random() * 100) + 'vw';
    e.style.top = (Math.random() * 100) + 'vh';
    setTimeout(function () { if (e && e.parentNode) e.remove(); }, 2000);
  }
  function startPulses() {
    phase = 'pulses';
    if (!stage || !symbol) return;
    symbol.style.transform = '';
    symbol.classList.add('is-pulsing');
    el('div', 'nadare-collapse-ripple', stage);
    el('div', 'nadare-collapse-ripple r2', stage);
    el('div', 'nadare-collapse-ripple r3', stage);
    buildBeams();
    if (!CFG.reduce) every(900, spawnEcho);
    later(CFG.reduce ? 500 : CFG.d.pulses, startLines);
  }

  /* ---------- linhas ---------- */
  function spawnLine(container) {
    if (!container) return;
    var ln = el('div', 'nadare-collapse-line', container);
    var front = container === linesFront;
    ln.style.setProperty('--lx', (6 + Math.random() * 88) + 'vw');
    ln.style.setProperty('--lw', (1 + Math.random() * (front ? 3.5 : 2)) + 'px');
    ln.style.setProperty('--lh', (22 + Math.random() * 55) + 'vh');
    ln.style.setProperty('--lo', (0.25 + Math.random() * 0.6).toFixed(2));
    ln.style.setProperty('--lc', Math.random() < 0.5 ? '#ffffff' : '#030303');
    ln.style.setProperty('--lsx', ((Math.random() - 0.5) * 120).toFixed(0) + 'px');
    var dur = 2.2 + Math.random() * 2.4;
    ln.style.setProperty('--ldur', dur + 's');
    ln.style.setProperty('--ldelay', (Math.random() * 0.4).toFixed(2) + 's');
    setTimeout(function () { if (ln && ln.parentNode) ln.remove(); }, (dur + 0.6) * 1000);
  }
  function startLines() {
    phase = 'rising-lines';
    var waves = CFG.reduce ? [[4, 0]] : [[5, 0], [8, 700], [12, 1500], [16, 2500]];
    waves.forEach(function (w) {
      later(w[1], function () {
        for (var i = 0; i < w[0]; i++) {
          spawnLine(Math.random() < 0.55 ? linesBack : linesFront);
        }
      });
    });
    later(CFG.reduce ? 600 : CFG.d.risingLines, startCollapse);
  }

  /* ---------- colapso + clarão ---------- */
  function startCollapse() {
    phase = 'collapse';
    intervals.forEach(clearInterval);
    intervals = [];
    if (!stage) return;
    stage.classList.add('is-collapsing');
    later(CFG.reduce ? 500 : CFG.d.collapse, startWhiteout);
  }
  function startWhiteout() {
    phase = 'whiteout';
    if (!stage) return;
    var white = document.getElementById('nadare-collapse-white');
    stage.classList.add('is-whiteout');
    tween(CFG.reduce ? 300 : CFG.d.whiteout, function (t) {
      var e = easeOut(t);
      if (white) white.style.setProperty('--nadare-wr', (e * 145).toFixed(1) + '%');
    }, function () {
      if (white) white.style.setProperty('--nadare-wr', '160%');
      later(CFG.d.whiteHold, startEpilogue);
    });
  }

  /* ============================================================
     EPÍLOGO — novo estágio antes da página invertida
     ============================================================ */
  function buildEpilogue() {
    if (epilogueBuilt && epilogueNode) return epilogueNode;
    if (!stage) return null;

    var epi = el('div', null, stage);
    epi.id = 'nadare-collapse-epilogue';
    epi.className = 'nadare-collapse-epilogue';
    epi.lang = 'pt-BR';
    epi.setAttribute('role', 'dialog');
    epi.setAttribute('aria-modal', 'true');
    epi.setAttribute('aria-label', 'Epílogo: o mundo invertido');
    epi.tabIndex = -1;

    var visual = el('div', 'nadare-epilogue-visual', epi);
    visual.setAttribute('aria-hidden', 'true');
    var imgwrap = el('div', 'nadare-epilogue-imgwrap', visual);
    function imageLayer(cls) {
      var img = document.createElement('img');
      img.className = 'nadare-epilogue-img ' + cls;
      img.src = CFG.image;
      img.alt = '';
      img.decoding = 'async';
      img.setAttribute('referrerpolicy', 'no-referrer');
      img.setAttribute('aria-hidden', 'true');
      if (cls === 'main') {
        img.addEventListener('error', function () {
          imgwrap.classList.add('is-missing');
        });
      }
      imgwrap.appendChild(img);
      return img;
    }
    imageLayer('main');
    imageLayer('slice s1');
    imageLayer('slice s2');
    imageLayer('slice s3');
    var scan = el('div', 'nadare-epilogue-scanlines', visual);
    scan.setAttribute('aria-hidden', 'true');
    var wash = el('div', 'nadare-epilogue-wash', visual);
    wash.setAttribute('aria-hidden', 'true');
    var grain = el('div', 'nadare-epilogue-grain', visual);
    grain.setAttribute('aria-hidden', 'true');

    var frame = el('div', 'nadare-epilogue-frame', epi);
    frame.setAttribute('aria-hidden', 'true');
    for (var c = 0; c < 4; c++) el('i', null, frame);

    var side = el('div', 'nadare-epilogue-side', epi);
    side.textContent = 'HŌKAI · 崩界 · inversão do registro';

    var content = el('div', 'nadare-epilogue-content', epi);
    var kicker = el('div', 'nadare-epilogue-kicker', content);
    el('span', null, kicker).textContent = 'VII — epílogo';
    el('span', null, kicker).textContent = 'o mundo invertido / registro residual';

    var p = el('p', 'nadare-epilogue-text', content);
    var lines = currentEpilogueLines();
    lines.forEach(function (line, i) {
      var span = el('span', 'line', p);
      span.style.setProperty('--i', i);
      if (/^(e o universo|se inverteu)/.test(line)) {
        span.className += ' muted';
      }
      if (/^e o universo/.test(line)) {
        span.innerHTML = 'e o universo, <em>deixando apenas a mim,</em>';
      } else if (/^se inverteu/.test(line)) {
        var strong = document.createElement('em');
        strong.className = 'inverted';
        strong.textContent = line;
        span.textContent = '';
        span.appendChild(strong);
      } else {
        span.textContent = line;
      }
    });

    var foot = el('div', 'nadare-epilogue-foot', content);
    var index = el('div', 'nadare-epilogue-index', foot);
    index.innerHTML = 'O clarão cessou. O registro não corresponde ao que restou.<br>Silhueta residual · Tentsui / Nadare';
    var next = el('button', 'nadare-epilogue-next', foot);
    next.type = 'button';
    next.innerHTML = '<span>continuar</span><span aria-hidden="true">⟶</span>';
    next.addEventListener('click', finishToInverted);

    var progress = el('div', 'nadare-epilogue-progress', content);
    el('i', null, progress);

    epilogueNode = epi;
    epilogueBuilt = true;
    return epi;
  }

  function startEpilogue() {
    if (!running || !stage) return;
    if (phase === 'epilogue' || phase === 'reload') return;
    clearAll();
    phase = 'epilogue';

    if (msg) msg.style.display = 'none';
    if (ghost) ghost.classList.remove('is-on');
    document.documentElement.classList.remove('nadare-collapse-disturb');
    stage.classList.remove('is-collapsing');
    stage.classList.add('is-epilogue', 'is-whiteout');

    var epi = buildEpilogue();
    if (!epi) { teardown(); return; }

    var hold = CFG.reduce ? 13000 : CFG.d.epilogueHold;
    epi.style.setProperty('--nadare-epilogue-hold', hold + 'ms');

    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        if (epi) {
          epi.classList.add('is-in');
          epi.focus({ preventScroll: true });
        }
      });
    });

    later(hold + 250, finishToInverted);
  }

  function finishToInverted() {
    if (phase === 'reload') return;
    phase = 'reload';
    var next = epilogueNode ? epilogueNode.querySelector('.nadare-epilogue-next') : null;
    if (next) next.disabled = true;

    var ok = writeState({ inverted: true, done: true, page: PAGE, ts: Date.now() });

    /* Ativa imediatamente a classe de transição de saída do epílogo (colapso PB + luz de cobertura) */
    if (epilogueNode) {
      epilogueNode.classList.remove('is-in');
      epilogueNode.classList.add('is-leaving-cinematic');
    }

    if (!ok && HAS_MW) {
      later(CFG.d.epilogueOut, teardown);
      return;
    }

    if (HAS_MW) {
      /* Aplica a inversão no DOM atual antes da recarga para evitar qualquer flash */
      applyInverted(true);
      /* No MediaWiki, preserva a recarga original com o palco cobrindo tudo */
      later(850, function () {
        running = false;
        try { location.reload(); } catch (e) { location.href = location.href; }
      });
      return;
    }

    /* Demonstração independente: inverte a página na própria sessão. */
    later(400, function () {
      applyInverted(true);
    });

    later(850, function () {
      if (stage) {
        stage.style.transition = 'opacity .65s ease';
        stage.style.opacity = '0';
      }
      later(700, teardown);
    });
  }

  function jumpToEpilogue() {
    if (!running || phase === 'epilogue' || phase === 'reload') return;
    clearAll();
    if (msg) msg.style.display = 'none';
    if (ghost) ghost.classList.remove('is-on');
    if (stage) {
      stage.classList.remove('is-collapsing');
      stage.classList.add('is-whiteout');
    }
    startEpilogue();
  }

  /* ---------- desmontagem ---------- */
  function teardown() {
    running = false;
    phase = 'idle';
    clearAll();
    document.documentElement.classList.remove('nadare-collapse-disturb');
    lockScroll(false);
    if (seqKeyHandler) {
      document.removeEventListener('keydown', seqKeyHandler, true);
      seqKeyHandler = null;
    }
    if (stage && stage.parentNode) stage.remove();
    if (ghost && ghost.parentNode) ghost.remove();
    stage = ghost = symbol = beamsBox = linesBack = linesFront = msg = null;
    epilogueNode = null;
    epilogueBuilt = false;
    skipButton = null;
    var trig = document.querySelectorAll('.nadare-collapse-trigger');
    Array.prototype.forEach.call(trig, function (t) { t.removeAttribute('aria-disabled'); });
  }

  function abort() {
    if (!running || phase === 'reload') return;
    if (stage) {
      stage.style.transition = 'opacity .25s ease';
      stage.style.opacity = '0';
    }
    later(280, teardown);
  }

  /* ---------- ativação ---------- */
  function activate(opts) {
    if (running) return;
    var st = readState();
    if (st && st.inverted) return;
    preloadEpilogueImage();
    running = true;
    phase = 'absence';
    var triggers = document.querySelectorAll('.nadare-collapse-trigger');
    Array.prototype.forEach.call(triggers, function (t) { t.setAttribute('aria-disabled', 'true'); });
    lockScroll(true);
    buildStage();
    requestAnimationFrame(function () { if (stage) stage.classList.add('is-on'); });
    seqKeyHandler = function (e) {
      if (e.key === 'Escape' || e.key === 'Esc') {
        e.preventDefault();
        abort();
      }
    };
    document.addEventListener('keydown', seqKeyHandler, true);

    if (opts && opts.epilogue) {
      later(450, startEpilogue);
      return;
    }
    later(CFG.d.absence, startDisturbance);
  }

  /* ============================================================
     LIGAÇÕES E INICIALIZAÇÃO
     ============================================================ */
  function bindTrigger(node) {
    if (!node || node.dataset.nadareBound) return;
    node.dataset.nadareBound = '1';
    node.addEventListener('click', function (e) {
      e.preventDefault();
      activate();
    });
    node.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
        e.preventDefault();
        activate();
      }
    });
  }
  function scanTriggers() {
    var list = document.querySelectorAll('.nadare-collapse-trigger');
    Array.prototype.forEach.call(list, bindTrigger);
  }
  function scanEpiloguePreviews() {
    var list = document.querySelectorAll('[data-nadare-collapse-preview]');
    Array.prototype.forEach.call(list, function (node) {
      if (node.dataset.nadarePreviewBound) return;
      node.dataset.nadarePreviewBound = '1';
      node.addEventListener('click', function (e) {
        e.preventDefault();
        activate({ epilogue: true });
      });
    });
  }

  function init() {
    handleUrlReset();
    ensureSource();
    applyInverted();
    scanTriggers();
    scanEpiloguePreviews();
    preloadEpilogueImage();
  }

  if (!window.__nadareCollapseHooked) {
    window.__nadareCollapseHooked = true;
    if (HAS_MW && mw.hook) {
      mw.hook('wikipage.content').add(function () {
        ensureSource();
        scanTriggers();
        scanEpiloguePreviews();
        applyInverted();
      });
    }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
/* === NADARE COLLAPSE :: FIM === */

/* =====================================================================
   SOLO LEVELING — PLAYER SYSTEM  ·  JavaScript (vanilla, ES5)
   Destino (Fandom, desktop): MediaWiki:Common.js  ou  MediaWiki:Fandomdesktop.js
   (para testar só na sua conta: User:SeuNome/common.js)

   O que faz:
     1. Ativa SOMENTE na página-alvo (mw.config.get('wgPageName')).
     2. Mostra a sequência de abertura do Sistema (camada independente sobre o artigo).
     3. Intercepta navegações reais que saem da página e pede confirmação.
     4. Guarda a preferência "Não mostrar essa janela novamente." para [SIM] e [NÃO].

   Princípios de tradução do navegador:
     - Todo texto é um único nó de texto comum dentro de um elemento semântico.
     - NUNCA se cria um elemento por letra; NUNCA se reescreve texto depois de criado.
     - As mensagens já existem no DOM antes de aparecerem; só atributos/classes mudam.
     - Sem translate="no", sem .notranslate, sem canvas/SVG/iframe/Shadow DOM com texto.
   ===================================================================== */
(function (window, document) {
  'use strict';

  /* ------------------------------------------------------------------
     CONFIGURAÇÃO
     ------------------------------------------------------------------ */
  var CONFIG = {
    targetPage: 'Blog_de_usuário:Leon_e_Panqueca/Sung_Jin-Woo_(Light_Novel)',
    storageKey: 'soloLevelingSystem_navigationWarningDisabled',
    lang: 'pt-BR',

    // tempo de leitura da 2ª mensagem antes do fechamento automático
    holdAfterSecondMessageMs: 2600,
    // pausa entre a saída da 1ª mensagem e a entrada da 2ª
    gapBetweenMessagesMs: 150,
    // proteção contra Enter "fantasma"/auto-repeat logo após abrir a confirmação
    confirmInputGraceMs: 450,

    // 'after-animation' (padrão, conforme especificado): a aba nova só abre depois da animação.
    // 'immediate': abre abas novas no clique em [SIM] (use se algum navegador bloquear pop-ups).
    newTabStrategy: 'after-animation',

    text: {
      title: 'SISTEMA',
      subtitleIntro: 'NOTIFICAÇÃO',
      subtitleConfirm: 'CONFIRMAÇÃO',
      welcomeNamed: function (name) { return 'Seja Bem-Vindo, Jogador ' + name + '.'; },
      welcomeAnonymous: 'Seja Bem-Vindo, Jogador.',
      enter: '[ ENTER ]',
      second: 'A seguir, aqui estão as informações de seus status e capacidades de hoje.',
      confirm: 'Este redirecionamento o levará para fora de sua janela de informações pessoais. Deseja prosseguir?',
      yes: '[SIM]',
      no: '[NÃO]',
      dontShow: 'Não mostrar essa janela novamente.'
    }
  };

  /* ------------------------------------------------------------------
     Guarda contra execução duplicada (Common.js + Fandomdesktop.js, etc.)
     ------------------------------------------------------------------ */
  if (window.SoloLevelingSystem) { return; }

  var docEl = document.documentElement;

  /* ------------------------------------------------------------------
     Estado interno
     ------------------------------------------------------------------ */
  var started = false;
  var globalListeners = [];
  var lockCount = 0;
  var lockX = 0;
  var lockY = 0;
  var bypassNavigation = false;
  var memorySuppressed = false;

  var intro = null;    // { root, panel, msg1, msg2, enter, phase, timers, prevFocus }
  var confirmUi = null; // { root, panel, msg, yes, no, check, state, dest, busy, openedAt, prevFocus }

  /* ------------------------------------------------------------------
     Utilitários
     ------------------------------------------------------------------ */
  function log(err) {
    if (window.console && console.warn) { console.warn('[SoloLevelingSystem]', err); }
  }

  function listen(target, type, fn, opts) {
    target.addEventListener(type, fn, opts);
    globalListeners.push({ t: target, y: type, f: fn, o: opts });
  }

  function removeGlobalListeners() {
    var i, l;
    for (i = 0; i < globalListeners.length; i++) {
      l = globalListeners[i];
      l.t.removeEventListener(l.y, l.f, l.o);
    }
    globalListeners = [];
  }

  /** Cria um elemento. O texto vai como UM único nó de texto. */
  function h(tag, className, attrs, text) {
    var n = document.createElement(tag);
    var k;
    if (className) { n.className = className; }
    if (attrs) {
      for (k in attrs) {
        if (Object.prototype.hasOwnProperty.call(attrs, k) && attrs[k] !== null) {
          n.setAttribute(k, attrs[k]);
        }
      }
    }
    if (text !== undefined && text !== null) { n.textContent = text; }
    return n;
  }
  function deco(tag, className, attrs) {
    var a = attrs || {};
    a['aria-hidden'] = 'true';
    return h(tag, className, a);
  }

  function reducedMotion() {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  /** Duração total da linha do tempo (ms), lida de --sls-k no CSS. */
  function timelineMs(root) {
    var k = parseFloat(window.getComputedStyle(root).getPropertyValue('--sls-k'));
    if (!isFinite(k) || k <= 0) { k = 1; }
    return Math.round(k * 2000);
  }

  /** Maior (duração+atraso) de transição do elemento, em ms. */
  function transitionMs(el) {
    var cs = window.getComputedStyle(el);
    function toMs(list) {
      return String(list).split(',').map(function (v) {
        v = v.trim();
        return v.indexOf('ms') > -1 ? parseFloat(v) : parseFloat(v) * 1000;
      });
    }
    var d = toMs(cs.transitionDuration);
    var dl = toMs(cs.transitionDelay);
    var max = 0;
    for (var i = 0; i < d.length; i++) {
      var t = (d[i] || 0) + (dl[i % dl.length] || 0);
      if (t > max) { max = t; }
    }
    return max;
  }

  /** Executa cb quando a animação do próprio elemento terminar (com plano B por timeout). */
  function afterAnimation(el, fallbackMs, cb, bag) {
    var finished = false;
    var timer = null;
    function done() {
      if (finished) { return; }
      finished = true;
      clearTimeout(timer);
      el.removeEventListener('animationend', onEnd);
      el.removeEventListener('animationcancel', onEnd);
      cb();
    }
    function onEnd(e) { if (e.target === el) { done(); } }
    el.addEventListener('animationend', onEnd);
    el.addEventListener('animationcancel', onEnd);
    timer = setTimeout(done, fallbackMs);
    if (bag) { bag.push(timer); }
    // Se o navegador não está animando nada (animações desativadas), não esperar à toa
    if (window.getComputedStyle(el).animationName === 'none') {
      setTimeout(done, 30);
    }
  }

  /** Executa cb quando a transição terminar (com plano B por timeout). */
  function afterTransition(el, cb, bag) {
    var finished = false;
    var timer = null;
    function done() {
      if (finished) { return; }
      finished = true;
      clearTimeout(timer);
      el.removeEventListener('transitionend', onEnd);
      cb();
    }
    function onEnd(e) { if (e.target === el && e.propertyName === 'opacity') { done(); } }
    el.addEventListener('transitionend', onEnd);
    timer = setTimeout(done, transitionMs(el) + 250);
    if (bag) { bag.push(timer); }
  }

  function later(bag, fn, ms) {
    var id = setTimeout(fn, ms);
    bag.push(id);
    return id;
  }
  function clearTimers(bag) {
    while (bag.length) { clearTimeout(bag.pop()); }
  }

  /* ------------------------------------------------------------------
     Página-alvo e usuário
     ------------------------------------------------------------------ */
  function mwConfig(key) {
    try {
      if (window.mw && window.mw.config && typeof window.mw.config.get === 'function') {
        return window.mw.config.get(key);
      }
    } catch (e) { /* ignore */ }
    return null;
  }

  function normalizeTitle(s) {
    s = String(s || '');
    try { s = decodeURIComponent(s); } catch (e) { /* título já decodificado */ }
    s = s.replace(/_/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
    return s.normalize ? s.normalize('NFC') : s;
  }

  function isTargetPage() {
    var current = mwConfig('wgPageName');
    return !!current && normalizeTitle(current) === normalizeTitle(CONFIG.targetPage);
  }

  /** Sempre o visitante ATUAL — nunca o autor do post. */
  function currentUserName() {
    var n = mwConfig('wgUserName');
    return (typeof n === 'string' && n.replace(/\s+/g, '') !== '') ? n.trim() : null;
  }

  /**
   * Correção de idioma limitada ao contêiner do artigo: só mexe se o idioma
   * efetivo herdado NÃO for português. Não altera <html>, nem texto, nem
   * elementos aninhados que já tenham seu próprio lang.
   */
  function ensureArticleLanguage() {
    var node = document.querySelector('#mw-content-text .mw-parser-output') ||
               document.querySelector('.mw-parser-output');
    if (!node || !node.closest) { return; }
    var holder = node.closest('[lang]');
    var effective = holder ? (holder.getAttribute('lang') || '') : '';
    if (!/^pt(\b|-|_)/i.test(effective)) {
      node.setAttribute('lang', CONFIG.lang);
      node.setAttribute('data-sls-lang', 'scoped');
    }
  }

  /* ------------------------------------------------------------------
     Bloqueio de rolagem (contador compartilhado por intro e confirmação)
     ------------------------------------------------------------------ */
  function keepScroll() {
    if (lockCount > 0 && (window.pageXOffset !== lockX || window.pageYOffset !== lockY)) {
      window.scrollTo(lockX, lockY);
    }
  }
  function lockPage() {
    lockCount++;
    if (lockCount > 1) { return; }
    lockX = window.pageXOffset;
    lockY = window.pageYOffset;
    var sbw = Math.max(0, window.innerWidth - docEl.clientWidth);
    docEl.style.setProperty('--sls-sbw', sbw + 'px');
    docEl.classList.add('sls-locked');
    window.addEventListener('scroll', keepScroll, { passive: true });
  }
  function unlockPage() {
    if (lockCount === 0) { return; }
    lockCount--;
    if (lockCount > 0) { return; }
    window.removeEventListener('scroll', keepScroll);
    docEl.classList.remove('sls-locked');
    docEl.style.removeProperty('--sls-sbw');
    if (window.pageXOffset !== lockX || window.pageYOffset !== lockY) {
      window.scrollTo(lockX, lockY);
    }
  }

  /** Impede rolagem por roda/toque fora do conteúdo rolável do painel. */
  function blockScroll(e) {
    var content = e.target && e.target.closest ? e.target.closest('.sls-content') : null;
    if (content && content.scrollHeight > content.clientHeight + 1) { return; }
    if (e.cancelable) { e.preventDefault(); }
  }

  /* ------------------------------------------------------------------
     Construção do DOM (texto = nós de texto comuns; decoração = aria-hidden)
     ------------------------------------------------------------------ */
  function buildParticles() {
    var wrap = deco('div', 'sls-particles');
    var i, x, y, s, d, dl;
    for (i = 0; i < 16; i++) {
      // pseudo-aleatório determinístico (sem Math.random → resultado estável)
      x = (i * 37 + 11) % 97;
      y = (i * 53 + 7) % 91;
      s = (i % 3 === 0) ? 3 : 2;
      d = 4 + (i % 5);
      dl = ((i * 7) % 11) / 4;
      wrap.appendChild(deco('i', 'sls-dot', {
        style: '--x:' + x + '%;--y:' + y + '%;--s:' + s + 'px;--d:' + d + 's;--dl:' + dl + 's'
      }));
    }
    return wrap;
  }

  function buildShell(kind, id, subtitle) {
    var root = h('div', 'sls-root sls-root--' + kind, {
      id: id,
      lang: CONFIG.lang,
      'data-state': kind === 'intro' ? 'opening' : 'idle'
    });
    var backdrop = deco('div', 'sls-backdrop');

    var panel = h('div', 'sls-panel', {
      role: 'dialog',
      'aria-modal': 'true',
      'aria-labelledby': id + '-title',
      tabindex: '-1'
    });

    var frame = deco('div', 'sls-frame');
    frame.appendChild(deco('div', 'sls-inner'));
    frame.appendChild(deco('div', 'sls-trace'));
    frame.appendChild(deco('div', 'sls-edge sls-edge--t'));
    frame.appendChild(deco('div', 'sls-edge sls-edge--r'));
    frame.appendChild(deco('div', 'sls-edge sls-edge--b'));
    frame.appendChild(deco('div', 'sls-edge sls-edge--l'));
    frame.appendChild(deco('div', 'sls-corner sls-corner--tl'));
    frame.appendChild(deco('div', 'sls-corner sls-corner--tr'));
    frame.appendChild(deco('div', 'sls-corner sls-corner--bl'));
    frame.appendChild(deco('div', 'sls-corner sls-corner--br'));

    var content = h('div', 'sls-content');
    var head = h('header', 'sls-head');
    head.appendChild(deco('span', 'sls-head__icon'));
    var headText = h('div', 'sls-head__text');
    headText.appendChild(h('h2', 'sls-title', { id: id + '-title' }, CONFIG.text.title));
    headText.appendChild(h('p', 'sls-sub', null, subtitle));
    head.appendChild(headText);
    content.appendChild(head);

    panel.appendChild(frame);
    panel.appendChild(deco('div', 'sls-holo'));
    panel.appendChild(buildParticles());
    panel.appendChild(deco('div', 'sls-scan'));
    panel.appendChild(content);

    root.appendChild(backdrop);
    root.appendChild(panel);

    // rolagem/toque bloqueados na camada do Sistema (não-passivo de propósito)
    root.addEventListener('wheel', blockScroll, { passive: false });
    root.addEventListener('touchmove', blockScroll, { passive: false });

    return { root: root, panel: panel, content: content, backdrop: backdrop };
  }

  function buildIntro() {
    var name = currentUserName();
    var shell = buildShell('intro', 'sls-system', CONFIG.text.subtitleIntro);

    var body = h('div', 'sls-body', { 'aria-live': 'polite' });
    // Frase completa em UM nó de texto, com o nome do visitante dentro da frase.
    var msg1 = h('p', 'sls-msg', { 'data-show': 'false', 'aria-hidden': 'true' },
      name ? CONFIG.text.welcomeNamed(name) : CONFIG.text.welcomeAnonymous);
    var msg2 = h('p', 'sls-msg', { 'data-show': 'false', 'aria-hidden': 'true' }, CONFIG.text.second);
    body.appendChild(msg1);
    body.appendChild(msg2);

    var foot = h('footer', 'sls-foot sls-foot--intro');
    var enter = h('button', 'sls-cmd sls-enter', { type: 'button', 'data-show': 'false', disabled: 'disabled' }, CONFIG.text.enter);
    foot.appendChild(enter);

    shell.content.appendChild(body);
    shell.content.appendChild(foot);

    return {
      root: shell.root, panel: shell.panel, backdrop: shell.backdrop,
      msg1: msg1, msg2: msg2, enter: enter,
      phase: 'opening', timers: [], prevFocus: null
    };
  }

  function buildConfirm() {
    var shell = buildShell('confirm', 'sls-confirm', CONFIG.text.subtitleConfirm);
    shell.root.setAttribute('aria-hidden', 'true');
    if ('inert' in shell.root) { shell.root.inert = true; }

    var body = h('div', 'sls-body');
    var msg = h('p', 'sls-msg', { 'data-show': 'false' }, CONFIG.text.confirm);
    body.appendChild(msg);

    var foot = h('footer', 'sls-foot');
    var actions = h('div', 'sls-actions');
    var yes = h('button', 'sls-cmd sls-yes', { type: 'button', disabled: 'disabled' }, CONFIG.text.yes);
    var no = h('button', 'sls-cmd sls-no', { type: 'button', disabled: 'disabled' }, CONFIG.text.no);
    actions.appendChild(yes);
    actions.appendChild(no);

    var label = h('label', 'sls-check');
    var check = h('input', 'sls-check__input', { type: 'checkbox', id: 'sls-confirm-check', disabled: 'disabled' });
    label.appendChild(check);
    label.appendChild(deco('span', 'sls-check__box'));
    label.appendChild(h('span', 'sls-check__text', null, CONFIG.text.dontShow));

    foot.appendChild(actions);
    foot.appendChild(label);

    shell.content.appendChild(body);
    shell.content.appendChild(foot);

    var ui = {
      root: shell.root, panel: shell.panel, backdrop: shell.backdrop,
      msg: msg, yes: yes, no: no, check: check,
      state: 'idle', dest: null, busy: false, openedAt: 0, prevFocus: null, timers: []
    };

    yes.addEventListener('click', function () { chooseConfirm('yes'); });
    no.addEventListener('click', function () { chooseConfirm('no'); });
    return ui;
  }

  function setControls(ui, enabled) {
    var list = ui.root.querySelectorAll('button, input');
    for (var i = 0; i < list.length; i++) {
      if (enabled) { list[i].removeAttribute('disabled'); } else { list[i].setAttribute('disabled', 'disabled'); }
    }
  }

  function focusSafe(el) {
    if (!el || !el.focus) { return; }
    try { el.focus({ preventScroll: true }); } catch (e) { el.focus(); }
  }

  /* ------------------------------------------------------------------
     SEQUÊNCIA INICIAL
     ------------------------------------------------------------------ */
  function startIntro() {
    if (intro || document.getElementById('sls-system')) { return; }
    intro = buildIntro();
    var ui = intro;

    ui.prevFocus = document.activeElement;
    lockPage();
    document.body.appendChild(ui.root);
    focusSafe(ui.panel);

    // Fim da ABERTURA = fim da animação do painel (plano B: linha do tempo + margem)
    afterAnimation(ui.panel, timelineMs(ui.root) + 800, function () {
      if (!intro || intro !== ui) { return; }
      ui.root.setAttribute('data-state', 'open');
      ui.phase = 'message1';
      showMessage(ui.msg1, function () {
        if (intro !== ui) { return; }
        ui.phase = 'await';
        ui.enter.removeAttribute('disabled');
        ui.enter.setAttribute('data-show', 'true');
        focusSafe(ui.enter);
      });
    }, ui.timers);

    ui.enter.addEventListener('click', advanceIntro);
  }

  function showMessage(el, cb) {
    el.removeAttribute('aria-hidden');
    // força o estado inicial a ser calculado antes de ligar a transição
    void el.offsetWidth;
    el.setAttribute('data-show', 'true');
    afterTransition(el, function () { if (cb) { cb(); } }, intro ? intro.timers : null);
  }

  function advanceIntro() {
    var ui = intro;
    if (!ui || ui.phase !== 'await') { return; }
    ui.phase = 'message2';

    ui.enter.setAttribute('data-show', 'false');
    ui.enter.setAttribute('disabled', 'disabled');
    focusSafe(ui.panel);

    ui.msg1.setAttribute('data-show', 'out');
    ui.msg1.setAttribute('aria-hidden', 'true');

    afterTransition(ui.msg1, function () {
      if (intro !== ui) { return; }
      later(ui.timers, function () {
        if (intro !== ui) { return; }
        showMessage(ui.msg2, function () {
          if (intro !== ui) { return; }
          ui.phase = 'hold';
          later(ui.timers, function () { closeIntro(); }, CONFIG.holdAfterSecondMessageMs);
        });
      }, CONFIG.gapBetweenMessagesMs);
    }, ui.timers);
  }

  function closeIntro() {
    var ui = intro;
    if (!ui || ui.phase === 'closing') { return; }
    ui.phase = 'closing';
    ui.root.setAttribute('data-state', 'closing');

    // Fim do FECHAMENTO = fim da animação do fundo (é a última a terminar)
    afterAnimation(ui.backdrop, timelineMs(ui.root) + 800, function () {
      finishIntro(ui);
    }, ui.timers);
  }

  function finishIntro(ui) {
    if (intro !== ui) { return; }
    clearTimers(ui.timers);
    if (ui.root.parentNode) { ui.root.parentNode.removeChild(ui.root); }
    intro = null;
    unlockPage();
    if (ui.prevFocus && document.contains(ui.prevFocus)) { focusSafe(ui.prevFocus); }
  }

  /* ------------------------------------------------------------------
     PERSISTÊNCIA DA PREFERÊNCIA
     localStorage → cookie → memória (esta última só dura até recarregar)
     ------------------------------------------------------------------ */
  function cookieGet() {
    try {
      var m = document.cookie.match(new RegExp('(?:^|; )' + CONFIG.storageKey + '=([^;]*)'));
      return m ? decodeURIComponent(m[1]) : null;
    } catch (e) { return null; }
  }
  function cookieSet() {
    try {
      document.cookie = CONFIG.storageKey + '=1; max-age=31536000; path=/; SameSite=Lax';
    } catch (e) { /* ignore */ }
  }

  function isSuppressed() {
    try {
      if (window.localStorage && window.localStorage.getItem(CONFIG.storageKey) === '1') { return true; }
    } catch (e) { /* localStorage indisponível */ }
    if (cookieGet() === '1') { return true; }
    return memorySuppressed;
  }

  function saveSuppressed() {
    var ok = false;
    try {
      window.localStorage.setItem(CONFIG.storageKey, '1');
      ok = window.localStorage.getItem(CONFIG.storageKey) === '1';
    } catch (e) { ok = false; }
    if (!ok) { cookieSet(); }          // plano B: cookie do navegador
    memorySuppressed = true;           // último recurso: vale até a página recarregar
  }

  function clearSuppressed() {
    memorySuppressed = false;
    try { window.localStorage.removeItem(CONFIG.storageKey); } catch (e) { /* ignore */ }
    try { document.cookie = CONFIG.storageKey + '=; max-age=0; path=/'; } catch (e2) { /* ignore */ }
  }

  /* ------------------------------------------------------------------
     CONFIRMAÇÃO DE NAVEGAÇÃO
     ------------------------------------------------------------------ */
  function openConfirm(dest) {
    if (!confirmUi) { confirmUi = buildConfirm(); document.body.appendChild(confirmUi.root); }
    var ui = confirmUi;
    if (ui.state !== 'idle') { return; }

    ui.dest = dest;
    ui.busy = false;
    ui.check.checked = false;
    ui.msg.setAttribute('data-show', 'false');
    ui.prevFocus = document.activeElement;
    ui.openedAt = Date.now();
    ui.state = 'opening';

    ui.root.removeAttribute('aria-hidden');
    if ('inert' in ui.root) { ui.root.inert = false; }
    lockPage();
    ui.root.setAttribute('data-state', 'opening');
    focusSafe(ui.panel);

    afterAnimation(ui.panel, timelineMs(ui.root) + 800, function () {
      if (confirmUi !== ui || ui.state !== 'opening') { return; }
      ui.state = 'open';
      ui.root.setAttribute('data-state', 'open');
      setControls(ui, true);
      ui.msg.setAttribute('data-show', 'true');
      focusSafe(ui.no); // foco no comando seguro ([NÃO])
    }, ui.timers);
  }

  /** answer: 'yes' | 'no' | 'esc'. A preferência vale para 'yes' E 'no'. */
  function chooseConfirm(answer) {
    var ui = confirmUi;
    if (!ui || ui.state !== 'open' || ui.busy) { return; }
    if (answer !== 'esc' && Date.now() - ui.openedAt < CONFIG.confirmInputGraceMs) { return; }
    ui.busy = true;

    // 1) salvar a preferência ANTES de qualquer outra coisa — para [SIM] e para [NÃO]
    var remember = (answer === 'yes' || answer === 'no') && ui.check.checked;
    if (remember) { saveSuppressed(); }

    var dest = ui.dest;
    var navigatedEarly = false;
    if (answer === 'yes' && dest.newTab && CONFIG.newTabStrategy === 'immediate') {
      navigatedEarly = true;
      performNavigation(dest);
    }

    // 2) fechar com a animação completa
    ui.state = 'closing';
    setControls(ui, false);
    focusSafe(ui.panel);
    ui.root.setAttribute('data-state', 'closing');

    afterAnimation(ui.backdrop, timelineMs(ui.root) + 800, function () {
      // 3) só agora: voltar ao ocioso, liberar a página e (se [SIM]) navegar
      ui.state = 'idle';
      ui.root.setAttribute('data-state', 'idle');
      ui.root.setAttribute('aria-hidden', 'true');
      if ('inert' in ui.root) { ui.root.inert = true; }
      ui.msg.setAttribute('data-show', 'false');
      ui.check.checked = false;
      ui.dest = null;
      clearTimers(ui.timers);
      unlockPage();
      if (ui.prevFocus && document.contains(ui.prevFocus)) { focusSafe(ui.prevFocus); }

      if (remember) { destroyConfirm(); }   // preferência ativa → o painel deixa de existir
      if (answer === 'yes' && !navigatedEarly) { performNavigation(dest); }
    }, ui.timers);
  }

  function destroyConfirm() {
    if (!confirmUi) { return; }
    clearTimers(confirmUi.timers);
    if (confirmUi.root.parentNode) { confirmUi.root.parentNode.removeChild(confirmUi.root); }
    confirmUi = null;
  }

  /** Reexecuta a navegação com um <a> temporário que preserva href/target/rel/download. */
  function performNavigation(dest) {
    var a = document.createElement('a');
    a.href = dest.url;
    if (dest.target) { a.target = dest.target; } else if (dest.newTab) { a.target = '_blank'; }
    if (dest.rel) { a.rel = dest.rel; }
    if (dest.download !== null) { a.setAttribute('download', dest.download); }
    a.style.display = 'none';
    document.body.appendChild(a);
    bypassNavigation = true;
    try { a.click(); } finally { bypassNavigation = false; }
    setTimeout(function () { if (a.parentNode) { a.parentNode.removeChild(a); } }, 0);
  }

  /* ------------------------------------------------------------------
     INTERCEPTAÇÃO DE LINKS
     ------------------------------------------------------------------ */
  function findLink(target) {
    if (!target || !target.closest) { return null; }
    return target.closest('a[href], area[href]');
  }

  /** Retorna os dados do destino se for uma navegação real para fora da página; senão null. */
  function describeNavigation(link, e) {
    if (link.closest && link.closest('.sls-root')) { return null; }
    var url;
    try { url = new URL(link.href, window.location.href); } catch (err) { return null; }
    if (url.protocol !== 'http:' && url.protocol !== 'https:') { return null; }

    var here = window.location;
    // mesmo documento (âncoras, sumário, citações, link para a própria página)
    if (url.origin === here.origin && url.pathname === here.pathname && url.search === here.search) {
      return null;
    }

    var target = link.getAttribute('target') || '';
    var framed = target !== '' && target !== '_self' && target !== '_top' && target !== '_parent';
    var modifier = !!(e.ctrlKey || e.metaKey || e.shiftKey) || e.button === 1;

    return {
      url: url.href,
      target: framed ? target : '',
      newTab: framed || modifier,
      rel: link.getAttribute('rel') || '',
      download: link.hasAttribute('download') ? (link.getAttribute('download') || '') : null
    };
  }

  function onLinkActivation(e) {
    if (bypassNavigation) { return; }
    if (e.type === 'click' && e.button !== 0) { return; }
    if (e.type === 'auxclick' && e.button !== 1) { return; }
    // Se algum componente do Fandom (tabber, lightbox, menus) já tratou o clique,
    // não é uma navegação real: não interferir.
    if (e.defaultPrevented) { return; }

    var link = findLink(e.target);
    if (!link) { return; }
    var dest = describeNavigation(link, e);
    if (!dest) { return; }

    // Sequência do Sistema ou confirmação em andamento: nenhuma navegação passa.
    if (intro || (confirmUi && confirmUi.state !== 'idle')) {
      e.preventDefault();
      return;
    }

    // Preferência salva → não criar painel, não atrasar, deixar o navegador seguir.
    if (isSuppressed()) { return; }

    e.preventDefault();
    openConfirm(dest);
  }

  /* ------------------------------------------------------------------
     TECLADO E FOCO
     ------------------------------------------------------------------ */
  function activeUi() {
    if (confirmUi && confirmUi.state !== 'idle') { return confirmUi; }
    return intro;
  }

  function focusables(ui) {
    return Array.prototype.slice.call(ui.root.querySelectorAll('button:not([disabled]), input:not([disabled])'));
  }

  function onKeydown(e) {
    var ui = activeUi();
    if (!ui) { return; }

    if (e.key === 'Tab') {
      var items = focusables(ui);
      if (!items.length) { e.preventDefault(); focusSafe(ui.panel); return; }
      var first = items[0];
      var last = items[items.length - 1];
      var active = document.activeElement;
      if (e.shiftKey && (active === first || active === ui.panel || !ui.root.contains(active))) {
        e.preventDefault(); focusSafe(last);
      } else if (!e.shiftKey && (active === last || !ui.root.contains(active))) {
        e.preventDefault(); focusSafe(first);
      }
      return;
    }

    if (ui === intro && (e.key === 'Enter')) {
      e.preventDefault();
      e.stopPropagation();
      if (!e.repeat) { advanceIntro(); }
      return;
    }

    if (ui === confirmUi && ui.state === 'open') {
      if (e.key === 'Escape' || e.key === 'Esc') {
        e.preventDefault(); e.stopPropagation(); chooseConfirm('esc');
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        focusSafe(document.activeElement === ui.yes ? ui.no : ui.yes);
      }
    }
  }

  function onFocusIn(e) {
    var ui = activeUi();
    if (!ui || ui.root.contains(e.target)) { return; }
    var items = focusables(ui);
    focusSafe(items.length ? items[0] : ui.panel);
  }

  function onStorage(e) {
    if (e.key === CONFIG.storageKey && e.newValue === '1' && confirmUi && confirmUi.state === 'idle') {
      destroyConfirm();
    }
  }

  /* ------------------------------------------------------------------
     CICLO DE VIDA
     ------------------------------------------------------------------ */
  function start() {
    if (started) { return false; }
    if (!isTargetPage() || !document.body) { return false; }
    started = true;
    try {
      ensureArticleLanguage();

      listen(window, 'click', onLinkActivation, false);       // bolha na janela: roda DEPOIS dos
      listen(window, 'auxclick', onLinkActivation, false);    // componentes do Fandom
      listen(document, 'keydown', onKeydown, true);
      listen(document, 'focusin', onFocusIn, true);
      listen(window, 'storage', onStorage, false);

      if (!isSuppressed()) {
        confirmUi = buildConfirm();
        document.body.appendChild(confirmUi.root);
      }
      startIntro();
    } catch (err) {
      log(err);
      destroy();
      return false;
    }
    return true;
  }

  function destroy() {
    removeGlobalListeners();
    if (intro) {
      clearTimers(intro.timers);
      if (intro.root.parentNode) { intro.root.parentNode.removeChild(intro.root); }
      intro = null;
    }
    destroyConfirm();
    while (lockCount > 0) { unlockPage(); }
    started = false;
  }

  function replay() {
    destroy();
    return start();
  }

  window.SoloLevelingSystem = {
    version: '1.0.0',
    start: start,
    destroy: destroy,
    replay: replay,
    isSuppressed: isSuppressed,
    clearSuppression: clearSuppressed,
    isReducedMotion: reducedMotion
  };

  function ready(fn) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', fn, { once: true });
    } else {
      fn();
    }
  }
  ready(start);

}(window, document));
/* Fim SL Sistema */

/* =====================================================================
   INVOCAÇÃO DE MAHORAGA — MediaWiki:Common.js
   ES5 puro (o validador de JS da Fandom não aceita arrow functions,
   template strings, let, async/await). Sem bibliotecas externas.
   O código só “acorda” se existir um elemento .mh-wheel na página.
   ===================================================================== */
(function () {
  'use strict';
  if (window.MahoragaRitual) { return; }

  /* ------------------------------------------------------------------
     RECURSOS (exatamente os três arquivos indicados)
     ------------------------------------------------------------------ */
  var URL_GIF = 'https://static.wikia.nocookie.net/animeverso/images/9/90/Skjeyz5p0z2c1.gif/revision/latest?cb=20261203191548&path-prefix=pt-br';
  var URL_A1 = 'https://static.wikia.nocookie.net/animeverso/images/6/68/VID_20261203_154802.mp3/revision/latest?cb=20261203191346&path-prefix=pt-br';
  var URL_A2 = 'https://static.wikia.nocookie.net/animeverso/images/f/fc/VID_20261203_153840.mp3/revision/latest?cb=20261203191337&path-prefix=pt-br';

  /* ------------------------------------------------------------------
     MARCAÇÕES VERIFICADAS (análise dos MP3 originais, não estimativas)
     ------------------------------------------------------------------
     Áudio 1 — 12,167 s. Canto em japonês (transcrição com timestamps):
       0,30–0,70  pancada de abertura (sem voz)
       2,20 fu · 2,68 ru · 2,84 be             → 布瑠部  Furube
       4,06 yu · 4,26 ra · 4,46 yu · 4,62 ra   → 由良由良 Yurayura
       4,82–7,00  ya-tsu-ka-no-tsu-ru-ni       → 八握剣 (Espada de Oito Punhos)
       ~7,90–9,40 i-kai · shō-gun              → 異戒神将 (General Divino dos Preceitos Divergentes)
       10,2–11,3  ma-ho-ra-ga (pico em 10,90)  → Mahoraga
     ENV1: envelope RMS normalizado (0–99), passo de 50 ms.                */
  var DUR1 = 12.167;
  var ENV1 = [0,3,6,7,6,6,10,18,25,30,29,24,20,15,12,10,10,9,8,9,11,11,8,7,6,8,8,8,10,10,8,8,9,8,6,6,6,7,8,6,7,8,8,11,9,6,7,10,13,16,21,26,27,28,26,21,24,22,23,30,19,10,9,8,10,11,8,7,8,9,8,7,6,6,6,6,7,8,8,8,7,9,14,27,37,34,32,43,56,59,49,43,43,47,52,34,12,8,8,8,8,7,6,17,23,14,14,17,13,21,28,22,30,42,39,37,30,20,22,27,28,29,34,31,25,27,22,16,24,34,33,33,34,34,31,29,31,28,25,26,27,23,22,27,26,19,19,20,18,23,21,15,25,26,15,16,16,14,19,22,15,18,23,18,18,25,26,37,53,44,31,40,52,57,58,50,46,58,62,53,47,50,45,50,61,53,36,26,24,19,29,29,24,37,37,24,35,44,25,26,49,38,25,43,41,27,32,30,23,33,31,23,36,34,19,31,53,62,83,99,77,41,52,68,51,40,25,21,34,30,15,22,23,14,17,17,17,26,25,17,27,33,20,12];

  /* Áudio 2 — 3,366 s. Pulsos de roda (impactos) e envelope.
     ONS2: [tempo em s, força 0–99] · ENV2: passo de 25 ms.
     SEG: ponto onde cada ciclo começa a tocar; TODOS terminam no fim do
     arquivo (clímax). O ciclo 1 toca o arquivo inteiro; os seguintes tocam
     só a parte final (o “batido”), cada vez mais curta — sem mexer na
     velocidade de reprodução (playbackRate) do áudio.                     */
  var DUR2 = 3.366;
  var ONS2 = [[0.02,85],[0.1,76],[0.22,25],[0.29,28],[0.37,93],[0.48,99],[0.6,67],[0.68,26],[0.77,32],[0.87,37],[0.95,31],[1.03,25],[1.14,44],[1.25,65],[1.34,32],[1.45,36],[1.57,84],[1.67,38],[1.75,71],[1.85,51],[1.92,52],[2.02,31],[2.1,28],[2.17,28],[2.34,25],[2.51,32]];
  var ENV2 = [0,56,57,44,72,91,71,42,35,41,53,76,61,30,28,32,36,64,76,54,45,34,29,58,74,72,55,25,22,34,67,90,69,43,28,25,72,99,69,55,41,31,48,61,56,32,21,25,39,72,77,48,27,20,17,53,68,45,39,25,19,64,77,53,40,15,8,35,67,69,54,34,30,38,57,52,38,39,37,33,49,71,68,63,61,60,60,54,61,72,65,62,68,71,62,63,78,87,90,83,67,56,43,61,63,58,58,60,72,57,49,55,49,41,39,50,60,53,45,42,55,56,46,36,27,34,39,35,32,29,26,32,48,40,34];
  var SEG = [0, 1.57, 1.92, 2.17, 2.34, 2.51, 2.70, 2.85];

  /* ------------------------------------------------------------------
     utilidades
     ------------------------------------------------------------------ */
  var doc = document;
  var html = doc.documentElement;
  var S = { phase: 'idle' };      // estado da sequência
  var A = null;                   // recursos (áudios/imagem), criados sob demanda
  var runReg = [];                // listeners da execução atual (limpos no fim)
  var timers = [];
  var hovered = null;
  var srEl = null;
  var LABEL = 'Roda do Dharma de Mahoraga. Ative para iniciar a invocação.';

  function clamp(x, a, b) { return x < a ? a : (x > b ? b : x); }
  function sm(x) { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }
  function nowMs() { return (window.performance && performance.now) ? performance.now() : +new Date(); }
  function samp(arr, step, t) {
    var f = t / step, i = Math.floor(f);
    if (i < 0) { return arr[0] / 99; }
    if (i >= arr.length - 1) { return arr[arr.length - 1] / 99; }
    var u = f - i;
    return (arr[i] * (1 - u) + arr[i + 1] * u) / 99;
  }
  function mk(tag, cls, inner) {
    var e = doc.createElement(tag);
    if (cls) { e.className = cls; }
    if (inner) { e.innerHTML = inner; }
    return e;
  }
  function on(target, type, fn, opt) {
    target.addEventListener(type, fn, opt || false);
    runReg.push([target, type, fn, opt || false]);
  }
  function later(fn, ms) { var id = setTimeout(fn, ms); timers.push(id); return id; }
  function reducedMotion() {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }
  function closest(el, sel) {
    while (el && el.nodeType === 1) {
      if (el.matches ? el.matches(sel) : (el.msMatchesSelector && el.msMatchesSelector(sel))) { return el; }
      el = el.parentNode;
    }
    return null;
  }

  /* ------------------------------------------------------------------
     recursos: HTMLAudioElement + imagem pré-carregada
     ------------------------------------------------------------------ */
  function mkAudio(url) {
    var a = new Audio();
    a.preload = 'auto';
    a.src = url;
    return a;
  }
  function assets() {
    if (A) { return A; }
    A = { a1: mkAudio(URL_A1), a2: [mkAudio(URL_A2), mkAudio(URL_A2)], img: new Image() };
    A.img.src = URL_GIF;
    return A;
  }

  /* ------------------------------------------------------------------
     acessibilidade: a roda vira um controle semântico sem aparência de botão
     ------------------------------------------------------------------ */
  function decorate() {
    var list = doc.querySelectorAll('.mh-wheel');
    var i, w;
    for (i = 0; i < list.length; i++) {
      w = list[i];
      if (closest(w, '.mh-overlay')) { continue; }
      if (w.getAttribute('data-mh-ready')) { continue; }
      w.setAttribute('data-mh-ready', '1');
      w.setAttribute('role', 'button');
      w.setAttribute('tabindex', '0');
      w.setAttribute('aria-label', LABEL);
      watch(w);
    }
    if (list.length) { html.className += (/\bmh-js\b/.test(html.className) ? '' : ' mh-js'); }
  }
  function watch(w) { /* pré-carrega quando a roda chega perto da tela */
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        if (es[0] && es[0].isIntersecting) { assets(); io.disconnect(); }
      }, { rootMargin: '500px' });
      io.observe(w);
    }
  }
  function announce(msg) {
    if (!srEl) {
      srEl = mk('div', 'mh-sr');
      srEl.setAttribute('role', 'status');
      srEl.setAttribute('aria-live', 'polite');
      doc.body.appendChild(srEl);
    }
    srEl.textContent = msg;
  }

  /* ------------------------------------------------------------------
     construção do palco
     ------------------------------------------------------------------ */
  function chantHTML() {
    function g(ch, at, hit) { return '<span class="mh-g" data-at="' + at + '" data-hit="' + (hit || 0) + '">' + ch + '</span>'; }
    function r(tx, at) { return '<span class="mh-r" data-at="' + at + '">' + tx + '</span>'; }
    function w(tx, at, dur, hit) { return '<span class="mh-w" data-at="' + at + '" data-dur="' + dur + '" data-hit="' + (hit || 0) + '">' + tx + '</span>'; }
    function s(tx, at, hit) { return '<span class="mh-syl" data-at="' + at + '" data-hit="' + hit + '">' + tx + '</span>'; }

    var jp = '<div class="mh-c-jp" lang="ja">' +
      '<ruby class="mh-c-ruby">' + g('布', 2.20, 0.4) + g('瑠', 2.68, 0.3) + g('部', 2.84, 0.5) +
      '<rp>(</rp><rt>' + r('Fu', 2.20) + r('ru', 2.68) + r('be', 2.84) + '</rt><rp>)</rp></ruby>' +
      '<ruby class="mh-c-ruby">' + g('由', 4.06, 0.55) + g('良', 4.26, 0.55) + g('由', 4.46, 0.6) + g('良', 4.62, 0.7) +
      '<rp>(</rp><rt>' + r('Yu', 4.06) + r('ra', 4.26) + r('yu', 4.46) + r('ra', 4.62) + '</rt><rp>)</rp></ruby></div>';

    var pt = '<div class="mh-c-pt">' + w('Com este tesouro,', 4.35, 0.95) + ' ' + w('eu invoco...', 4.82, 1.5) + '</div>';
    var rule = '<span class="mh-c-rule" data-at="4.70"></span>';
    var sw1 = '<div class="mh-c-sw">' + w('Espada', 4.85, 0.85, 0.35) + ' ' + w('de', 5.74, 0.24) + ' ' + w('Oito', 5.98, 0.32, 0.3) + ' ' + w('Punhos,', 6.30, 0.75, 0.4) + '</div>';
    var sw2 = '<div class="mh-c-sw">' + w('General', 7.95, 0.4, 0.35) + ' ' + w('Divino', 8.35, 0.42, 0.4) + ' ' + w('dos', 8.78, 0.14) + ' ' + w('Preceitos', 8.9, 0.24, 0.35) + ' ' + w('Divergentes,', 9.12, 0.5, 0.5) + '</div>';
    var nm = '<div class="mh-c-name">' + s('Ma', 10.30, 0.5) + s('ho', 10.62, 0.6) + s('ra', 10.90, 1) + s('ga', 11.12, 0.8) + s('.', 11.30, 0.5) + '</div>';

    return '<div class="mh-c-glow"></div><div class="mh-c-rows">' + jp + pt + rule + sw1 + sw2 + nm + '</div>';
  }

  function buildOverlay() {
    var ov = mk('div', 'mh-overlay' + (S.rm ? ' mh-rm' : ''));
    ov.setAttribute('aria-hidden', 'true');
    var motes = '', i;
    for (i = 0; i < 26; i++) {
      motes += '<i style="--x:' + (Math.random() * 100).toFixed(1) + '%;--s:' + (2 + Math.random() * 4).toFixed(1) + 'px;--d:' +
        (9 + Math.random() * 10).toFixed(1) + 's;--dl:-' + (Math.random() * 14).toFixed(1) + 's;--dx:' + ((Math.random() - 0.5) * 12).toFixed(1) + 'vw"></i>';
    }
    ov.innerHTML =
      '<div class="mh-veil"></div>' +
      '<div class="mh-aura"><i class="mh-aura-depth"></i><i class="mh-aura-mist"></i><i class="mh-aura-beams"></i><i class="mh-aura-edge"></i></div>' +
      '<div class="mh-motes">' + motes + '</div>' +
      '<div class="mh-stage-wheel"></div>' +
      '<div class="mh-chant">' + chantHTML() + '</div>' +
      '<div class="mh-flash"></div>';
    doc.body.appendChild(ov);
    S.ov = ov;
    S.chant = ov.querySelector('.mh-chant');
    S.rows = ov.querySelector('.mh-c-rows');
    S.sw = ov.querySelector('.mh-stage-wheel');

    var clone = S.wheelEl.cloneNode(true);
    clone.removeAttribute('role'); clone.removeAttribute('tabindex'); clone.removeAttribute('aria-label');
    clone.removeAttribute('data-mh-ready'); clone.removeAttribute('style');
    clone.className = 'mh-wheel mh-wheel--stage';
    clone.setAttribute('aria-hidden', 'true');
    S.sw.appendChild(clone);
    S.cw = clone;
    S.orbs = clone.querySelectorAll('.mh-w-orb');

    /* cues dos elementos do encantamento, ordenados pelo tempo do áudio */
    var nodes = ov.querySelectorAll('[data-at]'), cues = [], n;
    for (i = 0; i < nodes.length; i++) {
      n = nodes[i];
      if (n.getAttribute('data-dur')) { n.style.setProperty('--mh-dur', n.getAttribute('data-dur') + 's'); }
      cues.push({ t: parseFloat(n.getAttribute('data-at')), el: n, hit: parseFloat(n.getAttribute('data-hit') || '0') });
    }
    S.elCues = cues.sort(function (a, b) { return a.t - b.t; });
    S.ei = 0;
  }

  /* ------------------------------------------------------------------
     efeitos
     ------------------------------------------------------------------ */
  function addHit(v) { S.hit = Math.max(S.hit, clamp(v, 0, 1)); }
  function addFlash(v) { S.flash = Math.max(S.flash, S.rm ? Math.min(v, 0.25) : v); }
  function shock() {
    if (S.rm || !S.ov) { return; }
    var d = mk('div', 'mh-shock');
    S.ov.appendChild(d);
    d.addEventListener('animationend', function () { if (d.parentNode) { d.parentNode.removeChild(d); } });
  }

  /* linha do tempo do áudio 1 (tempo = áudio.currentTime) */
  var TL = [
    { t: 0.00, fn: function () { gifIn(); } },
    { t: 0.30, fn: function () { addHit(0.6); addFlash(0.3); } },
    { t: 0.74, fn: function () { gifOut(); } },
    { t: 1.16, fn: function () { gifRemove(); stageIn(); } },
    { t: 10.90, fn: function () { addHit(1); addFlash(0.85); shock(); } },
    { t: 11.32, fn: function () { var nm = S.ov && S.ov.querySelector('.mh-c-name'); if (nm) { nm.className += ' is-final'; } } },
    { t: 11.40, fn: function () { if (S.chant) { S.chant.classList.add('is-out'); } if (S.rows) { S.rows.classList.remove('is-trembling'); } } }
  ];

  function gifIn() {
    if (S.rm || S.gifDone) { return; }
    var box = mk('div', 'mh-gif');
    var im = new Image();
    im.alt = '';
    im.onerror = function () { gifRemove(); };
    im.src = URL_GIF;
    box.appendChild(im);
    S.ov.appendChild(box);
    S.gif = box;
    void box.offsetWidth;
    box.className += ' is-in';
  }
  function gifOut() {
    if (S.gif) { S.gif.className = 'mh-gif is-out'; }
  }
  function gifRemove() {
    S.gifDone = true;
    if (S.gif && S.gif.parentNode) { S.gif.parentNode.removeChild(S.gif); }
    S.gif = null;
  }

  /* a roda sai do quote e vai para o centro do palco (FLIP) */
  function stageIn() {
    if (S.flown) { return; }
    S.flown = true;
    S.chant.classList.add('is-on');
    var from = S.wheelEl.getBoundingClientRect();
    var to = S.sw.getBoundingClientRect();
    var s = from.width / to.width;
    var dx = (from.left + from.width / 2) - (to.left + to.width / 2);
    var dy = (from.top + from.height / 2) - (to.top + to.height / 2);
    S.wheelEl.className += ' is-away';
    S.sw.style.transform = 'translate3d(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px,0) scale(' + s.toFixed(4) + ')';
    void S.sw.offsetWidth;
    S.sw.className += ' is-flying';
    S.sw.style.transform = 'translate3d(0,0,0) scale(1)';
    S.woT0 = S.t;
  }

  /* ------------------------------------------------------------------
     relógio do áudio 1 — o tempo real de reprodução é a referência
     ------------------------------------------------------------------ */
  function failAudio1() {
    if (!S.a1ok) { return; }
    S.a1ok = false;         // cai para relógio virtual (a sequência segue, em silêncio)
    S.v1 = null;
    try { A.a1.pause(); } catch (e) {}
  }
  function chantTime(ts) {
    if (S.a1ok) {
      if (S.a1playing) { return A.a1.currentTime; }
      if (ts - S.tStart > 2800) { failAudio1(); }
      return -1;
    }
    if (S.v1 === null || S.v1 === undefined) { S.v1 = ts; }
    return (ts - S.v1) / 1000;
  }

  function stepChant(ts, dt) {
    var t = chantTime(ts);
    S.t = t;
    var base = sm((ts - S.tStart) / 1500) * 0.62;
    if (t < 0) { S.aura = base; return; }

    if (S.a1ended || (!S.a1ok && t >= S.dur1)) { enterWheel(ts); return; }

    while (S.ci < TL.length && TL[S.ci].t <= t) { TL[S.ci].fn(); S.ci++; }
    while (S.ei < S.elCues.length && S.elCues[S.ei].t <= t) {
      var c = S.elCues[S.ei];
      c.el.className += ' is-on';
      if (c.hit) { addHit(c.hit); }
      S.ei++;
    }

    /* envelope real da voz → brilho e tremor */
    var env = samp(ENV1, 0.05, t);
    var voice = sm((env - 0.08) / 0.5);
    var rise = env - (S.prevEnv || 0);
    if (rise > 0.1 && t > 1.5) { addHit(Math.min(1, rise * 2.6)); }
    S.prevEnv = env;
    S.voice = voice;
    S.aura = base + voice * 0.22 + S.hit * 0.12;

    if (!S.rm) {
      if (voice > 0.52 && !S.trem) { S.trem = true; S.rows.classList.add('is-trembling'); }
      else if (voice < 0.36 && S.trem) { S.trem = false; S.rows.classList.remove('is-trembling'); }
    }

    /* opacidade da roda atrás das falas */
    var wo = 0;
    if (S.flown) { wo = 0.34 * sm((t - S.woT0) / 0.9); }
    if (t > 11.4) { wo = 0.34 + 0.66 * sm((t - 11.4) / 0.75); }
    S.wo = wo + ((S.flown && t < 11.4) ? voice * 0.1 : 0);
    S.glow = 0.2 + voice * 0.35 + S.hit * 0.4 + (t > 11.4 ? sm((t - 11.4) / 0.75) * 0.3 : 0);
    S.shakeAmp = (S.hit * 0.55 + voice * 0.12);
    S.speed = 0;
  }

  /* ------------------------------------------------------------------
     fase da roda — áudio 2: 1 ciclo de áudio = 1 revolução de 360°
     ------------------------------------------------------------------ */
  function hermite(p, m0, m1) {
    var p2 = p * p, p3 = p2 * p;
    return (p3 - 2 * p2 + p) * m0 + (-2 * p3 + 3 * p2) + (p3 - p2) * m1;
  }

  function unlockAudio2() {
    /* Navegadores móveis só liberam o áudio para elementos “tocados” num gesto
       do usuário. Os dois elementos do áudio 2 fazem um play MUDO e instantâneo
       durante o clique (inaudível) para poderem tocar depois, sem novo clique. */
    var i;
    S.a2ok = true;
    for (i = 0; i < 2; i++) {
      (function (el, idx) {
        try {
          el.muted = true;
          var p = el.play();
          var done = function () {
            try { el.pause(); el.muted = false; el.currentTime = SEG[idx]; } catch (e) {}
          };
          if (p && p.then) { p.then(done, function () { el.muted = false; S.a2ok = false; }); }
          else { done(); }
        } catch (e) { S.a2ok = false; }
      })(A.a2[i], i);
    }
  }

  function enterWheel(ts) {
    S.phase = 'wheel';
    try { A.a1.pause(); } catch (e) {}
    gifRemove();
    S.dur2 = (A.a2[0].duration && isFinite(A.a2[0].duration)) ? A.a2[0].duration : DUR2;
    var i, len = [], rate = [];
    for (i = 0; i < 8; i++) { len.push(S.dur2 - SEG[i]); rate.push(1 / len[i]); }
    S.len = len;
    S.m0 = []; S.m1 = [];
    var bound = [0];
    for (i = 1; i < 8; i++) { bound.push(Math.sqrt(rate[i - 1] * rate[i])); }
    bound.push(rate[7]);                       // velocidade final = velocidade do último ciclo
    for (i = 0; i < 8; i++) { S.m0.push(bound[i] * len[i]); S.m1.push(bound[i + 1] * len[i]); }
    S.endRate = rate[7];
    S.chant.classList.add('is-out');
    S.wo = 1;
    startCycle(0, ts);
  }

  function prep(el, t) {
    try {
      if (Math.abs(el.currentTime - t) > 0.02) { el.currentTime = t; }
      el.volume = 1;
    } catch (e) {}
  }

  function startCycle(k, ts) {
    S.k = k;
    S.lastP = 0;
    S.igd = false;
    S.cEnded = false;
    S.cPlaying = false;
    S.cTs = ts;
    S.vStart = ts;
    S.lead = Math.min(0.14, S.len[k] * 0.3);
    var oi = 0;
    while (oi < ONS2.length && ONS2[oi][0] < SEG[k]) { oi++; }
    S.oi = oi;
    var el = A.a2[k % 2];
    S.el = el;
    if (S.a2ok) {
      try {
        prep(el, SEG[k]);
        if (k > 0) { el.volume = 0; }
        var p = el.play();
        if (p && p.catch) { p.catch(function () { S.a2ok = false; S.vStart = nowMs() - S.lastP * S.len[S.k] * 1000; }); }
      } catch (e) { S.a2ok = false; }
    }
    /* o próximo elemento já fica posicionado (sem latência de seek) */
    if (k < 7 && S.a2ok) {
      var nx = A.a2[(k + 1) % 2];
      try { nx.pause(); prep(nx, SEG[k + 1]); } catch (e2) {}
    }
  }

  function ignite(k) {
    var orb = S.orbs[k];
    if (orb) {
      orb.className += ' is-lit is-igniting';
      later(function () { orb.className = orb.className.replace(' is-igniting', ''); }, 1300);
    }
    S.lit = k + 1;
    addHit(1);
    addFlash(0.28 + 0.05 * k);
    shock();
  }

  function stepWheel(ts, dt) {
    var k = S.k, len = S.len[k], p, el = S.el;
    if (S.a2ok) {
      if (S.cEnded) { p = 1; }
      else if (S.cPlaying) { p = (el.currentTime - SEG[k]) / len; }
      else {
        p = S.lastP;
        if (ts - S.cTs > 1500) { S.a2ok = false; S.vStart = ts - S.lastP * len * 1000; }  // falha: relógio virtual
      }
      if (S.cPlaying && k > 0 && !S.cEnded) {
        var v = clamp((el.currentTime - SEG[k]) / 0.03, 0, 1);
        try { el.volume = v; } catch (e) {}
      }
    } else {
      p = (ts - S.vStart) / (len * 1000);
    }
    p = Math.max(S.lastP, Math.min(1, p));
    S.lastP = p;

    /* ângulo ACUMULATIVO: k voltas completas + curva de Hermite (sem saltos,
       velocidade contínua entre ciclos, 360° exatos ao fim de cada áudio) */
    var h = hermite(p, S.m0[k], S.m1[k]);
    var ang = S.rm ? 45 * (k + sm(p)) : 360 * (k + h);
    var inst = (ang - S.angle) / Math.max(dt, 0.001);
    S.accel = (inst - S.speed) / Math.max(dt, 0.001);
    S.speed = S.speed * 0.78 + inst * 0.22;
    S.angle = ang;

    /* impactos reais do áudio 2 → tremor da roda */
    var ct = SEG[k] + p * len;
    while (S.oi < ONS2.length && ONS2[S.oi][0] <= ct) {
      addHit((ONS2[S.oi][1] / 99) * (0.5 + 0.5 * k / 7));
      S.oi++;
    }
    var env = samp(ENV2, 0.025, ct);

    if (!S.igd && len * (1 - p) <= S.lead) { S.igd = true; ignite(k); }

    S.glow = 0.22 + S.lit * 0.095 + S.hit * 0.45;
    S.aura = 0.58 + S.lit * 0.045 + S.hit * 0.18;
    S.voice = Math.min(1, 0.25 + env * 0.4 + S.lit * 0.04);
    S.shakeAmp = (0.2 + env * 0.5 + S.hit * 0.9) * (0.5 + 0.5 * (k / 7));

    if (p >= 1 && (S.cEnded || !S.a2ok || el.ended)) { completeCycle(ts); }
    else if (p >= 1 && !S.pDone) { S.pDone = ts; }
    else if (S.pDone && ts - S.pDone > 400) { S.pDone = 0; completeCycle(ts); }
  }

  function completeCycle(ts) {
    S.pDone = 0;
    if (!S.igd) { S.igd = true; ignite(S.k); }
    try { S.el.pause(); } catch (e) {}
    if (S.k < 7) { startCycle(S.k + 1, ts); } else { enterCoda(ts); }
  }

  /* ------------------------------------------------------------------
     coda: as 8 esferas acesas → clarão → última volta com inércia → fecha
     ------------------------------------------------------------------ */
  function enterCoda(ts) {
    S.phase = 'coda';
    S.cd0 = ts;
    S.cdA0 = S.angle;
    S.cdW0 = S.endRate * 360;                    // °/s no instante final
    S.cdT = (2 * 720) / S.cdW0;                  // desacelera linearmente por 2 voltas e para em 0° exatos
    addHit(1); addFlash(1); shock();
    later(shock, 260);
    announce('Mahoraga se adaptou. Invocação concluída.');
  }
  function codaAngle(ts) {
    var t = (ts - S.cd0) / 1000, T = S.cdT, a;
    if (t < T) {
      a = S.cdA0 + S.cdW0 * (t - (t * t) / (2 * T));
      S.speed = S.cdW0 * (1 - t / T);
    } else {
      a = S.cdA0 + 720; S.speed = 0;
    }
    if (S.rm) { a = S.cdA0 + (a - S.cdA0) / 8; }
    S.angle = a;
  }
  function stepCoda(ts, dt) {
    codaAngle(ts);
    var t = (ts - S.cd0) / 1000;
    S.glow = 0.95 + S.hit * 0.1;
    S.aura = 0.85 + S.hit * 0.15;
    S.shakeAmp = S.hit * 0.8 + 0.12 * (1 - sm(t / S.cdT));
    S.voice = 0.8 * (1 - sm(t / 2));
    if (t >= S.cdT * 0.55) { beginClose(ts, true); }
  }

  function beginClose(ts, fly) {
    if (S.phase === 'closing') { return; }
    S.phase = 'closing';
    S.cl0 = ts;
    S.clFly = fly;
    S.clDur = fly ? 2.0 : 0.9;
    S.clAura0 = S.aura;
    if (!fly) { S.speed = 0; S.accel = 0; }
    S.ov.className += ' is-closing';
    if (fly) {
      var from = S.wheelEl.getBoundingClientRect();
      var to = S.sw.getBoundingClientRect();
      var s = from.width / to.width;
      var dx = (from.left + from.width / 2) - (to.left + to.width / 2);
      var dy = (from.top + from.height / 2) - (to.top + to.height / 2);
      S.sw.style.transform = 'translate3d(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px,0) scale(' + s.toFixed(4) + ')';
    }
    if (S.gif) { gifRemove(); }
  }
  function stepClosing(ts, dt) {
    var t = (ts - S.cl0) / 1000, u = clamp(t / S.clDur, 0, 1);
    if (S.cd0 !== undefined && S.cd0 !== null && S.clFly) { codaAngle(ts); }
    S.aura = S.clAura0 * (1 - sm(u));
    S.glow = Math.max(0.2, S.glow - dt * 0.35);
    S.voice = 0;
    S.shakeAmp = S.hit * 0.5;
    S.wo = S.clFly ? 1 - sm((u - 0.72) / 0.28) : 1 - sm(u / 0.9);
    if (S.clFly && u > 0.7 && !S.restored) {
      S.restored = true;
      S.wheelEl.className = S.wheelEl.className.replace(' is-away', '') + ' is-awakened';
    }
    if (u >= 1) { cleanup(); }
  }

  /* ------------------------------------------------------------------
     laço principal (requestAnimationFrame) + aplicação das variáveis CSS
     ------------------------------------------------------------------ */
  function loop(ts) {
    if (S.phase === 'idle') { return; }
    S.raf = requestAnimationFrame(loop);
    var dt = S.last ? Math.min(0.1, (ts - S.last) / 1000) : 0.016;
    S.last = ts;
    var ph = S.phase;
    if (ph === 'chant') { stepChant(ts, dt); }
    else if (ph === 'wheel') { stepWheel(ts, dt); }
    else if (ph === 'coda') { stepCoda(ts, dt); }
    else if (ph === 'closing') { stepClosing(ts, dt); }
    if (S.phase === 'idle') { return; }
    render(ts, dt);
  }

  function render(ts, dt) {
    S.hit *= Math.exp(-dt * 6.5);
    S.flash *= Math.exp(-dt * 4.2);
    if (S.hit < 0.002) { S.hit = 0; }
    if (S.flash < 0.002) { S.flash = 0; }

    var ov = S.ov, w = S.cw, rm = S.rm;
    if (!S.size || (S.frame = (S.frame || 0) + 1) % 45 === 0) { S.size = S.sw.offsetWidth || 600; }
    var size = S.size;
    var t = ts / 1000, a = rm ? 0 : S.shakeAmp * size * 0.0065;
    var sx = (Math.sin(t * 83.1) + Math.sin(t * 131.7 + 1.3)) * 0.5 * a;
    var sy = (Math.sin(t * 97.3 + 0.4) + Math.sin(t * 151.9 + 2.1)) * 0.5 * a;
    var sr = rm ? 0 : Math.sin(t * 71.7 + 0.8) * S.shakeAmp * 0.6;

    /* peso e inércia: a roda “precessiona” com a velocidade e inclina ao acelerar */
    var sp = clamp(Math.abs(S.speed) / 700, 0, 1.2);
    var rad = S.angle * Math.PI / 180;
    var tx = rm ? 0 : clamp(Math.sin(rad) * 4.5 * sp - clamp((S.accel || 0) * 0.0012, -4, 4), -9, 9);
    var ty = rm ? 0 : Math.cos(rad) * 4.5 * sp;

    ov.style.setProperty('--mh-aura', clamp(S.aura, 0, 1).toFixed(3));
    ov.style.setProperty('--mh-voice', clamp(S.voice, 0, 1).toFixed(3));
    ov.style.setProperty('--mh-flash', (clamp(S.flash, 0, 1) * 0.85).toFixed(3));
    w.style.setProperty('--mh-rot', S.angle.toFixed(2) + 'deg');
    w.style.setProperty('--mh-glow', clamp(S.glow, 0, 1.2).toFixed(3));
    w.style.setProperty('--mh-sx', sx.toFixed(2) + 'px');
    w.style.setProperty('--mh-sy', sy.toFixed(2) + 'px');
    w.style.setProperty('--mh-sr', sr.toFixed(2) + 'deg');
    w.style.setProperty('--mh-tx', tx.toFixed(2) + 'deg');
    w.style.setProperty('--mh-ty', ty.toFixed(2) + 'deg');
    S.sw.style.opacity = clamp(S.wo, 0, 1).toFixed(3);
  }

  /* ------------------------------------------------------------------
     início, cancelamento e limpeza
     ------------------------------------------------------------------ */
  function start(wheel) {
    if (S.phase !== 'idle') { return; }                 // bloqueia ativações acidentais
    S = {
      phase: 'chant', wheelEl: wheel, rm: reducedMotion(),
      hit: 0, flash: 0, aura: 0, glow: 0.2, voice: 0, wo: 0, shakeAmp: 0,
      angle: 0, speed: 0, accel: 0, lit: 0, ci: 0, ei: 0, t: -1,
      a1ok: true, a1playing: false, a1ended: false, dur1: DUR1, last: 0, tStart: nowMs(), lastTap: 0
    };
    assets();
    S.dur1 = (A.a1.duration && isFinite(A.a1.duration)) ? A.a1.duration : DUR1;
    html.className += ' mh-ritual';
    buildOverlay();
    void S.ov.offsetWidth;
    S.ov.className += ' is-on';
    wheel.setAttribute('aria-disabled', 'true');
    announce('Invocação iniciada.');

    /* ---- tudo abaixo roda DENTRO do gesto do usuário (política de autoplay) ---- */
    var a1 = A.a1;
    try { a1.pause(); a1.currentTime = 0; a1.muted = false; a1.volume = 1; } catch (e) {}
    on(a1, 'playing', function () { if (!S.a1ok) { try { a1.pause(); } catch (e) {} return; } S.a1playing = true; });
    on(a1, 'ended', function () { S.a1ended = true; });
    on(a1, 'error', function () { failAudio1(); });
    on(a1, 'loadedmetadata', function () { if (isFinite(a1.duration)) { S.dur1 = a1.duration; } });
    var i;
    for (i = 0; i < 2; i++) {
      (function (el) {
        on(el, 'playing', function () { if (el === S.el) { S.cPlaying = true; } });
        on(el, 'ended', function () { if (el === S.el) { S.cEnded = true; } });
        on(el, 'error', function () { S.a2ok = false; S.vStart = nowMs() - (S.lastP || 0) * ((S.len && S.len[S.k]) || 1) * 1000; });
      })(A.a2[i]);
    }
    try {
      var pr = a1.play();
      if (pr && pr.catch) { pr.catch(function () { failAudio1(); }); }
    } catch (e1) { failAudio1(); }
    unlockAudio2();

    /* cancelamento: Esc, toque duplo, aba oculta */
    on(doc, 'keydown', function (e) { if (e.key === 'Escape' || e.keyCode === 27) { cancel(); } });
    on(doc, 'visibilitychange', function () { if (doc.hidden) { cancel(); } });
    on(window, 'pagehide', function () { cancel(); });
    on(S.ov, 'pointerdown', function () {
      var n = nowMs();
      if (n - S.lastTap < 380) { cancel(); }
      S.lastTap = n;
    });
    var stop = function (e) { if (e.cancelable) { e.preventDefault(); } };
    on(S.ov, 'wheel', stop, { passive: false });
    on(S.ov, 'touchmove', stop, { passive: false });

    S.raf = requestAnimationFrame(loop);
  }

  function cancel() {
    if (S.phase === 'idle' || S.phase === 'closing') { return; }
    try { A.a1.pause(); } catch (e) {}
    try { A.a2[0].pause(); A.a2[1].pause(); } catch (e2) {}
    if (S.phase === 'coda') { return; }
    S.wheelEl.className = S.wheelEl.className.replace(' is-away', '');
    S.restored = true;
    beginClose(nowMs(), false);
  }

  function cleanup() {
    var i, r;
    if (S.raf) { cancelAnimationFrame(S.raf); }
    for (i = 0; i < runReg.length; i++) {
      r = runReg[i];
      r[0].removeEventListener(r[1], r[2], r[3]);
    }
    runReg = [];
    for (i = 0; i < timers.length; i++) { clearTimeout(timers[i]); }
    timers = [];
    try {
      A.a1.pause(); A.a1.currentTime = 0;
      A.a2[0].pause(); A.a2[1].pause();
      A.a2[0].muted = false; A.a2[1].muted = false;
    } catch (e) {}
    var wheel = S.wheelEl;
    if (S.ov && S.ov.parentNode) { S.ov.parentNode.removeChild(S.ov); }
    html.className = html.className.replace(/\s*\bmh-ritual\b/, '');
    if (wheel) {
      wheel.className = wheel.className.replace(' is-away', '');
      wheel.removeAttribute('aria-disabled');
      try { wheel.focus({ preventScroll: true }); } catch (e3) {}
    }
    S = { phase: 'idle' };
  }

  /* ------------------------------------------------------------------
     entrada: clique / teclado na própria roda + reação ao ponteiro
     ------------------------------------------------------------------ */
  function onClick(e) {
    var w = closest(e.target, '.mh-wheel');
    if (!w || closest(w, '.mh-overlay')) { return; }
    e.preventDefault();
    start(w);
  }
  function onKey(e) {
    var w = closest(e.target, '.mh-wheel');
    if (!w || closest(w, '.mh-overlay')) { return; }
    if (e.key === 'Enter' || e.key === ' ' || e.keyCode === 13 || e.keyCode === 32) {
      e.preventDefault();
      start(w);
    }
  }
  function onMove(e) {
    if (S.phase !== 'idle' || e.pointerType === 'touch') { return; }
    var w = closest(e.target, '.mh-wheel');
    if (hovered && hovered !== w) {
      hovered.style.removeProperty('--mh-tx'); hovered.style.removeProperty('--mh-ty'); hovered = null;
    }
    if (!w || closest(w, '.mh-overlay')) { return; }
    var r = w.getBoundingClientRect();
    var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    w.style.setProperty('--mh-ty', (x * 16).toFixed(2) + 'deg');
    w.style.setProperty('--mh-tx', (-y * 16).toFixed(2) + 'deg');
    hovered = w;
    assets();
  }

  function init() {
    decorate();
    if (init.done) { return; }
    init.done = true;
    doc.addEventListener('click', onClick);
    doc.addEventListener('keydown', onKey);
    doc.addEventListener('pointermove', onMove);
  }

  window.MahoragaRitual = { refresh: decorate, cancel: cancel };

  /* MediaWiki/Fandom: roda quando o conteúdo da página é (re)inserido */
  if (window.mw && mw.hook) { mw.hook('wikipage.content').add(init); }
  if (doc.readyState === 'loading') { doc.addEventListener('DOMContentLoaded', init); } else { init(); }
})();
/* Fim Mahoraga */

/* ===================================================================
   MAKIMA — Camada interativa (MODO INTENSO)
   Crossverse Wiki · inserir em MediaWiki:Common.js

   Roda APENAS no artigo "Makima". A página funciona sem o script
   (o CSS sozinho já entrega vinheta + olho estáticos). Este script
   ACRESCENTA a paranóia:
     • olho que SEGUE o cursor e pisca raramente;
     • "coleira" (anel) que persegue o cursor com atraso;
     • a sala que ESCURECE quanto mais tempo você fica;
     • olhos que ABREM nas margens conforme você desce (nunca escapa);
     • SUSSURROS (falas da Makima) que surgem e somem nas bordas;
     • quando você PARA, ela percebe;
     • áudio ambiente OPCIONAL (drone + batimento), OFF por padrão.

   SEGURANÇA: só lê a posição do mouse DENTRO da página (não acessa
   câmera/microfone/dispositivo). Sem flashes rápidos. Sem bloquear
   clique/rolagem/foco. prefers-reduced-motion desliga o movimento.
   =================================================================== */
( function () {
  'use strict';
  if ( !window.mw || mw.config.get( 'wgPageName' ) !== 'Makima' ) return;

  mw.hook( 'wikipage.content' ).add( function () {
    var body = document.body;
    if ( body.classList.contains( 'mkm-ready' ) ) return;
    body.classList.add( 'mkm-ready', 'mkm-js' );

    var reduce = window.matchMedia &&
                 window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches;
    var S = body.style;
    var content = document.querySelector( '.mw-parser-output' );
    if ( !content ) return;

    /* ---- camada ambiente ---- */
    var fx = document.createElement( 'div' );
    fx.id = 'mkm-fx';
    fx.setAttribute( 'aria-hidden', 'true' );
    fx.innerHTML =
      '<div class="mkm-vig"></div>' +
      '<div class="mkm-breath"></div>' +
      '<div class="mkm-eye"><div class="mkm-rings"></div>' +
        '<div class="mkm-pupil"></div><div class="mkm-lid"></div></div>' +
      '<div class="mkm-leash"></div>';
    document.body.appendChild( fx );

    var eye   = fx.querySelector( '.mkm-eye' );
    var leash = fx.querySelector( '.mkm-leash' );

    /* =================================================================
       Falas que surgem nas bordas.
       CANÔNICAS = diálogos da Makima já presentes no artigo.
       ORNAMENTAIS = texto artístico NÃO canônico (marcado), só clima.
       ================================================================= */
    var LINES = [
      'Isto é uma Ordem.',                 // canon (fala p/ Kishibe)
      'Abra a porta.',                      // canon (fala p/ Denji)
      'Não penses muito nisso. Confia em mim.', // canon (fala p/ Denji)
      'Você é mais especial que qualquer outro.', // canon (fala p/ Denji)
      'Eu vi o teu passado.',               // canon
      'Você sabe que não consegue me matar.', // canon (fala p/ Kishibe)
      // --- ornamentais (NÃO canônicas) ---
      'Fique.',
      'Senta.',
      'Eu já sabia que você viria.',
      'Não adianta sair da página.'
    ];

    if ( !reduce ) {
      /* ---- 1. cursor: pupila do olho + coleira ---- */
      var px = window.innerWidth / 2, py = window.innerHeight / 2;
      var lx = -100, ly = -100;      // posição atual da coleira (suavizada)
      var lastMove = Date.now();

      window.addEventListener( 'mousemove', function ( e ) {
        px = e.clientX; py = e.clientY;
        lastMove = Date.now();
        body.classList.add( 'mkm-pointer' );
        // pupila: desloca até ~10px rumo ao cursor
        var r = eye.getBoundingClientRect();
        var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        var dx = px - cx, dy = py - cy;
        var d = Math.max( 1, Math.hypot( dx, dy ) );
        var m = Math.min( 10, d );
        S.setProperty( '--mkm-ex', ( dx / d * m ).toFixed( 1 ) + 'px' );
        S.setProperty( '--mkm-ey', ( dy / d * m ).toFixed( 1 ) + 'px' );
      }, { passive: true } );

      ( function loop() {
        lx += ( px - lx ) * 0.12;    // coleira persegue com atraso
        ly += ( py - ly ) * 0.12;
        S.setProperty( '--mkm-lx', lx.toFixed( 1 ) + 'px' );
        S.setProperty( '--mkm-ly', ly.toFixed( 1 ) + 'px' );
        requestAnimationFrame( loop );
      } )();

      /* ---- 2. a sala fecha com o tempo (dread) ---- */
      var dread = 0;
      setInterval( function () {
        if ( document.hidden ) return;
        dread = Math.min( 1, dread + 0.02 );   // ~50s até o máximo (cap legível)
        S.setProperty( '--mkm-dread', dread.toFixed( 3 ) );
      }, 1000 );

      /* ---- 3. batimento (pulso visual, lento, sem flash) ---- */
      var beat = 0;
      setInterval( function () {
        beat = beat ? 0 : 1;
        S.setProperty( '--mkm-pulse', beat );
      }, 1600 );

      /* ---- 4. piscar raro ---- */
      ( function blink() {
        setTimeout( function () {
          eye.classList.add( 'mkm-blink' );
          setTimeout( function () { eye.classList.remove( 'mkm-blink' ); }, 150 );
          blink();
        }, 5000 + Math.random() * 7000 );
      } )();

      /* ---- 5. olhos periféricos abrem conforme desce ---- */
      var spots = [
        { l: '6vw',  t: '22vh' }, { l: '88vw', t: '70vh' },
        { l: '12vw', t: '82vh' }, { l: '80vw', t: '30vh' }
      ];
      spots.forEach( function ( s ) {
        var e2 = document.createElement( 'div' );
        e2.className = 'mkm-eye2';
        e2.style.left = s.l; e2.style.top = s.t;
        fx.appendChild( e2 ); s.el = e2;
      } );
      window.addEventListener( 'scroll', function () {
        var p = window.scrollY / Math.max( 1, document.body.scrollHeight - window.innerHeight );
        spots.forEach( function ( s, i ) {
          if ( p > ( i + 1 ) / ( spots.length + 1 ) ) s.el.classList.add( 'mkm-open' );
        } );
      }, { passive: true } );

      /* ---- 6. sussurros ---- */
      var wh = document.createElement( 'div' );
      wh.className = 'mkm-wh'; fx.appendChild( wh );
      ( function whisper() {
        setTimeout( function () {
          wh.textContent = LINES[ Math.floor( Math.random() * LINES.length ) ];
          var edge = Math.random();
          wh.style.top  = ( 12 + Math.random() * 68 ) + 'vh';
          wh.style.left = edge < 0.5 ? '4vw' : 'auto';
          wh.style.right = edge < 0.5 ? 'auto' : '4vw';
          wh.classList.add( 'mkm-on' );
          setTimeout( function () { wh.classList.remove( 'mkm-on' ); }, 2600 );
          whisper();
        }, 7000 + Math.random() * 9000 );
      } )();

      /* ---- 7. quando você PARA, ela percebe ---- */
      setInterval( function () {
        if ( document.hidden ) return;
        if ( Date.now() - lastMove > 12000 && !wh.classList.contains( 'mkm-on' ) ) {
          wh.textContent = 'Você parou.';
          wh.style.top = '46vh'; wh.style.left = '50%'; wh.style.right = 'auto';
          wh.style.transform = 'translateX(-50%)';
          wh.classList.add( 'mkm-on' );
          setTimeout( function () {
            wh.classList.remove( 'mkm-on' ); wh.style.transform = '';
          }, 3000 );
          lastMove = Date.now();
        }
      }, 2000 );
    }

    /* ---- 8. revelação ao rolar ---- */
    var heads = content.querySelectorAll( 'h2, h3' );
    if ( reduce || !( 'IntersectionObserver' in window ) ) {
      heads.forEach( function ( h ) { h.classList.add( 'mkm-reveal', 'mkm-in' ); } );
    } else {
      var io = new IntersectionObserver( function ( es ) {
        es.forEach( function ( e ) {
          if ( e.isIntersecting ) { e.target.classList.add( 'mkm-in' ); io.unobserve( e.target ); }
        } );
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.15 } );
      heads.forEach( function ( h ) { h.classList.add( 'mkm-reveal' ); io.observe( h ); } );
    }

    /* ---- 9. áudio ambiente opcional (drone grave + batimento) ---- */
    var btn = document.createElement( 'button' );
    btn.id = 'mkm-audio-btn'; btn.type = 'button';
    btn.setAttribute( 'aria-pressed', 'false' );
    btn.setAttribute( 'aria-label', 'Ativar som ambiente da página' );
    btn.innerHTML = '<span class="mkm-dot"></span><span class="mkm-txt">SOM: DESLIGADO</span>';
    document.body.appendChild( btn );

    var ctx = null, master = null, hb = null, playing = false, hbTimer = null;
    function build() {
      var AC = window.AudioContext || window.webkitAudioContext;
      if ( !AC ) return false;
      ctx = new AC();
      master = ctx.createGain(); master.gain.value = 0.0001; master.connect( ctx.destination );
      [ 54, 54.7, 81 ].forEach( function ( f ) {
        var o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'sine'; o.frequency.value = f; g.gain.value = f > 70 ? 0.12 : 0.34;
        o.connect( g ).connect( master ); o.start();
      } );
      var lfo = ctx.createOscillator(), lg = ctx.createGain();
      lfo.frequency.value = 0.07; lg.gain.value = 0.05;
      lfo.connect( lg ).connect( master.gain ); lfo.start();
      hb = ctx.createGain(); hb.gain.value = 0; hb.connect( master );
      var ho = ctx.createOscillator(); ho.type = 'sine'; ho.frequency.value = 44;
      ho.connect( hb ); ho.start();
      return true;
    }
    function thud() {
      if ( !ctx || !playing ) return;
      var n = ctx.currentTime;
      hb.gain.cancelScheduledValues( n );
      hb.gain.setValueAtTime( 0.0001, n );
      hb.gain.linearRampToValueAtTime( 0.9, n + 0.06 );
      hb.gain.exponentialRampToValueAtTime( 0.0001, n + 0.5 );
    }
    function ramp( to ) {
      if ( !ctx ) return;
      var n = ctx.currentTime;
      master.gain.cancelScheduledValues( n );
      master.gain.setValueAtTime( master.gain.value, n );
      master.gain.linearRampToValueAtTime( to, n + 1.4 );
    }
    function label() {
      btn.setAttribute( 'aria-pressed', String( playing ) );
      btn.querySelector( '.mkm-txt' ).textContent = playing ? 'SOM: LIGADO' : 'SOM: DESLIGADO';
      btn.setAttribute( 'aria-label', playing ? 'Desligar som ambiente da página' : 'Ativar som ambiente da página' );
    }
    btn.addEventListener( 'click', function () {
      if ( !ctx && !build() ) { btn.querySelector( '.mkm-txt' ).textContent = 'SOM INDISPONÍVEL'; btn.disabled = true; return; }
      if ( ctx.state === 'suspended' ) ctx.resume();
      playing = !playing;
      ramp( playing ? 0.14 : 0.0001 );
      if ( playing ) { thud(); hbTimer = setInterval( thud, 1600 ); }
      else { clearInterval( hbTimer ); hbTimer = null; }
      label();
    } );
    document.addEventListener( 'visibilitychange', function () {
      if ( !ctx || !playing ) return;
      ramp( document.hidden ? 0.0001 : 0.14 );
    } );
  } );
}() );
/* Fim Makima */

/* ============================================================
 * BAHLAVAN - Slideshow dos Mandamentos (opcional, melhora os controles)
 * Instalar em: MediaWiki:Common.js  (requer direitos de admin na wiki)
 * Escopo: age APENAS em .bahlavan-box .bahlavan-content .bv-slideshow
 * - autoplay desativado (o leitor controla)
 * - botoes prev/next e pontos reais e sincronizados
 * - ponto ativo atualiza tambem ao arrastar/rolar (IntersectionObserver)
 * - navegacao por teclado (setas) quando o slideshow esta focado
 * - respeita prefers-reduced-motion
 * Sem autoplay, sem variaveis globais, sem conflito com outras areas.
 * SE A WIKI NAO PERMITIR JS: o slideshow continua funcional por
 * rolagem nativa com scroll-snap (arrastar / trackpad / shift+roda).
 * ============================================================ */
( function () {
  'use strict';
  function init() {
    var reduce = window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var shows = document.querySelectorAll(
      '.bahlavan-box .bahlavan-content .bv-slideshow');
    Array.prototype.forEach.call(shows, function (show) {
      var track = show.querySelector('.bv-track');
      if (!track) return;
      var slides = track.querySelectorAll('.bv-slide');
      var dots = show.querySelectorAll('.bv-dot');
      var prev = show.querySelector('.bv-prev');
      var next = show.querySelector('.bv-next');
      if (!slides.length) return;

      function go(i) {
        if (i < 0) i = 0;
        if (i > slides.length - 1) i = slides.length - 1;
        var left = slides[i].offsetLeft - track.offsetLeft;
        try {
          track.scrollTo({ left: left, behavior: reduce ? 'auto' : 'smooth' });
        } catch (e) { track.scrollLeft = left; }
      }
      function current() {
        var min = Infinity, idx = 0;
        Array.prototype.forEach.call(slides, function (s, k) {
          var d = Math.abs(s.offsetLeft - track.offsetLeft - track.scrollLeft);
          if (d < min) { min = d; idx = k; }
        });
        return idx;
      }
      function paint(idx) {
        Array.prototype.forEach.call(dots, function (d, k) {
          d.classList.toggle('is-active', k === idx);
          d.setAttribute('aria-selected', k === idx ? 'true' : 'false');
        });
      }

      if (prev) prev.addEventListener('click', function () { go(current() - 1); });
      if (next) next.addEventListener('click', function () { go(current() + 1); });
      Array.prototype.forEach.call(dots, function (d, k) {
        d.addEventListener('click', function () { go(k); });
        d.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(k); }
        });
      });
      show.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowLeft') { e.preventDefault(); go(current() - 1); }
        else if (e.key === 'ArrowRight') { e.preventDefault(); go(current() + 1); }
      });

      var raf;
      track.addEventListener('scroll', function () {
        if (raf) window.cancelAnimationFrame(raf);
        raf = window.requestAnimationFrame(function () { paint(current()); });
      });
      if ('IntersectionObserver' in window) {
        var io = new IntersectionObserver(function (entries) {
          entries.forEach(function (en) {
            if (en.isIntersecting) {
              paint(Array.prototype.indexOf.call(slides, en.target));
            }
          });
        }, { root: track, threshold: 0.6 });
        Array.prototype.forEach.call(slides, function (s) { io.observe(s); });
      }
      paint(0);
    });
  }
  if (document.readyState !== 'loading') init();
  else document.addEventListener('DOMContentLoaded', init);
} )();
/* Fim SlideShow Bahlavan */

/* Entrada Light Death Note */
/*
- DEATH NOTE — PROTÓTIPO CINEMATOGRÁFICO MASTER · REVISÃO 3 (MIX)
- Alvo EXCLUSIVO: Light_Yagami_(Mangá)
-
- O que foi feito:
- O 3D EXATO da Versão 2 (estrutura física de bloco, animações de capa, glow) 
- foi restaurado e injetado na base de dados e escrita vetorial definitiva. 
- O restante permanece estritamente intocado.
*/
(function () {
  'use strict';

  if (typeof mw === 'undefined' || !mw.config) return;

  function normalizedPageName(value) {
    var out = String(value || '').replace(/ /g, '_');
    try { if (out.normalize) out = out.normalize('NFC'); } catch (e) {}
    return out;
  }

  // ALVO ATUALIZADO PARA A PÁGINA DO LIGHT YAGAMI
  var TARGET_PAGE = 'Light_Yagami_(Mangá)';
  var pageName = normalizedPageName(mw.config.get('wgPageName'));
  var action = String(mw.config.get('wgAction') || 'view').toLowerCase();

  // Trava de Segurança Máxima
  if (pageName !== TARGET_PAGE) return;
  if (action !== 'view') return;
  if (window.top !== window.self) return;
  if ((window.location.search || '').length > 1) return; 
  
  if (window.__DN_MASTER_PROTOTYPE__) return;
  window.__DN_MASTER_PROTOTYPE__ = true;

  var CONFIG = {
    audioUrl: 'https://static.wikia.nocookie.net/animeverso/images/5/5e/Death-note-kira-s-laugh-original-4k_zZpDN5lI.mp3/revision/latest?cb=20261014134745&path-prefix=pt-br',
    eyeOpenMs: 1250,
    eyeCloseMs: 1050,
    bookEnterMs: 1350,
    bookOpenMs: 2200,
    countdownStepMs: 72,
    audioVolume: 0.82,
    reducedMotion: !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  };
  var SVG_NS = 'http://www.w3.org/2000/svg';
  var timers = [];
  var rafIds = [];
  var alive = true;
  var phase = 'initializing';
  var root = null;
  var bookRef = null;
  var audio = null;
  var previousOverflow = '';
  var createdStyle = null;
  var audioButton = null;
  var entered = false;
  var profileRevealed = false;
  var eyeTweenToken = 0;

  var CSS = `
@font-face{font-family:"Death Note";font-style:normal;font-weight:400;font-display:swap;src:local("Death Note"),url("https://db.onlinewebfonts.com/t/64bbc93a264bc54a4bc758b555e00074.woff2") format("woff2");}
#dn-master-root{position:fixed;inset:0;z-index:2147483000;overflow:hidden;isolation:isolate;background:#020102;color:#f4e9e9;opacity:0;pointer-events:auto;transition:opacity .85s ease;font-family:Georgia,"Yu Mincho","Hiragino Mincho ProN","Noto Serif JP",serif;user-select:none;-webkit-user-select:none;touch-action:manipulation;}
#dn-master-root.is-visible{opacity:1}
#dn-master-root.is-fading{opacity:0;pointer-events:none;transition:opacity 1.55s cubic-bezier(.4,0,.2,1)}
#dn-master-root *{box-sizing:border-box}
#dn-master-root .dn-bg{position:absolute;inset:-5%;background:radial-gradient(ellipse at 50% 48%,#260505 0%,#100203 38%,#050304 70%,#000 100%);transform:scale(1.03);}
#dn-master-root .dn-grain{position:absolute;inset:0;opacity:.09;pointer-events:none;background-image:url("data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.34'/%3E%3C/svg%3E");mix-blend-mode:screen;}
#dn-master-root .dn-vignette{position:absolute;inset:0;background:radial-gradient(ellipse at center,transparent 28%,rgba(0,0,0,.45) 72%,#000 120%);pointer-events:none;}
#dn-master-root .dn-red-haze{position:absolute;inset:0;background:radial-gradient(ellipse 44% 35% at 50% 49%,rgba(220,0,22,.24),rgba(105,0,11,.11) 55%,transparent 80%);mix-blend-mode:screen;animation:dn-haze-breathe 4.2s ease-in-out infinite alternate;pointer-events:none;}
#dn-master-root .dn-ring{position:absolute;left:50%;top:49%;transform:translate(-50%,-50%);border:1px solid rgba(255,32,45,.22);border-radius:50%;box-shadow:0 0 30px rgba(195,0,18,.10),inset 0 0 35px rgba(195,0,18,.08);pointer-events:none;}
#dn-master-root .dn-ring.r1{width:min(94vw,1000px);height:min(84vh,750px)}
#dn-master-root .dn-ring.r2{width:min(80vw,830px);height:min(72vh,630px);border-color:rgba(255,40,50,.14)}
#dn-master-root .dn-ring.r3{width:min(66vw,680px);height:min(58vh,510px);border-color:rgba(255,40,50,.09)}
#dn-master-root .dn-eye-title{position:absolute;left:4%;right:4%;top:8.5vh;text-align:center;font-size:clamp(30px,6.6vw,78px);font-weight:700;letter-spacing:.18em;color:#fff;text-shadow:0 0 4px #fff,0 0 14px #ff2939,0 0 30px #b60011,0 0 65px #62000a;transition:opacity .55s ease,transform .55s ease;}
#dn-master-root .dn-eye-title span{display:inline-block;opacity:0;animation:dn-inscription-in .62s cubic-bezier(.2,.75,.2,1) forwards;animation-delay:var(--d,0ms)}
#dn-master-root .dn-eye-title.is-out{opacity:0;transform:translateY(-15px);}
#dn-master-root .dn-eyes{position:absolute;left:50%;top:49%;width:min(87vw,930px);transform:translate(-50%,-50%);display:flex;justify-content:center;align-items:center;gap:clamp(8px,2.5vw,38px);opacity:0;transition:opacity .7s ease;}
#dn-master-root .dn-eyes.is-visible{opacity:1}
#dn-master-root .dn-eyes.is-out{opacity:0;transition:opacity .48s ease}
#dn-master-root .dn-eye{width:calc((100% - clamp(8px,2.5vw,38px))/2);max-width:420px;filter:drop-shadow(0 0 12px rgba(255,0,24,.58)) drop-shadow(0 0 30px rgba(170,0,18,.36));}
#dn-master-root .dn-eye svg{display:block;width:100%;height:auto;overflow:visible;}
#dn-master-root .dn-inscriptions{position:absolute;inset:0;transition:opacity .45s ease;}
#dn-master-root .dn-inscriptions.is-out{opacity:0}
#dn-master-root .dn-data{position:absolute;max-width:37vw;font-family:"Yu Mincho","Hiragino Mincho ProN","Noto Serif JP",serif;color:#ffe2e2;font-size:clamp(12px,1.55vw,20px);line-height:1.8;letter-spacing:.12em;text-shadow:0 0 5px rgba(255,0,25,.9),0 0 14px rgba(255,0,18,.5);opacity:0;animation:dn-data-appear .7s ease forwards;animation-delay:var(--wait,0ms);white-space:normal;overflow-wrap:anywhere;}
#dn-master-root .dn-data .lab{display:block;font-size:.74em;letter-spacing:.2em;color:rgba(255,150,160,.82);}
#dn-master-root .dn-data .val{display:block;color:#fff;}
#dn-master-root .dn-data:after{content:"";position:absolute;left:0;bottom:-3px;width:36%;height:1px;background:linear-gradient(90deg,rgba(255,25,45,.9),transparent);}
#dn-master-root .dn-data.d1{left:7%;top:28%;transform:rotate(-7deg);--rot:-7deg}
#dn-master-root .dn-data.d2{right:7%;top:29%;text-align:right;transform:rotate(6deg);--rot:6deg}
#dn-master-root .dn-data.d3{left:12%;bottom:18%;transform:rotate(5deg);--rot:5deg}
#dn-master-root .dn-data.d4{right:10%;bottom:18%;text-align:right;transform:rotate(-6deg);--rot:-6deg}
#dn-master-root .dn-data.d2:after,#dn-master-root .dn-data.d4:after{left:auto;right:0;background:linear-gradient(270deg,rgba(255,25,45,.9),transparent)}
#dn-master-root .dn-char{display:inline-block;opacity:0;animation:dn-char-burn .58s linear var(--d,0ms) forwards;}
#dn-master-root .dn-prompt{position:absolute;left:0;right:0;bottom:5.5vh;text-align:center;color:rgba(255,220,220,.64);font:10px/1.4 Arial,sans-serif;letter-spacing:.36em;text-transform:uppercase;opacity:0;animation:dn-prompt-in .8s ease 1.8s forwards;text-shadow:0 0 8px rgba(255,0,22,.6);}
#dn-master-root .dn-prompt:after{content:"";display:block;width:42px;height:1px;background:rgba(255,65,75,.6);margin:10px auto 0;animation:dn-prompt-line 1.6s ease-in-out infinite alternate;}
#dn-master-root .dn-flash{position:absolute;inset:0;background:#f5d5d5;opacity:0;pointer-events:none;}
#dn-master-root .dn-flash.is-flashing{animation:dn-flash .27s ease-out;}

/* 
==== ESTRUTURA DO CADERNO 3D DA VERSÃO 2 (RESTAURADA E ADAPTADA) ==== 
*/
#dn-master-root .dn-book-stage{position:absolute;inset:0;perspective:1400px;perspective-origin:50% 42%;opacity:0;transition:opacity .9s ease;--w:min(40vw,300px);--h:calc(var(--w) * 1.42);--lh:calc(var(--w) * .078)}
#dn-master-root .dn-book-stage.is-visible{opacity:1}
#dn-master-root .dn-book-glow{position:absolute;left:50%;top:50%;width:calc(var(--w) * 2.6);height:calc(var(--h) * .95);transform:translate(-50%,-50%);border-radius:50%;background:radial-gradient(closest-side,rgba(255,30,30,.34),rgba(120,0,0,.12) 70%,transparent);filter:blur(6px)}
#dn-master-root .dn-book{position:absolute;left:50%;top:50%;width:var(--w);height:var(--h);margin:calc(var(--h) / -2) 0 0 calc(var(--w) / -2);transform-style:preserve-3d;transform:translateZ(-340px) rotateX(64deg) rotateY(-30deg) scale(.7);transition:transform 1.6s cubic-bezier(.16,1,.3,1)}
#dn-master-root .dn-book.is-arrived{transform:translateZ(0) rotateX(12deg) rotateY(-16deg) scale(1)}
#dn-master-root .dn-book.is-open{transform:translateX(calc(var(--w) * .5)) rotateX(6deg) rotateY(-3deg) scale(1.04);transition:transform 2.2s cubic-bezier(.65,0,.35,1)}
#dn-master-root .dn-book.is-closing{transform:translateX(0) rotateX(12deg) rotateY(-16deg) scale(.98);transition:transform 1.05s cubic-bezier(.65,0,.35,1)}

#dn-master-root .dn-board{position:absolute;left:-3px;top:-3px;width:calc(100% + 8px);height:calc(100% + 8px);transform:translateZ(-12px);background:#060606;border-radius:6px}
#dn-master-root .dn-pages{position:absolute;left:0;top:0;width:100%;height:100%;transform:translateZ(-5px);border-radius:2px 4px 4px 2px;background-color:#fbfbf8;background-image:linear-gradient(90deg,rgba(0,0,0,.2),rgba(0,0,0,0) 9%),repeating-linear-gradient(to bottom,transparent 0,transparent calc(var(--lh) - 1px),#111 calc(var(--lh) - 1px),#111 var(--lh));background-position:0 0,0 calc(var(--lh) * 2);box-shadow:2px 2px 0 #e4e4df,4px 4px 0 #cfcfc9,6px 6px 0 #bdbdb6}

#dn-master-root .dn-cover{position:absolute;left:0;top:0;width:100%;height:100%;transform-origin:0 50%;transform-style:preserve-3d;will-change:transform;}
#dn-master-root .dn-cover.is-open{animation:dn-cover-open 2.2s cubic-bezier(.65,0,.35,1) both}
#dn-master-root .dn-book.is-closing .dn-cover{transform:rotateY(0deg);animation:none;transition:transform .95s cubic-bezier(.65,0,.35,1)}
@keyframes dn-cover-open{0%{transform:rotateY(0deg)}18%{transform:rotateY(-9deg)}100%{transform:rotateY(-164deg)}}

#dn-master-root .dn-face{position:absolute;left:0;top:0;width:100%;height:100%;box-sizing:border-box;border-radius:4px;backface-visibility:hidden;-webkit-backface-visibility:hidden}
#dn-master-root .dn-cover-front{background:linear-gradient(115deg,#2b2b2b 0%,#0d0d0d 26%,#040404 62%,#121212 100%);box-shadow:inset 9px 0 12px -9px rgba(255,255,255,.14),0 28px 44px -12px rgba(0,0,0,.85); display:flex;justify-content:center;align-items:flex-start;}
#dn-master-root .dn-cover-back{transform:rotateY(180deg);background:#f3f2ed}
#dn-master-root .dn-cover-logo{position:relative;margin-top:20%;width:84%;height:auto;filter:drop-shadow(0 1px 0 rgba(255,255,255,.16));overflow:visible;}

/* 
==== ELEMENTOS DA ESCRITA VETORIAL (MANTIDOS INTACTOS) ==== 
*/
#dn-master-root .dn-write-svg{position:absolute;left:3%;top:5%;width:94%;height:90%;overflow:visible;filter:drop-shadow(0 0 1.6px rgba(158,0,15,.42));}
#dn-master-root .dn-hand-path{fill:none;stroke:#79000a;stroke-width:4.8;stroke-linecap:round;stroke-linejoin:round;opacity:0;visibility:hidden;stroke-dasharray:var(--path-length,1);stroke-dashoffset:var(--path-length,1);}
#dn-master-root .dn-hand-path.is-drawing{opacity:.98;visibility:visible;}
#dn-master-root .dn-fallback-glyph{font-family:"Brush Script MT","Segoe Script","URW Chancery L",cursive;font-weight:700;fill:transparent;stroke:#79000a;stroke-width:2.1;stroke-linejoin:round;paint-order:stroke;opacity:0;visibility:hidden;}
#dn-master-root .dn-fallback-glyph.is-drawing{opacity:1;visibility:visible;}

#dn-master-root .dn-ink-flourish{fill:none;stroke:#79000a;stroke-width:2;stroke-linecap:round;opacity:.45;}
#dn-master-root .dn-blood-drop{fill:#79000a;opacity:0;filter:drop-shadow(0 0 2px rgba(120,0,0,.45));}
#dn-master-root .dn-blood-drop.is-falling{opacity:.9;animation:dn-drop-fall 1.45s ease-in forwards;}
#dn-master-root .dn-pen{position:absolute;z-index:12;width:20px;height:210px;left:5%;top:58%;opacity:0;transform:rotate(-135deg) translateZ(20px);transform-origin:10px 200px;transition:opacity .25s ease;filter:drop-shadow(7px 7px 4px rgba(0,0,0,.34));pointer-events:none;will-change:left,top;}
#dn-master-root .dn-pen.is-visible{opacity:1;}
#dn-master-root .dn-pen-body{position:absolute;left:5px;top:15px;width:10px;height:145px;border-radius:5px;background:linear-gradient(90deg,#444,#eee 18%,#a7a7a7 36%,#f8f8f8 54%,#8b8b8b 82%,#333);border:1px solid rgba(35,35,35,.5);box-shadow:inset 0 0 2px #fff;}
#dn-master-root .dn-pen-body:before{content:"";position:absolute;left:1px;right:1px;top:13px;height:2px;background:rgba(30,30,30,.65);box-shadow:0 5px 0 rgba(255,255,255,.35),0 10px 0 rgba(30,30,30,.35),0 15px 0 rgba(255,255,255,.25);}
#dn-master-root .dn-pen-cap{position:absolute;left:4px;top:0;width:12px;height:26px;border-radius:3px 3px 1px 1px;background:linear-gradient(90deg,#282828,#eee 24%,#969696 60%,#292929);border:1px solid #565656;}
#dn-master-root .dn-pen-clip{position:absolute;left:14px;top:5px;width:5px;height:50px;border:2px solid #bababa;border-left:0;border-radius:0 6px 6px 0;transform:skewY(-8deg);}
#dn-master-root .dn-pen-grip{position:absolute;left:4px;top:151px;width:12px;height:24px;border-radius:1px;background:repeating-linear-gradient(to bottom,#222 0,#222 2px,#9b9b9b 3px,#333 5px);}
#dn-master-root .dn-pen-nib{position:absolute;left:7px;top:172px;width:7px;height:28px;background:linear-gradient(90deg,#252525,#e9e9e9 44%,#5a5a5a);clip-path:polygon(0 0,100% 0,50% 100%);}
#dn-master-root .dn-pen-nib:after{content:"";position:absolute;left:3px;top:2px;bottom:0;width:1px;background:rgba(0,0,0,.8);}
#dn-master-root .dn-countdown{position:absolute;top:7.5%;left:0;right:0;text-align:center;font:700 clamp(30px,6vw,68px)/1 Georgia,serif;letter-spacing:.12em;color:#8d000e;text-shadow:0 0 4px #ff1529,0 0 18px rgba(255,0,24,.82),0 0 45px rgba(140,0,15,.65);opacity:0;transition:opacity .4s ease;z-index:15;}
#dn-master-root .dn-countdown.is-visible{opacity:1;}
#dn-master-root .dn-countdown small{display:block;margin-top:8px;font:10px Arial,sans-serif;letter-spacing:.55em;color:rgba(120,0,10,.78);}
#dn-master-root .dn-book-caption{position:absolute;left:0;right:0;bottom:4vh;text-align:center;font:10px Arial,sans-serif;letter-spacing:.42em;color:rgba(255,220,220,.45);opacity:0;transition:opacity .5s ease;}
#dn-master-root .dn-book-caption.is-visible{opacity:1;}
#dn-master-root .dn-screen-flare{position:absolute;inset:0;z-index:30;background:#e8d7d7;opacity:0;pointer-events:none;}
#dn-master-root .dn-screen-flare.is-active{animation:dn-screen-flare .45s ease-out;}
#dn-audio-button{position:fixed;z-index:2147483001;right:18px;bottom:18px;border:1px solid rgba(178,0,18,.65);background:rgba(8,3,4,.9);color:#f3dede;padding:10px 14px;font:11px Arial,sans-serif;letter-spacing:.12em;cursor:pointer;box-shadow:0 0 18px rgba(130,0,12,.22);}
#dn-audio-button:hover{background:#260408;}
@keyframes dn-haze-breathe{from{opacity:.55;transform:scale(.97)}to{opacity:1;transform:scale(1.04)}}
@keyframes dn-inscription-in{0%{opacity:0;transform:translateY(9px);filter:blur(5px)}40%{opacity:1;text-shadow:0 0 2px #fff,0 0 28px #ff172a}65%{opacity:.52}100%{opacity:1;transform:translateY(0);filter:blur(0)}}
@keyframes dn-data-appear{0%{opacity:0;filter:blur(4px);transform:translateY(8px) rotate(var(--rot,0deg))}65%{opacity:.8}100%{opacity:1;filter:blur(0);transform:translateY(0) rotate(var(--rot,0deg))}}
@keyframes dn-char-burn{0%{opacity:0;color:#fff;filter:blur(4px)}22%{opacity:1;color:#fff;text-shadow:0 0 4px #fff,0 0 18px #ff1529}43%{opacity:.25}70%{opacity:1;color:#ffe4e4}100%{opacity:1;color:#ffe5e5}}
@keyframes dn-prompt-in{to{opacity:1}}
@keyframes dn-prompt-line{from{width:18px;opacity:.35}to{width:68px;opacity:1}}
@keyframes dn-flash{0%{opacity:0}23%{opacity:.75}100%{opacity:0}}
@keyframes dn-drop-fall{0%{transform:translateY(0) scaleY(.6);opacity:.8}75%{opacity:.9}100%{transform:translateY(36px) scaleY(1.25);opacity:0}}
@keyframes dn-screen-flare{0%{opacity:0}18%{opacity:.22}100%{opacity:0}}
@media(max-width:650px){
#dn-master-root .dn-eye-title{top:10vh;font-size:clamp(25px,8vw,46px);letter-spacing:.1em}
#dn-master-root .dn-eyes{top:43%;width:96%;gap:5px}
#dn-master-root .dn-data{max-width:43vw;font-size:clamp(11px,3vw,15px);letter-spacing:.04em;line-height:1.6}
#dn-master-root .dn-data.d1{left:3%;top:25%}#dn-master-root .dn-data.d2{right:3%;top:26%}#dn-master-root .dn-data.d3{left:5%;bottom:17%}#dn-master-root .dn-data.d4{right:5%;bottom:17%}
#dn-master-root .dn-book-stage{--w:min(60vw,240px);} /* Ajuste para o caderno modelo antigo no celular */
#dn-master-root .dn-pen{transform:rotate(43deg) scale(.75);}
#dn-master-root .dn-countdown{top:9%;}
}
@media(prefers-reduced-motion:reduce){
#dn-master-root .dn-red-haze,#dn-master-root .dn-prompt:after{animation:none!important}
#dn-master-root .dn-char,#dn-master-root .dn-eye-title span{animation-duration:.01ms!important;animation-delay:0ms!important}
}
`;

  function later(ms, fn) {
    var id = window.setTimeout(function () {
      if (alive) fn();
    }, CONFIG.reducedMotion ? Math.min(ms, 140) : ms);
    timers.push(id);
    return id;
  }

  function make(tag, attrs, parent, text) {
    var n = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (k === 'className') n.className = attrs[k];
      else if (k === 'textContent') n.textContent = attrs[k];
      else n.setAttribute(k, attrs[k]);
    });
    if (text != null) n.textContent = text;
    if (parent) parent.appendChild(n);
    return n;
  }

  function svg(tag, attrs, parent) {
    var n = document.createElementNS(SVG_NS, tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { n.setAttribute(k, attrs[k]); });
    if (parent) parent.appendChild(n);
    return n;
  }

  function scheduleFrame(fn) {
    var id = requestAnimationFrame(function (t) { if (alive) fn(t); });
    rafIds.push(id);
    return id;
  }

  function textLetters(text, parent, start, step, className) {
    var time = start || 0;
    Array.from(String(text)).forEach(function (ch) {
      var span = make('span', { className: className || 'dn-char' }, parent, ch === ' ' ? '\u00a0' : ch);
      span.style.setProperty('--d', time + 'ms');
      time += step || 40;
    });
    return time;
  }

  function getProfile() {
    var username = mw.config.get('wgUserName');
    if (!username) return Promise.resolve({ name: 'Visitante', created: null, edits: null, anonymous: true });
    var fallback = { name: String(username), created: null, edits: null, anonymous: false };
    return new Promise(function (resolve) {
      var done = false;
      var finish = function (obj) { if (!done) { done = true; resolve(obj); } };
      var fallbackTimer = setTimeout(function () { finish(fallback); }, 2200);
      try {
        mw.loader.using('mediawiki.api').then(function () {
          return new mw.Api().get({
            action: 'query',
            meta: 'userinfo',
            uiprop: 'editcount|registrationdate',
            format: 'json'
          });
        }).then(function (data) {
          clearTimeout(fallbackTimer);
          var info = data && data.query && data.query.userinfo ? data.query.userinfo : {};
          var dt = info.registrationdate ? new Date(info.registrationdate) : null;
          finish({
            name: String(username),
            created: dt && !isNaN(dt.getTime()) ? dt : null,
            edits: typeof info.editcount === 'number' ? info.editcount : null,
            anonymous: false
          });
        }).catch(function () {
          clearTimeout(fallbackTimer);
          finish(fallback);
        });
      } catch (e) {
        clearTimeout(fallbackTimer);
        finish(fallback);
      }
    });
  }

  function dateJapanese(date) {
    return date.getFullYear() + '年' + String(date.getMonth() + 1).padStart(2, '0') + '月' + String(date.getDate()).padStart(2, '0') + '日';
  }

  function createEye(uid) {
    var wrap = make('div', { className: 'dn-eye' });
    var s = svg('svg', { viewBox: '0 0 420 220', role: 'img', 'aria-label': '目の紋様', focusable: 'false' }, wrap);
    var defs = svg('defs', {}, s);
    function gradient(id, type, attrs, stops) {
      var g = svg(type, Object.assign({ id: uid + id }, attrs), defs);
      stops.forEach(function (st) { svg('stop', { offset: st[0], 'stop-color': st[1], 'stop-opacity': st[2] == null ? 1 : st[2] }, g); });
      return 'url(#' + uid + id + ')';
    }
    var sclera = gradient('-white', 'radialGradient', { cx: '50%', cy: '49%', r: '65%' }, [[0, '#fff9f8'], [.46, '#e6d4d0'], [.78, '#b38c87'], [1, '#301313']]);
    var iris = gradient('-iris', 'radialGradient', { cx: '48%', cy: '44%', r: '58%' }, [[0, '#ffaaaa'], [.22, '#ed2739'], [.54, '#b60018'], [.82, '#65000c'], [1, '#210006']]);
    var topShade = gradient('-top', 'linearGradient', { x1: '0', y1: '0', x2: '0', y2: '1' }, [[0, '#050203'], [.6, '#150305', .94], [1, '#2b080a', .96]]);
    var lowShade = gradient('-low', 'linearGradient', { x1: '0', y1: '0', x2: '0', y2: '1' }, [[0, '#1a0305', .95], [1, '#010102', 1]]);
    var eyePath = 'M12 110 C85 15 335 15 408 110 C335 205 85 205 12 110 Z';
    svg('path', { d: eyePath, fill: sclera, stroke: '#100305', 'stroke-width': 5 }, s);
    svg('path', { d: 'M18 110 C90 34 330 34 402 110 C330 183 90 183 18 110 Z', fill: 'none', stroke: 'rgba(35,0,4,.6)', 'stroke-width': 3 }, s);
    svg('circle', { cx: 210, cy: 110, r: 64, fill: iris, stroke: '#220006', 'stroke-width': 4 }, s);
    [54, 45, 35, 24].forEach(function (r, i) {
      svg('circle', { cx: 210, cy: 110, r: r, fill: 'none', stroke: i % 2 ? '#ff636f' : '#45000a', 'stroke-width': i % 2 ? 1.4 : 2.8, 'stroke-opacity': i % 2 ? .55 : .8 }, s);
    });
    for (var i = 0; i < 20; i++) {
      var a = i * Math.PI * 2 / 20;
      var r1 = 34, r2 = 57;
      svg('line', { x1: 210 + Math.cos(a) * r1, y1: 110 + Math.sin(a) * r1, x2: 210 + Math.cos(a) * r2, y2: 110 + Math.sin(a) * r2, stroke: '#ffb1b1', 'stroke-width': 1.2, 'stroke-opacity': .34 }, s);
    }
    svg('circle', { cx: 210, cy: 110, r: 18, fill: '#050103', stroke: '#3d0008', 'stroke-width': 3 }, s);
    svg('ellipse', { cx: 190, cy: 88, rx: 12, ry: 7, fill: '#fff', 'fill-opacity': .94 }, s);
    svg('circle', { cx: 232, cy: 131, r: 3, fill: '#fff', 'fill-opacity': .58 }, s);
    var clip = svg('clipPath', { id: uid + '-clip' }, defs);
    svg('path', { d: eyePath }, clip);
    var lids = svg('g', { 'clip-path': 'url(#' + uid + '-clip)' }, s);
    var lower = svg('path', { fill: lowShade }, lids);
    var lowerEdge = svg('path', { fill: 'none', stroke: '#090103', 'stroke-width': 5, 'stroke-linecap': 'round' }, lids);
    var upper = svg('path', { fill: topShade }, lids);
    var crease = svg('path', { fill: 'none', stroke: '#e75a61', 'stroke-width': 2.2, 'stroke-opacity': .30 }, lids);
    var edge = svg('path', { fill: 'none', stroke: '#050103', 'stroke-width': 5, 'stroke-linecap': 'round' }, lids);
    var lashes = [];
    for (var j = 0; j < 15; j++) lashes.push(svg('line', { stroke: '#030102', 'stroke-width': 2.5, 'stroke-linecap': 'round' }, lids));
    function curveY(x, y0, yc, y1) {
      var t = (x - 12) / (408 - 12);
      return (1-t)*(1-t)*y0 + 2*(1-t)*t*yc + t*t*y1;
    }
    function draw(closed) {
      var e = Math.max(0, Math.min(1, closed));
      var topY = 45 + 65 * e;
      var topControl = -70 + 180 * e;
      var bottomY = 175 - 65 * e;
      var bottomControl = 290 - 180 * e;
      upper.setAttribute('d', 'M-20 ' + topY + ' L12 ' + topY + ' Q210 ' + topControl + ' 408 ' + topY + ' L440 ' + topY + ' L440 -40 L-20 -40 Z');
      edge.setAttribute('d', 'M12 ' + topY + ' Q210 ' + topControl + ' 408 ' + topY);
      crease.setAttribute('d', 'M23 ' + (topY-22) + ' Q210 ' + (topControl-18) + ' 397 ' + (topY-22));
      lower.setAttribute('d', 'M-20 ' + bottomY + ' L12 ' + bottomY + ' Q210 ' + bottomControl + ' 408 ' + bottomY + ' L440 ' + bottomY + ' L440 260 L-20 260 Z');
      lowerEdge.setAttribute('d', 'M12 ' + bottomY + ' Q210 ' + bottomControl + ' 408 ' + bottomY);
      lashes.forEach(function (ln, idx) {
        var x = 70 + idx * 20;
        var y = curveY(x, topY, topControl, topY);
        var dx = (x - 210) * .045;
        ln.setAttribute('x1', x); ln.setAttribute('y1', y-1);
        ln.setAttribute('x2', x+dx); ln.setAttribute('y2', y+7+Math.abs(dx)*.08);
      });
    }
    draw(1);
    return { element: wrap, draw: draw };
  }

  function createCoverLogo(parent) {
    var s = svg('svg', { class: 'dn-cover-logo', viewBox: '0 0 520 190', role: 'img', 'aria-label': 'Death Note' }, parent);
    var defs = svg('defs', {}, s);
    var shadow = svg('filter', { id: 'dn-logo-shadow', x: '-10%', y: '-10%', width: '120%', height: '120%' }, defs);
    svg('feGaussianBlur', { stdDeviation: '.8' }, shadow);
    var logoText = svg('text', {
      x: '260', y: '119', 'text-anchor': 'middle',
      'font-family': '"Death Note", Georgia, serif', 'font-size': '75',
      'font-weight': '400', 'letter-spacing': '.5', fill: '#e7e4e0',
      stroke: '#f8f6f0', 'stroke-width': '.45', 'paint-order': 'stroke',
      transform: 'rotate(-4 260 100)'
    }, s);
    logoText.textContent = 'DEATH NOTE';
    svg('path', { d: 'M43 76 L55 63 M76 145 L88 132 M438 57 L450 44 M459 146 L472 132', fill: 'none', stroke: '#e7e4e0', 'stroke-width': '2.2', 'stroke-linecap': 'square', 'stroke-opacity': '.82' }, s);
    return s;
  }

  function makeRoot(profile) {
    createdStyle = make('style', { id: 'dn-master-style' }, document.head, CSS);
    root = make('div', { id: 'dn-master-root', role: 'presentation', 'aria-label': 'Introdução Death Note' }, document.body);
    make('div', { className: 'dn-bg' }, root);
    make('div', { className: 'dn-red-haze' }, root);
    ['r1','r2','r3'].forEach(function (r) { make('div', { className: 'dn-ring ' + r }, root); });
    make('div', { className: 'dn-grain' }, root);
    make('div', { className: 'dn-vignette' }, root);
    make('div', { className: 'dn-flash' }, root);

    var title = make('div', { className: 'dn-eye-title' }, root);
    textLetters('死神の眼', title, 350, 150, '');
    var eyes = make('div', { className: 'dn-eyes' }, root);
    var leftEye = createEye('dn-eye-left');
    var rightEye = createEye('dn-eye-right');
    eyes.appendChild(leftEye.element);
    eyes.appendChild(rightEye.element);

    var infoLayer = make('div', { className: 'dn-inscriptions' }, root);
    function field(cls, label, value, delay) {
      var f = make('div', { className: 'dn-data ' + cls }, infoLayer);
      f.style.setProperty('--wait', delay + 'ms');
      make('span', { className: 'lab' }, f, label);
      make('span', { className: 'val' }, f, value);
      return f;
    }
    field('d1', '名前', profile.name, 500);
    field('d2', '訪問者情報', profile.anonymous ? '訪問者' : '認証済み', 780);
    field('d3', '登録日', profile.created ? dateJapanese(profile.created) : (profile.anonymous ? '記録なし' : '記録を取得できません'), 1020);
    field('d4', '編集数', profile.edits == null ? '---' : Number(profile.edits).toLocaleString('ja-JP'), 1260);

    var prompt = make('div', { className: 'dn-prompt' }, root, 'ENTER  /  クリックで進む');
    return { title: title, eyes: eyes, leftEye: leftEye, rightEye: rightEye, info: infoLayer, prompt: prompt };
  }

  function tweenEyes(refs, from, to, duration, done) {
    var token = ++eyeTweenToken;
    if (CONFIG.reducedMotion) { refs.leftEye.draw(to); refs.rightEye.draw(to); if (done) done(); return; }
    var start = null;
    function frame(ts) {
      if (!alive || token !== eyeTweenToken) return;
      if (start === null) start = ts;
      var t = Math.min(1, (ts - start) / duration);
      var eased = 1 - Math.pow(1 - t, 3);
      var val = from + (to - from) * eased;
      refs.leftEye.draw(val); refs.rightEye.draw(val);
      if (t < 1) scheduleFrame(frame); else if (done) done();
    }
    scheduleFrame(frame);
  }

  // >>> ESTRUTURA DO CADERNO EM 3D DA VERSÃO 2 INSERIDA AQUI <<<
  function createBookScene() {
    var stageEl = make('div', { className: 'dn-book-stage' }, root);
    make('div', { className: 'dn-book-glow' }, stageEl);
    var book = make('div', { className: 'dn-book' }, stageEl);
    make('div', { className: 'dn-board' }, book);
    
    // Onde a mágica acontece: o papel do caderno de fundo
    var pages = make('div', { className: 'dn-pages' }, book);

    var cover = make('div', { className: 'dn-cover' }, book);
    var front = make('div', { className: 'dn-face dn-cover-front' }, cover);
    createCoverLogo(front); // Logo mantido como pedido
    make('div', { className: 'dn-face dn-cover-back' }, cover);

    // Sistema de escrita, vetores e caneta mantidos EXATAMENTE da versão final
    // (injetados no bloco pages do caderno antigo)
    var writeSvg = svg('svg', { class: 'dn-write-svg', viewBox: '0 0 380 460', preserveAspectRatio: 'none', 'aria-hidden': 'true' }, pages);
    var pen = make('div', { className: 'dn-pen' }, pages);
    make('div', { className: 'dn-pen-cap' }, pen);
    make('div', { className: 'dn-pen-clip' }, pen);
    make('div', { className: 'dn-pen-body' }, pen);
    make('div', { className: 'dn-pen-grip' }, pen);
    make('div', { className: 'dn-pen-nib' }, pen);

    var counter = make('div', { className: 'dn-countdown' }, stageEl);
    make('div', {}, counter, '40');
    make('small', {}, counter, '秒');
    var caption = make('div', { className: 'dn-book-caption' }, stageEl, '名前は記された');
    
    bookRef = { stage: stageEl, book: book, cover: cover, writeSvg: writeSvg, pen: pen, counter: counter, counterNumber: counter.firstChild, caption: caption };
    return bookRef;
  }

  function bloodDrops(svgParent, x, y, seed) {
    for (var j = 0; j < 2; j++) {
      var drop = svg('path', { class: 'dn-blood-drop', d: 'M0 0 C-3 5 -3 8 0 10 C3 8 3 5 0 0 Z', transform: 'translate(' + (x + j * 5) + ' ' + (y + j * 2) + ') scale(' + (0.55 + ((seed + j) % 3) * .12) + ')' }, svgParent);
      later(80 + j * 110, function (d) { return function () { d.classList.add('is-falling'); }; }(drop));
    }
  }

  // ALFABETO INTOCADO
  var HAND_STROKES = {
    A:{w:104,s:['M8 92 C25 61 42 27 54 8 C66 34 81 65 94 92','M28 62 C44 57 62 57 79 62']},
    B:{w:101,s:['M18 92 C20 63 21 35 21 10','M22 11 C49 4 80 12 78 31 C77 45 51 50 22 49','M22 49 C53 44 85 51 82 72 C79 92 43 97 18 92']},
    C:{w:101,s:['M86 18 C66 3 39 6 22 27 C3 50 11 81 37 91 C56 100 77 86 89 73']},
    D:{w:105,s:['M18 92 C20 63 21 35 21 10','M22 11 C72 2 91 29 87 54 C84 81 55 99 18 92']},
    E:{w:94,s:['M23 11 C22 37 21 64 19 92','M23 12 C45 9 67 10 86 12','M22 49 C40 47 56 47 72 49','M20 91 C43 89 65 90 87 91']},
    F:{w:92,s:['M22 92 C22 63 23 35 23 11','M23 12 C45 9 67 10 86 12','M22 49 C40 47 56 47 72 49']},
    G:{w:106,s:['M86 19 C67 4 38 7 21 28 C4 49 11 80 36 91 C57 100 82 83 84 61 C70 61 60 62 49 64']},
    H:{w:105,s:['M20 10 C20 36 18 64 18 92','M84 10 C82 37 82 64 82 92','M20 52 C40 48 62 48 82 52']},
    I:{w:68,s:['M18 12 C29 10 39 11 50 12','M34 12 C32 39 32 65 31 91','M17 91 C29 89 41 90 52 91']},
    J:{w:98,s:['M25 12 C44 10 62 11 82 12','M67 12 C66 41 70 67 57 84 C44 102 17 91 14 75']},
    K:{w:101,s:['M20 10 C20 37 18 64 18 92','M80 12 C63 29 43 47 22 60','M43 49 C56 66 69 80 86 92']},
    L:{w:90,s:['M22 10 C22 37 19 65 20 92 C40 92 63 91 84 90']},
    M:{w:122,s:['M13 92 C14 62 15 34 16 10 C31 34 43 54 59 69 C74 50 88 29 105 10 C105 39 106 65 108 92']},
    N:{w:109,s:['M18 92 C19 63 20 36 20 10 C40 37 63 67 86 92 C86 64 87 36 89 10']},
    O:{w:107,s:['M55 9 C32 7 15 26 15 51 C14 76 31 93 53 92 C77 92 91 72 91 48 C91 24 76 9 55 9 Z']},
    P:{w:98,s:['M19 93 C20 64 21 36 22 10','M23 11 C51 5 79 13 78 32 C78 51 49 54 21 50']},
    Q:{w:108,s:['M55 9 C32 7 15 26 15 51 C14 76 31 93 53 92 C77 92 91 72 91 48 C91 24 76 9 55 9 Z','M62 69 C71 81 82 90 96 98']},
    R:{w:102,s:['M19 93 C20 64 21 36 22 10','M23 11 C51 5 79 13 78 32 C78 51 49 54 21 50','M43 51 C56 66 69 80 87 93']},
    S:{w:98,s:['M82 17 C65 5 35 6 25 22 C13 41 40 48 58 55 C83 65 78 85 56 91 C39 96 22 88 14 78']},
    T:{w:105,s:['M10 13 C35 10 66 11 93 12','M53 12 C51 40 50 66 49 92']},
    U:{w:108,s:['M18 11 C18 36 15 65 27 82 C40 101 66 95 79 78 C90 62 88 34 88 11']},
    V:{w:104,s:['M13 11 C28 38 41 67 54 92 C68 66 81 37 94 11']},
    W:{w:136,s:['M10 11 C19 39 27 67 38 91 C51 66 61 41 68 20 C75 43 83 68 94 91 C108 64 119 37 128 11']},
    X:{w:103,s:['M17 12 C35 38 62 67 86 92','M85 11 C62 38 39 67 16 92']},
    Y:{w:103,s:['M14 11 C30 32 43 47 54 58 C67 43 80 27 91 11','M54 58 C53 70 52 82 51 93']},
    Z:{w:101,s:['M17 12 C40 10 63 11 86 12 C63 38 40 66 16 91 C39 90 62 91 87 90']},
    a:{w:85,s:['M70 38 C61 17 35 21 23 42 C8 67 32 87 51 72 C64 61 69 42 66 27 C64 47 63 72 76 81']},
    b:{w:83,s:['M29 13 C27 38 24 63 22 85','M27 54 C40 33 63 34 73 51 C84 72 57 88 39 80 C31 77 26 67 27 54']},
    c:{w:81,s:['M71 39 C59 22 34 24 22 43 C7 66 33 86 63 67']},
    d:{w:86,s:['M70 38 C58 18 33 22 22 42 C8 65 32 87 51 72 C64 61 69 42 66 26 C64 48 64 73 77 82']},
    e:{w:82,s:['M21 54 C39 53 67 44 64 34 C60 18 34 28 23 45 C8 68 35 87 66 66']},
    f:{w:65,s:['M30 85 C38 60 42 31 55 14 C63 4 77 15 69 29','M16 44 C32 42 50 41 65 40']},
    g:{w:85,s:['M68 42 C59 23 34 24 22 43 C8 65 32 82 51 69 C64 59 68 38 65 26 C64 53 64 77 50 91 C40 102 24 94 22 85']},
    h:{w:84,s:['M28 13 C25 38 22 64 20 85','M27 57 C39 36 53 32 62 39 C72 47 63 70 61 84']},
    i:{w:52,s:['M28 43 C25 56 23 71 24 83','M34 24 L35 22']},
    j:{w:57,s:['M43 43 C39 61 38 81 29 93 C23 101 12 95 17 86','M49 24 L50 22']},
    k:{w:82,s:['M28 13 C25 38 22 64 20 85','M65 37 C52 48 39 58 27 65','M43 56 C54 67 65 77 75 84']},
    l:{w:54,s:['M35 13 C28 38 23 63 30 77 C36 88 50 80 58 69']},
    m:{w:112,s:['M18 43 C16 57 15 71 14 84','M20 54 C32 35 42 37 42 51 L39 83','M42 52 C54 34 65 37 64 51 L62 83','M64 52 C75 36 87 39 86 53 L84 83']},
    n:{w:82,s:['M19 43 C17 57 15 71 14 84','M21 55 C35 33 52 37 51 53 L49 84']},
    o:{w:82,s:['M46 29 C28 27 15 44 20 63 C25 84 51 87 64 67 C78 46 64 29 46 29 Z']},
    p:{w:83,s:['M20 43 C17 66 14 86 10 101','M23 52 C39 33 62 36 68 52 C75 74 45 84 23 69']},
    q:{w:83,s:['M68 42 C59 23 34 24 22 43 C8 65 32 82 51 69 C64 59 68 38 65 26','M65 39 C63 63 62 82 60 101']},
    r:{w:64,s:['M19 43 C17 57 15 71 14 84','M22 54 C31 40 44 35 51 43']},
    s:{w:78,s:['M65 36 C52 24 28 29 26 43 C24 55 52 54 58 66 C65 82 36 88 19 74']},
    t:{w:70,s:['M39 20 C34 40 28 63 31 77 C34 86 48 80 54 74','M20 44 C34 42 49 42 62 41']},
    u:{w:84,s:['M21 43 C18 58 14 76 26 81 C38 86 49 65 55 44 C51 59 49 78 61 82 C69 84 76 75 80 68']},
    v:{w:80,s:['M20 42 C29 59 36 74 44 83 C53 66 62 50 72 39']},
    w:{w:112,s:['M15 43 C23 59 29 72 36 83 C44 69 51 55 56 43 C61 59 66 72 72 82 C84 65 92 50 100 40']},
    x:{w:80,s:['M19 42 C34 55 55 70 72 83','M68 39 C51 55 35 69 18 83']},
    y:{w:82,s:['M20 43 C17 58 18 75 30 80 C42 84 52 64 58 43 C54 64 49 83 41 94 C34 101 21 95 22 86']},
    z:{w:80,s:['M22 42 C40 40 55 39 70 38 C55 52 37 69 20 82 C38 81 55 80 73 78']},
    '0':{w:86,s:['M48 12 C27 12 18 34 19 54 C19 75 31 91 49 89 C68 88 76 64 75 43 C74 24 63 12 48 12 Z']},
    '1':{w:58,s:['M17 29 C27 23 34 17 42 10 C41 36 40 63 39 91','M24 91 C35 90 46 90 54 91']},
    '2':{w:83,s:['M18 30 C25 12 54 7 68 22 C83 39 58 57 43 68 C32 76 24 84 19 91 C39 90 58 90 74 91']},
    '3':{w:82,s:['M19 22 C34 9 58 10 68 24 C77 37 59 48 43 49','M42 49 C62 45 77 57 72 74 C67 94 39 98 19 83']},
    '4':{w:86,s:['M60 91 C61 62 61 34 63 10 C48 34 32 55 14 67 C34 66 55 66 77 67']},
    '5':{w:82,s:['M67 13 C49 12 34 12 22 13 L20 45 C36 35 58 37 69 51 C84 71 64 91 42 91 C31 91 22 86 16 79']},
    '6':{w:84,s:['M65 15 C45 8 27 29 22 49 C16 70 27 91 47 91 C67 91 77 71 67 56 C58 43 36 45 22 60']},
    '7':{w:82,s:['M15 13 C36 11 57 12 76 13 C61 37 42 65 27 91']},
    '8':{w:84,s:['M46 48 C25 43 23 25 35 15 C47 5 66 13 66 27 C66 40 54 47 41 51 C22 58 20 78 35 88 C53 100 73 85 69 69 C67 59 57 52 46 48 Z']},
    '9':{w:84,s:['M65 52 C52 68 28 62 24 45 C19 26 34 11 50 13 C71 15 76 38 70 58 C65 75 53 87 34 92']},
    ' ':{w:55,s:[]},
    '_':{w:82,s:['M11 94 C33 92 57 93 78 92']},
    '-':{w:59,s:['M14 57 C27 55 42 55 54 56']},
    '.':{w:38,s:['M20 83 L21 80']},
    ',':{w:40,s:['M24 81 C24 89 20 95 16 100']},
    '!':{w:48,s:['M23 12 C22 34 22 57 23 66','M23 84 L24 82']},
    '?':{w:76,s:['M16 28 C22 10 51 6 64 23 C77 42 51 50 42 63','M41 83 L42 81']},
    '@':{w:105,s:['M77 65 C63 81 38 80 27 63 C13 41 32 18 55 22 C76 25 82 43 74 61 C68 76 53 67 54 52 C55 38 65 34 76 40']},
    '#':{w:90,s:['M35 15 C29 38 24 63 19 87','M64 15 C58 38 53 63 48 87','M14 43 C36 41 58 41 79 42','M10 64 C32 62 55 62 75 63']},
    '+':{w:78,s:['M42 26 C41 44 40 63 39 82','M17 55 C34 54 52 54 68 55']},
    '=':{w:78,s:['M15 44 C34 43 54 43 70 44','M15 65 C34 64 54 64 70 65']},
    '/':{w:62,s:['M51 10 C40 37 28 65 16 92']},
    '\\':{w:62,s:['M16 10 C28 37 40 65 51 92']},
    ':':{w:42,s:['M22 39 L23 37','M22 81 L23 79']},
    ';':{w:42,s:['M22 39 L23 37','M23 77 C23 86 19 93 15 98']},
    "'":{w:34,s:['M20 12 C21 20 20 27 17 32']},
    '"':{w:50,s:['M17 12 C18 20 17 27 15 31','M35 12 C36 20 35 27 33 31']},
    '(': {w:48,s:['M35 8 C14 30 13 70 35 94']},
    ')': {w:48,s:['M15 8 C36 30 37 70 15 94']},
    '[': {w:48,s:['M34 9 L17 9 L17 93 L34 93']},
    ']': {w:48,s:['M15 9 L32 9 L32 93 L15 93']},
    '&':{w:94,s:['M68 90 C46 71 26 50 28 32 C30 14 54 10 61 25 C68 39 48 57 32 69 C16 83 34 96 52 86 C64 79 73 65 81 51']}
  };

  function getHandSpec(character) {
    if (HAND_STROKES[character]) return HAND_STROKES[character];
    var decomposed = character;
    try { if (character.normalize) decomposed = character.normalize('NFD'); } catch (e) {}
    var base = Array.from(decomposed)[0] || character;
    var baseSpec = HAND_STROKES[base];
    var marks = Array.from(decomposed).slice(1);
    if (baseSpec) {
      var extra = [];
      marks.forEach(function (mark) {
        if (mark === '\u0301') extra.push('M48 1 C54 -5 59 -11 63 -17');
        else if (mark === '\u0300') extra.push('M39 -15 C43 -9 48 -3 53 1');
        else if (mark === '\u0302') extra.push('M35 0 L49 -13 L64 0');
        else if (mark === '\u0303') extra.push('M30 -5 C40 -13 48 3 58 -5 C64 -9 69 -7 74 -4');
        else if (mark === '\u0308') extra.push('M38 -3 L39 -6','M59 -3 L60 -6');
        else if (mark === '\u0327') extra.push('M43 94 C51 101 44 108 39 111');
        else if (mark === '\u030a') extra.push('M43 -4 C32 -13 46 -22 54 -13 C61 -5 47 0 43 -4');
      });
      return { w: baseSpec.w, s: baseSpec.s.concat(extra) };
    }
    return null;
  }

  function svgPointInWriteArea(book, element, x, y) {
    try {
      var pt = book.writeSvg.createSVGPoint();
      pt.x = x; pt.y = y;
      var screenPoint = pt.matrixTransform(element.getScreenCTM());
      return screenPoint.matrixTransform(book.writeSvg.getScreenCTM().inverse());
    } catch (e) {
      return { x: x, y: y };
    }
  }

  function setPenPoint(book, point) {
    var leftPct = 3 + (point.x / 380) * 94;
    var topPct = 5 + (point.y / 460) * 90;
    book.pen.style.left = 'calc(' + leftPct.toFixed(3) + '% - 10px)';
    book.pen.style.top = 'calc(' + topPct.toFixed(3) + '% - 200px)';
  }

  function animatePenTravel(book, from, to, duration) {
    return new Promise(function (resolve) {
      if (!alive) { resolve(); return; }
      if (!from) { setPenPoint(book, to); resolve(); return; }
      var start = null;
      function frame(ts) {
        if (!alive || phase !== 'writing') { resolve(); return; }
        if (start === null) start = ts;
        var k = Math.min(1, (ts - start) / duration);
        var eased = k * k * (3 - 2 * k);
        setPenPoint(book, { x: from.x + (to.x - from.x) * eased, y: from.y + (to.y - from.y) * eased });
        if (k < 1) scheduleFrame(frame); else resolve();
      }
      scheduleFrame(frame);
    });
  }

  function animateHandStroke(book, step) {
    return new Promise(function (resolve) {
      if (!alive || phase !== 'writing') { resolve(); return; }
      var path = step.node;
      path.classList.add('is-drawing');
      book.pen.classList.add('is-visible');
      var start = null;
      function frame(ts) {
        if (!alive || phase !== 'writing') { resolve(); return; }
        if (start === null) start = ts;
        var k = Math.min(1, (ts - start) / step.duration);
        var eased = k * k * (3 - 2 * k);
        var progress = step.length * eased;
        if (step.fallback) {
          path.style.strokeDashoffset = String(step.length * (1 - eased));
          var fallbackPoint = {
            x: step.from.x + (step.to.x - step.from.x) * eased,
            y: step.from.y + (step.to.y - step.from.y) * eased
          };
          setPenPoint(book, fallbackPoint);
        } else {
          path.style.strokeDashoffset = String(step.length - progress);
          var raw = path.getPointAtLength(progress);
          setPenPoint(book, svgPointInWriteArea(book, path, raw.x, raw.y));
        }
        if (k < 1) scheduleFrame(frame);
        else {
          path.style.strokeDashoffset = '0';
          var endPoint = step.fallback ? step.to : svgPointInWriteArea(book, path, path.getPointAtLength(step.length));
          resolve(endPoint);
        }
      }
      scheduleFrame(frame);
    });
  }

  function drawName(book, name) {
    return new Promise(function (resolve) {
      var clean = Array.from(String(name || 'Visitante'));
      var specs = clean.map(function (ch) {
        var spec = getHandSpec(ch);
        return { ch: ch, spec: spec, advance: spec ? spec.w : 90 };
      });
      var gapUnits = 8;
      var totalUnits = specs.reduce(function (sum, item) { return sum + item.advance; }, 0) + Math.max(0, specs.length - 1) * gapUnits;
      var scaleX = Math.min(.42, 318 / Math.max(1, totalUnits));
      var scaleY = scaleX * 1.45;
      var totalWidth = totalUnits * scaleX;
      var x = (380 - totalWidth) / 2;
      var yTop = 246;
      var writingGroup = svg('g', { transform: 'rotate(-13 190 310)' }, book.writeSvg);
      var steps = [];
      
      specs.forEach(function (item, charIndex) {
        var glyphGroup = svg('g', { transform: 'translate(' + x.toFixed(3) + ' ' + yTop + ') scale(' + scaleX.toFixed(5) + ' ' + scaleY.toFixed(5) + ')' }, writingGroup);
        var paths = item.spec ? item.spec.s : null;
        if (paths && paths.length) {
          paths.forEach(function (d, strokeIndex) {
            var node = svg('path', { class: 'dn-hand-path', d: d }, glyphGroup);
            var len = 1;
            try { len = Math.max(1, node.getTotalLength()); } catch (e) { len = 100; }
            node.style.setProperty('--path-length', String(len));
            node.style.strokeDasharray = String(len);
            node.style.strokeDashoffset = String(len);
            var duration = Math.max(155, Math.min(560, len * scaleX * 1.45 * 7.5));
            steps.push({ node: node, length: len, duration: duration, charIndex: charIndex, lastForChar: strokeIndex === paths.length - 1, fallback: false });
          });
        } else {
          var nodeText = svg('text', { class: 'dn-fallback-glyph', x: 0, y: 91, 'font-size': 90, 'font-family': 'serif', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, glyphGroup);
          nodeText.textContent = item.ch;
          var estimatedLength = Math.max(65, item.advance * 2.3);
          nodeText.style.strokeDasharray = String(estimatedLength);
          nodeText.style.strokeDashoffset = String(estimatedLength);
          var from = svgPointInWriteArea(book, nodeText, 0, 62);
          var to = svgPointInWriteArea(book, nodeText, item.advance, 62);
          steps.push({ node: nodeText, length: estimatedLength, duration: 430, charIndex: charIndex, lastForChar: true, fallback: true, from: from, to: to });
        }
        x += (item.advance + gapUnits) * scaleX;
      });

      void book.writeSvg.getBoundingClientRect();
      var previousPoint = null;
      var sequence = Promise.resolve();
      steps.forEach(function (step, index) {
        sequence = sequence.then(function () {
          if (!alive || phase !== 'writing') return null;
          var startPoint;
          if (step.fallback) startPoint = step.from;
          else {
            var pt = step.node.getPointAtLength(0);
            startPoint = svgPointInWriteArea(book, step.node, pt.x, pt.y);
          }
          return animatePenTravel(book, previousPoint, startPoint, previousPoint ? 75 : 0).then(function () {
            if (!alive || phase !== 'writing') return null;
            return animateHandStroke(book, step);
          }).then(function (endPoint) {
            if (endPoint) previousPoint = endPoint;
            if (alive && phase === 'writing' && step.lastForChar && (step.charIndex % 3 === 2 || step.charIndex === specs.length - 1)) {
              bloodDrops(book.writeSvg, previousPoint.x, previousPoint.y, step.charIndex);
            }
            return new Promise(function (r) { later(22, r); });
          });
        });
      });
      sequence.then(function () {
        if (alive && phase === 'writing') {
          book.pen.classList.remove('is-visible');
          book.caption.classList.add('is-visible');
        }
        resolve();
      }).catch(function () { resolve(); });
    });
  }

  function runCountdown(book) {
    return new Promise(function (resolve) {
      book.counter.classList.add('is-visible');
      var count = 40;
      book.counterNumber.textContent = String(count);
      var step = CONFIG.reducedMotion ? 25 : CONFIG.countdownStepMs;
      function next() {
        if (!alive) return resolve();
        count--;
        book.counterNumber.textContent = String(Math.max(0, count));
        book.counter.style.transform = 'scale(' + (count % 2 ? '1.035' : '1') + ')';
        if (count <= 0) {
          later(380, resolve);
        } else {
          later(step, next);
        }
      }
      later(step, next);
    });
  }

  function flash() {
    if (!root) return;
    var f = root.querySelector('.dn-flash');
    if (!f) return;
    f.classList.remove('is-flashing');
    void f.offsetWidth;
    f.classList.add('is-flashing');
  }

  function audioFailControl() {
    if ((!alive && !profileRevealed) || audioButton || !audio) return;
    audioButton = make('button', { id: 'dn-audio-button', type: 'button' }, document.body, '▶ TOCAR A RISADA DO KIRA');
    audioButton.addEventListener('click', function () {
      if (!audio) return;
      audio.currentTime = 0;
      audio.play().then(function () { if (audioButton) audioButton.remove(); audioButton = null; }).catch(function () {});
    });
  }

  function tryPlayAudio() {
    if (!audio) return;
    audio.volume = CONFIG.audioVolume;
    audio.currentTime = 0;
    var p;
    try { p = audio.play(); } catch (e) { audioFailControl(); return; }
    if (p && typeof p.then === 'function') {
      p.then(function () { if (audioButton) { audioButton.remove(); audioButton = null; } })
       .catch(function () { audioFailControl(); });
    }
  }

  function teardown(showProfile) {
    if (!alive) return;
    alive = false;
    timers.forEach(clearTimeout);
    rafIds.forEach(cancelAnimationFrame);
    if (root) root.remove();
    if (createdStyle) createdStyle.remove();
    if (audioButton && !showProfile) audioButton.remove();
    document.documentElement.style.overflow = previousOverflow;
    document.removeEventListener('keydown', onKey, true);
    if (root) root.removeEventListener('pointerdown', onPointer);
    if (audio && !showProfile) { audio.pause(); audio.currentTime = 0; audio.remove(); audio = null; }
    window.__DN_MASTER_PROTOTYPE__ = false;
  }

  function abortIntro() {
    if (!alive) return;
    phase = 'aborted';
    if (root) {
      root.style.transition = 'opacity .25s ease';
      root.style.opacity = '0';
    }
    later(280, function () { teardown(false); });
  }

  function revealProfile() {
    if (!alive) return;
    profileRevealed = true;
    phase = 'complete';
    if (root) root.classList.add('is-fading');
    tryPlayAudio();
    later(1650, function () { teardown(true); });
  }

  function startCloseBook(book) {
    if (!alive) return;
    phase = 'closing';
    book.counter.classList.remove('is-visible');
    book.caption.classList.remove('is-visible');
    book.pen.classList.remove('is-visible');
    book.book.classList.add('is-closing');
    flash();
    later(1180, revealProfile);
  }

  function runFullSequence(book, name) {
    if (!alive) return;
    phase = 'book-enter';
    book.stage.classList.add('is-visible');
    scheduleFrame(function () { book.book.classList.add('is-arrived'); });
    later(CONFIG.bookEnterMs, function () {
      if (!alive) return;
      phase = 'opening';
      book.book.classList.add('is-open');
      book.cover.classList.add('is-open');
      flash();
      later(CONFIG.bookOpenMs, function () {
        if (!alive) return;
        phase = 'writing';
        drawName(book, name).then(function () {
          if (!alive) return;
          phase = 'countdown';
          runCountdown(book).then(function () {
            if (alive) startCloseBook(book);
          });
        });
      });
    });
  }

  var eyeRefs = null;
  var onKey = function (e) {
    if (e.key === 'Escape') { e.preventDefault(); abortIntro(); return; }
    if (e.key === 'Enter' && phase === 'eyes') {
      e.preventDefault();
      e.stopPropagation();
      enterBook();
    }
  };
  var onPointer = function (e) {
    if (phase !== 'eyes' || entered) return;
    if (e.button != null && e.button !== 0) return;
    enterBook();
  };

  function enterBook() {
    if (!alive || phase !== 'eyes' || entered) return;
    entered = true;
    phase = 'eyes-closing';
    if (eyeRefs) {
      eyeRefs.title.classList.add('is-out');
      eyeRefs.info.classList.add('is-out');
      eyeRefs.prompt.style.opacity = '0';
      tweenEyes(eyeRefs, 0, 1, CONFIG.eyeCloseMs, function () {
        eyeRefs.eyes.classList.remove('is-visible');
        eyeRefs.eyes.classList.add('is-out');
        later(260, function () {
          eyeRefs.eyes.remove(); eyeRefs.title.remove(); eyeRefs.info.remove(); eyeRefs.prompt.remove();
          var name = eyeRefs.profileName || 'Visitante';
          var book = createBookScene();
          runFullSequence(book, name);
        });
      });
    }
  }

  function run(profile) {
    if (!alive) return;
    previousOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    audio = make('audio', { id: 'dn-kira-laugh', preload: 'auto', src: CONFIG.audioUrl }, document.body);
    audio.volume = CONFIG.audioVolume;
    audio.addEventListener('error', function () { });
    audio.addEventListener('ended', function () {
      if (audioButton) { audioButton.remove(); audioButton = null; }
      if (audio && audio.parentNode) audio.remove();
      audio = null;
    });

    eyeRefs = makeRoot(profile);
    eyeRefs.profileName = profile.name || 'Visitante';
    phase = 'eyes';
    root.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey, true);
    scheduleFrame(function () { root.classList.add('is-visible'); eyeRefs.eyes.classList.add('is-visible'); });
    tweenEyes(eyeRefs, 1, 0, CONFIG.eyeOpenMs);
    
    if (!CONFIG.reducedMotion) {
      var shakeStart = performance.now();
      function shake(ts) {
        if (!alive || phase !== 'eyes') return;
        var elapsed = ts - shakeStart;
        var strength = elapsed < 600 ? 1 : .22;
        var x = (Math.random() - .5) * 5 * strength;
        var y = (Math.random() - .5) * 4 * strength;
        var r = (Math.random() - .5) * .16 * strength;
        root.style.transform = 'translate(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px) rotate(' + r.toFixed(3) + 'deg)';
        scheduleFrame(shake);
      }
      scheduleFrame(shake);
    }
    later(60000, function () { if (alive && phase !== 'complete') abortIntro(); });
  }

  window.addEventListener('error', function (e) {
    if (alive && root && e && /dn-master|Death_Note|createBookScene|drawName/i.test(String(e.message || ''))) abortIntro();
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { getProfile().then(run); }, { once: true });
  } else {
    getProfile().then(run);
  }
})();
/* Fim entrada Death Note */


/* Simo Haya */
(function() {
    // Verifica se é a página do Simo Häyhä (usamos 'includes' para evitar problemas com o 'ä' na URL)
    const pageName = mw.config.get("wgPageName");
    if (!pageName || !pageName.includes("Simo_H") || !pageName.includes("Shuumatsu")) {
        return;
    }

    // Evita duplicar se já estiver a rodar
    if (document.getElementById("simo-intro-overlay")) return;

    // 1. ESTILOS DA EMBOSCADA (Tiros, Fumaça e Tremores)
    const styleEl = document.createElement("style");
    styleEl.innerHTML = `
        /* Overlay que serve como o "vidro" do monitor */
        .simo-overlay {
            position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
            z-index: 2147483647; /* Acima de tudo na Fandom */
            pointer-events: none; /* Deixa ver a página por trás, mas os tiros ficam em cima */
            background-color: transparent;
            overflow: hidden;
            transition: opacity 1.5s ease;
        }
        .simo-overlay.fade-out {
            opacity: 0;
        }

        /* O clarão do tiro do rifle */
        .simo-flash {
            position: absolute; top: 0; left: 0; width: 100%; height: 100%;
            background: #ffffff; opacity: 0; pointer-events: none; z-index: 5;
        }
        .simo-flash.active {
            animation: sniperFlash 0.15s ease-out;
        }
        @keyframes sniperFlash {
            0% { opacity: 0.9; }
            100% { opacity: 0; }
        }

        /* Tremor violento na tela inteira */
        body.simo-shake-active {
            animation: sniperShake 0.2s cubic-bezier(.36,.07,.19,.97) both;
        }
        @keyframes sniperShake {
            0% { transform: translate(0, 0) rotate(0deg); }
            20% { transform: translate(-15px, 15px) rotate(-1deg); }
            40% { transform: translate(15px, -15px) rotate(1.5deg); }
            60% { transform: translate(-10px, 10px) rotate(-0.5deg); }
            80% { transform: translate(10px, -10px) rotate(0.5deg); }
            100% { transform: translate(0, 0) rotate(0deg); }
        }

        /* O buraco e estilhaços de vidro */
        .simo-crack {
            position: absolute; transform: translate(-50%, -50%) scale(0);
            pointer-events: none; z-index: 2;
            animation: crackAppear 0.05s ease-out forwards;
            filter: drop-shadow(0px 0px 2px rgba(0,0,0,0.8));
        }
        @keyframes crackAppear {
            to { transform: translate(-50%, -50%) scale(1); }
        }

        /* Fumaça do impacto da bala */
        .simo-smoke {
            position: absolute; transform: translate(-50%, -50%) scale(0.2);
            width: 140px; height: 140px;
            background: radial-gradient(circle, rgba(230, 235, 240, 0.9) 0%, rgba(180, 180, 180, 0.5) 40%, rgba(0,0,0,0) 70%);
            border-radius: 50%; pointer-events: none; z-index: 3;
            opacity: 1; filter: blur(5px);
            animation: smokeExpand 2.5s cubic-bezier(0.1, 0.8, 0.3, 1) forwards;
        }
        @keyframes smokeExpand {
            0% { transform: translate(-50%, -50%) scale(0.2); opacity: 1; filter: blur(2px); }
            50% { transform: translate(-50%, -70%) scale(1.5); opacity: 0.6; filter: blur(10px); }
            100% { transform: translate(-50%, -100%) scale(2.5); opacity: 0; filter: blur(20px); }
        }
    `;
    document.head.appendChild(styleEl);

    const overlay = document.createElement("div");
    overlay.id = "simo-intro-overlay";
    overlay.className = "simo-overlay";

    const flash = document.createElement("div");
    flash.className = "simo-flash";
    overlay.appendChild(flash);
    document.body.appendChild(overlay);

    // Função que gera as rachaduras em formato de teia de aranha (SVG)
    function getCrackSVG(rot) {
        return `
        <svg viewBox="0 0 200 200" style="transform: rotate(${rot}deg); width: 100%; height: 100%;">
            <!-- Buraco central da bala -->
            <circle cx="100" cy="100" r="4" fill="#000" />
            <circle cx="100" cy="100" r="8" fill="rgba(0,0,0,0.7)" />
            <circle cx="100" cy="100" r="10" fill="none" stroke="rgba(255,255,255,0.9)" stroke-width="1.5" />
            
            <!-- Rachaduras principais -->
            <path d="M100 100 L20 20 M100 100 L180 30 M100 100 L170 180 M100 100 L30 160 M100 100 L50 90 M100 100 L100 15 M100 100 L190 100" stroke="rgba(255,255,255,0.8)" stroke-width="1.5" stroke-linecap="round" fill="none" />
            
            <!-- Estilhaços secundários -->
            <path d="M100 100 L5 50 M100 100 L150 5 M100 100 L195 195 M100 100 L5 195" stroke="rgba(255,255,255,0.4)" stroke-width="1" stroke-linecap="round" fill="none" />
            
            <!-- Ligações transversais da teia de vidro -->
            <path d="M50 90 L20 20 M180 30 L190 100 M170 180 L30 160" stroke="rgba(255,255,255,0.5)" stroke-width="1" fill="none" />
        </svg>
        `;
    }

    // Função que executa um tiro
    function fireShot(x, y, isHeadshot) {
        // 1. Tremor na tela
        document.body.classList.remove("simo-shake-active");
        void document.body.offsetWidth; // Força o reflow do navegador para reiniciar a animação
        document.body.classList.add("simo-shake-active");

        // 2. Clarão branco
        flash.classList.remove("active");
        void flash.offsetWidth;
        flash.classList.add("active");

        // 3. Rachadura do Vidro
        const crack = document.createElement("div");
        crack.className = "simo-crack";
        crack.style.left = x + "vw";
        crack.style.top = y + "vh";
        
        // Se for o tiro final (Headshot no centro), o estrago no vidro é maior
        const size = isHeadshot ? 450 : (Math.random() * 100 + 200); 
        crack.style.width = size + "px";
        crack.style.height = size + "px";
        crack.innerHTML = getCrackSVG(Math.random() * 360);
        overlay.appendChild(crack);

        // 4. Fumaça saindo do buraco
        const smoke = document.createElement("div");
        smoke.className = "simo-smoke";
        smoke.style.left = x + "vw";
        smoke.style.top = y + "vh";
        if (isHeadshot) {
            smoke.style.width = "200px"; 
            smoke.style.height = "200px";
        }
        overlay.appendChild(smoke);
    }

    // Cronograma dos tiros (5 tiros no total)
    // Coordenadas espalhadas para simular o atirador ajustando a mira, com o último bem no centro.
    const shots = [
        { delay: 300,  x: 20 + Math.random()*15, y: 30 + Math.random()*20, final: false }, // Superior esquerdo
        { delay: 900,  x: 75 + Math.random()*10, y: 25 + Math.random()*15, final: false }, // Superior direito
        { delay: 1500, x: 80 + Math.random()*10, y: 70 + Math.random()*15, final: false }, // Inferior direito
        { delay: 2100, x: 30 + Math.random()*15, y: 75 + Math.random()*10, final: false }, // Inferior esquerdo
        { delay: 2800, x: 50, y: 50, final: true } // Tiro Final Perfeito no Centro
    ];

    // Dispara a sequência
    shots.forEach(shot => {
        setTimeout(() => {
            fireShot(shot.x, shot.y, shot.final);
        }, shot.delay);
    });

    // 2 Segundos após o ÚLTIMO tiro (2800ms + 2000ms de espera = 4800ms)
    setTimeout(() => {
        // Dissolve os estilhaços e a fumaça
        overlay.classList.add("fade-out");
        
        // Remove a classe de tremor do body por segurança
        document.body.classList.remove("simo-shake-active");
        
        // Destrói os elementos após o fade out para não pesar a página
        setTimeout(() => {
            overlay.remove();
        }, 1500);
    }, 4800);

})();
/* fim do simo */

/* Começa de Ihwa */
(function() {
    const TARGET_PAGE = "Blog_de_usuário:Whitekl/Ihwa"; 
    const TARGET_HREF = "Whitekl/Ihwa";
    const isTargetPage = mw.config.get("wgPageName") === TARGET_PAGE;

    // ==========================================
    // 1. ESTILOS GLOBAIS (EXPLOSÃO E TRANSIÇÃO)
    // ==========================================
    if (!document.getElementById("iwha-global-styles")) {
        const globalStyles = document.createElement("style");
        globalStyles.id = "iwha-global-styles";
        globalStyles.innerHTML = `
            .iwha-explosion-wrapper {
                position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
                z-index: 2147483647; pointer-events: none;
                display: flex; align-items: center; justify-content: center;
                overflow: hidden; background: transparent;
            }
            .iwha-explosion-wrapper.black-bg { background: #000000; }
            
            .iwha-slash-line {
                position: absolute; height: 3px; background: #ff0033;
                box-shadow: 0 0 20px #ff0033, 0 0 40px #990000;
                top: 50%; left: 50%; transform-origin: center;
                animation: iwhaSlashDraw 0.5s ease-out forwards, iwhaSlashGather 0.6s cubic-bezier(0.8, 0, 0.2, 1) var(--delay-gather) forwards;
            }
            @keyframes iwhaSlashDraw { 
                0% { width: 0; opacity: 0; transform: translate(-50%, -50%) rotate(var(--rot)) scaleX(0); } 
                100% { width: 150vw; opacity: 1; transform: translate(-50%, -50%) rotate(var(--rot)) scaleX(1); } 
            }
            @keyframes iwhaSlashGather { 
                0% { transform: translate(-50%, -50%) rotate(var(--rot)) scaleX(1); opacity: 1; } 
                100% { transform: translate(-50%, -50%) rotate(var(--rot)) scaleX(0); opacity: 1; } 
            }
            
            .iwha-blast-core {
                position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%);
                width: 0; height: 0; border-radius: 50%; background: #ffffff;
                box-shadow: 0 0 100px 50px #ff0033, 0 0 200px 100px #880015; opacity: 0;
                animation: iwhaBlastOut 0.8s ease-out 1.5s forwards;
            }
            @keyframes iwhaBlastOut {
                0% { width: 0; height: 0; opacity: 1; }
                30% { width: 80vw; height: 80vw; background: #ffffff; opacity: 1; }
                100% { width: 300vw; height: 300vw; background: #000000; box-shadow: none; opacity: 1; }
            }
        `;
        document.head.appendChild(globalStyles);
    }

    // Função que gera a Explosão Visual nas outras páginas
    function triggerExplosion(isBlackBg, callback) {
        const wrapper = document.createElement("div");
        wrapper.className = "iwha-explosion-wrapper" + (isBlackBg ? " black-bg" : "");
        
        for(let i=0; i<12; i++) {
            const slash = document.createElement("div");
            slash.className = "iwha-slash-line";
            slash.style.setProperty('--rot', (Math.random() * 180) + 'deg');
            slash.style.animationDelay = (Math.random() * 0.2) + 's';
            slash.style.setProperty('--delay-gather', (1.0 + Math.random() * 0.2) + 's');
            wrapper.appendChild(slash);
        }

        const blast = document.createElement("div");
        blast.className = "iwha-blast-core";
        wrapper.appendChild(blast);
        
        document.body.appendChild(wrapper);

        setTimeout(() => { if(callback) callback(wrapper); }, 2300);
    }

    // ==========================================
    // 2. INTERCEPTADOR GLOBAL
    // ==========================================
    if (!isTargetPage) {
        document.addEventListener("click", function(e) {
            const link = e.target.closest("a");
            if (link && link.href.includes(TARGET_HREF)) {
                if (e.button === 0 && !e.ctrlKey && !e.shiftKey && !e.metaKey) {
                    e.preventDefault();
                    triggerExplosion(false, function() {
                        sessionStorage.setItem("iwha_transition_done", "true");
                        window.location.href = link.href; 
                    });
                }
            }
        });
        return; 
    }

    // ==========================================
    // 3. O PERFIL DA IHWA
    // ==========================================

    if (document.getElementById("iwha-intro-overlay")) return;

    // Remove o scroll da página enquanto a intro rola
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";

    const eyeStyles = document.createElement("style");
    eyeStyles.innerHTML = `
        .iwha-overlay {
            position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
            background-color: #000000 !important; /* CORRIGIDO: Preto absoluto para barrar vazamento */
            z-index: 2147483646;
            display: flex; flex-direction: column; align-items: center; justify-content: center;
            overflow: hidden; transition: opacity 1.2s ease;
        }
        .iwha-overlay.fade-out { opacity: 0; pointer-events: none; }

        .iwha-eye-container::before {
            content: ''; position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%);
            width: 150vw; height: 150vh;
            background: radial-gradient(circle at center, rgba(160, 0, 25, 0.25) 0%, rgba(50, 0, 10, 0.1) 30%, rgba(0,0,0,0) 65%);
            z-index: -1; pointer-events: none; animation: pulseMassiveAura 4s infinite alternate ease-in-out;
        }
        @keyframes pulseMassiveAura {
            0% { transform: translate(-50%, -50%) scale(0.9); opacity: 0.7; }
            100% { transform: translate(-50%, -50%) scale(1.1); opacity: 1; }
        }

        @keyframes iwhaShake {
            0%, 100% { transform: translate(0, 0); }
            15% { transform: translate(-3px, 2px); }
            30% { transform: translate(3px, -2px); }
            45% { transform: translate(-2px, -3px); }
            60% { transform: translate(3px, 3px); }
            75% { transform: translate(-3px, -1px); }
            90% { transform: translate(2px, 2px); }
        }
        .iwha-eye-container { position: relative; z-index: 3; animation: iwhaShake 0.4s infinite ease-in-out; }
        .iwha-eye-svg { width: 600px; max-width: 95vw; height: auto; overflow: visible; }

        .iwha-cut-line { animation: iwhaFlashLine 1.4s ease-in-out forwards; }
        @keyframes iwhaFlashLine {
            0% { opacity: 0; stroke-width: 1px; }
            30% { opacity: 1; stroke-width: 6px; filter: drop-shadow(0 0 20px #ff0033); }
            60% { opacity: 1; stroke-width: 3px; }
            100% { opacity: 0; stroke-width: 0; }
        }

        .iwha-eyelid-top { transform: translateY(0); transition: transform 2.5s cubic-bezier(0.8, 0, 0.2, 1); }
        .iwha-eyelid-bottom { transform: translateY(0); transition: transform 2.5s cubic-bezier(0.8, 0, 0.2, 1); }
        
        .iwha-eyelid-top.is-open { transform: translateY(-130px); }
        .iwha-eyelid-bottom.is-open { transform: translateY(130px); }
        
        .iwha-eyelid-top.is-closed { transform: translateY(0); transition: transform 0.4s cubic-bezier(0.7, 0, 0.1, 1); }
        .iwha-eyelid-bottom.is-closed { transform: translateY(0); transition: transform 0.4s cubic-bezier(0.7, 0, 0.1, 1); }

        .iwha-iris, .iwha-iris-inner { opacity: 0; animation: iwhaFadeInElement 1.5s ease 0.6s forwards; }
        .iwha-pupil { opacity: 0; transform-origin: 300px 150px; animation: iwhaFadeInElement 1.5s ease 0.6s forwards, pupilTwitch 4s infinite ease-in-out 2s; }
        @keyframes iwhaFadeInElement { 0% { opacity: 0; transform: scale(0.7); } 100% { opacity: 1; transform: scale(1); } }
        @keyframes pupilTwitch {
            0%, 100% { transform: scale(1); } 25% { transform: scale(1.15); }
            30% { transform: scale(0.9); } 50% { transform: scale(1.05); } 80% { transform: scale(0.95); }
        }

        .flare-line { stroke-dasharray: 200; stroke-dashoffset: 200; animation: shootFlares 2.5s infinite ease-out; }
        @keyframes shootFlares {
            0% { stroke-dashoffset: 200; opacity: 0; }
            20% { opacity: var(--flare-opacity, 0.8); }
            80% { stroke-dashoffset: -50; opacity: 0; }
            100% { stroke-dashoffset: -200; opacity: 0; }
        }

        .iwha-background-chaos { position: absolute; width: 100vw; height: 100vh; top: 0; left: 0; z-index: 1; pointer-events: none; overflow: hidden; }
        .chaos-text-fragment {
            position: absolute; font-family: 'Courier New', monospace; font-weight: 900;
            color: rgba(255, 0, 51, 0.15); text-shadow: 0 0 10px rgba(255, 0, 51, 0.4); white-space: nowrap; opacity: 0;
        }
        @keyframes driftAndFade {
            0% { opacity: 0; transform: translate(0, 0) scale(0.9); filter: blur(2px); }
            30% { opacity: var(--max-opacity, 0.4); filter: blur(0px); }
            70% { opacity: var(--max-opacity, 0.4); filter: blur(0px); }
            100% { opacity: 0; transform: translate(var(--move-x), var(--move-y)) scale(1.1); filter: blur(4px); }
        }

        .iwha-dialogue {
            position: absolute; bottom: 18%; z-index: 4; font-size: 2.2rem; font-weight: bold; color: #ffffff;
            text-shadow: 0 0 15px #ff0033, 0 0 30px #990011; opacity: 0; animation: iwhaDialogueShow 2.5s ease 1.5s forwards;
            font-family: sans-serif; letter-spacing: 1px;
        }
        .iwha-dialogue ruby rt { font-size: 0.85rem; color: #ff4d6d; font-weight: bold; }
        @keyframes iwhaDialogueShow {
            0% { opacity: 0; transform: translateY(25px); filter: blur(5px); }
            25% { opacity: 1; transform: translateY(0); filter: blur(0px); }
            100% { opacity: 0.9; transform: translateY(-5px); }
        }

        .iwha-prompt {
            position: absolute; bottom: 6%; z-index: 4; font-size: 0.9rem; color: rgba(255, 255, 255, 0.5);
            letter-spacing: 3px; font-family: 'Courier New', monospace; opacity: 0;
            animation: iwhaFadeInElement 0.5s ease 2s forwards, iwhaBlinkPrompt 1.5s infinite ease-in-out 2s;
        }
        @keyframes iwhaBlinkPrompt { 0%, 100% { opacity: 0.2; } 50% { opacity: 0.8; } }
    `;
    document.head.appendChild(eyeStyles);

    function startEyeSequence() {
        const overlay = document.createElement("div");
        overlay.id = "iwha-intro-overlay";
        overlay.className = "iwha-overlay";
        
        const chaosContainer = document.createElement("div");
        chaosContainer.className = "iwha-background-chaos";
        const frasesDooms = ["온몸에 식은땀이 흘러내렸다.", "그의 머릿속은 한순간 새하얗게 비어버렸다……", "불가능. 불가능. 불가능. 불가능.", "승리할 가능성: 없음 없음 없음", "오직 하나만이 떠올랐다."];
        for (let i = 0; i < 30; i++) {
            const span = document.createElement("div");
            span.className = "chaos-text-fragment";
            span.innerText = frasesDooms[Math.floor(Math.random() * frasesDooms.length)];
            span.style.top = (Math.random() * 110 - 5) + "%"; span.style.left = (Math.random() * 110 - 5) + "%";
            span.style.fontSize = (Math.random() * 1.5 + 1.2) + "rem";
            span.style.setProperty('--move-x', (Math.random() * 20 - 10) + 'vw');
            span.style.setProperty('--move-y', (Math.random() * 20 - 10) + 'vh');
            span.style.setProperty('--max-opacity', (Math.random() * 0.4 + 0.15));
            if (Math.random() > 0.6) span.style.writingMode = "vertical-rl";
            span.style.animation = `driftAndFade ${Math.random() * 6 + 5}s infinite ease-in-out ${Math.random() * 4}s`;
            chaosContainer.appendChild(span);
        }
        overlay.appendChild(chaosContainer);

        let flaresHTML = '';
        for (let i = 0; i < 24; i++) {
            flaresHTML += `<path class="flare-line" d="M 300 150 C ${300 + Math.random()*80} ${100 + Math.random()*80}, ${400 + Math.random()*50} ${200 - Math.random()*50}, 580 150" stroke="#ff0033" stroke-width="${Math.random() * 3 + 1.5}" fill="none" style="transform-origin: 300px 150px; transform: rotate(${Math.random() * 360}deg); animation-duration: ${Math.random() * 1.5 + 1.5}s; animation-delay: ${Math.random() * 2 + 1}s; --flare-opacity: ${Math.random() * 0.5 + 0.5};" />`;
        }

        const eyeWrapper = document.createElement("div");
        eyeWrapper.className = "iwha-eye-container";
        eyeWrapper.innerHTML = `
            <svg class="iwha-eye-svg" viewBox="0 0 600 300" xmlns="http://www.w3.org/2000/svg">
                <defs>
                    <filter id="iwha-iris-glow" x="-50%" y="-50%" width="200%" height="200%">
                        <feGaussianBlur in="SourceGraphic" stdDeviation="15" result="blur1" />
                        <feGaussianBlur in="SourceGraphic" stdDeviation="30" result="blur2" />
                        <feMerge><feMergeNode in="blur2" /><feMergeNode in="blur1" /><feMergeNode in="SourceGraphic" /></feMerge>
                    </filter>
                    <radialGradient id="socket-shadow" cx="50%" cy="50%" r="50%">
                        <stop offset="50%" stop-color="#0a0002" /> <stop offset="85%" stop-color="#140003" /> <stop offset="100%" stop-color="#000000" />
                    </radialGradient>
                </defs>
                <g filter="url(#iwha-iris-glow)">${flaresHTML}</g>
                <ellipse cx="300" cy="150" rx="160" ry="75" fill="url(#socket-shadow)" class="iwha-eyeball" />
                <circle cx="300" cy="150" r="52" fill="#880015" class="iwha-iris" filter="url(#iwha-iris-glow)" />
                <circle cx="300" cy="150" r="42" fill="#ff1a3c" class="iwha-iris-inner" />
                <circle cx="300" cy="150" r="35" fill="#ff4d6d" opacity="0.9" />
                <circle cx="300" cy="150" r="14" fill="#000000" class="iwha-pupil" />
                
                <path d="M -3000 150 C 180 60, 420 70, 3600 150 L 3600 -3000 L -3000 -3000 Z" fill="#000000" class="iwha-eyelid-top" />
                <path d="M -3000 150 C 180 240, 420 230, 3600 150 L 3600 3000 L -3000 3000 Z" fill="#000000" class="iwha-eyelid-bottom" />
                <path d="M 120 150 C 200 145, 400 155, 480 150" stroke="#ff0033" stroke-width="5" fill="none" stroke-linecap="round" class="iwha-cut-line" />
            </svg>
        `;
        overlay.appendChild(eyeWrapper);

        const dialogue = document.createElement("div");
        dialogue.className = "iwha-dialogue";
        dialogue.innerHTML = `헬로. <ruby>헬<rt>Hell</rt></ruby>로 가라고.`;
        overlay.appendChild(dialogue);

        const prompt = document.createElement("div");
        prompt.className = "iwha-prompt";
        prompt.innerText = "[ PRESSIONE ENTER OU TOQUE NA TELA ]";
        overlay.appendChild(prompt);

        document.body.appendChild(overlay);

        setTimeout(() => {
            const topLid = document.querySelector('.iwha-eyelid-top');
            const bottomLid = document.querySelector('.iwha-eyelid-bottom');
            if(topLid) topLid.classList.add('is-open');
            if(bottomLid) bottomLid.classList.add('is-open');
        }, 900);

        function dismissOverlay() {
            const topLid = document.querySelector('.iwha-eyelid-top');
            const bottomLid = document.querySelector('.iwha-eyelid-bottom');
            if(topLid) { topLid.classList.remove('is-open'); topLid.classList.add('is-closed'); }
            if(bottomLid) { bottomLid.classList.remove('is-open'); bottomLid.classList.add('is-closed'); }
            
            setTimeout(() => {
                overlay.classList.add("fade-out");
                
                // GATILHO QUE AVISA O CSS PARA REVELAR A PÁGINA
                document.body.classList.add("reveal-ihwa-profile");
                
                document.body.style.overflow = "auto";
                document.documentElement.style.overflow = "auto";
                
                setTimeout(() => overlay.remove(), 1200);
            }, 450);
        }

        overlay.addEventListener("click", dismissOverlay);
        document.addEventListener("keydown", function(event) {
            if (event.key === "Enter") dismissOverlay();
        });
    }

    function initIhwaPage() {
        if (sessionStorage.getItem("iwha_transition_done")) {
            sessionStorage.removeItem("iwha_transition_done");
            startEyeSequence();
        } else {
            triggerExplosion(true, function(wrapper) {
                wrapper.remove(); 
                startEyeSequence();
            });
        }
    }

    if (document.body) {
        initIhwaPage();
    } else {
        document.addEventListener("DOMContentLoaded", initIhwaPage);
    }
})();
/* Fim da Ihwa */

/* Texto de Visual Novel */
mw.hook('wikipage.content').add(function($content) {
    var observer = new IntersectionObserver(function(entries) {
        entries.forEach(function(entry) {
            if (entry.isIntersecting) {
                var $el = $(entry.target);
                var fullText = $el.attr('data-text');
                
                if ($el.data('timer')) {
                    clearInterval($el.data('timer'));
                }
                
                $el.empty();
                var i = 0;
                var speed = 30; 
                
                var timer = setInterval(function() {
                    if (i < fullText.length) {
                        $el.append(fullText.charAt(i));
                        i++;
                    } else {
                        clearInterval(timer);
                    }
                }, speed);
                
                $el.data('timer', timer);
            }
        });
    });

    $content.find('.vn-typewriter').each(function() {
        var $el = $(this);
        if (!$el.attr('data-text')) {
            $el.attr('data-text', $el.text().trim());
        }
        $el.empty();
        observer.observe(this);
    });
});
/* fim do texto de VN */

/* Pegar imagem dos usuários na Pergunta e Respostas */
mw.hook('wikipage.content').add(function($content) {
if ($content.find('.avatar-dinamico-usuario').length === 0) return;
var userId = mw.config.get('wgUserId');
if (!userId) return;
$.getJSON('/api/v1/User/Details', { ids: userId })
.done(function(data) {
if (data && data.items && data.items.length > 0) {
var avatarUrl = data.items[0].avatar;
$content.find('.avatar-dinamico-usuario').html('<img src="' + avatarUrl + '" style="width: 100%; height: 100%; object-fit: cover;">');
}
});
});
/* Fim da Imagem Perguntas e Respostas */


/* Pergaminho interativo - ativa em qualquer página que tenha .pgm-pergaminho */
mw.hook('wikipage.content').add(function ($content) {
    $content.find('.pgm-pergaminho').each(function () {
        var pergaminho = this;
        if (pergaminho.dataset.pgmReady) return; // evita registrar 2x
        pergaminho.dataset.pgmReady = '1';

        // abrir / fechar
        pergaminho.addEventListener('click', function (e) {
            if (e.target.closest('.pgm-btn')) return;
            pergaminho.classList.toggle('pgm-aberto');
        });

        // botões internos
        var resposta = pergaminho.querySelector('.pgm-resposta');
        pergaminho.querySelectorAll('.pgm-btn').forEach(function (btn) {
            btn.addEventListener('click', function (e) {
                e.stopPropagation();
                if (!resposta) return;
                resposta.textContent = btn.getAttribute('data-msg') || '';
                resposta.style.opacity = 0;
                requestAnimationFrame(function () {
                    resposta.style.transition = 'opacity .4s ease';
                    resposta.style.opacity = 1;
                });
            });
        });
    });
});
/* Fim do Pergaminho */

/* Textos Bahlavan */
(function() {
    let animacaoShuraExecutada = false;

    const dialogosShura = [
        {
            jp: '「なあ、おい貴様。自分がもっとも強いと信じるなら、なぜ戦うのだ」',
            pt: '「Ei, você aí. Se acredita ser o mais forte, por que luta?」'
        },
        {
            jp: '「出会えば殺す。誰であろうと皆殺す。しかし互いに認めなければ手を出さんのは、不意 打ちだからか? 卑怯だとでも? どちらが強いか分からなくなるなどという戯言を、自 称最強がなぜ口にする」',
            pt: '「Vê alguém, mata. Mata todos sem exceção. Mas quando não há reconhecimento mútuo, você não ataca, é por achar que seria uma emboscada? Que seria covarde? Por que um autoproclamado “mais forte” fala essa idiotice de “ficar sem saber qual dos dois é mais forte”?」'
        },
        {
            jp: '「貴様は単に殺し合うのが好きなだけだ」',
            pt: '「No fim, você só gosta do ato de matar」'
        },
        {
            jp: '「自分が最強だと謳った舌の根も乾かん内に、最強の座を掴むと言う。地位を守っている のか目指しているのかいったいどっちだ? 一貫性がないんだよ、ゆえにぶれる。正直意 味不明だったが、貴様も気付いていない戒律があるのは理解した。察するに、生まれる前の話だろう」',
            pt: '「Mal secou a língua com que você proclamou ser o mais forte, e já diz que vai conquistar o Trono do mais forte. Afinal, está defendendo essa posição ou tentando alcançá-la? Qual dos dois? Não há coerência, por isso você vacila. Para ser honesto, era algo sem sentido, mas percebi que existe um Mandamento do qual nem você mesmo tem consciência. Suponho que seja algo de antes de você nascer」'
        },
        {
            jp: '「理屈はともかく、貴様は貴様だけの世界で一度最強とやらの座を取ったようだな。そし てそれに無自覚だ。王者と挑戦者の両面がある原因はそこだと見るが、まあ勝手にしろ。 俺が言いたいのは、戦うのが好きなことと勝つのが好きなことは、必ずしも一致せんという話だ」',
            pt: '「Lógica à parte, parece que você já tomou esse tal Trono do mais forte em um mundo só seu. E nem percebeu. A causa de você carregar simultaneamente o lado do rei e o do desafiante está aí, mas faça como quiser. O que quero dizer é simples: gostar de lutar e gostar de vencer não são, necessariamente, a mesma coisa」'
        },
        {
            jp: '「 これが礼だ。貴様程度に勝てんようでは、しょせん俺も高が知れる」',
            pt: '「Isto é o meu presente. Se eu não conseguir vencer alguém do teu nível, então, no fim das contas, eu também não valho muito」'
        },
        {
            jp: '「俺は戦うのが好きなわけじゃない」',
            pt: '「Sabe, eu não gosto de lutar」'
        },
        {
            jp: '「殺しも特に好んではいない」',
            pt: '「Nem gosto especialmente de matar」'
        },
        {
            jp: '「だが負けん。俺の道は生涯不敗——」',
            pt: '「Mas não perderei. Meu caminho é invicto por toda a vida——」'
        },
        {
            jp: '「それこそ俺の不変なるもの。貴様らの無知さ無力さ愚かさを、ああ肯定しよう―――例外 なく呑み込んでやる」',
            pt: '「Isso é o meu “eu” Imutável. A ignorância, a impotência e a estupidez de vocês･･････ Eu as afirmarei, engolirei tudo sem exceção」'
        },
        {
            jp: '「一緒にするなと言ったはずだが?･･････まあいい、めでたい頭に俺が誰かをぶち込んでやる」',
            pt: '「Eu disse para não me colocar ao seu lado, não disse? ･･････Muito bem. Vou enfiar na sua cabeça dura quem eu realmente sou」'
        }
    ];

    let indiceAtual = 0;
    let podeAvancar = false;

    mw.hook('wikipage.content').add(function() {
        if (window.shuraListenerAttached) return;
        window.shuraListenerAttached = true;

        document.addEventListener('click', function(e) {
            if (!e.target.closest('#shura-tabber-wrapper')) return;

            const tab = e.target.closest('.wds-tabs__tab, .tabbernav li, a, .wds-tabs__tab-label');
            if (tab && tab.textContent.includes('O Conceito de Shura')) {
                if (!animacaoShuraExecutada) {
                    animacaoShuraExecutada = true;
                    iniciarTelaPreta();
                } else {
                    revelarAba();
                }
            }
        });
    });

    function iniciarTelaPreta() {
        let overlay = document.getElementById('shura-overlay');
        if (!overlay) {
            overlay = document.createElement('div');
            overlay.id = 'shura-overlay';
            
            overlay.innerHTML = `
                <img id="shura-img-left" class="shura-side-img" src="https://static.wikia.nocookie.net/animeverso/images/6/65/Magsarion.webp/revision/latest/scale-to-width-down/381?cb=20260929204944&path-prefix=pt-br">
                <img id="shura-img-right" class="shura-side-img" src="https://static.wikia.nocookie.net/animeverso/images/6/65/Magsarion.webp/revision/latest/scale-to-width-down/381?cb=20260929204944&path-prefix=pt-br">
                
                <div class="shura-jp-container" id="jp-box"></div>
                <div class="shura-traducao" id="pt-box"></div>
                <div class="shura-instrucao" id="instrucao-box">[ Pressione ENTER ou TOQUE NA TELA ]</div>
            `;
            document.body.appendChild(overlay);
        }

        setTimeout(() => {
            overlay.classList.add('ativo');
        }, 50);

        setTimeout(() => {
            tocarDialogo(indiceAtual);
        }, 2000); 
    }

    function tocarDialogo(index) {
        podeAvancar = false;
        const jpBox = document.getElementById('jp-box');
        const ptBox = document.getElementById('pt-box');
        const instrucaoBox = document.getElementById('instrucao-box');
        
        const imgLeft = document.getElementById('shura-img-left');
        const imgRight = document.getElementById('shura-img-right');

        jpBox.innerHTML = '';
        ptBox.innerHTML = '';
        instrucaoBox.classList.remove('visivel');

        // LÓGICA DE FADE IN E FADE OUT
        if (index >= 0 && index <= 4) {
            // Inicia o movimento e faz o Fade In na esquerda
            imgLeft.classList.add('animacao-esquerda');
            imgLeft.classList.add('visivel');
            // Garante que a direita está invisível
            imgRight.classList.remove('visivel');
        } else if (index >= 5 && index <= 9) {
            // Faz o Fade Out na esquerda (sem quebrar o movimento dela)
            imgLeft.classList.remove('visivel');
            
            // Inicia o movimento e faz o Fade In na direita
            imgRight.classList.add('animacao-direita');
            imgRight.classList.add('visivel');
        } else {
            // Frase final: Faz o Fade Out na direita lentamente
            imgLeft.classList.remove('visivel');
            imgRight.classList.remove('visivel');
        }

        const fraseJp = dialogosShura[index].jp;
        const frasePt = dialogosShura[index].pt;

        fraseJp.split('').forEach((char) => {
            let span = document.createElement('span');
            span.className = 'shura-char';
            span.textContent = char;
            jpBox.appendChild(span);
        });

        const palavrasPt = frasePt.split(' ');
        palavrasPt.forEach((palavra, pIdx) => {
            const wordSpan = document.createElement('span');
            wordSpan.style.display = 'inline-block';
            wordSpan.style.whiteSpace = 'nowrap';

            palavra.split('').forEach((char) => {
                const charSpan = document.createElement('span');
                charSpan.className = 'shura-pt-char';
                charSpan.textContent = char;
                wordSpan.appendChild(charSpan);
            });

            ptBox.appendChild(wordSpan);

            if (pIdx < palavrasPt.length - 1) {
                const spaceSpan = document.createElement('span');
                spaceSpan.className = 'shura-pt-char';
                spaceSpan.innerHTML = '&nbsp;';
                ptBox.appendChild(spaceSpan);
            }
        });

        let tempoAtrasoJp = 0;
        jpBox.querySelectorAll('.shura-char').forEach((el) => {
            setTimeout(() => {
                el.classList.add('animar');
            }, tempoAtrasoJp);
            tempoAtrasoJp += 35; 
        });

        let tempoAtrasoPt = tempoAtrasoJp + 150; 
        ptBox.querySelectorAll('.shura-pt-char').forEach((el) => {
            setTimeout(() => {
                el.classList.add('animar');
            }, tempoAtrasoPt);
            tempoAtrasoPt += 20; 
        });

        setTimeout(() => {
            instrucaoBox.classList.add('visivel');
            podeAvancar = true;
            habilitarAvanco();
        }, tempoAtrasoPt + 500);
    }

    function habilitarAvanco() {
        const overlay = document.getElementById('shura-overlay');
        
        const avancarScript = (e) => {
            if (!podeAvancar) return;
            
            if (e.type === 'click' || (e.type === 'keydown' && e.key === 'Enter')) {
                document.removeEventListener('keydown', avancarScript);
                overlay.removeEventListener('click', avancarScript);
                
                indiceAtual++;
                
                if (indiceAtual < dialogosShura.length) {
                    document.getElementById('jp-box').innerHTML = '';
                    document.getElementById('pt-box').innerHTML = '';
                    document.getElementById('instrucao-box').classList.remove('visivel');
                    
                    setTimeout(() => {
                        tocarDialogo(indiceAtual);
                    }, 400); 
                } else {
                    overlay.classList.remove('ativo');
                    revelarAba();
                    setTimeout(() => overlay.remove(), 2500);
                }
            }
        };

        document.addEventListener('keydown', avancarScript);
        overlay.addEventListener('click', avancarScript);
    }

    function revelarAba() {
        const segredo = document.getElementById('shura-conteudo-secreto');
        if (segredo) {
            segredo.style.display = 'block';
            setTimeout(() => {
                segredo.classList.add('revelado');
            }, 50);
        }
    }
})();
/* Fim de Textos Bahlavan */

/* ===== LAZY LOAD KUMAGAWA ===== */
(function(){
  if(document.body.className.indexOf('kumagawarework') === -1) return;

  /* pausa todas as animações CSS imediatamente */
  var style = document.createElement('style');
  style.textContent = '* { animation-play-state: paused !important; }';
  document.head.appendChild(style);

  /* só retoma animações quando elemento entra na tela */
  if(!('IntersectionObserver' in window)){
    style.textContent = '';
    return;
  }

  var obs = new IntersectionObserver(function(entries){
    entries.forEach(function(entry){
      if(entry.isIntersecting){
        entry.target.style.animationPlayState = 'running';
        entry.target.querySelectorAll('*').forEach(function(el){
          el.style.animationPlayState = 'running';
        });
        obs.unobserve(entry.target);
      }
    });
  }, {rootMargin: '150px'});

  setTimeout(function(){
    document.querySelectorAll(
      '.scrollable-animated-screw, .scrollable-static, .wds-tab__content'
    ).forEach(function(el){ obs.observe(el); });
  }, 200);

})();
/* ===== FIM LAZY LOAD KUMAGAWA ===== */

/*Ofuscator*/
function initObfuscator() {
    const elements = document.querySelectorAll('.obfu-text');
    elements.forEach(function(el) {
        const data = {
            delay: parseInt(el.dataset.delay) || 0,
            startTime: parseInt(el.dataset.start) || 40,
            endTime: parseInt(el.dataset.end) || 40,
            dispTime: parseInt(el.dataset.disp) || 2000,
            loop: true,
            chars: "░▒▓▖▗▘▙▚▛▜▝▞▟",
            phrases: el.dataset.phrases.split('|')
        };

        let phraseIndex = 0;
        let frame = 0;
        let phase = 'scramble_in';
        let displayed = '';

        function scramble(target, progress) {
            return target.split('').map(function(ch, i) {
                if (ch === ' ') return ' ';
                if (i < Math.floor(progress * target.length)) return ch;
                return data.chars[Math.floor(Math.random() * data.chars.length)];
            }).join('');
        }

        function tick() {
            const target = data.phrases[phraseIndex];

            if (phase === 'scramble_in') {
                frame++;
                const progress = frame / data.startTime;
                el.textContent = scramble(target, progress);
                if (frame >= data.startTime) {
                    frame = 0;
                    phase = 'display';
                    el.textContent = target;
                }
            } else if (phase === 'display') {
                setTimeout(function() {
                    frame = 0;
                    phase = 'scramble_out';
                }, data.dispTime);
                return;
            } else if (phase === 'scramble_out') {
                frame++;
                const progress = 1 - frame / data.endTime;
                el.textContent = scramble(target, progress);
                if (frame >= data.endTime) {
                    frame = 0;
                    phase = 'scramble_in';
                    phraseIndex = (phraseIndex + 1) % data.phrases.length;
                }
            }

            setTimeout(tick, 1000 / 30);
        }

        setTimeout(tick, data.delay);
    });
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initObfuscator);
} else {
    initObfuscator();
}

// Importação do script (se já tiver no ImportJS, não precisa repetir aqui)

/* ========================================================== */
/* ===== INÍCIO - BALANCEDTABBER (troca de abas por clique) === */
/* ========================================================== */
(function($) {
  $(function() {
    $("ul.tabs__caption").on("click", "li:not(.active)", function() {
      var $li = $(this);
      var $ul = $li.closest("ul.tabs__caption");
      var index = $li.index();
 
      $ul.children("li").removeClass("active");
      $li.addClass("active");
 
      var $shown = $ul.closest("div.tabs")
        .children("div.tabs__content")
        .removeClass("active")
        .eq(index)
        .addClass("active");
 
      /* Força o carregamento de imagens "lazyload" que ficaram
         escondidas (display:none) e por isso nunca foram carregadas
         pelo IntersectionObserver de lazy load da Fandom. */
      $shown.find("img.lazyload").each(function() {
        var $img = $(this);
        var real = $img.attr("data-src");
        if (real && $img.attr("src") !== real) {
          $img.attr("src", real);
        }
      });
 
      /* Avisa o resto da página (scroll/resize) que algo mudou de
         tamanho/visibilidade, pro lazy load geral reavaliar também. */
      $(window).trigger("scroll");
      $(window).trigger("resize");
    });
  });
})(jQuery);
/* ========================================================== */
/* ===== FIM - BALANCEDTABBER ================================ */
/* ========================================================== */

(function ($, mw) {
    'use strict';

    /* =========================================================
       CONFIGURACAO
       ========================================================= */

    var milestones = [
        '10?',
        '100?',
        '1.000?',
        '10.000?',
        '\u221E'
    ];

    var counterInterval = 2000;
    var fadeDuration = 300;


    /* =========================================================
       SPOTLIGHT
       ========================================================= */

    function updateSpotlight(element, event) {
        var rect = element.getBoundingClientRect();

        if (!rect.width || !rect.height) {
            return;
        }

        var x =
            ((event.clientX - rect.left) / rect.width) * 100;

        var y =
            ((event.clientY - rect.top) / rect.height) * 100;


        /* Limita entre 0 e 100 */

        x = Math.max(0, Math.min(100, x));
        y = Math.max(0, Math.min(100, y));


        /*
         * Evita executar varias alteracoes
         * no mesmo frame durante o mousemove.
         */

        if (element.ftSpotlightFrame) {
            window.cancelAnimationFrame(
                element.ftSpotlightFrame
            );
        }


        element.ftSpotlightFrame =
            window.requestAnimationFrame(function () {

                element.style.setProperty(
                    '--ft-mx',
                    x + '%'
                );

                element.style.setProperty(
                    '--ft-my',
                    y + '%'
                );

                element.ftSpotlightFrame = null;
            });
    }


    function resetSpotlight(element) {
        element.style.setProperty(
            '--ft-mx',
            '50%'
        );

        element.style.setProperty(
            '--ft-my',
            '50%'
        );
    }


    /*
     * Event delegation.
     *
     * Isso significa que nao precisamos
     * adicionar um listener individual
     * sempre que o Fandom recarregar
     * parte do artigo.
     */

    $(document)
        .off(
            'mousemove.ftSpotlight',
            '.ft-spotlight .ft-spotlight-inner'
        )
        .on(
            'mousemove.ftSpotlight',
            '.ft-spotlight .ft-spotlight-inner',
            function (event) {
                updateSpotlight(this, event);
            }
        );


    $(document)
        .off(
            'mouseleave.ftSpotlight',
            '.ft-spotlight .ft-spotlight-inner'
        )
        .on(
            'mouseleave.ftSpotlight',
            '.ft-spotlight .ft-spotlight-inner',
            function () {
                resetSpotlight(this);
            }
        );


    /* =========================================================
       FAMILY COUNTER
       ========================================================= */

    function startCounter(element) {
        var $element = $(element);


        /*
         * Impede que o mesmo contador
         * receba varios setInterval.
         */

        if ($element.data('ftCounterBound')) {
            return;
        }


        $element.data(
            'ftCounterBound',
            true
        );


        var index = 0;


        /*
         * Define o primeiro valor.
         */

        $element.text(
            milestones[index]
        );


        var timer = window.setInterval(
            function () {

                /*
                 * Se o Fandom substituiu o conteudo
                 * durante preview/AJAX, encerramos
                 * o timer antigo.
                 */

                if (
                    !document.documentElement.contains(
                        element
                    )
                ) {
                    window.clearInterval(timer);

                    return;
                }


                $element.addClass(
                    'ft-fade'
                );


                window.setTimeout(
                    function () {

                        if (
                            !document.documentElement.contains(
                                element
                            )
                        ) {
                            return;
                        }


                        index =
                            (index + 1) %
                            milestones.length;


                        $element.text(
                            milestones[index]
                        );


                        $element.removeClass(
                            'ft-fade'
                        );

                    },
                    fadeDuration
                );

            },
            counterInterval
        );


        $element.data(
            'ftCounterTimer',
            timer
        );
    }


    /* =========================================================
       INICIALIZACAO DOS CONTADORES
       ========================================================= */

    function initFamilyCounters($content) {

        /*
         * O hook wikipage.content fornece
         * um objeto jQuery.
         *
         * Ainda assim normalizamos para evitar
         * problemas caso a funcao seja chamada
         * manualmente.
         */

        if (
            !$content ||
            !$content.jquery
        ) {
            $content = $(
                $content || document
            );
        }


        var selector =
            '.ft-family-counter-number';


        /*
         * .find() procura dentro do conteudo.
         *
         * .filter() cobre o caso em que
         * o proprio elemento recebido pelo
         * hook seja o contador.
         */

        var $counters =
            $content
                .find(selector)
                .add(
                    $content.filter(selector)
                );


        $counters.each(
            function () {
                startCounter(this);
            }
        );
    }


    /* =========================================================
       MEDIAWIKI / FANDOM
       ========================================================= */

    function initContent($content) {
        initFamilyCounters($content);
    }


    if (
        mw &&
        typeof mw.hook === 'function'
    ) {

        mw.hook(
            'wikipage.content'
        ).add(
            initContent
        );

    } else {

        /*
         * Fallback.
         *
         * Normalmente nao sera necessario
         * dentro do Fandom.
         */

        $(function () {
            initContent(
                $(document)
            );
        });

    }


}(jQuery, window.mw));

/* =====================================================================
   SUKUNA — "Corte que Corta o Mundo" / World Slash
   Animação cinematográfica acionada por clique no selo IV.
   Alvo: página do Sukuna (Fandom). Gated por DOM (#sk-r-corte + .sk-ryomen).
   100% reversível: nenhum estado persistente; recarregar restaura tudo.
   ===================================================================== */
(function () {
  'use strict';

  var AUDIO_URL = 'https://static.wikia.nocookie.net/animeverso/images/e/e8/Sukuna_Dismantle_Sound_Design_Rework%28MP3160K%29.mp3/revision/latest?cb=20261101143806&path-prefix=pt-br';

  /* ---- Linha do tempo dirigida por um relógio-mestre (segundos desde o clique) ----
     Cada kanji entra SOZINHO no centro, fica legível e SAI antes do próximo.
     O áudio entra atrasado (AUDIO_DELAY) para que o som do corte (≈1,73s no
     arquivo) caia exatamente sobre o último texto, "Corte Mundial". ---- */
  var KANJI = [
    { jp: '龍鱗',         pt: 'ESCAMA DO DRAGÃO', in: 0.20, out: 1.15 },
    { jp: '反発',         pt: 'REPULSÃO',         in: 1.25, out: 2.20 },
    { jp: '番いの流星',   pt: 'PAR DE METEOROS',   in: 2.30, out: 3.25 },
    { jp: '世界を断つ斬撃', pt: 'CORTE MUNDIAL',     in: 3.35, out: null }
  ];
  var AUDIO_DELAY = 1.92;  // atraso do áudio p/ casar o som do corte com o último texto
  var T_SLASH     = 3.65;  // lâmina começa a riscar (som do corte do MP3 cai aqui)
  var T_SLASH_END = 3.95;  // lâmina completa a passagem
  var T_SPLIT     = 3.97;  // TUDO é cortado simultaneamente (no estrondo)
  var T_HIDE      = 5.00;  // metades já se afastaram -> some
  var T_END       = 5.65;  // overlay removido (áudio segue sua cauda)

  var started = false;

  /* ---------------- util ---------------- */
  function el(tag, cls, parent) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (parent) parent.appendChild(e);
    return e;
  }
  var reduce = false;
  try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}

  /* ---------------- SVG filter (borda de pincel caótico) ---------------- */
  function injectFilter() {
    if (document.getElementById('skw-filters')) return;
    var ns = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('id', 'skw-filters');
    svg.setAttribute('width', '0'); svg.setAttribute('height', '0');
    svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
    svg.innerHTML =
      '<defs><filter id="skw-brush" x="-30%" y="-30%" width="160%" height="160%">' +
      '<feTurbulence type="fractalNoise" baseFrequency="0.012 0.021" numOctaves="2" seed="7" result="n"/>' +
      '<feDisplacementMap in="SourceGraphic" in2="n" scale="9" xChannelSelector="R" yChannelSelector="G"/>' +
      '</filter></defs>';
    document.body.appendChild(svg);
  }

  /* ---------------- split: corta um elemento em duas metades ----------------
     Corte na anti-diagonal (sup. direita -> inf. esquerda).
     Metade A = triângulo superior-esquerdo; Metade B = inferior-direito.
     As metades deslizam perpendicularmente ao corte (A p/ cima-esq, B p/ baixo-dir). */
  function splitElement(src, layer, keepHidden) {
    var r = src.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return [];
    var mk = function (clip, cls) {
      var h = src.cloneNode(true);
      h.removeAttribute('id');
      h.className = (src.className || '') + ' ' + cls;
      h.style.cssText =
        'position:fixed;left:' + r.left + 'px;top:' + r.top + 'px;width:' + r.width +
        'px;height:' + r.height + 'px;margin:0;z-index:5;pointer-events:none;' +
        '-webkit-clip-path:' + clip + ';clip-path:' + clip + ';' +
        'transition:transform 1.05s cubic-bezier(.22,.61,.25,1),opacity 1.05s ease,filter 1.05s ease;';
      layer.appendChild(h);
      return h;
    };
    var a = mk('polygon(0 0, 100% 0, 0 100%)', 'skw-half skw-half-a');
    var b = mk('polygon(100% 0, 100% 100%, 0 100%)', 'skw-half skw-half-b');
    /* fenda incandescente ao longo do corte */
    var seam = el('div', 'skw-seam', layer);
    seam.style.cssText =
      'position:fixed;left:' + r.left + 'px;top:' + r.top + 'px;width:' + r.width +
      'px;height:' + r.height + 'px;z-index:6;pointer-events:none;';
    src.style.visibility = 'hidden';
    // reflow + dispara
    void a.offsetWidth;
    var d = Math.max(60, Math.min(r.width, r.height) * 0.34);
    a.style.transform = 'translate(' + (-d * 0.72) + 'px,' + (-d * 0.72) + 'px) rotate(-2.2deg)';
    a.style.opacity = '0'; a.style.filter = 'brightness(.35) blur(1px)';
    b.style.transform = 'translate(' + (d * 0.72) + 'px,' + (d * 0.95) + 'px) rotate(2.6deg)';
    b.style.opacity = '0'; b.style.filter = 'brightness(.35) blur(1px)';
    seam.classList.add('skw-seam-on');
    if (keepHidden) {
      setTimeout(function () { try { src.style.display = 'none'; src.style.visibility = ''; } catch (e) {} }, 1100);
    }
    return [a, b, seam];
  }

  /* ---------------- sequência principal ---------------- */
  function run(tabber) {
    if (started) return;
    started = true;
    injectFilter();

    var W = window.innerWidth, H = window.innerHeight, DPR = Math.min(2, window.devicePixelRatio || 1);

    var ov = el('div', 'skw-overlay', document.body);
    var veil = el('div', 'skw-veil', ov);
    var cv = el('canvas', 'skw-canvas', ov);
    var kl = el('div', 'skw-kanji-layer', ov);
    var splitLayer = el('div', 'skw-split-layer', ov);

    cv.width = W * DPR; cv.height = H * DPR;
    cv.style.width = W + 'px'; cv.style.height = H + 'px';
    var ctx = cv.getContext('2d'); ctx.scale(DPR, DPR);

    var P0 = { x: W * 0.985, y: H * 0.03 };
    var P1 = { x: W * 0.015, y: H * 0.985 };

    var nodes = KANJI.map(function (k, i) {
      var row = el('div', 'skw-k', kl);
      var pt = el('div', 'skw-k-pt', row); pt.textContent = k.pt;
      var jp = el('div', 'skw-k-jp', row); jp.textContent = k.jp;
      if (i === KANJI.length - 1) row.classList.add('skw-k-final');
      return row;
    });

    var audio = new Audio();
    audio.src = AUDIO_URL; audio.preload = 'auto';
    try { audio.load(); } catch (e) {}
    var startClock = performance.now();
    function now() { return (performance.now() - startClock) / 1000; }
    var audioStarted = false;

    var drops = [], shown = 0, slashDone = false, splitDone = false, hidden = false, ended = false;
    function spawnDrops(x, y, n) {
      var ang = Math.atan2(P1.y - P0.y, P1.x - P0.x);
      for (var i = 0; i < n; i++) {
        var perp = ang + (Math.random() < .5 ? Math.PI / 2 : -Math.PI / 2);
        var sp = 2 + Math.random() * 7;
        drops.push({
          x: x + (Math.random() - .5) * 26, y: y + (Math.random() - .5) * 26,
          vx: Math.cos(perp) * sp + (Math.random() - .5) * 2,
          vy: Math.sin(perp) * sp - Math.random() * 2,
          r: 1.4 + Math.random() * 4.2, life: 1, g: .22 + Math.random() * .14
        });
      }
    }
    /* respingo omnidirecional (estouro do "susto" de cada kanji) */
    function spawnBurst(x, y, n) {
      for (var i = 0; i < n; i++) {
        var a2 = Math.random() * Math.PI * 2;
        var sp = 1.5 + Math.random() * 6.5;
        drops.push({
          x: x + (Math.random() - .5) * 34, y: y + (Math.random() - .5) * 34,
          vx: Math.cos(a2) * sp, vy: Math.sin(a2) * sp - 1.4,
          r: 1.2 + Math.random() * 3.8, life: 1, g: .20 + Math.random() * .14
        });
      }
    }

    function draw() {
      var t = now();
      ctx.clearRect(0, 0, W, H);

      if (!audioStarted && t >= AUDIO_DELAY) {
        audioStarted = true;
        var ap = audio.play();
        if (ap && ap.catch) ap.catch(function () {});
      }

      /* cada kanji entra sozinho no centro e sai antes do próximo (o último fica) */
      for (var ki = 0; ki < KANJI.length; ki++) {
        var kd = KANJI[ki], kn = nodes[ki];
        if (!kn._kin && t >= kd['in']) {
          kn._kin = true;
          kn.classList.add('skw-k-in');
          kl.classList.remove('skw-jolt'); void kl.offsetWidth; kl.classList.add('skw-jolt');
          try {
            var rk = kn.getBoundingClientRect();
            spawnBurst(rk.left + rk.width / 2, rk.top + rk.height / 2, reduce ? 3 : 18);
          } catch (e) {}
        }
        if (!kn._kout && kd.out != null && t >= kd.out) {
          kn._kout = true;
          kn.classList.add('skw-k-out');
        }
      }

      if (t >= T_SLASH) {
        var prog = Math.min(1, (t - T_SLASH) / (T_SLASH_END - T_SLASH));
        var pe = 1 - Math.pow(1 - prog, 3);
        var tx = P0.x + (P1.x - P0.x) * pe, ty = P0.y + (P1.y - P0.y) * pe;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = 'rgba(177,20,34,0.55)'; ctx.lineWidth = 22; ctx.lineCap = 'round';
        ctx.shadowColor = 'rgba(210,30,40,0.9)'; ctx.shadowBlur = 55;
        ctx.beginPath(); ctx.moveTo(P0.x, P0.y); ctx.lineTo(tx, ty); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,245,235,0.98)'; ctx.lineWidth = 3.2; ctx.shadowBlur = 24; ctx.shadowColor = '#fff';
        ctx.beginPath(); ctx.moveTo(P0.x, P0.y); ctx.lineTo(tx, ty); ctx.stroke();
        if (prog < 1) {
          var g = ctx.createRadialGradient(tx, ty, 0, tx, ty, 46);
          g.addColorStop(0, 'rgba(255,255,255,0.95)'); g.addColorStop(.4, 'rgba(230,40,50,0.6)'); g.addColorStop(1, 'rgba(230,40,50,0)');
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(tx, ty, 46, 0, 7); ctx.fill();
          spawnDrops(tx, ty, reduce ? 1 : 4);
        }
        ctx.restore();
        if (prog >= 1 && !slashDone) slashDone = true;
      }

      ctx.save();
      for (var i = drops.length - 1; i >= 0; i--) {
        var d = drops[i];
        d.vy += d.g; d.x += d.vx; d.y += d.vy; d.life -= 0.012;
        if (d.life <= 0) { drops.splice(i, 1); continue; }
        ctx.globalAlpha = Math.max(0, d.life);
        var gg = ctx.createRadialGradient(d.x, d.y, 0, d.x, d.y, d.r);
        gg.addColorStop(0, 'rgba(150,10,18,1)'); gg.addColorStop(1, 'rgba(60,2,6,0)');
        ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, 7); ctx.fill();
      }
      ctx.restore();

      if (t >= T_SPLIT && !splitDone) {
        splitDone = true;
        ov.classList.add('skw-flash');
        splitElement(kl, splitLayer, false);
        if (tabber) splitElement(tabber, splitLayer, true);
        kl.style.visibility = 'hidden';
        spawnDrops((P0.x + P1.x) / 2, (P0.y + P1.y) / 2, reduce ? 10 : 60);
      }

      if (t >= T_HIDE && !hidden) { hidden = true; ov.classList.add('skw-fade'); }

      if (t >= T_END && !ended) {
        ended = true;
        try { ov.remove(); } catch (e) {}
        var rb = el('div', 'skw-reload', document.body);
        rb.innerHTML = '\u21bb Recarregar';
        rb.addEventListener('click', function () { location.reload(); });
        requestAnimationFrame(function () { rb.classList.add('skw-reload-on'); });
        return;
      }
      requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
  }

  /* ---------------- bind ---------------- */
  function bind(root) {
    if (!root.querySelector || !root.querySelector('#sk-r-corte')) return;
    if (!root.querySelector('.sk-ryomen') && !document.querySelector('.sk-ryomen')) return;
    var links = root.querySelectorAll('a[href$="#sk-r-corte"]');
    for (var i = 0; i < links.length; i++) {
      (function (a) {
        if (a.dataset.skwBound) return;
        /* SOMENTE o selo IV na trilha dispara; setas de navegação e scroll NÃO. */
        if (!a.closest('.sk-seal')) { a.dataset.skwBound = '1'; return; }
        a.dataset.skwBound = '1';
        a.addEventListener('click', function (ev) {
          if (started) return;
          ev.preventDefault();
          var tb = a.closest('.tabber') || a.closest('.wds-tabber') ||
                   a.closest('.jjk-sukuna') || a.closest('.sk-root');
          run(tb);
        });
      })(links[i]);
    }
  }

  function boot() { try { bind(document); } catch (e) {} }
  if (window.mw && mw.hook) { mw.hook('wikipage.content').add(function () { boot(); }); }
  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', boot); }
  else { boot(); }
})();
/* Fim Corte Mundial Sukuna */


/* ==========================================================================
   SUKUNA · TÉCNICAS — MediaWiki:Common.js (cole no FIM do arquivo)
   Só age onde houver .sk-root. Sem bibliotecas.
   ========================================================================== */
(function () {
  'use strict';

  var reduceMotion = !!(window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function setup(root) {
    if (root.getAttribute('data-sk-ready')) return;
    root.setAttribute('data-sk-ready', '1');

    var track = root.querySelector('.sk-track');
    if (!track) return;

    var slides = Array.prototype.slice.call(track.querySelectorAll('.sk-slide'));
    var seals = Array.prototype.slice.call(root.querySelectorAll('.sk-seal'));
    var now = root.querySelector('.sk-now');
    var fill = root.querySelector('.sk-progress-fill');
    var last = slides.length - 1;
    var current = -1;
    var frame = 0;

    function indexNow() {
      var x = track.scrollLeft, best = 0, dist = Infinity;
      for (var i = 0; i < slides.length; i++) {
        var d = Math.abs(slides[i].offsetLeft - x);
        if (d < dist) { dist = d; best = i; }
      }
      return best;
    }

    function paint() {
      frame = 0;
      var span = track.scrollWidth - track.clientWidth;
      if (fill) {
        fill.style.transform = 'scaleX(' + (span > 0 ? track.scrollLeft / span : 0).toFixed(4) + ')';
      }
      var idx = indexNow();
      if (idx === current) return;
      current = idx;
      if (now) now.textContent = (idx < 9 ? '0' : '') + (idx + 1);
      seals.forEach(function (seal, i) {
        seal.classList.toggle('is-current', i === idx);
      });
    }

    function queue() {
      if (!frame) frame = requestAnimationFrame(paint);
    }

    function goTo(i) {
      i = Math.max(0, Math.min(last, i));
      track.scrollTo({ left: slides[i].offsetLeft, behavior: reduceMotion ? 'auto' : 'smooth' });
    }

    track.addEventListener('scroll', queue, { passive: true });

    track.addEventListener('keydown', function (e) {
      var k = e.key;
      if (k !== 'ArrowRight' && k !== 'ArrowLeft' && k !== 'Home' && k !== 'End') return;
      e.preventDefault();
      if (k === 'Home') goTo(0);
      else if (k === 'End') goTo(last);
      else goTo(indexNow() + (k === 'ArrowRight' ? 1 : -1));
    });

    root.addEventListener('click', function (e) {
      var link = e.target.closest ? e.target.closest('a[href^="#sk-"]') : null;
      if (!link) return;
      var target = document.getElementById(link.getAttribute('href').slice(1));
      var i = slides.indexOf(target);
      if (i < 0) return;
      e.preventDefault();
      goTo(i);
    });

    window.addEventListener('resize', queue);

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        if (entries[entries.length - 1].isIntersecting) queue();
      }).observe(root);
    }

    paint();
  }

  function init() {
    var roots = document.querySelectorAll('.sk-root');
    for (var i = 0; i < roots.length; i++) setup(roots[i]);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
  if (window.mw && mw.hook) mw.hook('wikipage.content').add(init);
})();
/* Fim TN Sukuna */

/* ===== NIKOLA TESLA — raios elétricos (canvas) ===== */
;(function () {
  'use strict';
  var SEL = '.tesla-eletrica';
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  function boot(root) {
    var scope = (root && root.querySelectorAll) ? root : document;
    var list = scope.querySelectorAll(SEL);
    for (var i = 0; i < list.length; i++) start(list[i]);
  }

  function start(box) {
    if (!box || box.dataset.teslaOn === '1') return;
    box.dataset.teslaOn = '1';

    var cv = document.createElement('canvas');
    cv.className = 'tesla-raios';
    cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;z-index:6;' +
                       'pointer-events:none;mix-blend-mode:screen;';
    box.appendChild(cv);
    var ctx = cv.getContext('2d');
    var W = 1, H = 1, dpr = Math.min(window.devicePixelRatio || 1, 2);

    function resize() {
      var r = box.getBoundingClientRect();
      W = Math.max(1, r.width); H = Math.max(1, r.height);
      cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    if (window.ResizeObserver) { new ResizeObserver(resize).observe(box); }
    else window.addEventListener('resize', resize);

    var bolts = [], sparks = [], flash = 0, last = performance.now(), nextBolt = 0;

    function seg(x1, y1, x2, y2, d, pts) {
      if (d < 4) { pts.push(x2, y2); return; }
      var mx = (x1 + x2) / 2 + (Math.random() - 0.5) * d;
      var my = (y1 + y2) / 2 + (Math.random() - 0.5) * d;
      seg(x1, y1, mx, my, d / 2, pts); seg(mx, my, x2, y2, d / 2, pts);
    }
    function spawn() {
      var cx = W / 2, cy = H * 0.46;
      var a = Math.random() * Math.PI * 2, rad = Math.min(W, H) * (0.42 + Math.random() * 0.18);
      var sx = cx + Math.cos(a) * rad, sy = cy + Math.sin(a) * rad;
      var pts = [sx, sy];
      seg(sx, sy, cx + (Math.random() - 0.5) * 44, cy + (Math.random() - 0.5) * 44,
          Math.min(W, H) * 0.3, pts);
      bolts.push({ pts: pts, life: 1, w: 1 + Math.random() * 2.2 });
      for (var s = 0; s < 5; s++)
        sparks.push({ x: cx, y: cy, vx: (Math.random() - 0.5) * 2.4,
                      vy: -Math.random() * 2.6 - 0.4, life: 1 });
    }
    function drawBolt(b) {
      ctx.save(); ctx.globalAlpha = Math.max(0, b.life);
      ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.shadowColor = '#00c6ff';
      ctx.beginPath(); ctx.moveTo(b.pts[0], b.pts[1]);
      for (var i = 2; i < b.pts.length; i += 2) ctx.lineTo(b.pts[i], b.pts[i + 1]);
      ctx.strokeStyle = 'rgba(120,210,255,.5)'; ctx.lineWidth = b.w * 3; ctx.shadowBlur = 26; ctx.stroke();
      ctx.strokeStyle = '#bfefff'; ctx.lineWidth = b.w; ctx.shadowBlur = 18; ctx.stroke();
      ctx.restore();
    }
    function frame(now) {
      if (box.dataset.teslaOn !== '1') return;
      var dt = now - last; last = now;
      ctx.clearRect(0, 0, W, H);
      if (now > nextBolt) {
        spawn(); if (Math.random() < 0.25) spawn();
        nextBolt = now + 90 + Math.random() * 230;
        if (Math.random() < 0.12) flash = 0.3;   // flash azul suave (sem strobe)
      }
      for (var i = bolts.length - 1; i >= 0; i--) {
        var b = bolts[i]; b.life -= dt / 180;
        if (b.life <= 0) { bolts.splice(i, 1); continue; } drawBolt(b);
      }
      ctx.save(); ctx.shadowColor = '#4fd2ff'; ctx.shadowBlur = 10;
      for (var j = sparks.length - 1; j >= 0; j--) {
        var p = sparks[j]; p.x += p.vx; p.y += p.vy; p.vy += 0.04; p.life -= dt / 700;
        if (p.life <= 0) { sparks.splice(j, 1); continue; }
        ctx.globalAlpha = Math.max(0, p.life); ctx.fillStyle = '#d6f3ff';
        ctx.beginPath(); ctx.arc(p.x, p.y, 1.4, 0, 6.283); ctx.fill();
      }
      ctx.restore();
      if (flash > 0) {
        ctx.save(); ctx.globalAlpha = flash; ctx.fillStyle = 'rgba(80,180,255,1)';
        ctx.fillRect(0, 0, W, H); ctx.restore();
        flash -= dt / 260; if (flash < 0) flash = 0;
      }
      requestAnimationFrame(frame);
    }

    if (reduce) {                 // acessibilidade: raios estáticos, sem animação
      for (var k = 0; k < 4; k++) spawn();
      bolts.forEach(drawBolt); return;
    }
    requestAnimationFrame(frame);
  }

  if (window.mw && mw.hook) {
    mw.hook('wikipage.content').add(function ($c) { boot($c && $c[0] ? $c[0] : document); });
  } else if (document.readyState !== 'loading') { boot(document); }
  else { document.addEventListener('DOMContentLoaded', function () { boot(document); }); }
})();

/* ===== TESLA — "É Magia? ...FOI CIÊNCIA!!" (v2: sincronia travada no áudio) ===== */
;(function () {
  'use strict';
  var AUDIO = 'https://static.wikia.nocookie.net/animeverso/images/2/24/' +
              'Tesla_No_Not_Non_Nein.mp3/revision/latest?cb=20261030142857&path-prefix=pt-br';
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* tempos (ms) de cada "não" dentro do clipe — os raios seguem o relógio do áudio */
  var BEATS = [
    {t:120,  tx:'NO!',  p:'is-front'},
    {t:920,  tx:'NOT',  p:'is-left'},
    {t:1210, tx:'NON',  p:'is-mid'},
    {t:1490, tx:'NEIN!',p:'is-right'},
    {t:1990, tx:'NOT',  p:'is-left'},
    {t:2240, tx:'NON',  p:'is-mid'},
    {t:2580, tx:'NEIN!',p:'is-right'}
  ];
  var DUR = 3413;

  /* --- áudio pré-carregado UMA vez, já no load da página (resolve o "clicar 2x") --- */
  var au = null;
  function ensureAudio(){
    if(au) return au;
    au = new Audio(); au.preload='auto'; au.src=AUDIO;
    try{ au.load(); }catch(e){}
    return au;
  }

  function boot(root){
    var scope=(root&&root.querySelectorAll)?root:document;
    var t=scope.querySelector('#tesla-magia, .tesla-magia');
    if(!t||t.dataset.teslaOn==='1') return;
    t.dataset.teslaOn='1';
    ensureAudio();                              /* começa a baixar o mp3 agora */
    /* re-aquece o decoder no primeiro hover/toque, sem tocar som */
    t.addEventListener('pointerenter',function(){ try{au.load();}catch(e){} },{once:true});
    t.addEventListener('click',function(){ run(); });
  }

  var running=false;
  function run(){
    if(running) return; running=true;
    var a=ensureAudio();
    try{ a.pause(); a.currentTime=0; }catch(e){}

    var timers=[];
    function after(ms,fn){ var id=setTimeout(fn,ms); timers.push(id); return id; }

    /* --- overlay + camadas --- */
    var ov=document.createElement('div'); ov.className='tesla-ov';
    ov.innerHTML='<div class="tesla-grid"></div>'+
      '<div class="tesla-holo h3"></div><div class="tesla-holo h2"></div>'+
      '<div class="tesla-holo h1"></div>';
    var cv=document.createElement('canvas'); cv.className='tesla-cv';
    ov.appendChild(cv); document.body.appendChild(ov);
    var ctx=cv.getContext('2d'), W=0,H=0,dpr=Math.min(window.devicePixelRatio||1,2);
    function resize(){ W=innerWidth; H=innerHeight; cv.width=W*dpr; cv.height=H*dpr;
      ctx.setTransform(dpr,0,0,dpr,0,0); }
    resize(); window.addEventListener('resize',resize);
    requestAnimationFrame(function(){ ov.classList.add('on'); });

    /* --- motor de raios --- */
    var bolts=[], flash=0, last=performance.now(), raf, netIv=null;
    function seg(x1,y1,x2,y2,d,pts){ if(d<5){pts.push(x2,y2);return;}
      var mx=(x1+x2)/2+(Math.random()-.5)*d, my=(y1+y2)/2+(Math.random()-.5)*d;
      seg(x1,y1,mx,my,d/2,pts); seg(mx,my,x2,y2,d/2,pts); }
    function addBolt(x1,y1,x2,y2,w){ var p=[x1,y1];
      seg(x1,y1,x2,y2,Math.min(W,H)*0.22,p); bolts.push({p:p,life:1,w:w||2}); }
    function strikeTo(x,y,big){ addBolt(x+(Math.random()-.5)*W*.2,-20,x,y,big?3.4:2.2);
      flash=Math.min(big?.32:.22,flash+(big?.22:.12)); }
    function net(n){ for(var i=0;i<n;i++){ var A=Math.random()*6.283,B=Math.random()*6.283,r=Math.max(W,H);
      addBolt(W/2+Math.cos(A)*r,H/2+Math.sin(A)*r,W/2+Math.cos(B)*r*.5,H/2+Math.sin(B)*r*.5,1.4+Math.random()*2);}
      flash=Math.min(.3,flash+.18); }
    function draw(b){ ctx.save(); ctx.globalAlpha=Math.max(0,b.life);
      ctx.lineJoin='round'; ctx.lineCap='round'; ctx.shadowColor='#00c6ff';
      ctx.beginPath(); ctx.moveTo(b.p[0],b.p[1]);
      for(var i=2;i<b.p.length;i+=2)ctx.lineTo(b.p[i],b.p[i+1]);
      ctx.strokeStyle='rgba(120,210,255,.5)'; ctx.lineWidth=b.w*3; ctx.shadowBlur=28; ctx.stroke();
      ctx.strokeStyle='#cfeeff'; ctx.lineWidth=b.w; ctx.shadowBlur=18; ctx.stroke(); ctx.restore(); }

    function posOf(cls){ if(cls==='is-front')return[W*.5,H*.4];
      if(cls==='is-left')return[W*.24,H*.5]; if(cls==='is-mid')return[W*.5,H*.6]; return[W*.76,H*.5]; }
    function word(tx,cls){ var el=document.createElement('div');
      el.className='tesla-word '+cls+' pop'; el.textContent=tx; ov.appendChild(el);
      var xy=posOf(cls); strikeTo(xy[0],xy[1],cls==='is-front');
      if(!reduce)for(var k=0;k<2;k++)strikeTo(xy[0],xy[1],false);
      after(650,function(){ el.classList.add('out'); after(350,function(){ el.remove(); }); }); }

    /* --- relógio-mestre: segue o currentTime do áudio (ou um timer, se o som for bloqueado) --- */
    var fired=BEATS.map(function(){return false;});
    var mode='wait', t0=0, done=false, started=false;
    function clockMs(){
      if(mode==='audio') return (a.currentTime||0)*1000;
      if(mode==='timer') return performance.now()-t0;
      return 0;                                   /* 'wait' = áudio ainda não começou -> raios esperam */
    }
    function tick(){
      var cur=clockMs();
      for(var i=0;i<BEATS.length;i++){ if(!fired[i] && cur>=BEATS[i].t){ fired[i]=true; word(BEATS[i].tx,BEATS[i].p); } }
      if(!done && started && (a.ended || cur>=DUR-40)) finale();
    }
    function loop(now){ var dt=now-last; last=now; ctx.clearRect(0,0,W,H);
      for(var i=bolts.length-1;i>=0;i--){ var b=bolts[i]; b.life-=dt/170;
        if(b.life<=0){bolts.splice(i,1);continue;} draw(b); }
      if(flash>0){ ctx.save(); ctx.globalAlpha=flash; ctx.fillStyle='rgba(90,180,255,1)';
        ctx.fillRect(0,0,W,H); ctx.restore(); flash-=dt/300; if(flash<0)flash=0; }
      tick(); raf=requestAnimationFrame(loop); }
    raf=requestAnimationFrame(loop);

    function onPlaying(){ mode='audio'; started=true; }
    function onTime(){ tick(); }                  /* catch-up se a aba ficou em segundo plano */
    a.addEventListener('playing',onPlaying);
    a.addEventListener('timeupdate',onTime);
    a.addEventListener('ended',finale);

    /* pré-roll curto só pros hologramas entrarem; depois dá play (áudio já está em cache) */
    after(600,function(){
      try{ a.currentTime=0; }catch(e){}
      var pr=a.play();
      if(pr&&pr.then){ pr.then(function(){ started=true; })
        .catch(function(){ mode='timer'; t0=performance.now(); started=true; }); }  /* som bloqueado -> timeline visual */
      else { started=true; }
    });

    function finale(){ if(done)return; done=true;
      var l1=document.createElement('div'); l1.className='tesla-line';
      l1.textContent='O que eu fiz nesse perfil...'; ov.appendChild(l1);
      requestAnimationFrame(function(){ l1.classList.add('show'); });
      after(1400,function(){ l1.classList.remove('show'); after(550,function(){ l1.remove();
        var l2=document.createElement('div'); l2.className='tesla-line';
        l2.innerHTML='<span class="tesla-foi">Foi</span><span class="tesla-ciencia">CIÊNCIA!!</span>';
        ov.appendChild(l2); l2.classList.add('show');
        var foi=l2.querySelector('.tesla-foi'), ci=l2.querySelector('.tesla-ciencia');
        requestAnimationFrame(function(){ foi.classList.add('show'); });
        after(300,function(){ ci.classList.add('boom'); net(reduce?6:18); });
        if(!reduce){ var n=0; netIv=setInterval(function(){ net(5); if(++n>18){clearInterval(netIv);netIv=null;} },90); }
        after(2100,end);
      }); });
    }
    function end(){ ov.classList.remove('on');
      after(850,function(){
        timers.forEach(clearTimeout); timers=[]; if(netIv)clearInterval(netIv);
        cancelAnimationFrame(raf); window.removeEventListener('resize',resize);
        a.removeEventListener('playing',onPlaying); a.removeEventListener('timeupdate',onTime);
        a.removeEventListener('ended',finale);
        try{ a.pause(); a.currentTime=0; }catch(e){}
        ov.remove(); running=false;
      });
    }
    function onKey(e){ if(e.key==='Escape'){ document.removeEventListener('keydown',onKey);
      try{a.pause();}catch(x){} done=true; end(); } }
    document.addEventListener('keydown',onKey);
  }

  if(window.mw&&mw.hook){ mw.hook('wikipage.content').add(function($c){ boot($c&&$c[0]?$c[0]:document); }); }
  else if(document.readyState!=='loading'){ boot(document); }
  else document.addEventListener('DOMContentLoaded',function(){ boot(document); });
})();
/* Fim Nikola Tesla */

/* Boosted Gear - cinemática só uma vez por visitante */
mw.hook('wikipage.content').add(function () {
  var el = document.getElementById('bgi-full');
  if (!el || el.className.indexOf('bgi-play') !== -1) return;
 
  var CHAVE = 'bgi-visto-v1';   /* mude para v2, v3... para a cinemática tocar de novo para todos */
  var jaViu = false;
  try { jaViu = localStorage.getItem(CHAVE) === '1'; } catch (e) {}
  if (/[?&]bgi=1(&|$)/.test(location.search)) jaViu = false;   /* adicione ?bgi=1 ao link para rever */
 
  if (jaViu) { el.parentNode.removeChild(el); return; }
 
  var img = el.querySelector('img');
  var iniciou = false;
  function tocar() {
    if (iniciou) return;
    iniciou = true;
    try { localStorage.setItem(CHAVE, '1'); } catch (e) {}
    el.className += ' bgi-play';
  }
  if (!img || (img.complete && img.naturalWidth > 0 && !img.getAttribute('data-src'))) { tocar(); return; }
  img.addEventListener('load', function () { if (img.naturalWidth > 1) tocar(); });
  var real = img.getAttribute('data-src');
  if (real) img.src = real;          /* carrega o GIF antes de tocar, para ele começar junto com as legendas */
  setTimeout(tocar, 6000);           /* segurança: se o GIF demorar, toca mesmo assim */
});
/* Fim Issei */

/* ===== TesteR ===== */
mw.loader.using('mediawiki.util').then(function () {
  'use strict';
  if (mw.config.get('wgAction') !== 'view') return;
  var gatilho = document.querySelector('.contrato-dealer');
  if (!gatilho || document.getElementById('cd-overlay')) return;

  var PERFIL = 'https://crossverse.fandom.com/pt-br/wiki/Usu%C3%A1rio:The_Real_Lord_Above_All';
  var CHAVE = 'cd-contrato:' + mw.config.get('wgPageName');
  var imgDealer = mw.util.getUrl('Special:FilePath/' + (gatilho.getAttribute('data-dealer') || 'Dealer.jpg'));
  var termos = gatilho.querySelector('.contrato-termos');

  function lerNome() { try { return localStorage.getItem(CHAVE); } catch (e) { return null; } }
  function salvarNome(n) { try { localStorage.setItem(CHAVE, n); } catch (e) {} }

  var overlay = document.createElement('div');
  overlay.id = 'cd-overlay';
  overlay.className = 'cd-oculto';
  overlay.innerHTML =
    '<div class="cd-folha" role="dialog" aria-modal="true" aria-labelledby="cd-titulo">' +
      '<div class="cd-titulo" id="cd-titulo">Termo de<br>Responsabilidade</div>' +
      '<div class="cd-termos"></div>' +
      '<div class="cd-destaque">Para prosseguir coloque o seu nome.</div>' +
      '<form class="cd-form" autocomplete="off">' +
        '<label class="cd-label" for="cd-nome">NOME:</label>' +
        '<input id="cd-nome" class="cd-nome" type="text" maxlength="40">' +
        '<button type="submit" class="cd-assinar">ASSINAR</button>' +
      '</form>' +
      '<div class="cd-erro" aria-live="polite"></div>' +
      '<div class="cd-rodape"><span>Termo de Responsabilidade (Rev. 133C7EB)</span><span>1 / 1</span></div>' +
    '</div>' +
    '<div class="cd-dealer" aria-hidden="true"><img alt=""></div>';

  if (termos) overlay.querySelector('.cd-termos').appendChild(termos);
  overlay.querySelector('.cd-dealer img').src = imgDealer;
  document.body.appendChild(overlay);

  var form = overlay.querySelector('.cd-form');
  var input = overlay.querySelector('.cd-nome');
  var erro = overlay.querySelector('.cd-erro');
  var dealer = overlay.querySelector('.cd-dealer');
  var bloqueado = false;

  function abrir() {
    overlay.classList.remove('cd-oculto');
    overlay.classList.remove('cd-liberado');
    document.documentElement.classList.add('cd-travado');
    input.value = lerNome() || '';
    erro.textContent = '';
    input.focus();
    input.select();
  }

  function fechar() {
    overlay.classList.add('cd-liberado');
    setTimeout(function () {
      overlay.classList.add('cd-oculto');
      document.documentElement.classList.remove('cd-travado');
    }, 600);
  }

  function boasVindas() {
    var bv = document.createElement('div');
    bv.id = 'cd-boasvindas';
    bv.innerHTML = '<span>Bem Vindo Ao Jogo.</span>';
    document.body.appendChild(bv);
    setTimeout(function () { if (bv.parentNode) bv.parentNode.removeChild(bv); }, 4300);
  }

  function mostrarDealer() {
    bloqueado = true;
    input.disabled = true;
    erro.textContent = '';
    dealer.classList.add('cd-visivel');
    setTimeout(function () {
      dealer.classList.add('cd-sumindo');
      setTimeout(function () {
        dealer.classList.remove('cd-visivel');
        dealer.classList.remove('cd-sumindo');
        input.disabled = false;
        input.value = '';
        input.focus();
        bloqueado = false;
      }, 2500);
    }, 2000);
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (bloqueado) return;
    var nome = input.value.trim();
    var chave = nome.toLowerCase();
    if (!nome) { erro.textContent = 'Você precisa colocar o seu nome.'; input.focus(); return; }
    if (chave === 'dealer') { window.location.href = PERFIL; return; }
    if (chave === 'deus' || chave === 'god') { mostrarDealer(); return; }
    salvarNome(nome);
    fechar();
    boasVindas();
  });

  /* Botão */
  var botao = document.createElement('button');
  botao.type = 'button';
  botao.className = 'cd-reincidir';
  botao.textContent = 'Reincidir Contrato';
  botao.addEventListener('click', abrir);
  var alvo = document.querySelector('.mw-parser-output') || document.body;
  alvo.insertBefore(botao, alvo.firstChild);

  /* Teste */
  if (!lerNome()) abrir();
});

/* video de fundo */
mw.hook('wikipage.content').add(function ($c) {
  var m = $c[0].querySelector('.video-fundo');
  if (!m || document.getElementById('video-fundo')) return;
  var v = document.createElement('video');
  v.id = 'video-fundo';
  v.src = mw.config.get('wgArticlePath').replace('$1', 'Special:FilePath/' + encodeURIComponent(m.getAttribute('data-video')));
  v.muted = true;
  v.loop = true;
  v.autoplay = true;
  v.playsInline = true;
  v.setAttribute('muted', '');
  v.setAttribute('playsinline', '');
  document.body.prepend(v);
});
/** video de fundo fim **/


(function () {
  var paginaAlvo = "SCP-001_(Proposta_Ori's)";

  if (mw.config.get('wgPageName') === paginaAlvo) {
    document.body.classList.add('pagina-com-estrelas');
  }
})();
$(function () {
  if (!document.body.classList.contains('pagina-com-estrelas')) return;

  var INICIO_DO_FADE = 0.25; // 25% da rolagem — diminua para começar antes

  function atualizarStarfade() {
    var rolavel = document.documentElement.scrollHeight - window.innerHeight;
    var progresso = rolavel > 0 ? window.scrollY / rolavel : 0;
    var opacidade = progresso <= INICIO_DO_FADE
      ? 1
      : 1 - (progresso - INICIO_DO_FADE) / (1 - INICIO_DO_FADE);
    if (opacidade < 0) opacidade = 0;
    document.body.style.setProperty('--starfade-opacidade', opacidade.toFixed(3));
  }

  window.addEventListener('scroll', atualizarStarfade, { passive: true });
  window.addEventListener('resize', atualizarStarfade);
  atualizarStarfade();
});

/* ============================================================
   NATAL CROSSVERSE 2026 — módulo isolado (MediaWiki:Common.js)
   Colar como BLOCO NOVO no FIM de MediaWiki:Common.js, depois do
   último módulo original (e depois de restaurar o final do módulo
   Death Note, que está truncado no arquivo .txt recebido).

   - Liga sozinho de 1 de dezembro a 6 de janeiro.
   - ?xmas=on / ?xmas=off força a escolha (guardada em localStorage).
   - Só roda em leitura (action=view), fora de iframes e de páginas especiais.
   - Não altera nenhum módulo, ID ou classe original.
   ============================================================ */

/* === NATAL :: INÍCIO === */
(function () {
  'use strict';
  try {
    if (window.__xmasCrossverse) return;
    window.__xmasCrossverse = true;
    if (window.top !== window.self) return;

    var HAS_MW = !!(window.mw && window.mw.config);
    if (HAS_MW) {
      if (String(mw.config.get('wgAction') || 'view').toLowerCase() !== 'view') return;
      if (mw.config.get('wgNamespaceNumber') < 0) return;
    }

    /* Páginas com atmosfera própria (Makima, teste do Nadare): sem decoração natalina. */
    var QUIET_PAGES = ['Makima', 'Blog_de_usuário:MAUBRUTO/Comandos_legais'];
    if (HAS_MW) {
      var pn = String(mw.config.get('wgPageName') || '').replace(/ /g, '_');
      try { if (pn.normalize) pn = pn.normalize('NFC'); } catch (e) {}
      if (QUIET_PAGES.indexOf(pn) !== -1) return;
    }

    var PREF_KEY = 'xmasCrossverse::pref';
    var SVGNS = 'http://www.w3.org/2000/svg';
    var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    var small = false;
    var built = false;
    var host = null;
    var nodes = {};
    var rafId = 0;
    var resizeTimer = 0;
    var lastWidth = 0;
    var audioCtx = null;

    /* ---------- utilidades ---------- */
    function readPref() { try { return localStorage.getItem(PREF_KEY); } catch (e) { return null; } }
    function writePref(v) { try { localStorage.setItem(PREF_KEY, v); } catch (e) {} }

    function inSeason() {
      var d = new Date();
      return d.getMonth() === 11 || (d.getMonth() === 0 && d.getDate() <= 6);
    }

    function enabled() {
      if (window.__XMAS_FORCE === true) return true;
      var m = /[?&]xmas=(on|off)\b/.exec(location.search);
      if (m) { writePref(m[1]); }
      var p = readPref();
      if (p === 'on') return true;
      if (p === 'off') return false;
      return inSeason();
    }

    function hash(s) {
      var h = 2166136261;
      for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
      return h >>> 0;
    }
    function makeRng(seed) {
      var a = seed >>> 0;
      return function () {
        a += 0x6D2B79F5;
        var t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    }
    function pageSeed() {
      return hash(HAS_MW ? String(mw.config.get('wgPageName') || 'x') : location.pathname);
    }

    function el(tag, cls, parent) {
      var n = document.createElement(tag);
      if (cls) n.className = cls;
      if (parent) parent.appendChild(n);
      return n;
    }
    function svg(tag, attrs, parent) {
      var n = document.createElementNS(SVGNS, tag);
      if (attrs) Object.keys(attrs).forEach(function (k) { n.setAttribute(k, attrs[k]); });
      if (parent) parent.appendChild(n);
      return n;
    }

    function findHost() {
      var sels = ['.page__main', '#content', '.mw-body'];
      for (var i = 0; i < sels.length; i++) {
        var e = document.querySelector(sels[i]);
        if (e) return e;
      }
      return null;
    }

    function isLightBackground() {
      try {
        var c = getComputedStyle(document.body).backgroundColor;
        var m = /rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?/.exec(c);
        if (!m || (m[4] !== undefined && parseFloat(m[4]) === 0)) {
          c = getComputedStyle(document.documentElement).backgroundColor;
          m = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(c);
        }
        if (!m) return false;
        return (0.2126 * m[1] + 0.7152 * m[2] + 0.0722 * m[3]) / 255 > 0.62;
      } catch (e) { return false; }
    }

    /* ============================================================
       DEFINIÇÕES SVG (gradientes de cada material)
       ============================================================ */
    function addDefs(s, pfx) {
      var d = svg('defs', null, s);
      function grad(type, id, attrs, stops) {
        var g = svg(type, Object.assign({ id: pfx + id }, attrs), d);
        stops.forEach(function (st) {
          svg('stop', { offset: st[0], 'stop-color': st[1], 'stop-opacity': st[2] == null ? 1 : st[2] }, g);
        });
      }
      grad('radialGradient', 'red', { cx: '.35', cy: '.3', r: '.85' },
        [[0, '#ff8a80'], [.32, '#d2141f'], [.78, '#7d0610'], [1, '#3b0206']]);
      grad('radialGradient', 'green', { cx: '.35', cy: '.3', r: '.85' },
        [[0, '#7ad1a0'], [.4, '#14724a'], [1, '#062f20']]);
      grad('linearGradient', 'gold', { x1: 0, y1: 0, x2: 0, y2: 1 },
        [[0, '#fff1b0'], [.3, '#d9a93a'], [.52, '#8a6218'], [.72, '#f0cf6e'], [1, '#7a5412']]);
      grad('radialGradient', 'silver', { cx: '.35', cy: '.3', r: '.9' },
        [[0, '#ffffff'], [.4, '#cfd8e3'], [.8, '#8795a8'], [1, '#4a5668']]);
      grad('linearGradient', 'snow', { x1: 0, y1: 0, x2: 0, y2: 1 },
        [[0, '#fbfdff'], [1, '#cfdcf0']]);
      ['#ffd166', '#ff4d5a', '#7be0a5', '#fff4d6'].forEach(function (c, i) {
        grad('radialGradient', 'glow' + i, { cx: '.5', cy: '.5', r: '.5' },
          [[0, c, .55], [.45, c, .18], [1, c, 0]]);
      });
    }

    /* ============================================================
       GUIRLANDA — ramos procedurais, pérolas, laços, luzes e enfeites
       ============================================================ */
    var NEEDLES = ['#0b3d2a', '#12603f', '#1b7a52', '#0e4a33', '#2a9163'];
    var BULBS = ['#ffd166', '#ff4d5a', '#7be0a5', '#fff4d6'];

    function star5(cx, cy, ro, ri) {
      var pts = [];
      for (var i = 0; i < 10; i++) {
        var a = -Math.PI / 2 + i * Math.PI / 5;
        var r = i % 2 ? ri : ro;
        pts.push((cx + Math.cos(a) * r).toFixed(2) + ',' + (cy + Math.sin(a) * r).toFixed(2));
      }
      return pts.join(' ');
    }

    function cap(g, p) {
      svg('rect', { x: -3.5, y: 0, width: 7, height: 4, rx: 1, fill: 'url(#' + p + 'gold)', stroke: '#6b4a10', 'stroke-width': .4 }, g);
    }

    var ORNAMENTS = {
      glossy: { h: 28, draw: function (g, p) {
        cap(g, p);
        svg('circle', { cx: 0, cy: 16, r: 12, fill: 'url(#' + p + 'red)', stroke: '#4a0408', 'stroke-width': .6 }, g);
        svg('ellipse', { cx: -4.5, cy: 10, rx: 4, ry: 2.6, fill: '#fff', 'fill-opacity': .72, transform: 'rotate(-35 -4.5 10)' }, g);
        svg('circle', { cx: 5, cy: 22, r: 1.4, fill: '#fff', 'fill-opacity': .35 }, g);
      } },
      stripe: { h: 28, draw: function (g, p) {
        cap(g, p);
        svg('circle', { cx: 0, cy: 16, r: 12, fill: 'url(#' + p + 'green)', stroke: '#041f15', 'stroke-width': .6 }, g);
        svg('path', { d: 'M-11.3 12 Q0 18 11.3 12', stroke: '#e2bd62', 'stroke-width': 2.2, fill: 'none' }, g);
        svg('path', { d: 'M-11.7 19 Q0 25 11.7 19', stroke: '#e2bd62', 'stroke-width': 2.2, fill: 'none' }, g);
        svg('ellipse', { cx: -4.5, cy: 9.5, rx: 3.4, ry: 2.1, fill: '#fff', 'fill-opacity': .4, transform: 'rotate(-35 -4.5 9.5)' }, g);
      } },
      finial: { h: 34, draw: function (g, p) {
        cap(g, p);
        svg('path', { d: 'M0 4 C9 10 11 20 8 28 C6 33 -6 33 -8 28 C-11 20 -9 10 0 4Z', fill: 'url(#' + p + 'gold)', stroke: '#6b4a10', 'stroke-width': .5 }, g);
        svg('path', { d: 'M-9.5 16 Q0 20 9.5 16', stroke: '#7a5412', 'stroke-width': 1, fill: 'none' }, g);
        svg('path', { d: 'M-8.6 24 Q0 28 8.6 24', stroke: '#7a5412', 'stroke-width': 1, fill: 'none' }, g);
        svg('circle', { cx: 0, cy: 32.5, r: 2.4, fill: 'url(#' + p + 'gold)', stroke: '#6b4a10', 'stroke-width': .4 }, g);
      } },
      frost: { h: 28, draw: function (g, p) {
        cap(g, p);
        svg('circle', { cx: 0, cy: 16, r: 12, fill: 'url(#' + p + 'silver)', stroke: '#2f3a49', 'stroke-width': .6 }, g);
        for (var k = 0; k < 3; k++) {
          var gg = svg('g', { transform: 'translate(0 16) rotate(' + (k * 60) + ')', stroke: '#fff', 'stroke-opacity': .88, 'stroke-width': 1, fill: 'none', 'stroke-linecap': 'round' }, g);
          svg('path', { d: 'M0 -8 L0 8 M-2.2 -5.4 L0 -3.4 L2.2 -5.4 M-2.2 5.4 L0 3.4 L2.2 5.4' }, gg);
        }
      } },
      star: { h: 28, draw: function (g, p) {
        svg('polygon', { points: star5(0, 14, 13.5, 5.8), fill: 'url(#' + p + 'gold)', stroke: '#6b4a10', 'stroke-width': .6, 'stroke-linejoin': 'round' }, g);
        svg('circle', { cx: 0, cy: 14, r: 1.9, fill: '#c1121f', stroke: '#4a0408', 'stroke-width': .4 }, g);
      } },
      bell: { h: 30, draw: function (g, p) {
        svg('circle', { cx: 0, cy: 2.5, r: 2.2, fill: 'none', stroke: '#c79a3a', 'stroke-width': 1 }, g);
        svg('path', { d: 'M0 5 C7 5 9 12 10 19 C10.5 22 12 23.5 13 25 L-13 25 C-12 23.5 -10.5 22 -10 19 C-9 12 -7 5 0 5Z', fill: 'url(#' + p + 'gold)', stroke: '#6b4a10', 'stroke-width': .5 }, g);
        svg('ellipse', { cx: 0, cy: 25, rx: 13, ry: 2, fill: '#8a6218' }, g);
        svg('circle', { cx: 0, cy: 28, r: 2.8, fill: '#b98a2a', stroke: '#6b4a10', 'stroke-width': .4 }, g);
        svg('path', { d: 'M0 7 q-8 -4 -12 2 q8 4 12 -2z', fill: '#1b7a52' }, g);
        svg('path', { d: 'M0 7 q8 -4 12 2 q-8 4 -12 -2z', fill: '#12603f' }, g);
        [[-1.8, 8], [1.8, 8.4], [0, 11]].forEach(function (b) {
          svg('circle', { cx: b[0], cy: b[1], r: 1.9, fill: '#d2141f' }, g);
        });
      } }
    };
    var ORN_ORDER = ['glossy', 'finial', 'frost', 'stripe', 'star', 'bell'];

    function bow(parent, x, y) {
      var g = svg('g', { transform: 'translate(' + x.toFixed(1) + ' ' + y + ')' }, parent);
      var loop = 'M0 0 C-14 -12 -26 -4 -22 8 C-20 15 -8 10 0 2 Z';
      svg('path', { d: 'M-1 4 L-9 26 L-3.5 22.5 L-0.5 29 L2 4Z', fill: '#8c0e18', stroke: '#4a0408', 'stroke-width': .5 }, g);
      svg('path', { d: 'M1 4 L9 25 L3.5 21.5 L1 28 L-1 4Z', fill: '#a30f1a', stroke: '#4a0408', 'stroke-width': .5 }, g);
      svg('path', { d: loop, fill: '#b0121f', stroke: '#4a0408', 'stroke-width': .6 }, g);
      svg('path', { d: loop, fill: '#b0121f', stroke: '#4a0408', 'stroke-width': .6, transform: 'scale(-1 1)' }, g);
      svg('path', { d: 'M-4 -1 C-12 -6 -19 -2 -18 4', fill: 'none', stroke: '#ff7b7b', 'stroke-opacity': .55, 'stroke-width': 1 }, g);
      svg('path', { d: 'M4 -1 C12 -6 19 -2 18 4', fill: 'none', stroke: '#ff7b7b', 'stroke-opacity': .55, 'stroke-width': 1 }, g);
      svg('rect', { x: -4, y: -3, width: 8, height: 8, rx: 2.4, fill: '#c81724', stroke: '#4a0408', 'stroke-width': .6 }, g);
      svg('path', { d: 'M-2.4 -1 L2.4 -1', stroke: '#ffb0b0', 'stroke-opacity': .6, 'stroke-width': 1, 'stroke-linecap': 'round' }, g);
    }

    function chime(index) {
      try {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        if (!audioCtx) audioCtx = new AC();
        if (audioCtx.state === 'suspended') audioCtx.resume();
        var base = [784, 880, 988, 1175, 1319][index % 5];
        var now = audioCtx.currentTime;
        [1, 2.76].forEach(function (mult, i) {
          var o = audioCtx.createOscillator();
          var g = audioCtx.createGain();
          o.type = 'sine';
          o.frequency.value = base * mult;
          g.gain.setValueAtTime(0.0001, now);
          g.gain.exponentialRampToValueAtTime(i ? 0.012 : 0.045, now + 0.01);
          g.gain.exponentialRampToValueAtTime(0.0001, now + (i ? 0.7 : 1.5));
          o.connect(g); g.connect(audioCtx.destination);
          o.start(now); o.stop(now + 1.6);
        });
      } catch (e) {}
    }

    function drawGarland() {
      var box = nodes.garland;
      if (!box || !host) return;
      small = !!(window.matchMedia && window.matchMedia('(max-width: 700px)').matches);
      var w = Math.max(300, Math.round(box.clientWidth || host.clientWidth || window.innerWidth));
      var h = small ? 68 : 82;
      var sag = small ? 15 : 22;
      var y0 = 7;
      var swagLen = small ? 120 : 340;
      var n = Math.max(2, Math.round(w / swagLen));
      var L = w / n;
      var rnd = makeRng(pageSeed());
      var pfx = 'xmg' + '-';

      box.textContent = '';
      box.style.height = h + 'px';
      var s = svg('svg', { viewBox: '0 0 ' + w + ' ' + h, preserveAspectRatio: 'xMidYMin meet', focusable: 'false' }, box);
      addDefs(s, pfx);

      function P(i, t) { return { x: i * L + t * L, y: y0 + 4 * sag * t * (1 - t) }; }
      function tangent(t) { return Math.atan2(4 * sag * (1 - 2 * t), L); }

      /* arame-base */
      var wire = '';
      for (var i = 0; i < n; i++) {
        wire += 'M' + (i * L).toFixed(1) + ' ' + y0 + ' Q' + (i * L + L / 2).toFixed(1) + ' ' + (y0 + 2 * sag) + ' ' + ((i + 1) * L).toFixed(1) + ' ' + y0 + ' ';
      }
      svg('path', { d: wire, fill: 'none', stroke: '#06291c', 'stroke-width': 4.2, 'stroke-linecap': 'round' }, s);

      /* agulhas de pinheiro */
      var buckets = NEEDLES.map(function () { return ''; });
      var dust = '';
      for (i = 0; i < n; i++) {
        var steps = Math.round(L / 4.5);
        for (var k = 0; k <= steps; k++) {
          var t = k / steps;
          var p = P(i, t);
          var a = tangent(t) + Math.PI / 2;
          for (var q = 0; q < 4; q++) {
            var ang = a + (rnd() - 0.5) * 2.3;
            var len = 8 + rnd() * 9;
            var bi = Math.floor(rnd() * NEEDLES.length);
            buckets[bi] += 'M' + p.x.toFixed(1) + ' ' + p.y.toFixed(1) + 'l' + (Math.cos(ang) * len).toFixed(1) + ' ' + (Math.sin(ang) * len).toFixed(1);
          }
          for (q = 0; q < 2; q++) {
            var up = a + Math.PI + (rnd() - 0.5) * 1.7;
            var ul = 5 + rnd() * 6;
            var bj = Math.floor(rnd() * NEEDLES.length);
            buckets[bj] += 'M' + p.x.toFixed(1) + ' ' + p.y.toFixed(1) + 'l' + (Math.cos(up) * ul).toFixed(1) + ' ' + (Math.sin(up) * ul).toFixed(1);
            if (rnd() < 0.4) {
              dust += 'M' + (p.x + Math.cos(up) * ul * 0.45).toFixed(1) + ' ' + (p.y + Math.sin(up) * ul * 0.45).toFixed(1) + 'l' + (Math.cos(up) * ul * 0.5).toFixed(1) + ' ' + (Math.sin(up) * ul * 0.5).toFixed(1);
            }
          }
        }
      }
      buckets.forEach(function (d, idx) {
        svg('path', { d: d, fill: 'none', stroke: NEEDLES[idx], 'stroke-width': 2.1, 'stroke-linecap': 'round' }, s);
      });
      svg('path', { d: dust, fill: 'none', stroke: '#f6fbff', 'stroke-opacity': .85, 'stroke-width': 1.6, 'stroke-linecap': 'round' }, s);

      /* fio de pérolas douradas */
      var pearls = '', pearlHi = '';
      for (i = 0; i < n; i++) {
        var pc = Math.round(L / 9);
        for (k = 1; k < pc; k++) {
          var pp = P(i, k / pc);
          pearls += 'M' + pp.x.toFixed(1) + ' ' + (pp.y + 3).toFixed(1) + 'h.01';
          pearlHi += 'M' + (pp.x - .6).toFixed(1) + ' ' + (pp.y + 2.3).toFixed(1) + 'h.01';
        }
      }
      svg('path', { d: pearls, fill: 'none', stroke: '#c9993a', 'stroke-width': 3.6, 'stroke-linecap': 'round' }, s);
      svg('path', { d: pearlHi, fill: 'none', stroke: '#fff2b8', 'stroke-width': 1.3, 'stroke-linecap': 'round' }, s);

      /* laços nas junções */
      for (i = 1; i < n; i++) bow(s, i * L, y0);

      /* luzes */
      var lightIdx = 0;
      for (i = 0; i < n; i++) {
        var lc = Math.max(4, Math.round(L / 36));
        for (k = 0; k < lc; k++) {
          var lt = (k + 0.5) / lc;
          var lp = P(i, lt);
          var skip = Math.abs(lt - 0.5) < 0.06;
          if (skip) continue;
          var col = lightIdx % 4;
          var phase = 'xm-t' + (lightIdx % 3);
          svg('path', { d: 'M' + lp.x.toFixed(1) + ' ' + (lp.y + 2).toFixed(1) + 'v5', stroke: '#06291c', 'stroke-width': 1 }, s);
          svg('circle', { cx: lp.x.toFixed(1), cy: (lp.y + 12).toFixed(1), r: 11, fill: 'url(#' + pfx + 'glow' + col + ')', 'class': 'xm-glow ' + phase }, s);
          svg('rect', { x: (lp.x - 1.7).toFixed(1), y: (lp.y + 6).toFixed(1), width: 3.4, height: 3, rx: .8, fill: '#1c3b2e' }, s);
          svg('ellipse', { cx: lp.x.toFixed(1), cy: (lp.y + 12.2).toFixed(1), rx: 3, ry: 4.4, fill: BULBS[col], 'class': 'xm-bulb ' + phase }, s);
          svg('ellipse', { cx: (lp.x - 1).toFixed(1), cy: (lp.y + 10.6).toFixed(1), rx: .9, ry: 1.5, fill: '#fff', 'fill-opacity': .7 }, s);
          lightIdx++;
        }
      }

      /* enfeites pendurados (um tipo por posição; ordem embaralhada por página) */
      var order = ORN_ORDER.slice();
      for (i = order.length - 1; i > 0; i--) {
        var j = Math.floor(rnd() * (i + 1));
        var tmp = order[i]; order[i] = order[j]; order[j] = tmp;
      }
      var oi = 0, ringIdx = 0;
      function hang(i2, t2, scale, minLen) {
        var type = order[oi++ % order.length];
        var def = ORNAMENTS[type];
        var wp = P(i2, t2);
        var len = minLen + rnd() * 5;
        var room = h - wp.y - def.h * scale - 3;
        if (len > room) len = Math.max(4, room);
        var og = svg('g', { 'class': 'xm-orn', transform: 'translate(' + wp.x.toFixed(1) + ' ' + wp.y.toFixed(1) + ')' }, s);
        og.setAttribute('data-i', String(ringIdx++));
        var sw = svg('g', { 'class': 'xm-sway' }, og);
        sw.style.animationDuration = (4.4 + rnd() * 2.4).toFixed(2) + 's';
        sw.style.animationDelay = '-' + (rnd() * 5).toFixed(2) + 's';
        svg('path', { d: 'M0 0 V' + len.toFixed(1), stroke: '#d9b25a', 'stroke-width': .9 }, sw);
        var body = svg('g', { transform: 'translate(0 ' + len.toFixed(1) + ') scale(' + scale + ')' }, sw);
        def.draw(body, pfx);
        svg('rect', { x: -14, y: 0, width: 28, height: len + def.h * scale, fill: 'transparent' }, sw);
      }
      for (i = 0; i < n; i++) {
        hang(i, 0.5, small ? 0.82 : 1, 8);
        if (!small && L > 300) {
          hang(i, 0.2, 0.7, 6);
          hang(i, 0.8, 0.7, 6);
        }
      }
    }

    function onGarlandClick(e) {
      var t = e.target;
      while (t && t !== nodes.garland) {
        if (t.classList && t.classList.contains('xm-orn')) {
          var sw = t.querySelector('.xm-sway');
          if (sw) {
            sw.classList.remove('xm-ring');
            void sw.getBoundingClientRect();
            sw.classList.add('xm-ring');
            sw.addEventListener('animationend', function done(ev) {
              if (ev.animationName === 'xm-ring') { sw.classList.remove('xm-ring'); sw.removeEventListener('animationend', done); }
            });
          }
          chime(parseInt(t.getAttribute('data-i') || '0', 10));
          return;
        }
        t = t.parentNode;
      }
    }

    function buildGarland() {
      var box = el('div', 'xmas-garland');
      box.setAttribute('aria-hidden', 'true');
      host.insertBefore(box, host.firstChild);
      nodes.garland = box;
      box.addEventListener('click', onGarlandClick);
      drawGarland();
    }

    /* ============================================================
       RODAPÉ — montes de neve, pinheiros com luzes
       ============================================================ */
    function drawDrift() {
      var box = nodes.drift;
      if (!box || !host) return;
      var w = Math.max(300, Math.round(box.clientWidth || host.clientWidth || window.innerWidth));
      var h = small ? 54 : 70;
      var rnd = makeRng(pageSeed() ^ 0x9e3779b9);
      var pfx = 'xmd-';
      box.textContent = '';
      box.style.height = h + 'px';
      var s = svg('svg', { viewBox: '0 0 ' + w + ' ' + h, preserveAspectRatio: 'xMidYMax meet', focusable: 'false' }, box);
      addDefs(s, pfx);

      function ridge(base, amp, f1, f2, ph) {
        var d = 'M0 ' + h;
        for (var x = 0; x <= w + 12; x += 12) {
          d += 'L' + x + ' ' + (base + Math.sin(x / f1 + ph) * amp + Math.sin(x / f2 + ph * 2) * amp * .45).toFixed(1);
        }
        return d + 'L' + w + ' ' + h + 'Z';
      }
      function ridgeY(x, base, amp, f1, f2, ph) { return base + Math.sin(x / f1 + ph) * amp + Math.sin(x / f2 + ph * 2) * amp * .45; }

      var back = [h * .52, 5, 110, 41, 1.2];
      svg('path', { d: ridge.apply(null, back), fill: '#9fb4d3' }, s);

      /* pinheiros sobre o monte de trás */
      var count = Math.max(3, Math.round(w / (small ? 120 : 150)));
      for (var i = 0; i < count; i++) {
        var x = (i + 0.3 + rnd() * 0.4) * (w / count);
        var base = ridgeY(x, back[0], back[1], back[2], back[3], back[4]) + 3;
        var sz = (small ? 26 : 32) + rnd() * 14;
        var g = svg('g', { transform: 'translate(' + x.toFixed(1) + ' ' + base.toFixed(1) + ')' }, s);
        svg('rect', { x: -2, y: -4, width: 4, height: 6, fill: '#4a2f1d' }, g);
        [0, 1, 2].forEach(function (tier) {
          var tw = sz * (0.62 - tier * 0.17) ;
          var ty = -4 - tier * sz * 0.3;
          var th = sz * 0.42;
          svg('polygon', { points: (-tw) + ',' + ty + ' ' + tw + ',' + ty + ' 0,' + (ty - th), fill: tier % 2 ? '#14603f' : '#0e4a33' }, g);
          svg('path', { d: 'M' + (-tw * .62) + ' ' + (ty - th * .38) + ' Q' + (-tw * .25) + ' ' + (ty - th * .28) + ' 0 ' + (ty - th * .46) + ' Q' + (tw * .25) + ' ' + (ty - th * .28) + ' ' + (tw * .62) + ' ' + (ty - th * .38) + ' L0 ' + (ty - th) + 'Z', fill: '#f6fbff', 'fill-opacity': .92 }, g);
        });
        var topY = -4 - 2 * sz * 0.3 - sz * 0.42;
        svg('polygon', { points: star5(0, topY - 1, 4.4, 1.9), fill: 'url(#' + pfx + 'gold)' }, g);
        for (var l = 0; l < 4; l++) {
          var lx = (rnd() - 0.5) * sz * 0.7;
          var ly = -4 - rnd() * sz * 0.8;
          svg('circle', { cx: lx.toFixed(1), cy: ly.toFixed(1), r: 1.6, fill: BULBS[(i + l) % 4], 'class': 'xm-tree-light', style: 'animation-delay:-' + (rnd() * 3).toFixed(2) + 's' }, g);
        }
      }

      svg('path', { d: ridge(h * .68, 4, 90, 33, 2.4), fill: 'url(#' + pfx + 'snow)' }, s);
      for (i = 0; i < Math.round(w / 38); i++) {
        svg('circle', { cx: (rnd() * w).toFixed(0), cy: (h * .74 + rnd() * h * .22).toFixed(0), r: (.5 + rnd() * .9).toFixed(1), fill: '#fff', 'fill-opacity': .9 }, s);
      }
    }

    function buildDrift() {
      var box = el('div', 'xmas-drift');
      box.setAttribute('aria-hidden', 'true');
      host.appendChild(box);
      nodes.drift = box;
      drawDrift();
    }

    /* ============================================================
       ESTRELA DOS TÍTULOS H2
       ============================================================ */
    function scanHeadings() {
      if (!built) return;
      var hs = document.querySelectorAll('.mw-parser-output h2');
      Array.prototype.forEach.call(hs, function (h) {
        if (h.querySelector('.xm-h2star')) return;
        var sp = el('span', 'xm-h2star', h);
        sp.setAttribute('aria-hidden', 'true');
        var s = svg('svg', { viewBox: '0 0 24 24', focusable: 'false' }, sp);
        svg('polygon', { points: star5(12, 13, 10.5, 4.6), fill: '#d9b25a', stroke: '#7a5412', 'stroke-width': .8, 'stroke-linejoin': 'round' }, s);
        svg('polygon', { points: star5(12, 13, 6.2, 2.7), fill: '#f3dc9a', 'fill-opacity': .8 }, s);
        svg('path', { d: 'M7 5.2 Q12 2.2 17 5.2 Q12 4.6 7 5.2Z', fill: '#fff' }, s);
      });
    }

    /* ============================================================
       NEVE (canvas) — leve, pausa fora de foco, estática em movimento reduzido
       ============================================================ */
    function startSnow() {
      if (nodes.snow) return;
      var c = el('canvas', null, document.body);
      c.id = 'xmas-snow';
      c.setAttribute('aria-hidden', 'true');
      var ctx = c.getContext && c.getContext('2d');
      if (!ctx) { c.remove(); return; }
      nodes.snow = c;
      var dpr = Math.min(2, window.devicePixelRatio || 1);
      var W = 0, H = 0, flakes = [];
      var light = isLightBackground();
      var rgb = light ? '150,172,205' : '255,255,255';
      var rnd = Math.random;

      function size() {
        W = window.innerWidth; H = window.innerHeight;
        c.width = Math.round(W * dpr); c.height = Math.round(H * dpr);
        c.style.width = W + 'px'; c.style.height = H + 'px';
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      function seed() {
        var count = reduce ? 26 : (small || W < 700 ? 22 : Math.min(70, Math.round(W / 22)));
        flakes = [];
        for (var i = 0; i < count; i++) {
          var depth = rnd();
          flakes.push({
            x: rnd() * W, y: rnd() * H,
            r: .8 + depth * depth * 2.2,
            v: .25 + depth * .75,
            a: .3 + depth * .5,
            ph: rnd() * 6.28, sw: .3 + rnd() * .9
          });
        }
      }
      function draw(tick) {
        ctx.clearRect(0, 0, W, H);
        for (var i = 0; i < flakes.length; i++) {
          var f = flakes[i];
          ctx.beginPath();
          ctx.fillStyle = 'rgba(' + rgb + ',' + f.a.toFixed(2) + ')';
          ctx.arc(f.x, f.y, f.r, 0, 6.2832);
          ctx.fill();
          if (!reduce) {
            f.y += f.v;
            f.x += Math.sin(tick / 900 + f.ph) * f.sw * .35;
            if (f.y > H + 4) { f.y = -4; f.x = rnd() * W; }
            if (f.x > W + 4) f.x = -4; else if (f.x < -4) f.x = W + 4;
          }
        }
      }
      var frame = 0, covered = false;
      function loop(ts) {
        rafId = requestAnimationFrame(loop);
        /* pausa a neve sob introduções em tela cheia (Death Note, Nadare) */
        if ((frame++ & 31) === 0) {
          covered = !!(document.getElementById('dn-master-root') || document.getElementById('nadare-collapse-stage'));
          c.style.visibility = covered ? 'hidden' : '';
        }
        if (!covered) draw(ts);
      }
      size(); seed(); draw(0);
      if (!reduce) rafId = requestAnimationFrame(loop);

      nodes.snowVis = function () {
        if (reduce) return;
        if (document.hidden) { cancelAnimationFrame(rafId); rafId = 0; }
        else if (!rafId) rafId = requestAnimationFrame(loop);
      };
      nodes.snowSize = function () { size(); seed(); if (reduce) draw(0); };
      document.addEventListener('visibilitychange', nodes.snowVis);
    }

    /* ============================================================
       BOTÃO, MONTAGEM E DESMONTAGEM
       ============================================================ */
    function onResize() {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        var w = window.innerWidth;
        if (Math.abs(w - lastWidth) < 24) return;
        lastWidth = w;
        if (nodes.snowSize) nodes.snowSize();
        drawGarland();
        drawDrift();
      }, 220);
    }

    function updateToggle() {
      if (nodes.toggle) {
        nodes.toggle.textContent = built ? '\u2744 NATAL: LIGADO' : '\u2744 NATAL: DESLIGADO';
        nodes.toggle.setAttribute('aria-pressed', built ? 'true' : 'false');
      }
    }

    function mountToggle() {
      if (nodes.toggle || !document.body) return;
      if (!(inSeason() || readPref() || window.__XMAS_FORCE === true)) return;
      var b = el('button', null, document.body);
      b.id = 'xmas-toggle';
      b.type = 'button';
      b.setAttribute('aria-label', 'Alternar decoração natalina da wiki');
      b.addEventListener('click', function () {
        if (built) { writePref('off'); teardown(); } else { writePref('on'); build(); }
        updateToggle();
      });
      nodes.toggle = b;
      updateToggle();
    }

    function build() {
      if (built) return;
      built = true;
      small = !!(window.matchMedia && window.matchMedia('(max-width: 700px)').matches);
      lastWidth = window.innerWidth;
      document.documentElement.classList.add('xmas-on');
      host = findHost();
      if (host) { buildGarland(); buildDrift(); }
      var glow = el('div', null, document.body);
      glow.id = 'xmas-glow';
      glow.setAttribute('aria-hidden', 'true');
      nodes.glow = glow;
      scanHeadings();
      startSnow();
      window.addEventListener('resize', onResize, { passive: true });
    }

    function teardown() {
      if (!built) return;
      built = false;
      cancelAnimationFrame(rafId); rafId = 0;
      clearTimeout(resizeTimer);
      window.removeEventListener('resize', onResize);
      if (nodes.snowVis) document.removeEventListener('visibilitychange', nodes.snowVis);
      ['garland', 'drift', 'snow', 'glow'].forEach(function (k) {
        if (nodes[k] && nodes[k].parentNode) nodes[k].parentNode.removeChild(nodes[k]);
        nodes[k] = null;
      });
      nodes.snowVis = null; nodes.snowSize = null;
      Array.prototype.forEach.call(document.querySelectorAll('.xm-h2star'), function (n) { n.remove(); });
      document.documentElement.classList.remove('xmas-on');
    }

    function init() {
      if (enabled()) build();
      mountToggle();
      updateToggle();
    }

    if (HAS_MW && mw.hook) mw.hook('wikipage.content').add(scanHeadings);

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
    else init();
  } catch (err) {
    if (window.console && console.warn) console.warn('[Natal Crossverse] módulo desativado:', err);
  }
})();
/* === NATAL :: FIM === */