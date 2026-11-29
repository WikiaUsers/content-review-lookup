/**
 * Preact ⚛️
 *
 * Brings Preact to Dev as a library exposed via mw.hook
 * You can build stateful UIs and let Preact diff and update the DOM for you
 *
 * @author Dorumin
 */

(function() {
    // Double firing the hook would be catastrophic
    if (window.dev && window.dev.preact) {
        return;
    }
    
    // The library will live here... eventually.
    window.dev = window.dev || {};
    window.dev.preact = {};
    
    function register() {
    	// NOTE: could also be accessed via mw.loader.require exports,
    	// but the UMD modules still register them globally. Might as well read
    	// and clean up while we're at it
        var preact = window.preact;
        var hooks = window.preactHooks;

        delete window.preact;
        delete window.preactHooks;

        var exports = {
            _preact: preact,
            _hooks: hooks
        };

        // We start with custom code here!
        // Dev facilities, for flattening, simplifying, and easier ES3 code

        // createElement wrapper that lets you use child: instead of children:
        // for single-child elements
        // We don't have to turn varargs children to props here!
        // Preact is cool, so it lets us do that by itself
        function createElement() {
            var props = arguments[1];
            if (
                // Props is an object and not null
                typeof props === 'object'
                && props !== null
                // It sets child: but no children:
                && 'child' in props
                && !('children' in props)
            ) {
                props.children = [props.child];
                delete props.child;
            }

            return preact.createElement.apply(null, arguments);
        }

        exports.createElement = createElement;
        exports.h = createElement;

        // Internal comparison function for props
        // It returns true if two objects compare different shallowly
        function shallowDifferent(o, t) {
            for (var e in o) {
                if (!(e in t)) {
                    return true;
                }
            }

            for (var r in t) {
                if (o[r] !== t[r]) {
                    return true;
                }
            }

            return false;
        }

        exports.memo = function(Component, cmp) {
            cmp = cmp || shallowDifferent;

            return function Memo(props) {
                var prevComp = exports.useRef(null);
                var prevProps = exports.useRef(null);

                if (prevComp.current === null || cmp(prevProps.current, props)) {
                    prevComp.current = createElement(Component, props);
                    prevProps.current = props;
                }

                return prevComp.current;
            };
        };

        // Tag shorthands that depend on ES6 features
        var tagBindCache = {};
        exports.tags = new Proxy({}, {
            get: function(_, prop) {
                if (tagBindCache.hasOwnProperty(prop)) {
                    return tagBindCache[prop];
                }

                if (prop.charAt(0).toLowerCase() !== prop.charAt(0)) {
                    throw new Error('Found a capitalized HTML tag. Is this a typo?');
                }

                tagBindCache[prop] = createElement.bind(null, prop);

                return tagBindCache[prop];
            }
        });

        // h(Fragment, { children }) shorthand
        exports.frag = function(children) {
            return createElement(preact.Fragment, {
                children: children
            });
        };
        
        function nenumerable(object, key, value) {
	        Object.defineProperty(object, key, {
	            value: value,
	            writable: true,
	            enumerable: false
	        });
        }

        // useState and useReducer versions that don't require destructuring
        exports.useState = function(initialState) {
            var state = hooks.useState(initialState);
            nenumerable(state, 'value', state[0]);
            nenumerable(state, 'set', state[1]);

            return state;
        };
        exports.useReducer = function(reducer, initialArg, init) {
            var handle = hooks.useReducer(reducer, initialArg, init);
            nenumerable(handle, 'state', handle[0]);
            nenumerable(handle, 'dispatch', handle[1]);

            return handle;
        };
        exports.useErrorBoundary = function(report) {
            var boundary = hooks.useErrorBoundary(report);
            nenumerable(boundary, 'error', boundary[0]);
            nenumerable(boundary, 'reset', boundary[1]);

            return boundary;
        };

        // Just copy these, no destructuring
        exports.useEffect = hooks.useEffect;
        exports.useContext = hooks.useContext;
        exports.useMemo = hooks.useMemo;
        exports.useCallback = hooks.useCallback;
        exports.useRef = hooks.useRef;
        exports.useLayoutEffect = hooks.useLayoutEffect;
        exports.useImperativeHandle = hooks.useImperativeHandle;
        // exports.useDebugValue = hooks.useDebugValue;

        // As well as these
        exports.render = preact.render;
        exports.Fragment = preact.Fragment;
        exports.createContext = preact.createContext;
        exports.createRef = preact.createRef;
        exports.cloneElement = preact.cloneElement;
        exports.toChildArray = preact.toChildArray;

        // Expose as a dev global and mw.hook
        window.dev.preact = exports;

        if (typeof mw === 'object' && typeof mw.hook === 'function') {
            mw.hook('dev.preact').fire(exports);
        }
    }

	function imports() {
	    importArticles({
		    type: 'script',
		    articles: [
		        'u:dev:MediaWiki:Preact/core.js',
		        'u:dev:MediaWiki:Preact/hooks.js'
		    ]
		}).then(register);
	}
	
	if (
		typeof preact === 'object' && typeof preactHooks === 'object'
		&& preact && preactHooks
		&& 'render' in preact && 'useState' in preactHooks
	) {
		register();
	} else {
		imports();
	}
})();