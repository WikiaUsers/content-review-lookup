/* All JavaScript here will be loaded for users of the mobile site */

// ---------------------------------------------------------------------
// DIALOGUE BOX SWITCH (Mobile)
// ---------------------------------------------------------------------

(function () {

	function initializeDialogueBoxes() {

		document.querySelectorAll('.dialogue-tab').forEach(function (tab) {

			if (tab.dataset.dialogueInitialized) {
				return;
			}

			tab.dataset.dialogueInitialized = 'true';

			tab.addEventListener('click', function () {

				var wrapper = tab.closest('.dialogue-wrapper');
				if (!wrapper) {
					return;
				}

				var type = tab.getAttribute('data-type');

				wrapper.querySelectorAll(
					'.dialogue-eng, .dialogue-kanji, .dialogue-romaji'
				).forEach(function (panel) {
					panel.style.display = 'none';
				});

				var target = wrapper.querySelector('.dialogue-' + type);

				if (target) {
					target.style.display = 'block';
				}

				wrapper.querySelectorAll('.dialogue-tab').forEach(function (button) {
					button.classList.remove('dialogue-tab-active');
				});

				tab.classList.add('dialogue-tab-active');
			});
		});
	}

	document.addEventListener('DOMContentLoaded', initializeDialogueBoxes);

	if (window.mw && mw.hook) {
		mw.hook('wikipage.content').add(function () {
			initializeDialogueBoxes();
		});
	}

})();