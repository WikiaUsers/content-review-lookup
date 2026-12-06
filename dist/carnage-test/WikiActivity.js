/**
 * WikiActivity v2.5
 *
 * Recreates the legacy (2019) Special:WikiActivity page on the Unified
 * Community Platform, with a modernized look and some upgrades.
 *
 * This script is a community project and is high-traffic. Please test
 * changes that affect its users before publishing them.
 *
 * Personal customization: logged-in users can create
 * User:<name>/wikiactivity.js and User:<name>/wikiactivity.css on a
 * wiki; they are loaded on that wiki's Special:WikiActivity page.
 *
 * @author Ultimate Dark Carnage
 * @version 2.5.0
 * @license CC-BY-SA-3.0
 */

/**
 * Options set by a wiki or user before the script loads.
 *
 * @typedef {Object} WikiActivityOptions
 * @property {number} [limit=50] Entries loaded per page (5–500).
 * @property {number[]} [namespaces] Namespaces shown in the feed.
 * @property {boolean} [autoInit=true] Start automatically; otherwise call
 *  `UCP.WikiActivity.run()`.
 * @property {string} [themeName="main"] "main", or "classic" for the
 *  legacy look.
 * @property {boolean} [showBotEdits=false] Show bot edits.
 * @property {boolean} [hideMyEdits=false] Hide the current user's edits.
 * @property {boolean} [showDeleted=false] Show deleted Discussions posts
 *  to moderators.
 * @property {string[]|false} [railModules] Built-in rail modules, in order:
 *  "options", "stats", "images", "users", "pages".
 * @property {Object<string, Function>} [customRendering] Custom renderers
 *  by activity type: `function( entry, ui, wa )`.
 * @property {boolean} [headerLink=false] Point the header's Recent Changes
 *  links to WikiActivity.
 * @property {boolean} [refresh=false] Refresh the feed automatically.
 * @property {number} [refreshDelay=300000] Auto-refresh delay (ms).
 * @property {number} [timeout=10000] Timeout of each loading step (ms).
 */
window.rwaOptions = window.rwaOptions || { };

