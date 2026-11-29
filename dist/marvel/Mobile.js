/* ============================================================================
   MediaWiki:Mobile.js — Marvel Database
   NOT CURRENTLY USEFUL: Fandom's mobile skin (FandomMobile) does not execute
   custom wiki JavaScript for regular visitors; mobile JS/CSS is restricted
   to Fandom staff and users with the "edit-fandommobile-customizations"
   right. Whatever is saved here is simply not loaded on mobile.

   The table-scrolling behaviour this script used to provide is now done
   with pure CSS in MediaWiki:FandomMobile.css (.mw-parser-output table).

   Kept only in case Fandom ever enables mobile site JS, or for wiki
   features that run on the desktop skin.
============================================================================ */

(function () {
	'use strict';

	/* Wrap content tables in a horizontally scrollable div so wide tables
	   (appearances lists, issue indexes...) scroll sideways instead of
	   stretching the page layout. */
	mw.hook('wikipage.content').add(function ($content) {
		$content.find('.mw-parser-output table').each(function () {
			var $table = $(this);
			if (!$table.parent().hasClass('md-table-scroll')) {
				$table.wrap('<div class="md-table-scroll"></div>');
			}
		});
	});
}());