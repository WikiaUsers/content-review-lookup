/*
 * RelationshipMap / panel.js
 * The relationship panel, seen from one character's side at a time.
 *
 *   [ big avatar (+ small one of the other person) ]   Irina Becker          <- the "front" person
 *                                                       Cassandra Jansson    <- click the header to switch sides
 *   [best friend] [neighbor]        <- what Irina is to Cassandra (click one to select it)
 *   description                     <- the general one, or the selected label's own (click it again to go back)
 *
 * State: { link, side, tag, all }  side = 'from' (link.from is the front person) or 'to' (link.to is);
 *                              tag = index of the selected label on that side, or -1 for none;
 *                                    all = the "All tags" grid is open.
 * Data:  side 'from' is the link itself, side 'to' is link.back. Each side is
 *        { defaultDescription, tags: [{ label, description }] }.
 *        No label selected: the general (default) description. A label selected: that label's description.
 *
 * Usage: var panel = RelMap.panel({ $stage, isEditing(), getNode(id), markDirty(), render(),
 *                                   onSide(link, side), onClose() });
 * Returns: { open(link, side), setSide(side), toggle(), back(), close(keepFocus), isOpen(), link(), side(), el() }
 */
(function () {
  var RM = window.RelMap = window.RelMap || {};
  var C = RM.C, U = RM.utils;

  RM.panel = function (h) {
    var $panel = null;
    var state = { link: null, side: 'from', tag: -1, all: false }, dragged = false;

    /* ----- state helpers: which tags belong to which side ----- */
    function sideOf(l, side) { return side === 'from' ? l : (l.back || {}); }
    function ensureSide(l, side) {
      if (side === 'from') { l.tags = l.tags || []; return l; }
      l.back = l.back || {};
      l.back.tags = l.back.tags || [];
      return l.back;
    }
    function tagsFor(l, side) { return sideOf(l, side).tags || []; }
    // A 'to' side with nothing left in it is dropped, so the link stays one-way
    function tidy(l, side) { if (side === 'to' && !U.sideHas(l.back)) delete l.back; }
    function frontId(l, side) { return side === 'from' ? l.from : l.to; }
    function otherId(l, side) { return side === 'from' ? l.to : l.from; }
    function hasSide(l, side) { return U.sideHas(sideOf(l, side)); }
    function flip(side) { return side === 'from' ? 'to' : 'from'; }

    function close(keepFocus) {
      if ($panel) { $panel.remove(); $panel = null; }
      state.link = null;
      if (keepFocus !== true) h.onClose();
    }

    function nameOf(n) { return n ? (n.name || (n.shape === 'image' ? 'Image' : 'Unnamed')) : 'Deleted item'; }

    function avatar(n, cls) {
      var color = (n && U.validColor(n.color)) || C.NODE_COLOR;
      var $av = $('<span class="rmx-av">').addClass(cls).css('border-color', color);
      if (n && n.image && n.shape !== 'box') {
        $('<img alt="">').attr('src', mw.util.getUrl('Special:FilePath/' + n.image)).appendTo($av);
      } else {
        $av.text(nameOf(n).charAt(0).toUpperCase());
      }
      return $av;
    }

    /* Switch whose side we are looking at. Everything below the header is redrawn from state. */
    function setSide(side) {
      if (!state.link || side === state.side) return;
      state.side = side;
      state.tag = -1;
      state.all = false;
      draw(true);
      h.onSide(state.link, side);
    }

    // Click a label to select it; click the selected one again to go back to the general description.
    // Picking one from the "All tags" grid always selects it and closes the grid.
    function selectTag(i) {
      state.tag = state.all ? i : (state.tag === i ? -1 : i);
      state.all = false;
      draw(false);
    }

    // focus: which field gets the cursor after drawing ('tag' = the label input, 'desc' = the description)
    function draw(animate, focus) {
      var l = state.link, side = state.side;
      if (!l) return;
      var front = h.getNode(frontId(l, side)), other = h.getNode(otherId(l, side));
      var rec = sideOf(l, side), tags = tagsFor(l, side);
      if (state.tag >= tags.length) state.tag = -1;
      var active = tags[state.tag];                     // undefined when no label is selected
      var scrollKept = ($panel.find('.rmx-carousel')[0] || {}).scrollLeft || 0;
      $panel.empty().removeClass('rmx-swap');

      var $head = $('<div class="rmx-phead">').appendTo($panel);
      $('<div class="rmx-ptitle">').text('Relationship').appendTo($head);
      $('<button type="button" title="Close" aria-label="Close">').html(U.icon('close')).on('click', function () { close(); }).appendTo($head);

      // Header: front person large, the other person small and overlapping. The whole header switches sides.
      var $hero = $('<div class="rmx-hero">').appendTo($panel);
      var $pics = $('<div class="rmx-pics">').appendTo($hero);
      avatar(front, 'rmx-pri').appendTo($pics);
      // Only offer the other person when both sides have something to read (or while editing, so it can be written)
      var canSwap = h.isEditing() || (hasSide(l, 'from') && hasSide(l, 'to'));
      $hero.toggleClass('rmx-solo', !canSwap);
      var $names = $('<div class="rmx-names">').appendTo($hero);
      if (canSwap) {
        var other_label = 'See it from ' + nameOf(other) + '\u2019s side';
        $('<span class="rmx-secpic">').append(avatar(other, 'rmx-sec')).appendTo($pics);
        $hero.addClass('rmx-swappable').attr({ role: 'button', tabindex: 0, title: other_label, 'aria-label': other_label })
          .on('click', function () { setSide(flip(side)); })
          .on('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSide(flip(side)); } });
      }
      $('<div class="rmx-front">').text(nameOf(front)).appendTo($names);
      if (canSwap) $('<div class="rmx-othername">').text(nameOf(other)).appendTo($names);

      // The labels. Clicking one selects it; the description below belongs to the selected label.
      var $pills = [];
      function makePill(tag, i) {
        // A label that has a description of its own carries a small dot, like the one on the map label
        var $pill = $('<span class="rmx-plabel" role="tab" tabindex="0">').toggleClass('rmx-active', i === state.tag).toggleClass('rmx-has', !!tag.description)
          .attr('aria-selected', i === state.tag).append($('<span class="rmx-pt">').text(tag.label))
          .on('click', function () { if (!dragged) selectTag(i); })
          .on('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); selectTag(i); } });
        if (h.isEditing()) {
          $('<button type="button" class="rmx-x" title="Remove" aria-label="Remove">').html(U.icon('close')).on('click', function (e) {
            e.stopPropagation();
            tags.splice(i, 1);
            if (i === state.tag) state.tag = -1; else if (i < state.tag) state.tag--;
            tidy(l, side);
            h.markDirty(); h.render();
            draw(false);
          }).appendTo($pill);
        }
        return $pill;
      }

      // "All tags": a grid of every label, replacing the rest of the panel until one is picked or it is closed
      if (state.all) {
        $head.find('.rmx-ptitle').text('All tags');
        $head.find('button').off('click').attr({ title: 'Back', 'aria-label': 'Back' }).on('click', function () { state.all = false; draw(false); });
        $hero.remove();
        var $grid = $('<div class="rmx-allgrid" role="tablist">').appendTo($panel);
        tags.forEach(function (tag, i) { makePill(tag, i).appendTo($grid); });
        return;
      }

      if (tags.length || !h.isEditing()) {
        var $row = $('<div class="rmx-tags">').appendTo($panel);
        var $all = $('<span class="rmx-plabel rmx-all" role="button" tabindex="0" title="Show all tags">All</span>').hide()
          .on('click', function () { state.all = true; draw(false); })
          .on('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); state.all = true; draw(false); } })
          .appendTo($row);
        var $car = $('<div class="rmx-carousel" role="tablist">').appendTo($row);
        tags.forEach(function (tag, i) { $pills.push(makePill(tag, i).appendTo($car)); });
        if (!tags.length) $('<span class="rmx-none">no label</span>').appendTo($car);

        var car = $car[0];
        car.scrollLeft = scrollKept;
        // "All" appears when there are many labels or they do not fit in one row
        var overflows = car.scrollWidth > car.clientWidth + 1;
        $all.toggle(tags.length > 5 || overflows);
        // Soft edges show that the row continues
        var fade = function () {
          car.style.setProperty('--fl', car.scrollLeft > 2 ? '18px' : '0px');
          car.style.setProperty('--fr', car.scrollLeft + car.clientWidth < car.scrollWidth - 2 ? '18px' : '0px');
        };
        $car.on('scroll', fade); fade();
        // Keep the selected label in view
        if (state.tag >= 0 && $pills[state.tag]) {
          var pill = $pills[state.tag][0], left = pill.offsetLeft - car.offsetLeft;
          if (left < car.scrollLeft || left + pill.offsetWidth > car.scrollLeft + car.clientWidth) {
            car.scrollTo({ left: Math.max(0, left - 24), behavior: 'smooth' });
          }
        }
        // Drag with the mouse to scroll sideways (touch scrolls natively)
        $car.on('pointerdown', function (e) {
          if (e.pointerType !== 'mouse' || e.button) return;
          var x0 = e.clientX, s0 = car.scrollLeft;
          dragged = false;
          $(document).on('pointermove.rmxdrag', function (m) {
            if (Math.abs(m.clientX - x0) > 4) dragged = true;
            if (dragged) car.scrollLeft = s0 - (m.clientX - x0);
          }).on('pointerup.rmxdrag pointercancel.rmxdrag', function () {
            $(document).off('.rmxdrag');
            setTimeout(function () { dragged = false; }, 0);
          });
        });
      }

      if (h.isEditing()) {
        var $tagInput = $('<input type="text" placeholder="Type a label, press Enter" enterkeyhint="done" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false">');
        // The textarea edits the selected label's description, or the general one when no label is selected
        var $desc = $('<textarea rows="4">').val(active ? active.description : (rec.defaultDescription || ''))
          .attr('placeholder', active ? 'Description of \u201c' + active.label + '\u201d (optional)' : 'Description (optional)');

        // New label: select it and leave its description empty, ready to be written
        var addTag = function () {
          var label = $.trim($tagInput.val());
          if (!label) return;
          var list = ensureSide(l, side).tags, at = -1;
          list.forEach(function (t, i) { if (t.label === label) at = i; });
          if (at === -1) { list.push({ label: label, description: '' }); at = list.length - 1; h.markDirty(); h.render(); }
          state.tag = at;
          draw(false, 'desc');
        };
        // Phone keyboards often send no usable key name for Enter, but they always submit the form around the input
        var $tagForm = $('<form class="rmx-tagform" novalidate>').append($tagInput).on('submit', function (e) {
          e.preventDefault();
          if ($.trim($tagInput.val())) addTag(); else close();
        });
        $tagInput.on('input', function () {
          var v = $tagInput.val();
          if (/,\s*$/.test(v)) { $tagInput.val(v.replace(/,\s*$/, '')); addTag(); }
        });
        $tagInput.on('keydown', function (e) {
          if (e.key === 'Enter' || e.keyCode === 13 || e.key === ',') {
            e.preventDefault();
            if ($.trim($tagInput.val())) addTag(); else close();
          } else if (e.key === 'Backspace' && !$tagInput.val() && tags.length) {
            tags.pop();
            if (state.tag >= tags.length) state.tag = -1;
            tidy(l, side);
            h.markDirty(); h.render();
            draw(false, 'tag');
          }
        });
        $desc.on('input', function () {
          if (active) { active.description = $desc.val(); $pills[state.tag].toggleClass('rmx-has', !!active.description); }
          else ensureSide(l, side).defaultDescription = $desc.val();
          tidy(l, side);
          h.markDirty(); h.render();
        });

        $panel.append($('<div class="rmx-field">').append($tagForm), $('<div class="rmx-field" style="margin-bottom:0">').append($desc));
        var target = focus || (animate ? '' : 'tag');
        if (target) setTimeout(function () { (target === 'desc' ? $desc : $tagInput).focus(); }, 0);
      } else if (!hasSide(l, side)) {
        $('<div class="rmx-pdesc rmx-none">').text('Nothing written from ' + nameOf(front) + '\u2019s side yet.').appendTo($panel);
      } else {
        // The selected label's own description, or the general one when no label is selected
        var text = active ? active.description : rec.defaultDescription;
        if (text) $('<div class="rmx-pdesc">').text(text).appendTo($panel);
        else $('<div class="rmx-pdesc rmx-none">').text(active ? 'No specific notes for this tag yet.' : 'No description.').appendTo($panel);
      }

      if (animate) { void $panel[0].offsetWidth; $panel.addClass('rmx-swap'); }
    }

    function open(l, side) {
      if (!l) return;
      close(true);
      state.link = l;
      state.side = side === 'to' ? 'to' : 'from';
      state.tag = -1;
      state.all = false;
      // Reading only: if just the other person's side has been written, start there
      if (!h.isEditing() && !hasSide(l, 'from') && hasSide(l, 'to')) state.side = 'to';
      $panel = $('<div class="rmx-panel">');
      $panel.on('keydown', function (e) {
        if (e.key !== 'Escape') return;
        e.stopPropagation();                 // the map's own Escape handler must not close the panel as well
        if (!back()) close();
      });
      h.$stage.append($panel);
      draw(false);
      h.onSide(l, state.side);
    }

    // Escape / back: leave the "All tags" grid if it is open. Returns false when there was nothing to leave.
    function back() {
      if (!state.all) return false;
      state.all = false;
      draw(false);
      return true;
    }

    // Clicking the label of the relationship that is already open flips to the other person (when there is another side)
    function toggle() {
      if (!state.link) return false;
      if (!(h.isEditing() || (hasSide(state.link, 'from') && hasSide(state.link, 'to')))) return false;
      setSide(flip(state.side));
      return true;
    }

    return {
      open: open, setSide: setSide, close: close, toggle: toggle, back: back,
      link: function () { return state.link; },
      isOpen: function () { return !!$panel; },
      side: function () { return state.side; },
      el: function () { return $panel ? $panel[0] : null; }
    };
  };
})();