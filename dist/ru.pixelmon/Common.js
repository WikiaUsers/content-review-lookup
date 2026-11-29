/* == Калькулятор характеристик == */
(function () {
	'use strict';

	/* === Данные === */
	var NATURES = [["Выносливый", 0, 0], ["Серьезный", 0, 0], ["Послушный", 0, 0], ["Застенчивый", 0, 0], ["Ловкий", 0, 0], ["Одинокий", 1, 2], ["Храбрый", 1, 5], ["Непреклонный", 1, 3], ["Непослушный", 1, 4], ["Смелый", 2, 1], ["Расслабленный", 2, 5], ["Проказливый", 2, 3], ["Слабый", 2, 4], ["Робкий", 5, 1], ["Торопливый", 5, 2], ["Весёлый", 5, 3], ["Наивный", 5, 4], ["Скромный", 3, 1], ["Мягкий", 3, 2], ["Тихий", 3, 5], ["Опрометчивый", 3, 4], ["Спокойный", 4, 1], ["Вежливый", 4, 2], ["Нахальный", 4, 5], ["Внимательный", 4, 3]];
	var UI = {"level": "Уровень", "nature": "Характер", "version": "Версия", "stat": "Характеристика", "base": "База", "iv": "Индивидуальное значение", "ev": "Очки усилий", "total": "Итог", "evSum": "Очки усилий: $1 из 510", "evOver": "больше 510 в игре не набрать", "neutral": "не меняет характеристики", "catchLevel": "Уровень дикого покемона"};
	var MAX_IV = 31;
	var MAX_EV = 252;
	var MAX_TOTAL_EV = 510;

	/* === Расчёт === */
	var f32 = Math.fround || function (x) {
		return x;
	};

	function statValue(index, base, iv, ev, level, natureMultiplier) {
		var val;
		if (index === 0) {
			if (base === 1) {
				return 1;
			}
			return Math.floor(f32(f32(f32(f32(iv + f32(2 * base) + f32(ev / 4) + 100) * level) / 100) + 10));
		}
		val = f32(f32(iv + f32(2 * base) + f32(ev / 4)) * level);
		val = f32(val / 100);
		val = f32(val + 5);
		val = Math.floor(val);
		if (natureMultiplier !== 1) {
			val = f32(val * f32(natureMultiplier));
		}
		return Math.floor(val);
	}

	function clamp(value, min, max) {
		var n = parseInt(value, 10);
		if (isNaN(n)) {
			n = min;
		}
		return Math.max(min, Math.min(max, n));
	}

	/* === Интерфейс === */
	function numberInput(value, max) {
		return $('<input>').attr({ type: 'number', min: 0, max: max, value: value, inputmode: 'numeric' });
	}

	function parseSets(raw) {
		return raw.split(';').map(function (part) {
			var i = part.lastIndexOf(':');
			return {
				label: part.slice(0, i),
				stats: part.slice(i + 1).split(',').map(function (x) {
					return parseInt(x, 10);
				})
			};
		});
	}

	function build($box) {
		var sets = parseSets(String($box.data('sets')));
		var labels = String($box.data('labels')).split(';');
		var $form = $('<div>').addClass('stat-calc__controls');
		var $level = numberInput(100, 100).attr('min', 1);
		var $nature = $('<select>');
		var $version = $('<select>');
		var $table = $('<table>').addClass('wikitable stat-calc__table');
		var $sum = $('<p>').addClass('stat-calc__sum');
		var rows = [];

		NATURES.forEach(function (n, i) {
			var effect = n[1] === n[2] ? UI.neutral : '+' + labels[n[1]] + ', −' + labels[n[2]];
			$nature.append($('<option>').val(i).text(n[0] + ' (' + effect + ')'));
		});
		sets.forEach(function (s, i) {
			$version.append($('<option>').val(i).text(s.label));
		});
		$version.val(sets.length - 1);

		$form.append($('<label>').text(UI.level + ' ').append($level));
		$form.append($('<label>').text(UI.nature + ' ').append($nature));
		if (sets.length > 1) {
			$form.append($('<label>').text(UI.version + ' ').append($version));
		}

		$table.append($('<tr>').append(
			$('<th>').text(UI.stat),
			$('<th>').text(UI.base),
			$('<th>').text(UI.iv),
			$('<th>').text(UI.ev),
			$('<th>').text(UI.total)
		));
		labels.forEach(function (label, i) {
			var row = {
				base: $('<td>'),
				iv: numberInput(MAX_IV, MAX_IV),
				ev: numberInput(0, MAX_EV),
				total: $('<td>').addClass('stat-calc__total')
			};
			rows.push(row);
			$table.append($('<tr>').append(
				$('<th>').text(label),
				row.base,
				$('<td>').append(row.iv),
				$('<td>').append(row.ev),
				row.total
			));
		});

		function update() {
			var set = sets[clamp($version.val(), 0, sets.length - 1)];
			var level = clamp($level.val(), 1, 100);
			var nature = NATURES[clamp($nature.val(), 0, NATURES.length - 1)];
			var evTotal = 0;
			rows.forEach(function (row, i) {
				var iv = clamp(row.iv.val(), 0, MAX_IV);
				var ev = clamp(row.ev.val(), 0, MAX_EV);
				var mult = 1;
				if (i > 0 && nature[1] !== nature[2]) {
					mult = i === nature[1] ? 1.1 : i === nature[2] ? 0.9 : 1;
				}
				evTotal += ev;
				row.base.text(set.stats[i]);
				row.total.text(statValue(i, set.stats[i], iv, ev, level, mult));
			});
			$sum.text(UI.evSum.replace('$1', evTotal) + (evTotal > MAX_TOTAL_EV ? ' — ' + UI.evOver : '') + '.');
			$sum.toggleClass('stat-calc__sum--over', evTotal > MAX_TOTAL_EV);
		}

		$box.empty().append($form, $table, $sum);
		$box.on('input change', 'input, select', update);
		update();
	}

	mw.hook('wikipage.content').add(function ($content) {
		$content.find('.stat-calc').each(function () {
			var $box = $(this);
			if (!$box.data('ready')) {
				$box.data('ready', true);
				build($box);
			}
		});
	});
}());

