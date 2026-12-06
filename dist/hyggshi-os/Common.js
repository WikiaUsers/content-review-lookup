/* Hyggshi PreviewPopup loader */
(function () {
    var JS_PAGE = "MediaWiki:HyggshiPreviewPopup.js";
    var CSS_PAGE = "MediaWiki:HyggshiPreviewPopup.css";

    // Optional config goes here, before loading:
    // window.HyggshiPreviewPopupConfig = { hoverDelay: 250 };

    if (typeof importArticles === "function") {
        importArticles(
            { type: "style", articles: [CSS_PAGE] },
            { type: "script", articles: [JS_PAGE] }
        );
        return;
    }

    // Fallback if ImportJS is unavailable.
    mw.loader.using("mediawiki.util").then(function () {
        mw.loader.load(
            "/load.php?mode=articles&articles=" + encodeURIComponent(CSS_PAGE) + "&only=styles",
            "text/css"
        );
        mw.loader.load(
            "/load.php?mode=articles&articles=" + encodeURIComponent(JS_PAGE) + "&only=scripts"
        );
    });
})();


/* Hyggshi LinkWarning loader */
(function () {
    var JS_PAGE = "MediaWiki:HyggshiLinkWarning.js";
    var CSS_PAGE = "MediaWiki:HyggshiLinkWarning.css";

    // Optional config goes here, before loading:
    // window.HyggshiLinkWarningConfig = { trustedDomains: ["example.com"], allowRemember: true };

    if (typeof importArticles === "function") {
        importArticles(
            { type: "style", articles: [CSS_PAGE] },
            { type: "script", articles: [JS_PAGE] }
        );
        return;
    }

    // Fallback if ImportJS is unavailable.
    mw.loader.using("mediawiki.util").then(function () {
        mw.loader.load(
            "/load.php?mode=articles&articles=" + encodeURIComponent(CSS_PAGE) + "&only=styles",
            "text/css"
        );
        mw.loader.load(
            "/load.php?mode=articles&articles=" + encodeURIComponent(JS_PAGE) + "&only=scripts"
        );
    });
})();



/* Hyggshi Autocomplete loader */
(function () {
    var JS_PAGE = "MediaWiki:HyggshiAutocomplete.js";
    var CSS_PAGE = "MediaWiki:HyggshiAutocomplete.css";

    // Optional config goes here, before loading:
    // window.HyggshiAutocompleteConfig = { minChars: 2, maxItems: 8 };

    if (typeof importArticles === "function") {
        importArticles(
            { type: "style", articles: [CSS_PAGE] },
            { type: "script", articles: [JS_PAGE] }
        );
        return;
    }

    // Fallback if ImportJS is unavailable.
    mw.loader.using("mediawiki.util").then(function () {
        mw.loader.load(
            "/load.php?mode=articles&articles=" + encodeURIComponent(CSS_PAGE) + "&only=styles",
            "text/css"
        );
        mw.loader.load(
            "/load.php?mode=articles&articles=" + encodeURIComponent(JS_PAGE) + "&only=scripts"
        );
    });
})();




/* Hyggshi NoLicenseWarning loader */
(function () {
    var JS_PAGE = "MediaWiki:HyggshiNoLicenseWarning.js";
    var CSS_PAGE = "MediaWiki:HyggshiNoLicenseWarning.css";

    // Optional config goes here, before loading:
    // window.HyggshiNoLicenseWarningConfig = { block: false, helpPage: "Project:Licensing" };

    if (typeof importArticles === "function") {
        importArticles(
            { type: "style", articles: [CSS_PAGE] },
            { type: "script", articles: [JS_PAGE] }
        );
        return;
    }

    // Fallback if ImportJS is unavailable.
    mw.loader.using("mediawiki.util").then(function () {
        mw.loader.load(
            "/load.php?mode=articles&articles=" + encodeURIComponent(CSS_PAGE) + "&only=styles",
            "text/css"
        );
        mw.loader.load(
            "/load.php?mode=articles&articles=" + encodeURIComponent(JS_PAGE) + "&only=scripts"
        );
    });
})();


