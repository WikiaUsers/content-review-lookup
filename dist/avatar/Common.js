/* Pride toolbar advertisement
var toolbarLabel = 'Pride';
var toolbarLinks = [
	{link: '', label: ''}
];
var toolbarElement = document.createElement( 'li' );
var toolbarWrapper = document.querySelector( '#WikiaBar .tools, #WikiaBar .wikia-bar-anon' );
toolbarElement.classList.add( 'custom' );
toolbarElement.classList.add( 'menu' );
toolbarElement.classList.add( 'wds-dropdown' );
toolbarElement.classList.add( 'wikiabar-button' );
toolbarElement.classList.add( 'wds-is-flipped' );
toolbarElement.innerHTML = '<span class="wds-dropdown__toggle">' + 
    '<svg class="wds-icon wds-icon-tiny wds-dropdown__toggle-chevron"><use xlink:href="#wds-icons-dropdown-tiny"></use></svg><a href="#">' + toolbarLabel + '</a>' + 
'</span>' + 
'<div class="wds-dropdown__content">' + 
    '<h2 style="margin-left: 16px">Pride Month</h2>' +
    '<ul class="wds-list wds-is-linked">' + 
        toolbarLinks.map(function(link) {
            return '<li class="custom"><a href="' + link.link + '">' + link.label + '</a></li>';
        }).join('') + 
    '</ul>' + 
'</div>';

toolbarWrapper.insertBefore(toolbarElement, toolbarWrapper.firstChild);

/* Pride logo link
$('.fandom-community-header__community-name-wrapper').append(
    $('<a/>').addClass('hover-community-header-wrapper')
        .append($('<div/>')
            .addClass('message')
            .text('')
        )
        .attr('href', '')
);*/

/* To replace the now dead "welcome bot" */
window.AutoCreateUserPagesConfig = {
    content: {
        2: '{{sub'+'st:New user}}',
        3: false
    },
    summary: 'Script: Creating user profile'
};

/* "Temporary" fix for {{#dpl:execandexit=geturlargs}} by User:MarkusRost */
$( function() {
	/* Make the confirmation on action=purge keep DPL arguments */
	if ( mw.config.get('wgAction') === 'purge' ) {
	     var purgeForm = $('#mw-content-text form.mw-htmlform');
	     var purgeParams = purgeForm.find('input[name="redirectparams"]').val().split('&').filter( function (param) {
	         return param.startsWith('DPL_');
	     } );
	     if ( purgeParams.length ) {
	         purgeForm.attr('action', purgeForm.attr('action') + '&' + purgeParams.join('&') );
	     }
	 }
	/* Avoid the purge confirmation all together, restoring legacy behaviour until extension is fixed */
	 $('.DPL-purge a.external, a.external[href^="https://avatar.fandom.com/"][href*="&action=purge"]').on( 'click', function( e ) {
		var $form = $( '<form>' ).attr( {
			method: 'POST',
			action: this.href,
		} ).appendTo( document.body );
		$form.submit();
		e.preventDefault();
	} );
} );

/* Standard edit summaries
 * jQuery version of Sikon's fillEditSummaries
 * @author Grunny - taken from Wookieepedia */
function fillEditSummaries() {
	if ( !$( '#wpSummaryLabel' ).length ) {
		return;
	}
	$.get( mw.config.get( 'wgScript' ), { title: 'Template:Stdsummaries', action: 'raw', ctype: 'text/plain' } ).done( function( data ) {
		var	$summaryOptionsList,
			$summaryLabel = $( '#wpSummaryLabel' ),
			lines = data.split( '\n' ),
			$wrapper = $( '<div>').addClass( 'edit-widemode-hide' ).text( 'Standard summaries: ' );
		$summaryOptionsList = $( '<select />' ).attr( 'id', 'stdEditSummaries' ).change( function() {
			var editSummary = $( this ).val();
			if ( editSummary !== '' ) {
				$( '#wpSummary' ).val( editSummary );
			}
		} );
		for ( var i = 0; i < lines.length; i++ ) {
			var editSummaryText = ( lines[i].indexOf( '-- ' ) === 0 ) ? lines[i].substring(3) : '';
			$summaryOptionsList.append( $( '<option>' ).val( editSummaryText ).text( lines[i] ) );
		}
		$summaryLabel.prepend( $wrapper.append( $summaryOptionsList ) );
	} );
}
$(fillEditSummaries);