/* == Калькулятор поимки == */
(function () {
	'use strict';
	var UI = {"level": "Уровень", "nature": "Характер", "version": "Версия", "stat": "Характеристика", "base": "База", "iv": "Индивидуальное значение", "ev": "Очки усилий", "total": "Итог", "evSum": "Очки усилий: $1 из 510", "evOver": "больше 510 в игре не набрать", "neutral": "не меняет характеристики", "catchLevel": "Уровень дикого покемона"};

	/* === Расчёт === */
	function hpAt(base, level) {
		return base === 1 ? 1 : Math.floor((2 * base + 100) * level / 100 + 10);
	}

	function nestBonus(kind, level) {
		if (kind === 'nest_new') {
			return level > 29 ? 1 : (41 - level) / 10;
		}
		return Math.max(1, 8 - 0.2 * (level - 1));
	}

	function chance(row, level, baseHp, full) {
		var rate = row.rate;
		var bonus = row.kind.indexOf('nest') === 0 ? nestBonus(row.kind, level) : row.bonus;
		var hpMax = hpAt(baseHp, level);
		var hpCur = full ? hpMax : 1;
		var start = (3 * hpMax - 2 * hpCur) / (3 * hpMax);
		var a;
		var b;
		if (row.kind === 'guaranteed') {
			return 1;
		}
		if (rate <= 0) {
			return 0;
		}
		if (row.method === 'gen8') {
			a = Math.floor(start * rate * bonus) * Math.max((30 - level) / 10, 1);
			if (a >= 255) {
				return 1;
			}
			if (a <= 0) {
				return 0;
			}
			b = Math.floor(65536 / Math.pow(255 / a, 0.1875));
		} else {
			a = start * rate * bonus;
			if (a >= 255) {
				return 1;
			}
			if (a <= 0) {
				return 0;
			}
			b = Math.round(Math.pow(255 / a, 0.25) * 4096) / 4096;
			b = Math.floor(65536 / b);
		}
		return Math.pow(Math.min(1, (Math.floor(b) + 1) / 65536), 4);
	}

	function percent(p) {
		var v = p * 100;
		var s;
		if (v >= 100) {
			return '100 %';
		}
		if (v === 0) {
			return '0 %';
		}
		if (v < 0.01) {
			return '< 0,01 %';
		}
		s = v.toFixed(2).replace(/0+$/, '').replace(/\.$/, '');
		return s.replace('.', ',') + ' %';
	}

	/* === Интерфейс === */
	function build($box) {
		var baseHp = parseInt($box.data('hp'), 10);
		var $label = $box.find('.catch-calc__level').first();
		var $input = $('<input>').attr({ type: 'number', min: 1, max: 100, value: $box.data('level'), inputmode: 'numeric' });
		var rows = $box.find('tr[data-kind]').map(function () {
			var $tr = $(this);
			return {
				$tr: $tr,
				method: String($tr.data('method')),
				rate: parseInt($tr.data('rate'), 10),
				bonus: parseFloat($tr.data('bonus')),
				kind: String($tr.data('kind'))
			};
		}).get();

		function update() {
			var level = Math.max(1, Math.min(100, parseInt($input.val(), 10) || 1));
			rows.forEach(function (row) {
				var cells = row.$tr.children('td');
				cells.eq(1).text(percent(chance(row, level, baseHp, true)));
				cells.eq(2).text(percent(chance(row, level, baseHp, false)));
			});
		}

		$label.empty().append($('<label>').text(UI.catchLevel + ' ').append($input));
		$input.on('input change', update);
		update();
	}

	mw.hook('wikipage.content').add(function ($content) {
		$content.find('.catch-calc').each(function () {
			var $box = $(this);
			if (!$box.data('ready')) {
				$box.data('ready', true);
				build($box);
			}
		});
	});
}());