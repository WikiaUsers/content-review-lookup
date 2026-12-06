/* Copyright (C) 2026 Hyggshi (Nguyễn Minh Phúc)
 * Licensed under the GNU General Public License v3.0.
 * See https://www.gnu.org/licenses/gpl-3.0.html
 *
 * Hyggshi WikiCodeLint v1.0.0
 * Lints CSS and JavaScript on MediaWiki/Fandom edit pages: syntax structure,
 * ES5 compatibility, undeclared variables, with line and column positions.
 * ES5 syntax only (Fandom's JS parser rejects newer syntax).
 *
 * The checks are fast heuristics, not a full parser. A clean result does not
 * guarantee that Fandom will accept the file, and some warnings can be false
 * positives (for example variables defined by another script).
 */
(function () {
    "use strict";

    if (window.HyggshiWikiCodeLint) { return; }

    var VERSION = "1.0.0";

    var DEFAULTS = {
        es5: true,               // report ES6+ syntax as errors
        checkUndeclared: true,   // report identifiers that are never declared
        checkRuntimeApis: true,  // warn about ES6+ runtime methods (Object.assign, .includes...)
        globals: [],             // extra known global names
        debounceMs: 400,
        maxIssues: 200
    };

    function merge(base, extra) {
        var out = {}, k;
        for (k in base) { if (Object.prototype.hasOwnProperty.call(base, k)) { out[k] = base[k]; } }
        if (extra) { for (k in extra) { if (Object.prototype.hasOwnProperty.call(extra, k)) { out[k] = extra[k]; } } }
        return out;
    }

    var CONFIG = merge(DEFAULTS, window.HyggshiWikiCodeLintConfig);

    /* ====================================================================
     * Shared helpers
     * ==================================================================== */

    function makeLocator(src) {
        var starts = [0], i;
        for (i = 0; i < src.length; i++) { if (src.charAt(i) === "\n") { starts.push(i + 1); } }
        return function (offset) {
            var lo = 0, hi = starts.length - 1;
            while (lo < hi) {
                var mid = (lo + hi + 1) >> 1;
                if (starts[mid] <= offset) { lo = mid; } else { hi = mid - 1; }
            }
            return { line: lo + 1, col: offset - starts[lo] + 1 };
        };
    }

    function Reporter(src) {
        this.loc = makeLocator(src);
        this.issues = [];
    }
    Reporter.prototype.add = function (severity, offset, length, message, rule) {
        if (this.issues.length >= CONFIG.maxIssues) { return; }
        var p = this.loc(offset);
        this.issues.push({
            severity: severity, line: p.line, col: p.col, offset: offset,
            length: length || 1, message: message, rule: rule || ""
        });
    };

    function sortIssues(list) {
        list.sort(function (a, b) { return a.offset - b.offset; });
        return list;
    }

    /* ====================================================================
     * JavaScript linting
     * ==================================================================== */

    var KEYWORDS = {};
    ("break case catch continue debugger default delete do else finally for function if in " +
     "instanceof new return switch this throw try typeof var void while with true false null " +
     "let const class extends super static yield enum import export await async arguments " +
     "undefined NaN Infinity").split(" ").forEach(function (w) { KEYWORDS[w] = true; });

    var KNOWN_GLOBALS = {};
    ("window document navigator location history console screen self top parent frames " +
     "mw mediaWiki $ jQuery OO importArticles importArticle importScript importStylesheet " +
     "importScriptURI importStylesheetURI dev fandom wgPageName wgAction " +
     "Array Object String Number Boolean Date Math JSON RegExp Error TypeError RangeError " +
     "SyntaxError ReferenceError EvalError URIError Function Symbol Promise Map Set WeakMap WeakSet " +
     "parseInt parseFloat isNaN isFinite encodeURIComponent decodeURIComponent encodeURI decodeURI " +
     "escape unescape setTimeout clearTimeout setInterval clearInterval requestAnimationFrame " +
     "cancelAnimationFrame requestIdleCallback XMLHttpRequest FormData Blob File FileReader " +
     "localStorage sessionStorage alert confirm prompt fetch Headers Request Response URL URLSearchParams " +
     "Element Node NodeList HTMLElement Event CustomEvent KeyboardEvent MouseEvent MutationObserver " +
     "IntersectionObserver ResizeObserver DOMParser Image Option Audio performance crypto " +
     "getComputedStyle matchMedia addEventListener removeEventListener dispatchEvent " +
     "require module exports define globalThis ArrayBuffer Uint8Array Int32Array Float32Array DataView " +
     "TextEncoder TextDecoder AbortController atob btoa structuredClone queueMicrotask").split(" ")
        .forEach(function (w) { KNOWN_GLOBALS[w] = true; });

    var PUNCT = [
        ">>>=", "...", "===", "!==", "**=", "<<=", ">>=", ">>>", "&&=", "||=", "??=",
        "=>", "==", "!=", "<=", ">=", "&&", "||", "??", "?.", "++", "--", "+=", "-=", "*=", "/=",
        "%=", "&=", "|=", "^=", "<<", ">>", "**"
    ];

    var ES6_RUNTIME = [
        [/\bObject\.(assign|entries|values|fromEntries|is)\s*\(/g, "Object.$1"],
        [/\bArray\.(from|of)\s*\(/g, "Array.$1"],
        [/\.(includes|startsWith|endsWith|repeat|padStart|padEnd|findIndex|find|flatMap|flat)\s*\(/g, ".$1()"],
        [/\bNumber\.(isNaN|isInteger|isFinite)\s*\(/g, "Number.$1"],
        [/\bnew\s+(Map|Set|WeakMap|WeakSet|Symbol)\b/g, "new $1"]
    ];

    function isIdentStart(c) { return /[A-Za-z_$ -�]/.test(c); }
    function isIdentPart(c) { return /[A-Za-z0-9_$ -�]/.test(c); }

    // Whether a "/" at this point starts a regular expression literal.
    function regexAllowed(prev) {
        if (!prev) { return true; }
        if (prev.type === "num" || prev.type === "str" || prev.type === "tpl" || prev.type === "regex") { return false; }
        if (prev.type === "ident") {
            return /^(return|typeof|instanceof|in|of|new|delete|void|throw|case|do|else|yield|await)$/.test(prev.value);
        }
        return !(prev.value === ")" || prev.value === "]" || prev.value === "}");
    }

    function tokenizeJs(src, rep) {
        var tokens = [], i = 0, n = src.length, prev = null;

        function push(type, value, start) {
            var t = { type: type, value: value, start: start, end: start + value.length };
            tokens.push(t);
            prev = t;
        }

        while (i < n) {
            var c = src.charAt(i), d = src.charAt(i + 1), start = i;

            if (/\s/.test(c)) { i++; continue; }

            if (c === "/" && d === "/") {
                while (i < n && src.charAt(i) !== "\n") { i++; }
                continue;
            }
            if (c === "/" && d === "*") {
                var close = src.indexOf("*/", i + 2);
                if (close === -1) {
                    rep.add("error", start, 2, "Unclosed comment (missing */)", "syntax");
                    i = n;
                } else { i = close + 2; }
                continue;
            }
            if (c === '"' || c === "'") {
                i++;
                var closed = false;
                while (i < n) {
                    var ch = src.charAt(i);
                    if (ch === "\\") { i += 2; continue; }
                    if (ch === c) { i++; closed = true; break; }
                    if (ch === "\n") { break; }
                    i++;
                }
                if (!closed) { rep.add("error", start, 1, "Unterminated string literal", "syntax"); }
                push("str", src.substring(start, Math.min(i, n)), start);
                continue;
            }
            if (c === "`") {
                i++;
                while (i < n && src.charAt(i) !== "`") { if (src.charAt(i) === "\\") { i++; } i++; }
                i++;
                push("tpl", src.substring(start, Math.min(i, n)), start);
                continue;
            }
            if (c === "/" && regexAllowed(prev)) {
                i++;
                var inClass = false, rclosed = false;
                while (i < n) {
                    var rc = src.charAt(i);
                    if (rc === "\\") { i += 2; continue; }
                    if (rc === "\n") { break; }
                    if (rc === "[") { inClass = true; } else if (rc === "]") { inClass = false; }
                    else if (rc === "/" && !inClass) { i++; rclosed = true; break; }
                    i++;
                }
                if (rclosed) {
                    while (i < n && isIdentPart(src.charAt(i))) { i++; }
                    push("regex", src.substring(start, i), start);
                    continue;
                }
                i = start; // not a regex after all: treat as the division operator
            }
            if (/[0-9]/.test(c) || (c === "." && /[0-9]/.test(d))) {
                i++;
                while (i < n && /[0-9A-Za-z_.]/.test(src.charAt(i))) {
                    if ((src.charAt(i) === "e" || src.charAt(i) === "E") && /[+-]/.test(src.charAt(i + 1))) { i++; }
                    i++;
                }
                push("num", src.substring(start, i), start);
                continue;
            }
            if (isIdentStart(c)) {
                while (i < n && isIdentPart(src.charAt(i))) { i++; }
                push("ident", src.substring(start, i), start);
                continue;
            }

            var matched = null, p;
            for (p = 0; p < PUNCT.length; p++) {
                if (src.substr(i, PUNCT[p].length) === PUNCT[p]) { matched = PUNCT[p]; break; }
            }
            if (!matched) { matched = c; }
            i += matched.length;
            push("punct", matched, start);
        }
        return tokens;
    }

    function matchingParen(tokens, openIndex) {
        var depth = 0, j;
        for (j = openIndex; j < tokens.length; j++) {
            if (tokens[j].type !== "punct") { continue; }
            if (tokens[j].value === "(") { depth++; }
            else if (tokens[j].value === ")") { depth--; if (depth === 0) { return j; } }
        }
        return -1;
    }

    function checkBalance(tokens, rep) {
        var stack = [], pairs = { ")": "(", "]": "[", "}": "{" }, j, t;
        for (j = 0; j < tokens.length; j++) {
            t = tokens[j];
            if (t.type !== "punct") { continue; }
            if (t.value === "(" || t.value === "[" || t.value === "{") {
                stack.push(t);
            } else if (pairs[t.value]) {
                var top = stack.pop();
                if (!top) {
                    rep.add("error", t.start, 1, "Unexpected '" + t.value + "' (nothing to close)", "syntax");
                } else if (top.value !== pairs[t.value]) {
                    rep.add("error", t.start, 1,
                        "Unexpected '" + t.value + "': expected the match for '" + top.value + "' opened on line " +
                        rep.loc(top.start).line, "syntax");
                    stack.push(top);
                }
            }
        }
        for (j = 0; j < stack.length; j++) {
            rep.add("error", stack[j].start, 1, "Unclosed '" + stack[j].value + "'", "syntax");
        }
    }

    function checkEs5(tokens, rep) {
        var j, t, next, prev;
        for (j = 0; j < tokens.length; j++) {
            t = tokens[j];
            next = tokens[j + 1];
            prev = tokens[j - 1];
            var afterDot = prev && prev.type === "punct" && prev.value === ".";

            if (t.type === "tpl") {
                rep.add("error", t.start, 1, "Template literals are not ES5: use string concatenation", "es5");
            } else if (t.type === "punct") {
                if (t.value === "=>") { rep.add("error", t.start, 2, "Arrow functions are not ES5: use function () {}", "es5"); }
                else if (t.value === "...") { rep.add("error", t.start, 3, "Spread/rest syntax is not ES5", "es5"); }
                else if (t.value === "?.") { rep.add("error", t.start, 2, "Optional chaining (?.) is not ES5", "es5"); }
                else if (t.value === "??") { rep.add("error", t.start, 2, "Nullish coalescing (??) is not ES5", "es5"); }
                else if (t.value === "**" || t.value === "**=") { rep.add("error", t.start, 2, "Exponent operator (**) is not ES5: use Math.pow", "es5"); }
            } else if (t.type === "ident" && !afterDot) {
                if ((t.value === "let" || t.value === "const") && next &&
                    (next.type === "ident" || (next.type === "punct" && (next.value === "[" || next.value === "{")))) {
                    rep.add("error", t.start, t.value.length, "'" + t.value + "' is not ES5: use var", "es5");
                } else if (t.value === "class" && next && next.type === "ident") {
                    rep.add("error", t.start, 5, "Classes are not ES5: use a constructor function", "es5");
                } else if (t.value === "async" && next && (next.value === "function" || next.type === "ident" ||
                           (next.type === "punct" && next.value === "("))) {
                    rep.add("error", t.start, 5, "async functions are not ES5: use Promises with .then()", "es5");
                } else if (t.value === "await" && next && (next.type === "ident" || next.type === "str" ||
                           (next.type === "punct" && next.value === "("))) {
                    rep.add("error", t.start, 5, "await is not ES5: use Promises with .then()", "es5");
                } else if ((t.value === "import" || t.value === "export") && next &&
                           (next.type === "ident" || next.type === "str" ||
                            (next.type === "punct" && (next.value === "{" || next.value === "*" || next.value === "(")))) {
                    rep.add("error", t.start, t.value.length, "ES modules (" + t.value + ") are not ES5", "es5");
                } else if (t.value === "for" && next && next.value === "(") {
                    var close = matchingParen(tokens, j + 1), k, depth = 0;
                    for (k = j + 1; close !== -1 && k < close; k++) {
                        if (tokens[k].value === "(") { depth++; } else if (tokens[k].value === ")") { depth--; }
                        else if (depth === 1 && tokens[k].type === "ident" && tokens[k].value === "of" &&
                                 tokens[k - 1] && tokens[k - 1].type === "ident") {
                            rep.add("error", tokens[k].start, 2, "for...of is not ES5: use a for loop or forEach", "es5");
                            break;
                        }
                    }
                }
            }
        }
    }

    function collectDeclared(tokens) {
        var declared = {}, j, t;

        function addName(tok) { if (tok && tok.type === "ident") { declared[tok.value] = true; } }

        for (j = 0; j < tokens.length; j++) {
            t = tokens[j];
            if (t.type !== "ident") { continue; }

            if (t.value === "var" || t.value === "let" || t.value === "const") {
                // var a = 1, b = 2, c;
                var depth = 0, k = j + 1, expectName = true;
                while (k < tokens.length) {
                    var x = tokens[k];
                    if (x.type === "punct") {
                        if (x.value === "(" || x.value === "[" || x.value === "{") {
                            if (expectName && (x.value === "[" || x.value === "{")) { depth = 0; }
                            depth++;
                        } else if (x.value === ")" || x.value === "]" || x.value === "}") {
                            depth--;
                            if (depth < 0) { break; }
                        } else if (x.value === ";" && depth <= 0) { break; }
                        else if (x.value === "," && depth <= 0) { expectName = true; k++; continue; }
                    }
                    if (expectName && x.type === "ident" && !KEYWORDS[x.value]) { addName(x); expectName = false; }
                    else if (expectName && x.type === "ident" && x.value === "of") { break; }
                    else if (x.type === "ident" && x.value === "in" && depth <= 0) { break; }
                    else if (x.type === "ident" && x.value === "of" && depth <= 0) { break; }
                    else if (x.type !== "ident" || !expectName) { expectName = expectName && x.type === "punct" && depth > 0; }
                    k++;
                }
            } else if (t.value === "function") {
                var n1 = tokens[j + 1];
                if (n1 && n1.type === "ident") { addName(n1); n1 = tokens[j + 2]; }
                if (n1 && n1.value === "(") {
                    var end = matchingParen(tokens, tokens.indexOf(n1)), m;
                    for (m = tokens.indexOf(n1) + 1; m < end; m++) { if (tokens[m].type === "ident") { addName(tokens[m]); } }
                }
            } else if (t.value === "catch" && tokens[j + 1] && tokens[j + 1].value === "(") {
                addName(tokens[j + 2]);
            } else if (t.value === "class" && tokens[j + 1] && tokens[j + 1].type === "ident") {
                addName(tokens[j + 1]);
            }
        }
        return declared;
    }

    function checkUndeclared(tokens, rep) {
        var declared = collectDeclared(tokens), extra = {}, reported = {}, j, t, prev, next;
        var i, g = CONFIG.globals || [];
        for (i = 0; i < g.length; i++) { extra[g[i]] = true; }

        for (j = 0; j < tokens.length; j++) {
            t = tokens[j];
            if (t.type !== "ident" || KEYWORDS[t.value]) { continue; }
            prev = tokens[j - 1];
            next = tokens[j + 1];
            if (prev && prev.type === "punct" && prev.value === ".") { continue; }
            if (declared[t.value] || KNOWN_GLOBALS[t.value] || extra[t.value]) { continue; }
            // Object literal keys and shorthand: { key: value }, label-like.
            if (next && next.type === "punct" && next.value === ":" && prev &&
                prev.type === "punct" && (prev.value === "{" || prev.value === ",")) { continue; }
            // Property names in "get x() {}" style and method shorthand are skipped (rare in ES5).
            if (prev && prev.type === "ident" && (prev.value === "get" || prev.value === "set")) { continue; }
            if (reported[t.value]) { continue; }
            reported[t.value] = true;
            rep.add("warning", t.start, t.value.length,
                "'" + t.value + "' is not declared in this file (possible typo, or defined by another script)", "undeclared");
        }
    }

    function checkJsExtras(src, tokens, rep) {
        var j, t, prev;
        for (j = 0; j < tokens.length; j++) {
            t = tokens[j];
            prev = tokens[j - 1];
            if (prev && prev.type === "punct" && prev.value === "," && t.type === "punct" && (t.value === "}" || t.value === "]")) {
                rep.add("warning", prev.start, 1, "Trailing comma (breaks very old browsers)", "trailing-comma");
            }
            if (t.type === "ident" && t.value === "debugger" && !(prev && prev.value === ".")) {
                rep.add("warning", t.start, 8, "'debugger' statement left in code", "debugger");
            }
        }
        if (CONFIG.checkRuntimeApis) {
            var r, re, m;
            // Strip comments and strings from the search text so we only match real code.
            var code = src;
            for (j = 0; j < tokens.length; j++) {
                if (tokens[j].type === "str" || tokens[j].type === "regex") {
                    code = code.substring(0, tokens[j].start) +
                        new Array(tokens[j].end - tokens[j].start + 1).join(" ") + code.substring(tokens[j].end);
                }
            }
            for (r = 0; r < ES6_RUNTIME.length; r++) {
                re = new RegExp(ES6_RUNTIME[r][0].source, "g");
                while ((m = re.exec(code))) {
                    rep.add("info", m.index, m[0].length,
                        ES6_RUNTIME[r][1].replace("$1", m[1] || "").replace("$1", m[1] || "") +
                        " is an ES6+ runtime API: fine in modern browsers, missing in ES5 engines", "es5-runtime");
                }
            }
        }
    }

    function lintJs(src) {
        var rep = new Reporter(src);
        var tokens = tokenizeJs(src, rep);
        checkBalance(tokens, rep);
        if (CONFIG.es5) { checkEs5(tokens, rep); }
        if (CONFIG.checkUndeclared) { checkUndeclared(tokens, rep); }
        checkJsExtras(src, tokens, rep);
        return sortIssues(rep.issues);
    }

    /* ====================================================================
     * CSS linting
     * ==================================================================== */

    var CSS_CONTAINER_AT = /^@(media|supports|layer|container|document|-moz-document|keyframes|-webkit-keyframes|font-feature-values|scope|starting-style)\b/i;

    function lintCss(src) {
        var rep = new Reporter(src);
        var n = src.length, i = 0, c, d;
        var stack = [];           // { open, container, seen }
        var bufStart = 0;         // start offset of the text since the last { } or ;
        var sawRule = false;

        function top() { return stack.length ? stack[stack.length - 1] : null; }
        function inDeclBlock() { var t = top(); return t && !t.container; }

        function firstNonSpace(from, to) {
            while (from < to && /\s/.test(src.charAt(from))) { from++; }
            return from;
        }

        function checkDeclaration(from, to) {
            var start = firstNonSpace(from, to);
            var text = src.substring(start, to).replace(/\s+$/, "");
            if (!text) { return; }

            // Missing semicolon: a second "property:" starting on a later line.
            var flat = text.replace(/\([^)]*\)/g, function (m) { return new Array(m.length + 1).join("_"); });
            var nl = /\n[ \t]*(-{0,2}[A-Za-z][-\w]*)[ \t]*:(?!:)/.exec(flat);
            if (nl) {
                rep.add("error", start + nl.index + nl[0].indexOf(nl[1]), nl[1].length,
                    "Missing ';' before '" + nl[1] + "'", "missing-semicolon");
            }

            var colon = flat.indexOf(":");
            if (colon === -1) {
                rep.add("error", start, Math.min(text.length, 20), "Expected ':' in declaration", "syntax");
                return;
            }
            var name = text.substring(0, colon).trim();
            var value = text.substring(colon + 1).trim();
            if (!/^(--[\w-]+|[-\w]+|\*[-\w]+)$/.test(name)) {
                rep.add("warning", start, name.length || 1, "Unusual property name '" + name + "'", "property");
            }
            if (!value) {
                rep.add("warning", start, name.length, "Empty value for '" + name + "'", "empty-value");
            }
            var bang = /!\s*([A-Za-z]+)/.exec(value);
            if (bang && bang[1].toLowerCase() !== "important") {
                rep.add("error", start + colon + 1 + value.indexOf(bang[0]) , bang[0].length,
                    "Unknown '!" + bang[1] + "' (did you mean !important?)", "important");
            }
            var opens = (value.match(/\(/g) || []).length, closes = (value.match(/\)/g) || []).length;
            if (opens !== closes) {
                rep.add("error", start + colon + 1, 1, "Unbalanced parentheses in value of '" + name + "'", "syntax");
            }
            if (/expression\s*\(|javascript\s*:/i.test(value) || /^(-moz-binding|behavior)$/i.test(name)) {
                rep.add("warning", start, name.length, "MediaWiki blocks this construct in CSS (script-like value)", "blocked");
            }
            var t = top();
            if (t) {
                var key = name.toLowerCase() + ":" + value.replace(/\s+/g, " ").toLowerCase();
                if (t.seen[key]) { rep.add("info", start, name.length, "Duplicate declaration '" + name + "'", "duplicate"); }
                t.seen[key] = true;
            }
        }

        while (i < n) {
            c = src.charAt(i);
            d = src.charAt(i + 1);

            if (c === "/" && d === "*") {
                var close = src.indexOf("*/", i + 2);
                if (close === -1) {
                    rep.add("error", i, 2, "Unclosed comment (missing */)", "syntax");
                    i = n;
                } else {
                    // Blank the comment so it cannot confuse later checks.
                    src = src.substring(0, i) + src.substring(i, close + 2).replace(/[^\n]/g, " ") + src.substring(close + 2);
                    i = close + 2;
                }
                continue;
            }
            if (c === '"' || c === "'") {
                var sStart = i, sClosed = false;
                i++;
                while (i < n) {
                    var ch = src.charAt(i);
                    if (ch === "\\") { i += 2; continue; }
                    if (ch === c) { i++; sClosed = true; break; }
                    if (ch === "\n") { break; }
                    i++;
                }
                if (!sClosed) { rep.add("error", sStart, 1, "Unterminated string", "syntax"); }
                continue;
            }
            if (c === "(") {
                // Skip url(...) and other parenthesised values so ';' and '{' inside stay put.
                var depth = 1, k = i + 1;
                while (k < n && depth > 0) {
                    var pc = src.charAt(k);
                    if (pc === '"' || pc === "'") {
                        var q = pc; k++;
                        while (k < n && src.charAt(k) !== q && src.charAt(k) !== "\n") { if (src.charAt(k) === "\\") { k++; } k++; }
                    } else if (pc === "(") { depth++; } else if (pc === ")") { depth--; }
                    else if ((pc === "{" || pc === "}") && !/url/i.test(src.substring(i - 3, i))) { break; }
                    k++;
                }
                i = Math.max(k, i + 1);
                continue;
            }
            if (c === "{") {
                var head = src.substring(bufStart, i).trim();
                var container = stack.length === 0 || (top() && top().container);
                var isAt = head.charAt(0) === "@";
                stack.push({
                    open: i,
                    container: isAt ? CSS_CONTAINER_AT.test(head) : false,
                    seen: {}
                });
                if (!container && !isAt) { /* nested rule (CSS nesting): treated as a declaration block */ }
                sawRule = true;
                bufStart = i + 1;
                i++;
                continue;
            }
            if (c === "}") {
                var t = top();
                if (!t) {
                    rep.add("error", i, 1, "Unexpected '}' (no matching '{')", "syntax");
                } else {
                    if (!t.container) { checkDeclaration(bufStart, i); }
                    stack.pop();
                }
                bufStart = i + 1;
                i++;
                continue;
            }
            if (c === ";") {
                if (inDeclBlock()) { checkDeclaration(bufStart, i); }
                else {
                    var stmt = src.substring(bufStart, i).trim();
                    if (/^@import\b/i.test(stmt) && sawRule) {
                        rep.add("warning", firstNonSpace(bufStart, i), 7, "@import should come before other rules", "import");
                    }
                }
                bufStart = i + 1;
                i++;
                continue;
            }
            i++;
        }

        var s;
        for (s = 0; s < stack.length; s++) {
            rep.add("error", stack[s].open, 1, "Unclosed '{' (missing '}')", "syntax");
        }
        return sortIssues(rep.issues);
    }

    function lint(code, type) {
        code = String(code || "");
        return type === "css" ? lintCss(code) : lintJs(code);
    }

    /* ====================================================================
     * Page integration
     * ==================================================================== */

    window.HyggshiWikiCodeLint = true;
    window.HyggshiWikiCodeLintVersion = VERSION;
    window.HyggshiWikiCodeLintAPI = {
        version: VERSION,
        config: CONFIG,
        lint: lint,
        lintJs: lintJs,
        lintCss: lintCss,
        destroy: function () {}
    };

    if (!window.mw || !mw.config || typeof document === "undefined") { return; }

    var action = mw.config.get("wgAction");
    if (action !== "edit" && action !== "submit") { return; }

    var model = String(mw.config.get("wgPageContentModel") || "").toLowerCase();
    var pageName = String(mw.config.get("wgPageName") || "");
    var mode = null;
    if (model === "css" || model === "sanitized-css" || /\.css$/i.test(pageName)) { mode = "css"; }
    else if (model === "javascript" || /\.js$/i.test(pageName)) { mode = "js"; }
    if (!mode) { return; }

    var listeners = [], timer = null, panel = null, ta = null;

    function listen(target, type, fn) {
        target.addEventListener(type, fn, false);
        listeners.push({ t: target, y: type, f: fn });
    }

    function el(tag, cls, text) {
        var node = document.createElement(tag);
        if (cls) { node.className = cls; }
        if (text !== undefined) { node.appendChild(document.createTextNode(text)); }
        return node;
    }

    function jumpTo(issue) {
        ta.focus();
        try { ta.setSelectionRange(issue.offset, issue.offset + Math.max(1, issue.length)); } catch (e) { /* ignore */ }
        var style = window.getComputedStyle(ta);
        var lh = parseFloat(style.lineHeight) || (parseFloat(style.fontSize) || 13) * 1.4;
        ta.scrollTop = Math.max(0, (issue.line - 3) * lh);
    }

    function render(issues) {
        var errors = 0, warnings = 0, infos = 0, i;
        for (i = 0; i < issues.length; i++) {
            if (issues[i].severity === "error") { errors++; }
            else if (issues[i].severity === "warning") { warnings++; }
            else { infos++; }
        }
        panel.summary.textContent = (mode === "css" ? "CSS" : "JavaScript") + " lint: " +
            errors + " error" + (errors === 1 ? "" : "s") + ", " +
            warnings + " warning" + (warnings === 1 ? "" : "s") +
            (infos ? ", " + infos + " note" + (infos === 1 ? "" : "s") : "");
        panel.root.className = "hsi-wcl-panel " + (errors ? "hsi-wcl-has-errors" : warnings ? "hsi-wcl-has-warnings" : "hsi-wcl-clean");
        while (panel.list.firstChild) { panel.list.removeChild(panel.list.firstChild); }

        if (!issues.length) {
            panel.list.appendChild(el("li", "hsi-wcl-none", "No problems found."));
            return;
        }
        issues.forEach(function (issue) {
            var li = el("li", "hsi-wcl-item hsi-wcl-" + issue.severity);
            var btn = el("button", "hsi-wcl-jump");
            btn.type = "button";
            btn.appendChild(el("span", "hsi-wcl-pos", issue.line + ":" + issue.col));
            btn.appendChild(el("span", "hsi-wcl-sev", issue.severity));
            btn.appendChild(el("span", "hsi-wcl-msg", issue.message));
            btn.addEventListener("click", function () { jumpTo(issue); });
            li.appendChild(btn);
            panel.list.appendChild(li);
        });
    }

    function run() {
        if (!ta) { return; }
        try { render(lint(ta.value, mode)); }
        catch (e) { panel.summary.textContent = "Lint failed: " + e.message; }
    }

    function schedule() {
        clearTimeout(timer);
        timer = setTimeout(run, CONFIG.debounceMs);
    }

    function build() {
        var root = el("div", "hsi-wcl-panel");
        var head = el("div", "hsi-wcl-head");
        var summary = el("strong", "hsi-wcl-summary", "Lint...");
        var toggle = el("button", "hsi-wcl-toggle", "Hide");
        toggle.type = "button";
        var list = el("ul", "hsi-wcl-list");
        toggle.addEventListener("click", function () {
            var hidden = list.style.display === "none";
            list.style.display = hidden ? "" : "none";
            toggle.textContent = hidden ? "Hide" : "Show";
        });
        head.appendChild(summary);
        head.appendChild(toggle);
        root.appendChild(head);
        root.appendChild(list);
        panel = { root: root, summary: summary, list: list };
        ta.parentNode.insertBefore(root, ta.nextSibling);
    }

    function init() {
        ta = document.getElementById("wpTextbox1");
        if (!ta) { return; }
        build();
        listen(ta, "input", schedule);
        run();
        window.HyggshiWikiCodeLintAPI.destroy = function () {
            clearTimeout(timer);
            listeners.forEach(function (l) { l.t.removeEventListener(l.y, l.f, false); });
            listeners = [];
            if (panel && panel.root.parentNode) { panel.root.parentNode.removeChild(panel.root); }
            window.HyggshiWikiCodeLint = false;
        };
    }

    if (document.readyState === "loading") { document.addEventListener("DOMContentLoaded", init); }
    else { init(); }
})();