/* Custom block message send with dev script MessageBlock */
window.MessageBlock = {
  title : 'Blocked',
  message : 'You have violated Avatar Wiki policy. As a preventative measure, you have been blocked from editing for $2 due to $1. If you believe this block is unjustified or that there has been a mistake, you may contest this block here or on my wall on Community Central.',
  autocheck : true
};
importArticles({
    type: 'script',
    articles: [
        'u:dev:MediaWiki:MessageBlock/code.js'
    ]
});

/* User profile header custom tags */
window.UserTagsJS = {
modules: {},
tags: {
sysop: { link:'Project:Administrators' },
rollback: { link:'Project:Rollback' }
}
};
window.UserTagsJS.modules.inactive = 30;
window.UserTagsJS.modules.mwGroups = ['rollback', 'sysop', 'bot', 'bot-global'];

/* Display category sort keys as article names
   in selected bending categories.
   Supports both Dynamic and Classic category layouts. */

(function () {
    'use strict';

    var allowedCategories = [
        'Firebenders',
        'Combustionbenders',
        'Waterbenders',
        'Healers',
        'Spiritbenders',
        'Bloodbenders',
        'Earthbenders',
        'Lavabenders',
        'Metalbenders',
        'Airbenders',
        'Harmonic Convergence airbenders',
        'Energybenders',
        'Roku novels POV characters'
    ];

    mw.hook('wikipage.content').add(function () {
        var title = mw.config.get('wgPageName') || '';

        if (mw.config.get('wgNamespaceNumber') !== 14) {
            return;
        }

        var category = title
            .replace(/^Category:/, '')
            .replace(/_/g, ' ');

        if (allowedCategories.indexOf(category) === -1) {
            return;
        }

        var api = new mw.Api();
        var members = [];
        var continuation = null;

        function loadMembers() {
            var params = {
                action: 'query',
                list: 'categorymembers',
                cmtitle: 'Category:' + category,
                cmprop: 'title|sortkeyprefix',
                cmlimit: 'max',
                format: 'json'
            };

            if (continuation) {
                params.cmcontinue = continuation;
            }

            api.get(params).done(function (data) {
                var results = data.query &&
                    data.query.categorymembers || [];

                members = members.concat(results);

                if (data.continue && data.continue.cmcontinue) {
                    continuation = data.continue.cmcontinue;
                    loadMembers();
                } else {
                    updateNames();
                }
            });
        }

        function updateNames() {
            var containers = document.querySelectorAll(
                '.category-page__members, #mw-pages'
            );

            if (!containers.length) {
                return;
            }

            var sortNames = Object.create(null);

            members.forEach(function (member) {
                if (member.sortkeyprefix) {
                    sortNames[
                        member.title.replace(/ /g, '_')
                    ] = member.sortkeyprefix;
                }
            });

            Array.prototype.forEach.call(
                containers,
                function (container) {
                    var links = container.querySelectorAll(
                        'a[href]'
                    );

                    Array.prototype.forEach.call(
                        links,
                        function (link) {
                            var href = link.getAttribute('href');

                            if (!href || href.indexOf('/wiki/') === -1) {
                                return;
                            }

                            // Never modify thumbnail links.
                            if (link.querySelector('img')) {
                                return;
                            }

                            var linkedPage;

                            try {
                                linkedPage = decodeURIComponent(
                                    href.split('/wiki/')[1]
                                        .split(/[?#]/)[0]
                                ).replace(/ /g, '_');
                            } catch (e) {
                                return;
                            }

                            var sortName = sortNames[linkedPage];

                            if (!sortName) {
                                return;
                            }

                            link.textContent = sortName;
                            link.classList.add(
                                'custom-category-display-name'
                            );
                        }
                    );
                }
            );
        }

        loadMembers();
    });
}());

mw.hook('wikipage.content').add(function (content) {
    var link = content[0].querySelector('#testing');
    if (link) {
        document.head.appendChild(link);
    }
});