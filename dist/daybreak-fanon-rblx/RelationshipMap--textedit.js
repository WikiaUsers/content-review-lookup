/*
 * RelationshipMap / textedit.js
 * The "T Text" tool: inline editor for free text on the map.
 *
 * Usage: var text = RelMap.textEditor({
 *   $stage, data, getRect(), getVb(), getParts(id), markDirty(), build()
 * });
 * Returns: { start(node, point), finish() }
 */
(function () {
  var RM = window.RelMap = window.RelMap || {};
  var C = RM.C, U = RM.utils;

  RM.textEditor = function (h) {
    var edit = null;

    function start(n, point) {
      finish();
      var vb = h.getVb();
      var fresh = !n;
      if (fresh) n = { id: U.uid(), name: '', shape: 'text', x: point.x, y: point.y };
      var state = { size: U.fontSize(n), color: U.validColor(n.color) || C.TEXT_COLOR };
      var k = h.getRect().width / vb.w;

      var $ta = $('<textarea class="rmx-ta" spellcheck="false">').val(n.name);
      var $size = $('<select title="Text size">');
      C.TEXT_SIZES.forEach(function (px) { $('<option>').val(px).text(px + ' px').appendTo($size); });
      if (C.TEXT_SIZES.indexOf(state.size) === -1) $('<option>').val(state.size).text(state.size + ' px').prependTo($size);
      $size.val(state.size);
      var $color = $('<input type="color" title="Text color">').val(state.color);
      var $bar = $('<div class="rmx-textbar">').append($size, $color, $('<button type="button" class="rmx-primary" title="Done" aria-label="Done">').html(U.icon('check')).on('click', finish));
      var $box = $('<div class="rmx-texted">').css({ left: (n.x - vb.x) * k, top: (n.y - vb.y) * k }).append($bar, $ta);
      var ed = edit = { n: n, fresh: fresh, state: state, $box: $box, $ta: $ta };

      function restyle() {
        var lines = $ta.val().split('\n');
        var longest = Math.max.apply(null, lines.map(function (line) { return line.length; }));
        $ta.css({
          fontSize: state.size * k, color: state.color, lineHeight: '1.25',
          width: Math.max(60, longest * state.size * k * 0.62 + 24),
          height: lines.length * state.size * k * 1.25 + 14
        });
      }
      $size.on('change', function () { state.size = Number($size.val()); restyle(); });
      $color.on('input', function () { state.color = $color.val(); restyle(); });
      $ta.on('input', restyle).on('keydown', function (e) {
        if (e.key === 'Escape' || (e.key === 'Enter' && (e.ctrlKey || e.metaKey))) { e.preventDefault(); finish(); }
      });
      $box.on('focusout', function () {
        setTimeout(function () { if (edit === ed && !$box[0].contains(document.activeElement)) finish(); }, 0);
      });

      var parts = h.getParts(n.id);
      if (!fresh && parts && parts.text) parts.text.style.visibility = 'hidden';
      h.$stage.append($box);
      restyle();
      setTimeout(function () { var end = $ta.val().length; $ta.focus(); $ta[0].setSelectionRange(end, end); }, 0);
    }

    function finish() {
      var ed = edit;
      if (!ed) return;
      edit = null;
      var n = ed.n, text = ed.$ta.val().replace(/\s+$/, '');
      ed.$box.remove();
      var before = [n.name, U.fontSize(n), n.color || ''].join('|');
      if (ed.fresh) {
        if (!text.trim()) return;
        h.data.nodes.push(n);
      } else if (!text.trim()) {
        text = n.name;
      }
      n.name = text;
      n.size = ed.state.size;
      n.color = U.colorValue(ed.state.color, C.TEXT_COLOR);
      if (ed.fresh || [n.name, U.fontSize(n), n.color || ''].join('|') !== before) h.markDirty();
      h.build();
    }

    return { start: start, finish: finish };
  };
})();