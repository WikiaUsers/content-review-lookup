/* Any JavaScript here will be loaded for all users on every page load. */
// Highlight text on hover for vote tables
mw.hook('wikipage.content').add(function ($content) {
	$content.find('table.vote-hover').each(function () {
		var table = this;

		// Cell text that should never be highlighted (compared in lowercase)
		var IGNORE = { 'tbd': 1, 'tba': 1, 'tie': 1, 'none': 1, '—': 1, '–': 1, '-': 1, '?': 1 };

		// Visible text of a cell, ignoring footnote markers
		var text = function (el) {
			var clone = el.cloneNode(true);
			[].slice.call(clone.querySelectorAll('sup, .reference, .mw-ref')).forEach(function (n) {
				n.parentNode.removeChild(n);
			});
			return clone.textContent.replace(/\s+/g, ' ').trim();
		};

		// All names a cell refers to: "Chrissy & Coach" -> ["chrissy", "coach"].
		// data-name overrides the text and can use | as a separator.
		var keysOf = function (td) {
			var raw = (td.getAttribute('data-name') || text(td)).toLowerCase();
			return raw.split(/\s+(?:&|and)\s+|\s*[|\/,+&]\s*/)
				.map(function (k) { return k.trim(); })
				.filter(function (k) { return k && !IGNORE[k]; });
		};

		var rows = [].slice.call(table.rows);
		var votedRow, voteRow;
		rows.forEach(function (r) {
			var h = r.cells[0] ? text(r.cells[0]) : '';
			if (!votedRow && /^(Voted Out|Voted In|Eliminated)\b/i.test(h)) votedRow = r;
			if (!voteRow && /^Votes?$/i.test(h)) voteRow = r;
		});
		if (!votedRow) return;

		var manual = parseInt(table.getAttribute('data-vote-start'), 10);
		var startIndex = !isNaN(manual)
			? manual
			: Math.max(votedRow.rowIndex, voteRow ? voteRow.rowIndex : 0);

		// Cells to leave alone: the notes/footnote list, or anything marked data-vote-ignore
		var isIgnored = function (td) {
			return td.hasAttribute('data-vote-ignore')
				|| /^Notes?:/i.test(text(td))
				|| !!td.querySelector('.reflist, ol.references, .mw-references-wrap');
		};

		var cells = [].slice.call(table.querySelectorAll('td')).filter(function (td) {
			if (isIgnored(td)) {
				td.classList.add('vote-notes');
				return false;
			}
			return true;
		});
		var isName = function (td) { return td.getAttribute('align') === 'left'; };

		// A vote cell is registered under every name it contains
		var votes = {};
		cells.forEach(function (td) {
			if (isName(td) || td.parentNode.rowIndex <= startIndex) return;
			keysOf(td).forEach(function (k) {
				(votes[k] = votes[k] || []).push(td);
			});
		});

		cells.forEach(function (td) {
			if (!(isName(td) || td.parentNode === votedRow)) return;

			var targets = [];
			keysOf(td).forEach(function (k) {
				(votes[k] || []).forEach(function (c) {
					if (targets.indexOf(c) === -1) targets.push(c);
				});
			});
			if (!targets.length) return;

			td.classList.add('vote-trigger');
			td.addEventListener('mouseenter', function () {
				table.classList.add('vote-hovering');
				targets.forEach(function (c) { c.classList.add('vote-hl'); });
			});
			td.addEventListener('mouseleave', function () {
				table.classList.remove('vote-hovering');
				targets.forEach(function (c) { c.classList.remove('vote-hl'); });
			});
		});
	});
});