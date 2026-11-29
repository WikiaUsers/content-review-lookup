$( function() {
	function text_minecraft(text) {
		if (typeof text !== 'string') return text;
		return text.replace(/BernardoGames Wiki/g, 'Minecraft Wiki');
	}

	function node_minecraft($node) {
		var root = $node && $node.get ? $node.get(0) : $node;
		if (!root) return;

		var walker = document.createTreeWalker( root,
			NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT,
			function(node) {
				if (node.nodeType !== Node.TEXT_NODE) {
					return ( node.nodeName === 'STYLE'
						|| node.nodeName === 'SCRIPT'
						|| node.nodeName === 'TEXTAREA'
						|| node.className === 'mcwiki-quote'
						? NodeFilter.FILTER_REJECT
						: NodeFilter.FILTER_SKIP );
				}
				return ( node.data && node.data.includes('BernardoGames Wiki')
					? NodeFilter.FILTER_ACCEPT
					: NodeFilter.FILTER_SKIP );
			}
		);

		var node, text;
		while (node = walker.nextNode()) {
			text = text_minecraft(node.data);
			if (text !== node.data) {
				node.data = text;
			}
		}
	}

	function rodarTudo() {
		document.title = text_minecraft( document.title );
		node_minecraft( $( 'body' ) );
	}

	rodarTudo();

	var search = $( '#searchInput, .search-modal__input' ).get(0);
	if (search && typeof search.placeholder === 'string') {
		search.placeholder = text_minecraft( search.placeholder );
	}

	mw.hook( 'wikipage.content' ).add( function( $c ) {
		node_minecraft( $c );
	} );
} );