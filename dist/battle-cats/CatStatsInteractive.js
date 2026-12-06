/* Display the stats calculator part in template:Cat Stats V2 Automatic */
mw.hook('wikipage.content').add(($content) => {
	$content[0].querySelectorAll('.cat_stats_v2_automatic').forEach(template => {
		// index of the raw stats
		const STATS_HP = 0;
		const STATS_ATK_1 = 3;
		const STRENGTHEN_ATTACK_BUFF = 41;
		const STATS_ATK_2 = 59;
		const STATS_ATK_3 = 60;
		const SAVAGE_BLOW_MULTIPLIER = 83;
		// display the interactive "header" in the template by removing its style='display:none'
		let interactive_table = template.querySelector('.cat_stats_v2_interactive_table');
		if (interactive_table == null)
			return;
		interactive_table.style.display = "";
		// check if there is a div tag for the interactive stuff
		let interactive_area = template.querySelector('.cat_stats_v2_interactive');
		if (interactive_area == null)
			return;
		// parse inputs from the template parameters
		let identifier = mw.html.escape("_" + String(template.dataset.cro) + "_" + String(template.dataset.formindex));
		let tba = Number(template.dataset.tba);
		let raw_multiplier = String(template.dataset.growth).split(",");
		let raw_stats = String(template.dataset.raw).split(",");
		// prefill some inputs with actual stats
		let strengthen_default_value = raw_stats.length > STRENGTHEN_ATTACK_BUFF ? raw_stats[STRENGTHEN_ATTACK_BUFF] : "0";
		let savage_blow_mult = raw_stats.length > SAVAGE_BLOW_MULTIPLIER ? Number(raw_stats[SAVAGE_BLOW_MULTIPLIER]) : 0;
		let savage_blow_text = savage_blow_mult == 0 ? "0" : String(savage_blow_mult + 100);
		// the Cat Form is provided to the lua module, reuse it for this part as well
		let disable_talent_input = Number(template.dataset.formindex) < 3 ? "disabled" : "";
		// declare the supported talent orbs
		let talent_orb_types_html = 
		"<option value='none'>None</option>" +
		"<option value='attack_up'>Attack Up</option>" +
		"<option value='defense_up'>Defense Up</option>" +
		"<option value='strong_up'>Strong Effect Up</option>" +
		"<option value='massive_up'>Massive Damage Up</option>" +
		"<option value='resistant_up'>Resistant Effect Up</option>" +
		"<option value='boost_legend_stage'>Boost SoL/Boost UL (unstackable)</option>" +
		"<option value='berserker'>Berserker (unstackable)</option>";
		let talent_orb_grades_html = 
		"<option value='0'>S</option>" + 
		"<option value='1'>A</option>" +
		"<option value='2'>B</option>" + 
		"<option value='3'>C</option>" + 
		"<option value='4'>D</option>";

		// also allow copying the level multiplier
		let html = 
		"<table style='width: 100%;'>" +
		"<tr>" +
			"<th class='bg-light1' style='text-align:center' colspan=2>Ultilities</th>"+ 
		"</tr>" +
		"<tr>"+ 
			"<td class='bg-light4'><b>Copy to Clipboard</b></td>" +
			"<td class='bg-light2'><button class='cat_stats_clipboard'>Base stats (csv)</button></td>"+ 
		"</tr>" +
		"<tr>" + 
			"<th class='bg-light1' style='text-align:center' colspan=2>Stats Calculator</th>" +
		"</tr>" +
		"<tr>" +
			"<td class='bg-light4'><b>Common</b></td>" + 
		"</tr>" +
		"<tr>" + 
			"<td class='bg-light4'>Level</td>" + 
			"<td class='bg-light2'><input type='number' style='width:200px' class='cat_stats_level' min='1' max='200' value='30' /> (MAX: 200)</td>" + 
		"</tr>" +
		"<tr>" + 
			"<td class='bg-light4'>EoC Treasures</td>" + 
			"<td class='bg-light2'><input type='number' style='width:200px' class='cat_stats_eoc_treasure' min='0' max='300' value='300' /> % (MAX: 300)</td>" +
		"</tr>" +
		"<tr>" + 
			"<td class='bg-light4'>Fruit Treasures</td>" + 
			"<td class='bg-light2'><input type='checkbox' class='cat_stats_fruit_treasure' checked />(only applicable to specific traits)</td>" +
		"</tr>" +
		"<tr>" +
			"<td class='bg-light4'><b>Abilities</b></td>" + 
		"</tr>" +
		"<tr>" + 
			"<td class='bg-light4'>Attack Multiplier</td>" + 
			"<td class='bg-light2'>" + 
				"<input type='radio' class='cat_stats_atk_mult' value='none' name='atk_mult" + identifier + "' checked /> None" +
				"<input type='radio' class='cat_stats_atk_mult' value='strong' name='atk_mult" + identifier + "'/> Strong Against (2x~2.5x)" +
				"<input type='radio' class='cat_stats_atk_mult' value='massive' name='atk_mult" + identifier + "'/> Massive Damage (3x~4x)" +
				"<input type='radio' class='cat_stats_atk_mult' value='insane_damage' name='atk_mult" + identifier + "'/> Insane Damage (5x~6x)" +
			"</td>" +
		"</tr>" +
		"<tr>" + 
			"<td class='bg-light4'>Defense Multiplier</td>" + 
			"<td class='bg-light2'>" + 
				"<input type='radio' class='cat_stats_atk_mult' value='none' name='def_mult" + identifier + "' checked /> None" +
				"<input type='radio' class='cat_stats_atk_mult' value='strong' name='def_mult" + identifier + "'/> Strong Against (1.5x~1.8x)" +
				"<input type='radio' class='cat_stats_atk_mult' value='resistant' name='def_mult" + identifier + "'/> Resistant (4x~5x)" +
				"<input type='radio' class='cat_stats_atk_mult' value='insanely_tough' name='def_mult" + identifier + "'/> Insanely Tough (6x~7x)" +
			"</td>" +
		"</tr>" +
		"<tr>" + 
			"<td class='bg-light4'>Anti-Secondary Trait</td>" + 
			"<td class='bg-light2'>" + 
				"<input type='radio' class='cat_stats_atk_mult' value='none' name='2nd_mult" + identifier + "' checked /> None" +
				"<input type='radio' class='cat_stats_atk_mult' value='behemoth' name='2nd_mult" + identifier + "'/> Behemoth Slayer (2.5x; 1.67x)" +
				"<input type='radio' class='cat_stats_atk_mult' value='colossus' name='2nd_mult" + identifier + "'/> Colossus Slayer (1.6x; 1.43x)" +
				"<input type='radio' class='cat_stats_atk_mult' value='sage' name='2nd_mult" + identifier + "'/> Sage Slayer (1.2x; 2x)" +
			"</td>" +
		"</tr>" +
		"<tr>" + 
			"<td class='bg-light4'>Additional Effect</td>" + 
			"<td class='bg-light2'>" + 
				"<input type='radio' class='cat_stats_additional_fx' value='none' name='additional_fx" + identifier + "' checked /> None" +
				"<input type='radio' class='cat_stats_additional_fx' value='crit' name='additional_fx" + identifier + "'/> Critical (200%)" +
				"<input type='radio' class='cat_stats_additional_fx' value='savage' name='additional_fx" + identifier + "' /> Savage Blow <input type='number' style='width:200px' class='cat_stats_savage_blow' min='0' value='" + savage_blow_text + "' /> %" +
			"</td>" +
		"</tr>" +
		"<tr>" + 
			"<td class='bg-light4'>Strengthen</td>" + 
			"<td class='bg-light2'>" + 
				"<input type='number' style='width:200px' class='cat_stats_strengthen' min='0' value='" + strengthen_default_value + "' /> % (if applicable)" +
			"</td>" +
		"</tr>" +
		"<tr>" +
			"<td class='bg-light4'><b>Talents</b></td>" + 
		"</tr>" +
		"<tr>" + 
			"<td class='bg-light4'>Attack Up</td>" + 
			"<td class='bg-light2'>" + 
				"<input type='number' style='width:200px' class='cat_stats_talent_atk' min='0' value='0' /> % (addictive with Attack Up+)" +
			"</td>" +
		"</tr>" +
		"<tr>" + 
			"<td class='bg-light4'>Defense Up</td>" + 
			"<td class='bg-light2'>" + 
				"<input type='number' style='width:200px' class='cat_stats_talent_def' min='0' value='0' /> % (addictive with Defense Up+)" +
			"</td>" +
		"</tr>" +
		"<tr>" +
			"<td class='bg-light4'><b>Talent Orbs</b></td>" + 
		"</tr>" +
		"<tr>" + 
			"<td class='bg-light4'>Orb 1</td>" + 
			"<td class='bg-light2'>" + 
				"<select class='cat_stats_talent_orb_type_1' >" +
				talent_orb_types_html +
				"</select>" +
				"<select class='cat_stats_talent_orb_grade_1' >" +
				talent_orb_grades_html +
				"</select>" +
			"</td>" +
		"</tr>" +
		"<tr>" + 
			"<td class='bg-light4'>Orb 2</td>" + 
			"<td class='bg-light2'>" + 
				"<select class='cat_stats_talent_orb_type_2' >" +
				talent_orb_types_html +
				"</select>" +
				"<select class='cat_stats_talent_orb_grade_2' >" +
				talent_orb_grades_html +
				"</select>" +
			"</td>" +
		"</tr>" +
		"<tr>" +
			"<td class='bg-light4'><b>Cat Combos</b></td>" + 
			"<td>Input space-saparated values (valid values: Sm, M, L, XL)</td>" +
		"</tr>" +
		"<tr>" + 
			"<td class='bg-light4'>Unit Attack Up</td>" + 
			"<td class='bg-light2'>" + 
				"<input type='text' style='width:200px' class='cat_stats_combo_atk' /> +10%; +15%; +20%; +30%" +
			"</td>" +
		"</tr>" +
		"<tr>" + 
			"<td class='bg-light4'>Unit Defense Up</td>" + 
			"<td class='bg-light2'>" + 
				"<input type='text' style='width:200px' class='cat_stats_combo_def' /> +10%; +20%; +30%; +50%" +
			"</td>" +
		"</tr>" +
		"<tr>" + 
			"<td class='bg-light4'>\"Strong\" Effect Up</td>" + 
			"<td class='bg-light2'>" + 
				"<input type='text' style='width:200px' class='cat_stats_combo_strong' />  +10%; +20%; +30%; +50%" +
			"</td>" +
		"</tr>" +
		"<tr>" + 
			"<td class='bg-light4'>\"Massive Damage\" Effect Up</td>" + 
			"<td class='bg-light2'>" + 
				"<input type='text' style='width:200px' class='cat_stats_combo_massive' />  +10%; +20%; +30%; +50%" +
			"</td>" +
		"</tr>" +
		"<tr>" + 
			"<td class='bg-light4'>\"Resistant\" Effect Up</td>" + 
			"<td class='bg-light2'>" + 
				"<input type='text' style='width:200px' class='cat_stats_combo_resistant' />  +10%; +20%; +30%; +50%" +
			"</td>" +
		"</tr>" +
		"<tr>" + 
			"<td class='bg-light4'>\"Strengthen\" Effect Up</td>" + 
			"<td class='bg-light2'>" + 
				"<input type='text' style='width:200px' class='cat_stats_combo_strengthen' />  +20%; +30%; +50%; +100%" +
			"</td>" +
		"</tr>" +
		"<tr>" +
			"<td class='bg-light4'><b>Cannon Foundation</b></td>" + 
		"</tr>" +
		"<td class='bg-light4'>Level</td>" + 
			"<td class='bg-light2'>" + 
				"<input type='number' style='width:200px' class='cat_stats_cannon_foundation' min='0' max='20' value='0' /> (+0.75%/Level) (MAX: 20)" +
			"</td>" +
		"<tr>" + 
			"<td></td>" +
			"<td><button class='cat_stats_submit'>Calculate</button> <button class='cat_stats_clear'>Clear</button></td>" + 
		"</tr>" +
		"<table>" + 
		"<div class='cat_stats_result'></div>";

		interactive_area.innerHTML = html;

		const eoc_treasure_input = interactive_area.querySelector('.cat_stats_eoc_treasure');
		const fruit_treasure_input = interactive_area.querySelector('.cat_stats_fruit_treasure');
		const level_input = interactive_area.querySelector('.cat_stats_level');

		const savage_blow_input = interactive_area.querySelector('.cat_stats_savage_blow');
		const strengthen_input = interactive_area.querySelector('.cat_stats_strengthen');

		const talent_atk_input = interactive_area.querySelector('.cat_stats_talent_atk');
		const talent_def_input = interactive_area.querySelector('.cat_stats_talent_def');

		const combo_atk_input = interactive_area.querySelector('.cat_stats_combo_atk');
		const combo_def_input = interactive_area.querySelector('.cat_stats_combo_def');
		const combo_strong_input = interactive_area.querySelector('.cat_stats_combo_strong');
		const combo_massive_input = interactive_area.querySelector('.cat_stats_combo_massive');
		const combo_resistant_input = interactive_area.querySelector('.cat_stats_combo_resistant');
		const combo_strengthen_input = interactive_area.querySelector('.cat_stats_combo_strengthen');	

		const talent_orb_type_1_input = interactive_area.querySelector('.cat_stats_talent_orb_type_1');
		const talent_orb_grade_1_input = interactive_area.querySelector('.cat_stats_talent_orb_grade_1');
		const talent_orb_type_2_input = interactive_area.querySelector('.cat_stats_talent_orb_type_2');
		const talent_orb_grade_2_input = interactive_area.querySelector('.cat_stats_talent_orb_grade_2');

		const cannon_foundation_input = interactive_area.querySelector('.cat_stats_cannon_foundation');

		const copy_to_clipboard_button = interactive_area.querySelector('.cat_stats_clipboard');
		const submit_button = interactive_area.querySelector('.cat_stats_submit');
		const clear_button = interactive_area.querySelector('.cat_stats_clear');

		const result_html = interactive_area.querySelector('.cat_stats_result');

		const ATK_MULT_MAP = {
			["none"]: [1.0, 1.0],
			["strong"]: [1.5, 1.8],
			["massive"]: [3.0, 4.0],
			["insane_damage"]: [5.0, 6.0],
		};
		const DEF_MULT_MAP = {
			["none"]: [1.0, 1.0],
			["strong"]: [2.0, 2.5],
			["resistant"]: [4.0, 5.0],
			["insanely_tough"]: [6.0, 7.0],
		};
		const SECONDARY_ATK_MULT_MAP = {
			["none"]: 1.0,
			["behemoth"]: 2.5,
			["colossus"]: 1.6,
			["sage"]: 1.2,
		};
		const SECONDARY_DEF_MULT_MAP = {
			["none"]: 1.0,
			["behemoth"]: 5 / 3,
			["colossus"]: 10 / 7,
			["sage"]: 2.0,
		};
		function get_additional_fx_mult(v) {
			if (v == "none") return 1.0;
			if (v == "crit") return 2.0;
			if (v == "savage") return parseInt(savage_blow_input.value) / 100;
		}
		const CAT_COMBO_MULT = {
			["atk"]: [0.1, 0.15, 0.2, 0.3],
			["def"]: [0.1, 0.2, 0.3, 0.5],
			["strong"]: [0.1, 0.2, 0.3, 0.5],
			["massive"]: [0.1, 0.2, 0.3, 0.5],
			["resistant"]: [0.1, 0.2, 0.3, 0.5],
			["strengthen"]: [0.2, 0.3, 0.5, 1.0],
		};
		function convert_cat_combo_to_mult(raw_input, combo_type) {
			let values = raw_input.split(" ");
			let sum = 0;
			values.forEach((v) => {
				switch (v.toLowerCase()) {
					case "sm":
						sum = sum + CAT_COMBO_MULT[combo_type][0];
						break;
					case "m":
						sum = sum + CAT_COMBO_MULT[combo_type][1];
						break;
					case "l":
						sum = sum + CAT_COMBO_MULT[combo_type][2];
						break;
					case "xl":
						sum = sum + CAT_COMBO_MULT[combo_type][3];
						break;
				}
			});
			return sum;
		}
		const TALENT_ORB_MULT = {
			["none"]: [0, 0, 0, 0, 0],
			["attack_up"]: [5, 4, 3, 2, 1],
			["defense_up"]: [0.2, 0.16, 0.12, 0.8, 0.4],
			["strong_up"]: [ [0.3, 0.1], [0.24, 0.08], [0.18, 0.06], [0.12, 0.04], [0.06, 0.02]],
			["massive_up"]: [0.5, 0.4, 0.3, 0.2, 0.1],
			["resistant_up"]: [0.25, 0.2, 0.15, 0.1, 0.05],
			["boost_legend_stage"]: [0.5, 0.3, 0.2, 0.1, 0.05],
			["berserker"]: [0.2, 0.14, 0.1, 0.06, 0.03],
		};
		function get_talent_orb_mult(orbs, base_atk_1, base_atk_2, base_atk_3) {
			let mult = {
				["none"]: 0,
				// stackable
				["attack_up"]: [0, 0, 0], // each multi-hit
				["defense_up"]: 0,
				["strong_up"]: [0, 0], // atk and hp
				["massive_up"]: 0,
				["resistant_up"]: 0,
				// unstackable
				["boost_legend_stage"]: 1,
				["berserker"]: 1,
			};
			// deal with duplicate unstackable orbs
			if (orbs[0].orb_type == orbs[1].orb_type && ["boost_legend_stage", "berserker"].indexOf(orbs[0].orb_type) >= 0) {
				let max_grade = Math.max(orbs[0].orb_grade, orbs[1].orb_grade);
				mult[orbs[0].orb_type] += TALENT_ORB_MULT[orbs[0].orb_type][max_grade];
				return mult;
			}
			orbs.forEach((orb) => {
				let orb_type = orb.orb_type;
				let orb_grade = orb.orb_grade;
				switch(orb_type) {
					case "attack_up":
						mult[orb_type][0] += base_atk_1 * TALENT_ORB_MULT[orb_type][orb_grade];
						mult[orb_type][1] += base_atk_2 * TALENT_ORB_MULT[orb_type][orb_grade];
						mult[orb_type][2] += base_atk_3 * TALENT_ORB_MULT[orb_type][orb_grade];
						break;
					case "strong_up":
						mult[orb_type][0] += TALENT_ORB_MULT[orb_type][orb_grade][0];
						mult[orb_type][1] += TALENT_ORB_MULT[orb_type][orb_grade][1];
						break;
					default:
						mult[orb_type] += TALENT_ORB_MULT[orb_type][orb_grade];
				}
			});
			
			return mult;
		}
		// Button events
		// clear button
		clear_button.addEventListener("click", () => {
			result_html.innerHTML = "";
		});
		// submit button
		submit_button.addEventListener("click", () => {
			let explain_atk = [];
			let explain_def = [];
            // retrieve inputs
            let eoc_treasure_multiplier = 0.5 * (parseInt(eoc_treasure_input.value) / 100);
            let use_fruit_treasure = fruit_treasure_input.checked;
            let level = parseInt(level_input.value);
			// get base stats
			let base_hp = Number(raw_stats[STATS_HP]);
			let base_atk_1 = Number(raw_stats[STATS_ATK_1]);
			let base_atk_2 = raw_stats.length > STATS_ATK_2 ? Number(raw_stats[STATS_ATK_2]) : 0;
			let base_atk_3 = raw_stats.length > STATS_ATK_3 ? Number(raw_stats[STATS_ATK_3]) : 0;
			// what is selected in the Ability section
			let selected_atk_mult = interactive_area.querySelector('input[name="' + 'atk_mult' + identifier + '"]:checked').value;
			let selected_def_mult = interactive_area.querySelector('input[name="' + 'def_mult' + identifier + '"]:checked').value;
			let selected_2nd_mult = interactive_area.querySelector('input[name="' + '2nd_mult' + identifier + '"]:checked').value;
			let selected_additional_fx = interactive_area.querySelector('input[name="' + 'additional_fx' + identifier + '"]:checked').value;
			// what is selected in the Talent Orb section
			let orbs = [
				{["orb_type"]: talent_orb_type_1_input.value, ["orb_grade"]: talent_orb_grade_1_input.value},
				{["orb_type"]: talent_orb_type_2_input.value, ["orb_grade"]: talent_orb_grade_2_input.value},
			];
			let talent_orb_mult = get_talent_orb_mult(orbs, base_atk_1, base_atk_2, base_atk_3);
			// what is inputted in the Cat Combo section
			let combo_atk_mult = 1 + convert_cat_combo_to_mult(combo_atk_input.value, "atk");
			let combo_def_mult = 1 + convert_cat_combo_to_mult(combo_def_input.value, "def");
			let combo_strong_mult = convert_cat_combo_to_mult(combo_strong_input.value, "strong");
			let combo_massive_mult = convert_cat_combo_to_mult(combo_massive_input.value, "massive");
			let combo_resistant_mult = convert_cat_combo_to_mult(combo_resistant_input.value, "resistant");
			let combo_strengthen_mult = convert_cat_combo_to_mult(combo_strengthen_input.value, "strengthen");
			/* calculate with just level and EoC treasure */
            let multiplier = 1.0 + eoc_treasure_multiplier;

			let calc_hp = Math.floor(calculate_stat(base_hp, level, multiplier));
			let calc_atk_1 = Math.floor(calculate_stat(base_atk_1, level, multiplier));
			let calc_atk_2 = Math.floor(calculate_stat(base_atk_2, level, multiplier));
			let calc_atk_3 = Math.floor(calculate_stat(base_atk_3, level, multiplier));
			explain_atk.push(["Base Stat", build_result_atk(calc_atk_1, calc_atk_2, calc_atk_3)]);
			explain_def.push(["Base Stat", calc_hp.toLocaleString()]);
			/* calculate with abilities */
			// which index to use
			let ability_multiplier_index = use_fruit_treasure ? 1 : 0;
			// get attack multiplier from abilities
			let ability_atk_mult = ATK_MULT_MAP[selected_atk_mult][ability_multiplier_index];
			// calculate strong/massive damage multiplier with cat combo and talent orb, if any
			if (selected_atk_mult == "strong") {
				explain_atk.push(["Strong Against", "x" + String(ability_atk_mult)]);
				if (combo_strong_mult != 0) {
					ability_atk_mult = ability_atk_mult * (1+combo_strong_mult);
					explain_atk.push(["Strong Effect Up Combo", "x" + String(1+combo_strong_mult)]);
				} 
				if (talent_orb_mult.strong_up[0] != 0) {
					ability_atk_mult = ability_atk_mult * (1+talent_orb_mult.strong_up[0]);
					explain_atk.push(["Strong Talent Orb", "x" + String(1+talent_orb_mult.strong_up[0])]);
				}
			}
			if (selected_atk_mult == "massive") {
				explain_atk.push(["Massive Damage", "x" + String(ability_atk_mult)]);
				if (combo_massive_mult != 0) {
					ability_atk_mult = ability_atk_mult * (1+combo_massive_mult);
					explain_atk.push(["Massive Damage Effect Up Combo", "x" + String(1+combo_massive_mult)]);
				}
				if (talent_orb_mult.massive_up != 0) {
					ability_atk_mult = ability_atk_mult * (1+talent_orb_mult.massive_up);
					explain_atk.push(["Massive Damage Talent Orb", "x" + String(1+talent_orb_mult.massive_up)]);
				}
			}
			if (selected_atk_mult == "insane_damage") 
				explain_atk.push(["Insane Damage", "x" + String(ability_atk_mult)]);
			// primary anti-trait, secondary anti-trait and atk up combo, if any
			if (combo_atk_mult != 1)
				explain_atk.push(["Attack Up Combo", "x" + String(combo_atk_mult)]);
			let secondary_atk_mult = SECONDARY_ATK_MULT_MAP[selected_2nd_mult];
			if (selected_2nd_mult == "behemoth") explain_atk.push(["Behemoth Slayer", "x" + String(secondary_atk_mult)]);
			if (selected_2nd_mult == "colossus") explain_atk.push(["Colossus Slayer", "x" + String(secondary_atk_mult)]);
			if (selected_2nd_mult == "sage") explain_atk.push(["Sage Slayer", "x" + String(secondary_atk_mult)]);
			
			ability_atk_mult = ability_atk_mult * secondary_atk_mult * combo_atk_mult;
			// get health multiplier from abilities
			let ability_def_mult = DEF_MULT_MAP[selected_def_mult][ability_multiplier_index];
			// calculate strong/resistant multiplier with cat combo and talent orb, if any
			if (selected_def_mult == "strong") {
				explain_def.push(["Strong Against", "x" + String(ability_def_mult)]);
				if (combo_strong_mult != 0) {
					ability_def_mult = ability_def_mult / (1-combo_strong_mult);
					explain_def.push(["Strong Effect Up Combo",  "x" + String(1/(1-combo_strong_mult))]);
				}
				if (talent_orb_mult.strong_up[1] != 0) {
					ability_def_mult = ability_def_mult / (1-talent_orb_mult.strong_up[1]);
					explain_def.push(["Strong Talent Orb",  "x" + String(1/(1-talent_orb_mult.strong_up[1]))]);
				}
			}
			if (selected_def_mult == "resistant") {
				explain_def.push(["Resistant",  "x" + String(ability_def_mult)]);
				if (combo_resistant_mult != 0) {
					ability_def_mult = ability_def_mult / (1-combo_resistant_mult);
					explain_def.push(["Resistant Effect Up Combo", "x" + String(1/(1-combo_resistant_mult))]);
				}
				if (talent_orb_mult.resistant_up != 0) {
					ability_def_mult = ability_def_mult / (1-talent_orb_mult.resistant_up);
					explain_def.push(["Resistant Talent Orb", "x" + String(1/(1-talent_orb_mult.resistant_up))]);
				}
			}
			if (selected_def_mult == "insanely_tough")
				explain_def.push(["Insanely Tough",  "x" + String(ability_def_mult)]);
			// defense up talent orb, if any
			if (talent_orb_mult.defense_up != 0) {
				ability_def_mult = ability_def_mult / (1-talent_orb_mult.defense_up);
				explain_def.push(["Defense Up Talent Orb", "x" + String(1/(1-talent_orb_mult.defense_up))]);
			}
			// primary anti-trait, secondary anti-trait and hp up combo, if any
			let secondary_def_mult = SECONDARY_DEF_MULT_MAP[selected_2nd_mult];
			if (selected_2nd_mult == "behemoth") explain_def.push(["Behemoth Slayer", "x" + String(secondary_def_mult)]);
			if (selected_2nd_mult == "colossus") explain_def.push(["Colossus Slayer", "x" + String(secondary_def_mult)]);
			if (selected_2nd_mult == "sage") explain_def.push(["Sage Slayer", "x" + String(secondary_def_mult)]);

            // defense up combo, if any
            if (combo_def_mult != 1)
                explain_def.push(["Defense Up Combo", "x" + String(combo_def_mult)]);
			ability_def_mult = ability_def_mult * secondary_def_mult * combo_def_mult;
			// get additional effect, if any
			let additional_fx_mult = get_additional_fx_mult(selected_additional_fx);
			if (selected_additional_fx == "crit")
				explain_atk.push(["Critical", "x" + String(additional_fx_mult)]);
			if (selected_additional_fx == "savage")
				explain_atk.push(["Savage Blow", "x" + String(additional_fx_mult)]);

			ability_atk_mult = ability_atk_mult * additional_fx_mult;
			// get strengthen multiplier, if any
			let strengthen_mult = 1 + parseInt(strengthen_input.value) / 100;
			// calculate strengthen multiplier with cat combo, if any
			if (strengthen_mult > 1) {
				strengthen_mult = strengthen_mult + combo_strengthen_mult;
				explain_atk.push(["Strengthen", "x" + String(strengthen_mult)]);
			}
			ability_atk_mult = ability_atk_mult * strengthen_mult;
			/* calculate with talents */
			// get talent values
			let talent_atk = 1 + parseInt(talent_atk_input.value) / 100;
			let talent_def = 1 + parseInt(talent_def_input.value) / 100;
			if (talent_atk != 1) {
				ability_atk_mult = ability_atk_mult * talent_atk;
				explain_atk.push(["Attack Up Talent", "x" + String(talent_atk)]);
			}
			if (talent_def != 1) {
				ability_def_mult = ability_def_mult * talent_def;
				explain_def.push(["Defense Up Talent", "x" + String(talent_atk)]);
			}
			let cannon_foundation_level = parseInt(cannon_foundation_input.value);
			if (cannon_foundation_level > 0) {
				let cannon_foundation_mult = 1 - cannon_foundation_level * 0.0075;
				ability_def_mult = ability_def_mult / cannon_foundation_mult;
				explain_def.push(["Cannon Foundation", "x" + String(1/cannon_foundation_mult)]);
			}
			/* calculate with unstackable talent orb, if any */
			if (talent_orb_mult.berserker != 1) {
				ability_atk_mult = ability_atk_mult * talent_orb_mult.berserker;
				explain_atk.push(["Berserker Talent Orb", "x" + String(talent_orb_mult.berserker)]);
			}
			if (talent_orb_mult.boost_legend_stage != 1) {
				ability_atk_mult = ability_atk_mult * talent_orb_mult.boost_legend_stage;
				explain_atk.push(["Boost SoL/UL", "x" + String(talent_orb_mult.boost_legend_stage)]);
				ability_def_mult = ability_def_mult * talent_orb_mult.boost_legend_stage;
				explain_def.push(["Boost SoL/UL", "x" + String(talent_orb_mult.boost_legend_stage)]);
			}
			/* attack up talent orb, if any */
			if (talent_orb_mult.attack_up[0] != 0)
				explain_atk.push([
					"Attack Up Talent Orb", 
					"+" + String(talent_orb_mult.attack_up[0] + talent_orb_mult.attack_up[1] + talent_orb_mult.attack_up[2])
				]);
			/* calculate the effective stats */
			let calc_effective_hp = Math.floor(calc_hp * ability_def_mult);
			// for effective atk, add the attack up talent orbs as a flat value, if any
			let calc_effective_atk_1 = Math.floor(calc_atk_1 * ability_atk_mult) + talent_orb_mult.attack_up[0];
			let calc_effective_atk_2 = Math.floor(calc_atk_2 * ability_atk_mult) + talent_orb_mult.attack_up[1];
			let calc_effective_atk_3 = Math.floor(calc_atk_3 * ability_atk_mult) + talent_orb_mult.attack_up[2];
			
			explain_def.push(["", calc_effective_hp.toLocaleString()]);
			explain_atk.push(["", build_result_atk(calc_effective_atk_1, calc_effective_atk_2, calc_effective_atk_3)]);

			result_html.innerHTML =
			"<table style='width:100%'>" +
			"<tr>" + 
				"<th style='width:20%' class='bg-light4'>ATK</th>" + 
				"<td class='bg-light2'>" + build_result_atk(calc_atk_1, calc_atk_2, calc_atk_3) + "</td>" + 
				"<th style='width:20%' class='bg-light4'>Effective ATK</th>" + 
				"<td class='bg-light2'>" + build_result_atk(calc_effective_atk_1, calc_effective_atk_2, calc_effective_atk_3) + "</td>" + 
			"</tr>" +
			"<tr>" + 
				"<th style='width:20%' class='bg-light4'>HP</th>" + 
				"<td class='bg-light2'>" + calc_hp.toLocaleString() + "</td>" + 
				"<th style='width:20%' class='bg-light4'>Effective HP</th>" + 
				"<td class='bg-light2'>" + calc_effective_hp.toLocaleString() + "</td>" + 
			"</tr>" +
			"<tr>" + 
				"<th style='width:20%' class='bg-light4'>DPS</th>" + 
				"<td class='bg-light2'>" + build_result_dps(calc_atk_1 + calc_atk_2 + calc_atk_3) + "</td>" + 
				"<th style='width:20%' class='bg-light4'>Effective DPS</th>" + 
				"<td class='bg-light2'>" + build_result_dps(calc_effective_atk_1 + calc_effective_atk_2 + calc_effective_atk_3) + "</td>" + 
			"</tr>" +
			"<tr>" +
				"<th colspan=4 style='text-align:center' >Details</th>" +
			"</tr>" +
			"<tr>" +
				"<td colspan=2>" +
					"<table>" +
					"<tr>" +
						"<th>Source ATK</th>" +
						"<th>Value/Multiplier</th>" +
					"</tr>" +
					build_calculation_detail(explain_atk) +
					"</table>" +
				"</td>" +
				"<td colspan=2>" +
					"<table>" +
					"<tr>" +
						"<th>Source HP</th>" +
						"<th>Value/Multiplier</th>" +
					"</tr>" +
					build_calculation_detail(explain_def) +
					"</table>" +
				"</td>" +
			"</tr>" +
			"</table";
        });
        // copy raw stats to csv button
        copy_to_clipboard_button.addEventListener("click", () => {
			navigator.clipboard.writeText(template.dataset.raw_stats)
				.then(function() {
					console.log("Copied to clipboard.");
				})
		        .catch(function(err) {
			        console.log("Copy to clipboard failed: " + err);
		        });
        });

		// utility function
		function calculate_stat(base_stat, level, multiplier) {
			let cumulator = 0;
			for (let i = 1; i < level; i++) {
				cumulator += base_stat * Number(raw_multiplier[Math.floor(i / 10)]) / 100;
			}
			return (base_stat + cumulator) * multiplier;
		}
		function build_result_atk(atk_1, atk_2, atk_3) {
			if (atk_2 == 0) {
				return atk_1.toLocaleString();
			} else
			if (atk_3 == 0) {
				return atk_1.toLocaleString() + " + " + atk_2.toLocaleString() + " = " + (atk_1 + atk_2).toLocaleString();
			}
			return atk_1.toLocaleString() + " + " + atk_2.toLocaleString() + " + " + atk_3.toLocaleString() + " = " + (atk_1 + atk_2 + atk_3).toLocaleString();
		}
		function build_result_dps(atk) {
			let dps = atk / (tba / 30);
			return dps.toLocaleString();
		}
		function build_calculation_detail(explain) {
			let html = "";
			explain.forEach((v) => {
				let row = "<tr><td class='bg-light4'>" + mw.html.escape(v[0]) + "</td><td class='bg-light2'>" + mw.html.escape(String(v[1])) + "</td></tr>";
				html = html + row;
			});
			return html;
		}
	});
});