( ( window, $, mw ) => {
    "use strict";

    /* ------------------------------------------------------------------ *
     * Setup
     * ------------------------------------------------------------------ */

    /** The script's name, used for messages, storage and logging. */
    const NAME = "WikiActivity";

    /** The current version. */
    const VERSION = "v2.5.0";

    // Shared namespaces. These are extended, never replaced, so other
    // scripts keep working with the same objects.
    window.UCP = window.UCP || { };
    window.dev = window.dev || { };

    // Do not run twice
    if ( window.UCP.WikiActivity || window.waLoaded ) return;

    window.waLoaded = true;

    /** MediaWiki configuration values used by the script. */
    const MW_CONFIG = mw.config.get( [
        "wgCityId",
        "wgNamespaceNumber",
        "wgFormattedNamespaces",
        "wgNamespaceIds",
        "wgTitle",
        "wgSiteName",
        "wgServer",
        "wgUserName",
        "wgUserGroups",
        "wgScriptPath"
    ] );

    /** Dev scripts the script depends on (window.dev key => article). */
    const SCRIPTS = new Map( [
        [ "i18n", "u:dev:MediaWiki:I18n-js/code.js" ],
        [ "colors", "u:dev:MediaWiki:Colors/code.js" ],
        [ "wds", "u:dev:MediaWiki:WDSIcons/code.js" ]
    ] );

    /** The script's stylesheet. */
    const STYLESHEET = "u:dev:MediaWiki:WikiActivity.css";

    /**
     * The user's personal customization pages, loaded on the
     * WikiActivity page only (none for logged-out users).
     */
    const USER_FILES = Object.freeze( MW_CONFIG.wgUserName ? {
        script : `User:${MW_CONFIG.wgUserName}/wikiactivity.js`,
        style : `User:${MW_CONFIG.wgUserName}/wikiactivity.css`
    } : { } );

    /** ResourceLoader modules the script depends on. */
    const MW_DEPS = Object.freeze( [ "mediawiki.util", "mediawiki.api" ] );

    /* ------------------------------------------------------------------ *
     * Constants
     * ------------------------------------------------------------------ */

    /** Canonical limits for the limit selector */
    const LIMITS = Object.freeze( [ 5, 10, 25, 50, 100, 250, 500 ] );

    /**
     * The Feeds (Discussions) API returns at most this many posts per request
     */
    const MAX_FEED_LIMIT = 100;

    /** Revisions (with content) requested per API call */
    const REVISION_BATCH = 20;

    /** Titles requested per API call */
    const TITLE_BATCH = 50;

    /** Timeout for Discussions requests */
    const DISCUSSIONS_TIMEOUT = 30 * 1000;

    /** Most recent messages shown per Discussions thread */
    const MAX_THREAD_POSTS = 5;

    /** Rail: the period for "top contributors" and "most edited pages" */
    const RAIL_ACTIVITY_DAYS = 7;

    /** Rail: items shown in each list */
    const RAIL_LIST_SIZE = 5;

    /** Rail: files shown in the "Recent images" carousel */
    const RAIL_IMAGES_SIZE = 10;

    /** Rail: the WDS icon beside each module's title */
    const RAIL_ICONS = Object.freeze( {
        options : "gear",
        stats : "activity",
        images : "images",
        users : "trophy",
        pages : "pages"
    } );

    /** Rail: wiki statistics shown (siteinfo key, message, fallback) */
    const RAIL_STATS = Object.freeze( [
        [ "articles", "wa-rail-stats-articles", "Articles" ],
        [ "pages", "wa-rail-stats-pages", "Pages" ],
        [ "edits", "wa-rail-stats-edits", "Edits" ],
        [ "images", "wa-rail-stats-files", "Files" ],
        [ "activeusers", "wa-rail-stats-users", "Active users" ]
    ] );

    /**
     * Options a user can change from the rail (saved per browser),
     * with their type
     */
    const PREFERENCE_KEYS = Object.freeze( {
        showBotEdits : "boolean",
        hideMyEdits : "boolean",
        refresh : "boolean",
        showDeleted : "boolean",
        themeName : "string"
    } );

    /** The legacy (2019) look; see the classic theme in WikiActivity.css */
    const CLASSIC_THEME = "classic";

    /** Preferences that apply without reloading the feed */
    const LIVE_PREFERENCES = Object.freeze( [ "refresh", "themeName" ] );

    /** Namespaces shown on the activity feed */
    const SUPPORTED_NAMESPACES = Object.freeze( [
        0, // Article (main)
        1, // Article talk
        2, // User
        3, // User talk
        4, // Project (or site name)
        5, // Project talk
        6, // File
        7, // File talk
        110, // Forum
        111, // Forum talk
        500, // User blog
        501, // User blog comment
        828, // Module
        829 // Module talk
    ] );

    /** Talk namespaces */
    const IS_TALK = Object.freeze( [ 3, 5, 111, 829 ] );

    /** Comment namespaces */
    const IS_COMMENT = Object.freeze( IS_TALK.concat( 501 ) );

    /** Message Wall namespace (only defined when walls are enabled) */
    const NS_MESSAGE_WALL = 1200;


    /** Entry/icon type => WDS icon name */
    const ICON_NAMES = new Map( [
        [ "edit", "pencil" ],
        [ "new", "add" ],
        [ "comment", "comment" ],
        [ "talk", "bubble" ],
        [ "categorize", "tag" ],
        [ "upload", "image" ],
        [ "diff", "clock" ],
        [ "options", "gear" ],
        [ "more", "more" ]
    ] );

    /** English fallbacks for the "edited by" line's messages */
    const EDITED_FALLBACKS = Object.freeze( {
        created : "created by",
        edited : "edited by",
        uploaded : "uploaded by"
    } );

    /** Avatar used when a user's avatar cannot be loaded */
    const DEFAULT_AVATAR = "https://vignette.wikia.nocookie.net/messaging/images/1/19/Avatar.jpg/revision/latest";

    /** Activity types that have a subpage, and their aliases */
    const SUBPAGE_TYPES = new Map( [
        [ "watchlist", [ "watchlist", "following" ] ],
        [ "feeds", [ "feeds", "discussions" ] ],
        [ "images", [ "images", "files" ] ]
    ] );

    /** The order of the header tabs */
    const TAB_ORDER = Object.freeze( [ "main", "watchlist", "feeds", "images" ] );

    /** Default configuration (see WikiActivityOptions above) */
    const DEFAULTS = Object.freeze( {
        limit : 50,
        namespaces : SUPPORTED_NAMESPACES.filter( ( n ) =>
            MW_CONFIG.wgFormattedNamespaces.hasOwnProperty( n ) ),
        autoInit : true,
        themeName : "main",
        showBotEdits : false,
        hideMyEdits : false,
        showDeleted : false,
        railModules : [ "options", "stats", "images", "users", "pages" ],
        customRendering : { },
        // Off by default for sitewide use
        headerLink : false,
        refresh : false,
        refreshDelay : 5 * 60 * 1000,
        timeout : 10 * 1000
    } );

    /** Magic words that look like templates */
    const MAGIC_WORDS = new Set( [
        "!", "=", "PAGENAME", "PAGENAMEE", "FULLPAGENAME", "BASEPAGENAME",
        "ROOTPAGENAME", "SUBPAGENAME", "TALKPAGENAME", "NAMESPACE",
        "NAMESPACENUMBER", "SITENAME", "SERVER", "SERVERNAME", "SCRIPTPATH",
        "CURRENTYEAR", "CURRENTMONTH", "CURRENTMONTHNAME", "CURRENTDAY",
        "CURRENTDAYNAME", "CURRENTTIME", "CURRENTTIMESTAMP", "LOCALYEAR",
        "LOCALTIME", "NUMBEROFARTICLES", "NUMBEROFPAGES", "NUMBEROFFILES",
        "NUMBEROFUSERS", "NUMBEROFEDITS", "REVISIONID", "REVISIONUSER",
        "PAGEID", "TOC", "NOTOC", "FORCETOC", "NOEDITSECTION", "NEWSECTIONLINK"
    ] );

    /* ------------------------------------------------------------------ *
     * Utilities
     * ------------------------------------------------------------------ */

    /** Escapes RegExp characters */
    const regesc = ( s ) => String( s ).replace( /[-[\]{}()*+!<=:?.\/\\^$|#\s,]/g, "\\$&" );

    /** Parses a date; returns null when invalid */
    const parseDate = ( x ) => {
        if ( x === null || x === undefined ) return null;
        const d = x instanceof Date ? x : new Date( x );
        return isNaN( d ) ? null : d;
    };

    /** Checks if the value is a plain object */
    const isPlainObject = ( o ) => Object.prototype.toString.call( o ) === "[object Object]";

    /** Removes duplicate values */
    const unique = ( arr ) => Array.from( new Set( arr ) );

    /** Splits an array into chunks */
    const chunk = ( arr, size ) => {
        const out = [ ];
        for ( let i = 0; i < arr.length; i += size ) out.push( arr.slice( i, i + size ) );
        return out;
    };

    /** Uppercases the first character */
    const ucfirst = ( s ) => s.charAt( 0 ).toUpperCase( ) + s.slice( 1 );

    /** Normalizes a page name ("foo_bar " => "Foo bar") */
    const normalizeName = ( s ) => ucfirst( String( s ).replace( /[ _]+/g, " " ).trim( ) );

    /** Converts an object or Map into [ key, value ] pairs */
    const pairs = ( o ) => {
        if ( !o ) return [ ];
        if ( o instanceof Map ) return Array.from( o );
        return Object.keys( o ).map( ( k ) => [ k, o[ k ] ] );
    };

    /** Resolves with `fallback` if the promise takes longer than `ms` */
    const withTimeout = ( promise, ms, fallback ) => new Promise( ( resolve, reject ) => {
        const timer = setTimeout( ( ) => resolve( fallback ), ms );
        promise.then( ( v ) => {
            clearTimeout( timer );
            resolve( v );
        }, ( e ) => {
            clearTimeout( timer );
            reject( e );
        } );
    } );

    /** Resolves when a mw.hook fires (immediately if it already fired) */
    const waitForHook = ( name ) => new Promise( ( resolve ) => {
        mw.hook( name ).add( resolve );
    } );

    /**
     * Sends an API request with mw.Api#post.
     *
     * @param {mw.Api} api
     * @param {Object} params
     * @return {Promise<Object>} The response; rejects with a readable Error
     */
    const post = ( api, params ) => new Promise( ( resolve, reject ) => {
        // mw.Api rejects with ( code, result ), not with an Error
        api.post( params ).then( resolve, ( code, result ) => {
            const info = result && result.error && result.error.info;
            reject( new Error( info ? code + ": " + info : String( code ) ) );
        } );
    } );

    /** Fetches JSON with a timeout */
    const fetchJSON = ( url, options, timeout ) => {
        const controller = typeof AbortController === "function" ? new AbortController( ) : null;
        const timer = controller ? setTimeout( ( ) => controller.abort( ), timeout ) : null;
        const init = Object.assign( { }, options, controller ? { signal : controller.signal } : { } );

        return fetch( url, init )
            .then( ( res ) => {
                if ( !res.ok ) throw new Error( "no-connection" );
                return res.json( );
            } )
            .catch( ( e ) => {
                throw e.name === "AbortError" ? new Error( "timeout" ) : e;
            } )
            .finally( ( ) => clearTimeout( timer ) );
    };

    /** Logs a non-fatal problem */
    const warn = ( ...args ) => console.warn( `[${NAME}]`, ...args );

    /** Logs an error */
    const error = ( ...args ) => console.error( `[${NAME}]`, ...args );

    /* ------------------------------------------------------------------ *
     * Permissions: what the current user can see and do
     * ------------------------------------------------------------------ */

    class Permissions {
        /**
         * @param {string|null} [userName] The user's name (null when logged out)
         * @param {string[]} [userGroups] The user's groups
         */
        constructor( userName = MW_CONFIG.wgUserName, userGroups = MW_CONFIG.wgUserGroups ) {
            this.userName = userName || null;
            this.userGroups = Object.freeze( [ ].concat( userGroups || [ ] ) );
        }

        /** Checks whether the user is in any of the groups */
        inGroup( groups ) {
            return [ ].concat( groups ).some( ( g ) => this.userGroups.includes( g ) );
        }

        /** Whether the user is logged in (needed for the watchlist and "hide my edits") */
        get loggedIn( ) {
            return this.userName !== null;
        }

        /** Whether the user can block (shows block links) */
        get canBlock( ) {
            return this.inGroup( Permissions.GROUPS.block );
        }

        /** Whether the user moderates Discussions (reported and deleted posts) */
        get isMod( ) {
            return this.inGroup( Permissions.GROUPS.mod );
        }

        /** Whether the user can delete Discussions posts (same as moderators) */
        get canDelete( ) {
            return this.isMod;
        }

        /** Whether the user can roll back edits */
        get canRollback( ) {
            return this.inGroup( Permissions.GROUPS.rollback );
        }
    }

    /** The user groups behind each permission */
    Permissions.GROUPS = ( ( ) => {
        const block = [ "sysop", "staff", "wiki-specialist", "soap", "global-discussions-moderator" ];
        const mod = block.concat( "discussion-moderator", "threadmoderator" );
        const rollback = mod.concat( "rollback" );

        return Object.freeze( {
            block : Object.freeze( block ),
            mod : Object.freeze( mod ),
            rollback : Object.freeze( rollback )
        } );
    } )( );

    /** Seconds elapsed since a date */
    const secondsSince = ( date ) => {
        const d = parseDate( date );
        return d === null ? null : Math.floor( ( Date.now( ) - d.getTime( ) ) / 1000 );
    };

    /** Time units, largest first: [ unit, length in seconds ] */
    const TIME_UNITS = Object.freeze( [
        [ "year", 365.25 * 24 * 3600 ],
        [ "month", 30.44 * 24 * 3600 ],
        [ "day", 24 * 3600 ],
        [ "hour", 3600 ],
        [ "minute", 60 ],
        [ "second", 1 ]
    ] );

    /** Below this many seconds, a time is "just now" */
    const JUST_NOW = 5;

    /** The browser's relative time formatter for the user's language */
    let relativeTimeFormat;

    const getRelativeTimeFormat = ( ) => {
        if ( relativeTimeFormat === undefined ) {
            try {
                relativeTimeFormat = new Intl.RelativeTimeFormat(
                    mw.config.get( "wgUserLanguage" ) || undefined,
                    { numeric : "auto" }
                );
            } catch ( e ) {
                relativeTimeFormat = null;
            }
        }

        return relativeTimeFormat;
    };

    /**
     * Returns a localized "time ago" string (HTML).
     *
     * Each unit is worked out from the elapsed seconds and rounded down,
     * so 90 minutes is "an hour ago" and 47 hours is "a day ago". Uses
     * the timeago-* messages, falling back to the browser's formatter
     * (Intl.RelativeTimeFormat) when a message is missing.
     */
    const timeAgo = ( i18n, date ) => {
        const elapsed = secondsSince( date );

        if ( elapsed === null ) return "";

        // Clock differences can put very recent edits slightly in the future
        const seconds = Math.max( 0, elapsed );
        const rtf = getRelativeTimeFormat( );

        if ( seconds < JUST_NOW ) {
            const now = i18n.msg( "timeago-justnow" );

            if ( now.exists ) return now.parse( );

            return mw.html.escape( rtf ? rtf.format( 0, "second" ) : "just now" );
        }

        const [ unit, length ] = TIME_UNITS.find( ( [ , size ] ) => seconds >= size );
        const count = Math.floor( seconds / length );

        // timeago-minute-ago ("a minute ago"), timeago-minutes-ago ("$1 minutes ago")…
        const message = i18n.msg( "timeago-" + unit + ( count === 1 ? "" : "s" ) + "-ago", count );

        if ( message.exists ) return message.parse( );

        return mw.html.escape( rtf ?
            rtf.format( -count, unit ) :
            count + " " + unit + ( count === 1 ? "" : "s" ) + " ago" );
    };

    // Wikitext patterns. The /g ones keep state: reset `lastIndex` first.

    /** [[Target]] or [[Target|text]] */
    const WIKILINK_PATTERN = /\[\[([^\[\]\|]+)(?:\|([^\[\]]*))?\]\]/g;

    /** The name of a transclusion: {{Name|…}} */
    const TEMPLATE_PATTERN = /\{\{\s*([^\{\}\|]+?)\s*(?=[\|\}])/g;

    /** Template parameters: {{{1}}} */
    const PARAMETER_PATTERN = /\{\{\{[^\{\}]*\}\}\}/g;

    /** The section in an edit summary: "/* Heading *\/ text" */
    const SECTION_PATTERN = /^\/\*\s*(.*?)\s*\*\/\s*(.*)$/;

    /** Converts [[links]] in an edit summary into element descriptors */
    const wikiLinks = ( text ) => {
        const out = [ ];
        const pattern = WIKILINK_PATTERN;
        let last = 0;
        let match;

        pattern.lastIndex = 0;

        while ( ( match = pattern.exec( text ) ) !== null ) {
            if ( match.index > last ) out.push( text.slice( last, match.index ) );

            const target = match[ 1 ].trim( ).replace( /^:/, "" );

            out.push( {
                type : "a",
                attr : { href : mw.util.getUrl( target ) },
                text : match[ 2 ] ? match[ 2 ] : target
            } );

            last = pattern.lastIndex;
        }

        if ( last < text.length ) out.push( text.slice( last ) );

        return out;
    };

    /* ------------------------------------------------------------------ *
     * DOM builder
     *
     * Builds elements from descriptors:
     * { type, id, classes, attr, data, props, events, text, html,
     *   children, condition }
     * Children may be descriptors, DOM nodes, strings or arrays.
     * ------------------------------------------------------------------ */

    const SVG_NS = "http://www.w3.org/2000/svg";

    const SVG_TAGS = new Set( [ "svg", "g", "circle", "path", "rect", "line", "polyline", "polygon", "use" ] );

    const build = ( node ) => {
        if ( node === null || node === undefined || node === false ) return null;

        if ( node instanceof Node ) return node;

        if ( typeof node === "string" || typeof node === "number" ) {
            return document.createTextNode( String( node ) );
        }

        if ( Array.isArray( node ) ) {
            const fragment = document.createDocumentFragment( );
            node.forEach( ( child ) => {
                const built = build( child );
                if ( built ) fragment.append( built );
            } );
            return fragment;
        }

        if ( !isPlainObject( node ) ) return null;

        if ( node.hasOwnProperty( "condition" ) ) {
            const ok = typeof node.condition === "function" ? node.condition( ) : node.condition;
            if ( !ok ) return null;
        }

        const type = node.type || "div";

        if ( type === "#text" ) return document.createTextNode( node.text || "" );

        const el = SVG_TAGS.has( type ) ?
            document.createElementNS( SVG_NS, type ) :
            document.createElement( type );

        if ( node.id ) el.id = node.id;

        const classes = node.classes || node.classNames ||
            ( node.className ? String( node.className ).split( /\s+/ ) : [ ] );

        [ ].concat( classes ).filter( Boolean ).forEach( ( c ) => el.classList.add( c ) );

        pairs( node.attr || node.attributes ).forEach( ( [ k, v ] ) => {
            if ( v === null || v === undefined || v === false ) return;
            el.setAttribute( k, v === true ? "" : String( v ) );
        } );

        pairs( node.data || node.dataset ).forEach( ( [ k, v ] ) => {
            if ( v === null || v === undefined ) return;
            el.setAttribute( "data-" + k, String( v ) );
        } );

        pairs( node.props ).forEach( ( [ k, v ] ) => {
            el[ k ] = v;
        } );

        pairs( node.events || node.on ).forEach( ( [ k, v ] ) => {
            if ( typeof v === "function" ) el.addEventListener( k, v );
        } );

        if ( node.html !== undefined && node.html !== null ) {
            el.innerHTML = node.html;
        } else if ( node.text !== undefined && node.text !== null ) {
            el.textContent = node.text;
        }

        const children = node.child ? [ node.child ] : node.children;

        if ( children ) {
            const built = build( [ ].concat( children ) );
            if ( built ) el.append( built );
        }

        if ( node.checked ) el.checked = true;
        if ( node.selected ) el.selected = true;
        if ( node.value !== undefined ) el.value = node.value;
        if ( node.parent instanceof Node ) node.parent.append( el );

        return el;
    };

    /**
     * A round avatar descriptor: `className` on the wrapper and
     * `className-image` on the image.
     */
    const avatar = ( className, src, alt, size ) => ( {
        type : "div",
        classes : [ className, "wds-avatar" ],
        children : [ {
            type : "img",
            classes : [ className + "-image", "wds-avatar__image" ],
            attr : { src : src, alt : alt, width : size, height : size, loading : "lazy" }
        } ]
    } );

    /* ------------------------------------------------------------------ *
     * Preferences: options the user changes from the rail, saved per
     * browser
     * ------------------------------------------------------------------ */

    const PREFERENCES_KEY = `${NAME}-preferences`;

    const loadPreferences = ( ) => {
        try {
            const prefs = JSON.parse( localStorage.getItem( PREFERENCES_KEY ) );
            return isPlainObject( prefs ) ? prefs : { };
        } catch ( e ) {
            return { };
        }
    };

    const savePreferences = ( prefs ) => {
        try {
            localStorage.setItem( PREFERENCES_KEY, JSON.stringify( prefs ) );
        } catch ( e ) { /* storage unavailable */ }
    };

    /* ------------------------------------------------------------------ *
     * Pager: loads a list one page at a time, dropping duplicates
     * ------------------------------------------------------------------ */

    class Pager {
        /**
         * @param {Object} o
         * @param {Function} o.fetch `( cursor ) => Promise<response>`; the
         *  cursor is null for the first page
         * @param {Function} o.read `( response, cursor ) => { items, next }`;
         *  `next` is the cursor of the following page, or null at the end
         * @param {Function} o.getKey Returns a unique key per item
         */
        constructor( o ) {
            this.fetch = o.fetch;
            this.read = o.read;
            this.getKey = o.getKey;
            this.cursor = null;
            this.done = false;
            this.pending = null;
            this.seen = new Set( );
        }

        /** Whether there are more pages to load */
        get hasMore( ) {
            return !this.done;
        }

        /** Whether a request is in progress */
        get busy( ) {
            return this.pending !== null;
        }

        /** Fetches the next page and resolves with its new (unseen) items */
        next( ) {
            if ( this.pending ) return this.pending;
            if ( this.done ) return Promise.resolve( [ ] );

            const cursor = this.cursor;

            this.pending = Promise.resolve( this.fetch( cursor ) )
                .then( ( response ) => {
                    const page = this.read( response, cursor );

                    this.cursor = page.next === undefined ? null : page.next;
                    this.done = this.cursor === null;

                    return page.items.filter( ( item ) => this.isNew( item ) );
                } )
                .finally( ( ) => {
                    this.pending = null;
                } );

            return this.pending;
        }

        isNew( item ) {
            const key = this.getKey( item );

            if ( key === undefined || key === null ) return true;
            if ( this.seen.has( key ) ) return false;

            this.seen.add( key );
            return true;
        }
    }

    /** A Pager `read` function for a MediaWiki API list query */
    const readApiList = ( listKey, continueKey ) => ( response ) => {
        if ( !response ) throw new Error( "empty response" );

        return {
            items : ( response.query && response.query[ listKey ] ) || [ ],
            next : ( response.continue && response.continue[ continueKey ] ) || null
        };
    };

    /* ------------------------------------------------------------------ *
     * WikitextScanner: finds categories, files and templates in wikitext
     * ------------------------------------------------------------------ */

    class WikitextScanner {
        constructor( ) {
            this.categoryPrefix = MW_CONFIG.wgFormattedNamespaces[ 14 ];
            this.filePrefix = MW_CONFIG.wgFormattedNamespaces[ 6 ];
            this.templatePrefix = MW_CONFIG.wgFormattedNamespaces[ 10 ];
            this.categoryPattern = WikitextScanner.linkPattern( 14 );
            this.filePattern = WikitextScanner.linkPattern( 6 );
        }

        /** All local names and aliases of a namespace (e.g. File, Image) */
        static namespaceNames( id ) {
            const ids = MW_CONFIG.wgNamespaceIds || { };
            const names = Object.keys( ids ).filter( ( k ) => ids[ k ] === id );

            if ( MW_CONFIG.wgFormattedNamespaces[ id ] ) names.push( MW_CONFIG.wgFormattedNamespaces[ id ] );

            return unique( names.map( ( n ) => n.replace( /_/g, " " ).toLowerCase( ) ) )
                .filter( Boolean );
        }

        /** Matches [[Namespace:Name|...]] links, capturing the name */
        static linkPattern( id ) {
            const names = WikitextScanner.namespaceNames( id )
                .map( ( n ) => n.split( /[ _]+/ ).map( regesc ).join( "[ _]+" ) );

            return new RegExp(
                "\\[\\[\\s*(?:" + names.join( "|" ) + ")\\s*:\\s*([^\\[\\]\\|#]+?)\\s*(?=[\\|\\]#])",
                "gi"
            );
        }

        static matchAll( pattern, text ) {
            const out = [ ];
            let match;

            pattern.lastIndex = 0;

            while ( ( match = pattern.exec( text ) ) !== null ) out.push( match[ 1 ] );

            return out;
        }

        categories( text ) {
            return unique( WikitextScanner.matchAll( this.categoryPattern, text )
                .map( ( n ) => this.categoryPrefix + ":" + normalizeName( n ) ) );
        }

        files( text ) {
            return unique( WikitextScanner.matchAll( this.filePattern, text )
                .map( ( n ) => this.filePrefix + ":" + normalizeName( n ) ) );
        }

        /** Returns the full titles of transcluded templates/pages */
        templates( text ) {
            // Removes template parameters ({{{1}}})
            const stripped = text.replace( PARAMETER_PATTERN, "" );

            return unique( WikitextScanner.matchAll( TEMPLATE_PATTERN, stripped )
                .map( ( raw ) => this.templateTitle( raw ) )
                .filter( Boolean ) );
        }

        templateTitle( raw ) {
            const name = raw.replace( /[ _]+/g, " " ).trim( );

            // Parser functions and magic words
            if ( !name || name.charAt( 0 ) === "#" ) return null;
            if ( name === name.toUpperCase( ) && MAGIC_WORDS.has( name ) ) return null;

            // Transcluded main namespace page ({{:Page}})
            if ( name.charAt( 0 ) === ":" ) return normalizeName( name.slice( 1 ) ) || null;

            const colon = name.indexOf( ":" );

            if ( colon > -1 ) {
                const prefix = name.slice( 0, colon ).trim( ).replace( / /g, "_" ).toLowerCase( );
                const ns = ( MW_CONFIG.wgNamespaceIds || { } )[ prefix ];

                // Not a namespace, so it is a parser function ({{lc:...}})
                if ( ns === undefined ) return null;

                const formatted = MW_CONFIG.wgFormattedNamespaces[ ns ];

                return ( formatted ? formatted + ":" : "" ) + normalizeName( name.slice( colon + 1 ) );
            }

            return this.templatePrefix + ":" + normalizeName( name );
        }
    }

    /** Display name of a template title ("Template:Foo" => "Foo") */
    const templateName = ( title ) => {
        const prefix = MW_CONFIG.wgFormattedNamespaces[ 10 ] + ":";
        return title.startsWith( prefix ) ? title.slice( prefix.length ) : title;
    };

    /* ------------------------------------------------------------------ *
     * Avatars
     * ------------------------------------------------------------------ */

    /** User ID => Promise<avatar URL> */
    const AVATAR_CACHE = new Map( );

    const fetchAvatar = ( userid, timeout ) => {
        if ( !userid ) return Promise.resolve( DEFAULT_AVATAR );

        if ( !AVATAR_CACHE.has( userid ) ) {
            AVATAR_CACHE.set( userid, new Promise( ( resolve ) => {
                $.ajax( {
                    url : mw.util.wikiScript( "wikia" ),
                    type : "POST",
                    dataType : "json",
                    timeout : timeout,
                    data : {
                        controller : "UserProfile",
                        method : "getUserData",
                        userId : userid,
                        format : "json"
                    }
                } )
                    .done( ( d ) => resolve( ( d && d.userData && d.userData.avatar ) || DEFAULT_AVATAR ) )
                    .fail( ( ) => resolve( DEFAULT_AVATAR ) );
            } ) );
        }

        return AVATAR_CACHE.get( userid );
    };

    /* ------------------------------------------------------------------ *
     * ChangesSource: Recent Changes and Watchlist entries
     * ------------------------------------------------------------------ */

    /** The base of every source: loads entries through `this.pager` */
    class Source {
        /**
         * @param {WikiActivity} wa
         */
        constructor( wa ) {
            this.wa = wa;
        }

        get hasMore( ) {
            return this.pager.hasMore;
        }

        get busy( ) {
            return this.pager.busy;
        }
    }

    class ChangesSource extends Source {
        constructor( wa ) {
            super( wa );
            this.isWatchlist = wa.type === "watchlist";
            this.pager = new Pager( Object.assign( {
                fetch : ( cont ) => post( this.wa.api, this.query( cont ) ),
                getKey : ( item ) => item.rcid || item.revid
            }, this.pagerOptions( ) ) );
        }

        /** How to read this source's list query */
        pagerOptions( ) {
            return {
                read : this.isWatchlist ?
                    readApiList( "watchlist", "wlcontinue" ) :
                    readApiList( "recentchanges", "rccontinue" )
            };
        }

        /** Finds categories, files and templates in revisions (created when first needed) */
        get scanner( ) {
            if ( !this._scanner ) this._scanner = new WikitextScanner( );
            return this._scanner;
        }

        /** The fields shared by Recent Changes, Watchlist and upload entries */
        static baseEntry( item ) {
            return {
                title : item.title,
                ns : item.ns,
                user : item.user || "",
                userid : item.userid || 0,
                anon : Boolean( item.anon ) || !item.userid,
                revid : 0,
                oldid : 0,
                timestamp : parseDate( item.timestamp ),
                section : "",
                summary : "",
                isTalk : false,
                isComment : false,
                categories : [ ],
                templates : [ ],
                files : [ ],
                images : [ ],
                avatar : DEFAULT_AVATAR
            };
        }

        /** Builds the list query */
        query( cont ) {
            const wa = this.wa;
            const p = this.isWatchlist ? "wl" : "rc";
            const show = [ "!minor" ];

            if ( !wa.showBotEdits ) show.push( "!bot" );

            const params = {
                action : "query",
                list : this.isWatchlist ? "watchlist" : "recentchanges"
            };

            if ( wa.hideMyEdits && wa.permissions.loggedIn ) params[ p + "excludeuser" ] = wa.permissions.userName;

            params[ `${p}prop` ] = [ "comment", "timestamp", "user", "title", "userid", "ids" ];
            params[ `${p}type` ] = [ "categorize", "edit", "new" ];
            params[ `${p}dir` ] = "older";
            params[ `${p}show` ] = show;
            params[ `${p}limit` ] = wa.limit;
            params[ `${p}namespace` ] = wa.namespaces;

            if ( cont ) params[ `${p}continue` ] = cont;

            return params;
        }

        /** Loads the next page of entries */
        next( ) {
            return this.pager.next( ).then( ( items ) => this.enrich( items.map( ( item ) => this.createEntry( item ) ) ) );
        }

        /** Creates the basic entry from a list item */
        createEntry( item ) {
            const isCategorize = item.type === "categorize";

            const entry = Object.assign( ChangesSource.baseEntry( item ), {
                kind : "change",
                type : item.type,
                trueType : item.type,
                // Categorization entries refer to the categorized page's
                // revision, so they get no diff
                revid : isCategorize ? 0 : ( item.revid || 0 ),
                oldid : isCategorize ? 0 : ( item.old_revid || 0 ),
                isTalk : IS_TALK.includes( item.ns ),
                isComment : IS_COMMENT.includes( item.ns )
            } );

            this.parseComment( entry, item.comment || "" );

            if ( entry.isComment ) {
                entry.type = "comment";
            } else if ( entry.section && entry.type === "edit" ) {
                entry.type = "edited-section";
            }

            return entry;
        }

        /** Splits the edit summary into section and text */
        parseComment( entry, comment ) {
            let text = comment.trim( );

            if ( entry.trueType === "new" ) {
                const prefix = this.wa.i18n.inContentLang( ).msg( "created-with" ).plain( );

                if ( prefix && text.startsWith( prefix ) ) {
                    text = text.slice( prefix.length ).trim( ).replace( /^"\s*|\s*"$/g, "" ).trim( );
                }
            }

            const section = SECTION_PATTERN.exec( text );

            if ( section ) {
                entry.section = section[ 1 ];
                text = section[ 2 ];
            }

            entry.summary = text;
        }

        /** The enrichment steps, run in order */
        enrichSteps( ) {
            return [ this.addRevisionData, this.addImages, this.addAvatars ];
        }

        /**
         * Adds categories, templates, images and avatars to the entries.
         * Each step is optional: failures and timeouts leave the defaults
         * in place.
         */
        enrich( entries ) {
            const steps = this.enrichSteps( ).reduce( ( done, step ) => done.then( ( ) =>
                withTimeout( step.call( this, entries ), this.wa.timeout, null ).catch( warn )
            ), Promise.resolve( ) );

            return steps.then( ( ) => entries.map( ( entry ) => this.finalize( entry ) ) );
        }

        /** Compares each revision with the previous one, in batches */
        addRevisionData( entries ) {
            const targets = entries.filter( ( e ) => e.revid );

            const revids = unique( targets.map( ( e ) =>
                e.oldid ? [ e.oldid, e.revid ] : [ e.revid ] ).flat( ) );

            if ( !revids.length ) return Promise.resolve( );

            const contents = new Map( );

            const requests = chunk( revids, REVISION_BATCH ).map( ( ids ) => post( this.wa.api, {
                action : "query",
                prop : "revisions",
                revids : ids,
                rvprop : [ "ids", "content" ],
                rvslots : "main"
            } ).then( ( data ) => {
                const pages = ( data.query && data.query.pages ) || [ ];

                pages.forEach( ( page ) => ( page.revisions || [ ] ).forEach( ( rev ) => {
                    const main = rev.slots && rev.slots.main;

                    if ( main && typeof main.content === "string" ) {
                        contents.set( rev.revid, { model : main.contentmodel, text : main.content } );
                    }
                } ) );
            } ).catch( warn ) );

            return Promise.all( requests ).then( ( ) => {
                targets.forEach( ( entry ) => this.diffEntry( entry, contents ) );
            } );
        }

        /** Finds what an edit added */
        diffEntry( entry, contents ) {
            const current = contents.get( entry.revid );

            if ( !current || current.model !== "wikitext" ) return;

            const previous = entry.oldid ? contents.get( entry.oldid ) : null;

            // The previous revision is deleted or not wikitext
            if ( entry.oldid && ( !previous || previous.model !== "wikitext" ) ) return;

            const before = previous ? previous.text : "";

            const added = ( fn ) => {
                const old = new Set( fn( before ) );
                return fn( current.text ).filter( ( x ) => !old.has( x ) );
            };

            const s = this.scanner;

            entry.categories = added( ( t ) => s.categories( t ) );
            entry.files = added( ( t ) => s.files( t ) );
            entry.templates = added( ( t ) => s.templates( t ) );

            if ( entry.categories.length && ( entry.type === "edit" || entry.type === "edited-section" ) ) {
                entry.type = "categorize";
            }
        }

        /** Fetches image URLs for added files, in batches */
        addImages( entries ) {
            const files = unique( entries.map( ( e ) => e.files ).flat( ) );

            if ( !files.length ) return Promise.resolve( );

            const info = new Map( );

            const requests = chunk( files, TITLE_BATCH ).map( ( titles ) => post( this.wa.api, {
                action : "query",
                prop : "imageinfo",
                iiprop : "url",
                iiurlwidth : 300,
                titles : titles
            } ).then( ( data ) => {
                const query = data.query || { };
                const pages = query.pages || [ ];
                const normalized = new Map( ( query.normalized || [ ] ).map( ( n ) => [ n.to, n.from ] ) );

                pages.forEach( ( page ) => {
                    const ii = page.imageinfo && page.imageinfo[ 0 ];
                    if ( !ii ) return;

                    const image = {
                        title : page.title,
                        src : ii.thumburl || ii.url,
                        url : ii.descriptionurl
                    };

                    info.set( page.title, image );

                    if ( normalized.has( page.title ) ) info.set( normalized.get( page.title ), image );
                } );
            } ).catch( warn ) );

            return Promise.all( requests ).then( ( ) => {
                entries.forEach( ( entry ) => {
                    entry.images = entry.files
                        .map( ( title ) => info.get( title ) )
                        .filter( Boolean );
                } );
            } );
        }

        addAvatars( entries ) {
            return Promise.all( entries.map( ( entry ) =>
                fetchAvatar( entry.userid, this.wa.timeout ).then( ( avatar ) => {
                    entry.avatar = avatar;
                } ) ) );
        }

        /** Adds the display properties */
        finalize( entry ) {
            entry.icon = ICON_NAMES.has( entry.type ) ? entry.type : "edit";
            entry.editedKey = entry.trueType === "new" ? "created" : "edited";
            entry.hasDiff = entry.oldid !== 0;
            entry.summaryKey = entry.trueType === "new" ? "new-page" :
                entry.section ? "edited-section" : "summary";
            return entry;
        }
    }

    /* ------------------------------------------------------------------ *
     * ImagesSource: file uploads (the upload log)
     * ------------------------------------------------------------------ */

    class ImagesSource extends ChangesSource {
        pagerOptions( ) {
            return { read : readApiList( "logevents", "lecontinue" ), getKey : ( item ) => item.logid };
        }

        /** Builds the upload log query */
        query( cont ) {
            const params = {
                action : "query",
                list : "logevents",
                letype : "upload",
                leprop : [ "ids", "title", "type", "user", "userid", "timestamp", "comment" ],
                ledir : "older",
                lelimit : this.wa.limit
            };

            if ( cont ) params.lecontinue = cont;

            return params;
        }

        /** Creates an entry from an upload log event */
        createEntry( item ) {
            return Object.assign( ChangesSource.baseEntry( item ), {
                kind : "upload",
                type : "upload",
                // "upload", "overwrite" (a new version) or "revert"
                trueType : item.action || "upload",
                logid : item.logid,
                summary : ( item.comment || "" ).trim( ),
                files : [ item.title ]
            } );
        }

        /** Uploads need thumbnails and avatars, but no revision content */
        enrichSteps( ) {
            return [ this.addImages, this.addAvatars ];
        }

        finalize( entry ) {
            entry.icon = "upload";
            entry.editedKey = "uploaded";
            entry.hasDiff = false;
            entry.summaryKey = "summary";
            return entry;
        }
    }

    /* ------------------------------------------------------------------ *
     * DiscussionsSource: Discussions posts
     * ------------------------------------------------------------------ */

    class DiscussionsSource extends Source {
        constructor( wa ) {
            super( wa );
            // The cursor is the page number (null for the first page)
            this.pager = new Pager( {
                fetch : ( page ) => this.fetchPage( page || 0 ),
                read : ( data, page ) => this.readPage( data, page || 0 ),
                getKey : ( post ) => post.id
            } );
        }

        get limit( ) {
            return Math.min( this.wa.limit, MAX_FEED_LIMIT );
        }

        /** Loads the next page of posts, grouped by thread */
        next( ) {
            return this.pager.next( ).then( ( posts ) => DiscussionsSource.groupThreads( posts
                .map( ( post ) => {
                    try {
                        return this.createEntry( post );
                    } catch ( e ) {
                        warn( "Failed to load post", post, e );
                        return null;
                    }
                } )
                .filter( Boolean ) ) );
        }

        readPage( data, page ) {
            const posts = ( data && data._embedded && data._embedded[ "doc:posts" ] ) || [ ];
            const links = data && data._links;
            const more = links ? Boolean( links.next ) : posts.length >= this.limit;

            return { items : posts, next : more ? page + 1 : null };
        }

        fetchPage( page ) {
            const wa = this.wa;
            const url = new URL( "/discussion/" + MW_CONFIG.wgCityId + "/posts", "https://services.fandom.com" );

            // Moderators see deleted posts if they opted in
            const viewableOnly = !( wa.permissions.isMod && wa.showDeleted );

            url.searchParams.set( "limit", this.limit );
            url.searchParams.set( "page", page );
            url.searchParams.set( "viewableOnly", viewableOnly );

            return fetchJSON( url, {
                credentials : "include",
                headers : { Accept : "application/hal+json" }
            }, DISCUSSIONS_TIMEOUT );
        }

        /**
         * Groups posts by thread, like the legacy feed. Each thread lists
         * its most recent messages, oldest first.
         */
        static groupThreads( posts ) {
            const threads = new Map( );

            posts.forEach( ( post ) => {
                const key = post.threadId || post.messageId;

                if ( !threads.has( key ) ) {
                    threads.set( key, {
                        kind : "thread",
                        type : "thread",
                        icon : "comment",
                        title : post.title,
                        threadId : post.threadId,
                        forumName : post.forumName,
                        forumId : post.forumId,
                        tags : [ ],
                        isLocked : post.isLocked,
                        isDeleted : post.isThreadDeleted,
                        timestamp : null,
                        postCount : 0,
                        posts : [ ]
                    } );
                }

                const thread = threads.get( key );

                thread.posts.push( post );
                thread.postCount = Math.max( thread.postCount, post.threadPostCount || 0 );

                // The thread was started in this batch
                if ( !post.isReply ) thread.icon = "add";
                if ( post.tags.length ) thread.tags = post.tags;

                if ( post.timestamp && ( !thread.timestamp || post.timestamp > thread.timestamp ) ) {
                    thread.timestamp = post.timestamp;
                }
            } );

            return Array.from( threads.values( ) ).map( ( thread ) => {
                thread.posts.sort( ( a, b ) => ( a.timestamp || 0 ) - ( b.timestamp || 0 ) );
                thread.total = thread.posts.length;
                // The thread's total, or at least the messages loaded here
                thread.messageCount = Math.max( thread.postCount, thread.total );
                thread.posts = thread.posts.slice( -MAX_THREAD_POSTS );
                return thread;
            } );
        }

        /** Fixes Discussions avatar URLs */
        static avatarURL( avatar ) {
            if ( !avatar ) return DEFAULT_AVATAR;

            if ( avatar.includes( "/messaging/" ) ) {
                return avatar.replace( /(\.(?:jpe?g|png|gif|webp)).*$/i, "$1/revision/latest" );
            }

            return avatar;
        }

        createEntry( post ) {
            const embedded = post._embedded || { };
            const thread = ( embedded.thread && embedded.thread[ 0 ] ) || { };
            const author = post.createdBy || { };
            const raw = String( post.rawContent || "" );
            const created = post.creationDate || { };

            const entry = {
                kind : "post",
                type : post.isReply ? "reply" : "post",
                icon : post.isReply ? "comment" : "add",
                title : thread.title || "",
                text : raw.length > 250 ? raw.slice( 0, 250 ).trim( ) + "..." : raw,
                username : author.name || "",
                userid : author.id,
                avatar : DiscussionsSource.avatarURL( author.avatarUrl ),
                timestamp : created.epochSecond ? new Date( created.epochSecond * 1000 ) : null,
                images : ( embedded.contentImages || [ ] ).map( ( i ) => i.url ).filter( Boolean ),
                embed : embedded.openGraph || [ ],
                messageId : post.id,
                threadId : post.threadId,
                forumName : post.forumName || "",
                forumId : post.forumId,
                isReply : Boolean( post.isReply ),
                tags : post.isReply ? [ ] :
                    ( thread.tags || [ ] ).map( ( t ) => t.articleTitle ).filter( Boolean ),
                // Total messages in the thread, when the API provides it
                threadPostCount : Number( thread.postCount ) || 0,
                isReported : this.wa.permissions.isMod ? Boolean( post.isReported ) : null,
                isLocked : Boolean( thread.isLocked ),
                isMessageDeleted : Boolean( post.isDeleted ),
                isThreadDeleted : Boolean( thread.isDeleted ),
                deleter : null,
                deleterId : null
            };

            entry.isDeleted = entry.isMessageDeleted || entry.isThreadDeleted;
            entry.usernameEncoded = entry.username.replace( /\s+/g, "_" );

            if ( entry.isMessageDeleted && post.lastDeletedBy ) {
                entry.deleter = post.lastDeletedBy.name;
                entry.deleterId = post.lastDeletedBy.id;
            }

            return entry;
        }
    }

    /* ------------------------------------------------------------------ *
     * FeedUI: renders the activity feed
     * ------------------------------------------------------------------ */

    class FeedUI {
        constructor( wa ) {
            this.wa = wa;
            this.entriesLoaded = false;

            this.header = build( { type : "header", id : "activity-feed-header", classes : [ "activity-feed-header" ] } );
            this.content = build( { type : "div", id : "activity-feed-content", classes : [ "activity-feed-content" ] } );
            this.rail = build( { type : "aside", id : "activity-feed-rail", classes : [ "activity-feed-rail" ] } );

            this.wrapper = build( {
                type : "section",
                id : "activity-feed-wrapper",
                classes : [ "activity-feed-wrapper" ],
                children : [ this.content, this.rail ]
            } );

            this.el = build( {
                type : "div",
                id : "activity-feed",
                classes : [ "activity-feed" ],
                children : [ this.header, this.wrapper ]
            } );

            // Closes the options dropdown when clicking elsewhere
            this.onDocumentClick = ( ev ) => {
                if ( this.headerOptions && !this.headerOptions.contains( ev.target ) ) {
                    this.toggleDropdown( false );
                }
            };

            document.addEventListener( "click", this.onDocumentClick );

            // Keeps "5 minutes ago" accurate while the page stays open,
            // and catches up when the tab becomes visible again
            this.onVisibilityChange = ( ) => this.updateTimes( );
            this.clock = setInterval( ( ) => this.updateTimes( ), 60 * 1000 );

            document.addEventListener( "visibilitychange", this.onVisibilityChange );

            this.renderHeader( );

            wa.target.append( this.el );
        }

        /* Helpers */

        destroy( ) {
            clearInterval( this.clock );
            document.removeEventListener( "click", this.onDocumentClick );
            document.removeEventListener( "visibilitychange", this.onVisibilityChange );
            this.el.remove( );
        }

        /** Removes an element's children (an element or a selector; default: the feed) */
        empty( el = this.el ) {
            const target = typeof el === "string" ? document.querySelector( el ) : el;
            if ( target ) target.replaceChildren( );
        }

        msg( ...args ) {
            return this.wa.msg( ...args );
        }

        /** A WDS icon by entry/icon type (see ICON_NAMES), or null */
        getIcon( name ) {
            return ICON_NAMES.has( name ) ? this.wdsIcon( ICON_NAMES.get( name ) ) : null;
        }

        /** A WDS icon by its own name, or null */
        wdsIcon( name ) {
            try {
                return this.wa.wds.icon( name );
            } catch ( e ) {
                return null;
            }
        }

        /** The round icon beside an entry */
        iconContainer( name, icon ) {
            return {
                type : "div",
                classes : [ "activity-feed-icon-container" ],
                data : { icon : name },
                children : [ {
                    type : "span",
                    classes : [ "activity-feed-icon-wrapper" ],
                    children : [ icon ]
                } ]
            };
        }

        /** A titled section (summary, categories, templates, images) */
        section( name, titleHTML, children ) {
            return {
                type : "section",
                classes : [ "activity-feed-section" ],
                data : { type : name },
                children : [
                    {
                        type : "div",
                        classes : [ "activity-feed-section-title" ],
                        html : titleHTML
                    },
                    {
                        type : "div",
                        classes : [ "activity-feed-section-field" ],
                        children : children
                    }
                ]
            };
        }

        /* Layout */

        renderHeader( ) {
            this.rcButton = build( {
                type : "div",
                classes : [ "activity-feed-rc-button-wrapper", "activity-feed-header-section" ],
                children : [ {
                    type : "a",
                    classes : [ "activity-feed-rc-button", "wds-button" ],
                    attr : { href : mw.util.getUrl( "Special:RecentChanges" ) },
                    text : this.msg( "recentchanges-text" ).plain( )
                } ]
            } );

            this.headerTabs = build( {
                type : "nav",
                classes : [ "activity-feed-tabs-container", "activity-feed-header-section" ]
            } );

            this.dropdownToggle = build( {
                type : "div",
                classes : [ "activity-feed-dropdown" ],
                attr : {
                    role : "button",
                    tabindex : "0",
                    "aria-haspopup" : "true",
                    "aria-expanded" : "false"
                },
                events : {
                    click : ( ) => this.toggleDropdown( ),
                    keydown : ( ev ) => {
                        if ( ev.key === "Enter" || ev.key === " " ) {
                            ev.preventDefault( );
                            this.toggleDropdown( );
                        }
                    }
                },
                children : [ this.getIcon( "options" ) ]
            } );

            this.dropdown = build( {
                type : "section",
                classes : [ "activity-feed-dropdown-content" ],
                children : [ {
                    type : "div",
                    classes : [ "activity-feed-limit-container", "activity-feed-select" ],
                    children : [
                        {
                            type : "nav",
                            classes : [ "activity-feed-limit-nav", "activity-feed-select-dropdown" ],
                            children : [
                                {
                                    type : "span",
                                    classes : [ "activity-feed-limit-counter", "activity-feed-select-label" ],
                                    text : String( this.wa.limit )
                                },
                                {
                                    type : "ul",
                                    classes : [ "activity-feed-limits", "activity-feed-select-list" ],
                                    children : LIMITS.map( ( limit ) => this.renderLimit( limit ) )
                                }
                            ]
                        },
                        {
                            type : "span",
                            classes : [ "activity-feed-limit-desc", "activity-feed-select-desc" ],
                            text : this.msg( "wa-limit-desc" ).plain( )
                        }
                    ]
                } ]
            } );

            this.headerOptions = build( {
                type : "nav",
                classes : [ "activity-feed-options", "activity-feed-header-section" ],
                children : [ this.dropdownToggle, this.dropdown ]
            } );

            this.header.append( this.rcButton, this.headerTabs, this.headerOptions );
        }

        renderLimit( limit ) {
            return {
                type : "li",
                classes : [ "activity-feed-select-list-item", "activity-feed-limit" ],
                attr : { "aria-selected" : String( limit === this.wa.limit ) },
                text : String( limit ),
                events : {
                    click : ( ) => this.wa.load( limit )
                }
            };
        }

        toggleDropdown( force ) {
            if ( !this.dropdown ) return;

            const open = this.dropdown.classList.toggle( "active", force );

            this.dropdownToggle.setAttribute( "aria-expanded", String( open ) );
        }

        addSpinner( ) {
            this.spinner = build( {
                type : "svg",
                classes : [ "wds-spinner", "wds-spinner__block" ],
                attr : {
                    width : "66",
                    height : "66",
                    viewBox : "0 0 66 66",
                    xmlns : SVG_NS
                },
                children : [ {
                    type : "g",
                    attr : { transform : "translate(33, 33)" },
                    children : [ {
                        type : "circle",
                        classes : [ "wds-spinner__stroke" ],
                        attr : {
                            fill : "none",
                            "stroke-width" : "2",
                            "stroke-dasharray" : "188.49555921538757",
                            "stroke-dashoffset" : "188.49555921538757",
                            "stroke-linecap" : "round",
                            r : "30"
                        }
                    } ]
                } ]
            } );

            this.renderContent( this.spinner );
        }

        renderContent( content ) {
            if ( content instanceof Node ) {
                this.empty( this.content );
                this.content.append( content );
            } else if ( typeof content === "string" ) {
                this.content.innerHTML = content;
            } else if ( isPlainObject( content ) || Array.isArray( content ) ) {
                this.empty( this.content );
                const built = build( content );
                if ( built ) this.content.append( built );
            }
        }

        setType( type ) {
            this.el.dataset.type = TAB_ORDER.includes( type ) ? type : this.wa.type;
            this.type = this.el.dataset.type;
        }

        setTheme( name = this.wa.themeName ) {
            Array.from( this.el.classList )
                .filter( ( c ) => c !== "activity-feed" )
                .forEach( ( c ) => this.el.classList.remove( c ) );

            this.el.classList.add( "activity-feed-theme-" + name );
            this.el.dataset.theme = name;
        }

        addHeaderTabs( tabs ) {
            this.tabs = build( {
                type : "ul",
                id : "activity-feed-tabs",
                classes : [ "activity-feed-tabs" ],
                children : tabs.map( ( tab ) => this.renderTab( tab ) )
            } );

            this.empty( this.headerTabs );
            this.headerTabs.append( this.tabs );
        }

        renderTab( tab ) {
            const page = this.msg( "wa-tab-" + tab + "-page" ).plain( );
            const isCurrent = this.wa.type === tab;

            return {
                type : "li",
                classes : isCurrent ? [ "activity-feed-tab", "current" ] : [ "activity-feed-tab" ],
                data : { name : tab },
                children : [ {
                    type : "a",
                    classes : [ "activity-feed-tab-link" ],
                    attr : {
                        href : mw.util.getUrl( page ),
                        "aria-current" : isCurrent ? "page" : null
                    },
                    text : this.msg( "wa-tab-" + tab + "-text" ).plain( )
                } ]
            };
        }

        /** Adds a module to the rail */
        createModule( opts ) {
            const classes = [ "activity-feed-module" ];
            const heading = [ ];

            const icon = opts.icon ? this.wdsIcon( opts.icon ) : null;

            if ( icon ) {
                classes.push( "has-icon" );
                heading.push( { type : "div", classes : [ "activity-feed-module-icon" ], children : [ icon ] } );
            }

            if ( opts.title ) {
                classes.push( "has-title" );
                heading.push( { type : "span", classes : [ "activity-feed-module-title" ], text : opts.title } );
            }

            if ( typeof opts.classes === "string" ) {
                classes.push.apply( classes, opts.classes.split( /\s+/ ).filter( Boolean ) );
            } else if ( Array.isArray( opts.classes ) ) {
                classes.push.apply( classes, opts.classes );
            }

            if ( !opts.background ) classes.push( "no-background" );

            const content = opts.content;

            const module = build( {
                type : "section",
                id : opts.id || null,
                classes : classes,
                children : [
                    heading.length ? {
                        type : "h2",
                        classes : [ "activity-feed-module-heading" ],
                        children : heading
                    } : null,
                    content ? {
                        type : "div",
                        classes : [ "activity-feed-module-content" ],
                        // Strings are treated as HTML
                        html : typeof content === "string" ? content : null,
                        children : typeof content === "string" ? null : [ content ]
                    } : null
                ]
            } );

            this.rail.append( module );

            return module;
        }

        /* Entries */

        addEntries( entries ) {
            const isPost = this.wa.type === "feeds";

            if ( !this.entriesLoaded ) {
                const prefix = isPost ? "activity-feed-post-entries" : "activity-feed-entries";

                this.list = build( { type : "ul", id : prefix, classes : [ prefix ] } );

                this.more = build( {
                    type : "div",
                    id : "activity-feed-more",
                    classes : [ "activity-feed-more" ],
                    children : [ {
                        type : "a",
                        id : "activity-feed-more-button",
                        classes : [ "activity-feed-more-button" ],
                        attr : { href : "#" },
                        text : this.msg( "see-more-activity" ).plain( ),
                        events : {
                            click : ( ev ) => {
                                ev.preventDefault( );
                                this.wa.loadMore( );
                            }
                        }
                    } ]
                } );

                this.entries = build( {
                    type : "nav",
                    id : prefix + "-wrapper",
                    classes : [ prefix + "-wrapper" ],
                    children : [ this.list, this.more ]
                } );

                this.renderContent( this.entries );
                this.entriesLoaded = true;
            }

            const fragment = document.createDocumentFragment( );

            entries.forEach( ( entry ) => {
                try {
                    const el = isPost ? this.renderFeedsEntry( entry ) : this.renderEntry( entry );
                    if ( el ) fragment.append( el );
                } catch ( e ) {
                    warn( "Failed to render entry", entry, e );
                }
            } );

            this.list.append( fragment );
        }

        /** Shows or hides the "see more" button */
        toggleMore( show ) {
            if ( this.more ) this.more.hidden = !show;
        }

        renderEntry( entry ) {
            return build( {
                type : "li",
                classes : [ "activity-feed-entry" ],
                data : { type : entry.type, icon : entry.icon, ns : entry.ns },
                children : this.renderChildren( entry )
            } );
        }

        renderFeedsEntry( entry ) {
            return build( {
                type : "li",
                classes : [ "activity-feed-post-entry" ],
                data : {
                    type : entry.type,
                    icon : entry.icon,
                    deleted : entry.isDeleted ? "true" : null,
                    locked : entry.isLocked ? "true" : null
                },
                children : this.renderChildren( entry )
            } );
        }

        renderChildren( entry ) {
            const wa = this.wa;
            const custom = wa.customRendering && wa.customRendering[ wa.type ];

            if ( typeof custom === "function" ) return custom.call( wa, entry, this, wa );

            return wa.type === "feeds" ? this.renderPost( entry ) : this.renderActivity( entry );
        }

        /* Recent Changes and Watchlist entries */

        renderActivity( entry ) {
            return [
                this.renderIcon( entry ),
                this.renderDetails( entry ),
                this.renderActions( entry )
            ];
        }

        renderIcon( entry ) {
            const icon = this.getIcon( entry.icon );
            return icon ? this.iconContainer( entry.icon, icon ) : null;
        }

        renderDetails( entry ) {
            return {
                type : "section",
                classes : [ "activity-feed-details" ],
                children : [
                    this.renderTitle( entry ),
                    this.renderEdited( entry ),
                    this.renderSummary( entry ),
                    this.renderCategories( entry ),
                    this.renderTemplates( entry ),
                    this.renderImages( entry )
                ]
            };
        }

        renderTitle( entry ) {
            return {
                type : "header",
                classes : [ "activity-feed-page-title" ],
                children : [ {
                    type : "a",
                    classes : [ "activity-feed-page-title-text" ],
                    attr : { href : mw.util.getUrl( entry.title ) },
                    text : entry.title
                } ]
            };
        }

        renderEdited( entry ) {
            const userPage = entry.anon ?
                "Special:Contributions/" + entry.user :
                MW_CONFIG.wgFormattedNamespaces[ 2 ] + ":" + entry.user;

            return {
                type : "div",
                classes : [ "activity-feed-edited" ],
                children : [
                    {
                        type : "span",
                        classes : [ "activity-feed-edited-text" ],
                        text : this.wa.text( entry.editedKey, EDITED_FALLBACKS[ entry.editedKey ] || "" )
                    },
                    {
                        type : "a",
                        attr : { href : mw.util.getUrl( userPage ) },
                        children : [
                            this.renderAvatar( entry ),
                            {
                                type : "em",
                                classes : [ "activity-feed-edited-username" ],
                                text : entry.user
                            }
                        ]
                    },
                    this.renderTimeago( entry ),
                    this.renderDiff( entry )
                ]
            };
        }

        renderAvatar( entry ) {
            return avatar( "activity-feed-edited-avatar", entry.avatar, entry.user, 20 );
        }

        renderTimeago( entry ) {
            const date = parseDate( entry.timestamp );

            return {
                type : "time",
                classes : [ "activity-feed-timeago" ],
                attr : {
                    // Used to keep the text up to date
                    datetime : date ? date.toISOString( ) : null,
                    title : date ? date.toLocaleString( ) : null
                },
                html : timeAgo( this.wa.i18n, date )
            };
        }

        /** Refreshes every "time ago" in the feed */
        updateTimes( ) {
            if ( document.hidden ) return;

            this.el.querySelectorAll( ".activity-feed-timeago[datetime]" ).forEach( ( el ) => {
                const text = timeAgo( this.wa.i18n, el.getAttribute( "datetime" ) );
                if ( el.innerHTML !== text ) el.innerHTML = text;
            } );
        }

        renderDiff( entry ) {
            if ( !entry.hasDiff ) return null;

            return {
                type : "a",
                classes : [ "activity-feed-diff" ],
                attr : {
                    href : mw.util.getUrl( entry.title, { diff : entry.revid, oldid : entry.oldid } )
                },
                children : [ this.getIcon( "diff" ) ]
            };
        }

        renderSummary( entry ) {
            if ( !entry.summary && !entry.section ) return null;

            const children = [ ];

            if ( entry.section ) {
                children.push( {
                    type : "a",
                    classes : [ "activity-feed-summary-section" ],
                    attr : { href : mw.util.getUrl( entry.title + "#" + entry.section ) },
                    text : "→" + entry.section
                } );

                if ( entry.summary ) children.push( " " );
            }

            children.push.apply( children, wikiLinks( entry.summary ) );

            return this.section( "summary", this.msg( entry.summaryKey ).parse( ), children );
        }

        renderCategories( entry ) {
            if ( !entry.categories.length ) return null;

            const prefix = new RegExp( "^" + regesc( MW_CONFIG.wgFormattedNamespaces[ 14 ] ) + ":\\s*" );

            return this.section(
                "categories",
                this.msg( "added-category", entry.categories.length ).parse( ),
                entry.categories.map( ( category ) => ( {
                    type : "a",
                    classes : [ "activity-feed-category" ],
                    attr : { href : mw.util.getUrl( category ) },
                    text : category.replace( prefix, "" )
                } ) )
            );
        }

        renderTemplates( entry ) {
            if ( !entry.templates.length ) return null;

            return this.section(
                "templates",
                this.msg( "added-template", entry.templates.length ).parse( ),
                entry.templates.map( ( title ) => ( {
                    type : "a",
                    classes : [ "activity-feed-template" ],
                    attr : { href : mw.util.getUrl( title ) },
                    text : templateName( title )
                } ) )
            );
        }

        renderImages( entry ) {
            if ( !entry.images.length ) return null;

            // An upload shows its file, without the "Added photos" label
            if ( entry.kind === "upload" ) {
                return {
                    type : "div",
                    classes : [ "activity-feed-upload" ],
                    children : entry.images.map( ( image ) => this.renderImage( image ) )
                };
            }

            return this.section(
                "images",
                this.msg( "added-image", entry.images.length ).parse( ),
                entry.images.map( ( image ) => this.renderImage( image ) )
            );
        }

        renderImage( image ) {
            return {
                type : "figure",
                classes : [ "activity-feed-image-wrapper" ],
                children : [ {
                    type : "a",
                    classes : [ "activity-feed-image-link" ],
                    attr : { href : image.url, title : image.title },
                    children : [
                        {
                            type : "img",
                            classes : [ "activity-feed-image" ],
                            attr : { src : image.src, alt : image.title, loading : "lazy" },
                            data : { "file-url" : image.url }
                        },
                        {
                            type : "figcaption",
                            classes : [ "activity-feed-image-file-name" ],
                            text : image.title
                        }
                    ]
                } ]
            };
        }

        renderActions( entry ) {
            const actions = [
                this.renderAction( "undo", entry.hasDiff,
                    mw.util.getUrl( entry.title, { action : "edit", undo : entry.revid } ) ),
                this.renderAction( "block", this.wa.permissions.canBlock && entry.user,
                    mw.util.getUrl( "Special:Block/" + entry.user ) )
            ].filter( Boolean );

            if ( !actions.length ) return null;

            return {
                type : "div",
                classes : [ "activity-feed-actions", "wds-dropdown" ],
                children : [
                    {
                        type : "span",
                        classes : [ "activity-feed-actions-label", "wds-dropdown__toggle" ],
                        children : [ this.getIcon( "more" ) ]
                    },
                    {
                        type : "div",
                        classes : [ "activity-feed-actions-content", "wds-dropdown__content", "wds-is-not-scrollable" ],
                        children : [ {
                            type : "ul",
                            classes : [ "activity-feed-actions-list", "wds-list", "wds-is-linked" ],
                            children : actions
                        } ]
                    }
                ]
            };
        }

        renderAction( name, condition, url ) {
            if ( !condition ) return null;

            return {
                type : "li",
                data : { action : name },
                children : [ {
                    type : "a",
                    attr : { href : url },
                    text : this.msg( "wa-actions-" + name ).plain( )
                } ]
            };
        }

        /* Discussions entries */

        /** A thread: its title, then its latest messages */
        renderPost( entry ) {
            const posts = entry.posts || [ entry ];

            return [
                this.renderPostIcon( entry ),
                {
                    type : "section",
                    classes : [ "activity-feed-post-details" ],
                    children : [
                        this.renderPostTitle( entry ),
                        this.renderPostCount( entry ),
                        {
                            type : "ul",
                            classes : [ "activity-feed-post-messages" ],
                            children : posts.map( ( post ) => this.renderPostMessage( post ) )
                        },
                        this.renderPostTags( entry )
                    ]
                }
            ];
        }

        /** "13 messages" */
        renderPostCount( entry ) {
            const count = entry.messageCount || ( entry.posts ? entry.posts.length : 0 );

            if ( !count ) return null;

            const message = this.msg( "wa-feeds-messages", count );

            return {
                type : "div",
                classes : [ "activity-feed-post-count" ],
                data : { count : count },
                // English fallback until the message exists in the i18n file
                html : message.exists ? message.parse( ) : null,
                text : message.exists ? null : count + ( count === 1 ? " message" : " messages" )
            };
        }

        renderPostMessage( post ) {
            return {
                type : "li",
                classes : [ "activity-feed-post-message" ],
                data : {
                    type : post.type,
                    deleted : post.isMessageDeleted ? "true" : null
                },
                children : [ this.renderPostContent( post ) ]
            };
        }

        /** Discussions icons are WDS names ("comment", "add") */
        renderPostIcon( entry ) {
            return this.iconContainer( entry.icon, this.wdsIcon( entry.icon ) );
        }

        renderPostTitle( entry ) {
            const base = MW_CONFIG.wgServer + MW_CONFIG.wgScriptPath;
            const forumURL = new URL( base + "/f" );

            forumURL.searchParams.set( "catId", entry.forumId );
            forumURL.searchParams.set( "sort", "latest" );

            return {
                type : "header",
                classes : [ "activity-feed-post-title" ],
                children : [ {
                    type : "div",
                    classes : [ "activity-feed-post-title-content" ],
                    children : [
                        {
                            type : "a",
                            classes : [ "activity-feed-post-title-text" ],
                            attr : { href : base + "/f/p/" + entry.threadId },
                            text : entry.title
                        },
                        { type : "span", text : this.msg( "wa-feeds-in" ).plain( ) },
                        {
                            type : "a",
                            attr : { href : String( forumURL ) },
                            text : entry.forumName
                        }
                    ]
                } ]
            };
        }

        renderPostContent( entry ) {
            return {
                type : "div",
                classes : [ "activity-feed-post-content-wrapper" ],
                children : [
                    avatar( "activity-feed-post-avatar", entry.avatar, entry.username, 36 ),
                    {
                        type : "section",
                        classes : [ "activity-feed-post-content" ],
                        children : [
                            {
                                type : "div",
                                classes : [ "activity-feed-post-edited-by" ],
                                children : this.renderPostEdited( entry )
                            },
                            {
                                type : "div",
                                classes : [ "activity-feed-post-text" ],
                                children : [
                                    {
                                        type : "span",
                                        classes : [ "activity-feed-post-text-content" ],
                                        text : entry.text
                                    },
                                    // The time follows the text, as in the legacy feed
                                    this.renderTimeago( entry )
                                ]
                            },
                            this.renderPostImages( entry )
                        ]
                    }
                ]
            };
        }

        renderPostEdited( entry ) {
            const wa = this.wa;
            const wallKey = wa.wallsEnabled ? "wall" : "talk";
            const wallNS = MW_CONFIG.wgFormattedNamespaces[ wa.wallsEnabled ? NS_MESSAGE_WALL : 3 ];
            const editedKey = entry.isReply ? "commented" : "created";
            const user = entry.usernameEncoded;

            const link = ( href, text ) => ( { type : "a", attr : { href : href }, text : text } );

            const links = [
                "(",
                link( mw.util.getUrl( wallNS + ":" + user ), this.msg( "wa-feeds-post-" + wallKey ).plain( ) ),
                "|",
                link( mw.util.getUrl( "Special:Contributions/" + user ), this.msg( "wa-feeds-post-contribs" ).plain( ) )
            ];

            if ( wa.permissions.canBlock ) {
                links.push( "|", link( mw.util.getUrl( "Special:Block/" + user ), this.msg( "wa-feeds-post-block" ).plain( ) ) );
            }

            links.push( ")" );

            return [
                {
                    type : "span",
                    classes : [ "activity-feed-post-edited-text" ],
                    text : this.msg( "wa-feeds-post-" + editedKey + "-key" ).plain( )
                },
                {
                    type : "a",
                    classes : [ "activity-feed-post-edited-user" ],
                    attr : { href : MW_CONFIG.wgServer + MW_CONFIG.wgScriptPath + "/f/u/" + entry.userid },
                    text : entry.username
                },
                {
                    type : "span",
                    classes : [ "activity-feed-post-edited-links" ],
                    children : links
                }
            ];
        }

        renderPostImages( entry ) {
            if ( !entry.images.length ) return null;

            return {
                type : "div",
                classes : [ "activity-feed-post-images" ],
                children : entry.images.map( ( src ) => ( {
                    type : "figure",
                    classes : [ "activity-feed-image-wrapper" ],
                    children : [ {
                        type : "img",
                        classes : [ "activity-feed-image" ],
                        attr : { src : src, alt : "", loading : "lazy" }
                    } ]
                } ) )
            };
        }

        renderPostTags( entry ) {
            if ( !entry.tags || !entry.tags.length ) return null;

            return {
                type : "div",
                classes : [ "activity-feed-post-tags" ],
                children : entry.tags.map( ( title ) => ( {
                    type : "a",
                    classes : [ "activity-feed-post-tag" ],
                    attr : { href : mw.util.getUrl( title ) },
                    text : title
                } ) )
            };
        }

        /* Aliases kept for user scripts */

        createElement( type, options ) {
            if ( typeof type !== "string" ) return build( type );
            return build( Object.assign( { }, options, { type : type } ) );
        }

        appendTo( el ) {
            if ( el instanceof Element ) el.append( this.el );
        }

        addFeedsEntries( entries ) {
            this.addEntries( entries );
        }
    }

    /* ------------------------------------------------------------------ *
     * Rail: built-in modules beside the feed
     * ------------------------------------------------------------------ */

    /** Rail data, kept across reloads of the feed (key => Promise) */
    const RAIL_CACHE = new Map( );

    const railCached = ( key, load ) => {
        if ( !RAIL_CACHE.has( key ) ) {
            RAIL_CACHE.set( key, load( ).catch( ( e ) => {
                RAIL_CACHE.delete( key );
                throw e;
            } ) );
        }

        return RAIL_CACHE.get( key );
    };

    /** Formats a number for the user's language */
    const formatNumber = ( n ) => {
        try {
            return Number( n ).toLocaleString( mw.config.get( "wgUserLanguage" ) );
        } catch ( e ) {
            return String( n );
        }
    };

    /** Formats a date for the user's language (e.g. 11/26/2026) */
    const formatDate = ( date ) => {
        try {
            return date.toLocaleDateString( mw.config.get( "wgUserLanguage" ) );
        } catch ( e ) {
            return date.toISOString( ).slice( 0, 10 );
        }
    };

    class Rail {
        constructor( wa ) {
            this.wa = wa;
        }

        /** Adds the modules listed in the railModules option */
        render( ) {
            const names = Array.isArray( this.wa.railModules ) ? this.wa.railModules : [ ];

            names.forEach( ( name ) => {
                const method = this[ "render" + ucfirst( String( name ) ) ];

                if ( typeof method !== "function" ) return;

                try {
                    method.call( this );
                } catch ( e ) {
                    warn( "Failed to render rail module " + name, e );
                }
            } );

            mw.hook( "ucp.wikiactivity.rail" ).fire( this.wa, this );
        }

        /**
         * Adds a module whose content loads asynchronously. `load`
         * resolves with a descriptor; the module is removed on failure.
         */
        addModule( id, title, load ) {
            const body = build( {
                type : "div",
                classes : [ "activity-feed-rail-body" ],
                children : [ { type : "div", classes : [ "activity-feed-rail-loading" ] } ]
            } );

            const module = this.wa.createModule( {
                id : "activity-feed-rail-" + id,
                classes : [ "activity-feed-rail-module", "activity-feed-rail-module-" + id ],
                icon : RAIL_ICONS[ id ],
                title : title,
                content : body
            } );

            Promise.resolve( )
                .then( load )
                .then( ( content ) => {
                    body.textContent = "";
                    const built = build( content );
                    if ( built ) body.append( built );
                } )
                .catch( ( e ) => {
                    warn( "Failed to load rail module " + id, e );
                    if ( module ) module.remove( );
                } );

            return module;
        }

        empty( ) {
            return {
                type : "p",
                classes : [ "activity-feed-rail-empty" ],
                text : this.wa.text( "wa-rail-empty", "No recent activity." )
            };
        }

        /** "Last 7 days" */
        period( ) {
            return {
                type : "p",
                classes : [ "activity-feed-rail-note" ],
                html : this.wa.html( "wa-rail-period", ( n ) => "Last " + n + " days", RAIL_ACTIVITY_DAYS )
            };
        }

        /* Options */

        renderOptions( ) {
            const wa = this.wa;
            const toggles = [ ];

            if ( wa.type === "feeds" ) {
                if ( wa.permissions.isMod ) {
                    toggles.push( this.toggle( "showDeleted",
                        wa.html( "wa-rail-show-deleted", "Show deleted posts" ),
                        wa.showDeleted, ( on ) => ( { showDeleted : on } ) ) );
                }
            } else if ( wa.type !== "images" ) {
                // The upload log cannot filter bots or the current user
                toggles.push( this.toggle( "hideBots",
                    wa.html( "wa-rail-hide-bots", "Hide bot edits" ),
                    !wa.showBotEdits, ( on ) => ( { showBotEdits : !on } ) ) );

                if ( wa.permissions.loggedIn ) {
                    toggles.push( this.toggle( "hideMine",
                        wa.html( "wa-rail-hide-mine", "Hide my edits" ),
                        wa.hideMyEdits, ( on ) => ( { hideMyEdits : on } ) ) );
                }
            }

            toggles.push( this.toggle( "refresh",
                wa.html( "wa-rail-auto-refresh", "Refresh automatically" ),
                wa.refresh, ( on ) => ( { refresh : on } ) ) );

            // Switching classic off returns to the wiki's theme, or the
            // modern look if the wiki uses classic
            const wikiTheme = wa.options.themeName;
            const modernTheme = wikiTheme && wikiTheme !== CLASSIC_THEME ? wikiTheme : "main";

            toggles.push( this.toggle( "classic",
                wa.html( "wa-rail-classic", "Classic look" ),
                wa.isClassic( ), ( on ) => ( { themeName : on ? CLASSIC_THEME : modernTheme } ) ) );

            return wa.createModule( {
                id : "activity-feed-rail-options",
                classes : [ "activity-feed-rail-module", "activity-feed-rail-module-options" ],
                icon : RAIL_ICONS.options,
                title : wa.text( "wa-rail-options-title", "Options" ),
                content : build( { type : "ul", classes : [ "activity-feed-rail-toggles" ], children : toggles } )
            } );
        }

        /** A switch; `change( checked )` returns the preferences to save */
        toggle( name, labelHTML, checked, change ) {
            const id = "activity-feed-toggle-" + name;

            return {
                type : "li",
                classes : [ "activity-feed-rail-toggle" ],
                children : [
                    {
                        type : "input",
                        id : id,
                        classes : [ "activity-feed-rail-toggle-input" ],
                        attr : { type : "checkbox", role : "switch" },
                        checked : Boolean( checked ),
                        events : {
                            change : ( ev ) => this.wa.setPreferences( change( ev.target.checked ) )
                        }
                    },
                    {
                        type : "label",
                        classes : [ "activity-feed-rail-toggle-label" ],
                        attr : { for : id },
                        html : labelHTML
                    }
                ]
            };
        }

        /* Wiki statistics */

        renderStats( ) {
            const wa = this.wa;

            const load = ( ) => railCached( "stats", ( ) => post( wa.api, {
                action : "query",
                meta : "siteinfo",
                siprop : "statistics"
            } ).then( ( data ) => data.query.statistics ) );

            return this.addModule( "stats", wa.text( "wa-rail-stats-title", "Wiki statistics" ), ( ) =>
                load( ).then( ( stats ) => ( {
                    type : "div",
                    classes : [ "activity-feed-rail-stats" ],
                    children : RAIL_STATS
                        .filter( ( [ key ] ) => stats[ key ] !== undefined )
                        .map( ( [ key, message, fallback ] ) => ( {
                            type : "div",
                            classes : [ "activity-feed-rail-stat" ],
                            data : { stat : key },
                            children : [
                                {
                                    type : "span",
                                    classes : [ "activity-feed-rail-stat-value" ],
                                    text : formatNumber( stats[ key ] )
                                },
                                {
                                    type : "span",
                                    classes : [ "activity-feed-rail-stat-label" ],
                                    text : wa.text( message, fallback )
                                }
                            ]
                        } ) )
                } ) ) );
        }

        /* Recent images: a carousel of the newest files */

        renderImages( ) {
            const wa = this.wa;

            const load = ( ) => railCached( "images", ( ) => post( wa.api, {
                action : "query",
                generator : "allimages",
                gaisort : "timestamp",
                gaidir : "descending",
                gailimit : RAIL_IMAGES_SIZE,
                prop : "imageinfo",
                iiprop : [ "url", "timestamp" ],
                iiurlwidth : 300
            } ).then( ( data ) => ( ( data.query && data.query.pages ) || [ ] )
                .map( ( page ) => {
                    const ii = page.imageinfo && page.imageinfo[ 0 ];

                    return ii && {
                        title : page.title,
                        name : page.title.replace( /^[^:]+:/, "" ),
                        src : ii.thumburl || ii.url,
                        url : ii.descriptionurl,
                        timestamp : parseDate( ii.timestamp )
                    };
                } )
                .filter( Boolean )
                // Generator results are not ordered
                .sort( ( a, b ) => ( b.timestamp || 0 ) - ( a.timestamp || 0 ) ) ) );

            return this.addModule( "images", wa.text( "wa-rail-images-title", "Recent images" ), ( ) =>
                load( ).then( ( images ) => images.length ? this.carousel( images ) : this.empty( ) ) );
        }

        /** A horizontally scrolling row of image cards, with arrows */
        carousel( images ) {
            const track = build( {
                type : "ul",
                classes : [ "activity-feed-rail-carousel-track" ],
                children : images.map( ( image ) => this.imageCard( image ) )
            } );

            const arrow = ( dir ) => build( {
                type : "button",
                classes : [ "activity-feed-rail-carousel-arrow", "activity-feed-rail-carousel-" + dir ],
                attr : {
                    type : "button",
                    "aria-label" : this.wa.text( "wa-rail-carousel-" + dir, dir === "next" ? "Next" : "Previous" )
                },
                events : {
                    click : ( ) => track.scrollBy( {
                        left : ( dir === "next" ? 1 : -1 ) * track.clientWidth * 0.8,
                        behavior : "smooth"
                    } )
                }
            } );

            const prev = arrow( "prev" );
            const next = arrow( "next" );

            // Hides an arrow at its end of the track
            const update = ( ) => {
                const max = track.scrollWidth - track.clientWidth - 1;
                prev.hidden = track.scrollLeft <= 0;
                next.hidden = track.scrollLeft >= max;
            };

            track.addEventListener( "scroll", update, { passive : true } );
            requestAnimationFrame( update );

            return {
                type : "div",
                classes : [ "activity-feed-rail-carousel" ],
                children : [ track, prev, next ]
            };
        }

        imageCard( image ) {
            return {
                type : "li",
                classes : [ "activity-feed-rail-card" ],
                children : [ {
                    type : "a",
                    classes : [ "activity-feed-rail-card-link" ],
                    attr : { href : image.url, title : image.name },
                    children : [
                        {
                            type : "img",
                            classes : [ "activity-feed-rail-card-image" ],
                            attr : { src : image.src, alt : image.name, loading : "lazy" }
                        },
                        {
                            type : "span",
                            classes : [ "activity-feed-rail-card-title" ],
                            text : image.name
                        },
                        image.timestamp ? {
                            type : "time",
                            classes : [ "activity-feed-rail-card-date" ],
                            attr : { datetime : image.timestamp.toISOString( ) },
                            text : formatDate( image.timestamp )
                        } : null
                    ]
                } ]
            };
        }

        /* Top contributors and most edited pages */

        /** Recent changes over the last few days, shared by both modules */
        activity( ) {
            const wa = this.wa;
            const since = new Date( Date.now( ) - RAIL_ACTIVITY_DAYS * 24 * 3600 * 1000 );

            return railCached( "activity", ( ) => post( wa.api, {
                action : "query",
                list : "recentchanges",
                rcprop : [ "user", "userid", "title" ],
                rctype : [ "edit", "new" ],
                rcshow : [ "!bot" ],
                rcnamespace : wa.namespaces,
                rcend : since.toISOString( ),
                rclimit : "max"
            } ).then( ( data ) => ( data.query && data.query.recentchanges ) || [ ] ) );
        }

        /** Counts items by key; returns the top entries */
        static top( items, getKey ) {
            const counts = new Map( );

            items.forEach( ( item ) => {
                const key = getKey( item );
                if ( !key ) return;

                const entry = counts.get( key ) || { key : key, item : item, count : 0 };
                entry.count++;
                counts.set( key, entry );
            } );

            return Array.from( counts.values( ) )
                .sort( ( a, b ) => b.count - a.count )
                .slice( 0, RAIL_LIST_SIZE );
        }

        editCount( n ) {
            return this.wa.html( "wa-rail-edits", ( c ) => c === 1 ? "1 edit" : formatNumber( c ) + " edits", n );
        }

        /**
         * "Last 7 days", then a ranked list, or "No recent activity."
         *
         * @param {string} name "users" or "pages"
         * @param {Object[]} items { href, text, count, avatar? }
         */
        rankedList( name, items ) {
            if ( !items.length ) return [ this.period( ), this.empty( ) ];

            return [
                this.period( ),
                {
                    type : "ol",
                    classes : [ "activity-feed-rail-list", "activity-feed-rail-" + name ],
                    children : items.map( ( item ) => ( {
                        type : "li",
                        classes : [ "activity-feed-rail-list-item" ],
                        children : [
                            item.avatar ? avatar( "activity-feed-rail-avatar", item.avatar, "", 24 ) : null,
                            {
                                type : "a",
                                classes : [ "activity-feed-rail-list-link" ],
                                attr : { href : item.href },
                                text : item.text
                            },
                            {
                                type : "span",
                                classes : [ "activity-feed-rail-list-count" ],
                                html : this.editCount( item.count )
                            }
                        ]
                    } ) )
                }
            ];
        }

        renderUsers( ) {
            const wa = this.wa;
            const userPage = ( name ) => mw.util.getUrl( MW_CONFIG.wgFormattedNamespaces[ 2 ] + ":" + name );

            return this.addModule( "users", wa.text( "wa-rail-users-title", "Top contributors" ), ( ) =>
                this.activity( )
                    // Registered users only
                    .then( ( changes ) => Promise.all( Rail.top( changes, ( c ) => c.anon ? null : c.user )
                        .map( ( t ) => fetchAvatar( t.item.userid, wa.timeout ).then( ( src ) => ( {
                            href : userPage( t.key ),
                            text : t.key,
                            count : t.count,
                            avatar : src
                        } ) ) ) ) )
                    .then( ( users ) => this.rankedList( "users", users ) ) );
        }

        renderPages( ) {
            const wa = this.wa;

            return this.addModule( "pages", wa.text( "wa-rail-pages-title", "Most edited pages" ), ( ) =>
                this.activity( ).then( ( changes ) => this.rankedList( "pages",
                    Rail.top( changes, ( c ) => c.title ).map( ( t ) => ( {
                        href : mw.util.getUrl( t.key ),
                        text : t.key,
                        count : t.count
                    } ) ) ) ) );
        }
    }

    /* ------------------------------------------------------------------ *
     * WikiActivity: the controller
     * ------------------------------------------------------------------ */

    /** The page name and subpage (Special:WikiActivity/watchlist) */
    const [ PAGE_NAME, SUBPAGE = "" ] = MW_CONFIG.wgTitle.split( "/" );

    class WikiActivity {
        /**
         * @param {WikiActivityOptions} [options]
         * @param {Object} i18n The script's I18n-js messages
         */
        constructor( options, i18n ) {
            this.i18n = i18n;
            this.api = new mw.Api( { parameters : { formatversion : 2 } } );
            this.permissions = new Permissions( );
            this.options = Object.assign( { }, DEFAULTS );

            // Message Walls are enabled when their namespace exists
            this.wallsEnabled = MW_CONFIG.wgFormattedNamespaces.hasOwnProperty( NS_MESSAGE_WALL );

            // Feed state
            this.source = null;
            this.entries = [ ];
            this.loading = false;
            this.loaded = false;
            this.refreshTimeout = null;

            this.configure( options );

            // "main", "watchlist", "feeds" or "images"
            this.type = this.getType( SUBPAGE );
        }

        /** The number of entries loaded */
        get length( ) {
            return this.entries.length;
        }

        /* Options and preferences */

        /** Sets options; undefined values keep their current value */
        configure( o ) {
            Object.keys( Object( o ) ).forEach( ( k ) => {
                if ( o[ k ] !== undefined ) this.options[ k ] = o[ k ];
            } );

            this.applyOptions( );
        }

        /** Copies the options onto the instance, then the user's preferences */
        applyOptions( ) {
            const o = this.options;

            Object.keys( DEFAULTS ).forEach( ( key ) => {
                this[ key ] = o[ key ];
            } );

            this.namespaces = [ ].concat( o.namespaces );
            this.limit = WikiActivity.clampLimit( o.limit );
            this.customRendering = o.customRendering || { };
            this.railModules = o.railModules === false ? [ ] : [ ].concat( o.railModules || [ ] );

            // The user's own choices override the wiki's defaults
            this.applyPreferences( );
        }

        /** The user's saved preferences */
        getPreferences( ) {
            return loadPreferences( );
        }

        /** Applies saved preferences (of the expected type) over the options */
        applyPreferences( prefs = loadPreferences( ) ) {
            Object.keys( PREFERENCE_KEYS ).forEach( ( key ) => {
                if ( typeof prefs[ key ] === PREFERENCE_KEYS[ key ] ) this[ key ] = prefs[ key ];
            } );
        }

        /** Saves preferences, then reloads the feed or applies them live */
        setPreferences( changes ) {
            const prefs = Object.assign( loadPreferences( ), changes );

            savePreferences( prefs );
            this.applyPreferences( prefs );

            mw.hook( "ucp.wikiactivity.preferences" ).fire( this, prefs );

            // Only the theme and auto-refresh apply without a reload
            const reload = Object.keys( changes ).some( ( key ) => !LIVE_PREFERENCES.includes( key ) );

            if ( reload && this.target ) {
                this.load( );
                return;
            }

            if ( changes.hasOwnProperty( "themeName" ) && this.ui ) this.setTheme( );

            if ( this.refresh ) {
                this.scheduleRefresh( );
            } else {
                this.stopRefresh( );
            }
        }

        /** Keeps a limit between 5 and 500 */
        static clampLimit( n ) {
            const limit = parseInt( n, 10 );
            return isNaN( limit ) ? DEFAULTS.limit : Math.max( 5, Math.min( limit, 500 ) );
        }

        /* Messages */

        msg( ...args ) {
            return this.i18n.msg( ...args );
        }

        /** Fills in $1, $2… in an English fallback (a string or function) */
        static fallback( fallback, args ) {
            if ( typeof fallback === "function" ) return String( fallback.apply( null, args ) );

            return args.reduce( ( s, a, i ) => s.split( "$" + ( i + 1 ) ).join( String( a ) ), String( fallback ) );
        }

        /** A message as plain text, or the fallback if it does not exist */
        text( key, fallback, ...args ) {
            const message = this.msg( key, ...args );

            return message.exists ? message.plain( ) : WikiActivity.fallback( fallback, args );
        }

        /** A message as HTML (handles PLURAL), or the escaped fallback */
        html( key, fallback, ...args ) {
            const message = this.msg( key, ...args );

            return message.exists ? message.parse( ) : mw.html.escape( WikiActivity.fallback( fallback, args ) );
        }

        /* The page */

        /** The page's localized name ("WikiActivity" in English) */
        pageName( ) {
            return this.i18n.inContentLang( ).msg( "page-title" ).plain( );
        }

        /** The localized Special:WikiActivity title */
        getPageTitle( ) {
            return MW_CONFIG.wgFormattedNamespaces[ -1 ] + ":" + this.pageName( );
        }

        getURL( ) {
            return mw.util.getUrl( this.getPageTitle( ) );
        }

        /** Checks if the current page is Special:WikiActivity (localized or not) */
        matchPage( ) {
            return MW_CONFIG.wgNamespaceNumber === -1 &&
                ( PAGE_NAME === this.pageName( ) || PAGE_NAME === "WikiActivity" );
        }

        /** Gets the activity type from the subpage name */
        getType( subpage ) {
            const name = subpage.replace( /_/g, " " ).trim( ).toLowerCase( );

            if ( !name ) return "main";

            const matches = ( alias ) => alias === name ||
                this.msg( "page-" + alias + "-subpage" ).plain( ).toLowerCase( ) === name;

            const found = Array.from( SUBPAGE_TYPES ).find( ( [ , aliases ] ) => aliases.some( matches ) );

            return found ? found[ 0 ] : "main";
        }

        /** The messages for the document title and the page heading */
        getTitles( ) {
            if ( this.type === "main" ) return { doc : "doc-title", heading : "heading-title" };

            return {
                doc : `doc-${this.type}-title`,
                heading : `doc-${this.type}-heading`
            };
        }

        overwriteTitle( ) {
            const titles = this.getTitles( );

            document.title = this.msg( titles.doc, MW_CONFIG.wgSiteName ).plain( );

            const heading = document.querySelector( ".page-header__title" );

            if ( heading ) heading.textContent = this.msg( titles.heading ).plain( );
        }

        /* Running */

        /** Shows the feed on Special:WikiActivity, or adds links to it elsewhere */
        run( ) {
            if ( this.matchPage( ) ) {
                this.start( );
                mw.hook( "ucp.wikiactivity.start" ).fire( this );
            } else {
                this.startFallback( );
                mw.hook( "ucp.wikiactivity.fallback" ).fire( this );
            }
        }

        start( ) {
            mw.config.set( "wgCanonicalSpecialPageName", "WikiActivity" );

            importUserFiles( );

            this.target = document.querySelector( "#mw-content-text" );

            if ( this.target ) this.load( );
        }

        /** (Re)loads the activity feed, optionally with a new limit */
        load( limit ) {
            if ( limit !== undefined ) {
                this.options.limit = this.limit = WikiActivity.clampLimit( limit );
            }

            mw.hook( "ucp.wikiactivity.load" ).fire( this );

            this.stopRefresh( );
            this.source = null;
            this.entries = [ ];
            this.loading = true;
            this.loaded = false;

            if ( this.ui ) this.ui.destroy( );

            this.target.textContent = "";

            return Promise.all( [ waitForHook( "dev.colors" ), waitForHook( "dev.wds" ) ] )
                .then( ( ) => this.init( ) );
        }

        /** Builds the header and rail, then loads the first entries */
        init( ) {
            mw.hook( "ucp.wikiactivity.init" ).fire( this );

            this.wds = window.dev.wds;
            this.colors = window.dev.colors;

            this.ui = new FeedUI( this );

            // The watchlist requires an account
            const tabs = TAB_ORDER.filter( ( tab ) => tab !== "watchlist" || this.permissions.loggedIn );

            this.ui.addHeaderTabs( tabs );
            this.ui.setType( this.type );
            this.ui.addSpinner( );

            this.rail = new Rail( this );
            this.rail.render( );

            this.overwriteTitle( );
            this.applyColors( );
            this.setTheme( );

            this.source = this.createSource( );

            return this.loadMore( );
        }

        /**
         * Creates the data source for the current activity type.
         *
         * @return {ChangesSource|ImagesSource|DiscussionsSource}
         */
        createSource( ) {
            switch ( this.type ) {
                case "feeds":
                    return new DiscussionsSource( this );
                case "images":
                    return new ImagesSource( this );
                default:
                    return new ChangesSource( this );
            }
        }

        /** Loads the next page of the current feed */
        loadMore( ) {
            const source = this.source;

            if ( !source || source.busy || !source.hasMore ) return Promise.resolve( [ ] );

            this.loading = true;

            return source.next( )
                .then( ( entries ) => {
                    // The feed was reloaded in the meantime
                    if ( source !== this.source ) return [ ];

                    this.entries.push( ...entries );
                    this.render( entries );

                    return entries;
                } )
                .catch( ( e ) => {
                    if ( source === this.source ) this.handleLoadException( e );

                    return [ ];
                } );
        }

        /** Renders a batch of entries, newest first */
        render( batch ) {
            const entries = batch.slice( ).sort( ( a, b ) =>
                ( parseDate( b.timestamp ) || 0 ) - ( parseDate( a.timestamp ) || 0 ) );

            this.ui.addEntries( entries );
            this.ui.toggleMore( this.source.hasMore );

            this.loading = false;
            this.loaded = true;

            mw.hook( "ucp.wikiactivity.render" ).fire( this, this.ui );

            this.scheduleRefresh( );
        }

        scheduleRefresh( ) {
            if ( !this.refresh || this.refreshTimeout ) return;

            this.refreshTimeout = setTimeout( ( ) => {
                this.refreshTimeout = null;

                // Refresh the rail's data too
                RAIL_CACHE.clear( );

                this.load( );
            }, this.refreshDelay );
        }

        stopRefresh( ) {
            clearTimeout( this.refreshTimeout );
            this.refreshTimeout = null;
        }

        handleLoadException( exception ) {
            this.loading = false;

            // Keep what is already shown if "see more" failed
            if ( this.entries.length ) {
                error( exception );
                return;
            }

            this.renderException( "failed", exception );
        }

        /** Shows an rwa-exception-* message in place of the feed */
        renderException( name, exception ) {
            const reason = exception && exception.message ? exception.message : String( exception );
            const message = this.msg( "rwa-exception-" + ( name || "main" ), reason ).plain( );

            error( message, exception );

            if ( this.ui ) this.ui.renderContent( build( { type : "p", classes : [ "activity-feed-error" ], text : message } ) );
        }

        /* Look */

        /** The current theme ("main", or "classic" for the legacy look) */
        getTheme( ) {
            return typeof this.themeName === "string" ? this.themeName : "main";
        }

        /** Whether the classic (2019) look is on */
        isClassic( ) {
            return this.getTheme( ) === CLASSIC_THEME;
        }

        /** Applies the current theme to the feed */
        setTheme( ) {
            this.themeName = this.getTheme( );
            this.ui.setTheme( this.themeName );
        }

        /**
         * Sets the --wa-* color variables from the wiki's theme. The wiki's
         * colors do not change while the page is open, so this runs once.
         */
        applyColors( ) {
            if ( this.theme ) return;

            try {
                const colors = this.colors;
                const isBright = colors.parse( colors.fandom.page ).isBright( );

                const theme = {
                    link : colors.parse( colors.fandom.link ),
                    backgroundColor : colors.parse( colors.fandom.page ).lighten( isBright ? 45 : -45 ),
                    edit : colors.parse( "#feaf09" ),
                    comment : colors.parse( "#dddddd" ),
                    "new" : colors.parse( "deepskyblue" ),
                    categorize : colors.parse( "#b76801" )
                };

                colors.css( `:root {
                    --wa-edit: $edit;
                    --wa-comment: $comment;
                    --wa-new: $new;
                    --wa-categorize: $categorize;
                    --wa-background__color: $backgroundColor;
                    --wa-link__color: $link;
                }`, theme );

                this.theme = theme;
            } catch ( e ) {
                warn( "Failed to set theme colors", e );
            }
        }

        /* Rail */

        /**
         * Adds a module to the rail.
         *
         * @param {Object} opts { id, classes, background, title, icon, content }
         * @return {Element}
         */
        createModule( opts ) {
            return this.ui.createModule( Object.assign( {
                id : "",
                classes : [ ],
                background : true,
                title : "",
                icon : "",
                content : ""
            }, opts ) );
        }

        /* Other pages */

        /** Adds links to WikiActivity */
        startFallback( ) {
            this.addLink( );

            if ( this.headerLink ) this.convertHeaderLink( );
        }

        /** Adds a link to the toolbar */
        addLink( ) {
            const tools = document.querySelector( "#WikiaBarWrapper .tools" );

            if ( !tools ) return;

            tools.prepend( build( {
                type : "li",
                classes : [ "overflow" ],
                children : [ {
                    type : "a",
                    attr : { href : this.getURL( ) },
                    text : this.msg( "link-title" ).plain( )
                } ]
            } ) );
        }

        /** Changes the header's Recent Changes links to WikiActivity */
        convertHeaderLink( ) {
            const url = this.getURL( );

            const button = document.querySelector( ".wds-community-header__wiki-buttons [data-tracking='recent-changes']" );

            if ( button ) {
                button.dataset.tracking = "wiki-activity";
                button.setAttribute( "href", url );
            }

            const explore = document.querySelector( ".wds-community-header__local-navigation [data-tracking='explore-changes']" );

            if ( explore ) {
                explore.dataset.tracking = "explore-activity";
                explore.setAttribute( "href", url );
                explore.textContent = this.msg( "link-title" ).plain( );
            }
        }

        /* Aliases kept for user scripts */

        get canBlock( ) {
            return this.permissions.canBlock;
        }

        get isMod( ) {
            return this.permissions.isMod;
        }

        get canDelete( ) {
            return this.permissions.canDelete;
        }

        get canRollback( ) {
            return this.permissions.canRollback;
        }

        createRailModule( opts ) {
            return this.createModule( opts );
        }

        handleRCLoadException( exception ) {
            this.handleLoadException( exception );
        }

        /** Seconds since a date */
        getTimeDiff( x ) {
            return secondsSince( x );
        }
    }

    /* ------------------------------------------------------------------ *
     * Bootstrapping
     * ------------------------------------------------------------------ */

    /**
     * Imports the dev scripts that are not loaded yet, and the stylesheet.
     * Readiness is signalled by each script's mw.hook, not by the import.
     */
    const importDependencies = ( ) => {
        SCRIPTS.forEach( ( article, key ) => {
            if ( !window.dev[ key ] ) importArticle( { type : "script", article : article } );
        } );

        importArticle( { type : "style", article : STYLESHEET } );
    };

    /**
     * Imports the user's personal customization pages, after the main
     * stylesheet so their styles take precedence.
     */
    const importUserFiles = ( ) => {
        if ( USER_FILES.style ) importArticle( { type : "style", article : USER_FILES.style } );
        if ( USER_FILES.script ) importArticle( { type : "script", article : USER_FILES.script } );
    };

    mw.loader.using( "mediawiki.util" ).then( importDependencies );

    Promise.all( [
        waitForHook( "dev.i18n" ).then( ( i18n ) => i18n.loadMessages( NAME ) ),
        mw.loader.using( MW_DEPS )
    ] ).then( ( [ i18n ] ) => {
        const wa = new WikiActivity( window.rwaOptions, i18n );

        // The public API
        window.WikiActivity = wa;

        Object.assign( window.UCP, {
            WikiActivity : wa,
            WikiActivityController : WikiActivity,
            WikiActivityUI : FeedUI,
            WikiActivityRail : Rail,
            WikiActivityPermissions : Permissions,
            WikiActivityVersion : VERSION
        } );

        mw.hook( "ucp.wikiactivity" ).fire( wa );

        if ( wa.autoInit ) wa.run( );
    } ).catch( ( e ) => error( "Failed to start", e ) );
} )( window, window.jQuery, window.mw );