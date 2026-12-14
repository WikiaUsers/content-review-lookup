/*
 * RelationshipMap / utils.js
 * Shared constants and pure helper functions. Must be loaded FIRST.
 * Everything is attached to window.RelMap.
 */
(function () {
  var RM = window.RelMap = window.RelMap || {};

  var C = RM.C = {
    NS: 'http://www.w3.org/2000/svg',
    W: 1000,
    H: 640,
    R: 30,
    GOLD: '#7aa2f7',   // the one accent color (selection, handles). Name kept for compatibility.
    FADE: '',          // no fade animations, calmer
    DOCK_PX: 24,
    TEXT_COLOR: '#e8eaf0',
    TEXT_SIZES: [12, 14, 16, 18, 24, 32, 48, 64],
    NODE_COLOR: '#9aa7c7',
    LINK_COLOR: '#7d86a3',
    SWATCHES: ['#e07a7a', '#e0a46b', '#d9c26a', '#7ec28f', '#6fb3d9', '#a08fd9', '#9aa7c7'],
    RETRYABLE: ['editconflict', 'pagedeleted', 'articleexists']
  };

  var U = RM.utils = {};

  U.normUser = function (name) { return String(name).replace(/_/g, ' ').trim(); };
  U.sameUser = function (a, b) { return !!a && !!b && U.normUser(a) === U.normUser(b); };
  U.uid = function () { return 'n' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); };
  U.wait = function (ms) { return new Promise(function (done) { setTimeout(done, ms); }); };
  U.at = function (x, y) { return 'translate(' + x + ',' + y + ')'; };

  /* What is written about a relationship, seen from one person's side:
       defaultDescription   the general description (shown when no label is selected)
       tags                 [{ label, description }]  each label may have its own description
     link holds link.from's side; link.back (optional) holds link.to's side in the same shape. */
  U.tagsOf = function (link) { return link.tags || []; };
  U.sideHas = function (side) { return !!side && (!!side.defaultDescription || (side.tags || []).length > 0); };
  U.hasDescription = function (side) {
    return !!side && (!!side.defaultDescription || (side.tags || []).some(function (t) { return !!t.description; }));
  };
  U.tagText = function (link) {
    var labels = U.tagsOf(link).map(function (t) { return t.label; }), text = labels.join(' \u00b7 ');
    return labels.length > 1 && text.length > 26 ? labels[0] + ' +' + (labels.length - 1) : text;
  };

  // Older maps stored plain-string tags and a single "desc": the description becomes the general description.
  function tagList(list) {
    return (list || []).map(function (t) {
      return typeof t === 'string' ? { label: t, description: '' } : { label: String(t.label || ''), description: String(t.description || '') };
    }).filter(function (t) { return t.label; });
  }
  function migrateSide(s, legacyLabel) {
    s.tags = tagList(s.tags || (legacyLabel ? [legacyLabel] : []));
    s.defaultDescription = String(s.defaultDescription || s.desc || '');
    delete s.desc;
  }
  U.migrateLink = function (l) {
    migrateSide(l, l.label);
    delete l.label;
    if (l.back) { migrateSide(l.back); if (!U.sideHas(l.back)) delete l.back; }
  };

  /* Loaded JSON is treated as untrusted: keep only known fields, coerce types, drop anything malformed. */
  function num(v, d) { v = Number(v); return isFinite(v) ? v : d; }
  function str(v, max) { return typeof v === 'string' ? v.slice(0, max) : ''; }
  function sideIn(s) {
    s = s && typeof s === 'object' ? s : {};
    return { tags: (Array.isArray(s.tags) ? s.tags : []).slice(0, 50).map(function (t) {
      return typeof t === 'string' ? str(t, 60) : { label: str(t && t.label, 60), description: str(t && t.description, 5000) };
    }), defaultDescription: str(s.defaultDescription || s.desc, 5000) };
  }
  U.sanitizeMap = function (m) {
    m = m && typeof m === 'object' ? m : {};
    var ids = {}, nodes = [], links = [];
    (Array.isArray(m.nodes) ? m.nodes : []).slice(0, 2000).forEach(function (n) {
      if (!n || typeof n !== 'object' || typeof n.id !== 'string' || !n.id || ids[n.id]) return;
      ids[n.id] = true;
      var o = { id: str(n.id, 40), name: str(n.name, 200), x: num(n.x, 0), y: num(n.y, 0), color: U.validColor(n.color) };
      if (typeof n.image === 'string' && /^[^\/\\<>\[\]{}|#?:]{1,240}$/.test(n.image)) o.image = n.image;
      if (['box', 'image', 'text'].indexOf(n.shape) !== -1) o.shape = n.shape;
      if (num(n.w, 0) > 0) { o.w = num(n.w, 0); o.h = num(n.h, 0); }
      if (num(n.size, 0) > 0) o.size = num(n.size, 0);
      nodes.push(o);
    });
    (Array.isArray(m.links) ? m.links : []).slice(0, 5000).forEach(function (l) {
      if (!l || typeof l !== 'object' || !ids[l.from] || !ids[l.to]) return;
      var o = sideIn(l);
      if (!o.tags.length && l.label) o.tags = [str(l.label, 60)];
      o.id = str(l.id, 40) || (l.from + '-' + l.to); o.from = l.from; o.to = l.to;
      if (l.back && typeof l.back === 'object') o.back = sideIn(l.back);
      if (typeof l.bx === 'number' && typeof l.by === 'number' && isFinite(l.bx) && isFinite(l.by)) { o.bx = l.bx; o.by = l.by; }
      links.push(o);
    });
    return { nodes: nodes, links: links };
  };

  U.validColor = function (color) { return /^#[0-9a-f]{6}$/i.test(color) ? color.toLowerCase() : ''; };
  U.colorValue = function (color, fallback) { return color.toLowerCase() === fallback ? '' : color; };

  U.byId = function (list, id) {
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  };
  U.unit = function (dx, dy) {
    var len = Math.sqrt(dx * dx + dy * dy) || 1;
    return { x: dx / len, y: dy / len };
  };

  /* ----- Node shape helpers ----- */

  U.isRect = function (n) { return n.shape === 'box' || n.shape === 'image'; };
  U.shapeOf = function (value) { return value === 'box' || value === 'image' ? value : ''; };
  U.isText = function (n) { return n.shape === 'text'; };
  U.rectLike = function (n) { return U.isRect(n) || U.isText(n); };
  U.fontSize = function (n) { return Math.min(120, Math.max(8, Number(n.size) || 18)); };

  U.halfSize = function (n) {
    if (U.isText(n)) {
      var lines = String(n.name || '').split('\n'), size = U.fontSize(n);
      var longest = Math.max.apply(null, lines.map(function (line) { return line.length; }));
      return { w: Math.max(12, longest * size * 0.6) / 2 + 6, h: lines.length * size * 1.25 / 2 + 4 };
    }
    if (!U.isRect(n)) return { w: C.R, h: C.R };
    var image = n.shape === 'image';
    var w = Number(n.w) > 0 ? Number(n.w) : image ? 120 : Math.max(50, String(n.name || '').length * 8.2 + 28);
    var h = Number(n.h) > 0 ? Number(n.h) : image ? 120 : 36;
    return { w: w / 2, h: h / 2 };
  };

  U.wrapLines = function (text, width) {
    var max = Math.max(3, Math.floor(width / 8.2)), lines = [], line = '';
    String(text).split(/\s+/).forEach(function (word) {
      while (word.length > max) {
        if (line) { lines.push(line); line = ''; }
        lines.push(word.slice(0, max));
        word = word.slice(max);
      }
      if (!word) return;
      if (line && (line + ' ' + word).length > max) { lines.push(line); line = word; }
      else line = line ? line + ' ' + word : word;
    });
    if (line) lines.push(line);
    return lines.length ? lines : [''];
  };

  U.edgeDistance = function (n, u) {
    if (!U.rectLike(n)) return C.R;
    var s = U.halfSize(n);
    return Math.min(s.w / (Math.abs(u.x) || 1e-9), s.h / (Math.abs(u.y) || 1e-9));
  };

  /* ----- SVG element builder ----- */

  U.el = function (name, attrs, parent) {
    var e = document.createElementNS(C.NS, name);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  };

  /* ----- Icons: 24x24, drawn with the current text color ----- */

  var ICONS = {
    fit: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
    full: '<path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
    add: '<path d="M12 5v14M5 12h14"/>',
    lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    down: '<path d="M12 4v15M6 13l6 6 6-6"/>',
    text: '<path d="M5 7V5h14v2M12 5v14M9 19h6"/>',
    save: '<path d="M5 4h11l3 3v13H5z"/><path d="M8 4v5h7V4M8 20v-6h8v6"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/>',
    upload: '<path d="M12 16V5M7.5 9.5L12 5l4.5 4.5M5 19h14"/>',
    circle: '<circle cx="12" cy="12" r="7"/>',
    box: '<rect x="4" y="7" width="16" height="10" rx="2"/>',
    image: '<rect x="4" y="5" width="16" height="14" rx="2"/><circle cx="9" cy="10" r="1.5"/><path d="M5 18l5-5 4 4 2-2 3 3"/>'
  };

  /* Drawn inline SVG icons (no external fonts or requests) */
  U.icon = function (name) {
    return '<svg class="rmx-icon" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"' +
      ' fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"' +
      ' style="background:none!important;border:0!important;box-shadow:none!important;display:block;pointer-events:none">' +
      (ICONS[name] || '') + '</svg>';
  };
})();