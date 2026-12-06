/* Animate the expanded article comment and reply placeholders. */
(function () {
  "use strict";

  var composerSelector = '[class*="InlineEntityFormWrapper_inline-entity-form-wrapper__"]';
  var editorSelector = '[contenteditable="true"], [contenteditable="plaintext-only"], textarea';
  var initialPrompt = "Share your thoughts…";
  var prompts = [
    initialPrompt,
    "“I like this page!”",
    "“Thanks for the update!”",
    "“I noticed something we could add.”",
    "“Has anyone else tried this?”",
    "“This helped me figure it out.”"
  ];
  var motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var active = new Map();
  var composing = new WeakSet();
  var editing = new WeakSet();

  function isNativePrompt(value) {
    return /^share your thoughts(?:\.{3}|…)$/i.test((value || "").trim());
  }

  function findPlaceholder(composer, editor) {
    var candidates = composer.querySelectorAll("[placeholder], [data-placeholder]");
    for (var element of candidates) {
      for (var attribute of ["placeholder", "data-placeholder"]) {
        var original = element.getAttribute(attribute);
        if (isNativePrompt(original)) {
          return {
            read: function () { return element.getAttribute(attribute); },
            write: function (value) { element.setAttribute(attribute, value); },
            original: original
          };
        }
      }
    }

    // Some editor versions render the placeholder as a separate visual label.
    var walker = document.createTreeWalker(composer, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      var node = walker.currentNode;
      if (isNativePrompt(node.nodeValue) && !editor.contains(node) &&
          node.parentElement.closest('[aria-hidden="true"], [class*="placeholder" i]')) {
        return {
          read: function () { return node.nodeValue; },
          write: function (value) { node.nodeValue = value; },
          original: node.nodeValue
        };
      }
    }
    return null;
  }

  function isEmpty(editor) {
    return editor.matches("textarea") ? !editor.value :
      !editor.textContent.trim() && !editor.querySelector("img, video, [contenteditable=false]");
  }

  function animate(comments, editor, placeholder) {
    var promptIndex = 0;
    var length = 0;
    var deleting = false;
    var lastValue = placeholder.original;
    var timer;
    var blinkTimer;
    var visibleText = "";
    var cursorVisible = true;

    function render() {
      lastValue = visibleText + (cursorVisible ? "▏" : "");
      placeholder.write(lastValue);
    }

    function stop() {
      clearTimeout(timer);
      clearInterval(blinkTimer);
      active.delete(editor);
      if (placeholder.read() === lastValue) {
        placeholder.write(placeholder.original);
      }
    }

    function tick() {
      if (motion.matches || !comments.contains(editor) ||
          !editor.matches(editorSelector) || !isEmpty(editor) || !editor.getClientRects().length ||
          placeholder.read() !== lastValue) {
        stop();
        return;
      }

      var prompt = prompts[promptIndex];
      visibleText = prompt.slice(0, length);
      render();
      var delay = deleting ? 30 : 55;
      if (!deleting && length === prompt.length) {
        deleting = true;
        delay = 1750;
      } else if (deleting && length === 0) {
        deleting = false;
        promptIndex = (promptIndex + 1) % prompts.length;
        delay = 300;
      }
      length += deleting ? -1 : 1;
      timer = setTimeout(tick, delay);
    }

    active.set(editor, stop);
    tick();
    if (active.has(editor)) {
      blinkTimer = setInterval(function () {
        if (placeholder.read() !== lastValue) {
          stop();
          return;
        }
        cursorVisible = !cursorVisible;
        render();
      }, 500);
    }
  }

  jQuery(function () {
    var comments = document.getElementById("articleComments");
    if (!comments) {
      return;
    }

    function scan() {
      active.forEach(function (stop, editor) {
        if (!comments.contains(editor) || !editor.matches(editorSelector) ||
            !editor.getClientRects().length) {
          stop();
        }
      });
      if (motion.matches) {
        return;
      }
      comments.querySelectorAll(editorSelector).forEach(function (editor) {
        var composer = editor.closest(composerSelector);
        if (!composer || active.has(editor) || composing.has(editor) || editing.has(editor) || !editor.getClientRects().length || !isEmpty(editor)) {
          return;
        }
        var placeholder = findPlaceholder(composer, editor);
        if (placeholder) {
          animate(comments, editor, placeholder);
        }
      });
    }

    function stopOnInput(event) {
      var editor = event.target.closest(editorSelector);
      if (editor) {
        if (event.type === "compositionstart") {
          composing.add(editor);
        }
        editing.add(editor);
        var stop = active.get(editor);
        if (stop) {
          stop();
        }
        setTimeout(function () {
          editing.delete(editor);
          scan();
        }, 0);
      }
    }

    comments.addEventListener("compositionend", function (event) {
      var editor = event.target.closest(editorSelector);
      if (editor) {
        composing.delete(editor);
        stopOnInput(event);
      }
    }, true);
    ["beforeinput", "input", "compositionstart"].forEach(function (eventName) {
      comments.addEventListener(eventName, stopOnInput, true);
    });
    motion.addEventListener("change", function () {
      if (motion.matches) {
        active.forEach(function (stop) { stop(); });
      }
    });
    new MutationObserver(scan).observe(comments, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["contenteditable", "hidden"]
    });
    comments.addEventListener("focusin", scan);
    scan();
  });
})();