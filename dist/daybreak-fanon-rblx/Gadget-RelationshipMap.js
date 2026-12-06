/*
 * Relationship Map (compact edition)
 * Usage: <div class="relmap" data-map="Main" data-owner="Username"></div>
 *
 * Why it's smooth: every change is batched into ONE requestAnimationFrame, and
 * each kind of change touches as little of the DOM as possible:
 *   render()       full redraw           structure changed (add / delete / edit / load)
 *   requestView()  pan, zoom, pinch      only rewrites the viewBox
 *   touchNode()    dragging a person     only moves that person + its arrows
 */
mw.loader.using(['mediawiki.api', 'mediawiki.util']).then(function () {
  var NS = 'http://www.w3.org/2000/svg';
  var W = 1000, H = 640, R = 30;               // default view size, node radius
  var GOLD = '#ffd54a', FADE = 'transition:opacity .15s;';
  var NODE_COLOR = '#a8a8e0', LINK_COLOR = '#b4b4dc';   // used when nothing custom is picked
  var SWATCHES = ['#ff6b6b', '#ffa94d', '#ffd54a', '#69db7c', '#4dd4e6', '#6c8cff', '#c77dff', '#ff8ad8', '#f0f0ff'];
  var RETRYABLE = ['editconflict', 'pagedeleted', 'articleexists'];
  var api = new mw.Api();
  var userName = mw.config.get('wgUserName');
  var config = $.extend({
    userPage: 'RelationshipMaps.json', maxRetries: 3, markAsBot: false,
    legacyLedger: 'Project:RelationshipMaps', legacyOwner: null
  }, window.RelationshipMapConfig);

  /* ---------- Small helpers ---------- */

  function normUser(name) { return String(name).replace(/_/g, ' ').trim(); }
  function sameUser(a, b) { return !!a && !!b && normUser(a) === normUser(b); }
  function uid() { return 'n' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function wait(ms) { return new Promise(function (done) { setTimeout(done, ms); }); }
  function at(x, y) { return 'translate(' + x + ',' + y + ')'; }

  // An arrow has a list of tags. Old maps stored a single "label", which is read as one tag.
  function tagsOf(link) { return link.tags || (link.label ? [link.label] : []); }
  // Text for the small box on the map: all tags, or "first +N" when they would not fit
  function tagText(link) {
    var tags = tagsOf(link), text = tags.join(' \u00b7 ');
    return tags.length > 1 && text.length > 26 ? tags[0] + ' +' + (tags.length - 1) : text;
  }

  // Only plain #rrggbb colours are accepted (stored data is editable by hand, so never trust it)
  function validColor(color) { return /^#[0-9a-f]{6}$/i.test(color) ? color.toLowerCase() : ''; }
  // A colour equal to the default is stored as "no colour"
  function colorValue(color, fallback) { return color.toLowerCase() === fallback ? '' : color; }

  // Colour picker = the browser's own picker + quick swatches + a reset button.
  // Returns the <input> (read its .val()) and the swatch row to put under it.
  function colorControl(value, fallback) {
    var $input = $('<input type="color">').val(validColor(value) || fallback);
    var $swatches = $('<div class="rmx-swatches">');
    SWATCHES.forEach(function (color) {
      $('<button type="button" class="rmx-swatch">').attr('title', color).css('background', color)
        .on('click', function () { $input.val(color); }).appendTo($swatches);
    });
    $('<button type="button" class="rmx-mini">Reset</button>').on('click', function () { $input.val(fallback); }).appendTo($swatches);
    return { $input: $input, $swatches: $swatches };
  }
  function byId(list, id) {
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function unit(dx, dy) {
    var len = Math.sqrt(dx * dx + dy * dy) || 1;
    return { x: dx / len, y: dy / len };
  }
  function el(name, attrs, parent) {
    var e = document.createElementNS(NS, name);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }

  /* ---------- Wiki storage ---------- */

  // Wraps an mw.Api promise so failures arrive as one object: { phase, code, result }
  function request(promise, phase) {
    return new Promise(function (resolve, reject) {
      promise.then(resolve, function (code, result) { reject({ phase: phase, code: code, result: result }); });
    });
  }

  function fetchPage(title) {
    return request(api.get({
      action: 'query', prop: 'revisions', titles: title, rvprop: 'content|timestamp',
      rvslots: 'main', curtimestamp: true, formatversion: 2, cb: Date.now()
    }), 'load').then(function (res) {
      var page = (res.query.pages || [])[0] || {};
      var rev = page.revisions && page.revisions[0];
      if (page.missing) return { text: '', base: null, start: res.curtimestamp };
      if (!rev || typeof rev.slots.main.content !== 'string') return Promise.reject({ phase: 'load', code: 'invalid-response' });
      return { text: rev.slots.main.content, base: rev.timestamp, start: res.curtimestamp };
    });
  }

  function savePage(title, fetched, text, mapName) {
    var params = {
      action: 'edit', title: title, text: text, minor: true, watchlist: 'nochange',
      summary: 'Update relationship map: ' + mapName.replace(/_/g, ' '),
      assert: 'user', assertuser: userName, starttimestamp: fetched.start
    };
    if (config.markAsBot) params.bot = true;
    if (fetched.base) params.basetimestamp = fetched.base; else params.createonly = true;
    return request(api.postWithToken('csrf', params), 'save');
  }

  function parseOwnerFile(text) {
    if (!text || !text.trim()) return { root: { maps: {} }, maps: {} };
    var root = JSON.parse(text);
    if (!root || typeof root !== 'object' || Array.isArray(root)) throw new Error('not an object');
    if (!root.maps || typeof root.maps !== 'object') root.maps = {};
    return { root: root, maps: root.maps };
  }

  // Old format: one "MapName|{json}" line per map
  function parseLedger(text) {
    var maps = Object.create(null);
    text.split(/\r?\n/).forEach(function (line) {
      var bar = line.indexOf('|'), id = line.slice(0, bar).trim().replace(/ /g, '_');
      if (bar < 1 || !id) return;
      try {
        var map = JSON.parse(line.slice(bar + 1));
        if (Array.isArray(map.nodes) && Array.isArray(map.links)) maps[id] = map;
      } catch (e) { }
    });
    return maps;
  }

  /* ---------- Styles (written once, every selector is prefixed with .rmx) ---------- */

  function addStyles() {
    var rules = {  // '&' = the map container itself
      '&': 'position:relative;background:#14141c;border:1px solid #2f2f48;border-radius:10px;overflow:hidden;color:#f0f0ff;user-select:none',
      '&.rmx-editing': 'border-color:#8a7a2a',
      'button': 'background:#262640;color:#f0f0ff !important;border:1px solid #55557f;border-radius:8px;padding:0 12px;height:36px;font-size:13px;cursor:pointer',
      'button:hover': 'background:#38385c',
      'button:disabled': 'opacity:.45;cursor:default',
      'button.rmx-primary': 'background:#8a7a2a;border-color:' + GOLD,
      '.rmx-ic': 'width:38px;padding:0;font-size:17px',
      '.rmx-stage': 'position:relative;overflow:hidden',
      'svg': 'width:100%;aspect-ratio:1000/640;display:block;touch-action:none;background:#0d0d14;cursor:grab',
      '.rmx-name': 'fill:#f0f0ff;font-size:13px;font-weight:bold;text-anchor:middle',
      '.rmx-zoom': 'position:absolute;top:10px;left:10px;display:flex;flex-direction:column;gap:4px;z-index:3',
      '.rmx-zoom button': 'width:34px;height:34px;padding:0;font-size:18px',
      '.rmx-dock, .rmx-tools, .rmx-status': 'background:rgba(20,20,32,.88);border:1px solid #3a3a58',
      '.rmx-dock': 'position:absolute;left:50%;bottom:12px;transform:translateX(-50%);display:flex;gap:6px;padding:6px;border-radius:12px;z-index:3',
      '.rmx-tools': 'position:absolute;left:50%;bottom:66px;transform:translateX(-50%);display:none;flex-wrap:wrap;justify-content:center;gap:6px;padding:6px;border-radius:12px;max-width:calc(100% - 24px);z-index:3',
      '.rmx-status': 'position:absolute;top:10px;left:50%;transform:translateX(-50%);display:none;font-size:12px;padding:3px 12px;border-radius:20px;z-index:3;white-space:nowrap',
      '.rmx-empty': 'position:absolute;inset:0;display:none;align-items:center;justify-content:center;text-align:center;padding:20px;box-sizing:border-box;color:#9a9ac0;font-size:14px;pointer-events:none',
      '.rmx-modal': 'position:absolute;inset:0;background:rgba(5,5,10,.7);display:flex;align-items:center;justify-content:center;z-index:6',
      '.rmx-form, .rmx-panel': 'background:#1e1e30;border:1px solid #6666a0;border-radius:10px;padding:14px;box-sizing:border-box',
      '.rmx-form': 'min-width:260px;max-width:90%',
      '.rmx-panel': 'position:absolute;top:10px;right:10px;width:340px;max-width:calc(100% - 20px);max-height:calc(100% - 90px);overflow:auto;z-index:4',
      '.rmx-form, .rmx-form *, .rmx-panel, .rmx-panel *': 'color:#f0f0ff !important;opacity:1 !important',
      '.rmx-title, .rmx-ptitle': 'font-weight:bold;font-size:15px',
      '.rmx-form .rmx-title': 'margin-bottom:10px',
      '.rmx-phead': 'display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px',
      '.rmx-phead button': 'height:30px;width:30px;padding:0',
      '.rmx-form label, .rmx-panel label': 'display:block;font-size:12px;margin-bottom:10px',
      '.rmx-form input, .rmx-panel input, .rmx-panel textarea': 'display:block;width:100%;box-sizing:border-box;margin-top:4px;padding:6px;background:#0d0d14;color:#f0f0ff !important;border:1px solid #6666a0;border-radius:6px;font-size:13px',
      '.rmx-tags': 'display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px',
      '.rmx-tags:empty': 'display:none',
      '.rmx-plabel': 'display:inline-flex;align-items:center;background:#2b2b44;border:1px solid #6666a0;border-radius:6px;padding:3px 10px;font-weight:bold',
      '.rmx-x': 'width:18px;height:18px;padding:0;margin-left:6px;font-size:10px;border-radius:50%',
      '.rmx-hint': 'font-size:12px;margin-bottom:6px',
      '.rmx-form input[type=color], .rmx-panel input[type=color]': 'height:34px;padding:2px;cursor:pointer',
      '.rmx-swatches': 'display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-bottom:10px',
      '.rmx-swatch': 'width:22px;height:22px;padding:0;border-radius:50%;border:2px solid #6666a0',
      '.rmx-mini': 'height:22px;padding:0 8px;font-size:11px',
      '.rmx-pdesc': 'white-space:pre-wrap;line-height:1.5;font-size:14px',
      '.rmx-row': 'display:flex;gap:6px;justify-content:flex-end',
      '&:fullscreen': 'width:100%;height:100%;border-radius:0',
      '&.rmx-pseudo': 'position:fixed;inset:0;width:100%;height:100%;z-index:99999;border-radius:0',
      '&:fullscreen .rmx-stage, &:fullscreen svg, &.rmx-pseudo .rmx-stage, &.rmx-pseudo svg': 'height:100%;aspect-ratio:auto'
    };
    var css = Object.keys(rules).map(function (selector) {
      var prefixed = selector.split(',').map(function (s) {
        s = s.trim();
        return s.charAt(0) === '&' ? '.rmx' + s.slice(1) : '.rmx ' + s;
      });
      return prefixed.join(',') + '{' + rules[selector] + '}';
    });
    css.push('@media (pointer:coarse){.rmx .rmx-zoom{display:none}.rmx .rmx-ic{width:44px}.rmx button{height:40px}}');
    mw.util.addCSS(css.join('\n'));
  }

  /* ---------- One map ---------- */

  function initMap($root) {
    if ($root.data('relmap-initialized')) return;
    $root.data('relmap-initialized', true);

    var MAP = String($root.data('map') || 'Main').replace(/\|/g, '-').trim().replace(/ /g, '_') || 'Main';
    var ARROW = 'rmx-arrow-' + MAP;

    // data + status
    var data = { nodes: [], links: [] };
    var OWNER = null, canEdit = false, editing = false, loaded = false;
    var dirty = false, imported = false, saving = false, loadedRev = 0, snapshot = '';
    // interaction
    var selected = null, drag = null, hoverId = null, focusLinkId = null, $panel = null;
    var pointers = {}, pinch = null, tempLine = null, rectCache = null;
    // drawing
    var vb = { x: 0, y: 0, w: W, h: H };
    var nodes = {}, links = {};          // SVG element refs by id, used for in-place updates
    var frame = { nodes: {}, links: {} };

    var nodeById = function (id) { return byId(data.nodes, id); };
    var linkById = function (id) { return byId(data.links, id); };
    var nodeColor = function (n) { return validColor(n.color) || NODE_COLOR; };
    // An arrow has no colour of its own: it uses the colour of the person it starts from
    var customLinkColor = function (l) { var from = nodeById(l.from); return from ? validColor(from.color) : ''; };
    var linkColor = function (l) { return customLinkColor(l) || LINK_COLOR; };
    var markerId = function (color) { return ARROW + '-' + color.slice(1); };
    var isSel = function (type, id) { return !!selected && selected.type === type && selected.id === id; };

    /* ----- Layout: svg + controls ----- */

    $root.addClass('rmx').empty();
    var svg = el('svg', { viewBox: '0 0 ' + W + ' ' + H });
    var $stage = $('<div class="rmx-stage">').append(svg).appendTo($root);
    var box = function (cls) { return $('<div class="' + cls + '">').appendTo($stage); };
    var $zoom = box('rmx-zoom'), $status = box('rmx-status'), $empty = box('rmx-empty');
    var $tools = box('rmx-tools'), $dock = box('rmx-dock');

    function button(label, title, fn, cls) {
      return $('<button type="button">').text(label).attr('title', title).addClass(cls || '').on('click', fn);
    }
    button('+', 'Zoom in', function () { zoomBy(0.8); }).appendTo($zoom);
    button('\u2212', 'Zoom out', function () { zoomBy(1.25); }).appendTo($zoom);
    button('+ Person', 'Add a person', addPerson).appendTo($tools);
    var $btnEdit = button('Edit', 'Edit the selected person or arrow', editSelected).appendTo($tools);
    var $btnDel = button('Delete', 'Delete the selected person or arrow', deleteSelected).appendTo($tools);
    var $btnSave = button('Save', 'Save the map', save).appendTo($tools);
    button('\u2302', 'Show everyone', function () { fitContent(); requestView(); }, 'rmx-ic').appendTo($dock);
    button('\u26F6', 'Fullscreen', toggleFullscreen, 'rmx-ic').appendTo($dock);
    var $btnMode = button('\u270E', 'Edit map', toggleEditing, 'rmx-ic').appendTo($dock).hide();

    function setStatus(text) { $status.text(text || '').toggle(!!text); }

    function markDirty() {
      if (dirty) return;
      dirty = true;
      setStatus('Unsaved changes');
      updateUI();
    }

    function updateUI() {
      $root.toggleClass('rmx-editing', editing);
      $tools.css('display', editing ? 'flex' : 'none');
      $btnEdit.add($btnDel).toggle(!!selected);
      $btnSave.prop('disabled', (!dirty && !imported) || saving)
        .toggleClass('rmx-primary', (dirty || imported) && !saving);
      $btnMode.toggle(canEdit).text(editing ? '\u2713' : '\u270E').attr('title', editing ? 'Done' : 'Edit map');
      var msg = !loaded || data.nodes.length ? ''
        : editing ? 'Press "+ Person" to add the first person'
        : canEdit ? 'This map is empty. Press \u270E to start.' : 'This map is empty.';
      $empty.text(msg).css('display', msg ? 'flex' : 'none');
    }

    /* ----- Geometry ----- */

    // Cached so pointer events don't force a layout every time
    function getRect() { return rectCache || (rectCache = svg.getBoundingClientRect()); }
    function toSvg(e) {
      var r = getRect();
      return { x: vb.x + (e.clientX - r.left) * vb.w / r.width, y: vb.y + (e.clientY - r.top) * vb.h / r.height };
    }

    // Everything needed to draw one arrow: curve control point, label position, endpoints
    function geom(l) {
      var a = nodeById(l.from), b = nodeById(l.to);
      if (!a || !b) return null;
      var mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, off;
      if (typeof l.bx === 'number') {
        off = { x: l.bx, y: l.by };
      } else {
        var both = data.links.some(function (o) { return o.from === l.to && o.to === l.from; });
        var u = unit(b.x - a.x, b.y - a.y);
        off = both ? { x: -u.y * 35, y: u.x * 35 } : { x: 0, y: 0 };   // bend so opposite arrows don't overlap
      }
      var c = { x: mid.x + 2 * off.x, y: mid.y + 2 * off.y };
      var ua = unit(c.x - a.x, c.y - a.y), ub = unit(c.x - b.x, c.y - b.y);
      return {
        mid: mid, c: c, box: { x: mid.x + off.x, y: mid.y + off.y },
        x1: a.x + ua.x * R, y1: a.y + ua.y * R,
        x2: b.x + ub.x * (R + 4), y2: b.y + ub.y * (R + 4)
      };
    }
    function pathD(g) { return 'M' + g.x1 + ',' + g.y1 + ' Q' + g.c.x + ',' + g.c.y + ' ' + g.x2 + ',' + g.y2; }

    function nodeAt(x, y, ignoreId) {
      for (var i = data.nodes.length - 1; i >= 0; i--) {
        var n = data.nodes[i];
        if (n.id !== ignoreId && Math.hypot(n.x - x, n.y - y) <= R + 8) return n;
      }
      return null;
    }

    /* ----- Frame scheduler ----- */

    function schedule() { if (!frame.id) frame.id = requestAnimationFrame(flush); }
    function render() { frame.build = true; schedule(); }
    function requestView() { frame.view = true; schedule(); }
    function touchLink(l) { frame.links[l.id] = true; schedule(); }
    function touchNode(n) {
      frame.nodes[n.id] = true;
      data.links.forEach(function (l) { if (l.from === n.id || l.to === n.id) frame.links[l.id] = true; });
      schedule();
    }

    function flush() {
      var f = frame;
      frame = { nodes: {}, links: {} };
      if (f.build) return build();
      if (f.view) applyView();
      Object.keys(f.nodes).forEach(function (id) {
        var n = nodeById(id);
        if (n && nodes[id]) nodes[id].g.setAttribute('transform', at(n.x, n.y));
      });
      Object.keys(f.links).forEach(function (id) {
        var l = linkById(id), g = l && geom(l), p = links[id];
        if (!g || !p) return;
        p.line.setAttribute('d', pathD(g));
        p.hit.setAttribute('d', pathD(g));
        if (p.gb) p.gb.setAttribute('transform', at(g.box.x, g.box.y));
      });
      if (f.temp && tempLine && drag) {
        tempLine.setAttribute('x2', drag.x);
        tempLine.setAttribute('y2', drag.y);
      }
    }

    function applyView() { svg.setAttribute('viewBox', vb.x + ' ' + vb.y + ' ' + vb.w + ' ' + vb.h); }

    /* ----- Highlighting (all in place, never a rebuild) ----- */

    function applyFocus() {
      var focusLink = !hoverId && focusLinkId ? linkById(focusLinkId) : null;
      var focus = hoverId || (!focusLink && selected && selected.type === 'node' ? selected.id : null);
      var related = {};
      if (focus) {
        related[focus] = true;
        data.links.forEach(function (l) {
          if (l.from === focus) related[l.to] = true;
          if (l.to === focus) related[l.from] = true;
        });
      }
      data.nodes.forEach(function (n) {
        var on = focusLink ? (n.id === focusLink.from || n.id === focusLink.to) : (!focus || related[n.id]);
        if (nodes[n.id]) nodes[n.id].g.style.opacity = on ? 1 : 0.18;
      });
      data.links.forEach(function (l) {
        var on = focusLink ? l.id === focusLink.id : (!focus || l.from === focus || l.to === focus);
        var p = links[l.id];
        if (p) [p.line, p.hit, p.gb].forEach(function (e) { if (e) e.style.opacity = on ? 1 : 0.1; });
      });
    }

    function paintSelection() {
      data.nodes.forEach(function (n) {
        if (nodes[n.id]) nodes[n.id].circle.setAttribute('stroke', isSel('node', n.id) ? GOLD : nodeColor(n));
      });
      data.links.forEach(function (l) {
        var p = links[l.id], on = editing && isSel('link', l.id);
        if (!p) return;
        p.line.setAttribute('stroke', on ? GOLD : linkColor(l));
        if (p.rect) {
          p.rect.setAttribute('stroke', on ? GOLD : (customLinkColor(l) || '#8a8ac0'));
          p.rect.setAttribute('stroke-width', on ? 2 : 1);
        }
      });
      applyFocus();
      updateUI();
    }

    /* ----- Full redraw ----- */

    function build() {
      applyView();
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      nodes = {}; links = {}; tempLine = null;

      var defs = el('defs', {}, svg);
      var arrowColors = {};   // one arrowhead per colour in use (a marker can't copy its line's colour everywhere)
      arrowColors[LINK_COLOR] = true;
      data.links.forEach(function (l) { arrowColors[linkColor(l)] = true; });
      Object.keys(arrowColors).forEach(function (color) {
        var marker = el('marker', { id: markerId(color), viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto' }, defs);
        el('path', { d: 'M0,0 L10,5 L0,10 z', fill: color }, marker);
      });

      var layers = { links: el('g', {}, svg), boxes: el('g', {}, svg), nodes: el('g', {}, svg) };
      data.links.forEach(function (l) { buildLink(l, layers); });
      data.nodes.forEach(function (n) { buildNode(n, layers.nodes); });

      if (drag && drag.kind === 'link') createTempLine();
      paintSelection();
    }

    function buildLink(l, layers) {
      var g = geom(l);
      if (!g) return;
      var line = el('path', { d: pathD(g), fill: 'none', 'stroke-width': 2, 'marker-end': 'url(#' + markerId(linkColor(l)) + ')', style: FADE }, layers.links);
      var hit = el('path', { d: pathD(g), fill: 'none', stroke: 'transparent', 'stroke-width': 16, style: FADE + 'cursor:pointer' }, layers.links);
      var parts = links[l.id] = { line: line, hit: hit };

      hit.addEventListener('pointerdown', function (e) {
        e.stopPropagation();
        if (editing) { selected = { type: 'link', id: l.id }; paintSelection(); return; }
        focusLinkId = l.id;
        applyFocus();
        openPanel(l);
      });

      var text = tagText(l) || (editing ? 'relation' : l.desc ? '\u2026' : '');
      if (!text) return;
      // The label box is drawn around (0,0) and positioned with a transform, so moving it is one attribute write
      var w = Math.max(44, text.length * 7.5 + 16);
      var gb = parts.gb = el('g', { transform: at(g.box.x, g.box.y), style: FADE + 'cursor:' + (editing ? 'move' : 'pointer') }, layers.boxes);
      parts.rect = el('rect', { x: -w / 2, y: -12, width: w, height: 24, rx: 5, fill: '#26263c' }, gb);
      el('text', { x: 0, y: 4, fill: tagsOf(l).length ? '#f0f0ff' : '#a0a0c8', 'font-size': 12, 'text-anchor': 'middle' }, gb).textContent = text;
      if (l.desc) el('circle', { cx: w / 2 - 3, cy: -12, r: 4.5, fill: GOLD, stroke: '#14141c', 'stroke-width': 1 }, gb);

      gb.addEventListener('pointerdown', function (e) {
        e.stopPropagation();
        var p = toSvg(e), now = geom(l);
        drag = { kind: 'label', id: l.id, gx: p.x - now.box.x, gy: p.y - now.box.y, sx: p.x, sy: p.y, moved: false };
        if (editing) { selected = { type: 'link', id: l.id }; paintSelection(); }
      });
    }

    function buildNode(n, layer) {
      var g = el('g', { transform: at(n.x, n.y), style: FADE + 'cursor:' + (editing ? 'move' : 'default') }, layer);
      var circle = el('circle', { r: R, fill: '#262640', 'stroke-width': 3 }, g);
      nodes[n.id] = { g: g, circle: circle };

      if (n.image) {
        var clipId = 'rmx-clip-' + MAP + '-' + n.id;
        el('circle', { r: R - 2 }, el('clipPath', { id: clipId }, g));
        el('image', {
          x: -R, y: -R, width: R * 2, height: R * 2, 'clip-path': 'url(#' + clipId + ')',
          preserveAspectRatio: 'xMidYMid slice', href: mw.util.getUrl('Special:FilePath/' + n.image)
        }, g);
      } else {
        el('text', { y: 7, 'class': 'rmx-name', style: 'font-size:20px' }, g).textContent = (n.name || '?').charAt(0).toUpperCase();
      }
      el('text', { y: R + 18, 'class': 'rmx-name' }, g).textContent = n.name;

      g.addEventListener('pointerenter', function () { if (!drag) { hoverId = n.id; applyFocus(); } });
      g.addEventListener('pointerleave', function () { if (hoverId === n.id) { hoverId = null; applyFocus(); } });
      g.addEventListener('pointerdown', function (e) {
        e.stopPropagation();
        selected = { type: 'node', id: n.id };
        focusLinkId = null;
        if (editing) { var p = toSvg(e); drag = { kind: 'node', id: n.id, ox: n.x - p.x, oy: n.y - p.y }; }
        paintSelection();
      });

      if (!editing) return;
      // Yellow handle on the right edge: drag from it to another person to make an arrow
      el('circle', { cx: R, r: 7, fill: GOLD, stroke: '#000', 'stroke-width': 1, style: 'pointer-events:none' }, g);
      el('circle', { cx: R, r: 17, fill: 'transparent', style: 'cursor:crosshair' }, g).addEventListener('pointerdown', function (e) {
        e.stopPropagation();
        var p = toSvg(e);
        drag = { kind: 'link', from: n.id, x: p.x, y: p.y };
        createTempLine();
      });
    }

    function createTempLine() {
      clearTempLine();
      var from = drag && nodeById(drag.from);
      if (!from) return;
      tempLine = el('line', {
        x1: from.x, y1: from.y, x2: drag.x, y2: drag.y, stroke: GOLD,
        'stroke-width': 2, 'stroke-dasharray': '6 4', style: 'pointer-events:none'
      }, svg);
    }
    function clearTempLine() {
      if (tempLine && tempLine.parentNode) tempLine.parentNode.removeChild(tempLine);
      tempLine = null;
    }

    /* ----- Camera: zoom, fit, fullscreen ----- */

    function zoomBy(factor, cx, cy) {
      var nw = Math.max(W / 6, Math.min(W * 8, vb.w * factor));
      factor = nw / vb.w;
      if (cx === undefined) { cx = vb.x + vb.w / 2; cy = vb.y + vb.h / 2; }
      vb.x = cx - (cx - vb.x) * factor;
      vb.y = cy - (cy - vb.y) * factor;
      vb.w *= factor; vb.h *= factor;
      requestView();
    }

    function fitContent() {
      rectCache = null;
      var r = getRect(), aspect = r.width ? r.height / r.width : H / W;
      if (!data.nodes.length) { vb = { x: 0, y: 0, w: W, h: W * aspect }; return; }
      var xs = data.nodes.map(function (n) { return n.x; });
      var ys = data.nodes.map(function (n) { return n.y; });
      var minX = Math.min.apply(null, xs), maxX = Math.max.apply(null, xs);
      var minY = Math.min.apply(null, ys), maxY = Math.max.apply(null, ys);
      var pad = 90, w = maxX - minX + 2 * pad, h = maxY - minY + 2 * pad;
      var nw = Math.max(w, h / aspect, 400), nh = nw * aspect;
      vb = { x: (minX + maxX) / 2 - nw / 2, y: (minY + maxY) / 2 - nh / 2, w: nw, h: nh };
    }

    function onResize() {
      rectCache = null;
      var r = getRect();
      if (r.width) vb.h = vb.w * r.height / r.width;
      requestView();
    }
    if (window.ResizeObserver) new ResizeObserver(onResize).observe(svg);
    else $(window).on('resize.relmap-' + MAP, onResize);
    $(window).on('scroll.relmap-' + MAP, function () { rectCache = null; });

    function setPseudo(on) {   // fallback "fullscreen" for browsers without the Fullscreen API
      $root.toggleClass('rmx-pseudo', on);
      document.body.style.overflow = on ? 'hidden' : '';
      setTimeout(onResize, 80);
    }
    function toggleFullscreen() {
      var root = $root[0], request = root.requestFullscreen || root.webkitRequestFullscreen;
      var exit = document.exitFullscreen || document.webkitExitFullscreen;
      if (document.fullscreenElement || document.webkitFullscreenElement) return exit.call(document);
      if ($root.hasClass('rmx-pseudo')) return setPseudo(false);
      if (!request) return setPseudo(true);
      var result = request.call(root);
      if (result && result.then) result.then(null, function () { setPseudo(true); });
    }

    /* ----- Pointer input (pan, drag, pinch) ----- */

    // Runs first for every press: remember the pointer and keep receiving its events on the svg
    svg.addEventListener('pointerdown', function (e) {
      rectCache = null;
      if (e.pointerType === 'mouse') pointers = {};
      pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
      try { svg.setPointerCapture(e.pointerId); } catch (err) { }
      if (Object.keys(pointers).length === 2) startPinch();
    }, true);

    // Press on empty background: clear selection and start panning
    svg.addEventListener('pointerdown', function (e) {
      var hadSelection = selected || focusLinkId;
      selected = focusLinkId = null;
      if (!editing) closePanel();
      drag = { kind: 'pan', cx: e.clientX, cy: e.clientY, vx: vb.x, vy: vb.y };
      if (hadSelection) paintSelection();
    });

    svg.addEventListener('pointerleave', function () { if (hoverId) { hoverId = null; applyFocus(); } });
    svg.addEventListener('wheel', function (e) {
      e.preventDefault();
      var p = toSvg(e);
      zoomBy(e.deltaY < 0 ? 0.85 : 1 / 0.85, p.x, p.y);
    }, { passive: false });

    svg.addEventListener('pointermove', function (e) {
      if (pointers[e.pointerId]) pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
      if (pinch) return doPinch();
      if (!drag) return;
      var p = toSvg(e), r = getRect(), n, l, g;
      switch (drag.kind) {
        case 'pan':
          vb.x = drag.vx - (e.clientX - drag.cx) * vb.w / r.width;
          vb.y = drag.vy - (e.clientY - drag.cy) * vb.h / r.height;
          requestView();
          break;
        case 'node':
          n = nodeById(drag.id);
          if (!n) return;
          n.x = p.x + drag.ox;
          n.y = p.y + drag.oy;
          markDirty();
          touchNode(n);
          break;
        case 'link':
          drag.x = p.x; drag.y = p.y;
          frame.temp = true;
          schedule();
          break;
        case 'label':
          if (!editing) return;
          if (Math.hypot(p.x - drag.sx, p.y - drag.sy) > 4 * vb.w / W) drag.moved = true;
          l = linkById(drag.id);
          g = drag.moved && l && geom(l);
          if (!g) return;
          l.bx = (p.x - drag.gx) - g.mid.x;
          l.by = (p.y - drag.gy) - g.mid.y;
          markDirty();
          touchLink(l);
          break;
      }
    });

    function endPointer(e) {
      delete pointers[e.pointerId];
      if (pinch) {
        if (Object.keys(pointers).length < 2) { pinch = null; drag = null; }
        return;
      }
      var d = drag;
      drag = null;
      if (!d) return;
      if (d.kind === 'link') finishLink(d, e);
      else if (d.kind === 'label' && !d.moved) { focusLinkId = d.id; applyFocus(); openPanel(linkById(d.id)); }
    }
    svg.addEventListener('pointerup', endPointer);
    svg.addEventListener('pointercancel', endPointer);

    function finishLink(d, e) {
      clearTempLine();
      var p = toSvg(e), target = nodeAt(p.x, p.y, d.from);
      var exists = target && data.links.some(function (l) { return l.from === d.from && l.to === target.id; });
      if (!target || exists) return;
      var link = { id: uid(), from: d.from, to: target.id, tags: [], desc: '' };
      data.links.push(link);
      selected = { type: 'link', id: link.id };
      markDirty();
      render();
      openPanel(link);
    }

    function pinchPoints() {
      var ids = Object.keys(pointers), a = pointers[ids[0]], b = pointers[ids[1]];
      return { dist: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)), mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 };
    }
    function startPinch() {
      var r = getRect(), p = pinchPoints();
      pinch = {
        dist: p.dist, w: vb.w, h: vb.h,
        wx: vb.x + (p.mx - r.left) * vb.w / r.width,
        wy: vb.y + (p.my - r.top) * vb.h / r.height
      };
      drag = null;
      clearTempLine();
    }
    function doPinch() {
      if (Object.keys(pointers).length < 2) return;
      var r = getRect(), p = pinchPoints();
      vb.w = Math.max(W / 6, Math.min(W * 8, pinch.w * pinch.dist / p.dist));
      vb.h = vb.w * pinch.h / pinch.w;
      vb.x = pinch.wx - (p.mx - r.left) * vb.w / r.width;
      vb.y = pinch.wy - (p.my - r.top) * vb.h / r.height;
      requestView();
    }

    $(document).on('keydown.relmap-' + MAP, function (e) {
      if ($(e.target).is('input,textarea')) return;
      if (e.key === 'Delete') deleteSelected();
      if (e.key === 'Escape' && $root.hasClass('rmx-pseudo')) setPseudo(false);
    });

    /* ----- Dialogs ----- */

    // One dialog for everything. Resolves to the field values (or [] when there are no fields), or null if cancelled.
    function modal(title, fields, okLabel, text) {
      return new Promise(function (resolve) {
        var $m = $('<div class="rmx-modal"><form class="rmx-form"></form></div>'), $f = $m.find('form');
        function close(value) { $m.remove(); resolve(value); }
        $f.append($('<div class="rmx-title">').text(title));
        if (text) $f.append($('<p>').text(text));
        var $inputs = fields.map(function (field) {
          var picker = field.color ? colorControl(field.value, field.color) : null;   // field.color = the default colour
          var $i = picker ? picker.$input : $('<input type="text">').val(field.value || '');
          $f.append($('<label>').text(field.label).append($i));
          if (picker) $f.append(picker.$swatches);
          return $i;
        });
        $('<div class="rmx-row">').appendTo($f)
          .append($('<button type="button">Cancel</button>').on('click', function () { close(null); }))
          .append($('<button type="submit">').text(okLabel || 'OK'));
        $f.on('submit', function (e) {
          e.preventDefault();
          close($inputs.map(function ($i) { return $i.val(); }));
        });
        $m.on('keydown', function (e) { if (e.key === 'Escape') { e.stopPropagation(); close(null); } });
        $stage.append($m);
        ($inputs[0] || $f.find('[type=submit]')).focus();
      });
    }

    function closePanel(keepFocus) {
      if ($panel) { $panel.remove(); $panel = null; }
      if (keepFocus !== true && focusLinkId) { focusLinkId = null; applyFocus(); }
    }

    // Side panel for an arrow: read-only normally, editable in edit mode
    function openPanel(l) {
      if (!l) return;
      closePanel(true);
      var a = nodeById(l.from), b = nodeById(l.to);
      $panel = $('<div class="rmx-panel">');
      var $head = $('<div class="rmx-phead">').appendTo($panel);
      $('<div class="rmx-ptitle">').text((a ? a.name : '?') + ' \u2192 ' + (b ? b.name : '?')).appendTo($head);
      $('<button type="button" title="Close">\u2715</button>').on('click', function () { closePanel(); }).appendTo($head);

      if (editing) {
        var tags = tagsOf(l).slice();     // edited copy; only written back when you press Done
        var $chips = $('<div class="rmx-tags">');
        var $tagInput = $('<input type="text" placeholder="Type a tag, press Enter">');
        var $desc = $('<textarea rows="7">').val(l.desc || '');

        var drawChips = function () {
          $chips.empty();
          tags.forEach(function (tag, i) {
            $('<span class="rmx-plabel">').text(tag).append(
              $('<button type="button" class="rmx-x" title="Remove tag">\u2715</button>').on('click', function () {
                tags.splice(i, 1);
                drawChips();
              })
            ).appendTo($chips);
          });
        };
        var addTag = function () {
          var tag = $.trim($tagInput.val());
          if (tag && tags.indexOf(tag) === -1) tags.push(tag);
          $tagInput.val('');
          drawChips();
        };
        $tagInput.on('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); addTag(); }
          else if (e.key === 'Backspace' && !$tagInput.val() && tags.length) { tags.pop(); drawChips(); }
        });
        drawChips();

        $panel.append($('<div class="rmx-hint">').text('Tags (press Enter to add)'), $chips, $('<label>').append($tagInput));
        $panel.append($('<label>').text('More information (long text)').append($desc));
        $('<div class="rmx-row">').appendTo($panel)
          .append($('<button type="button">Delete arrow</button>').on('click', function () {
            data.links = data.links.filter(function (x) { return x.id !== l.id; });
            selected = null;
            markDirty(); closePanel(); render();
          }))
          .append($('<button type="button">Done</button>').on('click', function () {
            addTag();
            l.tags = tags;
            delete l.label;
            l.desc = $desc.val();
            markDirty(); closePanel(); render();
          }));
        setTimeout(function () { $tagInput.focus(); }, 0);
      } else {
        var $tags = $('<div class="rmx-tags">').appendTo($panel);
        tagsOf(l).forEach(function (tag) { $('<span class="rmx-plabel">').text(tag).appendTo($tags); });
        $('<div class="rmx-pdesc">').text(l.desc || 'No more information yet.').appendTo($panel);
      }
      $panel.on('keydown', function (e) { if (e.key === 'Escape') closePanel(); });
      $stage.append($panel);
    }

    /* ----- Editing actions ----- */

    function toggleEditing() {
      if (!canEdit) return;
      if (!editing) {
        editing = true;
        selected = null;
        closePanel();
        setStatus(imported ? 'Imported from the old ledger. Press Save to keep it.' : '');
        return render();
      }
      if (!dirty) return leaveEditing();
      modal('Unsaved changes', [], 'Discard', 'You have changes that are not saved. Leave without saving them?').then(function (ok) {
        if (!ok) return;
        var old = JSON.parse(snapshot || '{"nodes":[],"links":[]}');
        data.nodes = old.nodes || [];
        data.links = old.links || [];
        dirty = false;
        leaveEditing();
      });
    }
    function leaveEditing() {
      editing = false;
      selected = null;
      closePanel();
      setStatus('');
      render();
    }

    function addPerson() {
      modal('New person', [
        { label: 'Name' },
        { label: 'Image file name on this wiki (optional, e.g. Viktor.png)' },
        { label: 'Ring color', color: NODE_COLOR }
      ]).then(function (v) {
        if (!v || !v[0].trim()) return;
        data.nodes.push({
          id: uid(), name: v[0].trim(), image: v[1].trim(), color: colorValue(v[2], NODE_COLOR),
          x: vb.x + vb.w / 2 + (Math.random() - 0.5) * vb.w * 0.3,
          y: vb.y + vb.h / 2 + (Math.random() - 0.5) * vb.h * 0.3
        });
        markDirty();
        render();
      });
    }

    function editSelected() {
      if (!selected) return;
      if (selected.type === 'link') return openPanel(linkById(selected.id));
      var n = nodeById(selected.id);
      modal('Edit person', [
        { label: 'Name', value: n.name },
        { label: 'Image file name (empty = none)', value: n.image || '' },
        { label: 'Ring color', value: n.color, color: NODE_COLOR }
      ]).then(function (v) {
        if (!v) return;
        if (v[0].trim()) n.name = v[0].trim();
        n.image = v[1].trim();
        n.color = colorValue(v[2], NODE_COLOR);
        markDirty();
        render();
      });
    }

    function deleteSelected() {
      if (!selected || !editing) return;
      var id = selected.id;
      if (selected.type === 'link') {
        data.links = data.links.filter(function (l) { return l.id !== id; });
      } else {
        data.nodes = data.nodes.filter(function (n) { return n.id !== id; });
        data.links = data.links.filter(function (l) { return l.from !== id && l.to !== id; });
      }
      selected = hoverId = null;
      closePanel();
      markDirty();
      render();
    }

    /* ----- Saving & loading ----- */

    function compact() {
      return {
        nodes: data.nodes.map(function (n) {
          var o = { id: n.id, name: n.name, x: Math.round(n.x), y: Math.round(n.y) };
          if (n.image) o.image = n.image;
          if (validColor(n.color)) o.color = validColor(n.color);
          return o;
        }),
        links: data.links.map(function (l) {
          var o = { id: l.id, from: l.from, to: l.to };
          if (tagsOf(l).length) o.tags = tagsOf(l);
          if (l.desc) o.desc = l.desc;
          if (typeof l.bx === 'number') { o.bx = Math.round(l.bx); o.by = Math.round(l.by); }
          return o;
        })
      };
    }

    function save() {
      if (!canEdit || saving || (!dirty && !imported) || !OWNER) return;
      saving = true;
      setStatus('Saving...');
      updateUI();
      var title = 'User:' + OWNER + '/' + config.userPage, overwriteOk = false;

      // Re-reads the page each try so we merge into the newest version; retries on edit conflicts
      function attempt(tries) {
        return fetchPage(title).then(function (fetched) {
          var parsed = parseOwnerFile(fetched.text);
          var remoteRev = (parsed.maps[MAP] && parsed.maps[MAP].rev) || 0;
          function write() {
            var out = compact();
            out.rev = remoteRev + 1;
            parsed.maps[MAP] = out;
            return savePage(title, fetched, JSON.stringify(parsed.root, null, 2), MAP).then(function () { return out; });
          }
          if (imported || remoteRev === loadedRev || overwriteOk) return write();
          return modal('Someone else saved this map',
            [], 'Overwrite', 'This map was changed after you opened it. Saving now will replace those changes.'
          ).then(function (ok) {
            if (!ok) return Promise.reject({ phase: 'cancel' });
            overwriteOk = true;
            return write();
          });
        }).then(null, function (error) {
          if (RETRYABLE.indexOf(error.code) === -1 || tries >= config.maxRetries) return Promise.reject(error);
          return wait(150 + Math.random() * 350).then(function () { return attempt(tries + 1); });
        });
      }

      attempt(0).then(function (out) {
        loadedRev = out.rev;
        snapshot = JSON.stringify({ nodes: out.nodes, links: out.links });
        dirty = imported = false;
        setStatus('Saved ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
        try {
          mw.hook('RelationshipMap.saved').fire({
            map: MAP, owner: OWNER, user: userName, page: title, rev: out.rev, nodes: out.nodes, links: out.links
          });
        } catch (err) {
          console.error('[RelationshipMap] A RelationshipMap.saved handler failed:', err);
        }
      }).then(null, function (error) {
        var apiInfo = error.result && error.result.error && error.result.error.info;
        if (error.phase === 'cancel') setStatus('Save cancelled');
        else if (RETRYABLE.indexOf(error.code) !== -1) setStatus('Someone saved at the same moment. Press Save again.');
        else setStatus('Save failed: ' + (apiInfo || error.code || error.message || 'unknown error'));
        console.warn('[RelationshipMap] Could not save:', error);
      }).then(function () { saving = false; updateUI(); });
    }

    function useStored(stored, fromLegacy) {
      data.nodes = stored.nodes || [];
      data.links = stored.links || [];
      loadedRev = fromLegacy ? 0 : (stored.rev || 0);
      imported = fromLegacy;
      snapshot = JSON.stringify(compact());
      loaded = true;
      fitContent();
      render();
    }

    function load() {
      if (!OWNER) return useStored({}, false);
      fetchPage('User:' + OWNER + '/' + config.userPage).then(function (fetched) {
        var stored = parseOwnerFile(fetched.text).maps[MAP];
        if (stored) return useStored(stored, false);
        if (!config.legacyLedger || !sameUser(OWNER, config.legacyOwner)) return useStored({}, false);
        return fetchPage(config.legacyLedger).then(function (old) {
          var legacy = parseLedger(old.text)[MAP];
          useStored(legacy || {}, !!legacy);
        });
      }).then(null, function (error) {
        console.warn('[RelationshipMap] Could not load the map:', error);
        setStatus('Could not load the map');
        render();
      });
    }

    /* ----- Start: find the map's owner, then load ----- */

    function resolveOwner() {
      var attr = $root.data('owner');
      if (attr) return Promise.resolve(normUser(attr));
      if (mw.config.get('wgNamespaceNumber') === 2) {   // on a User: page, the page owner owns the map
        return Promise.resolve(normUser(String(mw.config.get('wgTitle')).split('/')[0]));
      }
      return request(api.get({     // otherwise: whoever created this page
        action: 'query', prop: 'revisions', titles: mw.config.get('wgPageName'),
        rvprop: 'user', rvdir: 'newer', rvlimit: 1, formatversion: 2
      }), 'owner').then(function (res) {
        var rev = res.query.pages[0].revisions;
        return rev && rev[0].user ? normUser(rev[0].user) : null;
      });
    }

    resolveOwner().then(function (owner) {
      OWNER = owner;
      canEdit = sameUser(OWNER, userName);
      window.addEventListener('beforeunload', function (e) { if (dirty) { e.preventDefault(); e.returnValue = ''; } });
      render();
      load();
    }).then(null, function (error) {
      console.warn('[RelationshipMap] Could not resolve owner:', error);
      setStatus('Could not determine map owner');
      render();
    });
  }

  $(function () {
    var $maps = $('#relmap, .relmap');
    if (!$maps.length) return;
    addStyles();
    $maps.each(function () { initMap($(this)); });
  });
});