/* Hyggshi UnsavedChangesGuard loader */
(function () {
    var JS_PAGE = "MediaWiki:HyggshiUnsavedChangesGuard.js";
    var CSS_PAGE = "MediaWiki:HyggshiUnsavedChangesGuard.css";

    // Optional config goes here, before loading:
    // window.HyggshiUnsavedChangesGuardConfig = { watchSummary: true, showIndicator: true };

    if (typeof importArticles === "function") {
        importArticles(
            { type: "style", articles: [CSS_PAGE] },
            { type: "script", articles: [JS_PAGE] }
        );
        return;
    }

    // Fallback if ImportJS is unavailable.
    mw.loader.using("mediawiki.util").then(function () {
        mw.loader.load(
            "/load.php?mode=articles&articles=" + encodeURIComponent(CSS_PAGE) + "&only=styles",
            "text/css"
        );
        mw.loader.load(
            "/load.php?mode=articles&articles=" + encodeURIComponent(JS_PAGE) + "&only=scripts"
        );
    });
})();


/* Hyggshi WikiCodeLint loader */
(function () {
    var JS_PAGE = "MediaWiki:HyggshiWikiCodeLint.js";
    var CSS_PAGE = "MediaWiki:HyggshiWikiCodeLint.css";

    // Optional config goes here, before loading:
    // window.HyggshiWikiCodeLintConfig = { es5: true, checkUndeclared: true, globals: ["myGlobal"] };

    if (typeof importArticles === "function") {
        importArticles(
            { type: "style", articles: [CSS_PAGE] },
            { type: "script", articles: [JS_PAGE] }
        );
        return;
    }

    // Fallback if ImportJS is unavailable.
    mw.loader.using("mediawiki.util").then(function () {
        mw.loader.load(
            "/load.php?mode=articles&articles=" + encodeURIComponent(CSS_PAGE) + "&only=styles",
            "text/css"
        );
        mw.loader.load(
            "/load.php?mode=articles&articles=" + encodeURIComponent(JS_PAGE) + "&only=scripts"
        );
    });
})();


/* Hyggshi WikiLinkCopy loader */
(function () {
    var JS_PAGE = "MediaWiki:HyggshiWikiLinkCopy.js";
    var CSS_PAGE = "MediaWiki:HyggshiWikiLinkCopy.css";

    // Optional config goes here, before loading:
    // window.HyggshiWikiLinkCopyConfig = { altClick: true };

    if (typeof importArticles === "function") {
        importArticles(
            { type: "style", articles: [CSS_PAGE] },
            { type: "script", articles: [JS_PAGE] }
        );
        return;
    }

    // Fallback if ImportJS is unavailable.
    mw.loader.using("mediawiki.util").then(function () {
        mw.loader.load(
            "/load.php?mode=articles&articles=" + encodeURIComponent(CSS_PAGE) + "&only=styles",
            "text/css"
        );
        mw.loader.load(
            "/load.php?mode=articles&articles=" + encodeURIComponent(JS_PAGE) + "&only=scripts"
        );
    });
})();


/* Hyggshi WikiPageAudit loader */
(function () {
    var JS_PAGE = "MediaWiki:HyggshiWikiPageAudit.js";
    var CSS_PAGE = "MediaWiki:HyggshiWikiPageAudit.css";

    // Optional config goes here, before loading:
    // window.HyggshiWikiPageAuditConfig = { namespaces: [0], minIntroWords: 15 };

    if (typeof importArticles === "function") {
        importArticles(
            { type: "style", articles: [CSS_PAGE] },
            { type: "script", articles: [JS_PAGE] }
        );
        return;
    }

    // Fallback if ImportJS is unavailable.
    mw.loader.using("mediawiki.util").then(function () {
        mw.loader.load(
            "/load.php?mode=articles&articles=" + encodeURIComponent(CSS_PAGE) + "&only=styles",
            "text/css"
        );
        mw.loader.load(
            "/load.php?mode=articles&articles=" + encodeURIComponent(JS_PAGE) + "&only=scripts"
        );
    });
})();


/* Hyggshi WikitextAutocomplete loader */
(function () {
    var JS_PAGE = "MediaWiki:HyggshiWikitextAutocomplete.js";
    var CSS_PAGE = "MediaWiki:HyggshiWikitextAutocomplete.css";

    // Optional config goes here, before loading:
    // window.HyggshiWikitextAutocompleteConfig = { maxItems: 8, extraTemplates: ["Infobox character"] };

    if (typeof importArticles === "function") {
        importArticles(
            { type: "style", articles: [CSS_PAGE] },
            { type: "script", articles: [JS_PAGE] }
        );
        return;
    }

    // Fallback if ImportJS is unavailable.
    mw.loader.using("mediawiki.util").then(function () {
        mw.loader.load(
            "/load.php?mode=articles&articles=" + encodeURIComponent(CSS_PAGE) + "&only=styles",
            "text/css"
        );
        mw.loader.load(
            "/load.php?mode=articles&articles=" + encodeURIComponent(JS_PAGE) + "&only=scripts"
        );
    });
})();