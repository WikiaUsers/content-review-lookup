/* Any JavaScript here will be loaded for all users on every page load. */

/* ==== Gadgets ==== */
// Most scripts are gadgets and load automatically.
// See [[Special:Gadgets]] and [[MediaWiki:Gadgets-definition]].





/* LockOldComments.js Config */
window.lockOldComments = (window.lockOldComments || {});
window.lockOldComments.limit = 150;
window.lockOldComments.namespaceNumbers = [0];

/* Psuedo3D.js Config */
window.PseudoSpeed = 7
window.PseudoSkybox = true
window.PseudoSkyboxSpeed = 0.07
window.PseudoImportCSS = false




// Returns the names of the most viewed pages of a category: 
// Survivors: <div class="trending-list" data-category="Survivors"></div>
// Killers:   <div class="trending-list" data-category="Killers"></div>
$(function () {
	$('.trending-list').each(function () {
		var $box = $(this);
		var category = $box.data('category');
		var limit = parseInt($box.data('limit'), 10) || 8;
		if (!category) return;

		$.getJSON('/api/v1/Articles/Top', {
			category: category,
			namespaces: 0,
			limit: limit
		}).done(function (data) {
			var $list = $('<ul class="trending-list-items"></ul>');
			$.each(data.items || [], function (i, item) {
				$('<li></li>')
					.append($('<a></a>').attr('href', item.url).text(item.title))
					.appendTo($list);
			});
			$box.empty().append($list);
		}).fail(function () {
			$box.text('Could not load trending pages.');
		});
	});
});



// RatingSystem configuration: disable dislikes
window.RatingSystemConfig = {
	disable: 'dislikes'
};

//
// Move the rating widget into the page header actions (next to Discuss, Save and Edit).
// By default it sits at the end of the community header tabs, apart from the other page actions.
// The page header is where readers look for actions, making it easier to find.
// The element is only moved and the script and its ejt-* class names are unchanged.
// This script also removes the leading "+" from positive scores.
//
$(function () {
	var tries = 0;
	var timer = setInterval(function () {
		var wrapper = document.querySelector('.ejt-rating-wrapper');
		var score = document.querySelector('.ejt-score-val');
		var actions = document.querySelector('#p-views');

		if (wrapper && score && actions) {
			clearInterval(timer);
			
			// Place the rating before the Discuss button
			actions.insertBefore(wrapper, actions.firstChild);
			
			// Show the score without the leading "+"
			var stripPlus = function () {
				if (score.textContent.charAt(0) === '+') {
					score.textContent = score.textContent.slice(1);
				}
			};
			stripPlus();
			new MutationObserver(stripPlus).observe(score, {
				childList: true,
				characterData: true,
				subtree: true
			});
		} else if (++tries > 40) {
			clearInterval(timer); // give up after about 10 seconds
		}
	}, 250);
});