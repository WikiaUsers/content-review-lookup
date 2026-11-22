/**
 * WikiActivity v2.5
 * 
 * Recreates the legacy (2019) WikiActivity feature on the new Unified
 * Community Platform, with a modernized touch and some upgrades.
 * 
 * @author Ultimate Dark Carnage
 * @version v2.5.0
 */
((window, $, mw) => {
	"use strict";
	
	/**
	 * Sets up the constants needed for the script.
 	 */
 	
 	// The script's name
 	const NAME = 'WikiActivity';
 	
 	// The current version of the WikiActivity script
 	const VERSION = "v2.5.0";
 	
 	// Checks if the proper variables exist
 	window.rwaOptions = $.extend({}, window.rwaOptions);
 	window.UCP = $.extend({}, window.UCP);
 	window.dev = $.extend({}, window.dev);
 	
 	// Perform a double-run check
 	if (window.UCP.WikiActivity || window.waLoaded) return;
 	
 	// Sets the loading state to "true"
 	window.waLoaded = true;
 	
 	// MediaWiki configurations
 	const MWCONFIG = mw.config.get([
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
    ]);
    
    // Dev scripts this script can use
    const SCRIPTS = Object.freeze([
        [ "i18n", "u:dev:MediaWiki:I18n-js/code.js" ],
        [ "colors", "u:dev:MediaWiki:Colors/code.js" ],
        [ "wds", "u:dev:MediaWiki:WDSIcons/code.js" ],
        `User:${MWCONFIG.wgUserName}/wikiactivity.js`
    ]);
    
    // Stylesheets to load
    const STYLESHEETS = Object.freeze([
    	"u:dev:MediaWiki:WikiActivity.css",
    	`User:${MWCONFIG.wgUserName}/wikiactivity.css`
    ]);
    
    // MediaWiki dependencies
    const MWDEPS = Object.freeze([
    	"mediawiki.util",
    	"mediawiki.api"
    ]);
    
    // Canonical limits for our activity feed
    const LIMITS = Object.freeze([5, 10, 25, 50, 100, 250, 500]);
    
    // The Feeds API limit
    const MAX_FEED_LIMIT = 100;
    
    // Revisions requested per API call
    const REVISION_BATCH = 20;
    
    // Titles requested per API call
    const TITLE_BATCH = 50;

    // Timeout for Discussions requests
    const DISCUSSIONS_TIMEOUT = 30 * 1000;

    // Most recent messages shown per Discussions thread
    const MAX_THREAD_POSTS = 5;

    // Rail: the period for "top contributors" and "most edited pages"
    const RAIL_ACTIVITY_DAYS = 7;

    // Rail: items shown in each list
    const RAIL_LIST_SIZE = 5;
    
    // Rail: wiki statistics shown (siteinfo key, message, fallback)
    const RAIL_STATS = Object.freeze( [
        [ "articles", "wa-rail-stats-articles", "Articles" ],
        [ "pages", "wa-rail-stats-pages", "Pages" ],
        [ "edits", "wa-rail-stats-edits", "Edits" ],
        [ "images", "wa-rail-stats-files", "Files" ],
        [ "activeusers", "wa-rail-stats-users", "Active users" ]
    ] );
    
    // Options a user can change from the rail (saved per browser),
    // with their type
    const PREFERENCE_KEYS = Object.freeze( {
        showBotEdits : "boolean",
        hideMyEdits : "boolean",
        refresh : "boolean",
        showDeleted : "boolean",
        themeName : "string"
    } );
    
    // The legacy (2019) look; see the classic theme in WikiActivity.css
    const CLASSIC_THEME = "classic";

    // Preferences that apply without reloading the feed
    const LIVE_PREFERENCES = Object.freeze( [ "refresh", "themeName" ] );
    
    // Namespaces shown on the activity feed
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
    
    // Talk namespaces
    const IS_TALK = Object.freeze( [ 3, 5, 111, 829 ] );

    // Comment namespaces
    const IS_COMMENT = Object.freeze( IS_TALK.concat( 501 ) );

    // Message Wall namespace (only defined when walls are enabled)
    const NS_MESSAGE_WALL = 1200;

    // User groups that can block
    const CAN_BLOCK = Object.freeze( [
        "sysop",
        "staff",
        "wiki-specialist",
        "soap",
        "global-discussions-moderator"
    ] );
    
    // User groups that have moderator permissions
    const IS_MOD = Object.freeze( CAN_BLOCK.concat( "discussion-moderator", "threadmoderator" ) );

    // User groups that can roll back edits
    const CAN_ROLLBACK = Object.freeze( IS_MOD.concat( "rollback" ) );
    
    // Entry/icon type => WDS icon name
    const ICON_NAMES = new Map( [
        [ "edit", "pencil" ],
        [ "new", "add" ],
        [ "comment", "comment" ],
        [ "talk", "bubble" ],
        [ "categorize", "tag" ],
        [ "diff", "clock" ],
        [ "options", "gear" ],
        [ "more", "more" ]
    ] );

    // Avatar used when a user's avatar cannot be loaded
    const DEFAULT_AVATAR = "https://vignette.wikia.nocookie.net/messaging/images/1/19/Avatar.jpg/revision/latest";
    
    // Activity types that have a subpage, and their aliases
    const SUBPAGE_TYPES = new Map( [
        [ "watchlist", [ "watchlist", "following" ] ],
        [ "feeds", [ "feeds", "discussions" ] ],
        [ "images", [ "images", "files" ] ]
    ] );
    
    // The order of the header tabs
    const TAB_ORDER = Object.freeze( [ "main", "watchlist", "feeds", "images" ] );
    
    // Default configuration
    const DEFAULTS = Object.freeze( {
        // The limit of entries to show on the activity feed
        limit : 50,
        // Namespaces to show
        namespaces : SUPPORTED_NAMESPACES.filter( ( n ) =>
            conf.wgFormattedNamespaces.hasOwnProperty( n ) ),
        // Determines whether to initialize the script automatically
        autoInit : true,
        // Sets the WikiActivity theme ("main", or "classic" for the
        // legacy 2019 look)
        themeName : "main",
        // Determines whether bot edits should be shown
        showBotEdits : false,
        // Determines whether the current user's edits should be hidden
        hideMyEdits : false,
        // Determines whether moderators see deleted Discussions posts
        showDeleted : false,
        // Rail modules to show, in order ("options", "stats", "users",
        // "pages"); an empty array hides the built-in modules
        railModules : [ "options", "stats", "users", "pages" ],
        // Determines whether the activity feed should be loaded on a module
        // (reserved; not implemented yet)
        loadModule : false,
        // Custom renderers by activity type: function( entry, ui, wa )
        customRendering : { },
        // Determines whether the Recent Changes link on the wiki
        // header should be changed back to Wiki Activity.
        // Note: This option has been set to false by default for sitewide use.
        headerLink : false,
        // Determines whether the activity feed should automatically refresh
        refresh : false,
        // Delay for refreshing the activity feed (default: 5 minutes)
        refreshDelay : 5 * 60 * 1000,
        // Timeout for each loading step of the activity feed
        timeout : 10 * 1000
    } );

    // Magic words that look like templates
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
    
    const regesc = s => String(s).replace(/[-[\]{}()*+!<=:?.\/\\^$|#\s,]/g, "\\$&");
    
    // Parses a date; returns null when invalid
    const parseDate = ( x ) => {
        if ( x === null || x === undefined ) return null;
        const d = x instanceof Date ? x : new Date( x );
        return isNaN( d ) ? null : d;
    };
    
    // Checks if the value is a plain object
    const isPlainObject = ( o ) => Object.prototype.toString.call( o ) === "[object Object]";

    // Removes duplicate values
    const unique = ( arr ) => Array.from( new Set( arr ) );
    
    // Flattens an array by one level
    const flatten = arr => "flat" in [] ? arr.flat(1) : [ ].concat.apply( [ ], arr );
    
    // Splits an array into chunks
    const chunk = (arr, size) => {
        const out = [ ];
        for ( let i = 0; i < arr.length; i += size ) out.push( arr.slice( i, i + size ) );
        return out;
    };

    // Uppercases the first character
    const ucfirst = ( s ) => s.charAt( 0 ).toUpperCase( ) + s.slice( 1 );

    // Normalizes a page name ("foo_bar " => "Foo bar")
    const normalizeName = ( s ) => ucfirst( String( s ).replace( /[ _]+/g, " " ).trim( ) );

    // Converts an object or Map into [ key, value ] pairs
    const pairs = ( o ) => {
        if ( !o ) return [ ];
        if ( o instanceof Map ) return Array.from( o );
        return Object.keys( o ).map( ( k ) => [ k, o[ k ] ] );
    };
    
    // Resolves with `fallback` if the promise takes longer than `ms`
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
    
    // Resolves when a mw.hook fires (immediately if it already fired)
    const waitForHook = ( name ) => new Promise( ( resolve ) => {
        mw.hook( name ).add( resolve );
    } );

	const post = ( api, params ) => new Promise( ( resolve, reject ) => {
        api
        	.post( params )
        	.then( resolve )
        	.catch(( code, result ) => {
	            const info = result && result.error && result.error.info;
	            reject( new Error( info ? code + ": " + info : String( code ) ) );
	        } );
    } );
    
    // Fetches JSON with a timeout
    const fetchJSON = ( url, options, timeout ) => {
        const controller = typeof AbortController === "function" ? new AbortController( ) : null;
        const timer = controller ? setTimeout( ( ) => controller.abort( ), timeout ) : null;
        const init = Object.assign( { }, options, controller ? { signal : controller.signal } : { } );

        return fetch( url, init )
            .then( ( res ) => {
                if ( !res.ok ) throw new Error( "no-connection" );
                return res.json( );
            } )
            .then( ( data ) => {
                clearTimeout( timer );
                return data;
            } )
            .catch( ( e ) => {
                clearTimeout( timer );
                throw e.name === "AbortError" ? new Error( "timeout" ) : e;
            } );
    };
    
    // Checks whether the current user is in any of the groups
    const isMember = ( groups ) => {
        const userGroups = conf.wgUserGroups || [ ];
        return [ ].concat( groups ).some( ( g ) => userGroups.includes( g ) );
    };

    // Seconds elapsed since a date
    const secondsSince = ( date ) => {
        const d = parseDate( date );
        return d === null ? null : Math.floor( ( Date.now( ) - d.getTime( ) ) / 1000 );
    };
    
    // Time units, largest first: [ unit, length in seconds ]
    const TIME_UNITS = Object.freeze( [
        [ "year", 365.25 * 24 * 3600 ],
        [ "month", 30.44 * 24 * 3600 ],
        [ "day", 24 * 3600 ],
        [ "hour", 3600 ],
        [ "minute", 60 ],
        [ "second", 1 ]
    ] );

    // Below this many seconds, a time is "just now"
    const JUST_NOW = 5;

    // The browser's relative time formatter for the user's language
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

    // Returns a localized "time ago" string (HTML).
    //
    // Each unit is worked out from the elapsed seconds and rounded down,
    // so 90 minutes is "an hour ago" and 47 hours is "a day ago". Uses
    // the timeago-* messages, falling back to the browser's formatter
    // (Intl.RelativeTimeFormat) when a message is missing.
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
    
    const patterns = new Map([
    	["wikilink", /\[\[([^\[\]\|]+)(?:\|([^\[\]]*))?\]\]/g],
    	["template", /\{\{\s*([^\{\}\|]+?)\s*(?=[\|\}])/g]
    ]);
    
    // Converts [[links]] in an edit summary into element descriptors
    const wikiLinks = ( text ) => {
        const out = [ ];
        const pattern = PATTERNS.get("wikilink");
        let last = 0;
        let match;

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
    
    class WAStorage {
    	constructor(prefix = `${NAME}-`) {
    		this.prefix = prefix;
    		this.purge();
    	}
    	
    	static parse( s ) {
            try {
                return JSON.parse( s );
            } catch ( e ) {
                return s;
            }
        }

        static isWrapped( v ) {
            return v !== null && typeof v === "object" &&
                v.hasOwnProperty( "expiry" ) && v.hasOwnProperty( "value" );
        }

        static isExpired( v ) {
            const expiry = parseDate( v.expiry );
            return expiry === null || expiry.getTime( ) <= Date.now( );
        }
        
        key( k ) {
            return k === undefined ? "" : this.prefix + k;
        }

        keys( ) {
            try {
                return Object
                	.keys( localStorage )
                	.filter( ( k ) => k.startsWith( this.prefix ) );
            } catch ( e ) {
                return [ ];
            }
        }

        // Gets the stored value (expiring values are returned wrapped)
        get( k ) {
            const key = this.key( k );
            if ( key === "" ) return null;

            try {
                return WAStorage.parse( localStorage.getItem( key ) );
            } catch ( e ) {
                return null;
            }
        }

        // Sets a value, or several values from an object
        set( k, v ) {
            if ( arguments.length === 1 && isPlainObject( k ) ) {
                return Object.keys( k ).every( ( key ) => this.set( key, k[ key ] ) );
            }

            const key = this.key( k );
            if ( key === "" ) return false;

            try {
                localStorage.setItem( key, JSON.stringify( v ) );
                return true;
            } catch ( e ) {
                return false;
            }
        }

        remove( k ) {
            const key = this.key( k );
            if ( key === "" ) return;

            try {
                localStorage.removeItem( key );
            } catch ( e ) { /* storage unavailable */ }
        }

        clear( ) {
            this.keys( ).forEach( ( key ) => {
                try {
                    localStorage.removeItem( key );
                } catch ( e ) { /* storage unavailable */ }
            } );
        }

        // Stores values that expire after `d` milliseconds, or at date `d`
        // (default: two days)
        store( o, d ) {
            let expiry;

            if ( typeof d === "number" && isFinite( d ) ) {
                expiry = new Date( Date.now( ) + Math.abs( d ) );
            } else {
                expiry = parseDate( d ) || new Date( Date.now( ) + 2 * 24 * 3600 * 1000 );
            }

            Object.keys( o ).forEach( ( k ) => {
                this.set( k, { expiry : expiry.toISOString( ), value : o[ k ] } );
            } );
        }

        // Gets a value, unwrapping (and dropping) expiring values
        fetch( k ) {
            const v = this.get( k );

            if ( !WAStorage.isWrapped( v ) ) return v;

            if ( WAStorage.isExpired( v ) ) {
                this.remove( k );
                return null;
            }

            return v.value;
        }

        // Removes all expired values
        purge( ) {
            this.keys( ).forEach( ( key ) => {
                const k = key.slice( this.prefix.length );
                const v = this.get( k );

                if ( WAStorage.isWrapped( v ) && WAStorage.isExpired( v ) ) this.remove( k );
            } );
        }
    }
    
    class Pager {
        constructor( options ) {
            const o = Object.assign( {
                // Function( continueToken|null ) => Promise<API response>
                fetch : null,
                // The key of the list in response.query (e.g. "recentchanges")
                listKey : "",
                // The continuation key in response.continue (e.g. "rccontinue")
                continueKey : "",
                // Returns a unique key per item, used to drop duplicates
                getKey : ( item ) => item.rcid || item.revid
            }, options );

            if ( typeof o.fetch !== "function" ) {
                throw new TypeError( "Pager: 'fetch' must be a function" );
            }

            this._fetch = o.fetch;
            this._getKey = o.getKey;
            this.listKey = o.listKey;
            this.continueKey = o.continueKey;
            this._generation = 0;

            this.reset( );
        }

        // Whether there are more pages to load
        get hasMore( ) {
            return !this.done;
        }

        // Whether a request is in progress
        get busy( ) {
            return this._pending !== null;
        }

        // Returns the pager to its initial state
        reset( ) {
            this._generation++;
            this.page = 0;
            this.done = false;
            this.continueToken = null;
            this._seen = new Set( );
            this._pending = null;
        }

        // Fetches the next page and resolves with its new (unseen) items
        next( ) {
            if ( this._pending ) return this._pending;
            if ( this.done ) return Promise.resolve( [ ] );

            const generation = this._generation;
            const token = this.page === 0 ? null : this.continueToken;

            this._pending = Promise.resolve( this._fetch( token ) )
                .then( ( response ) => {
                    // The pager was reset while this request was in flight
                    if ( generation !== this._generation ) return [ ];
                    return this._handle( response );
                } )
                .finally( ( ) => {
                    if ( generation === this._generation ) this._pending = null;
                } );

            return this._pending;
        }

        _handle( response ) {
            if ( !response || response.error ) {
                const info = response && response.error ?
                    response.error.info : "empty response";
                throw new Error( "Pager: " + info );
            }

            const list = ( response.query && response.query[ this.listKey ] ) || [ ];
            const token = response.continue && response.continue[ this.continueKey ];

            this.page++;
            this.continueToken = token || null;
            this.done = !token;

            return list.filter( ( item ) => {
                const key = this._getKey( item );

                if ( key === undefined || key === null ) return true;
                if ( this._seen.has( key ) ) return false;

                this._seen.add( key );
                return true;
            } );
        }
    }

    /* ------------------------------------------------------------------ *
     * WikitextScanner: finds categories, files and templates in wikitext
     * ------------------------------------------------------------------ */

    class WikitextScanner {
        constructor( ) {
            this.categoryPrefix = conf.wgFormattedNamespaces[ 14 ];
            this.filePrefix = conf.wgFormattedNamespaces[ 6 ];
            this.templatePrefix = conf.wgFormattedNamespaces[ 10 ];
            this.categoryPattern = WikitextScanner.linkPattern( 14 );
            this.filePattern = WikitextScanner.linkPattern( 6 );
            this.templatePattern = /\{\{\s*([^\{\}\|]+?)\s*(?=[\|\}])/g;
        }

        // All local names and aliases of a namespace (e.g. File, Image)
        static namespaceNames( id ) {
            const ids = conf.wgNamespaceIds || { };
            const names = Object.keys( ids ).filter( ( k ) => ids[ k ] === id );

            if ( conf.wgFormattedNamespaces[ id ] ) names.push( conf.wgFormattedNamespaces[ id ] );

            return unique( names.map( ( n ) => n.replace( /_/g, " " ).toLowerCase( ) ) )
                .filter( Boolean );
        }

        // Matches [[Namespace:Name|...]] links, capturing the name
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

        // Returns the full titles of transcluded templates/pages
        templates( text ) {
            // Removes template parameters ({{{1}}})
            const stripped = text.replace( /\{\{\{[^\{\}]*\}\}\}/g, "" );

            return unique( WikitextScanner.matchAll( this.templatePattern, stripped )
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
                const ns = ( conf.wgNamespaceIds || { } )[ prefix ];

                // Not a namespace, so it is a parser function ({{lc:...}})
                if ( ns === undefined ) return null;

                const formatted = conf.wgFormattedNamespaces[ ns ];

                return ( formatted ? formatted + ":" : "" ) + normalizeName( name.slice( colon + 1 ) );
            }

            return this.templatePrefix + ":" + normalizeName( name );
        }

        // Display name of a template title
        templateName( title ) {
            const prefix = this.templatePrefix + ":";
            return title.startsWith( prefix ) ? title.slice( prefix.length ) : title;
        }
    }

    /* ------------------------------------------------------------------ *
     * Avatars
     * ------------------------------------------------------------------ */

    // User ID => Promise<avatar URL>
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

    class ChangesSource {
        constructor( wa ) {
            this.wa = wa;
            this.isWatchlist = wa.type === "watchlist";
            this.scanner = new WikitextScanner( );

            this.pager = new Pager( {
                fetch : ( cont ) => apiPost( wa.api, this.query( cont ) ),
                listKey : this.isWatchlist ? "watchlist" : "recentchanges",
                continueKey : this.isWatchlist ? "wlcontinue" : "rccontinue"
            } );
        }

        get hasMore( ) {
            return this.pager.hasMore;
        }

        get busy( ) {
            return this.pager.busy;
        }

        // Builds the list query
        query( cont ) {
            const wa = this.wa;
            const p = this.isWatchlist ? "wl" : "rc";
            const show = [ "!minor" ];

            if ( !wa.showBotEdits ) show.push( "!bot" );

            const params = {
                action : "query",
                list : this.isWatchlist ? "watchlist" : "recentchanges"
            };

            if ( wa.hideMyEdits && conf.wgUserName ) params[ p + "excludeuser" ] = conf.wgUserName;

            params[ p + "prop" ] = [ "comment", "timestamp", "user", "title", "userid", "ids" ];
            params[ p + "type" ] = [ "categorize", "edit", "new" ];
            params[ p + "dir" ] = "older";
            params[ p + "show" ] = show;
            params[ p + "limit" ] = wa.limit;
            params[ p + "namespace" ] = wa.namespaces;

            if ( cont ) params[ p + "continue" ] = cont;

            return params;
        }

        // Loads the next page of entries
        next( ) {
            return this.pager.next( ).then( ( items ) => this.enrich( items.map( ( item ) => this.createEntry( item ) ) ) );
        }

        // Creates the basic entry from a list item
        createEntry( item ) {
            const ns = item.ns;
            const isCategorize = item.type === "categorize";

            const entry = {
                kind : "change",
                type : item.type,
                trueType : item.type,
                title : item.title,
                ns : ns,
                user : item.user || "",
                userid : item.userid || 0,
                anon : Boolean( item.anon ) || !item.userid,
                // Categorization entries refer to the categorized page's
                // revision, so they get no diff
                revid : isCategorize ? 0 : ( item.revid || 0 ),
                oldid : isCategorize ? 0 : ( item.old_revid || 0 ),
                timestamp : parseDate( item.timestamp ),
                section : "",
                summary : "",
                isTalk : IS_TALK.includes( ns ),
                isComment : IS_COMMENT.includes( ns ),
                categories : [ ],
                templates : [ ],
                files : [ ],
                images : [ ],
                avatar : DEFAULT_AVATAR
            };

            this.parseComment( entry, item.comment || "" );

            if ( entry.isComment ) {
                entry.type = "comment";
            } else if ( entry.section && entry.type === "edit" ) {
                entry.type = "edited-section";
            }

            return entry;
        }

        // Splits the edit summary into section and text
        parseComment( entry, comment ) {
            let text = comment.trim( );

            if ( entry.trueType === "new" ) {
                const prefix = this.wa.i18n.inContentLang( ).msg( "created-with" ).plain( );

                if ( prefix && text.startsWith( prefix ) ) {
                    text = text.slice( prefix.length ).trim( ).replace( /^"\s*|\s*"$/g, "" ).trim( );
                }
            }

            const section = /^\/\*\s*(.*?)\s*\*\/\s*(.*)$/.exec( text );

            if ( section ) {
                entry.section = section[ 1 ];
                text = section[ 2 ];
            }

            entry.summary = text;
        }

        // Adds categories, templates, images and avatars to the entries.
        // Each step is optional: failures leave the defaults in place.
        enrich( entries ) {
            const timeout = this.wa.timeout;

            const step = ( fn ) => withTimeout( fn( entries ), timeout, null )
                .catch( ( e ) => console.warn( "[" + NAME + "]", e ) );

            return step( ( list ) => this.addRevisionData( list ) )
                .then( ( ) => step( ( list ) => this.addImages( list ) ) )
                .then( ( ) => step( ( list ) => this.addAvatars( list ) ) )
                .then( ( ) => entries.map( ( entry ) => this.finalize( entry ) ) );
        }

        // Compares each revision with the previous one, in batches
        addRevisionData( entries ) {
            const targets = entries.filter( ( e ) => e.revid );

            const revids = unique( flatten( targets.map( ( e ) =>
                e.oldid ? [ e.oldid, e.revid ] : [ e.revid ] ) ) );

            if ( !revids.length ) return Promise.resolve( );

            const contents = new Map( );

            const requests = chunk( revids, REVISION_BATCH ).map( ( ids ) => apiPost( this.wa.api, {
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
            } ).catch( ( e ) => console.warn( "[" + NAME + "]", e ) ) );

            return Promise.all( requests ).then( ( ) => {
                targets.forEach( ( entry ) => this.diffEntry( entry, contents ) );
            } );
        }

        // Finds what an edit added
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

        // Fetches image URLs for added files, in batches
        addImages( entries ) {
            const files = unique( flatten( entries.map( ( e ) => e.files ) ) );

            if ( !files.length ) return Promise.resolve( );

            const info = new Map( );

            const requests = chunk( files, TITLE_BATCH ).map( ( titles ) => apiPost( this.wa.api, {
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
            } ).catch( ( e ) => console.warn( "[" + NAME + "]", e ) ) );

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

        // Adds the display properties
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
     * DiscussionsSource: Discussions posts
     * ------------------------------------------------------------------ */

    class DiscussionsSource {
        constructor( wa ) {
            this.wa = wa;
            this.page = 0;
            this.done = false;
            this._pending = null;
            this._seen = new Set( );
        }

        get hasMore( ) {
            return !this.done;
        }

        get busy( ) {
            return this._pending !== null;
        }

        get limit( ) {
            return Math.min( this.wa.limit, MAX_DISCUSSIONS_LIMIT );
        }

        next( ) {
            if ( this._pending ) return this._pending;
            if ( this.done ) return Promise.resolve( [ ] );

            this._pending = this.fetchPage( this.page )
                .then( ( data ) => {
                    const embedded = ( data && data._embedded ) || { };
                    const posts = embedded[ "doc:posts" ] || [ ];
                    const links = data && data._links;

                    this.page++;
                    this.done = links ? !links.next : posts.length < this.limit;

                    const entries = posts
                        .filter( ( post ) => {
                            if ( this._seen.has( post.id ) ) return false;
                            this._seen.add( post.id );
                            return true;
                        } )
                        .map( ( post ) => {
                            try {
                                return this.createEntry( post );
                            } catch ( e ) {
                                console.warn( "[" + NAME + "] Failed to load post", post, e );
                                return null;
                            }
                        } )
                        .filter( Boolean );

                    return DiscussionsSource.groupThreads( entries );
                } )
                .finally( ( ) => {
                    this._pending = null;
                } );

            return this._pending;
        }

        fetchPage( page ) {
            const wa = this.wa;
            const url = new URL( "/discussion/" + conf.wgCityId + "/posts", "https://services.fandom.com" );

            // Moderators see deleted posts if they opted in
            const viewableOnly = !( wa.isMod && wa.showDeleted );

            url.searchParams.set( "limit", this.limit );
            url.searchParams.set( "page", page );
            url.searchParams.set( "viewableOnly", viewableOnly );

            return fetchJSON( url, {
                credentials : "include",
                headers : { Accept : "application/hal+json" }
            }, DISCUSSIONS_TIMEOUT );
        }

        // Groups posts by thread, like the legacy feed. Each thread lists
        // its most recent messages, oldest first.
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

        // Fixes Discussions avatar URLs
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
                isReported : this.wa.isMod ? Boolean( post.isReported ) : null,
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
            this.tabsAdded = false;
            this.scanner = new WikitextScanner( );

            this.header = build( { type : "header", id : "activity-feed-header", classes : [ "activity-feed-header" ] } );
            this.content = build( { type : "div", id : "activity-feed-content", classes : [ "activity-feed-content" ] } );
            this.rail = build( { type : "aside", id : "activity-feed-rail", classes : [ "activity-feed-rail", "WikiaRail" ] } );

            this.wrapper = build( {
                type : "section",
                id : "activity-feed-wrapper",
                classes : [ "activity-feed-wrapper" ],
                children : [ this.content, this.rail ]
            } );

            this.el = build( {
                type : "div",
                id : "Feed",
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

        // Kept for compatibility: createElement( type, options )
        createElement( type, options ) {
            if ( typeof type !== "string" ) return build( type );
            return build( Object.assign( { }, options, { type : type } ) );
        }

        destroy( ) {
            clearInterval( this.clock );
            document.removeEventListener( "click", this.onDocumentClick );
            document.removeEventListener( "visibilitychange", this.onVisibilityChange );
            this.el.remove( );
        }

        empty( el = this.el ) {
            const target = typeof el === "string" ? document.querySelector( el ) : el;
            while ( target && target.firstChild ) target.removeChild( target.firstChild );
        }

        appendTo( el ) {
            if ( el instanceof Element ) el.append( this.el );
        }

        msg( ) {
            return this.wa.msg.apply( this.wa, arguments );
        }

        getIcon( name ) {
            if ( !ICON_NAMES.has( name ) ) return null;

            try {
                return this.wa.wds.icon( ICON_NAMES.get( name ) );
            } catch ( e ) {
                return null;
            }
        }

        // A titled section (summary, categories, templates, images)
        section( name, titleHTML, children ) {
            return {
                type : "section",
                classes : [ "activity-feed-section", "feed-section", "feed-section__" + name ],
                data : { type : name },
                children : [
                    {
                        type : "div",
                        classes : [ "activity-feed-section-title", "feed-section__title" ],
                        html : titleHTML
                    },
                    {
                        type : "div",
                        classes : [ "activity-feed-section-field", "feed-section__field" ],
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
                classes : [ "FeedTabsContainer", "activity-feed-header-section" ]
            } );

            this.dropdownToggle = build( {
                type : "div",
                classes : [ "FeedDropdown" ],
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
                classes : [ "FeedDropdownContent" ],
                children : [ {
                    type : "div",
                    classes : [ "FeedLimitContainer", "FeedSelect" ],
                    children : [
                        {
                            type : "nav",
                            classes : [ "FeedLimitNav", "FeedSelectDropdown" ],
                            children : [
                                {
                                    type : "span",
                                    classes : [ "FeedLimitCounter", "FeedSelectLabel" ],
                                    text : String( this.wa.limit )
                                },
                                {
                                    type : "ul",
                                    classes : [ "FeedLimits", "FeedSelectList" ],
                                    children : LIMITS.map( ( limit ) => this.renderLimit( limit ) )
                                }
                            ]
                        },
                        {
                            type : "span",
                            classes : [ "FeedLimitDesc", "FeedSelectDesc" ],
                            text : this.msg( "wa-limit-desc" ).plain( )
                        }
                    ]
                } ]
            } );

            this.headerOptions = build( {
                type : "nav",
                classes : [ "FeedOptions", "FeedHeaderSection" ],
                children : [ this.dropdownToggle, this.dropdown ]
            } );

            this.header.append( this.rcButton, this.headerTabs, this.headerOptions );
        }

        renderLimit( limit ) {
            return {
                type : "li",
                classes : [ "FeedSelectListItem", "FeedLimit" ],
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
                .filter( ( c ) => c !== "Feed" )
                .forEach( ( c ) => this.el.classList.remove( c ) );

            this.el.classList.add( "Feed__theme-" + name );
            this.el.dataset.theme = name;
        }

        setLimit( n ) {
            const counter = this.el.querySelector( ".FeedLimitCounter" );
            if ( counter ) counter.textContent = n;
        }

        addHeaderTabs( tabs ) {
            this.tabs = build( {
                type : "ul",
                id : "FeedTabs",
                classes : [ "FeedTabs" ],
                children : tabs.map( ( tab ) => this.renderTab( tab ) )
            } );

            this.empty( this.headerTabs );
            this.headerTabs.append( this.tabs );
            this.tabsAdded = true;
        }

        renderTab( tab ) {
            const page = this.msg( "wa-tab-" + tab + "-page" ).plain( );
            const isCurrent = this.wa.type === tab;

            return {
                type : "li",
                classes : isCurrent ? [ "FeedTab", "current" ] : [ "FeedTab" ],
                data : { name : tab },
                children : [ {
                    type : "a",
                    classes : [ "FeedTabLink" ],
                    attr : {
                        href : mw.util.getUrl( page ),
                        "aria-current" : isCurrent ? "page" : null
                    },
                    text : this.msg( "wa-tab-" + tab + "-text" ).plain( )
                } ]
            };
        }

        // Adds a module to the rail
        createModule( opts ) {
            const classes = [ "FeedModule" ];
            const heading = [ ];

            if ( opts.icon ) {
                const icon = this.wa.wds.icon( opts.icon );

                classes.push( "has-icon" );
                heading.push( { type : "div", classes : [ "FeedModuleIcon" ], children : [ icon ] } );
            }

            if ( opts.title ) {
                classes.push( "has-title" );
                heading.push( { type : "span", classes : [ "FeedModuleTitle" ], text : opts.title } );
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
                        classes : [ "FeedModuleHeading" ],
                        children : heading
                    } : null,
                    content ? {
                        type : "div",
                        classes : [ "FeedModuleContent" ],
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
                const prefix = isPost ? "FeedPostEntries" : "FeedEntries";

                this.list = build( { type : "ul", id : prefix, classes : [ prefix ] } );

                this.more = build( {
                    type : "div",
                    id : "FeedMore",
                    classes : [ "FeedMore" ],
                    children : [ {
                        type : "a",
                        id : "FeedMoreButton",
                        classes : [ "FeedMoreButton" ],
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
                    id : prefix + "Wrapper",
                    classes : [ prefix + "Wrapper" ],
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
                    console.warn( "[" + NAME + "] Failed to render entry", entry, e );
                }
            } );

            this.list.append( fragment );
        }

        // Kept for compatibility
        addFeedsEntries( entries ) {
            this.addEntries( entries );
        }

        // Shows or hides the "see more" button
        toggleMore( show ) {
            if ( this.more ) this.more.hidden = !show;
        }

        renderEntry( entry ) {
            return build( {
                type : "li",
                classes : [ "FeedEntry", "feed-entry" ],
                data : { type : entry.type, icon : entry.icon, ns : entry.ns },
                children : this.renderChildren( entry )
            } );
        }

        renderFeedsEntry( entry ) {
            return build( {
                type : "li",
                classes : [ "FeedPostEntry", "feed-post-entry" ],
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

            if ( icon === null ) return null;

            return {
                type : "div",
                classes : [ "FeedIconContainer", "feed-icon__container" ],
                data : { icon : entry.icon },
                children : [ {
                    type : "span",
                    classes : [ "FeedIconWrapper", "feed-icon__wrapper" ],
                    children : [ icon ]
                } ]
            };
        }

        renderDetails( entry ) {
            return {
                type : "section",
                classes : [ "FeedDetails", "feed-details" ],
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
                classes : [ "FeedPageTitle", "feed-title" ],
                children : [ {
                    type : "a",
                    classes : [ "FeedPageTitleText", "feed-title__text" ],
                    attr : { href : mw.util.getUrl( entry.title ) },
                    text : entry.title
                } ]
            };
        }

        renderEdited( entry ) {
            const userPage = entry.anon ?
                "Special:Contributions/" + entry.user :
                conf.wgFormattedNamespaces[ 2 ] + ":" + entry.user;

            return {
                type : "div",
                classes : [ "FeedEdited", "feed-edited" ],
                children : [
                    {
                        type : "span",
                        classes : [ "FeedEditedText", "feed-edited__text" ],
                        text : this.msg( entry.editedKey ).plain( )
                    },
                    {
                        type : "a",
                        attr : { href : mw.util.getUrl( userPage ) },
                        children : [
                            this.renderAvatar( entry ),
                            {
                                type : "em",
                                classes : [ "FeedEditedUsername", "feed-edited__username" ],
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
            return {
                type : "div",
                classes : [ "FeedEditedAvatar", "feed-edited__avatar", "wds-avatar" ],
                children : [ {
                    type : "img",
                    classes : [ "FeedEditedAvatarImage", "feed-edited__avatar-image", "wds-avatar__image" ],
                    attr : { src : entry.avatar, alt : entry.user, width : 20, height : 20, loading : "lazy" }
                } ]
            };
        }

        renderTimeago( entry ) {
            const date = parseDate( entry.timestamp );

            return {
                type : "time",
                classes : [ "FeedTimeago", "feed-timeago" ],
                attr : {
                    // Used to keep the text up to date
                    datetime : date ? date.toISOString( ) : null,
                    title : date ? date.toLocaleString( ) : null
                },
                html : timeAgo( this.wa.i18n, date )
            };
        }

        // Refreshes every "time ago" in the feed
        updateTimes( ) {
            if ( document.hidden ) return;

            this.el.querySelectorAll( ".FeedTimeago[datetime]" ).forEach( ( el ) => {
                const text = timeAgo( this.wa.i18n, el.getAttribute( "datetime" ) );
                if ( el.innerHTML !== text ) el.innerHTML = text;
            } );
        }

        renderDiff( entry ) {
            if ( !entry.hasDiff ) return null;

            return {
                type : "a",
                classes : [ "FeedDiff", "feed-history__button" ],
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
                    classes : [ "FeedSummarySection" ],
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

            const prefix = new RegExp( "^" + regesc( conf.wgFormattedNamespaces[ 14 ] ) + ":\\s*" );

            return this.section(
                "categories",
                this.msg( "added-category", entry.categories.length ).parse( ),
                entry.categories.map( ( category ) => ( {
                    type : "a",
                    classes : [ "FeedCategory", "feed-category" ],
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
                    classes : [ "FeedTemplate", "feed-template" ],
                    attr : { href : mw.util.getUrl( title ) },
                    text : this.scanner.templateName( title )
                } ) )
            );
        }

        renderImages( entry ) {
            if ( !entry.images.length ) return null;

            return this.section(
                "images",
                this.msg( "added-image", entry.images.length ).parse( ),
                entry.images.map( ( image ) => this.renderImage( image ) )
            );
        }

        renderImage( image ) {
            return {
                type : "figure",
                classes : [ "FeedImageWrapper", "feed-image__wrapper" ],
                children : [ {
                    type : "a",
                    classes : [ "FeedImageLink", "feed-image__link" ],
                    attr : { href : image.url, title : image.title },
                    children : [
                        {
                            type : "img",
                            classes : [ "FeedImage", "feed-image" ],
                            attr : { src : image.src, alt : image.title, loading : "lazy" },
                            data : { "file-url" : image.url }
                        },
                        {
                            type : "figcaption",
                            classes : [ "FeedImageFileName", "feed-image__file-name" ],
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
                this.renderAction( "block", this.wa.canBlock && entry.user,
                    mw.util.getUrl( "Special:Block/" + entry.user ) )
            ].filter( Boolean );

            if ( !actions.length ) return null;

            return {
                type : "div",
                classes : [ "FeedActions", "wds-dropdown" ],
                children : [
                    {
                        type : "span",
                        classes : [ "FeedActionsLabel", "wds-dropdown__toggle" ],
                        children : [ this.getIcon( "more" ) ]
                    },
                    {
                        type : "div",
                        classes : [ "FeedActionsContent", "wds-dropdown__content", "wds-is-not-scrollable" ],
                        children : [ {
                            type : "ul",
                            classes : [ "FeedActionsList", "wds-list", "wds-is-linked" ],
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

        // A thread: its title, then its latest messages
        renderPost( entry ) {
            const posts = entry.posts || [ entry ];

            return [
                this.renderPostIcon( entry ),
                {
                    type : "section",
                    classes : [ "FeedPostDetails", "feed-post__details" ],
                    children : [
                        this.renderPostTitle( entry ),
                        this.renderPostCount( entry ),
                        {
                            type : "ul",
                            classes : [ "FeedPostMessages", "feed-post__messages" ],
                            children : posts.map( ( post ) => this.renderPostMessage( post ) )
                        },
                        this.renderPostTags( entry )
                    ]
                }
            ];
        }

        // "13 messages"
        renderPostCount( entry ) {
            const count = entry.messageCount || ( entry.posts ? entry.posts.length : 0 );

            if ( !count ) return null;

            const message = this.msg( "wa-feeds-messages", count );

            return {
                type : "div",
                classes : [ "FeedPostCount", "feed-post__count" ],
                data : { count : count },
                // English fallback until the message exists in the i18n file
                html : message.exists ? message.parse( ) : null,
                text : message.exists ? null : count + ( count === 1 ? " message" : " messages" )
            };
        }

        renderPostMessage( post ) {
            return {
                type : "li",
                classes : [ "FeedPostMessage", "feed-post__message" ],
                data : {
                    type : post.type,
                    deleted : post.isMessageDeleted ? "true" : null
                },
                children : [ this.renderPostContent( post ) ]
            };
        }

        renderPostIcon( entry ) {
            let icon = null;

            try {
                icon = this.wa.wds.icon( entry.icon );
            } catch ( e ) { /* unknown icon */ }

            return {
                type : "div",
                classes : [ "FeedIcon", "feed-icon__container" ],
                data : { icon : entry.icon },
                children : [ {
                    type : "span",
                    classes : [ "FeedIconWrapper", "feed-icon__wrapper" ],
                    children : [ icon ]
                } ]
            };
        }

        renderPostTitle( entry ) {
            const base = conf.wgServer + conf.wgScriptPath;
            const forumURL = new URL( base + "/f" );

            forumURL.searchParams.set( "catId", entry.forumId );
            forumURL.searchParams.set( "sort", "latest" );

            return {
                type : "header",
                classes : [ "FeedPostTitle", "feed-post__title" ],
                children : [ {
                    type : "div",
                    classes : [ "FeedPostTitleContent", "feed-post__title-content" ],
                    children : [
                        {
                            type : "a",
                            classes : [ "FeedPostTitleText", "feed-post__title-text" ],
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
                classes : [ "FeedPostContentWrapper", "feed-post__contentWrapper" ],
                children : [
                    {
                        type : "div",
                        classes : [ "FeedPostAvatar", "feed-post__avatar", "wds-avatar" ],
                        children : [ {
                            type : "img",
                            classes : [ "FeedPostAvatarImage", "feed-post__avatar-image", "wds-avatar__image" ],
                            attr : { src : entry.avatar, alt : entry.username, width : 36, height : 36, loading : "lazy" }
                        } ]
                    },
                    {
                        type : "section",
                        classes : [ "FeedPostContent", "feed-post__content" ],
                        children : [
                            {
                                type : "div",
                                classes : [ "FeedPostEditedBy", "feed-post__edited-by" ],
                                children : this.renderPostEdited( entry )
                            },
                            {
                                type : "div",
                                classes : [ "FeedPostText", "feed-post__text" ],
                                children : [
                                    {
                                        type : "span",
                                        classes : [ "FeedPostTextContent", "feed-post__text-content" ],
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
            const wallNS = conf.wgFormattedNamespaces[ wa.wallsEnabled ? NS_MESSAGE_WALL : 3 ];
            const editedKey = entry.isReply ? "commented" : "created";
            const user = entry.usernameEncoded;

            const link = ( href, text ) => ( { type : "a", attr : { href : href }, text : text } );

            const links = [
                "(",
                link( mw.util.getUrl( wallNS + ":" + user ), this.msg( "wa-feeds-post-" + wallKey ).plain( ) ),
                "|",
                link( mw.util.getUrl( "Special:Contributions/" + user ), this.msg( "wa-feeds-post-contribs" ).plain( ) )
            ];

            if ( wa.canBlock ) {
                links.push( "|", link( mw.util.getUrl( "Special:Block/" + user ), this.msg( "wa-feeds-post-block" ).plain( ) ) );
            }

            links.push( ")" );

            return [
                {
                    type : "span",
                    classes : [ "FeedPostEditedText", "feed-post__edited-text" ],
                    text : this.msg( "wa-feeds-post-" + editedKey + "-key" ).plain( )
                },
                {
                    type : "a",
                    classes : [ "FeedPostEditedUser", "feed-post__edited-user" ],
                    attr : { href : conf.wgServer + conf.wgScriptPath + "/f/u/" + entry.userid },
                    text : entry.username
                },
                {
                    type : "span",
                    classes : [ "FeedPostEditedLinks", "feed-post__edited-links" ],
                    children : links
                }
            ];
        }

        renderPostImages( entry ) {
            if ( !entry.images.length ) return null;

            return {
                type : "div",
                classes : [ "FeedPostImages", "feed-post__images" ],
                children : entry.images.map( ( src ) => ( {
                    type : "figure",
                    classes : [ "FeedImageWrapper", "feed-image__wrapper" ],
                    children : [ {
                        type : "img",
                        classes : [ "FeedImage", "feed-image" ],
                        attr : { src : src, alt : "", loading : "lazy" }
                    } ]
                } ) )
            };
        }

        renderPostTags( entry ) {
            if ( !entry.tags || !entry.tags.length ) return null;

            return {
                type : "div",
                classes : [ "FeedPostTags", "feed-post__tags" ],
                children : entry.tags.map( ( title ) => ( {
                    type : "a",
                    classes : [ "FeedPostTag", "feed-post__tag" ],
                    attr : { href : mw.util.getUrl( title ) },
                    text : title
                } ) )
            };
        }
    }

    /* ------------------------------------------------------------------ *
     * Rail: built-in modules beside the feed
     * ------------------------------------------------------------------ */

    // Rail data, kept across reloads of the feed (key => Promise)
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

    // Formats a number for the user's language
    const formatNumber = ( n ) => {
        try {
            return Number( n ).toLocaleString( mw.config.get( "wgUserLanguage" ) );
        } catch ( e ) {
            return String( n );
        }
    };

    class Rail {
        constructor( wa ) {
            this.wa = wa;
        }

        // Adds the modules listed in the railModules option
        render( ) {
            const names = Array.isArray( this.wa.railModules ) ? this.wa.railModules : [ ];

            names.forEach( ( name ) => {
                const method = this[ "render" + ucfirst( String( name ) ) ];

                if ( typeof method !== "function" ) return;

                try {
                    method.call( this );
                } catch ( e ) {
                    console.warn( "[" + NAME + "] Failed to render rail module " + name, e );
                }
            } );

            mw.hook( "ucp.wikiactivity.rail" ).fire( this.wa, this );
        }

        // Adds a module whose content loads asynchronously. `load`
        // resolves with a descriptor; the module is removed on failure.
        addModule( id, title, load ) {
            const body = build( {
                type : "div",
                classes : [ "FeedRailBody" ],
                children : [ { type : "div", classes : [ "FeedRailLoading" ] } ]
            } );

            const module = this.wa.createModule( {
                id : "FeedRail-" + id,
                classes : [ "FeedRailModule", "FeedRailModule--" + id ],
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
                    console.warn( "[" + NAME + "] Failed to load rail module " + id, e );
                    if ( module ) module.remove( );
                } );

            return module;
        }

        empty( ) {
            return {
                type : "p",
                classes : [ "FeedRailEmpty" ],
                text : this.wa.text( "wa-rail-empty", "No recent activity." )
            };
        }

        // "Last 7 days"
        period( ) {
            return {
                type : "p",
                classes : [ "FeedRailNote" ],
                html : this.wa.html( "wa-rail-period", ( n ) => "Last " + n + " days", RAIL_ACTIVITY_DAYS )
            };
        }

        /* Options */

        renderOptions( ) {
            const wa = this.wa;
            const toggles = [ ];

            if ( wa.type === "feeds" ) {
                if ( wa.isMod ) {
                    toggles.push( this.toggle( "showDeleted",
                        wa.html( "wa-rail-show-deleted", "Show deleted posts" ),
                        wa.showDeleted, ( on ) => ( { showDeleted : on } ) ) );
                }
            } else {
                toggles.push( this.toggle( "hideBots",
                    wa.html( "wa-rail-hide-bots", "Hide bot edits" ),
                    !wa.showBotEdits, ( on ) => ( { showBotEdits : !on } ) ) );

                if ( conf.wgUserName ) {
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
                id : "FeedRail-options",
                classes : [ "FeedRailModule", "FeedRailModule--options" ],
                title : wa.text( "wa-rail-options-title", "Options" ),
                content : build( { type : "ul", classes : [ "FeedRailToggles" ], children : toggles } )
            } );
        }

        // A switch; `change( checked )` returns the preferences to save
        toggle( name, labelHTML, checked, change ) {
            const id = "FeedToggle-" + name;

            return {
                type : "li",
                classes : [ "FeedRailToggle" ],
                children : [
                    {
                        type : "input",
                        id : id,
                        classes : [ "FeedRailToggleInput" ],
                        attr : { type : "checkbox", role : "switch" },
                        checked : Boolean( checked ),
                        events : {
                            change : ( ev ) => this.wa.setPreferences( change( ev.target.checked ) )
                        }
                    },
                    {
                        type : "label",
                        classes : [ "FeedRailToggleLabel" ],
                        attr : { for : id },
                        html : labelHTML
                    }
                ]
            };
        }

        /* Wiki statistics */

        renderStats( ) {
            const wa = this.wa;

            const load = ( ) => railCached( "stats", ( ) => apiPost( wa.api, {
                action : "query",
                meta : "siteinfo",
                siprop : "statistics"
            } ).then( ( data ) => data.query.statistics ) );

            return this.addModule( "stats", wa.text( "wa-rail-stats-title", "Wiki statistics" ), ( ) =>
                load( ).then( ( stats ) => ( {
                    type : "div",
                    classes : [ "FeedRailStats" ],
                    children : RAIL_STATS
                        .filter( ( [ key ] ) => stats[ key ] !== undefined )
                        .map( ( [ key, message, fallback ] ) => ( {
                            type : "div",
                            classes : [ "FeedRailStat" ],
                            data : { stat : key },
                            children : [
                                {
                                    type : "span",
                                    classes : [ "FeedRailStatValue" ],
                                    text : formatNumber( stats[ key ] )
                                },
                                {
                                    type : "span",
                                    classes : [ "FeedRailStatLabel" ],
                                    text : wa.text( message, fallback )
                                }
                            ]
                        } ) )
                } ) ) );
        }

        /* Top contributors and most edited pages */

        // Recent changes over the last few days, shared by both modules
        activity( ) {
            const wa = this.wa;
            const since = new Date( Date.now( ) - RAIL_ACTIVITY_DAYS * 24 * 3600 * 1000 );

            return railCached( "activity", ( ) => apiPost( wa.api, {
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

        // Counts items by key; returns the top entries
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

        renderUsers( ) {
            const wa = this.wa;

            return this.addModule( "users", wa.text( "wa-rail-users-title", "Top contributors" ), ( ) =>
                this.activity( ).then( ( changes ) => {
                    // Registered users only
                    const top = Rail.top( changes, ( c ) => c.anon ? null : c.user );

                    if ( !top.length ) return [ this.period( ), this.empty( ) ];

                    return Promise.all( top.map( ( t ) =>
                        fetchAvatar( t.item.userid, wa.timeout ).then( ( avatar ) => {
                            t.avatar = avatar;
                            return t;
                        } ) ) ).then( ( users ) => [
                        this.period( ),
                        {
                            type : "ol",
                            classes : [ "FeedRailList", "FeedRailUsers" ],
                            children : users.map( ( u ) => ( {
                                type : "li",
                                classes : [ "FeedRailListItem" ],
                                children : [
                                    {
                                        type : "div",
                                        classes : [ "FeedRailAvatar", "wds-avatar" ],
                                        children : [ {
                                            type : "img",
                                            classes : [ "FeedRailAvatarImage", "wds-avatar__image" ],
                                            attr : { src : u.avatar, alt : "", width : 24, height : 24, loading : "lazy" }
                                        } ]
                                    },
                                    {
                                        type : "a",
                                        classes : [ "FeedRailListLink" ],
                                        attr : { href : mw.util.getUrl( conf.wgFormattedNamespaces[ 2 ] + ":" + u.key ) },
                                        text : u.key
                                    },
                                    {
                                        type : "span",
                                        classes : [ "FeedRailListCount" ],
                                        html : this.editCount( u.count )
                                    }
                                ]
                            } ) )
                        }
                    ] );
                } ) );
        }

        renderPages( ) {
            const wa = this.wa;

            return this.addModule( "pages", wa.text( "wa-rail-pages-title", "Most edited pages" ), ( ) =>
                this.activity( ).then( ( changes ) => {
                    const top = Rail.top( changes, ( c ) => c.title );

                    if ( !top.length ) return [ this.period( ), this.empty( ) ];

                    return [
                        this.period( ),
                        {
                            type : "ol",
                            classes : [ "FeedRailList", "FeedRailPages" ],
                            children : top.map( ( p ) => ( {
                                type : "li",
                                classes : [ "FeedRailListItem" ],
                                children : [
                                    {
                                        type : "a",
                                        classes : [ "FeedRailListLink" ],
                                        attr : { href : mw.util.getUrl( p.key ) },
                                        text : p.key
                                    },
                                    {
                                        type : "span",
                                        classes : [ "FeedRailListCount" ],
                                        html : this.editCount( p.count )
                                    }
                                ]
                            } ) )
                        }
                    ];
                } ) );
        }
    }

    /* ------------------------------------------------------------------ *
     * WikiActivity: the controller
     * ------------------------------------------------------------------ */

    class WikiActivity {
        constructor( options, i18n ) {
            this.i18n = i18n;
            this.options = Object.assign( { }, DEFAULTS );
            this.storage = new WAStorage( );
            this.api = new mw.Api( { parameters : { formatversion : 2 } } );

            this.loaded = false;
            this.loading = false;
            this.entries = [ ];
            this.length = 0;
            this.refreshTimeout = null;

            // Permissions
            this.canBlock = isMember( CAN_BLOCK );
            this.isMod = this.canDelete = isMember( IS_MOD );
            this.canRollback = isMember( CAN_ROLLBACK );

            // Message Walls are enabled when their namespace exists
            this.wallsEnabled = conf.wgFormattedNamespaces.hasOwnProperty( NS_MESSAGE_WALL );

            this.configure( options );

            // The current activity type
            this.type = this.getType( conf.wgTitle.split( "/" )[ 1 ] || "" );
        }

        /* Configuration */

        // Sets options; undefined values keep their current value
        configure( o ) {
            if ( o ) {
                Object.keys( Object( o ) ).forEach( ( k ) => {
                    if ( o[ k ] !== undefined ) this.options[ k ] = o[ k ];
                } );
            }

            this.applyOptions( );
        }

        applyOptions( ) {
            const o = this.options;

            this.namespaces = [ ].concat( o.namespaces );
            this.limit = WikiActivity.clampLimit( o.limit );
            this.autoInit = o.autoInit;
            this.customRendering = o.customRendering || { };
            this.themeName = o.themeName;
            this.showBotEdits = o.showBotEdits;
            this.hideMyEdits = o.hideMyEdits;
            this.showDeleted = o.showDeleted;
            this.railModules = o.railModules === false ? [ ] : [ ].concat( o.railModules || [ ] );
            this.loadModule = o.loadModule;
            this.headerLink = o.headerLink;
            this.refresh = o.refresh;
            this.refreshDelay = o.refreshDelay;
            this.timeout = o.timeout;

            // The user's own choices override the wiki's defaults
            this.applyPreferences( );
        }

        /* Preferences (options the user changes from the rail) */

        getPreferences( ) {
            const prefs = this.storage.fetch( "preferences" );
            return isPlainObject( prefs ) ? prefs : { };
        }

        applyPreferences( prefs = this.getPreferences( ) ) {
            Object.keys( PREFERENCE_KEYS ).forEach( ( key ) => {
                if ( typeof prefs[ key ] === PREFERENCE_KEYS[ key ] ) this[ key ] = prefs[ key ];
            } );
        }

        // Saves preferences and reloads the feed if needed
        setPreferences( changes ) {
            const prefs = Object.assign( { }, this.getPreferences( ), changes );

            this.storage.set( "preferences", prefs );
            this.applyPreferences( prefs );

            mw.hook( "ucp.wikiactivity.preferences" ).fire( this, prefs );

            // The theme and auto-refresh apply without a reload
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

        // Whether the classic (2019) look is on
        isClassic( ) {
            return this.getTheme( ) === CLASSIC_THEME;
        }

        static clampLimit( n ) {
            const limit = parseInt( n, 10 );
            return isNaN( limit ) ? DEFAULTS.limit : Math.max( 5, Math.min( limit, 500 ) );
        }

        /* Helpers */

        msg( ) {
            return this.i18n.msg.apply( this.i18n, arguments );
        }

        // Fills in $1, $2… in an English fallback (a string or function)
        static fallback( fallback, args ) {
            if ( typeof fallback === "function" ) return String( fallback.apply( null, args ) );

            return args.reduce( ( s, a, i ) => s.split( "$" + ( i + 1 ) ).join( String( a ) ), String( fallback ) );
        }

        // A message as plain text, or the fallback if it does not exist
        text( key, fallback ) {
            const args = Array.prototype.slice.call( arguments, 2 );
            const message = this.msg.apply( this, [ key ].concat( args ) );

            return message.exists ? message.plain( ) : WikiActivity.fallback( fallback, args );
        }

        // A message as HTML (handles PLURAL), or the escaped fallback
        html( key, fallback ) {
            const args = Array.prototype.slice.call( arguments, 2 );
            const message = this.msg.apply( this, [ key ].concat( args ) );

            return message.exists ? message.parse( ) : mw.html.escape( WikiActivity.fallback( fallback, args ) );
        }

        // Seconds since a date (kept for compatibility)
        getTimeDiff( x ) {
            return secondsSince( x );
        }

        // Gets the activity type from the subpage name
        getType( subpage ) {
            const name = subpage.replace( /_/g, " " ).trim( ).toLowerCase( );

            if ( !name ) return "main";

            let found = "main";

            SUBPAGE_TYPES.forEach( ( aliases, type ) => {
                if ( found !== "main" ) return;

                const match = aliases.some( ( alias ) =>
                    alias === name ||
                    this.msg( "page-" + alias + "-subpage" ).plain( ).toLowerCase( ) === name );

                if ( match ) found = type;
            } );

            return found;
        }

        // The localized Special:WikiActivity title
        getPageTitle( ) {
            return conf.wgFormattedNamespaces[ -1 ] + ":" +
                this.i18n.inContentLang( ).msg( "page-title" ).plain( );
        }

        getURL( ) {
            return mw.util.getUrl( this.getPageTitle( ) );
        }

        // Checks if the current page is Special:WikiActivity
        matchPage( ) {
            const title = this.i18n.inContentLang( ).msg( "page-title" ).plain( );
            const mainTitle = conf.wgTitle.split( "/" )[ 0 ];

            return conf.wgNamespaceNumber === -1 &&
                ( mainTitle === title || mainTitle === "WikiActivity" );
        }

        /* Running */

        // Starts the script on the current page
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

            this.target = document.querySelector( "#mw-content-text" );

            if ( this.target ) this.load( );
        }

        // (Re)loads the activity feed, optionally with a new limit
        load( limit ) {
            if ( limit !== undefined ) {
                this.options.limit = this.limit = WikiActivity.clampLimit( limit );
            }

            mw.hook( "ucp.wikiactivity.load" ).fire( this );

            this.stopRefresh( );
            this.loading = true;
            this.loaded = false;
            this.entries = [ ];
            this.length = 0;
            this.source = null;

            if ( this.ui ) this.ui.destroy( );

            this.target.textContent = "";

            return Promise.all( [ waitForHook( "dev.colors" ), waitForHook( "dev.wds" ) ] )
                .then( ( ) => this.init( ) );
        }

        init( ) {
            mw.hook( "ucp.wikiactivity.init" ).fire( this );

            this.wds = window.dev.wds;
            this.colors = window.dev.colors;

            this.ui = new FeedUI( this );

            // The watchlist requires an account
            const tabs = TAB_ORDER.filter( ( tab ) => tab !== "watchlist" || conf.wgUserName );

            this.ui.addHeaderTabs( tabs );
            this.ui.setType( this.type );
            this.ui.addSpinner( );

            this.rail = new Rail( this );
            this.rail.render( );

            this.overwriteTitle( );
            this.setTheme( );

            this.source = this.type === "feeds" ?
                new DiscussionsSource( this ) :
                new ChangesSource( this );

            return this.loadMore( );
        }

        // Loads the next page of the current feed
        loadMore( ) {
            const source = this.source;

            if ( !source || source.busy || !source.hasMore ) return Promise.resolve( [ ] );

            this.loading = true;

            return source.next( )
                .then( ( entries ) => {
                    // The feed was reloaded in the meantime
                    if ( source !== this.source ) return [ ];

                    this.entries.push.apply( this.entries, entries );
                    this.length = this.entries.length;
                    this.render( entries );

                    return entries;
                } )
                .catch( ( e ) => {
                    if ( source !== this.source ) return [ ];

                    this.handleLoadException( e );

                    return [ ];
                } );
        }

        // Renders a batch of entries
        render( batch ) {
            const entries = batch.slice( ).sort( ( a, b ) =>
                ( parseDate( b.timestamp ) || 0 ) - ( parseDate( a.timestamp ) || 0 ) );

            if ( this.themeName !== "main" && this.themeName !== undefined ) {
                this.ui.setTheme( this.themeName );
            }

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
                console.error( "[" + NAME + "]", exception );
                return;
            }

            this.renderException( "failed", exception );
        }

        // Kept for compatibility
        handleRCLoadException( exception ) {
            this.handleLoadException( exception );
        }

        renderException( name, exception ) {
            const reason = exception && exception.message ? exception.message : String( exception );
            const message = this.msg( "rwa-exception-" + ( name || "main" ), reason ).plain( );

            console.error( "[" + NAME + "] " + message, exception );

            if ( this.ui ) {
                this.ui.renderContent( build( { type : "p", classes : [ "FeedError" ], text : message } ) );
            }
        }

        /* Page */

        getTitles( ) {
            if ( this.type === "main" ) return { doc : "doc-title", heading : "heading-title" };

            return {
                doc : "doc-" + this.type + "-title",
                heading : "doc-" + this.type + "-heading"
            };
        }

        overwriteTitle( ) {
            const titles = this.getTitles( );

            document.title = this.msg( titles.doc, conf.wgSiteName ).plain( );

            const heading = document.querySelector( ".page-header__title" );

            if ( heading ) heading.textContent = this.msg( titles.heading ).plain( );
        }

        getTheme( ) {
            return typeof this.themeName === "string" ? this.themeName : "main";
        }

        setTheme( ) {
            this.themeName = this.getTheme( );
            this.ui.setTheme( this.themeName );

            try {
                const colors = this.colors;
                const isBright = colors.parse( colors.fandom.page ).isBright( );

                this.theme = {
                    link : colors.parse( colors.fandom.link ),
                    backgroundColor : colors.parse( colors.fandom.page ).lighten( isBright ? 45 : -45 ),
                    edit : colors.parse( "#feaf09" ),
                    comment : colors.parse( "#dddddd" ),
                    "new" : colors.parse( "deepskyblue" ),
                    categorize : colors.parse( "#b76801" )
                };

                colors.css( ":root { " +
                    "--wa-edit: $edit;" +
                    "--wa-comment: $comment;" +
                    "--wa-new: $new;" +
                    "--wa-categorize: $categorize;" +
                    "--wa-background__color: $backgroundColor;" +
                    "--wa-link__color: $link;" +
                "}", this.theme );
            } catch ( e ) {
                console.warn( "[" + NAME + "] Failed to set theme colors", e );
            }
        }

        /* Rail modules */

        createModule( opts ) {
            return this.ui.createModule( this.configureModuleOptions( opts ) );
        }

        createRailModule( opts ) {
            return this.createModule( opts );
        }

        configureModuleOptions( o ) {
            return Object.assign( {
                id : "",
                classes : [ ],
                background : true,
                title : "",
                icon : "",
                content : ""
            }, o );
        }

        /* Other pages */

        startFallback( ) {
            if ( this.matchPage( ) ) return;

            this.addLink( );
        }

        // Adds a link to the toolbar
        addLink( ) {
            const tools = document.querySelector( "#WikiaBarWrapper .tools" );

            if ( tools ) {
                tools.insertAdjacentElement( "afterbegin", build( {
                    type : "li",
                    classes : [ "overflow" ],
                    children : [ {
                        type : "a",
                        attr : { href : this.getURL( ) },
                        text : this.msg( "link-title" ).plain( )
                    } ]
                } ) );
            }

            if ( this.headerLink ) this.convertHeaderLink( );
        }

        // Changes the header's Recent Changes links to WikiActivity
        convertHeaderLink( ) {
            if ( !this.headerLink ) return;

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
    }

    /* ------------------------------------------------------------------ *
     * Bootstrapping
     * ------------------------------------------------------------------ */

    // Imports dev scripts that are not loaded yet, and the stylesheet
    const importDependencies = () => new Promise((resolve, reject) => {
    	const scripts = SCRIPTS.map(script => {
    		if (typeof script === "string") return importArticle({ type: "script", article: script });
    		const [key, article] = script;
            if ( !window.dev[ key ] ) importArticle( { type : "script", article : article } );
    	});
    	
    	const styles = STYLESHEETS.map(style => importArticle({ type: "style", article: style}));
    	
    	return Promise.all([
    		...scripts,
    		...styles
    	]).then(resolve).reject(reject);
    });

    mw.loader.using( "mediawiki.util" ).then( importDependencies );

    Promise.all( [
        waitForHook( "dev.i18n" ).then( ( i18n ) => i18n.loadMessages( NAME ) ),
        mw.loader.using( MW_DEPS )
    ] ).then( ( [ i18n ] ) => {
        const wa = new WikiActivity( window.rwaOptions, i18n );

        window.WikiActivity = window.UCP.WikiActivity = wa;
        window.UCP.WikiActivityController = WikiActivity;
        window.UCP.WikiActivityUI = FeedUI;
        window.UCP.WikiActivityRail = Rail;
        window.UCP.WikiActivityVersion = VERSION;

        mw.hook( "ucp.wikiactivity" ).fire( wa );

        if ( wa.autoInit ) wa.run( );
    } ).catch( ( e ) => {
        console.error( "[" + NAME + "] Failed to start", e );
    } );
})(window, this.jQuery, this.mediaWiki);