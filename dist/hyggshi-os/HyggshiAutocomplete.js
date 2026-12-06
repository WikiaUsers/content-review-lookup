/* Copyright (C) 2026 Hyggshi (Nguyễn Minh Phúc)
 * Licensed under the GNU General Public License v3.0.
 * See https://www.gnu.org/licenses/gpl-3.0.html
 *
 * Hyggshi Autocomplete (CSS/JS) v1.0.0 - script
 * Styles live in MediaWiki:HyggshiAutocomplete.css
 *
 * Active only on edit pages of CSS and JavaScript pages
 * (for example MediaWiki:Common.css, MediaWiki:Common.js and user .css/.js pages).
 *
 * Optional config (put BEFORE the loader in Common.js):
 *   window.HyggshiAutocompleteConfig = {
 *       minChars: 2,
 *       maxItems: 8,
 *       acceptKeys: ["Tab", "Enter"],
 *       extraWords: ["--my-color", "myHelper"]
 *   };
 *
 * Shortcuts: Ctrl+Space opens suggestions, Up/Down move, Tab or Enter accept,
 * Esc closes.
 */
(function () {
    "use strict";

    var VERSION = "1.0.0";

    if (window.HyggshiAutocomplete) {
        return;
    }
    if (!window.mw || !mw.config) {
        return;
    }

    /* ---------- Page check ---------- */

    var action = mw.config.get("wgAction");
    if (action !== "edit" && action !== "submit") {
        return;
    }

    var contentModel = String(mw.config.get("wgPageContentModel") || "").toLowerCase();
    var pageName = String(mw.config.get("wgPageName") || "");
    var mode = null;

    if (contentModel === "css" || contentModel === "sanitized-css" || /\.css$/i.test(pageName)) {
        mode = "css";
    } else if (contentModel === "javascript" || /\.js$/i.test(pageName)) {
        mode = "js";
    }

    if (!mode) {
        return;
    }

    window.HyggshiAutocomplete = true;
    window.HyggshiAutocompleteVersion = VERSION;

    /* ---------- Config ---------- */

    var DEFAULTS = {
        minChars: 2,
        maxItems: 8,
        acceptKeys: ["Tab", "Enter"],
        extraWords: []
    };

    function merge(base, extra) {
        var out = {};
        var key;
        for (key in base) {
            if (Object.prototype.hasOwnProperty.call(base, key)) {
                out[key] = base[key];
            }
        }
        for (key in extra) {
            if (Object.prototype.hasOwnProperty.call(extra, key)) {
                out[key] = extra[key];
            }
        }
        return out;
    }

    var CONFIG = merge(DEFAULTS, window.HyggshiAutocompleteConfig || {});

    /* ---------- Dictionaries ----------
     * Snippet bodies use a single "|" as the cursor position.
     * JS suggestions intentionally stay ES5 (no let/const/async/arrow),
     * because Fandom's JavaScript parser only accepts ES5 syntax. */

    function words(text, kind) {
        var list = text.split(" ");
        var out = [];
        for (var i = 0; i < list.length; i++) {
            if (list[i]) {
                out.push({ t: list[i], k: kind });
            }
        }
        return out;
    }

    function withBody(text, kind, suffix) {
        var list = text.split(" ");
        var out = [];
        for (var i = 0; i < list.length; i++) {
            if (list[i]) {
                out.push({ t: list[i], k: kind, s: list[i] + suffix });
            }
        }
        return out;
    }

    function snippets(pairs) {
        var out = [];
        for (var i = 0; i < pairs.length; i++) {
            out.push({ t: pairs[i][0], k: "snippet", s: pairs[i][1] });
        }
        return out;
    }

    var CSS_PROPERTIES = words(
        "accent-color align-content align-items align-self animation animation-delay animation-direction " +
        "animation-duration animation-fill-mode animation-iteration-count animation-name animation-play-state " +
        "animation-timing-function appearance aspect-ratio backdrop-filter backface-visibility background " +
        "background-attachment background-blend-mode background-clip background-color background-image " +
        "background-origin background-position background-repeat background-size border border-bottom " +
        "border-bottom-color border-bottom-left-radius border-bottom-right-radius border-bottom-style " +
        "border-bottom-width border-collapse border-color border-left border-radius border-right " +
        "border-spacing border-style border-top border-top-left-radius border-top-right-radius " +
        "border-width bottom box-shadow box-sizing caret-color clip-path color column-gap columns content " +
        "cursor display filter flex flex-basis flex-direction flex-flow flex-grow flex-shrink flex-wrap " +
        "float font font-family font-size font-style font-variant font-weight gap grid grid-area " +
        "grid-auto-columns grid-auto-flow grid-auto-rows grid-column grid-gap grid-row grid-template " +
        "grid-template-areas grid-template-columns grid-template-rows height inset justify-content " +
        "justify-items justify-self left letter-spacing line-height list-style list-style-type margin " +
        "margin-bottom margin-left margin-right margin-top max-height max-width min-height min-width " +
        "mix-blend-mode object-fit object-position opacity order outline outline-offset overflow " +
        "overflow-wrap overflow-x overflow-y padding padding-bottom padding-left padding-right padding-top " +
        "place-content place-items pointer-events position resize right row-gap scroll-behavior text-align " +
        "text-decoration text-indent text-overflow text-shadow text-transform top transform transform-origin " +
        "transition transition-delay transition-duration transition-property transition-timing-function " +
        "user-select vertical-align visibility white-space width word-break word-wrap z-index",
        "property"
    );

    var CSS_VALUES = words(
        "auto none inherit initial unset revert block inline inline-block flex inline-flex grid inline-grid " +
        "contents hidden visible collapse absolute relative fixed sticky static center start end flex-start " +
        "flex-end space-between space-around space-evenly stretch baseline nowrap wrap wrap-reverse column " +
        "column-reverse row row-reverse bold bolder lighter normal italic oblique underline overline " +
        "line-through uppercase lowercase capitalize solid dashed dotted double groove ridge transparent " +
        "currentColor pointer default move text grab not-allowed cover contain no-repeat repeat repeat-x " +
        "repeat-y scroll border-box content-box ease ease-in ease-out ease-in-out linear infinite alternate " +
        "forwards both left right top bottom justify ellipsis break-word break-all pre pre-wrap monospace " +
        "sans-serif serif system-ui !important",
        "value"
    ).concat(withBody(
        "rgb rgba hsl hsla var calc url linear-gradient radial-gradient translate translateX translateY " +
        "rotate scale min max clamp attr",
        "value",
        "(|)"
    ));

    var CSS_AT_RULES = words("@charset @layer", "at-rule").concat(snippets([
        ["@media", "@media (max-width: 600px) {\n    |\n}"],
        ["@keyframes", "@keyframes | {\n    from {}\n    to {}\n}"],
        ["@font-face", "@font-face {\n    font-family: \"|\";\n    src: url(\"\");\n}"],
        ["@import", "@import url(\"|\");"],
        ["@supports", "@supports (|) {\n    \n}"]
    ]));

    var CSS_PSEUDOS = words(
        ":hover :focus :focus-visible :active :visited :link :first-child :last-child :only-child :root " +
        ":empty :checked :disabled :enabled :target ::before ::after ::first-line ::first-letter " +
        "::placeholder ::selection ::marker ::backdrop",
        "pseudo"
    ).concat(withBody(":nth-child :nth-of-type :not :is :where :has", "pseudo", "(|)"));

    var JS_KEYWORDS = words(
        "break case catch continue debugger default delete do else finally for function if in instanceof " +
        "new return switch this throw try typeof var void while with null undefined true false NaN Infinity " +
        "window document console localStorage sessionStorage location navigator JSON Math Date Array Object " +
        "String Number Boolean RegExp Error Promise XMLHttpRequest jQuery mw",
        "keyword"
    );

    var JS_API = withBody(
        "mw.config.get mw.util.addCSS mw.util.wikiScript mw.util.getUrl mw.loader.load mw.hook mw.notify " +
        "mw.message mw.log importArticle importScript importStylesheet",
        "api",
        "(\"|\")"
    ).concat(withBody(
        "document.getElementById document.querySelector document.createElement document.addEventListener " +
        "document.removeEventListener window.addEventListener console.log console.warn console.error " +
        "localStorage.getItem localStorage.setItem localStorage.removeItem sessionStorage.getItem " +
        "sessionStorage.setItem",
        "api",
        "(\"|\")"
    )).concat(withBody(
        "document.querySelectorAll setTimeout setInterval clearTimeout clearInterval JSON.stringify " +
        "JSON.parse Object.keys Array.isArray fetch parseInt parseFloat encodeURIComponent decodeURIComponent " +
        "mw.loader.using mw.hook",
        "api",
        "(|)"
    )).concat(withBody("mw.user.getName mw.user.isAnon", "api", "()")).concat([
        { t: "mw.Api", k: "api", s: "new mw.Api()" },
        { t: "mw.loader.using", k: "api", s: "mw.loader.using([\"|\"])" }
    ]).concat(snippets([
        ["iife", "(function () {\n    \"use strict\";\n    |\n})();"],
        ["hook", "mw.hook(\"wikipage.content\").add(function ($content) {\n    |\n});"],
        ["onready", "mw.loader.using([\"mediawiki.util\"]).then(function () {\n    |\n});"],
        ["trycatch", "try {\n    |\n} catch (error) {\n    console.error(error);\n}"],
        ["forloop", "for (var i = 0; i < |.length; i++) {\n    \n}"],
        ["fn", "function |() {\n    \n}"],
        ["importarticles", "importArticles({\n    type: \"script\",\n    articles: [\"|\"]\n});"]
    ]));

    function extraItems() {
        var out = [];
        var list = CONFIG.extraWords || [];
        for (var i = 0; i < list.length; i++) {
            out.push({ t: String(list[i]), k: "custom" });
        }
        return out;
    }

    function poolFor(ctx) {
        var extra = extraItems();
        if (ctx.kind === "property") { return CSS_PROPERTIES.concat(extra); }
        if (ctx.kind === "value") { return CSS_VALUES.concat(extra); }
        if (ctx.kind === "at") { return CSS_AT_RULES; }
        if (ctx.kind === "pseudo") { return CSS_PSEUDOS; }
        return JS_API.concat(JS_KEYWORDS, extra);
    }

    var KIND_LABELS = {
        property: "property",
        value: "value",
        "at-rule": "at-rule",
        pseudo: "pseudo",
        keyword: "keyword",
        api: "api",
        snippet: "snippet",
        custom: "custom"
    };

    /* ---------- Context detection ---------- */

    var CONTAINER_AT_RULE = /^@(media|supports|layer|container|document|(-webkit-|-moz-)?keyframes)\b/i;

    function cssContext(before) {
        if (before.lastIndexOf("/*") > before.lastIndexOf("*/")) {
            return null; // inside a comment
        }

        var clean = before.replace(/\/\*[\s\S]*?\*\//g, "");
        var stack = [];
        var boundary = 0;
        var i;
        var c;

        for (i = 0; i < clean.length; i++) {
            c = clean.charAt(i);
            if (c === "{") {
                stack.push(clean.slice(boundary, i).replace(/^\s+|\s+$/g, ""));
                boundary = i + 1;
            } else if (c === "}") {
                stack.pop();
                boundary = i + 1;
            } else if (c === ";") {
                boundary = i + 1;
            }
        }

        var segment = clean.slice(boundary);
        var inDeclarations = stack.length > 0 &&
            !CONTAINER_AT_RULE.test(stack[stack.length - 1]);
        var m;

        m = /(?:^|\s)(@[\w\-]*)$/.exec(segment);
        if (m) {
            return { kind: "at", prefix: m[1] };
        }

        if (!inDeclarations) {
            m = /(::?[\w\-]*)$/.exec(segment);
            return m ? { kind: "pseudo", prefix: m[1] } : null;
        }

        if (segment.indexOf(":") === -1) {
            m = /^\s*([A-Za-z\-]?[\w\-]*)$/.exec(segment);
            return m ? { kind: "property", prefix: m[1] } : null;
        }

        m = /([A-Za-z!\-]?[\w\-]*)$/.exec(segment);
        return m ? { kind: "value", prefix: m[1] } : null;
    }

    /** 0 = code, 1 = single quote, 2 = double quote, 3 = line comment, 4 = block comment */
    function jsState(text) {
        var state = 0;
        var n = text.length;
        var c;
        var d;

        for (var i = 0; i < n; i++) {
            c = text.charAt(i);
            d = text.charAt(i + 1);

            if (state === 0) {
                if (c === "'") {
                    state = 1;
                } else if (c === "\"") {
                    state = 2;
                } else if (c === "/" && d === "/") {
                    state = 3;
                    i++;
                } else if (c === "/" && d === "*") {
                    state = 4;
                    i++;
                }
            } else if (state === 1 || state === 2) {
                if (c === "\\") {
                    i++;
                } else if ((state === 1 && c === "'") || (state === 2 && c === "\"") || c === "\n") {
                    state = 0;
                }
            } else if (state === 3) {
                if (c === "\n") {
                    state = 0;
                }
            } else if (state === 4) {
                if (c === "*" && d === "/") {
                    state = 0;
                    i++;
                }
            }
        }

        return state;
    }

    function jsContext(before) {
        if (jsState(before) !== 0) {
            return null;
        }

        var m = /([A-Za-z_$][\w$]*(?:\.[\w$]*)*)$/.exec(before);
        if (!m) {
            return { kind: "js", prefix: "" };
        }

        // Member access on an unknown object (e.g. "foo().th"): no suggestions.
        if (m.index > 0 && before.charAt(m.index - 1) === ".") {
            return null;
        }

        return { kind: "js", prefix: m[1] };
    }

    /* ---------- Ranking ---------- */

    function rank(items, prefix, max) {
        var p = prefix.toLowerCase();
        var starts = [];
        var contains = [];
        var i;
        var t;
        var at;

        for (i = 0; i < items.length; i++) {
            t = items[i].t.toLowerCase();
            at = t.indexOf(p);
            if (at === 0) {
                starts.push(items[i]);
            } else if (at > 0) {
                contains.push({ item: items[i], at: at });
            }
        }

        starts.sort(function (a, b) {
            return a.t.length - b.t.length || (a.t < b.t ? -1 : a.t > b.t ? 1 : 0);
        });
        contains.sort(function (a, b) {
            return a.at - b.at || (a.item.t < b.item.t ? -1 : 1);
        });

        var out = starts;
        for (i = 0; i < contains.length; i++) {
            out.push(contains[i].item);
        }
        return out.slice(0, max);
    }

    /* ---------- Caret position ---------- */

    var MIRROR_PROPS = [
        "boxSizing", "width", "height", "overflowX", "overflowY",
        "borderTopWidth", "borderRightWidth", "borderBottomWidth", "borderLeftWidth",
        "paddingTop", "paddingRight", "paddingBottom", "paddingLeft",
        "fontStyle", "fontVariant", "fontWeight", "fontStretch", "fontSize", "fontFamily",
        "lineHeight", "textAlign", "textTransform", "textIndent", "letterSpacing",
        "wordSpacing", "tabSize"
    ];

    function caretCoords(textarea, position) {
        var style = window.getComputedStyle(textarea);
        var mirror = document.createElement("div");
        var i;

        for (i = 0; i < MIRROR_PROPS.length; i++) {
            mirror.style[MIRROR_PROPS[i]] = style[MIRROR_PROPS[i]];
        }
        mirror.style.position = "absolute";
        mirror.style.visibility = "hidden";
        mirror.style.top = "0";
        mirror.style.left = "-9999px";
        mirror.style.whiteSpace = "pre-wrap";
        mirror.style.wordWrap = "break-word";
        mirror.textContent = textarea.value.substring(0, position);

        var marker = document.createElement("span");
        marker.textContent = textarea.value.substring(position) || ".";
        mirror.appendChild(marker);
        document.body.appendChild(mirror);

        var rect = textarea.getBoundingClientRect();
        var lineHeight = parseFloat(style.lineHeight) || (parseFloat(style.fontSize) || 13) * 1.4;
        var coords = {
            left: rect.left + marker.offsetLeft - textarea.scrollLeft,
            top: rect.top + marker.offsetTop - textarea.scrollTop,
            height: lineHeight
        };

        document.body.removeChild(mirror);
        return coords;
    }

    /* ---------- State ---------- */

    var state = {
        ta: null,
        list: null,
        open: false,
        items: [],
        index: 0,
        start: 0,
        ignoreInput: false
    };

    var listeners = [];
    var destroyed = false;
    var bootTimer = null;
    var aceReady = false;

    function listen(target, type, handler, options) {
        target.addEventListener(type, handler, options);
        listeners.push({ target: target, type: type, handler: handler, options: options });
    }

    /* ---------- List UI ---------- */

    function ensureList() {
        if (state.list) {
            return state.list;
        }

        var ul = document.createElement("ul");
        ul.className = "hsi-ac-list";
        ul.id = "hsi-ac-list";
        ul.setAttribute("role", "listbox");
        ul.style.display = "none";
        document.body.appendChild(ul);

        ul.addEventListener("mousedown", function (event) {
            event.preventDefault();
            var li = event.target && event.target.closest ? event.target.closest("li") : null;
            if (li && li.hasAttribute("data-index")) {
                choose(parseInt(li.getAttribute("data-index"), 10));
            }
        });

        state.list = ul;
        return ul;
    }

    function render() {
        var ul = ensureList();
        while (ul.firstChild) {
            ul.removeChild(ul.firstChild);
        }

        for (var i = 0; i < state.items.length; i++) {
            var item = state.items[i];
            var li = document.createElement("li");
            li.id = "hsi-ac-opt-" + i;
            li.className = "hsi-ac-item" + (i === state.index ? " hsi-ac-selected" : "");
            li.setAttribute("role", "option");
            li.setAttribute("aria-selected", i === state.index ? "true" : "false");
            li.setAttribute("data-index", String(i));

            var text = document.createElement("span");
            text.className = "hsi-ac-text";
            text.textContent = item.t;

            var kind = document.createElement("span");
            kind.className = "hsi-ac-kind";
            kind.textContent = KIND_LABELS[item.k] || item.k;

            li.appendChild(text);
            li.appendChild(kind);
            ul.appendChild(li);
        }

        ul.style.display = "block";
        state.open = true;

        if (state.ta) {
            state.ta.setAttribute("aria-expanded", "true");
            state.ta.setAttribute("aria-activedescendant", "hsi-ac-opt-" + state.index);
        }
    }

    function position() {
        var ul = state.list;
        if (!ul || !state.ta) {
            return;
        }

        var coords = caretCoords(state.ta, state.start);
        var margin = 8;
        var width = ul.offsetWidth || 240;
        var height = ul.offsetHeight || 120;
        var left = coords.left;
        var top = coords.top + coords.height + 2;

        if (left + width > window.innerWidth - margin) {
            left = window.innerWidth - width - margin;
        }
        if (left < margin) {
            left = margin;
        }
        if (top + height > window.innerHeight - margin) {
            top = coords.top - height - 2;
        }
        if (top < margin) {
            top = margin;
        }

        ul.style.left = left + "px";
        ul.style.top = top + "px";
    }

    function close() {
        if (state.list) {
            state.list.style.display = "none";
        }
        if (state.ta) {
            state.ta.setAttribute("aria-expanded", "false");
            state.ta.removeAttribute("aria-activedescendant");
        }
        state.open = false;
        state.items = [];
    }

    function select(index) {
        var count = state.items.length;
        if (!count) {
            return;
        }

        state.index = (index + count) % count;

        var nodes = state.list.children;
        for (var i = 0; i < nodes.length; i++) {
            var active = i === state.index;
            if (active) {
                nodes[i].classList.add("hsi-ac-selected");
            } else {
                nodes[i].classList.remove("hsi-ac-selected");
            }
            nodes[i].setAttribute("aria-selected", active ? "true" : "false");
        }

        state.ta.setAttribute("aria-activedescendant", "hsi-ac-opt-" + state.index);

        var current = nodes[state.index];
        if (current && current.scrollIntoView) {
            current.scrollIntoView({ block: "nearest" });
        }
    }

    /* ---------- Update / choose ---------- */

    function update(forced) {
        var ta = state.ta;
        if (!ta || ta.selectionStart !== ta.selectionEnd) {
            close();
            return;
        }

        var caret = ta.selectionStart;
        var before = ta.value.slice(0, caret);
        var ctx = mode === "css" ? cssContext(before) : jsContext(before);

        if (!ctx || (!forced && ctx.prefix.length < CONFIG.minChars)) {
            close();
            return;
        }

        var matches = rank(poolFor(ctx), ctx.prefix, CONFIG.maxItems);

        // Nothing to add when the word is already complete, except properties
        // (accepting adds ": ;") and items that expand into a snippet or call.
        if (!matches.length ||
            (matches.length === 1 && matches[0].t === ctx.prefix &&
                ctx.kind !== "property" && !matches[0].s)) {
            close();
            return;
        }

        state.items = matches;
        state.index = 0;
        state.start = caret - ctx.prefix.length;

        render();
        position();
    }

    function choose(index) {
        var item = state.items[index];
        var ta = state.ta;
        if (!item || !ta) {
            return;
        }

        var start = state.start;
        var end = ta.selectionStart;
        var body = item.s || item.t;

        if (!item.s && item.k === "property") {
            var after = ta.value.slice(end, end + 40);
            if (!/^\s*:/.test(after)) {
                body = item.t + ": |;";
            }
        }

        // Keep the current line's indentation for multi-line snippets.
        var lineStart = ta.value.lastIndexOf("\n", start - 1) + 1;
        var indent = /^[ \t]*/.exec(ta.value.slice(lineStart, start))[0];
        body = body.replace(/\n/g, "\n" + indent);

        var marker = body.indexOf("|");
        var text = marker === -1 ? body : body.replace("|", "");
        var caret = start + (marker === -1 ? text.length : marker);

        state.ignoreInput = true;
        ta.focus();
        ta.setSelectionRange(start, end);

        var done = false;
        try {
            done = document.execCommand("insertText", false, text);
        } catch (error) {
            done = false;
        }

        if (!done) {
            ta.setRangeText(text, start, end, "end");
            ta.dispatchEvent(new Event("input", { bubbles: true }));
        }

        ta.setSelectionRange(caret, caret);
        state.ignoreInput = false;
        close();
    }

    /* ---------- Textarea events ---------- */

    function onInput() {
        if (state.ignoreInput) {
            return;
        }
        update(false);
    }

    function onKeyDown(event) {
        if (event.ctrlKey && (event.key === " " || event.code === "Space")) {
            event.preventDefault();
            update(true);
            return;
        }

        if (!state.open) {
            return;
        }

        switch (event.key) {
            case "ArrowDown":
                event.preventDefault();
                select(state.index + 1);
                break;
            case "ArrowUp":
                event.preventDefault();
                select(state.index - 1);
                break;
            case "Enter":
            case "Tab":
                if (!event.shiftKey && CONFIG.acceptKeys.indexOf(event.key) !== -1) {
                    event.preventDefault();
                    choose(state.index);
                } else {
                    close();
                }
                break;
            case "Escape":
                event.preventDefault();
                event.stopPropagation();
                close();
                break;
            case "ArrowLeft":
            case "ArrowRight":
            case "Home":
            case "End":
            case "PageUp":
            case "PageDown":
                close();
                break;
        }
    }

    function attachTextarea() {
        var ta = document.getElementById("wpTextbox1");
        if (!ta || ta.getAttribute("data-hsi-ac")) {
            return false;
        }

        ta.setAttribute("data-hsi-ac", "1");
        ta.setAttribute("aria-autocomplete", "list");
        ta.setAttribute("aria-controls", "hsi-ac-list");
        ta.setAttribute("aria-expanded", "false");
        state.ta = ta;

        listen(ta, "input", onInput);
        listen(ta, "keydown", onKeyDown);
        listen(ta, "blur", close);
        listen(ta, "click", close);
        listen(ta, "scroll", close);
        listen(window, "resize", close);

        return true;
    }

    /* ---------- Optional: Ace editor (best effort) ---------- */

    function allItemsForAce() {
        var list = [];
        var pools = mode === "css"
            ? [CSS_PROPERTIES, CSS_VALUES, CSS_AT_RULES, CSS_PSEUDOS]
            : [JS_API, JS_KEYWORDS];

        for (var i = 0; i < pools.length; i++) {
            list = list.concat(pools[i]);
        }
        return list.concat(extraItems());
    }

    function setupAce() {
        if (aceReady || !window.ace || !window.ace.require) {
            return aceReady;
        }

        var node = document.querySelector(".ace_editor");
        if (!node || !node.env || !node.env.editor) {
            return false;
        }

        try {
            var tools = window.ace.require("ace/ext/language_tools");
            var editor = node.env.editor;
            var items = allItemsForAce();

            editor.setOptions({
                enableBasicAutocompletion: true,
                enableLiveAutocompletion: true
            });

            tools.addCompleter({
                getCompletions: function (ed, session, pos, prefix, callback) {
                    var out = [];
                    for (var i = 0; i < items.length; i++) {
                        out.push({
                            caption: items[i].t,
                            value: items[i].t,
                            meta: KIND_LABELS[items[i].k] || items[i].k,
                            score: 1000
                        });
                    }
                    callback(null, out);
                }
            });

            aceReady = true;
        } catch (error) {
            aceReady = false;
        }

        return aceReady;
    }

    /* ---------- Init / destroy ---------- */

    function destroy() {
        if (destroyed) {
            return;
        }
        destroyed = true;

        clearTimeout(bootTimer);

        for (var i = 0; i < listeners.length; i++) {
            var item = listeners[i];
            item.target.removeEventListener(item.type, item.handler, item.options);
        }
        listeners = [];

        if (state.ta) {
            state.ta.removeAttribute("data-hsi-ac");
            state.ta.removeAttribute("aria-autocomplete");
            state.ta.removeAttribute("aria-controls");
            state.ta.removeAttribute("aria-expanded");
            state.ta.removeAttribute("aria-activedescendant");
        }
        if (state.list && state.list.parentNode) {
            state.list.parentNode.removeChild(state.list);
        }

        state.ta = null;
        state.list = null;
        state.open = false;

        window.HyggshiAutocomplete = false;
        window.HyggshiAutocompleteAPI = undefined;

        console.log("[Hyggshi Autocomplete] Destroyed");
    }

    function boot(attempt) {
        if (destroyed) {
            return;
        }

        var textareaDone = attachTextarea() || !!state.ta;
        var aceDone = setupAce();

        if (attempt === 0) {
            console.log("[Hyggshi Autocomplete] Initialized successfully (v" + VERSION + ", " + mode + " mode)");
        }

        // The editor can appear late: retry for a few seconds.
        if ((!textareaDone || !aceDone) && attempt < 20) {
            bootTimer = setTimeout(function () {
                boot(attempt + 1);
            }, 500);
        }
    }

    window.HyggshiAutocompleteAPI = {
        version: VERSION,
        mode: mode,
        config: CONFIG,
        trigger: function () {
            update(true);
        },
        destroy: destroy
    };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", function () {
            boot(0);
        }, { once: true });
    } else {
        boot(0);
    }
})();