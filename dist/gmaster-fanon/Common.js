/* Any JavaScript here will be loaded for all users on every page load. */
if ( ['sysop', 'bureaucrat'].some(group => mw.config.get('wgUserGroups').includes(group)) ) {
    importArticles({
        type: 'script',
        articles: [
            'u:dev:MediaWiki:MassCategorization.js'
        ]
    });
}

$(function() {
  var container = document.getElementById('multiverse-generator');
  if (!container) return;

  // Syllable pools for unique, non-copied names
  var starts = ['Sho', 'Zor', 'Vael', 'Kro', 'Aet', 'Nyx', 'Lumi', 'Drak', 'Syl', 'Kry'];
  var mids = ['my', 'ra', 'thos', 'ven', 'kor', 'zel', 'phi', 'gon', 'lar', 'dyn'];
  var ends = ['n', 'x', 'is', 'os', 'a', 'on', 'rix', 'ia', 'or', 'us'];

  // Trait pools to mix and match
  var categories = ['Mythical Crossover Entity', 'Rogue Dimensional Beast', 'Ancient Guardian', 'Paradox Construct'];
  var origins = ['Palworld (Palpagos Archipelago)', 'Galar Region', 'Hyrule Sky Islands', 'The Distortion World', 'Aether Paradise'];
  var types = ['Dark / Pure', 'Dragon / Fairy', 'Psychic / Ghost', 'Electric / Steel', 'Astral / Void'];
  var abilities = [
    'Zonai Resonance: Allows gliding across sky islands at high speed.',
    'Rift Step: Teleports short distances when evading attacks.',
    'Alpha Aura: Boosts the stats of nearby allied creatures.',
    'Chrono Shell: Slows down incoming projectiles.'
  ];
  var loreStarts = ['Born from colliding timelines,', 'Forged in the depths of a shattered dimension,', 'Awakened by ancient shrine energy,'];
  var loreEnds = ['it wanders the skies protecting lost travelers.', 'murals warn never to disturb its slumber.', 'it feeds on stray dimensional energy.'];

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function generate() {
    var name = pick(starts) + pick(mids) + pick(ends);
    var lore = pick(loreStarts) + ' ' + pick(loreEnds);

    container.innerHTML =
      '<table class="wikitable" style="width:100%; max-width:600px;">' +
        '<tr><th colspan="2" style="background:#00bfff; color:#000; font-size:1.2em;">🌌 Multiverse Generator 🌌</th></tr>' +
        '<tr><td><b>Creation Category</b></td><td>' + pick(categories) + '</td></tr>' +
        '<tr><td><b>Generated Name</b></td><td><b>' + name + '</b></td></tr>' +
        '<tr><td><b>Universe Origin</b></td><td>' + pick(origins) + '</td></tr>' +
        '<tr><td><b>Type</b></td><td>' + pick(types) + '</td></tr>' +
        '<tr><td><b>Partner Skill / Ability</b></td><td>' + pick(abilities) + '</td></tr>' +
        '<tr><td><b>Entry</b></td><td><i>"' + lore + '"</i></td></tr>' +
      '</table>' +
      '<button id="reroll-btn" style="margin-top:10px; padding:8px 16px; font-weight:bold; cursor:pointer;">🎲 Generate Another</button>';

    document.getElementById('reroll-btn').onclick = generate;
  }

  generate();
});
window.lockOldComments = {
    limit: 365,
    addNoteAbove: true
};