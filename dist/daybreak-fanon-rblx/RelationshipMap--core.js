/*
 * RelationshipMap / core.js
 * RelMap.start(): finds every .relmap on the page and builds it
 * (rendering, input, camera, edit actions, save/load).
 * Needs: utils.js, storage.js, ui.js, panel.js, textedit.js
 */
(function () {
  var RM = window.RelMap = window.RelMap || {};
  var C = RM.C, U = RM.utils;

  var W = C.W, H = C.H, R = C.R, GOLD = C.GOLD, FADE = C.FADE, DOCK_PX = C.DOCK_PX;
  var TEXT_COLOR = C.TEXT_COLOR, NODE_COLOR = C.NODE_COLOR, LINK_COLOR = C.LINK_COLOR, RETRYABLE = C.RETRYABLE;
  var normUser = U.normUser, sameUser = U.sameUser, uid = U.uid, wait = U.wait, at = U.at;
  var tagsOf = U.tagsOf, tagText = U.tagText, validColor = U.validColor, colorValue = U.colorValue;
  var byId = U.byId, unit = U.unit, isRect = U.isRect, isText = U.isText, rectLike = U.rectLike;
  var fontSize = U.fontSize, halfSize = U.halfSize, wrapLines = U.wrapLines, edgeDistance = U.edgeDistance, el = U.el;

  RM.start = function () {
    var $maps = $('#relmap, .relmap');
    if (!$maps.length) return;
    var api = new mw.Api();
    var userName = mw.config.get('wgUserName');
    var config = $.extend({
      userPage: 'RelationshipMaps.json', maxRetries: 3, markAsBot: false
    }, window.RelationshipMapConfig);
    var env = { api: api, userName: userName, config: config, store: RM.storage(api, userName, config) };
    $maps.each(function () { initMap(env, $(this)); });
  };

  /* ---------- One map ---------- */

  function initMap(env, $root) {
    if ($root.data('relmap-initialized')) return;
    $root.data('relmap-initialized', true);

    var api = env.api, userName = env.userName, config = env.config, store = env.store;

    var MAP = String($root.data('map') || 'Main').replace(/\|/g, '-').trim().replace(/ /g, '_') || 'Main';
    var ARROW = 'rmx-arrow-' + MAP;

    var data = { nodes: [], links: [] };
    var OWNER = null, canEdit = false, editing = false, loaded = false;
    var dirty = false, saving = false, loadedRev = 0, snapshot = '';

    var selected = null, drag = null, hoverId = null, focusLinkId = null, focusSide = 'from';
    var textTool = false;
    var unlocked = false;               // controls are hidden until the user double-clicks empty space
    var lastTap = { t: 0, x: 0, y: 0 };
    var savedView = null;               // camera before a relationship was opened: { cx, cy, w }
    var camAnim = null;                 // running camera animation
    var lastDelete = null, undoTimer = null;
    var pointers = {}, pinch = null, tempLine = null, rectCache = null;

    var vb = { x: 0, y: 0, w: W, h: H };
    var nodes = {}, links = {};
    var frame = { nodes: {}, links: {}, sizes: {} };

    var nodeById = function (id) { return byId(data.nodes, id); };
    var linkById = function (id) { return byId(data.links, id); };
    var nodeColor = function (n) { return validColor(n.color) || NODE_COLOR; };
    var customLinkColor = function (l) { var from = nodeById(l.from); return from ? validColor(from.color) : ''; };
    var linkColor = function (l) { return customLinkColor(l) || LINK_COLOR; };
    // The arrow takes the color of the character it is seen from (the front person)
    var sideColor = function (l, side) {
      if (side !== 'to') return linkColor(l);
      var to = nodeById(l.to);
      return (to && validColor(to.color)) || LINK_COLOR;
    };
    var svgDefs = null;
    var markerId = function (color) { return ARROW + '-' + color.slice(1); };
    var isSel = function (type, id) { return !!selected && selected.type === type && selected.id === id; };

    /* ----- Layout ----- */

    $root.addClass('rmx').empty();
    var svg = el('svg', { 'class': 'rmx-canvas', viewBox: '0 0 ' + W + ' ' + H });
    var $stage = $('<div class="rmx-stage">').append(svg).appendTo($root);
    var box = function (cls) { return $('<div class="' + cls + '">').appendTo($stage); };

    var $toast = box('rmx-toast');
    var $empty = box('rmx-empty');
    var $hint = box('rmx-hint');
    // The unlock hint fades after 5 seconds of the pointer being on the map (touch: 5 seconds after it appears)
    var hintTimer = null, hintGone = false;
    function hintStart() {
      if (hintGone || hintTimer) return;
      hintTimer = setTimeout(function () { hintTimer = null; hintGone = true; $hint.addClass('rmx-gone'); }, 5000);
    }
    function hintStop() { if (hintTimer) { clearTimeout(hintTimer); hintTimer = null; } }
    $stage.on('pointerenter', function (e) { if (e.originalEvent.pointerType !== 'touch') hintStart(); }).on('pointerleave', hintStop);
    var $ctx = box('rmx-ctx');
    var $bar = box('rmx-bar');

    /* ----- Helper modules (dialogs, panel, text tool) ----- */

    var ui = RM.ui({ $stage: $stage, uploadImage: store.uploadImage });

    var panel = RM.panel({
      $stage: $stage,
      isEditing: function () { return editing; },
      getNode: nodeById,
      markDirty: markDirty,
      render: render,
      onSide: function (l, side) { focusSide = side; applyFocus(); },
      onClose: function () { if (focusLinkId) { focusLinkId = null; focusSide = 'from'; applyFocus(); } restoreView(); }
    });

    var text = RM.textEditor({
      $stage: $stage,
      data: data,
      getRect: getRect,
      getVb: function () { return vb; },
      getParts: function (id) { return nodes[id]; },
      markDirty: markDirty,
      build: build
    });

    function openPanel(l) { focusSide = 'from'; panel.open(l, 'from'); }
    function closePanel(keepFocus) { panel.close(keepFocus); }
    function startTextEdit(n, point) { text.start(n, point); }
    function finishTextEdit() { text.finish(); }

    // Icon-only buttons. The tooltip (title) and aria-label say what each one does.
    // key: shortcut shown in the tooltip, e.g. 'E'
    function button(icon, title, fn, cls, key) {
      return $('<button type="button">').html(U.icon(icon))
        .attr({ title: title, 'aria-label': title, 'data-tip': title + (key ? '   ' + key : '') })
        .addClass(cls || '').on('click', fn);
    }

    // Small menu next to the selected item
    button('edit', 'Edit name and image', editSelected).appendTo($ctx);
    var $ctxColor = $('<button type="button" title="Color" aria-label="Color"><span class="rmx-cdot"></span></button>').on('click', toggleColorMenu).appendTo($ctx);
    var $ctxShape = $('<button type="button">').on('click', cycleShape).appendTo($ctx);
    button('trash', 'Delete', deleteSelected, 'rmx-danger').appendTo($ctx);
    var $colorMenu = $('<div class="rmx-colors">').appendTo($ctx);

    // The only permanent control: a small, faint toolbar in the corner.
    //   Viewing: fit, full screen, edit        Editing: add, text | save, close
    function toggleText() {
      if (!editing) return;
      textTool = !textTool;
      finishTextEdit();
      updateUI();
    }

    var $btnFit = button('fit', 'Show everything', fitView, '', 'F');
    var $btnFull = button('full', 'Full screen', toggleFullscreen);
    var $btnLock = button('lock', 'Hide controls', function () { unlocked = false; updateUI(); }, '', 'double-click');
    var $btnEditMode = button('edit', 'Edit this map', toggleEditing, '', 'E');

    var $btnAdd = button('add', 'Add person, box or image', addPerson, '', 'N');
    var $btnText = button('text', 'Text', toggleText, '', 'T');
    var $sepEdit = $('<div class="rmx-sep">');
    var $btnSave = button('save', 'Save', save, '', 'Ctrl S');
    var $btnDone = button('close', 'Done editing', toggleEditing);
    // The instant tooltip replaces the slow browser one
    $btnFit.add($btnFull).add($btnEditMode).add($btnAdd).add($btnText).add($btnSave).add($btnDone).add($btnLock).removeAttr('title');

    // The rail holds only the buttons of the current mode, so it is exactly as big as it needs to be
    var barMode = '';
    function syncBar() {
      var mode = editing ? 'edit' : canEdit ? 'own' : 'view';
      if (mode === barMode) return;
      barMode = mode;
      $bar.children().detach();
      if (editing) $bar.append($btnAdd, $btnText, $sepEdit, $btnSave, $btnDone);
      else $bar.append($btnFit, $btnFull, canEdit ? $btnEditMode : null, $btnLock);
    }

    // One quiet message (bottom left). Only visible when there is something to say.
    var $toastText = $('<span>').appendTo($toast);
    var $btnUndo = $('<button type="button" class="rmx-link" title="Bring back what you deleted">Undo</button>').on('click', undoDelete).appendTo($toast);

    var statusMsg = '', statusTimer = null;
    var TEMP_STATUS = /^(Saved|Save cancelled|Add a name|Drag the dot)/;
    var hintShown = false;

    function setStatus(msg) {
      clearTimeout(statusTimer);
      statusMsg = msg || '';
      if (TEMP_STATUS.test(statusMsg)) {
        statusTimer = setTimeout(function () { statusMsg = ''; updateUI(); }, 2500);
      }
      updateUI();
    }

    function markDirty() {
      if (dirty) return;
      dirty = true;
      if (TEMP_STATUS.test(statusMsg)) statusMsg = '';
      updateUI();
    }

    var ctxKey = '';

    function positionContextPill() {
      if (!editing || !selected || drag) { $ctx.hide(); return; }
      var r = getRect();
      if (!r.width) { $ctx.hide(); return; }
      var k = r.width / vb.w;
      var sx, sy, n = null;
      if (selected.type === 'node') {
        n = nodeById(selected.id);
        if (!n) { $ctx.hide(); return; }
        var s = halfSize(n);
        sx = (n.x - vb.x) * k;
        sy = (n.y - s.h - vb.y) * k;
      } else {
        var l = linkById(selected.id), g = l && geom(l);
        if (!g) { $ctx.hide(); return; }
        sx = (g.box.x - vb.x) * k;
        sy = (g.box.y - 14 - vb.y) * k;
      }

      // Color and shape only make sense for people, boxes and pictures (not free text, not arrows)
      var styleable = !!n && !isText(n);
      $ctxColor.add($ctxShape).toggle(styleable);
      if (styleable) {
        $ctxColor.find('.rmx-cdot').css('background', nodeColor(n));
        var next = n.image ? (n.shape === 'image' ? 'circle' : 'image') : (n.shape === 'box' ? 'circle' : 'box');
        var tip = { circle: 'Show as circle', box: 'Show as box', image: 'Show as picture card' }[next];
        $ctxShape.html(U.icon(next)).attr({ title: tip, 'aria-label': tip });
      }
      var key = selected.type + ':' + selected.id;
      if (key !== ctxKey) { ctxKey = key; $colorMenu.hide(); }

      var top = Math.max(62, sy);
      $ctx.css({ left: Math.max(90, Math.min(r.width - 90, sx)), top: top })
        .toggleClass('rmx-below', top < 140).css('display', 'flex');
    }

    function toggleColorMenu() {
      var n = selected && selected.type === 'node' && nodeById(selected.id);
      if (!n) return;
      if ($colorMenu.is(':visible')) return $colorMenu.hide();
      var ctl = ui.colorControl(nodeColor(n), NODE_COLOR);
      ctl.$input.on('input', function () {
        n.color = colorValue(ctl.$input.val(), NODE_COLOR);
        $ctxColor.find('.rmx-cdot').css('background', nodeColor(n));
        markDirty();
        render();
      });
      $colorMenu.empty().append(ctl.$el).css('display', 'block');
    }

    // circle <-> box for text-only items, circle <-> picture card for items with an image
    function cycleShape() {
      var n = selected && selected.type === 'node' && nodeById(selected.id);
      if (!n || isText(n)) return;
      if (n.image) n.shape = n.shape === 'image' ? '' : 'image';
      else n.shape = n.shape === 'box' ? '' : 'box';
      delete n.w; delete n.h; // let it pick a fitting size
      markDirty();
      render();
    }

    function updateUI() {
      if (!editing) textTool = false;
      $root.toggleClass('rmx-editing', editing);
      $bar.toggleClass('rmx-quiet', !editing);
      $btnText.toggleClass('rmx-on', textTool);
      svg.style.cursor = textTool ? 'text' : '';

      syncBar();
      var showBar = editing || unlocked;
      $bar.toggle(showBar);
      var touch = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
      if (showBar) { hintStop(); hintGone = false; $hint.removeClass('rmx-gone'); }
      else if (touch && loaded && !hintGone) hintStart();
      $hint.html(U.icon('lock') + '<span>' + (touch ? 'Double-tap' : 'Double-click') + ' to unlock controls</span>')
        .css('display', !showBar && loaded && !statusMsg ? 'flex' : 'none');

      // Save shows a dot when there is something to save; otherwise it is dimmed
      var unsaved = dirty && !saving;
      $btnSave.prop('disabled', !unsaved).toggleClass('rmx-dirty', unsaved).toggleClass('rmx-busy', saving);

      positionContextPill();

      var msg = !loaded || data.nodes.length ? ''
        : editing ? 'Press + to add your first person'
        : canEdit ? 'Empty map. Press the pencil to start.' : 'Empty map.';
      $empty.text(msg).css('display', msg ? 'flex' : 'none');

      var showUndo = editing && !!lastDelete;
      $toastText.text(statusMsg || (showUndo ? 'Deleted' : ''));
      $btnUndo.toggle(showUndo);
      $toast.css('display', statusMsg || showUndo ? 'flex' : 'none');
    }

    /* ----- Geometry ----- */

    function getRect() { return rectCache || (rectCache = svg.getBoundingClientRect()); }
    function toSvg(e) {
      var r = getRect();
      return { x: vb.x + (e.clientX - r.left) * vb.w / r.width, y: vb.y + (e.clientY - r.top) * vb.h / r.height };
    }

    function geom(l) {
      var a = nodeById(l.from), b = nodeById(l.to);
      if (!a || !b) return null;
      var mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, off;
      if (typeof l.bx === 'number') {
        off = { x: l.bx, y: l.by };
      } else {
        var both = data.links.some(function (o) { return o.from === l.to && o.to === l.from; });
        var u = unit(b.x - a.x, b.y - a.y);
        off = both ? { x: -u.y * 35, y: u.x * 35 } : { x: 0, y: 0 };
      }
      var c = { x: mid.x + 2 * off.x, y: mid.y + 2 * off.y };
      var ua = unit(c.x - a.x, c.y - a.y), ub = unit(c.x - b.x, c.y - b.y);
      var da = edgeDistance(a, ua), db = edgeDistance(b, ub) + 4;
      return {
        mid: mid, c: c, box: { x: mid.x + off.x, y: mid.y + off.y },
        x1: a.x + ua.x * da, y1: a.y + ua.y * da,
        x2: b.x + ub.x * db, y2: b.y + ub.y * db
      };
    }
    function pathD(g) { return 'M' + g.x1 + ',' + g.y1 + ' Q' + g.c.x + ',' + g.c.y + ' ' + g.x2 + ',' + g.y2; }

    function nodeAt(x, y, ignoreId) {
      for (var i = data.nodes.length - 1; i >= 0; i--) {
        var n = data.nodes[i], s = halfSize(n);
        if (n.id === ignoreId) continue;
        var inside = rectLike(n)
          ? Math.abs(n.x - x) <= s.w + 8 && Math.abs(n.y - y) <= s.h + 8
          : Math.hypot(n.x - x, n.y - y) <= R + 8;
        if (inside) return n;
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
      frame = { nodes: {}, links: {}, sizes: {} };
      if (f.build) return build();
      if (f.view) { applyView(); positionContextPill(); }
      Object.keys(f.nodes).forEach(function (id) {
        var n = nodeById(id);
        if (n && nodes[id]) nodes[id].g.setAttribute('transform', at(n.x, n.y));
      });
      Object.keys(f.sizes).forEach(function (id) { var n = nodeById(id); if (n) sizeBox(n); });
      Object.keys(f.links).forEach(function (id) {
        var l = linkById(id), g = l && geom(l), p = links[id];
        if (!g || !p) return;
        p.line.setAttribute('d', pathD(g));
        p.hit.setAttribute('d', pathD(g));
        updateSplit(l, p, g);
        if (p.gb) p.gb.setAttribute('transform', at(g.box.x, g.box.y));
      });
      if (f.temp && tempLine && drag) {
        tempLine.setAttribute('x2', drag.x);
        tempLine.setAttribute('y2', drag.y);
      }
    }

    function applyView() { svg.setAttribute('viewBox', vb.x + ' ' + vb.y + ' ' + vb.w + ' ' + vb.h); }

    /* ----- Highlighting ----- */

    /* Highlighting: while a relationship is open only it and its two people are shown, everything else is hidden.
       Otherwise hovering or selecting a person turns the people, lines and arrows not connected to them gray and faint. */
    var DIM_NODE = 0.1, DIM_LINE = 0.05, GRAY = 'grayscale(100%)';

    function applyFocus() {
      var focusLink = focusLinkId ? linkById(focusLinkId) : null;
      var focus = focusLink ? null : (hoverId || (selected && selected.type === 'node' ? selected.id : null));
      var related = {};
      if (focus) {
        related[focus] = true;
        data.links.forEach(function (l) {
          if (l.from === focus) related[l.to] = true;
          if (l.to === focus) related[l.from] = true;
        });
      }

      data.nodes.forEach(function (n) {
        var np = nodes[n.id];
        if (!np) return;
        var on = focusLink ? (n.id === focusLink.from || n.id === focusLink.to) : (!focus || related[n.id]);
        var isFront = focusLink && n.id === (focusSide === 'to' ? focusLink.to : focusLink.from);
        np.g.style.display = on || !focusLink ? '' : 'none';
        np.g.style.opacity = on ? 1 : DIM_NODE;
        np.g.style.filter = !on && !focusLink ? GRAY : '';
        np.body.setAttribute('stroke-width', hoverId === n.id || isFront ? 4 : isText(n) ? 1.5 : 2.5);
      });

      data.links.forEach(function (l) {
        var p = links[l.id];
        if (!p) return;
        var open = !!focusLink && focusLink.id === l.id;
        var on = focusLink ? open : (!focus || l.from === focus || l.to === focus);
        p.line.setAttribute('stroke-width', open ? 2.4 : 2);

        // Arrowheads, colors and label text only change when this link's own state does
        var sd = open ? focusSide : null, selectedLink = editing && isSel('link', l.id);
        var key = [sd, isTwoWay(l), selectedLink].join('|');
        if (p.key !== key) {
          p.key = key;
          var split = isTwoWay(l) && !open;       // two-way: one color per person; open: the front person's color
          if (split) { var g = geom(l); if (g) updateSplit(l, p, g); }
          setArrows(l, p, sd);
          if (!selectedLink) {
            p.line.setAttribute('stroke', split ? 'url(#' + p.gid + ')' : sideColor(l, sd));
            if (p.rect) p.rect.setAttribute('stroke', split ? 'url(#' + p.gid + 'L)' : sd === 'to' ? sideColor(l, 'to') : (customLinkColor(l) || 'rgba(255,255,255,0.22)'));
          }
          setLabel(l, p, sd);
        }
        [p.line, p.hit, p.gb].forEach(function (e) {
          if (!e) return;
          e.style.display = on || !focusLink ? '' : 'none';
          e.style.opacity = on ? 1 : DIM_LINE;
          e.style.filter = !on && !focusLink ? GRAY : '';
        });
      });
    }

    /* Two-way relationship (both sides written): the line and the label border are split at the label.
       Each half has the color of the person it comes from and its arrowhead points at the other person. */
    function isTwoWay(l) { return U.sideHas(l.back); }

    function updateSplit(l, p, g) {
      if (!p.grad) return;
      var fromC = sideColor(l, 'from'), toC = sideColor(l, 'to');
      var dx = g.x2 - g.x1, dy = g.y2 - g.y1, len = Math.hypot(dx, dy) || 1;
      var t = Math.max(0.1, Math.min(0.9, ((g.box.x - g.x1) * dx + (g.box.y - g.y1) * dy) / (len * len)));
      var ux = dx / len, uy = dy / len;
      var set = function (grad, stops) {
        stops.forEach(function (s, i) { var n = grad.childNodes[i]; n.setAttribute('offset', s[0]); n.setAttribute('stop-color', s[1]); });
      };
      p.grad.setAttribute('x1', g.x1); p.grad.setAttribute('y1', g.y1); p.grad.setAttribute('x2', g.x2); p.grad.setAttribute('y2', g.y2);
      set(p.grad, [[0, toC], [t, toC], [t, fromC], [1, fromC]]);
      p.gradL.setAttribute('x1', 0.5 - 0.5 * ux); p.gradL.setAttribute('y1', 0.5 - 0.5 * uy);
      p.gradL.setAttribute('x2', 0.5 + 0.5 * ux); p.gradL.setAttribute('y2', 0.5 + 0.5 * uy);
      set(p.gradL, [[0, toC], [0.5, toC], [0.5, fromC], [1, fromC]]);
    }

    /* Arrowheads: normally the arrow points at l.to; a two-way line points both ways.
       While a relationship is open, only the arrow pointing AWAY from the front person is shown. */
    function setArrows(l, p, side) {
      var url = 'url(#' + markerId(sideColor(l, side)) + ')';
      var urlStart = 'url(#' + markerId(sideColor(l, 'to')) + ')';
      var end = side ? side === 'from' : true, start = side ? side === 'to' : isTwoWay(l);
      if (end) p.line.setAttribute('marker-end', url); else p.line.removeAttribute('marker-end');
      if (start) p.line.setAttribute('marker-start', side ? url : urlStart); else p.line.removeAttribute('marker-start');
    }

    /* The label on the map shows the open side's tags, so it matches the panel */
    function setLabel(l, p, side) {
      if (!p.txt) return;
      var view = side === 'to' ? (l.back || {}) : l;
      var text = U.tagText(view) || '\u2026';
      var w = Math.max(46, text.length * 7.5 + 18);
      p.txt.textContent = text;
      p.rect.setAttribute('x', -w / 2); p.rect.setAttribute('width', w);
      if (p.dot) { p.dot.setAttribute('cx', w / 2 - 4); p.dot.style.display = U.hasDescription(view) ? '' : 'none'; }
    }

    function paintSelection() {
      data.nodes.forEach(function (n) {
        var p = nodes[n.id];
        if (!p) return;
        var sel = isSel('node', n.id);
        p.body.setAttribute('stroke', sel ? GOLD : isText(n) ? 'none' : nodeColor(n));
        ['dot', 'handle', 'grip'].forEach(function (k) { if (p[k]) p[k].style.display = sel ? '' : 'none'; });
      });
      data.links.forEach(function (l) {
        var p = links[l.id], on = editing && isSel('link', l.id);
        if (!p) return;
        p.key = null;   // colors are reset below, applyFocus paints them again
        p.line.setAttribute('stroke', on ? GOLD : linkColor(l));
        if (p.rect) {
          p.rect.setAttribute('stroke', on ? GOLD : (customLinkColor(l) || 'rgba(255,255,255,0.22)'));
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

      var defs = svgDefs = el('defs', {}, svg);
      var arrowColors = {};
      arrowColors[LINK_COLOR] = true;
      data.links.forEach(function (l) { arrowColors[linkColor(l)] = true; arrowColors[sideColor(l, 'to')] = true; });
      Object.keys(arrowColors).forEach(function (color) {
        var marker = el('marker', { id: markerId(color), viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' }, defs);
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
      var gid = ARROW + '-g-' + l.id, mk = function (id, units) {
        var gr = el('linearGradient', { id: id, gradientUnits: units }, svgDefs);
        for (var i = 0; i < 4; i++) el('stop', { offset: 0, 'stop-color': '#7d86a3' }, gr);
        return gr;
      };
      parts.grad = mk(gid, 'userSpaceOnUse'); parts.gradL = mk(gid + 'L', 'objectBoundingBox');
      parts.gid = gid;

      hit.addEventListener('pointerdown', function (e) {
        e.stopPropagation();
        if (editing) {
          selected = { type: 'link', id: l.id };
          paintSelection();
          openRelationship(l);
          return;
        }
        focusLinkId = l.id;
        applyFocus();
        openRelationship(l);
      });

      var label = tagText(l) || (l.defaultDescription ? '\u2026' : '');
      if (!label) return;
      var w = Math.max(46, label.length * 7.5 + 18);
      var gb = parts.gb = el('g', { transform: at(g.box.x, g.box.y), style: FADE + 'cursor:' + (editing ? 'move' : 'pointer') }, layers.boxes);
      parts.rect = el('rect', { x: -w / 2, y: -12, width: w, height: 24, rx: 12, fill: '#1c1f27' }, gb);
      parts.txt = el('text', { x: 0, y: 4, fill: tagsOf(l).length ? '#e8eaf0' : '#a4acc0', 'font-size': 11.5, 'font-weight': '500', 'text-anchor': 'middle' }, gb);
      parts.txt.textContent = label;
      parts.dot = el('circle', { cx: w / 2 - 4, cy: -10, r: 4, fill: GOLD, stroke: '#14161c', 'stroke-width': 1.5, style: U.hasDescription(l) ? '' : 'display:none' }, gb);
      parts.w = w;

      gb.addEventListener('pointerdown', function (e) {
        e.stopPropagation();
        var p = toSvg(e), now = geom(l);
        drag = { kind: 'label', id: l.id, gx: p.x - now.box.x, gy: p.y - now.box.y, sx: p.x, sy: p.y, moved: false };
        if (editing) { selected = { type: 'link', id: l.id }; $ctx.hide(); paintSelection(); }
      });
    }

    function buildNode(n, layer) {
      var g = el('g', { transform: at(n.x, n.y), style: FADE + 'cursor:' + (editing ? 'move' : 'default') }, layer);
      var size = halfSize(n), rect = isRect(n), free = isText(n);
      var body = rect || free
        ? el('rect', {
            x: -size.w, y: -size.h, width: size.w * 2, height: size.h * 2, rx: 8,
            fill: free ? 'transparent' : n.shape === 'image' ? '#181b22' : '#1c1f27', 'stroke-width': free ? 1.5 : 2.5
          }, g)
        : el('circle', { r: R, fill: '#1c1f27', 'stroke-width': 2.5 }, g);
      if (free) body.setAttribute('stroke-dasharray', '4 3');
      nodes[n.id] = { g: g, body: body };

      if (n.shape === 'box') {
        nodes[n.id].text = el('text', { 'class': 'rmx-name' }, g);
        drawBoxText(n);
      } else if (free) {
        nodes[n.id].text = el('text', { 'class': 'rmx-name' }, g);
        drawFreeText(n);
      } else if (n.shape === 'image') {
        buildPicture(n, g, size);
      } else {
        if (n.image) {
          var clipId = 'rmx-clip-' + MAP + '-' + n.id;
          el('circle', { r: R - 2 }, el('clipPath', { id: clipId }, g));
          el('image', {
            x: -R, y: -R, width: R * 2, height: R * 2, 'clip-path': 'url(#' + clipId + ')',
            preserveAspectRatio: 'xMidYMid slice', href: mw.util.getUrl('Special:FilePath/' + n.image)
          }, g);
        } else {
          el('text', { y: 7, 'class': 'rmx-name', style: 'font-size:19px' }, g).textContent = (n.name || '?').charAt(0).toUpperCase();
        }
        el('text', { y: R + 18, 'class': 'rmx-name' }, g).textContent = n.name;
      }

      g.addEventListener('pointerenter', function () { if (!drag && !pinch) { hoverId = n.id; applyFocus(); } });
      g.addEventListener('pointerleave', function () { if (hoverId === n.id) { hoverId = null; applyFocus(); } });
      g.addEventListener('pointerdown', function (e) {
        e.stopPropagation();
        var restoring = !!savedView;   // the panel is open: closing it moves the camera back
        closePanel();
        if (!restoring) cancelAnim();
        if (textTool && editing && isText(n)) { e.preventDefault(); startTextEdit(n); return; }
        selected = { type: 'node', id: n.id };
        focusLinkId = null;
        if (editing && !restoring) { var p = toSvg(e); drag = { kind: 'node', id: n.id, ox: n.x - p.x, oy: n.y - p.y }; $ctx.hide(); }
        paintSelection();
        if (editing && !hintShown) { hintShown = true; setStatus('Drag the dot to connect'); }
      });
      g.addEventListener('dblclick', function () {
        if (!editing) return;
        if (isText(n)) startTextEdit(n);
        else editSelected();
      });

      if (!editing) return;
      var parts = nodes[n.id];
      parts.dot = el('circle', { cx: size.w, r: 6.5, fill: GOLD, stroke: '#14161c', 'stroke-width': 1.5, style: 'pointer-events:none' }, g);
      parts.handle = el('circle', { cx: size.w, r: 17, fill: 'transparent', style: 'cursor:crosshair' }, g);
      parts.handle.addEventListener('pointerdown', function (e) {
        e.stopPropagation();
        var p = toSvg(e);
        drag = { kind: 'link', from: n.id, x: p.x, y: p.y };
        $ctx.hide();
        createTempLine();
      });

      if (!rect) return;
      parts.grip = el('rect', {
        x: size.w - 6, y: size.h - 6, width: 12, height: 12, rx: 3,
        fill: GOLD, stroke: '#14161c', 'stroke-width': 1.5, style: 'cursor:nwse-resize'
      }, g);
      parts.grip.addEventListener('pointerdown', function (e) {
        e.stopPropagation();
        selected = { type: 'node', id: n.id };
        focusLinkId = null;
        drag = { kind: 'resize', id: n.id };
        $ctx.hide();
        paintSelection();
      });
    }

    function drawFreeText(n) {
      var t = nodes[n.id] && nodes[n.id].text;
      if (!t) return;
      var size = fontSize(n), lines = String(n.name || '').split('\n');
      t.setAttribute('style', 'font-size:' + size + 'px;font-weight:600;fill:' + (validColor(n.color) || TEXT_COLOR));
      while (t.firstChild) t.removeChild(t.firstChild);
      lines.forEach(function (line, i) {
        el('tspan', { x: 0, y: (i - (lines.length - 1) / 2) * size * 1.25 + size * 0.35 }, t).textContent = line || ' ';
      });
    }

    function buildPicture(n, g, size) {
      var p = nodes[n.id], url = n.image ? mw.util.getUrl('Special:FilePath/' + n.image) : '';
      p.img = el('image', {
        x: -size.w + 3, y: -size.h + 3, width: size.w * 2 - 6, height: size.h * 2 - 6,
        preserveAspectRatio: 'xMidYMid meet', href: url
      }, g);
      p.caption = el('text', { y: size.h + 18, 'class': 'rmx-name' }, g);
      p.caption.textContent = n.name || '';
      if (!url || Number(n.w) > 0) return;
      var probe = new Image();
      probe.onload = function () {
        if (!probe.naturalWidth || Number(n.w) > 0 || !nodeById(n.id)) return;
        var scale = 160 / Math.max(probe.naturalWidth, probe.naturalHeight);
        n.w = Math.round(probe.naturalWidth * scale);
        n.h = Math.round(probe.naturalHeight * scale);
        frame.sizes[n.id] = true;
        touchNode(n);
      };
      probe.src = url;
    }

    function drawBoxText(n) {
      var t = nodes[n.id] && nodes[n.id].text;
      if (!t) return;
      var lines = wrapLines(n.name, halfSize(n).w * 2 - 20);
      while (t.firstChild) t.removeChild(t.firstChild);
      lines.forEach(function (line, i) {
        el('tspan', { x: 0, y: (i - (lines.length - 1) / 2) * 16 + 5 }, t).textContent = line;
      });
    }

    function sizeBox(n) {
      var p = nodes[n.id], s = halfSize(n);
      if (!p || !isRect(n)) return;
      p.body.setAttribute('x', -s.w);
      p.body.setAttribute('y', -s.h);
      p.body.setAttribute('width', s.w * 2);
      p.body.setAttribute('height', s.h * 2);
      [p.dot, p.handle].forEach(function (e) { if (e) e.setAttribute('cx', s.w); });
      if (p.grip) { p.grip.setAttribute('x', s.w - 6); p.grip.setAttribute('y', s.h - 6); }
      if (n.shape === 'image' && p.img) {
        p.img.setAttribute('x', -s.w + 3);
        p.img.setAttribute('y', -s.h + 3);
        p.img.setAttribute('width', s.w * 2 - 6);
        p.img.setAttribute('height', s.h * 2 - 6);
        p.caption.setAttribute('y', s.h + 18);
      } else {
        drawBoxText(n);
      }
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
      if (savedView) { closePanel(); return; } // zooming leaves the relationship view and brings the camera back
      cancelAnim();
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
      var usable = r.height ? Math.max(100, r.height - DOCK_PX) / r.width : aspect;
      var nw = Math.max(w, h / usable, 400), nh = nw * aspect;
      var dockUnits = r.width ? DOCK_PX * nw / r.width : 0;
      vb = { x: (minX + maxX) / 2 - nw / 2, y: (minY + maxY) / 2 - (nh - dockUnits) / 2, w: nw, h: nh };
    }

    /* ----- Animated camera: frame a relationship, then go back exactly where we were ----- */

    function setView(v) {
      var r = getRect(), aspect = r.width ? r.height / r.width : H / W;
      vb.w = v.w; vb.h = v.w * aspect;
      vb.x = v.cx - vb.w / 2; vb.y = v.cy - vb.h / 2;
      applyView();
      positionContextPill();
    }

    function cancelAnim() {
      if (camAnim) { cancelAnimationFrame(camAnim.id); camAnim = null; }
    }

    // Glide to { cx, cy, w } (view centre and width). The zoom is eased in log space so it feels even.
    function animateTo(to, isRestore) {
      cancelAnim();
      rectCache = null;
      var from = { cx: vb.x + vb.w / 2, cy: vb.y + vb.h / 2, w: vb.w };
      var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (still || !getRect().width) return setView(to);
      var a = camAnim = { to: to, restore: !!isRestore, id: 0 }, t0 = null, DURATION = 520;
      function step(now) {
        if (camAnim !== a) return;
        if (t0 === null) t0 = now;
        var p = Math.min(1, (now - t0) / DURATION);
        var e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; // ease in-out
        setView({
          cx: from.cx + (to.cx - from.cx) * e,
          cy: from.cy + (to.cy - from.cy) * e,
          w: from.w * Math.pow(to.w / from.w, e)
        });
        if (p < 1) a.id = requestAnimationFrame(step); else camAnim = null;
      }
      a.id = requestAnimationFrame(step);
    }

    // Show everything (animated). Leaves any open relationship without going back.
    function fitView() {
      savedView = null;
      closePanel();
      rectCache = null;
      var old = vb;
      vb = { x: old.x, y: old.y, w: old.w, h: old.h };
      fitContent();
      var target = { cx: vb.x + vb.w / 2, cy: vb.y + vb.h / 2, w: vb.w };
      vb = old;
      animateTo(target);
    }

    // Everything that has to be visible for a relationship: both items (with their names), the arrow and its label
    function relationshipBounds(l) {
      var a = nodeById(l.from), b = nodeById(l.to), g = geom(l), pts = [];
      [a, b].forEach(function (n) {
        var s = halfSize(n), plain = isText(n) || n.shape === 'box';
        var below = plain ? 0 : n.shape === 'image' ? 26 : 32;                       // the name under the item
        var half = Math.max(s.w, plain ? 0 : Math.min(160, String(n.name || '').length * 3.8));
        pts.push([n.x - half, n.y - s.h], [n.x + half, n.y + s.h + below]);
      });
      var lw = Math.max(46, (tagText(l) || '…').length * 7.5 + 18) / 2;
      pts.push([g.box.x - lw, g.box.y - 14], [g.box.x + lw, g.box.y + 14]);
      pts.push([0.25 * g.x1 + 0.5 * g.c.x + 0.25 * g.x2, 0.25 * g.y1 + 0.5 * g.c.y + 0.25 * g.y2]);
      var xs = pts.map(function (p) { return p[0]; }), ys = pts.map(function (p) { return p[1]; });
      return { x0: Math.min.apply(null, xs), x1: Math.max.apply(null, xs), y0: Math.min.apply(null, ys), y1: Math.max.apply(null, ys) };
    }

    // Move the camera so both items, the arrow and its label sit in the free area, clear of the panel and the toolbar
    function frameRelationship(l) {
      var a = nodeById(l.from), b = nodeById(l.to), g = geom(l);
      rectCache = null;
      var r = getRect();
      if (!a || !b || !g || !r.width) return;

      var pad = 28, left = pad, right = r.width - pad, top = pad, bottom = r.height - pad;
      var pel = panel.el();
      if (pel) {
        var pr = pel.getBoundingClientRect();
        if (pr.width > r.width * 0.75) top = Math.max(top, pr.bottom - r.top + 16);   // panel across the top (phones)
        else right = Math.min(right, pr.left - r.left - pad);                           // panel on the right
      }
      if ($bar.css('display') !== 'none') {
        var br = $bar[0].getBoundingClientRect();
        if (br.width) {
          if (br.height > br.width) left = Math.max(left, br.right - r.left + 16);      // tool rail on the left
          else bottom = Math.min(bottom, br.top - r.top - 16);                          // toolbar along the bottom
        }
      }

      var bd = relationshipBounds(l);
      var availW = Math.max(120, right - left), availH = Math.max(120, bottom - top);
      var s = Math.max((bd.x1 - bd.x0) / availW, (bd.y1 - bd.y0) / availH);           // map units per screen pixel
      s = Math.min(Math.max(s, (W / 4) / r.width), (W * 8) / r.width);                // never absurdly close or far
      var ux = (bd.x0 + bd.x1) / 2, uy = (bd.y0 + bd.y1) / 2;
      var px = (left + right) / 2, py = (top + bottom) / 2;                           // where that point should appear
      animateTo({ cx: ux + (r.width / 2 - px) * s, cy: uy + (r.height / 2 - py) * s, w: s * r.width });
    }

    // Click on a relationship: remember the camera once, open the panel, frame the two people
    function openRelationship(l) {
      if (!l) return;
      // Clicking the label of the relationship that is already open switches to the other person
      if (panel.isOpen() && panel.link() === l && savedView) { panel.toggle(); return; }
      if (!savedView) {
        var base = camAnim && camAnim.restore ? camAnim.to : { cx: vb.x + vb.w / 2, cy: vb.y + vb.h / 2, w: vb.w };
        savedView = { cx: base.cx, cy: base.cy, w: base.w };
      }
      openPanel(l);
      frameRelationship(l);
    }

    // The relationship view was left: go back to exactly the camera that existed before it
    function restoreView() {
      if (!savedView) return;
      var v = savedView;
      savedView = null;
      animateTo(v, true);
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

    function setPseudo(on) {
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

    /* ----- Pointer input ----- */

    svg.addEventListener('pointerdown', function (e) {
      finishTextEdit();
      rectCache = null;
      if (e.pointerType === 'mouse') pointers = {};
      pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
      try { svg.setPointerCapture(e.pointerId); } catch (err) { }
      if (Object.keys(pointers).length === 2) startPinch();
    }, true);

    svg.addEventListener('pointerdown', function (e) {
      var hadSelection = selected || focusLinkId;
      selected = focusLinkId = null;
      var wasOpen = !!savedView;
      closePanel();                                  // also moves the camera back if a relationship was open
      if (!wasOpen) cancelAnim();
      // while the camera glides back, this drag only closes the view; the next drag pans
      drag = { kind: 'pan', cx: e.clientX, cy: e.clientY, vx: vb.x, vy: vb.y, locked: wasOpen };
      $ctx.hide();
      if (hadSelection) paintSelection();
    });

    svg.addEventListener('pointerleave', function () { if (hoverId) { hoverId = null; applyFocus(); } });
    svg.addEventListener('wheel', function (e) {
      e.preventDefault();
      finishTextEdit();
      if (camAnim && camAnim.restore) return;        // let the camera finish gliding back first
      var p = toSvg(e);
      zoomBy(e.deltaY < 0 ? 0.85 : 1 / 0.85, p.x, p.y);
    }, { passive: false });

    // Double-click (or double-tap) on empty space unlocks / locks the controls.
    // Done with pointer events so it also works on touch screens.
    function registerTap(e) {
      var now = Date.now();
      if (now - lastTap.t < 380 && Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) < 30) {
        lastTap.t = 0;
        if (!editing) { unlocked = !unlocked; updateUI(); }
      } else {
        lastTap = { t: now, x: e.clientX, y: e.clientY };
      }
    }

    svg.addEventListener('pointermove', function (e) {
      if (pointers[e.pointerId]) pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
      if (pinch) return doPinch();
      if (!drag) return;
      var p = toSvg(e), r = getRect(), n, l, g;
      switch (drag.kind) {
        case 'pan':
          if (drag.locked) break;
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
        case 'resize':
          n = nodeById(drag.id);
          if (!n) return;
          n.w = Math.round(Math.max(50, 2 * (p.x - n.x)));
          var minH = n.shape === 'box' ? wrapLines(n.name, n.w - 20).length * 16 + 12 : 24;
          n.h = Math.round(Math.max(24, minH, 2 * (p.y - n.y)));
          markDirty();
          frame.sizes[n.id] = true;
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
        if (Object.keys(pointers).length < 2) { pinch = null; drag = null; positionContextPill(); }
        return;
      }
      var d = drag;
      drag = null;
      positionContextPill();
      if (!d) return;
      if (d.kind === 'link') finishLink(d, e);
      else if (d.kind === 'label' && !d.moved) {
        focusLinkId = d.id;
        applyFocus();
        openRelationship(linkById(d.id));
      } else if (d.kind === 'pan' && Math.hypot(e.clientX - d.cx, e.clientY - d.cy) < 6) {
        if (textTool && editing) startTextEdit(null, toSvg(e));
        else registerTap(e);
      }
    }
    svg.addEventListener('pointerup', endPointer);
    svg.addEventListener('pointercancel', endPointer);

    function finishLink(d, e) {
      clearTempLine();
      var p = toSvg(e), target = nodeAt(p.x, p.y, d.from);
      var exists = target && data.links.some(function (l) { return l.from === d.from && l.to === target.id; });
      if (!target || exists) return;
      var link = { id: uid(), from: d.from, to: target.id, tags: [], defaultDescription: '' };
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
      if (savedView) { closePanel(); pinch = { locked: true }; drag = null; clearTempLine(); return; }
      cancelAnim();
      var r = getRect(), p = pinchPoints();
      pinch = {
        dist: p.dist, w: vb.w, h: vb.h,
        wx: vb.x + (p.mx - r.left) * vb.w / r.width,
        wy: vb.y + (p.my - r.top) * vb.h / r.height
      };
      drag = null;
      $ctx.hide();
      clearTempLine();
    }
    function doPinch() {
      if (pinch.locked || Object.keys(pointers).length < 2) return;
      var r = getRect(), p = pinchPoints();
      vb.w = Math.max(W / 6, Math.min(W * 8, pinch.w * pinch.dist / p.dist));
      vb.h = vb.w * pinch.h / pinch.w;
      vb.x = pinch.wx - (p.mx - r.left) * vb.w / r.width;
      vb.y = pinch.wy - (p.my - r.top) * vb.h / r.height;
      requestView();
    }

    $(document).on('keydown.relmap-' + MAP, function (e) {
      var mod = e.ctrlKey || e.metaKey, over = $root.is(':hover') || $root[0].contains(document.activeElement);
      if (mod && String(e.key).toLowerCase() === 's' && editing && over) { e.preventDefault(); save(); return; }
      if ($(e.target).is('input,textarea,select')) return;
      if (e.key === 'Delete') deleteSelected();
      if (e.key === 'Escape') {
        if (panel.isOpen()) { if (!panel.back()) closePanel(); }
        else if ($root.hasClass('rmx-pseudo')) setPseudo(false);
      }
      if (mod || e.altKey || !$root.is(':hover')) return;
      var k = String(e.key).toLowerCase();
      if (k === '0' || k === 'f') fitView();
      else if (k === '+' || k === '=') zoomBy(0.8);
      else if (k === '-') zoomBy(1.25);
      else if (k === 'e' && !editing) toggleEditing();
      else if (k === 'n' && editing) addPerson();
      else if (k === 't' && editing) toggleText();
    });

    /* ----- Editing actions ----- */

    function toggleEditing() {
      if (!canEdit) return;
      if (!editing) {
        editing = true;
        selected = null;
        closePanel();
        setStatus('');
        return render();
      }
      finishTextEdit();
      if (!dirty) return leaveEditing();
      ui.confirmModal('Unsaved changes', 'Leave edit mode and discard your unsaved changes?', 'Discard').then(function (ok) {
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

    // Keep the shape sensible after the name or image changed
    function fitShape(n) {
      if (n.shape === 'image' && !n.image) n.shape = '';
      if (n.shape === 'box' && n.image) n.shape = '';
      if (!n.shape && n.image && !n.name) n.shape = 'image'; // a picture with no name is a picture card
      delete n.w; delete n.h;
    }

    function addPerson() {
      ui.nodeModal('Add', {}, 'Add').then(function (v) {
        if (!v) return;
        if (!v.name && !v.image) return setStatus('Add a name or an image');
        var n = {
          id: uid(), name: v.name, shape: '', image: v.image, color: '',
          x: vb.x + vb.w / 2 + (Math.random() - 0.5) * vb.w * 0.25,
          y: vb.y + vb.h / 2 + (Math.random() - 0.5) * vb.h * 0.25
        };
        fitShape(n);
        data.nodes.push(n);
        selected = { type: 'node', id: n.id };
        markDirty();
        render();
      });
    }

    function editSelected() {
      if (!selected) return;
      if (selected.type === 'link') return openPanel(linkById(selected.id));
      var n = nodeById(selected.id);
      if (isText(n)) return startTextEdit(n);
      ui.nodeModal('Edit', { shape: n.shape, name: n.name, image: n.image || '' }, 'Save').then(function (v) {
        if (!v) return;
        if (!v.name && !v.image) return setStatus('Add a name or an image');
        var changed = v.name !== n.name || v.image !== (n.image || '');
        n.name = v.name;
        n.image = v.image;
        if (changed) fitShape(n);
        markDirty();
        render();
      });
    }

    function undoDelete() {
      if (!lastDelete) return;
      var old = JSON.parse(lastDelete);
      data.nodes = old.nodes;
      data.links = old.links;
      lastDelete = null;
      clearTimeout(undoTimer);
      selected = null;
      markDirty();
      render();
    }

    function deleteSelected() {
      if (!selected || !editing) return;
      lastDelete = JSON.stringify({ nodes: data.nodes, links: data.links });
      clearTimeout(undoTimer);
      undoTimer = setTimeout(function () { lastDelete = null; updateUI(); }, 10000);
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
          if (isRect(n)) {
            o.shape = n.shape;
            if (Number(n.w) > 0) { o.w = Math.round(n.w); o.h = Math.round(n.h); }
          }
          if (isText(n)) { o.shape = 'text'; o.size = fontSize(n); }
          if (validColor(n.color)) o.color = validColor(n.color);
          return o;
        }),
        links: data.links.map(function (l) {
          var o = { id: l.id, from: l.from, to: l.to };
          var pack = function (tags) { return tags.map(function (t) { return t.description ? { label: t.label, description: t.description } : { label: t.label }; }); };
          if (tagsOf(l).length) o.tags = pack(tagsOf(l));
          if (l.defaultDescription) o.defaultDescription = l.defaultDescription;
          if (isTwoWay(l)) {
            o.back = {};
            if (l.back.tags.length) o.back.tags = pack(l.back.tags);
            if (l.back.defaultDescription) o.back.defaultDescription = l.back.defaultDescription;
          }
          if (typeof l.bx === 'number') { o.bx = Math.round(l.bx); o.by = Math.round(l.by); }
          return o;
        })
      };
    }

    function save() {
      if (!canEdit || saving || !dirty || !OWNER) return;
      saving = true;
      setStatus('');
      var title = 'User:' + OWNER + '/' + config.userPage, overwriteOk = false;

      function attempt(tries) {
        return store.fetchPage(title).then(function (fetched) {
          var parsed = store.parseOwnerFile(fetched.text);
          var remoteRev = (parsed.maps[MAP] && parsed.maps[MAP].rev) || 0;
          function write() {
            var out = compact();
            out.rev = remoteRev + 1;
            parsed.maps[MAP] = out;
            return store.savePage(title, fetched, JSON.stringify(parsed.root, null, 2), MAP).then(function () { return out; });
          }
          if (remoteRev === loadedRev || overwriteOk) return write();
          return ui.confirmModal('Someone else saved this map',
            'This map was changed after you opened it. Saving now will replace those changes.', 'Overwrite'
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
        dirty = false;
        setStatus('Saved');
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

    function useStored(stored) {
      var clean = U.sanitizeMap(stored);
      data.nodes = clean.nodes;
      data.links = clean.links;
      data.links.forEach(U.migrateLink);
      loadedRev = Number(stored.rev) > 0 ? Number(stored.rev) : 0;
      snapshot = JSON.stringify(compact());
      loaded = true;
      fitContent();
      render();
    }

    function load() {
      if (!OWNER) return useStored({});
      store.fetchPage('User:' + OWNER + '/' + config.userPage).then(function (fetched) {
        var stored = store.parseOwnerFile(fetched.text).maps[MAP];
        useStored(stored || {});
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
      if (mw.config.get('wgNamespaceNumber') === 2) {
        return Promise.resolve(normUser(String(mw.config.get('wgTitle')).split('/')[0]));
      }
      return store.request(api.get({
        action: 'query', prop: 'revisions', titles: mw.config.get('wgPageName'),
        rvprop: 'user', rvdir: 'newer', rvlimit: 1, formatversion: 2
      }), 'owner').then(function (res) {
        var rev = res.query.pages[0].revisions;
        return rev && rev[0].user ? normUser(rev[0].user) : null;
      });
    }

    resolveOwner().then(function (owner) {
      OWNER = owner;
      if (OWNER) $root.attr('data-owner', OWNER);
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
})();