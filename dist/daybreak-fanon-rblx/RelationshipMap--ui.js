/*
 * RelationshipMap / ui.js
 * Dialogs and small form widgets (add/edit item modal, confirm modal, color picker, upload button).
 * Usage: var ui = RelMap.ui({ $stage: $stage, uploadImage: store.uploadImage });
 */
(function () {
  var RM = window.RelMap = window.RelMap || {};
  var C = RM.C, U = RM.utils;

  RM.ui = function (deps) {
    var $stage = deps.$stage, uploadImage = deps.uploadImage;

    // Single-row swatch strip + custom color dot
    function compactColorControl(value, fallback) {
      var current = U.validColor(value) || fallback;
      var $wrap = $('<div class="rmx-color-row">');
      var $native = $('<input type="color" title="Custom color">').val(current);
      var $customDot = $('<label class="rmx-swatch rmx-custom-dot" title="Pick custom color">+</label>').append($native);

      function syncActive(col) {
        col = col.toLowerCase();
        $wrap.find('.rmx-swatch').removeClass('rmx-active');
        var $match = $wrap.find('.rmx-swatch[data-c="' + col + '"]');
        if ($match.length) $match.addClass('rmx-active');
        else $customDot.addClass('rmx-active').css('background', col);
      }

      C.SWATCHES.forEach(function (c) {
        $('<button type="button" class="rmx-swatch">')
          .attr('data-c', c)
          .css('background', c)
          .on('click', function () { $native.val(c).trigger('input'); })
          .appendTo($wrap);
      });

      $native.on('input', function () { syncActive($native.val()); });
      $wrap.append($customDot);
      syncActive(current);
      return { $el: $wrap, $input: $native };
    }

    // Upload button that sits inside the file-name input
    function inlineUploadButton($input, $note) {
      var $file = $('<input type="file" accept="image/*">').hide();
      var $btn = $('<button type="button" class="rmx-in-btn" title="Upload an image" aria-label="Upload an image">').html(U.icon('upload'))
        .on('click', function () { $file.click(); });

      $file.on('change', function () {
        var file = this.files && this.files[0], $submit = $btn.closest('form').find('[type=submit]');
        this.value = '';
        if (!file) return;
        $note.text('Uploading\u2026').show();
        $submit.prop('disabled', true);
        uploadImage(file).then(function (name) {
          $input.val(name);
          $note.text('Uploaded: ' + name);
        }, function (reason) {
          $note.text('Failed: ' + reason);
        }).then(function () { $submit.prop('disabled', false); });
      });

      return $('<span>').append($btn, $file);
    }

    // Two fields only: name and image. Shape and color live on the item menu.
    function nodeModal(title, initial, okLabel) {
      return new Promise(function (resolve) {
        var $m = $('<div class="rmx-modal"><form class="rmx-form"></form></div>'), $f = $m.find('form');
        function close(val) { $m.remove(); resolve(val); }

        var $name = $('<input type="text" placeholder="Name" aria-label="Name" maxlength="80">').val(initial.name || '');
        $('<div class="rmx-field">').append($('<div class="rmx-input-wrap">').append($name)).appendTo($f);

        var $img = $('<input type="text" placeholder="Image: file name, or upload" aria-label="Image">').val(initial.image || '');
        var $note = $('<div class="rmx-note">');
        var $wrap = $('<div class="rmx-input-wrap rmx-has-btn">').append($img, inlineUploadButton($img, $note));
        var $imgField = $('<div class="rmx-field">').append($wrap, $note).appendTo($f);
        if (initial.shape === 'box') $imgField.hide(); // a box only has text

        $('<div class="rmx-row">').appendTo($f)
          .append($('<button type="button" class="rmx-ghost">Cancel</button>').on('click', function () { close(null); }))
          .append($('<button type="submit" class="rmx-primary">').text(okLabel || 'OK'));

        $f.on('submit', function (e) {
          e.preventDefault();
          close({
            name: $name.val().trim(),
            image: $img.val().trim().replace(/^(file|image):\s*/i, '').replace(/ /g, '_')
          });
        });
        $m.on('keydown', function (e) { if (e.key === 'Escape') { e.stopPropagation(); close(null); } });
        $stage.append($m);
        $name.focus();
      });
    }

    function confirmModal(title, text, okLabel) {
      return new Promise(function (resolve) {
        var $m = $('<div class="rmx-modal"><form class="rmx-form"></form></div>'), $f = $m.find('form');
        function close(v) { $m.remove(); resolve(v); }
        $f.append($('<div class="rmx-title" style="margin-bottom:8px">').text(title));
        $f.append($('<p style="font-size:13px;line-height:1.5;color:#c8c8e8;margin:0">').text(text));
        $('<div class="rmx-row">').appendTo($f)
          .append($('<button type="button" class="rmx-ghost">Cancel</button>').on('click', function () { close(false); }))
          .append($('<button type="submit" class="rmx-primary">').text(okLabel || 'OK'));
        $f.on('submit', function (e) { e.preventDefault(); close(true); });
        $m.on('keydown', function (e) { if (e.key === 'Escape') { e.stopPropagation(); close(false); } });
        $stage.append($m);
        $f.find('[type=submit]').focus();
      });
    }

    return { nodeModal: nodeModal, confirmModal: confirmModal, colorControl: compactColorControl };
  };
})();