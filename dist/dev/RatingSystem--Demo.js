/*
Demo of RatingSystem for DemoScripts. Nothing is read or saved: the page starts at +5 and your vote
only changes the score you see, until you reload the page. For the real script, see RatingSystem.
*/
mw.loader.using(['mediawiki.util']).then(function () {
	'use strict';

	if (window.RatingSystemDemoLoaded || mw.config.get('wgAction') !== 'view') {
		return;
	}
	window.RatingSystemDemoLoaded = true;

	const BASE_SCORE = 5;

	let userVote = 0; // 1, -1 or 0

	mw.util.addCSS(`
		.ejt-rating-tab {
			margin-left: auto;
			display: inline-flex;
			align-items: center;
			padding: 0 10px;
		}

		.ejt-rating-wrapper {
			position: relative;
			isolation: isolate;
			display: inline-flex;
			align-items: center;
			gap: 8px;
			height: 30px;
			margin-top: 6px;
			padding: 0 14px;
			border-radius: 4px;
			overflow: hidden;
			color: #fff;
			font: bold 13px 'Rubik', sans-serif;
			-webkit-text-stroke: 2px #000;
			paint-order: stroke fill;
		}

		.ejt-rating-wrapper::before {
			content: "";
			position: absolute;
			inset: 0;
			background-image: radial-gradient(#fff 50%, transparent 50%);
			background-size: 4px 4px;
			opacity: 0.25;
			z-index: -1;
		}

		.ejt-rating-wrapper:hover::before {
			opacity: 0.6;
		}

		.ejt-rating-label,
		.ejt-score-val {
			line-height: 30px;
		}

		.ejt-rating-label {
			margin-right: 4px;
		}

		.ejt-score-val {
			min-width: 20px;
			text-align: center;
		}

		.ejt-up-btn,
		.ejt-down-btn {
			padding: 2px;
			border: none;
			background: none;
			color: #bbb;
			font: inherit;
			line-height: 30px;
			cursor: pointer;
		}

		.ejt-up-btn:hover,
		.ejt-up-btn.is-active {
			color: #28a745;
		}

		.ejt-down-btn:hover,
		.ejt-down-btn.is-active {
			color: #dc3545;
		}

		.ejt-up-btn:focus-visible,
		.ejt-down-btn:focus-visible {
			outline: 2px solid #fff;
			outline-offset: 1px;
		}

		@media screen and (max-width: 1100px) {
			.fandom-community-header__local-navigation .wds-tabs {
				flex-wrap: wrap !important;
				height: auto !important;
			}

			.ejt-rating-tab {
				margin-left: 0 !important;
				padding: 4px 10px !important;
				width: 100%;
				justify-content: flex-start;
			}

			.ejt-rating-tab .ejt-rating-wrapper {
				margin-top: 4px !important;
				margin-bottom: 6px !important;
			}
		}
	`);

	function el(tag, className, text) {
		const node = document.createElement(tag);

		node.className = className;

		if (text !== undefined) {
			node.textContent = text;
		}

		return node;
	}

	function formatScore(score) {
		return score > 0 ? '+' + score : String(score);
	}

	function setActive(button, active) {
		button.classList.toggle('is-active', active);
		button.setAttribute('aria-pressed', active ? 'true' : 'false');
	}

	function refresh() {
		document.querySelectorAll('.ejt-rating-tab').forEach(function (item) {
			item.querySelector('.ejt-score-val').textContent = formatScore(BASE_SCORE + userVote);
			setActive(item.querySelector('.ejt-up-btn'), userVote === 1);
			setActive(item.querySelector('.ejt-down-btn'), userVote === -1);
		});
	}

	function vote(target) {
		userVote = userVote === target ? 0 : target;
		refresh();
	}

	function createButton(className, symbol, label, target) {
		const button = el('button', className, symbol);

		button.type = 'button';
		button.title = label;
		button.setAttribute('aria-label', label);
		button.addEventListener('click', function () {
			vote(target);
		});

		return button;
	}

	function injectAll() {
		document.querySelectorAll('.fandom-community-header .wds-tabs, .sticky-header .wds-tabs').forEach(function (tabsList) {
			if (tabsList.querySelector('.ejt-rating-tab')) {
				return;
			}

			const score = el('span', 'ejt-score-val');
			const wrapper = el('div', 'ejt-rating-wrapper');

			score.setAttribute('aria-live', 'polite');
			wrapper.appendChild(el('span', 'ejt-rating-label', 'Rating:'));
			wrapper.appendChild(createButton('ejt-up-btn', '+1', 'Like', 1));
			wrapper.appendChild(score);
			wrapper.appendChild(createButton('ejt-down-btn', '-1', 'Dislike', -1));

			const item = el('li', 'wds-tabs__tab ejt-rating-tab');

			item.appendChild(wrapper);
			tabsList.appendChild(item);
			refresh();
		});
	}

	function start() {
		injectAll();

		let queued = false;

		new MutationObserver(function (mutations) {
			if (queued || !mutations.some(function (mutation) {
				return mutation.addedNodes.length;
			})) {
				return;
			}

			queued = true;
			requestAnimationFrame(function () {
				queued = false;
				injectAll();
			});
		}).observe(document.body, { childList: true, subtree: true });
	}

	$(start);
});