/*
 * =============================================================================
 *  TibiaWiki Outfitter - STANDALONE (all scripts in one file)
 * =============================================================================
 *  Generated 2026-12-10 by build/build-standalone.js - do not edit by hand:
 *  change the files in js/ and run   node build/build-standalone.js
 *
 *  Contains, in this order (each part uses the ones before it):
 *    1. js/outfitter-settings.js (1 change)
 *    2. js/outfitter-assets.js (0 changes)
 *    3. js/outfitter-new-assets.js (0 changes)
 *    4. js/outfitter-asset-rules.js (1 change)
 *    4b. js/outfitter-png.js ([standalone] added 2026-12-13: fixes pink specks in
 *        Brave and other browsers with canvas fingerprinting protection)
 *    5. js/outfitter.js (4 changes; + 3 for the PNG decoder, 2026-12-13)
 *  Lines changed for the single file are marked [standalone].
 *
 *  On TibiaWiki: the whole content of MediaWiki:Outfiter.js. Needs jQuery (every
 *  wiki page has it), the stylesheet (MediaWiki:Outfiter.css, from css/outfitter.css)
 *  and <div id="outfiter_container"></div> on the page. Sprite sheets come from the
 *  wiki pages Outfiter:<Folder>/<Name> (see sprite_source in the SETTINGS part).
 *
 *  Elsewhere (e.g. index.standalone.html): load jQuery first, then this file.
 * =============================================================================
 */
(function () {
    // [standalone] Load once: a second copy on the same page would draw a second Outfitter.
    if (window.OutfiterStandalone) {
        if (window.console && console.warn) { console.warn('[Outfitter] The Outfitter script was loaded twice; the second copy was ignored.'); }
        return;
    }
    window.OutfiterStandalone = { built: '2026-12-10' };
    // [standalone] The Outfitter is written for jQuery, which MediaWiki provides on every page.
    // Inside this file $ always means jQuery, even if another script reuses the global $.
    var $ = window.jQuery;
    if (typeof $ !== 'function') {
        if (window.console && console.error) { console.error('[Outfitter] jQuery is missing - load jQuery before the Outfitter script.'); }
        var box = document.getElementById('outfiter_container');
        if (box) { box.innerHTML = '<p class="outfiter_fatal">The Outfitter could not start because jQuery did not load.</p>'; }
        return;
    }

/* ============================================================================ */
/*  1/5  SETTINGS          (was js/outfitter-settings.js  - MediaWiki:Outfiter-Settings.js) */
/* ============================================================================ */
/*
 * =============================================================================
 *  TibiaWiki Outfitter - SETTINGS                       (safe to edit)
 * =============================================================================
 *  Small adjustable values. If a value is removed or mistyped, the Outfitter
 *  falls back to the default shown in the comment.
 *
 *  Not here on purpose: the default outfit/colours. Shared links leave out
 *  values that equal the defaults, so changing them would change what every
 *  existing link shows.
 * =============================================================================
 */
window.OutfiterSettings = {
    // Folder that holds the Creature / Female / Male / Mount / Other sprite folders.
    asset_folder: 'base64/',                       // default 'base64/'

    // [standalone] Where sprite sheets are downloaded from:
    //   'auto'  - on tibia.fandom.com (and dantest.fandom.com) the wiki pages
    //             Outfiter:<Folder>/<Name>, e.g. Outfiter:Male/Citizen, read as raw page
    //             text (the way the Outfitter on TibiaWiki has always loaded them);
    //             on any other site the files <asset_folder><Folder>/<Name>.txt.
    //   'wiki'  - always the wiki pages (the page must be on the wiki itself).
    //   'files' - always the files in asset_folder.
    sprite_source: 'auto',                         // default 'auto'

    // Shown in the preview while a sprite downloads / when it cannot be loaded.
    // Leave empty to use the images embedded in outfitter.js (images/outfitter-loading.gif
    // and images/outfitter-error.png), or give a path / URL to use another image.
    loading_image: '',                             // default '' (embedded image)
    error_image: '',                               // default '' (embedded image)

    // Preview zoom steps (1 = smallest). The preview opens at default_zoom.
    default_zoom: 2,                               // default 2
    min_zoom: 1,                                   // default 1
    max_zoom: 4,                                   // default 4
    // Wide screens: the preview opens bigger, up to this zoom, when the sprite fits.
    // Set it to the same number as default_zoom to always open at default_zoom.
    auto_zoom_max: 3,                              // default 3

    // How often a failed sprite download is retried before showing the error image.
    download_retries: 1,                           // default 1
    retry_wait_ms: 500,                            // default 500 (milliseconds)

    // Text stored inside downloaded GIF / PNG files.
    file_comment: 'Created using the TibiaWiki Outfitter, developed collaboratively by the TibiaWiki Team.'
};

/* ============================================================================ */
/*  2/5  ASSET LIST        (was js/outfitter-assets.js  - MediaWiki:Outfiter-Assets.js) */
/* ============================================================================ */
/*
 * =============================================================================
 *  TibiaWiki Outfitter - ASSET LIST
 * =============================================================================
 *  >>> ADDING A NEW CREATURE, MOUNT OR OUTFIT? Do NOT edit this file. <<<
 *  Add it to js/outfitter-new-assets.js instead (the Asset Helper page,
 *  tools/asset-helper.html, writes the block for you). The Outfitter adds those
 *  items to the end of the lists below when the page loads, and a mistake there
 *  only hides the new item instead of breaking the whole page.
 *
 *  This file holds all published creatures, mounts and outfits: their names
 *  (= IDs) and the rules for reading their sprite sheets. There is no program
 *  logic in it. Edit it only to fix an existing item, or to move finished items
 *  over from js/outfitter-new-assets.js (see docs/MAINTAINING.md, "Advanced").
 *  After every change run the checker:  npm run validate
 *
 *  HOW IDs WORK
 *    Each list is an array; an item's position in the array is its ID. IDs are
 *    used in shared links (?o=3, ?m=12, ?cr=37) and by the TibiaWiki
 *    {{Outfitter}} template, therefore:
 *      - New entries always go at the END of a list (js/outfitter-new-assets.js
 *        does this for you).
 *      - NEVER delete, reorder or rename existing entries - old links would
 *        then show a different sprite.
 *    The //0, //5, //10 ... comments mark every 5th ID to help you count.
 *
 *  NAMES AND FILES
 *    A name must match its sprite file exactly, including capital letters
 *    (GitHub Pages is case-sensitive). Underscores are shown as spaces.
 *      Mount 'War_Bear'          -> base64/Mount/War_Bear.txt
 *      Creature 'Dragon'         -> base64/Creature/Dragon.txt
 *      Outfit 'Knight'           -> base64/Male/Knight.txt + base64/Female/Knight.txt
 *      Outfit with ID 100-199    -> base64/Other/<Name>.txt (+ <Name>_Female.txt
 *                                   if it has a female version)
 *
 *  SYNTAX TIPS
 *    Copy the quotes and commas of the neighbouring lines exactly.
 *    An apostrophe inside a name needs a backslash: 'Gaz\'haragoth'.
 *    In the rule lists, names containing ( ) - or ' must be quoted:
 *      'Rotrender_(A)': 8,      Slime: 8,
 * =============================================================================
 */
window.OutfiterAssets = {
    // ---------------------------------------------------------------------------
    // DATA: Mounts (index = mount id). Keep in sync with Template:MountLink.
    // New mounts: add them in js/outfitter-new-assets.js. Index comments (//0, //5, ...) mark every 5 ids.
    // Also update outfiter_sprites_mount_standing / _walking / _colourisable / special delays if needed.
    // ---------------------------------------------------------------------------
    outfiter_mount_names: [
        //0
        'None', 'Widow_Queen', 'Racing_Bird', 'War_Bear', 'Black_Sheep_(Mount)',
        //5
        'Midnight_Panther_(Mount)', 'Draptor_(Mount)', 'Titanica', 'Tin_Lizzard', 'Blazebringer',
        //10
        'Rapid_Boar', 'Stampor_(Mount)', 'Undead_Cavebear_(Mount)', 'Crystal_Wolf_(Mount)', 'Dromedary_(Mount)',
        //15
        'Kingly_Deer', 'Donkey_(Mount)', 'Scorpion_King', 'Tamed_Panda', 'Tiger_Slug',
        //20
        'Uniwheel', 'Rented_Horse_(A)', 'Rented_Horse_(B)', 'Rented_Horse_(C)', 'Armoured_War_Horse',
        //25
        'War_Horse', 'Lady_Bug', 'Manta_Ray_(Mount)', 'Shadow_Draptor', 'Gnarlhound_(Mount)',
        //30
        'Dragonling_(Mount)', 'Magma_Crawler_(Mount)', 'Ironblight_(Mount)', 'Crimson_Ray', 'Steelbeak',
        //35
        'Water_Buffalo_(Mount)', 'Tombstinger', 'Platesaurian', 'Ursagrodon', 'The_Hellgrip',
        //40
        'Noble_Lion_(Mount)', 'Desert_King', 'Shock_Head_(Mount)', 'Walker_(Mount)', 'Azudocus',
        //45
        'Carpacosaurus', 'Death_Crawler', 'Flamesteed', 'Jade_Lion', 'Jade_Pincer',
        //50
        'Nethersteed', 'Tempest', 'Winter_King', 'Blackpelt', 'Shadow_Hart',
        //55
        'Black_Stag', 'Emperor_Deer', 'Flying_Divan', 'Magic_Carpet', 'Floating_Kashmir',
        //60
        'Doombringer', 'Tundra_Rambler', 'Highland_Yak', 'Glacier_Vagabond', 'Golden_Dragonfly',
        //65
        'Steel_Bee', 'Copper_Fly', 'Hailstorm_Fury', 'Poisonbane', 'Siegebreaker',
        //70
        'Woodland_Prince', 'Glooth_Glider', 'Ringtail_Waccoon', 'Night_Waccoon', 'Emerald_Waccoon',
        //75
        'Flitterkatzen', 'Venompaw', 'Batcat', 'Sea_Devil', 'Coralripper',
        //80
        'Plumfish', 'Gorongra', 'Noctungra', 'Silverneck', 'Rented_Horse_(Recruiter)',
        //85
        'Slagsnare', 'Nightstinger', 'Razorcreep', 'Rift_Runner', 'Nightdweller',
        //90
        'Frostflare', 'Cinderhoof', 'Bloodcurl', 'Leafscuttler', 'Mouldpincer',
        //95
        'Sparkion_(Mount)', 'Swamp_Snapper', 'Mould_Shell', 'Reed_Lurker', 'Neon_Sparkid',
        //100[]
        'Vortexion', 'Ivory_Fang', 'Shadow_Claw', 'Snow_Pelt', 'Stone_Rhino_(Mount)',
        //105
        'Arctic_Unicorn', 'Blazing_Unicorn', 'Prismatic_Unicorn', 'Cranium_Spider', 'Cave_Tarantula',
        //110
        'Gloom_Widow', 'Mole_(Mount)', 'Marsh_Toad', 'Sanguine_Frog', 'Toxic_Toad',
        //115
        'Fleeting_Knowledge', 'Ebony_Tiger', 'Feral_Tiger', 'Jungle_Tiger', 'Tawny_Owl',
        //120
        'Snowy_Owl', 'Boreal_Owl', 'Lacewing_Moth', 'Hibernal_Moth', 'Cold_Percht_Sleigh',
        //125
        'Bright_Percht_Sleigh', 'Dark_Percht_Sleigh', 'Festive_Snowman', 'Muffled_Snowman', 'Caped_Snowman',
        //130
        'Rabbit_Rickshaw', 'Bunny_Dray', 'Cony_Cart', 'Nightmarish_Crocovile', 'River_Crocovile',
        //135
        'Swamp_Crocovile', 'Cerberus_Champion', 'Jousting_Eagle', 'Gryphon_(Mount)', 'Battle_Badger',
        //140
        'Ether_Badger', 'Zaoan_Badger', 'Blue_Rolling_Barrel', 'Green_Rolling_Barrel', 'Red_Rolling_Barrel',
        //145
        'Antelope', 'Haze', 'Snow_Strider', 'Dusk_Pryer', 'Dawn_Strayer',
        //150
        'Cold_Percht_Sleigh_Variant', 'Bright_Percht_Sleigh_Variant', 'Dark_Percht_Sleigh_Variant', 'Finished_Cold_Percht_Sleigh', 'Finished_Bright_Percht_Sleigh',
        //155
        'Finished_Dark_Percht_Sleigh', 'Benevolent_Coral_Rhea', 'Benevolent_Eventide_Nandu', 'Benevolent_Savanna_Ostrich', 'Coral_Rhea',
        //160
        'Eventide_Nandu', 'Savanna_Ostrich', 'Phantasmal_Jade', 'White_Lion', 'Cunning_Hyaena',
        //165
        'Scruffy_Hyaena', 'Voracious_Hyaena', 'Krakoloss', 'Festive_Mammoth', 'Holiday_Mammoth',
        //170
        'Merry_Mammoth', 'Void_Watcher', 'Rune_Watcher', 'Rift_Watcher', 'Dandelion',
        //175
        'Hyacinth', 'Peony', 'Singeing_Steed', 'Shellodon', 'Phant',
        //180
        'Rustwurm', 'Bogwurm', 'Gloomwurm', 'Emerald_Raven', 'Mystic_Raven',
        //185
        'Radiant_Raven', 'Gloothomotive', 'Dreadhare', 'Ember_Saurian', 'Emerald_Sphinx',
        //190
        'Floating_Augur', 'Floating_Sage', 'Floating_Scholar', 'Gold_Sphinx', 'Jackalope',
        //195
        'Jungle_Saurian', 'Lagoon_Saurian', 'Shadow_Sphinx', 'Wolpertinger', 'Topaz_Shrine',
        //200
        'Jade_Shrine', 'Obsidian_Shrine', 'Poppy_Ibex', 'Mint_Ibex', 'Cinnamon_Ibex',
        //205
        'Giant_Beaver', 'Ripptor', 'Parade_Horse', 'Jousting_Horse', 'Tourney_Horse',
        //210
        'Mutated_Abomination', 'Brass_Speckled_Koi', 'Ink_Spotted_Koi', 'Tangerine_Flecked_Koi', 'Frostbringer',
        //215
        'Winterstride', 'Icebreacher', 'Boisterous_Bull', 'Obstinate_Ox', 'Surly_Steer',
        //220
        'Foxmouse_(Mount)', 'Spirit_of_Purity', 'Darkfire_Devourer', 'Corpsefire_Skull', 'Magma_Skull',
        //225
        'Doom_Skull', 'Mystic_Jaguar_(Mount)', 'Gorgon_Hydra', 'Dawnbringer_Pegasus', 'Wrathfire_Pegasus',
        //230
        'Skybreaker_Pegasus', 'Glacier_Wyrm', 'Bog_Tyrant', 'Crimson_Fang', 'Pegasus',
        //235
        'Bumblebee', 'Primal_Demonosaur', 'Pallbearer', 'Hell_Demonosaur', 'Alpha_Demonosaur',
        //240
        'Night_Locust', 'Leaf_Locust', 'Pearl_Locust', 'Satin_Moth', 'Corpse_Phoenix',
        //245
        'Death_Phoenix', 'Soul_Phoenix', 'Gloom_Maw_(Mount)', 'Battle_Werewolf', 'Battlefrazzle',
        //250
        'Tidal_Seawater_Predator', 'Ashen_Coast_Predator', 'Crimson_Bay_Predator', 'Flame_Bear', 'Guardian_Lion',
        //255
        'Reliable_Ram', 'Vampiric_Hound', 'Night_Hound', 'Infernal_Hound', 'Djinntaur',
        //260
        'Radiant_Nimbus_(Mount)', 'Jaracal_(Mount)', 'Landsailer'
        //265

        //270

        //275

        //280

        //285

        //290

        //295

        //300

    ],

    // ---------------------------------------------------------------------------
    // DATA: Creatures (index = creature id). Currently separate from outfits/mounts;
    // selecting a creature clears outfit+mount and vice versa.
    // New creatures: add them in js/outfitter-new-assets.js. Irregular sprite counts
    // of existing creatures are in outfiter_sprites_creature_standing / _walking
    // and outfiter_creature_props.
    // Sprite sheets are loaded from base64/Creature/<Name>.txt (same pattern as mounts).
    // ---------------------------------------------------------------------------
    outfiter_creature_names: [
        //0
        'None', 'Orc_Warlord', 'War_Wolf', 'Orc_Rider', 'Orc',
        //5
        'Orc_Shaman', 'Orc_Warrior', 'Orc_Berserker', 'Necromancer', 'Butterfly_(Yellow)',
        //10
        'Massive_Water_Elemental', 'Black_Sheep', 'Sheep', 'Troll', 'Bear',
        //15
        'Bonelord', 'Ghoul', 'Slime', 'Quara_Predator', 'Rat',
        //20
        'Cyclops', 'Minotaur_Mage', 'Minotaur_Archer', 'Minotaur', 'Rotworm',
        //25
        'Wolf', 'Snake', 'Minotaur_Guard', 'Spider', 'Deer',
        //30
        'Dog', 'Skeleton', 'Dragon', 'Demon', 'Poison_Spider',
        //35
        'Demon_Skeleton', 'Giant_Spider', 'Dragon_Lord', 'Fire_Devil', 'Lion',
        //40
        'Polar_Bear', 'Scorpion', 'Wasp', 'Bug', 'Quara_Constrictor',
        //45
        'Quara_Hydromancer', 'Ghost', 'Fire_Elemental', 'Orc_Spearman', 'Green_Djinn',
        //50
        'Winter_Wolf', 'Frost_Troll', 'Witch', 'Behemoth', 'Cave_Rat',
        //55
        'Monk', 'Priestess', 'Orc_Leader', 'Pig', 'Goblin',
        //60
        'Elf', 'Elf_Arcanist', 'Elf_Scout', 'Mummy', 'Dwarf_Geomancer',
        //65
        'Stone_Golem', 'Vampire', 'Dwarf', 'Dwarf_Guard', 'Dwarf_Soldier',
        //70
        'Quara_Mantassin', 'Hero', 'Rabbit', 'Swamp_Troll', 'Quara_Pincher',
        //75
        'Banshee', 'Ancient_Scarab', 'Blue_Djinn', 'Cobra', 'Larva',
        //80
        'Scarab', 'Undead_Pharaoh_(A)', 'Undead_Pharaoh_(B)', 'Pirate_Marauder', 'Hyaena',
        //85
        'Gargoyle', 'Pirate_Cutthroat', 'Pirate_Buccaneer', 'Pirate_Corsair', 'Lich',
        //90
        'Crypt_Shambler', 'Bonebeast', 'Deathslicer', 'Efreet', 'Marid',
        //95
        'Badger', 'Skunk', 'Elder_Bonelord', 'Gazer', 'Yeti',
        //100
        'Chicken', 'Crab', 'Lizard_Templar', 'Lizard_Sentinel', 'Lizard_Snakecharmer',
        //105
        'Kongra', 'Merlkin', 'Sibang', 'Crocodile', 'Carniphila_(A)',
        //110
        'Hydra', 'Bat', 'Panda', 'Centipede', 'Tiger',
        //115
        'Carrion_Worm', 'Enlightened_of_the_Cult', 'Pirate_Skeleton', 'Pirate_Ghost', 'Tortoise',
        //120
        'Thornback_Tortoise', 'Mammoth', 'Blood_Crab', 'Elephant', 'Flamingo',
        //125
        'Butterfly_(Purple)', 'Dworc_Voodoomaster', 'Dworc_Fleshhunter', 'Dworc_Venomsniper', 'Parrot',
        //130
        'Terror_Bird', 'Tarantula', 'Serpent_Spawn', 'Spit_Nettle', 'Toad',
        //135
        'Seagull', 'Green_Frog', 'Dark_Monk', 'Butterfly_(Blue)', 'Butterfly_(Red)',
        //140
        'Ferumbras', 'Hand_of_Cursed_Fate', 'Undead_Dragon', 'Lost_Soul', 'Betrayed_Wraith',
        //145
        'Dark_Torturer', 'Spectre', 'Destroyer', 'Diabolic_Imp', 'Defiler',
        //150
        'Wyvern', 'Hellhound', 'Phantasm', 'Massive_Fire_Elemental', 'Hellfire_Fighter',
        //155
        'Juggernaut', 'Nightmare', 'Blightwalker', 'Plaguesmith', 'Frost_Dragon',
        //160
        'Chakoya_Tribewarden', 'Penguin', 'Braindeath', 'Frost_Giant', 'Husky',
        //165
        'Chakoya_Toolshaper', 'Chakoya_Windcaller', 'Ice_Golem', 'Silver_Rabbit', 'Crystal_Spider',
        //170
        'Frost_Giantess', 'Customer_Support', 'Dragon_Hatchling', 'Dragon_Lord_Hatchling', 'Squirrel',
        //175
        'Sea_Serpent', 'Cat', 'Cyclops_Smith', 'Cyclops_Drone', 'Troll_Champion',
        //180
        'Island_Troll', 'Frost_Dragon_Hatchling', 'Cockroach', 'Massive_Earth_Elemental', 'Water_Elemental',
        //185
        'The_Count', 'Massive_Energy_Elemental', 'Wyrm', 'The_Mutated_Pumpkin', 'Energy_Elemental',
        //190
        'Wisp', 'Rotworm_Queen', 'Goblin_Assassin', 'Goblin_Scavenger', 'Skeleton_Warrior',
        //195
        'Bog_Raider', 'Grim_Reaper', 'Earth_Elemental', 'Community_Manager', 'Black_Turtle',
        //200
        'Worker_Golem', 'Mutated_Rat', 'Undead_Gladiator', 'Mutated_Bat', 'Werewolf',
        //205
        'Azerus', 'Haunted_Treeling', 'Zombie', 'Vampire_Bride', 'Gozzler',
        //210
        'Acid_Blob', 'Death_Blob', 'Mercury_Blob', 'Young_Sea_Serpent', 'Mutated_Tiger',
        //215
        'Green_Shade', 'Nightstalker', 'Nightmare_Scion', 'Hellspawn', 'Mutated_Human',
        //220
        'War_Golem', 'Medusa', 'Queen_Eloise', 'King_Tibianus', 'Clay_Guardian',
        //225
        'Draken_Warmaster', 'Lizard_High_Guard', 'Lizard_Legionnaire', 'Lizard_Dragon_Priest', 'Draken_Spellweaver',
        //230
        'Gnarlhound', 'Orc_Marauder', 'Lizard_Zaogun', 'Lizard_Chosen', 'Eternal_Guardian',
        //235
        'Terramite', 'Wailing_Widow', 'Lancer_Beetle', 'Insect_Swarm', 'Sandcrawler',
        //240
        'Ghastly_Dragon', 'Brimstone_Bug', 'Spawn_of_Devovorga', 'Devovorga_(Immune)', 'Souleater',
        //245
        'Snake_God_Essence', 'Draken_Abomination', 'Killer_Caiman', 'Irahsae', 'Teneshpar',
        //250
        'Chikhaton', 'Draken_Elite', 'Anmothra', 'Lizard_Abomination', 'Devovorga',
        //255
        'Boar', 'Stampor', 'Draptor', 'Crustacea_Gigantica', 'Undead_Cavebear',
        //260
        'Midnight_Panther', 'Crystal_Wolf', 'Wild_Horse', 'Mad_Mage', 'Iron_Servant',
        //265
        'Golden_Servant', 'Diamond_Servant', 'Sandstone_Scorpion', 'Donkey', 'White_Deer',
        //270
        'Insectoid_Scout', 'Dromedary', 'Slug', 'Yielothax', 'Shaburak_Lord',
        //275
        'Askarak_Lord', 'Bog_Frog', 'Deepling_Scout', 'Thornfire_Wolf', 'Raging_Mage',
        //280
        'Shaburak_Demon', 'Shaburak_Prince', 'Askarak_Prince', 'Askarak_Demon', 'Energized_Raging_Mage',
        //285
        'Feverish_Citizen', 'Shadow_Draptor', 'Horse', 'Horse_(A)', 'Horse_(B)',
        //290
        'Horse_(C)', 'Deepling_Warrior', 'Deepling_Guard', 'Deepling_Spellsinger', 'Jaul',
        //295
        'Obujos', 'Tanjis', 'Ladybug', 'Manta_Ray', 'Calamary',
        //300
        'Jellyfish', 'Shark', 'Northern_Pike', 'Fish', 'Crawler',
        //305
        'Spidris', 'Kollos', 'Floor_Blob', 'Swarmer', 'Spitter',
        //310
        'Waspoid', 'Poodle', 'Deepling_Worker', 'Wild_Dog', 'Stone_Devourer',
        //315
        'Armadile', 'Humongous_Fungus', 'Weeper', 'Orewalker', 'Lava_Golem',
        //320
        'Magma_Crawler', 'Enslaved_Dwarf', 'Abyssador', 'Lost_Berserker', 'Cliff_Strider',
        //325
        'Ironblight', 'Hideous_Fungus', 'Deathstrike', 'Gnomevil', 'Dragonling',
        //330
        'Crystal_Golem', 'Vulcongra', 'Wiggler', 'Crystalcrusher', 'Humorless_Fungus',
        //335
        'Water_Buffalo', 'Drillworm', 'Emerald_Damselfly', 'Salamander', 'Marsh_Stalker',
        //340
        'Pigeon', 'Swampling', 'Lost_Husher', 'Lost_Basher', 'Lost_Thrower',
        //345
        'Rafzan', 'Yellow_Paper_Man', 'Hamster', 'Rorc', 'Shadow_Pupil',
        //350
        'Blood_Hand', 'Blood_Priest', 'Vicious_Manbat', 'Vampire_Viscount', 'Nightfiend',
        //355
        'The_Pale_Count', 'Gravedigger', 'White_Shade', 'Elder_Wyrm', 'Tyrn',
        //360
        'The_Welter', 'White_Pale', 'Shlorg', 'Tarnished_Spirit', 'Leaf_Golem',
        //365
        'Murderous_Ghost', 'Forest_Fury', 'Roaring_Lion', 'Wilting_Leaf_Golem', 'Shock_Head',
        //370
        'Sight_of_Surrender', 'Guzzlemaw', 'Silencer', 'Choking_Fear', 'Terrorsleep',
        //375
        'Retching_Horror', 'Shimmying_Butterfly', 'Demon_Outcast', 'Gaz\'haragoth', 'Shiversleep',
        //380
        'Feversleep', 'Frazzlemaw', 'Mawhawk', 'Wounded_Cave_Draptor', 'Glooth_Golem',
        //385
        'Metal_Gargoyle', 'Blood_Beast', 'Rustheap_Golem', 'Glooth_Anemone', 'Walker',
        //390
        'Moohtant', 'Minotaur_Amazon', 'Execowtioner', 'Mooh\'tah_Warrior', 'Minotaur_Hunter',
        //395
        'Worm_Priestess', 'Glooth_Blob', 'Rot_Elemental', 'Devourer', 'Seacrest_Serpent',
        //400
        'Deep_Terror', 'Glooth_Horror', 'Professor_Maxxen', 'Glooth_Bomb', 'Tentacle_(A)',
        //405
        'Tainted_Soul', 'Redeemed_Soul', 'Gloom_Wolf', 'Omnivora', 'Werebear',
        //410
        'Wereboar', 'Werebadger', 'Ghost_Wolf', 'Feroxa', 'Ferumbras_Soul_Splinter',
        //415
        'Ascending_Ferumbras', 'Vexclaw', 'Grimeleech', 'Hellflayer', 'Ogre_Brute',
        //420
        'Ogre_Savage', 'Ogre_Shaman', 'Clomp', 'Sparkion', 'Breach_Brood',
        //425
        'Reality_Reaver', 'Dread_Intruder', 'Giant_Spider_Red_Eyes', 'Giant_Spider_Yellow_Eyes', 'Giant_Spider_Blue_Eyes',
        //430
        'Giant_Spider_Black_Eyes', 'Giant_Spider_Green_Eyes', 'Wolf_(Nostalgia)', 'Bear_(Nostalgia)', 'Bug_(Nostalgia)',
        //435
        'Pig_(Nostalgia)', 'Spider_(Nostalgia)', 'Wasp_(Nostalgia)', 'Bonelord_(Nostalgia)', 'Black_Dragon',
        //440
        'Zorvorax_(A)', 'Shaper_Matriarch', 'Orclops_Doomhauler', 'Stone_Rhino', 'Dragonking_Zyrtarch',
        //445
        'The_Last_Lore_Keeper', 'Lloyd', 'The_Freezing_Time_Guardian', 'The_Blazing_Time_Guardian', 'The_Time_Guardian',
        //450
        'Putrid_Mummy', 'Pooka', 'Twisted_Pooka', 'The_Source_Of_Corruption', 'Boogy',
        //455
        'Pixie', 'The_False_God', 'Misguided_Shadow', 'Liquor_Spirit', 'The_Unarmored_Voidborn',
        //460
        'Leiden', 'Nymph', 'Barkless_Devotee', 'Skullfrost', 'Emberwing',
        //465
        'Grovebeast', 'Thundergiant', 'Minotaur_Idol', 'The_Sandking', 'Fox',
        //470
        'Werefox', 'Sharpclaw', 'Stonerefiner', 'Deepworm', 'Diremaw',
        //475
        'Tunnel_Tyrant', 'Cave_Devourer', 'Chasm_Spawn', 'Black_Vixen', 'Bloodback',
        //480
        'Shadowpelt', 'Lava_Lurker', 'Last_Planegazer', 'The_Baron_From_Below', 'The_Count_Of_The_Core',
        //485
        'The_Duke_Of_The_Depths', 'Mole', 'Ancient_Spawn_Of_Morgathla', 'Animated_Feather', 'Flying_Book',
        //490
        'Ink_Blob', 'Knowledge_Elemental', 'Biting_Book', 'Librarian', 'Deathling_Scout',
        //495
        'Brokul', 'Thawing_Dragon_Lord', 'Preceptor_Lazare', 'Zorvorax_(B)', 'Deathling_Spellsinger',
        //500
        'Malofur_Mangrinder', 'Plagueroot', 'Thanatursus', 'Arachnophobica', 'Maxxenius',
        //505
        'Alptramun', 'The_Nightmare_Beast', 'Lacewing_Moth', 'Hibernal_Moth', 'Burning_Man',
        //510
        'Baleful_Bunny', 'Bonny_Bunny', 'Animated_Snowman', 'Percht_Disguise', 'Cart_Packed_With_Gold',
        //515
        'Adult_Goanna', 'Young_Goanna', 'Urmahlullu_The_Immaculate', 'Scarlett_Etzel', 'Ogre_Ruffian',
        //520
        'Ogre_Rowdy', 'Ogre_Sage', 'Ugly_Monster', 'Gryphon', 'King_Zelos',
        //525
        'Cow', 'Roast_Pork', 'King_Chuck', 'The_Great_Schnitzel', 'Rampaging_Beer_Elemental',
        //530
        'The_Pale_Worm', 'Greed_Worm', 'The_Fear_Feaster', 'The_Unwelcome', 'The_Dread_Maiden',
        //535
        'White_Lion', 'Planedweller', 'Bony_Sea_Devil', 'Cloak_of_Terror', 'Many_Faces',
        //540
        'Branchy_Crawler', 'Brachiodemon', 'Goshnar\'s_Cruelty', 'Goshnar\'s_Greed', 'Goshnar\'s_Spite',
        //545
        'Goshnar\'s_Malice', 'Goshnar\'s_Hatred', 'Goshnar\'s_Megalomania_(A)', 'Rotten_Golem', 'Infernal_Demon',
        //550
        'Turbulent_Elemental', 'Courage_Leech', 'Goshnar\'s_Megalomania_(B)', 'Exotic_Cave_Spider', 'Mossmasher',
        //555
        'Snowbash', 'Sandscourge', 'Bladespark', 'Exotic_Bat', 'Ratmiral_Blackwhiskers',
        //560
        'The_Abomination', 'Lavaworm', 'Varnished_Diremaw', 'Streaked_Devourer', 'Eyeless_Devourer',
        //565
        'Blemished_Spawn', 'Afflicted_Strider', 'Lavafungus', 'The_Brainstealer', 'The_Mega_Magmaoid',
        //570
        'Lava_Elemental', 'Cave_Chimera', 'Carnisylvan_Sapling', 'Murmillion', 'Scissorion',
        //575
        'Hoodinion', 'Mearidion', 'Domestikion', 'Uninvited', 'Unexpected',
        //580
        'Unwanted', 'Unsolicited', 'Lucky_Dragon', 'Morshabaal', 'Lord_Retro',
        //585
        'Parder', 'Jungle_Moa', 'Two-headed_Turtle', 'Naga_Boss_(A)', 'Naga_Boss_(B)',
        //590
        'Timira_the_Many-headed', 'Sulphider', 'Sulphur_Spouter', 'Gore_Horn', 'Sabretooth',
        //595
        'Emerald_Tortoise', 'Undertaker', 'Nighthunter', 'Hulking_Prehemoth', 'Stalking_Stalk',
        //600
        'Fungosaurus', 'Mantosaurus', 'Headpecker', 'Noxious_Ripptor', 'Gorerilla',
        //605
        'Shrieking_Cry-stal', 'Mercurial_Menace', 'Foam_Stalker', 'Makara', 'The_Primal_Menace',
        //610
        'Plunder_Patriarch', 'The_End_of_Days', 'Blue_Mutagen', 'Yellow_Mutagen', 'Purple_Mutagen',
        //615
        'Iks_Aucar', 'Iks_Chuka', 'Iks_Pututu', 'Iks_Ahpututu', 'Ahau',
        //620
        'Cursed_Ape', 'Avatar_of_Steel', 'Avatar_of_Light', 'Avatar_of_Storm', 'Avatar_of_Nature',
        //625
        'The_Monster', 'Crape_Man', 'Liodile', 'Boar_Man', 'Harpy',
        //630
        'Carnivostrich', 'Rhindeer', 'Mycobiontic_Beetle', 'Meandering_Mushroom', 'Darklight_Construct',
        //635
        'Converter', 'Darklight_Matter', 'Oozing_Corpus', 'Oozing_Carcass', 'Darklight_Emitter',
        //640
        'Bloodjaw', 'White_Tiger', 'Bloated_Man-maggot', 'Rotten_Man-maggot', 'Walking_Pillar',
        //645
        'Wandering_Pillar', 'Sopping_Carcass', 'Sopping_Corpus', 'Darklight_Source', 'Darklight_Striker',
        //650
        'Murcion', 'Ichgahal', 'Chagorz', 'Vemiath', 'Echo_of_Ichgahal_-_Murcion',
        //655
        'Echo_of_Chagorz_-_Vemiath', 'Bakragore', 'Albino_Dragon', 'Ragged_Rabid_Wolf', 'The_Rest_of_Ratha',
        //660
        'Ship_(White)', 'Ship_(Red)', 'Ship_(Yellow)', 'Ship_(Green)', 'Ship_(Blue)',
        //665
        'Ship_(Black)', 'Storm_(A)', 'Fryclops', 'Atab', 'Iks_Yapunac',
        //670
        'The_Draccoon', 'Dragolisk', 'Wardragon', 'Mitmah_Scout', 'Mitmah_Seer',
        //675
        'Mega_Dragon', 'Mitmah_Vanguard', 'Bulltaur_Brute', 'Bulltaur_Alchemist', 'Bulltaur_Forgepriest',
        //680
        'Mystic_Jaguar', 'Chocolate_Blob', 'Honey_Elemental', 'Wafer_Paper_Butterfly', 'Gingerbread_Man',
        //685
        'Candy_Horror', 'Quara_Looter', 'Candy_Floss_Elemental', 'Truffle', 'Truffle_Cook',
        //690
        'Truffle_Worker', 'Sugar_Cube', 'Fruit_Drop', 'Mint_Drop', 'Sugar_Cube_Worker',
        //695
        'Cream_Blob', 'Quara_Plunderer', 'Quara_Raider', 'Rootthing_Nutshell', 'Rootthing_Amber_Shaper',
        //700
        'Rootthing_Bug_Tracker', 'Sugar_Daddy_-_Mommy', 'The_Rootkraken', 'Blightling', 'Grove_Guardian',
        //705
        'Carniphila_(B)', 'Carniphila_(C)', 'Common_Beetle', 'Blight_Bug', 'Thorn_Lily',
        //710
        'Rampant_Barrier', 'Herd_Weevil', 'Spellreaper_Inferniarch', 'Hellhunter_Inferniarch', 'Brinebrute_Inferniarch',
        //715
        'Sineater_Inferniarch', 'Broodrider_Inferniarch', 'Gorger_Inferniarch', 'Arbaziloth_(E)', 'Arbaziloth_(D)',
        //720
        'Arbaziloth_(C)', 'Arbaziloth_(B)', 'Arbaziloth_(A)', 'Rotrender_(B)', 'Imp',
        //725
        'Omniphant', 'Moonhunter', 'Merudri', 'Avatar_of_Balance', 'Rotrender_(A)',
        //730
        'Rotrender_(C)', 'Spirit_Elemental', 'Vampiric_Essence', 'Bluebeak', 'Norcferatu_Nightweaver',
        //735
        'Norcferatu_Heartless', 'Dworc_Shadowstalker', 'Orclops_Bloodbreaker', 'Varg', 'Hawk_Hopper',
        //740
        'Lion_Hydra', 'Vladrukh', 'Gloom_Maw', 'Vampire_Bat', 'Norcferatu_Abomination',
        //745
        'Eldritch_Dragon_Lord', 'The_Gravedigger', 'Ice_Horror', 'Dragon_Ancestor', 'Cyclursus',
        //750
        'Crypt_Fiend', 'Walking_Dread', 'Crypt_Construct', 'Haunted_Hunter', 'Creepy_Crawler',
        //755
        'Night_Harpy', 'Court_Warlock', 'Roaming_Dread', 'Crypt_Mage', 'Stag',
        //760
        'Imperial', 'Blue_Rotworm', 'Green_Rotworm', 'Red_Rotworm', 'Yellow_Rotworm',
        //765
        'Lizard_Henchman', 'Lizard_Magician', 'Lizard_Swordmaster', 'Lizard_Commander', 'Herald_of_Fire',
        //770
        'Storm_(B)', 'Moonstone_Excavator', 'Mimar_Haffar', 'Phosphorus_(A)', 'Moonstone_Overseer',
        //775
        'Maior_Domus_(A)', 'Maior_Domus_(B)', 'Phosphorus_(B)', 'Radiant_Warden', 'Radiant_Templar',
        //780
        'Radiant_Paragon', 'Radiant_Inquisitor', 'Radiant_Zealot', 'Radiant_Acolyte', 'Moonspawn_Blightspitter',
        //785
        'Moonspawn_Oozecrown', 'Moonspawn_Juggernaut', 'Tremendous_Tyrant'
        //790

        //795

        //800

        //805

        //810

        //815

        //820

        //825

    ],

    // ---------------------------------------------------------------------------
    // DATA: Outfits 0-99. DO NOT append here past id 99 — use outfiter_names200.
    // Keep in sync with Template:OutfiterLink. Names use underscores (spaces in UI).
    // Also update outfiter_sprites_standing/_walking, special delays, and the
    // outfiter_u/m/a/f/no_ride/no_floor_move name maps when an outfit has exceptions.
    // ---------------------------------------------------------------------------
    outfiter_names0: [
        //0
        'Citizen', 'Hunter', 'Mage', 'Knight', 'Nobleman',
        //5
        'Summoner', 'Warrior', 'Barbarian', 'Druid', 'Wizard',
        //10
        'Oriental', 'Pirate', 'Assassin', 'Beggar', 'Shaman',
        //15
        'Norseman', 'Jester', 'Brotherhood', 'Nightmare', 'Demon_Hunter',
        //20
        'Yalaharian', 'Newly_Wed', 'Warmaster', 'Wayfarer', 'Afflicted',
        //25
        'Elementalist', 'Deepling', 'Insectoid', 'Entrepreneur', 'Crystal_Warlord',
        //30
        'Soil_Guardian', 'Demon_Outfit', 'Cave_Explorer', 'Dream_Warden', 'Jersey',
        //35
        'Glooth_Engineer', 'Beastmaster', 'Champion', 'Conjurer', 'Chaos_Acolyte',
        //40
        'Ranger', 'Death_Herald', 'Ceremonial_Garb', 'Puppeteer', 'Spirit_Caller',
        //45
        'Evoker', 'Seaweaver', 'Recruiter', 'Sea_Dog', 'Royal_Pumpkin',
        //50
        'Rift_Warrior', 'Winter_Warden', 'Philosopher', 'Arena_Champion', 'Lupine_Warden',
        //55
        'Retro_Warrior', 'Retro_Summoner', 'Retro_Nobleman', 'Retro_Mage', 'Retro_Knight',
        //60
        'Retro_Hunter', 'Retro_Citizen', 'Festive_Outfit', 'Grove_Keeper', 'Pharaoh',
        //65
        'Trophy_Hunter', 'Herbalist', 'Sun_Priest', 'Makeshift_Warrior', 'Siege_Master',
        //70
        'Mercenary', 'Discoverer', 'Battle_Mage', 'Sinister_Archer', 'Pumpkin_Mummy',
        //75
        'Dream_Warrior', 'Percht_Raider', 'Owl_Keeper', 'Guidon_Bearer', 'Lion_of_War',
        //80
        'Veteran_Paladin', 'Void_Master', 'Golden_Outfit', 'Hand_of_the_Inquisition', 'Breezy_Garb',
        //85
        'Orcsoberfest_Garb', 'Poltergeist', 'Falconer', 'Herder', 'Trailblazer',
        //90
        'Dragon_Slayer', 'Revenant', 'Jouster', 'Moth_Cape', 'Rascoohan',
        //95
        'Merry_Garb', 'Rune_Master', 'Forest_Warden', 'Citizen_of_Issavi', 'Royal_Bounacean_Advisor'
        //DO NOT ADD MORE OUTFITS HERE, GO TO outfiter_names200
    ],
    // ---------------------------------------------------------------------------
    // DATA: Outfits 100-199 (mostly non-player / NPC / special). Index = id.
    // Id 105 is reserved as 'None' (outfiter_outfit_none_id). Keep Template:OutfiterLink in sync.
    // ---------------------------------------------------------------------------
    outfiter_names100: [
        //100
        'Frog', 'Elf', 'Dwarf', 'Archdemon', 'CM',
        //105
        'None', 'Barbarian_(A)', 'Barbarian_(B)', 'Barbarian_(C)', 'Barbarian_(D)',
        //110
        'Gnome', 'Corym_(A)', 'Corym_(B)', 'Corym_(C)', 'Cultist',
        //115
        'Demon_Hellfire', 'Demon_Ram_(A)', 'Destroyer_from_Beyond', 'Galvanic_Terror', 'Pit_Demon',
        //120
        'Faun', 'Orclops_Ravager', 'Shaper', 'The_First_Dragon', 'Falcon_(A)',
        //125
        'Falcon_(B)', 'True_Asura', 'Squid', 'Book', 'Guardian_of_Tales',
        //130
        'Demon_Ram_(B)', 'Dreamelf', 'Spectre_(A)', 'Spectre_(B)', 'Carnivora',
        //135
        'Hireling_Banker', 'Hireling_Trader', 'Hireling_Cook', 'Hireling_Steward', 'Hireling_Servant',
        //140
        'Cobra_Mercenary', 'Issavi_Villager', 'Energy_Wisp', 'Lamassu', 'Sphinx',
        //145
        'Manticore', 'Lich_Knight_(A)', 'Lich_Knight_(B)', 'Lich_Knight_(C)', 'Orger',
        //150
        'Lost_Soul', 'Phantom', 'Lion_(A)', 'Lion_(B)', 'Werehyaena',
        //155
        'Werelion', 'Pirat', 'Raccoon', 'Tyrant', 'Girtablilu',
        //160
        'Bashmu', 'Carnisylvan', 'Chimera', 'Naga_(A)', 'Naga_(B)',
        //165
        'Naga_(C)', 'Naga_(D)', 'Gnome_Female', 'Scientist', 'Weretiger',
        //170
        'Werecrocodile', 'Werepanther', 'Merudri', 'Crusader', 'Wyrmling',
        //175
        'Headwalker', 'Shell_Drake', 'Sugar_Fairy', 'Silverfrost', 'Iceplume'
        //180

        //185

        //190

        //195

        //200

        //205

        //210

        //215

        //220

        //225

        //230

        //235

        //240

        //245

        //250

    ],
    // ---------------------------------------------------------------------------
    // DATA: Outfits 200+. New player outfits: add them in js/outfitter-new-assets.js.
    // Keep Template:OutfiterLink in sync. Use underscores in names; UI replaces them with spaces.
    // ---------------------------------------------------------------------------
    outfiter_names200: [
        //200
        'Dragon_Knight', 'Arbalester', 'Royal_Costume', 'Formal_Dress', 'Ghost_Blade',
        //205
        'Nordic_Chieftain', 'Fire-Fighter', 'Fencer', 'Shadowlotus_Disciple', 'Ancient_Aucar',
        //210
        'Frost_Tracer', 'Armoured_Archer', 'Decaying_Defender', 'Darklight_Evoker', 'Flamefury_Mage',
        //215
        'Draccoon_Herald', 'Doom_Knight', 'Celestial_Avenger', 'Blade_Dancer', 'Rootwalker',
        //220
        'Beekeeper', 'Fiend_Slayer', 'Field_Surgeon', 'Monk', 'Winged_Druid',
        //225
        'Martial_Artist', 'Necromancer', 'Illuminator', 'Bat_Knight', 'Feral_Trapper',
        //230
        'Phoenix_Evoker', 'Aerial_Disciple', 'Vampire_Noble', 'Moon_Guardian', 'Illuminated_Warrior',
        //235
        'Captains'
        //240

        //245

        //250

    ],
    // ===========================================================================
    // OUTFIT RULES - only list outfits that are DIFFERENT from the normal case.
    // A normal outfit sheet: 512px wide (4 directions x [sprite + colour mask]),
    // 1 standing frame + 8 walking frames, each frame = 3 rows (base, addon 1,
    // addon 2), and a second set of rows for riding on a mount.
    // ===========================================================================

    // Outfits with more than 1 STANDING frame (idle animation). Name: number of frames.
    outfiter_sprites_standing: {
        Chaos_Acolyte: 8,
        Evoker: 8,
        Battle_Mage: 8,
        Lion_of_War: 8,
        Veteran_Paladin: 8,
        Void_Master: 8,
        Squid: 8,
        Book: 8,
        Guardian_of_Tales: 8,
        'Spectre_(A)': 8,
        'Spectre_(B)': 8,
        Hireling_Banker: 13,
        Hireling_Trader: 11,
        Hireling_Cook: 11,
        Hireling_Steward: 12,
        Hireling_Servant: 5, //pingpong
        Golden_Outfit: 8,
        Energy_Wisp: 8,
        Trailblazer: 8,
        Lost_Soul: 8,
        Revenant: 8,
        Rune_Master: 8,
        Tyrant: 8,
        Ghost_Blade: 8,
        'Fire-Fighter': 8,
        Armoured_Archer: 8,
        Decaying_Defender: 8,
        Darklight_Evoker: 8,
        Frost_Tracer: 8,
        Flamefury_Mage: 8,
        Celestial_Avenger: 8,
        Blade_Dancer: 8,
        Beekeeper: 8,
        Merudri: 8,
        Winged_Druid: 8,
        Necromancer: 8,
        Bat_Knight: 8,
        Phoenix_Evoker: 8,
        Aerial_Disciple: 8,
        Sugar_Fairy: 8
    },
    // Outfits with a number of WALKING frames other than 8. Name: number of frames.
    outfiter_sprites_walking: {
        //None: 2,
        Gnome_Female: 2,
        'Corym_(C)': 2,
        Hireling_Banker: 13,
        Hireling_Trader: 11,
        Hireling_Cook: 11,
        Hireling_Steward: 12,
        Hireling_Servant: 5 //pingpong
    },

    // ===========================================================================
    // CREATURE RULES - a normal creature sheet is 256px wide (4 directions),
    // 1 standing frame + 8 walking frames, one 64px row per frame.
    // ===========================================================================

    // Creatures with a different number of STANDING frames. Name: number of frames.
    // (Simple list. For anything more - addons, colours, timing - use
    // outfiter_creature_props further below, which wins over these two lists.)
    outfiter_sprites_creature_standing: {
        // e.g. SomeCreature: 8,
        Ghost: 8,
        Fire_Elemental: 8,
        Bonelord: 8,
        Elder_Bonelord: 8,
        Bat: 8,
        'Butterfly_(Yellow)': 8,
        'Butterfly_(Purple)': 8,
        Parrot: 8,
        Spit_Nettle: 8,
        Seagull: 8,
        'Butterfly_(Blue)': 8,
        'Butterfly_(Red)': 8,
        Wyvern: 8,
        Wisp: 8,
        Rotworm_Queen: 8,
        Mutated_Bat: 8,
        Acid_Blob: 8,
        Death_Blob: 8,
        Mercury_Blob: 8,
        Insect_Swarm: 8,
        Anmothra: 8,
        Jellyfish: 8,
        Lava_Golem: 8,
        Pigeon: 8,
        Tarnished_Spirit: 8,
        Murderous_Ghost: 8,
        Shimmying_Butterfly: 8,
        Glooth_Bomb: 12,
        Tainted_Soul: 8,
        Redeemed_Soul: 8,
        Ascending_Ferumbras: 8,
        The_Freezing_Time_Guardian: 8,
        The_Blazing_Time_Guardian: 8,
        The_Time_Guardian: 8,
        The_Source_Of_Corruption: 8,
        Pixie: 8,
        Misguided_Shadow: 8,
        Skullfrost: 8,
        Emberwing: 8,
        Thundergiant: 8,
        Lava_Lurker: 8,
        Animated_Feather: 8,
        Flying_Book: 8,
        Ink_Blob: 8,
        Knowledge_Elemental: 8,
        Librarian: 8,
        Alptramun: 8,
        Burning_Man: 8,
        King_Zelos: 8,
        The_Great_Schnitzel: 8,
        The_Fear_Feaster: 8,
        The_Dread_Maiden: 8,
        Cloak_of_Terror: 8,
        'Goshnar\'s_Greed': 8,
        'Goshnar\'s_Spite': 8,
        'Goshnar\'s_Hatred': 8,
        Mossmasher: 8,
        Snowbash: 8,
        Sandscourge: 8,
        Bladespark: 8,
        Exotic_Bat: 8,
        Lavaworm: 8,
        Sulphur_Spouter: 8,
        Nighthunter: 8,
        Mercurial_Menace: 8,
        Foam_Stalker: 8,
        The_End_of_Days: 8,
        Blue_Mutagen: 8,
        Yellow_Mutagen: 8,
        Purple_Mutagen: 8,
        Avatar_of_Steel: 8,
        Avatar_of_Light: 8,
        Avatar_of_Storm: 8,
        Avatar_of_Nature: 8,
        Darklight_Construct: 8,
        Converter: 8,
        Darklight_Matter: 8,
        Darklight_Emitter: 8,
        White_Tiger: 8,
        'Bloated_Man-maggot': 8,
        'Rotten_Man-maggot': 8,
        Walking_Pillar: 8,
        Wandering_Pillar: 8,
        Darklight_Source: 8,
        Darklight_Striker: 8,
        'Ship_(White)': 8,
        'Ship_(Red)': 8,
        'Ship_(Yellow)': 8,
        'Ship_(Green)': 8,
        'Ship_(Blue)': 8,
        'Ship_(Black)': 8,
        'Storm_(A)': 8,
        Chocolate_Blob: 8,
        Wafer_Paper_Butterfly: 8,
        The_Rootkraken: 8,
        Rampant_Barrier: 8,
        Omniphant: 13,
        Avatar_of_Balance: 8,
        Vampiric_Essence: 8,
        Norcferatu_Nightweaver: 8,
        Varg: 8,
        Vampire_Bat: 8,
        The_Gravedigger: 8,
        Herald_of_Fire: 8,
        'Storm_(B)': 8,
        'Phosphorus_(A)': 8,
        'Phosphorus_(B)': 8,
        Sugar_Cube_Worker: 4,
        Slime: 8,
        Wasp: 8,
        'Rotrender_(A)': 8
    },
    // Creatures with a different number of WALKING frames. Name: number of frames.
    outfiter_sprites_creature_walking: {
        // e.g. SomeCreature: 2,
        Massive_Water_Elemental: 2,
        Orc_Warlord: 2,
        Quara_Predator: 2,
        Quara_Constrictor: 2,
        Frost_Troll: 2,
        Orc_Leader: 2,
        Hero: 2,
        Quara_Pincher: 2,
        Banshee: 2,
        'Undead_Pharaoh_(A)': 2,
        'Undead_Pharaoh_(B)': 2,
        Gargoyle: 2,
        Pirate_Buccaneer: 2,
        Pirate_Corsair: 2,
        Deathslicer: 2,
        Marid: 2,
        Enlightened_of_the_Cult: 2,
        Terror_Bird: 2,
        Serpent_Spawn: 2,
        Toad: 2,
        Hand_of_Cursed_Fate: 2,
        Betrayed_Wraith: 2,
        Dark_Torturer: 2,
        Spectre: 2,
        Destroyer: 4,
        Defiler: 2,
        Hellhound: 2,
        Juggernaut: 2,
        Nightmare: 2,
        Blightwalker: 2,
        Plaguesmith: 2,
        Frost_Dragon: 2,
        Braindeath: 2,
        Crystal_Spider: 2,
        Customer_Support: 2,
        Sea_Serpent: 2,
        The_Count: 2,
        Wyrm: 2,
        Energy_Elemental: 3,
        Grim_Reaper: 2,
        Community_Manager: 2,
        Black_Turtle: 2,
        Worker_Golem: 2,
        Mutated_Rat: 3,
        Werewolf: 2,
        Vampire_Bride: 2,
        Mutated_Tiger: 2,
        Nightmare_Scion: 2,
        Hellspawn: 2,
        War_Golem: 2,
        Medusa: 2,
        Queen_Eloise: 2,
        King_Tibianus: 2,
        Clay_Guardian: 3,
        Draken_Warmaster: 2,
        Lizard_High_Guard: 2,
        Lizard_Dragon_Priest: 2,
        Lizard_Zaogun: 2,
        Lizard_Chosen: 2,
        Eternal_Guardian: 2,
        Lancer_Beetle: 2,
        Brimstone_Bug: 2,
        Spawn_of_Devovorga: 2,
        'Devovorga_(Immune)': 2,
        Souleater: 2,
        Snake_God_Essence: 2,
        Draken_Abomination: 2,
        Killer_Caiman: 2,
        Irahsae: 2,
        Teneshpar: 2,
        Chikhaton: 2,
        Draken_Elite: 2,
        Lizard_Abomination: 2,
        Devovorga: 2,
        Mad_Mage: 2,
        Golden_Servant: 2,
        Diamond_Servant: 2,
        Shaburak_Lord: 2,
        Askarak_Lord: 2,
        Thornfire_Wolf: 2,
        Raging_Mage: 2,
        Shaburak_Demon: 2,
        Shaburak_Prince: 2,
        Askarak_Prince: 2,
        Askarak_Demon: 2,
        Energized_Raging_Mage: 2,
        Shadow_Draptor: 2,
        Horse: 2,
        Deepling_Guard: 2,
        Jaul: 2,
        Obujos: 2,
        Tanjis: 2,
        Shark: 2,
        Crawler: 2,
        Kollos: 2,
        Floor_Blob: 2,
        Spitter: 2,
        Wild_Dog: 2,
        Humongous_Fungus: 2,
        Weeper: 2,
        Orewalker: 2,
        Enslaved_Dwarf: 2,
        Abyssador: 2,
        Lost_Berserker: 2,
        Cliff_Strider: 2,
        Hideous_Fungus: 2,
        Deathstrike: 2,
        Gnomevil: 2,
        Vulcongra: 2,
        Wiggler: 2,
        Humorless_Fungus: 2,
        Drillworm: 2,
        Lost_Husher: 2,
        Lost_Basher: 2,
        Lost_Thrower: 2,
        Yellow_Paper_Man: 2,
        Hamster: 2,
        Shadow_Pupil: 2,
        Vicious_Manbat: 2,
        Vampire_Viscount: 2,
        Nightfiend: 2,
        White_Shade: 3,
        Elder_Wyrm: 2,
        Tyrn: 2,
        Shlorg: 2,
        Forest_Fury: 2,
        Silencer: 2,
        Terrorsleep: 2,
        Retching_Horror: 2,
        Demon_Outcast: 2,
        'Gaz\'haragoth': 2,
        Shiversleep: 2,
        Feversleep: 2,
        Frazzlemaw: 2,
        Glooth_Golem: 2,
        Metal_Gargoyle: 2,
        Blood_Beast: 2,
        Glooth_Anemone: 2,
        Minotaur_Amazon: 2,
        Minotaur_Hunter: 2,
        Worm_Priestess: 2,
        Devourer: 2,
        Glooth_Bomb: 3,
        Giant_Spider_Red_Eyes: 2,
        Giant_Spider_Yellow_Eyes: 2,
        Giant_Spider_Blue_Eyes: 2,
        Giant_Spider_Black_Eyes: 2,
        Giant_Spider_Green_Eyes: 2,
        'Wolf_(Nostalgia)': 2,
        'Bear_(Nostalgia)': 2,
        'Bug_(Nostalgia)': 2,
        'Pig_(Nostalgia)': 2,
        'Spider_(Nostalgia)': 2,
        'Wasp_(Nostalgia)': 2,
        'Bonelord_(Nostalgia)': 4,
        Ancient_Spawn_Of_Morgathla: 2,
        Sugar_Cube_Worker: 8
    },

    // ---------------------------------------------------------------------------
    // DATA: Per-creature properties (animation, addons, colourisation).
    // Optional keys — any omitted key falls back to defaults via
    // outfiter_creature_get_props(). Legacy standing/walking maps still apply
    // when standing/walking are not set here.
    //
    // Keys:
    //   standing          – standing frame count (default 1)
    //   walking           – walking frame count (default 8)
    //   standing_delay    – ms between standing frames (number; default derived)
    //   walking_delay     – ms between walking frames (number; default derived)
    //   standing_delays   – optional per-frame ms array (overrides standing_delay)
    //   walking_delays    – optional per-frame ms array (overrides walking_delay)
    //   colourisable      – true if sprite has colour-mask columns (default false)
    //   addon1 / addon2   – true if that addon layer exists in the sheet (default false)
    //   exclusive_addons  – true if addon1 and addon2 cannot both be on (default false)
    //
    // Sprite sheet layout (256px wide, height = rows * 64):
    //   columns per direction = colourisable ? 2 : 1  (base [+ mask])
    //   rows per frame        = 1 + (addon1 ? 1 : 0) + (addon2 ? 1 : 0)
    //                           (base row, then addon1 row, then addon2 row)
    //   total rows            = (standing_frames + walking_frames) * rows_per_frame
    // Height is taken from the loaded image (canvas is resized on load).
    // ---------------------------------------------------------------------------
    outfiter_creature_props: {
        // Examples (uncomment / extend as creatures are added):
        // Massive_Water_Elemental: { walking: 2, walking_delay: 250 },
        // SomeCreature: {
        //   standing: 4, walking: 6,
        //   standing_delay: 500, walking_delay: 120,
        //   colourisable: true, addon1: true, addon2: true, exclusive_addons: true
        // },
        Rafzan: {
            standing: 1, walking: 8,
            walking_delay: 100,
            addon1: true, addon2: true,
        },
        Hellfire_Fighter: {
            standing: 0, walking: 2,
            walking_delay: 300,
            addon1: false, addon2: false,
        },
        // Sheets that only contain walking frames (no separate standing row):
        Massive_Fire_Elemental: { standing: 0, walking: 2 },
        Massive_Energy_Elemental: { standing: 0, walking: 4 },
        The_Mutated_Pumpkin: { standing: 0, walking: 4 },
        Green_Shade: { standing: 0, walking: 4 },
        Glooth_Blob: { standing: 0, walking: 6 },
        Emerald_Damselfly: { standing: 0, walking: 8 },
        Lord_Retro: { standing: 0, walking: 1 },
        // Sheet has one standing row and one walking row:
        Uninvited: { standing: 1, walking: 1 },
        Cave_Chimera: {
            standing: 1, walking: 8,
            walking_delay: 100,
            colourisable: true, addon1: true, addon2: true,
        },
        Tremendous_Tyrant: {
            standing: 8, walking: 8,
            standing_delay: 100, walking_delay: 300,
            colourisable: true, addon1: true, addon2: true,
        },
        'Naga_Boss_(A)': {
            standing: 1, walking: 8,
            walking_delay: 100,
            addon1: true, addon2: true,
        },
        'Naga_Boss_(B)': {
            standing: 1, walking: 8,
            walking_delay: 100,
            addon1: true, addon2: true,
        },
        'Timira_the_Many-headed': {
            standing: 1, walking: 8,
            walking_delay: 100,
            addon1: true, addon2: true,
        },
        'Sugar_Daddy_-_Mommy': {
            standing: 1, walking: 8,
            walking_delay: 100,
            addon1: true, addon2: true,
        },
        Spellreaper_Inferniarch: {
            standing: 1, walking: 8,
            walking_delay: 100,
            addon1: true, addon2: false,
        },
        Hellhunter_Inferniarch: {
            standing: 1, walking: 8,
            walking_delay: 100,
            addon1: true, addon2: false,
        },
        Brinebrute_Inferniarch: {
            standing: 1, walking: 8,
            walking_delay: 100,
            addon1: true, addon2: false,
        },
        Merudri: {
            standing: 8, walking: 8,
            walking_delay: 100,
            addon1: true, addon2: true,
        },
        Spirit_Elemental: {
            standing: 8, walking: 8,
            walking_delay: 100,
            addon1: true, addon2: true,
        },
        Lizard_Henchman: {
            standing: 1, walking: 8,
            walking_delay: 100,
            colourisable: true, addon1: false, addon2: false,
        },
        Lizard_Magician: {
            standing: 1, walking: 8,
            walking_delay: 100,
            colourisable: true, addon1: false, addon2: false,
        },
        Lizard_Swordmaster: {
            standing: 1, walking: 8,
            walking_delay: 100,
            colourisable: true, addon1: false, addon2: false,
        },
        Lizard_Commander: {
            standing: 1, walking: 8,
            walking_delay: 100,
            colourisable: true, addon1: false, addon2: false,
        },
        Moonstone_Excavator: {
            standing: 1, walking: 8,
            walking_delay: 100,
            addon1: true, addon2: false,
        },
        Mimar_Haffar: {
            standing: 8, walking: 8,
            standing_delay: 100, walking_delay: 100,
            addon1: true, addon2: false,
        },
        Moonstone_Overseer: {
            standing: 1, walking: 8,
            walking_delay: 100,
            addon1: true, addon2: true,
        },
        Radiant_Warden: {
            standing: 1, walking: 8,
            walking_delay: 100,
            addon1: true, addon2: false,
        },
        Radiant_Templar: {
            standing: 1, walking: 8,
            walking_delay: 100,
            addon1: true, addon2: true,
        },
        Radiant_Paragon: {
            standing: 1, walking: 8,
            walking_delay: 100,
            addon1: true, addon2: false,
        },
        Radiant_Inquisitor: {
            standing: 1, walking: 8,
            walking_delay: 100,
            addon1: true, addon2: true,
        },
        Radiant_Zealot: {
            standing: 1, walking: 8,
            walking_delay: 100,
            addon1: true, addon2: false,
        },
        Radiant_Acolyte: {
            standing: 1, walking: 8,
            walking_delay: 100,
            addon1: true, addon2: true,
        },
    },

    // ===========================================================================
    // ANIMATION TIMING (milliseconds per frame) - only for special cases.
    // ===========================================================================

    // Outfits whose standing frames have individual delays (one number per frame).
    outfiter_special_delays_standing: {
        //First frame of Special Delays must be adjusted so that all delays sum to 4000ms
        Lion_of_War: [3100, 100, 300, 100, 100, 100, 100, 100],
        Veteran_Paladin: [3100, 100, 300, 100, 100, 100, 100, 100],
        Hireling_Banker: [2000, 100, 100, 100, 100, 100, 100, 100, 100, 100, 100, 100, 100],
        Hireling_Trader: [1000, 100, 300, 100, 100, 100, 100, 100, 1000, 100, 100],
        Hireling_Cook: [2000, 100, 300, 100, 100, 100, 100, 100, 100, 200, 100],
        Hireling_Steward: [1000, 100, 100, 100, 200, 100, 100, 100, 1000, 100, 300, 100],
        Hireling_Servant: [2000, 100, 100, 100, 2000, 100, 100, 100], //pingpong
        Aerial_Disciple: [500, 200, 200, 200, 200, 200, 200, 200]
    },
    // Walking-frame delays per outfit. NOTE: currently not used by the app; kept
    // so the data stays in sync with the TibiaWiki version.
    outfiter_special_delays_moving: {
        Hireling_Banker: [2000, 100, 100, 100, 100, 100, 100, 100, 100, 100, 100, 100, 100],
        Hireling_Trader: [1000, 100, 300, 100, 100, 100, 100, 100, 1000, 100, 100],
        Hireling_Cook: [2000, 100, 300, 100, 100, 100, 100, 100, 100, 200, 100],
        Hireling_Steward: [1000, 100, 100, 100, 200, 100, 100, 100, 1000, 100, 300, 100],
        Hireling_Servant: [2000, 100, 100, 100, 2000, 100, 100, 100] //pingpong
    },
    // Mounts whose standing frames have individual delays (one number per frame).
    outfiter_special_delays_mount_standing: {
        Copper_Fly: [70, 70, 70, 70, 70, 70, 70, 70, 70, 70],
        Glooth_Glider: [70, 70, 70, 70, 70, 70, 70, 70, 70, 70],
        Golden_Dragonfly: [70, 70, 70, 70, 70, 70, 70, 70, 70, 70],
        Steel_Bee: [70, 70, 70, 70, 70, 70, 70, 70, 70, 70],
        Jousting_Eagle: [3100, 100, 100, 200, 200, 100, 100, 100],
        Cerberus_Champion: [2900, 100, 100, 100, 500, 100, 100, 100],
        Dawnbringer_Pegasus: [3300, 100, 100, 100, 100, 100, 100, 100],
        Wrathfire_Pegasus: [3300, 100, 100, 100, 100, 100, 100, 100],
        Skybreaker_Pegasus: [3300, 100, 100, 100, 100, 100, 100, 100],
        Night_Locust: [325, 100, 100, 100, 100, 325, 100, 100],
        Leaf_Locust: [325, 100, 100, 100, 100, 325, 100, 100],
        Pearl_Locust: [325, 100, 100, 100, 100, 325, 100, 100],
        Pegasus: [3300, 100, 100, 100, 100, 100, 100, 100],
        Battle_Werewolf: [1200, 100, 100, 100, 100, 2200, 100, 100]
    },
    // Outfits that use ping-pong animation: 5 unique frames played forwards then
    // backwards (1-2-3-4-5-4-3-2).
    outfiter_pingpong_animation: {
        Hireling_Servant: true
    },
    // Outfits whose sheet is too tall for one column of rows: rows 64 and up are
    // stored in a second block to the right (sheet is 1024px wide, 4096px tall).
    outfiter_4096h: {
        Chaos_Acolyte: true,
        Evoker: true
    },
    // ===========================================================================
    // MOUNT RULES - a normal mount sheet is 256px wide (4 directions),
    // 1 standing frame + 8 walking frames, one 64px row per frame.
    // ===========================================================================

    // Mounts with more than 1 STANDING frame. Name: number of frames.
    outfiter_sprites_mount_standing: {
        Flying_Divan: 8,
        Magic_Carpet: 8,
        Floating_Kashmir: 8,
        Copper_Fly: 10,
        Flamesteed: 8,
        Glooth_Glider: 10,
        Golden_Dragonfly: 10,
        Nethersteed: 8,
        Steel_Bee: 10,
        Tempest: 8,
        Flitterkatzen: 8,
        Venompaw: 8,
        Batcat: 8,
        Sea_Devil: 8,
        Coralripper: 8,
        Plumfish: 8,
        Nightdweller: 8,
        Frostflare: 8,
        Cinderhoof: 8,
        Fleeting_Knowledge: 8,
        Cerberus_Champion: 8,
        Jousting_Eagle: 8,
        Haze: 8,
        Snow_Strider: 8,
        Dusk_Pryer: 8,
        Dawn_Strayer: 8,
        Phantasmal_Jade: 8,
        Void_Watcher: 8,
        Rune_Watcher: 8,
        Rift_Watcher: 8,
        Singeing_Steed: 8,
        Emerald_Raven: 8,
        Mystic_Raven: 8,
        Radiant_Raven: 8,
        Gloothomotive: 8,
        Floating_Augur: 8,
        Floating_Sage: 8,
        Floating_Scholar: 8,
        Brass_Speckled_Koi: 8,
        Ink_Spotted_Koi: 8,
        Tangerine_Flecked_Koi: 8,
        Spirit_of_Purity: 8,
        Darkfire_Devourer: 8,
        Corpsefire_Skull: 8,
        Magma_Skull: 8,
        Doom_Skull: 8,
        Gorgon_Hydra: 8,
        Dawnbringer_Pegasus: 8,
        Wrathfire_Pegasus: 8,
        Skybreaker_Pegasus: 8,
        Pegasus: 8,
        Night_Locust: 8,
        Leaf_Locust: 8,
        Pearl_Locust: 8,
        Corpse_Phoenix: 8,
        Death_Phoenix: 8,
        Soul_Phoenix: 8,
        Battle_Werewolf: 8,
        Flame_Bear: 8,
        'Radiant_Nimbus_(Mount)': 8,
        Djinntaur: 8
    },
    // Mounts with a number of WALKING frames other than 8. Name: number of frames.
    outfiter_sprites_mount_walking: {
    },
    // Mounts that can be recoloured: their sheet is 512px wide (sprite + colour
    // mask for each direction).
    outfiter_mount_colourisable: {
        Krakoloss: true,
        Shellodon: true,
        Mutated_Abomination: true,
        Gorgon_Hydra: true,
        Primal_Demonosaur: true,
        Hell_Demonosaur: true,
        Alpha_Demonosaur: true,
        'Gloom_Maw_(Mount)': true,
        Guardian_Lion: true,
        Landsailer: true
    },
    // ===========================================================================
    // OUTFIT OPTIONS (Name: true)
    // ===========================================================================

    // Outfits whose female sprite file ends in _Female, e.g. base64/Other/Dreamelf_Female.txt
    outfiter_f_suffix_inames: {
        Dreamelf: true,
        Hireling_Trader: true,
        Hireling_Banker: true,
        Hireling_Cook: true,
        Hireling_Steward: true,
        Hireling_Servant: true,
        Issavi_Villager: true,
        Merudri: true
    },
    // Outfits WITHOUT a female version (the Female checkbox is disabled).
    outfiter_u_names: {
        Archdemon: true,
        'Barbarian_(A)': true,
        'Barbarian_(B)': true,
        'Barbarian_(C)': true,
        'Barbarian_(D)': true,
        CM: true,
        'Corym_(A)': true,
        'Corym_(B)': true,
        'Corym_(C)': true,
        Cultist: true,
        Dwarf: true,
        Elf: true,
        Frog: true,
        Demon_Hellfire: true,
        'Demon_Ram_(A)': true,
        Destroyer_from_Beyond: true,
        Galvanic_Terror: true,
        Pit_Demon: true,
        Faun: true,
        Orclops_Ravager: true,
        Shaper: true,
        The_First_Dragon: true,
        'Falcon_(A)': true,
        'Falcon_(B)': true,
        True_Asura: true,
        Squid: true,
        Book: true,
        Guardian_of_Tales: true,
        'Demon_Ram_(B)': true,
        'Spectre_(A)': true,
        'Spectre_(B)': true,
        Carnivora: true,
        Cobra_Mercenary: true,
        Lamassu: true,
        Sphinx: true,
        Manticore: true,
        'Lich_Knight_(A)': true,
        'Lich_Knight_(B)': true,
        'Lich_Knight_(C)': true,
        Energy_Wisp: true,
        Orger: true,
        Lost_Soul: true,
        Phantom: true,
        'Lion_(A)': true,
        'Lion_(B)': true,
        Werehyaena: true,
        Werelion: true,
        Pirat: true,
        Raccoon: true,
        Tyrant: true,
        Bashmu: true,
        Girtablilu: true,
        Carnisylvan: true,
        Chimera: true,
        'Naga_(A)': true,
        'Naga_(B)': true,
        'Naga_(C)': true,
        'Naga_(D)': true,
        Gnome: true,
        Gnome_Female: true,
        Scientist: true,
        Weretiger: true,
        Werecrocodile: true,
        Werepanther: true,
        Crusader: true,
        Wyrmling: true,
        Headwalker: true,
        'Shell_Drake': true,
        Sugar_Fairy: true,
        Silverfrost: true,
        Iceplume: true,
        None: true
    },
    // Outfits that cannot ride a mount.
    outfiter_m_names: {
        Archdemon: true,
        'Barbarian_(A)': true,
        'Barbarian_(B)': true,
        'Barbarian_(C)': true,
        'Barbarian_(D)': true,
        'Corym_(A)': true,
        'Corym_(B)': true,
        'Corym_(C)': true,
        Cultist: true,
        Dwarf: true,
        Elf: true,
        Frog: true,
        Gnome: true,
        Gnome_Female: true,
        Demon_Hellfire: true,
        'Demon_Ram_(A)': true,
        Destroyer_from_Beyond: true,
        Galvanic_Terror: true,
        Pit_Demon: true,
        Faun: true,
        Orclops_Ravager: true,
        Shaper: true,
        The_First_Dragon: true,
        'Falcon_(A)': true,
        'Falcon_(B)': true,
        True_Asura: true,
        Squid: true,
        Book: true,
        Guardian_of_Tales: true,
        'Demon_Ram_(B)': true,
        Dreamelf: true,
        'Spectre_(A)': true,
        'Spectre_(B)': true,
        Carnivora: true,
        Hireling_Banker: true,
        Hireling_Trader: true,
        Hireling_Cook: true,
        Hireling_Steward: true,
        Hireling_Servant: true,
        Cobra_Mercenary: true,
        Issavi_Villager: true,
        Lamassu: true,
        Sphinx: true,
        Manticore: true,
        'Lich_Knight_(A)': true,
        'Lich_Knight_(B)': true,
        'Lich_Knight_(C)': true,
        Energy_Wisp: true,
        Orger: true,
        Lost_Soul: true,
        Phantom: true,
        'Lion_(A)': true,
        'Lion_(B)': true,
        Werehyaena: true,
        Werelion: true,
        Pirat: true,
        Raccoon: true,
        Tyrant: true,
        Girtablilu: true,
        Bashmu: true,
        Carnisylvan: true,
        Chimera: true,
        'Naga_(A)': true,
        'Naga_(B)': true,
        'Naga_(C)': true,
        'Naga_(D)': true,
        Scientist: true,
        Weretiger: true,
        Werecrocodile: true,
        Werepanther: true,
        Merudri: true,
        Crusader: true,
        Wyrmling: true,
        Headwalker: true,
        'Shell_Drake': true,
        Sugar_Fairy: true,
        Silverfrost: true,
        Iceplume: true
    },
    // Outfits WITHOUT addons (sheet has 1 row per frame instead of 3).
    outfiter_a_names: {
        Archdemon: true,
        'Barbarian_(A)': true,
        'Barbarian_(B)': true,
        'Barbarian_(C)': true,
        'Barbarian_(D)': true,
        CM: true,
        'Corym_(A)': true,
        'Corym_(B)': true,
        'Corym_(C)': true,
        Cultist: true,
        Dwarf: true,
        Elf: true,
        Frog: true,
        Gnome: true,
        Gnome_Female: true,
        Jersey: true,
        Newly_Wed: true,
        None: true,
        Retro_Warrior: true,
        Retro_Summoner: true,
        Retro_Nobleman: true,
        Retro_Mage: true,
        Retro_Knight: true,
        Retro_Hunter: true,
        Retro_Citizen: true,
        Faun: true,
        Orclops_Ravager: true,
        Shaper: true,
        Squid: true,
        Book: true,
        'Spectre_(A)': true,
        'Spectre_(B)': true,
        Hireling_Banker: true,
        Hireling_Trader: true,
        Hireling_Cook: true,
        Hireling_Steward: true,
        Hireling_Servant: true,
        Lamassu: true,
        Manticore: true,
        Energy_Wisp: true,
        Lost_Soul: true,
        Phantom: true,
        Werehyaena: true,
        Scientist: true,
        Werecrocodile: true,
        Headwalker: true,
        Silverfrost: true,
        Iceplume: true
    },
    // Outfits whose sheet has NO riding rows (half the usual height).
    outfiter_no_ride_names: {
        Archdemon: true,
        'Barbarian_(A)': true,
        'Barbarian_(B)': true,
        'Barbarian_(C)': true,
        'Barbarian_(D)': true,
        'Corym_(A)': true,
        'Corym_(B)': true,
        'Corym_(C)': true,
        Cultist: true,
        Dwarf: true,
        Elf: true,
        Frog: true,
        Gnome: true,
        Gnome_Female: true,
        None: true,
        Demon_Hellfire: true,
        'Demon_Ram_(A)': true,
        Destroyer_from_Beyond: true,
        Galvanic_Terror: true,
        Pit_Demon: true,
        Faun: true,
        Orclops_Ravager: true,
        Shaper: true,
        'Falcon_(A)': true,
        'Falcon_(B)': true,
        True_Asura: true,
        Squid: true,
        Book: true,
        Guardian_of_Tales: true,
        'Demon_Ram_(B)': true,
        Dreamelf: true,
        'Spectre_(A)': true,
        'Spectre_(B)': true,
        Carnivora: true,
        Hireling_Banker: true,
        Hireling_Trader: true,
        Hireling_Cook: true,
        Hireling_Steward: true,
        Hireling_Servant: true,
        Cobra_Mercenary: true,
        Issavi_Villager: true,
        Lamassu: true,
        Sphinx: true,
        Manticore: true,
        'Lich_Knight_(A)': true,
        'Lich_Knight_(B)': true,
        'Lich_Knight_(C)': true,
        Energy_Wisp: true,
        Orger: true,
        Lost_Soul: true,
        Phantom: true,
        'Lion_(A)': true,
        'Lion_(B)': true,
        Werehyaena: true,
        Werelion: true,
        Pirat: true,
        Raccoon: true,
        Tyrant: true,
        Girtablilu: true,
        Bashmu: true,
        Carnisylvan: true,
        Chimera: true,
        'Naga_(A)': true,
        'Naga_(B)': true,
        'Naga_(C)': true,
        'Naga_(D)': true,
        Scientist: true,
        Weretiger: true,
        Werecrocodile: true,
        Werepanther: true,
        Merudri: true,
        Crusader: true,
        Wyrmling: true,
        Headwalker: true,
        'Shell_Drake': true,
        Sugar_Fairy: true,
        Silverfrost: true,
        Iceplume: true
    },
    // Outfits that stand still on the floor while 'walking' (Show Floor does not scroll).
    outfiter_no_floor_move_names: {
        Hireling_Banker: true,
        Hireling_Cook: true,
        Hireling_Servant: true,
        Hireling_Steward: true,
        Hireling_Trader: true
    },

    // Outfits where only ONE addon can be worn at a time.
    outfiter_o_names: {
        Yalaharian: true
    },
    // Draw a separator line above these entries in the lists.
    // (The 'Others' section, IDs 100-199, is placed at the end of the outfit list automatically.)
    outfiter_separator: { None: true },
    outfiter_mount_separator: {},
    outfiter_creature_separator: {},
    // Display names for the female version of an outfit.
    outfiter_f_names: {
        Nobleman: 'Noblewoman',
        Retro_Nobleman: 'Retro_Noblewoman',
        Norseman: 'Norsewoman'
    }
};

/* ============================================================================ */
/*  3/5  NEW ASSETS        (was js/outfitter-new-assets.js  - MediaWiki:Outfiter-NewAssets.js) */
/* ============================================================================ */
/*
 * =============================================================================
 *  NEW CREATURES, MOUNTS AND OUTFITS                  <- add new items here
 * =============================================================================
 *  Each new item is ONE block { ... } in the list at the bottom of this file.
 *  The easiest way to make a block is the Asset Helper page
 *  (tools/asset-helper.html): it checks your sprite, previews it and writes the
 *  block for you. Step-by-step guide: docs/MAINTAINING.md
 *
 *  Rules:
 *   - Add new blocks at the END of the list, after the last "},".
 *   - Every block ends with "},". Text goes in 'single quotes'; true / false and
 *     numbers have no quotes.
 *   - id is the next free number of that type (the Asset Helper tells you). IDs are
 *     used in shared links, so never change or reuse the id of a published item.
 *   - name must match the sprite file name exactly (capital letters too) and use
 *     _ instead of spaces: name 'Example_Creature' -> base64/Creature/Example_Creature.txt
 *   - Upload the sprite file(s) BEFORE you publish the block.
 *   - A mistake here only hides the new items; everything else keeps working.
 *     The checker (npm run validate) or the Asset Helper names the problem.
 *
 *  Fields
 *   type             required  'creature', 'mount', 'outfit' (player outfit,
 *                              IDs 200+) or 'other_outfit' (NPC/monster outfit,
 *                              IDs 100-199)
 *   id               required  next free number of that type
 *   name             required  file name without .txt, e.g. 'Example_Creature'
 *   standing_frames  optional  rows of standing animation (default 1)
 *   walking_frames   optional  rows of walking animation (default 8)
 *   colourisable     optional  creature / mount: true if the sheet is 512px wide
 *                              with colour masks (default false)
 *   addons           creature: optional 'none' (default), 'addon_1', 'both' or
 *                              'one_at_a_time'
 *                    outfits:  required 'both', 'none' or 'one_at_a_time'
 *   female           outfits:  required true (has a female sprite) or false
 *   can_ride_mount   outfits:  required true (sheet has riding rows) or false
 *   female_name      optional  outfits: female display name, e.g. 'Example_Outfitwoman'
 *   separate_female_file  optional  other_outfit: female sprite is <Name>_Female.txt
 *   standing_delays_ms    optional  one delay per standing frame, e.g. [500, 100, 100]
 *   standing_delay_ms / walking_delay_ms / walking_delays_ms
 *                    optional  creature only: animation speed in milliseconds
 *   note             optional  any text (source, credits ...); not shown in the app
 *
 *  Examples with made-up names (they are comments, so nothing is added; the
 *  ids are only examples - use the next free id):
 *
 *    {
 *        type: 'creature',
 *        id: 788,
 *        name: 'Example_Creature',
 *    },
 *    {
 *        type: 'mount',
 *        id: 263,
 *        name: 'Example_Mount',
 *        colourisable: true,
 *    },
 *    {
 *        type: 'outfit',
 *        id: 236,
 *        name: 'Example_Outfit',
 *        female: true,
 *        addons: 'both',
 *        can_ride_mount: true,
 *    },
 * =============================================================================
 */
window.OutfiterNewAssets = [
    // ---- add new blocks below this line ----

    {
        type: 'outfit',
        id: 236,
        name: 'Omega_Knight',
        addons: 'both',
        female: true,
        can_ride_mount: true,
    },
    {
        type: 'creature',
        id: 788,
        name: 'Banner\'s_Nemesis',
    },
    {
        type: 'creature',
        id: 789,
        name: 'Captain_Banner',
        colourisable: true,
        addons: 'both',
    },
    {
        type: 'creature',
        id: 790,
        name: 'Giant_Rat',
    },
    {
        type: 'creature',
        id: 791,
        name: 'Greater_Greed',
        standing_frames: 8,
    },
    {
        type: 'creature',
        id: 792,
        name: 'Greed_Elemental',
        standing_frames: 8,
    },
    {
        type: 'creature',
        id: 793,
        name: 'Greed_Tentacle',
    },
    {
        type: 'creature',
        id: 794,
        name: 'Greedcarrier_Rat',
    },
    {
        type: 'creature',
        id: 795,
        name: 'Greedweaver',
        standing_frames: 8,
    },
    {
        type: 'creature',
        id: 796,
        name: 'Hoarder_Rat',
    },
    {
        type: 'creature',
        id: 797,
        name: 'Omega_Bastion',
        colourisable: true,
        addons: 'both',
    },
    {
        type: 'creature',
        id: 798,
        name: 'Omega_Battler',
        colourisable: true,
        addons: 'both',
    },
    {
        type: 'creature',
        id: 799,
        name: 'Omega_Moonbreaker',
        colourisable: true,
        addons: 'both',
    },
    {
        type: 'creature',
        id: 800,
        name: 'Onyx_Beast',
    },
    {
        type: 'creature',
        id: 801,
        name: 'Ratasha',
    },
    {
        type: 'creature',
        id: 802,
        name: 'Rattila',
    },
    {
        type: 'creature',
        id: 803,
        name: 'The_Greedking',
        standing_frames: 8,
    },
    {
        type: 'mount',
        id: 263,
        name: 'Blue_Party_Hat_Horse',
    },
    {
        type: 'mount',
        id: 264,
        name: 'Blue_Party_Hat_Tarantula',
        standing_frames: 8,
    },
    {
        type: 'mount',
        id: 265,
        name: 'Green_Party_Hat_Horse',
    },
    {
        type: 'mount',
        id: 266,
        name: 'Green_Party_Hat_Tarantula',
        standing_frames: 8,
    },
    {
        type: 'mount',
        id: 267,
        name: 'Luxury_Ratmobile',
        colourisable: true,
    },
    {
        type: 'mount',
        id: 268,
        name: 'Pink_Party_Hat_Horse',
    },
    {
        type: 'mount',
        id: 269,
        name: 'Pink_Party_Hat_Tarantula',
        standing_frames: 8,
    },
    {
        type: 'mount',
        id: 270,
        name: 'Prestigious_Ratmobile',
        colourisable: true,
    },
    {
        type: 'mount',
        id: 271,
        name: 'Red_Party_Hat_Horse',
    },
    {
        type: 'mount',
        id: 272,
        name: 'Red_Party_Hat_Tarantula',
        standing_frames: 8,
    },
    {
        type: 'mount',
        id: 273,
        name: 'Stylish_Ratmobile',
        colourisable: true,
    },
    {
        type: 'mount',
        id: 274,
        name: 'Yellow_Party_Hat_Horse',
    },
    {
        type: 'mount',
        id: 275,
        name: 'Yellow_Party_Hat_Tarantula',
        standing_frames: 8,
    },
];

/* ============================================================================ */
/*  4/5  ASSET RULES       (was js/outfitter-asset-rules.js  - MediaWiki:Outfiter-AssetRules.js) */
/* ============================================================================ */
/*
 * =============================================================================
 *  TibiaWiki Outfitter - ASSET RULES                      (program code)
 * =============================================================================
 *  Shared by the Outfitter (index.html), the Asset Helper page
 *  (tools/asset-helper.html) and the command-line tools (tools/*.js), so all of
 *  them read and check creatures, mounts and outfits in exactly the same way.
 *
 *  It does three things:
 *   1. mergeNewAssets(): adds the entries from js/outfitter-new-assets.js to the
 *      lists of js/outfitter-assets.js. A broken entry is skipped (and reported)
 *      instead of breaking the whole Outfitter.
 *   2. checkData(): finds mistakes in the lists and rules (typos, duplicates ...).
 *   3. Sprite-sheet helpers: which files an entry needs and what size its sheet
 *      must be (this mirrors how js/outfitter.js reads sheets).
 *
 *  Maintainers normally never edit this file. Written in plain ES5 so it runs in
 *  every browser and in Node.js.
 * =============================================================================
 */
(function (root, factory) {
    'use strict';
    // [standalone] Browser-only copy: always publish the rules on window, where the
    // Outfitter reads them. (The separate file also serves Node.js via module.exports;
    // here a stray global `module` on the page must not hide the rules, and `this`
    // is not used because this code now runs inside a function.)
    root.OutfiterAssetRules = factory();
}(window, function () {
    'use strict';

    var FRAME = 64; // every sprite frame is 64 x 64 pixels

    var has = function (obj, key) { return Object.prototype.hasOwnProperty.call(obj || {}, key); };

    /* --------------------------------------------------------------------- */
    /* Entry types used in js/outfitter-new-assets.js                         */
    /* --------------------------------------------------------------------- */

    // list:   array in OutfiterAssets the name is added to
    // base:   ID of the list's first element (outfit lists start at 100 / 200)
    // folder: where the sprite file lives (player outfits: Male + Female)
    var TYPES = {
        creature: { label: 'creature', list: 'outfiter_creature_names', base: 0, folder: 'Creature', kind: 'creature' },
        mount: { label: 'mount', list: 'outfiter_mount_names', base: 0, folder: 'Mount', kind: 'mount' },
        outfit: { label: 'player outfit', list: 'outfiter_names200', base: 200, folder: 'Male', femaleFolder: 'Female', kind: 'outfit' },
        other_outfit: { label: 'other outfit', list: 'outfiter_names100', base: 100, max: 199, folder: 'Other', femaleFolder: 'Other', kind: 'outfit' }
    };

    // Fields each type accepts. Anything else is reported (usually a typo).
    var COMMON_FIELDS = ['type', 'id', 'name', 'note', 'standing_frames', 'walking_frames'];
    var FIELDS = {
        creature: COMMON_FIELDS.concat(['colourisable', 'addons', 'standing_delay_ms', 'walking_delay_ms', 'standing_delays_ms', 'walking_delays_ms']),
        mount: COMMON_FIELDS.concat(['colourisable', 'standing_delays_ms']),
        outfit: COMMON_FIELDS.concat(['female', 'female_name', 'addons', 'can_ride_mount', 'standing_delays_ms']),
        other_outfit: COMMON_FIELDS.concat(['female', 'female_name', 'separate_female_file', 'addons', 'can_ride_mount', 'standing_delays_ms'])
    };
    var REQUIRED = {
        creature: ['type', 'id', 'name'],
        mount: ['type', 'id', 'name'],
        outfit: ['type', 'id', 'name', 'female', 'addons', 'can_ride_mount'],
        other_outfit: ['type', 'id', 'name', 'female', 'addons', 'can_ride_mount']
    };
    var ADDON_CHOICES = {
        creature: ['none', 'addon_1', 'both', 'one_at_a_time'],
        outfit: ['none', 'both', 'one_at_a_time'],
        other_outfit: ['none', 'both', 'one_at_a_time']
    };
    // Letters, digits and _ ( ) ' - only: these names become file names and links.
    var NAME_PATTERN = /^[A-Za-z0-9_()'\-]+$/;

    /** "Example Creature " -> "Example_Creature" (what the Asset Helper does with typed names) */
    function toAssetName(text) {
        return String(text || '').replace(/^\s+|\s+$/g, '').replace(/\s+/g, '_');
    }

    /** Readable label for messages, e.g. "creature 'Example_Creature' (ID 788)" */
    function describeEntry(entry, index) {
        var type = entry && TYPES[entry.type] ? TYPES[entry.type].label : 'entry';
        var parts = [type];
        if (entry && typeof entry.name === 'string' && entry.name) { parts.push("'" + entry.name + "'"); }
        if (entry && typeof entry.id === 'number') { parts.push('(ID ' + entry.id + ')'); }
        if (typeof index === 'number') { parts.push('- block #' + (index + 1) + ' in js/outfitter-new-assets.js'); }
        return parts.join(' ');
    }

    /* --------------------------------------------------------------------- */
    /* Reading the lists                                                      */
    /* --------------------------------------------------------------------- */

    /** Full outfit list: IDs 0-99, 100-199 and 200+ joined like the app does. */
    function allOutfits(A) {
        var list = A.outfiter_names0.slice();
        if (A.outfiter_names100.length) { list.length = 100; list = list.concat(A.outfiter_names100); }
        if (A.outfiter_names200.length) { list.length = 200; list = list.concat(A.outfiter_names200); }
        return list;
    }

    /** All names of one category, lower-cased -> ID (for duplicate checks) */
    function namesById(A, kind) {
        var map = {}, list;
        if (kind === 'outfit') { list = allOutfits(A); }
        else { list = kind === 'mount' ? A.outfiter_mount_names : A.outfiter_creature_names; }
        list.forEach(function (name, id) { if (typeof name === 'string') { map[name.toLowerCase()] = { id: id, name: name }; } });
        return map;
    }

    /** The ID a new entry of this type gets (= the next free position). */
    function nextFreeId(A, type) {
        var t = TYPES[type];
        return t ? t.base + A[t.list].length : null;
    }

    function creatureProps(A, name) {
        var p = { standing: 1, walking: 8, colourisable: false, addon1: false, addon2: false }, custom, key;
        if (has(A.outfiter_sprites_creature_standing, name)) { p.standing = A.outfiter_sprites_creature_standing[name]; }
        if (has(A.outfiter_sprites_creature_walking, name)) { p.walking = A.outfiter_sprites_creature_walking[name]; }
        custom = A.outfiter_creature_props[name] || {};
        for (key in custom) { if (has(custom, key) && custom[key] !== undefined) { p[key] = custom[key]; } }
        return p;
    }

    /**
     * Size the app expects for a sheet: { width, rows, why }.
     * kind: 'mount' | 'creature' | 'outfit'. Mirrors how js/outfitter.js reads sheets.
     */
    function expectedSheetSize(A, kind, name) {
        var standing, walking, colour, p, perFrame, noAddons, noRide, rows, why;
        if (kind === 'mount') {
            standing = has(A.outfiter_sprites_mount_standing, name) ? A.outfiter_sprites_mount_standing[name] : 1;
            walking = has(A.outfiter_sprites_mount_walking, name) ? A.outfiter_sprites_mount_walking[name] : 8;
            colour = A.outfiter_mount_colourisable[name] === true;
            return {
                width: FRAME * 4 * (colour ? 2 : 1),
                rows: standing + walking,
                why: standing + ' standing + ' + walking + ' walking frames, 1 row each' + (colour ? ', colourisable (512px wide)' : '')
            };
        }
        if (kind === 'creature') {
            p = creatureProps(A, name);
            perFrame = 1 + (p.addon1 ? 1 : 0) + (p.addon2 ? 1 : 0);
            return {
                width: FRAME * 4 * (p.colourisable ? 2 : 1),
                rows: (p.standing + p.walking) * perFrame,
                why: p.standing + ' standing + ' + p.walking + ' walking frames, ' + perFrame + ' row(s) per frame' + (p.colourisable ? ', colourisable (512px wide)' : '')
            };
        }
        noAddons = A.outfiter_a_names[name] === true;
        noRide = A.outfiter_no_ride_names[name] === true;
        perFrame = (noAddons ? 1 : 3) * (noRide ? 1 : 2);
        standing = has(A.outfiter_sprites_standing, name) ? A.outfiter_sprites_standing[name] : 1;
        walking = has(A.outfiter_sprites_walking, name) ? A.outfiter_sprites_walking[name] : 8;
        rows = (standing + walking) * perFrame;
        why = standing + ' standing + ' + walking + ' walking frames, ' + perFrame + ' rows per frame (' +
            (noAddons ? 'no addons' : 'base + 2 addons') + (noRide ? ', no riding rows' : ', x2 for riding') + ')';
        if (A.outfiter_4096h[name] === true) {
            // rows 64+ continue in a second block to the right
            return { width: FRAME * 8 * Math.ceil(rows / 64), rows: Math.min(rows, 64), why: why + ', split into blocks of 64 rows' };
        }
        return { width: FRAME * 8, rows: rows, why: why };
    }

    /** Every sprite file the app may download: [{ folder, name, kind, id, list, sheetOf }] */
    function expectedFiles(A) {
        var files = [];
        // mount #0 and creature #0 are "None": the app never downloads a file for them
        A.outfiter_mount_names.forEach(function (name, id) { if (id > 0) { files.push({ folder: 'Mount', name: name, kind: 'mount', id: id, list: 'outfiter_mount_names' }); } });
        A.outfiter_creature_names.forEach(function (name, id) { if (id > 0) { files.push({ folder: 'Creature', name: name, kind: 'creature', id: id, list: 'outfiter_creature_names' }); } });
        allOutfits(A).forEach(function (name, id) {
            var other, list, female;
            if (name === undefined) { return; }
            other = id >= 100 && id < 200;
            list = id < 100 ? 'outfiter_names0' : (other ? 'outfiter_names100' : 'outfiter_names200');
            files.push({ folder: other ? 'Other' : 'Male', name: name, kind: 'outfit', id: id, list: list });
            if (A.outfiter_u_names[name] !== true) {
                female = name + (A.outfiter_f_suffix_inames[name] === true ? '_Female' : '');
                if (!(other && female === name)) {
                    files.push({ folder: other ? 'Other' : 'Female', name: female, sheetOf: name, kind: 'outfit', id: id, list: list });
                }
            }
        });
        return files;
    }

    /**
     * Compare a sheet's real size with what the rules need.
     * Returns null when it fits, or { level: 'error' | 'warning', message }.
     */
    function compareSheetSize(A, kind, name, width, height) {
        var exp = expectedSheetSize(A, kind, name), rows = height / FRAME,
            where = {
                mount: 'its standing/walking frame counts',
                creature: 'its standing/walking frames or addon / colour settings',
                outfit: 'its standing/walking frames or addon / riding settings'
            }[kind];
        if (width % FRAME || height % FRAME) {
            return { level: 'error', message: width + 'x' + height + 'px is not a multiple of ' + FRAME + 'px (each frame is 64 x 64)' };
        }
        if (width !== exp.width) {
            return { level: 'error', message: 'the sheet is ' + width + 'px wide but should be ' + exp.width + 'px (' + exp.why + ')' };
        }
        if (rows < exp.rows) {
            return { level: 'error', message: 'the sheet has ' + rows + ' rows of 64px but the rules need ' + exp.rows + ' (' + exp.why + '). Missing rows show as blank frames - check ' + where + '.' };
        }
        if (rows > exp.rows) {
            return { level: 'warning', message: 'the sheet has ' + rows + ' rows but the rules only use ' + exp.rows + ' (' + exp.why + '). Some frames are never shown - check ' + where + '.' };
        }
        return null;
    }

    /**
     * Read a sprite file (<pre id="Name">data:image/png;base64,...</pre>).
     * Accepts the same variations as the Outfitter always did: id in any letter case and
     * with spaces instead of underscores, line breaks inside the data.
     * Returns { dataUri, base64 } or { error } with a plain-language reason.
     */
    function parseSpriteFile(text, name) {
        var pattern = /<pre id="([^"]*)">([\s\S]*?)<\/pre>/gi, match, wanted = String(name).replace(/ /g, '_').toLowerCase(),
            found = null, ids = [], uri, b64;
        text = String(text || '');
        while ((match = pattern.exec(text)) !== null) {
            ids.push(match[1]);
            if (match[1].replace(/ /g, '_').toLowerCase() === wanted) { found = match; break; }
        }
        if (!found) {
            return { error: ids.length ?
                'the file contains <pre id="' + ids[0] + '"> but it must be <pre id="' + name + '">' :
                'the file must look like <pre id="' + name + '">data:image/png;base64,...</pre>' };
        }
        uri = found[2].replace(/\s+/g, '');
        if (uri.indexOf('data:image/png;base64,') !== 0) {
            return { error: 'the image data must start with data:image/png;base64, (only PNG images are supported)' };
        }
        b64 = uri.slice('data:image/png;base64,'.length);
        if (!b64 || !/^[A-Za-z0-9+\/]*={0,2}$/.test(b64) || b64.length % 4 !== 0) {
            return { error: 'the base64 text contains invalid characters or is cut off' };
        }
        return { dataUri: uri, base64: b64 };
    }

    /** Text of a sprite file for a PNG given as base64 (same layout as the existing files). */
    function makeSpriteFile(name, base64) {
        return '<pre id="' + name + '">data:image/png;base64,' + base64 + '</pre>\n[[Category:Outfiter]]';
    }

    /* --------------------------------------------------------------------- */
    /* New entries (js/outfitter-new-assets.js)                               */
    /* --------------------------------------------------------------------- */

    var isCount = function (v) { return typeof v === 'number' && v >= 0 && Math.floor(v) === v; };
    var isDelays = function (v) {
        return Object.prototype.toString.call(v) === '[object Array]' && v.length > 0 &&
            v.every(function (d) { return typeof d === 'number' && d > 0; });
    };

    /** Problems with one entry's fields (before looking at the lists). Returns messages. */
    function checkEntryFields(entry) {
        var problems = [], t, key, standing, walking, required;
        if (!entry || typeof entry !== 'object' || Object.prototype.toString.call(entry) === '[object Array]') {
            return ['is not a { ... } block'];
        }
        t = entry.type;
        if (!has(TYPES, t)) {
            return ["type must be 'creature', 'mount', 'outfit' or 'other_outfit' (found " + JSON.stringify(t) + ')'];
        }
        required = REQUIRED[t];
        required.forEach(function (field) {
            if (!has(entry, field)) { problems.push("is missing the required field '" + field + "'"); }
        });
        for (key in entry) {
            if (has(entry, key) && FIELDS[t].indexOf(key) === -1) {
                problems.push("has the field '" + key + "', which is not used for a " + TYPES[t].label + ' (allowed: ' + FIELDS[t].join(', ') + ')');
            }
        }
        if (has(entry, 'id') && !(typeof entry.id === 'number' && Math.floor(entry.id) === entry.id && entry.id > 0)) {
            problems.push('id must be a whole number (the Asset Helper shows the next free ID)');
        }
        if (has(entry, 'name')) {
            if (typeof entry.name !== 'string' || !entry.name) { problems.push('name must be text in quotes'); }
            else if (/\s/.test(entry.name)) { problems.push("name contains a space - use underscores, e.g. '" + toAssetName(entry.name) + "'"); }
            else if (!NAME_PATTERN.test(entry.name)) { problems.push("name may only contain letters, digits and _ ( ) ' -"); }
            else if (entry.name.toLowerCase() === 'none') { problems.push("'None' is reserved"); }
        }
        ['standing_frames', 'walking_frames'].forEach(function (field) {
            if (has(entry, field) && !isCount(entry[field])) { problems.push(field + ' must be a whole number (0 or more)'); }
        });
        standing = has(entry, 'standing_frames') ? entry.standing_frames : 1;
        walking = has(entry, 'walking_frames') ? entry.walking_frames : 8;
        if (isCount(standing) && isCount(walking) && standing + walking === 0) { problems.push('needs at least one frame (standing_frames + walking_frames is 0)'); }
        ['colourisable', 'female', 'can_ride_mount', 'separate_female_file'].forEach(function (field) {
            if (has(entry, field) && typeof entry[field] !== 'boolean') { problems.push(field + ' must be true or false (without quotes)'); }
        });
        if (has(entry, 'addons') && ADDON_CHOICES[t] && ADDON_CHOICES[t].indexOf(entry.addons) === -1) {
            problems.push("addons must be one of '" + ADDON_CHOICES[t].join("', '") + "'");
        }
        if (has(entry, 'female_name') && !(typeof entry.female_name === 'string' && NAME_PATTERN.test(entry.female_name))) {
            problems.push("female_name must be a name like 'Noblewoman' (letters, digits and _ ( ) ' -)");
        }
        if (has(entry, 'female_name') && entry.female === false) { problems.push('female_name is set but female is false'); }
        if (has(entry, 'separate_female_file') && entry.female === false) { problems.push('separate_female_file is set but female is false'); }
        ['standing_delay_ms', 'walking_delay_ms'].forEach(function (field) {
            if (has(entry, field) && !(typeof entry[field] === 'number' && entry[field] > 0)) { problems.push(field + ' must be a number of milliseconds, e.g. 100'); }
        });
        ['standing_delays_ms', 'walking_delays_ms'].forEach(function (field) {
            if (has(entry, field) && !isDelays(entry[field])) { problems.push(field + ' must be a list of milliseconds, e.g. [100, 100, 200]'); }
        });
        if (isDelays(entry.standing_delays_ms) && entry.standing_delays_ms.length !== standing) {
            problems.push('standing_delays_ms lists ' + entry.standing_delays_ms.length + ' delays but standing_frames is ' + standing);
        }
        if (isDelays(entry.walking_delays_ms) && entry.walking_delays_ms.length !== walking) {
            problems.push('walking_delays_ms lists ' + entry.walking_delays_ms.length + ' delays but walking_frames is ' + walking);
        }
        if (t === 'outfit' && typeof entry.id === 'number' && entry.id < 200) {
            problems.push('player outfits use IDs from 200 (IDs below 100 are old outfits; 100-199 are other outfits)');
        }
        if (t === 'other_outfit' && typeof entry.id === 'number' && (entry.id < 100 || entry.id > 199)) {
            problems.push('other outfits use IDs 100-199');
        }
        return problems;
    }

    /** Write an accepted entry into the lists and rule tables of A. */
    function applyEntry(A, entry) {
        var t = entry.type, name = entry.name,
            standing = has(entry, 'standing_frames') ? entry.standing_frames : 1,
            walking = has(entry, 'walking_frames') ? entry.walking_frames : 8,
            props;
        A[TYPES[t].list].push(name);
        if (t === 'creature') {
            props = { standing: standing, walking: walking };
            if (entry.colourisable) { props.colourisable = true; }
            if (entry.addons === 'addon_1') { props.addon1 = true; }
            if (entry.addons === 'both' || entry.addons === 'one_at_a_time') { props.addon1 = true; props.addon2 = true; }
            if (entry.addons === 'one_at_a_time') { props.exclusive_addons = true; }
            if (has(entry, 'standing_delay_ms')) { props.standing_delay = entry.standing_delay_ms; }
            if (has(entry, 'walking_delay_ms')) { props.walking_delay = entry.walking_delay_ms; }
            if (has(entry, 'standing_delays_ms')) { props.standing_delays = entry.standing_delays_ms.slice(); }
            if (has(entry, 'walking_delays_ms')) { props.walking_delays = entry.walking_delays_ms.slice(); }
            A.outfiter_creature_props[name] = props;
            return;
        }
        if (t === 'mount') {
            if (standing !== 1) { A.outfiter_sprites_mount_standing[name] = standing; }
            if (walking !== 8) { A.outfiter_sprites_mount_walking[name] = walking; }
            if (entry.colourisable) { A.outfiter_mount_colourisable[name] = true; }
            if (has(entry, 'standing_delays_ms')) { A.outfiter_special_delays_mount_standing[name] = entry.standing_delays_ms.slice(); }
            return;
        }
        // player outfit / other outfit
        if (standing !== 1) { A.outfiter_sprites_standing[name] = standing; }
        if (walking !== 8) { A.outfiter_sprites_walking[name] = walking; }
        if (has(entry, 'standing_delays_ms')) { A.outfiter_special_delays_standing[name] = entry.standing_delays_ms.slice(); }
        if (entry.female === false) { A.outfiter_u_names[name] = true; }
        if (entry.female_name) { A.outfiter_f_names[name] = entry.female_name; }
        if (entry.separate_female_file) { A.outfiter_f_suffix_inames[name] = true; }
        if (entry.addons === 'none') { A.outfiter_a_names[name] = true; }
        if (entry.addons === 'one_at_a_time') { A.outfiter_o_names[name] = true; }
        if (entry.can_ride_mount === false) {
            // outfits that cannot ride have no riding rows in their sheet
            A.outfiter_m_names[name] = true;
            A.outfiter_no_ride_names[name] = true;
        }
    }

    /**
     * Add the entries of js/outfitter-new-assets.js to A (modifies A).
     * Entries are added per type in ID order. A broken entry is skipped and reported;
     * everything else keeps working.
     * options.inFile === false: the entries are not in the file yet (Asset Helper), so
     * messages do not mention their block number.
     * Returns { added: [{ type, id, name }], problems: [{ level, index, entry, message }] }.
     */
    function mergeNewAssets(A, entries, options) {
        var added = [], problems = [], byType = {}, type,
            inFile = !(options && options.inFile === false),
            skipped = inFile ? ' This entry was skipped.' : '',
            label = function (entry, index) { return describeEntry(entry, inFile ? index : undefined); };
        if (entries === null || entries === undefined) { return { added: added, problems: problems }; }
        if (Object.prototype.toString.call(entries) !== '[object Array]') {
            problems.push({ level: 'error', index: null, entry: null, message: 'window.OutfiterNewAssets must be a list: [ ... ]' });
            return { added: added, problems: problems };
        }
        entries.forEach(function (entry, index) {
            var fieldProblems = checkEntryFields(entry);
            if (fieldProblems.length) {
                fieldProblems.forEach(function (p) {
                    problems.push({ level: 'error', index: index, entry: entry, message: label(entry, index) + ' ' + p + '.' + skipped });
                });
                return;
            }
            (byType[entry.type] = byType[entry.type] || []).push({ entry: entry, index: index });
        });
        for (type in byType) {
            if (has(byType, type)) {
                byType[type].sort(function (a, b) { return a.entry.id - b.entry.id; });
                byType[type].forEach(function (item) {
                    var entry = item.entry, t = TYPES[type], expected = nextFreeId(A, type),
                        existing = namesById(A, t.kind)[entry.name.toLowerCase()],
                        text = label(entry, item.index), reason = null;
                    if (entry.id < expected) {
                        reason = 'uses ID ' + entry.id + ', which already belongs to ' + t.label + " '" +
                            (t.kind === 'outfit' ? allOutfits(A)[entry.id] : A[t.list][entry.id]) + "'. The next free ID is " + expected + '.';
                    } else if (entry.id > expected) {
                        reason = 'uses ID ' + entry.id + ' but the next free ID is ' + expected +
                            '. IDs must follow each other without gaps' +
                            (added.length || problems.length ? ' (if an entry before it was skipped, fix that one first).' : '.');
                    } else if (has(t, 'max') && entry.id > t.max) {
                        reason = 'cannot be added: the list of other outfits is full (IDs 100-199). Add it as a player outfit instead.';
                    } else if (existing) {
                        reason = "has the same name as existing " + t.label + " '" + existing.name + "' (ID " + existing.id + '). Names must be unique within a category.';
                    }
                    if (reason) {
                        problems.push({ level: 'error', index: item.index, entry: entry, message: text + ' ' + reason + skipped });
                        return;
                    }
                    applyEntry(A, entry);
                    added.push({ type: type, id: entry.id, name: entry.name });
                });
            }
        }
        return { added: added, problems: problems };
    }

    /** Sprite files one entry needs: [{ folder, name, path, female }] */
    function filesForEntry(entry) {
        var t = TYPES[entry.type], files = [{ folder: t.folder, name: entry.name, female: false }];
        if (t.femaleFolder && entry.female) {
            if (entry.type === 'outfit') { files.push({ folder: t.femaleFolder, name: entry.name, female: true }); }
            else if (entry.separate_female_file) { files.push({ folder: t.femaleFolder, name: entry.name + '_Female', female: true }); }
        }
        files.forEach(function (f) { f.path = 'base64/' + f.folder + '/' + f.name + '.txt'; });
        return files;
    }

    // rows per frame of a creature sheet for each addons choice
    var ADDON_ROWS = { none: 1, addon_1: 2, both: 3, one_at_a_time: 3 };

    /**
     * Suggest a layout from the sheet size (used by the Asset Helper and tools/add-asset.js).
     * For a creature, `addons` (if known) says how many rows each frame has.
     * Returns { fields: { standing_frames, walking_frames, colourisable?, addons?, can_ride_mount? },
     *           found: true|false, message }. The user should confirm it in the preview.
     */
    function guessLayout(type, width, height, addons) {
        var rows = height / FRAME, fields = {}, combos = [], found = null, i, perFrame, frames;
        if (width % FRAME || height % FRAME || !rows) {
            return { fields: fields, found: false, message: 'the sheet is ' + width + ' x ' + height + 'px, which is not made of 64 x 64 frames' };
        }
        if (type === 'creature' || type === 'mount') {
            fields.colourisable = width === FRAME * 8;
            addons = type === 'creature' && has(ADDON_ROWS, addons) ? addons : 'none';
            perFrame = ADDON_ROWS[addons];
            frames = rows / perFrame;
            if (frames % 1) {
                return {
                    fields: fields,
                    found: false,
                    message: 'the sheet has ' + rows + ' rows, which cannot be split into frames of ' + perFrame + ' rows (base + addons)'
                };
            }
            if (frames === 9) { fields.standing_frames = 1; fields.walking_frames = 8; }
            else if (frames === 16) { fields.standing_frames = 8; fields.walking_frames = 8; }
            else if (frames < 9) { fields.standing_frames = 0; fields.walking_frames = frames; }
            else { fields.standing_frames = frames - 8; fields.walking_frames = 8; }
            if (type === 'creature') { fields.addons = addons; }
            return {
                fields: fields,
                found: true,
                message: rows + ' rows = ' + fields.standing_frames + ' standing + ' + fields.walking_frames + ' walking frames' +
                    (perFrame > 1 ? ' of ' + perFrame + ' rows each (base + addons)' : '') +
                    (fields.colourisable ? ', with colour masks' : '') + (type === 'creature' && perFrame === 1 ? ', no addons' : '')
            };
        }
        [[1, 8], [8, 8]].forEach(function (frames) {
            [['both', true], ['both', false], ['none', true], ['none', false]].forEach(function (c) {
                combos.push({ standing: frames[0], walking: frames[1], addons: c[0], ride: c[1] });
            });
        });
        for (i = 0; i < combos.length && !found; i++) {
            if ((combos[i].standing + combos[i].walking) * (combos[i].addons === 'none' ? 1 : 3) * (combos[i].ride ? 2 : 1) === rows) { found = combos[i]; }
        }
        if (!found) {
            return { fields: fields, found: false, message: 'the sheet has ' + rows + ' rows, which is not a usual outfit layout' };
        }
        fields.standing_frames = found.standing;
        fields.walking_frames = found.walking;
        fields.addons = found.addons;
        fields.can_ride_mount = found.ride;
        return {
            fields: fields,
            found: true,
            message: rows + ' rows = ' + found.standing + ' standing + ' + found.walking + ' walking frames, ' +
                (found.addons === 'none' ? 'no addons' : 'base + 2 addon rows') + (found.ride ? ', with riding rows' : ', without riding rows')
        };
    }

    /** The entry as text, ready to paste into js/outfitter-new-assets.js */
    function formatEntry(entry) {
        var order = ['type', 'id', 'name', 'standing_frames', 'walking_frames', 'colourisable', 'addons', 'female', 'female_name',
                'separate_female_file', 'can_ride_mount', 'standing_delay_ms', 'walking_delay_ms', 'standing_delays_ms', 'walking_delays_ms', 'note'],
            lines = [];
        order.forEach(function (key) {
            if (has(entry, key) && entry[key] !== undefined) {
                lines.push('        ' + key + ': ' + (typeof entry[key] === 'string' ? "'" + entry[key].replace(/\\/g, '\\\\').replace(/'/g, "\\'") + "'" : JSON.stringify(entry[key])) + ',');
            }
        });
        return '    {\n' + lines.join('\n') + '\n    },';
    }

    /* --------------------------------------------------------------------- */
    /* Checking the whole collection                                          */
    /* --------------------------------------------------------------------- */

    /** Mistakes in the lists and rule tables. Returns { errors: [], warnings: [] }. */
    function checkData(A) {
        var errors = [], warnings = [], i,
            LISTS = ['outfiter_mount_names', 'outfiter_creature_names', 'outfiter_names0', 'outfiter_names100', 'outfiter_names200'],
            RULES, PROP_KEYS, outfitNames, mountNames, creatureNames, rule, key, names, type, value, k, v, p, lowerSeen;
        for (i = 0; i < LISTS.length; i++) {
            if (Object.prototype.toString.call(A[LISTS[i]]) !== '[object Array]') {
                errors.push(LISTS[i] + ' is missing or is not a list [ ... ]');
                return { errors: errors, warnings: warnings };
            }
        }
        LISTS.forEach(function (list) {
            var seen = {};
            A[list].forEach(function (name, id) {
                if (typeof name !== 'string' || name === '') { errors.push(list + ': entry #' + id + ' is not a name (check for an extra comma)'); return; }
                if (/\s/.test(name)) { errors.push(list + ": '" + name + "' contains a space - use underscores (_) instead"); }
                if (/[\\\/:*?"<>|]/.test(name)) { errors.push(list + ": '" + name + "' contains a character that is not allowed in file names"); }
                if (has(seen, name)) { errors.push(list + ": '" + name + "' is listed twice (IDs " + seen[name] + ' and ' + id + ') - remove the newer one'); }
                seen[name] = id;
            });
        });
        // names that differ only in capital letters would need two files GitHub Pages treats as different
        [['mount', A.outfiter_mount_names], ['creature', A.outfiter_creature_names], ['outfit', allOutfits(A)]].forEach(function (pair) {
            lowerSeen = {};
            pair[1].forEach(function (name, id) {
                var low;
                if (typeof name !== 'string') { return; }
                low = name.toLowerCase();
                if (has(lowerSeen, low) && lowerSeen[low].name !== name) {
                    errors.push(pair[0] + " names '" + lowerSeen[low].name + "' (ID " + lowerSeen[low].id + ") and '" + name + "' (ID " + id + ') differ only in capital letters');
                }
                lowerSeen[low] = { name: name, id: id };
            });
        });
        if (A.outfiter_mount_names[0] !== 'None') { errors.push("outfiter_mount_names must start with 'None' (ID 0)"); }
        if (A.outfiter_creature_names[0] !== 'None') { errors.push("outfiter_creature_names must start with 'None' (ID 0)"); }
        if (A.outfiter_names100[5] !== 'None') { errors.push("outfiter_names100 must keep 'None' at ID 105"); }
        if (A.outfiter_names0.length > 100) { errors.push('outfiter_names0 has ' + A.outfiter_names0.length + ' entries; the limit is 100'); }
        if (A.outfiter_names100.length > 100) { errors.push('outfiter_names100 has ' + A.outfiter_names100.length + ' entries; the limit is 100'); }

        outfitNames = {}; allOutfits(A).forEach(function (n) { if (n) { outfitNames[n] = true; } });
        mountNames = {}; A.outfiter_mount_names.forEach(function (n) { mountNames[n] = true; });
        creatureNames = {}; A.outfiter_creature_names.forEach(function (n) { creatureNames[n] = true; });
        RULES = {
            outfiter_sprites_standing: [outfitNames, 'count'], outfiter_sprites_walking: [outfitNames, 'count'],
            outfiter_special_delays_standing: [outfitNames, 'delays'], outfiter_special_delays_moving: [outfitNames, 'delays'],
            outfiter_pingpong_animation: [outfitNames, 'flag'], outfiter_4096h: [outfitNames, 'flag'],
            outfiter_f_suffix_inames: [outfitNames, 'flag'], outfiter_u_names: [outfitNames, 'flag'], outfiter_m_names: [outfitNames, 'flag'],
            outfiter_a_names: [outfitNames, 'flag'], outfiter_no_ride_names: [outfitNames, 'flag'], outfiter_no_floor_move_names: [outfitNames, 'flag'],
            outfiter_o_names: [outfitNames, 'flag'], outfiter_separator: [outfitNames, 'flag'], outfiter_f_names: [outfitNames, 'text'],
            outfiter_sprites_creature_standing: [creatureNames, 'count'], outfiter_sprites_creature_walking: [creatureNames, 'count'],
            outfiter_creature_props: [creatureNames, 'props'], outfiter_creature_separator: [creatureNames, 'flag'],
            outfiter_sprites_mount_standing: [mountNames, 'count'], outfiter_sprites_mount_walking: [mountNames, 'count'],
            outfiter_mount_colourisable: [mountNames, 'flag'], outfiter_special_delays_mount_standing: [mountNames, 'delays'],
            outfiter_mount_separator: [mountNames, 'flag']
        };
        PROP_KEYS = ['standing', 'walking', 'standing_delay', 'walking_delay', 'standing_delays', 'walking_delays', 'colourisable', 'addon1', 'addon2', 'exclusive_addons'];
        for (rule in RULES) {
            if (!has(RULES, rule)) { continue; }
            names = RULES[rule][0]; type = RULES[rule][1];
            if (A[rule] === null || typeof A[rule] !== 'object') { errors.push(rule + ' is missing - it must be { } even when empty'); continue; }
            for (key in A[rule]) {
                if (!has(A[rule], key)) { continue; }
                value = A[rule][key];
                if (!has(names, key)) { errors.push(rule + ": '" + key + "' does not match any name in the list (check spelling and capital letters)"); continue; }
                if (type === 'count' && !isCount(value)) { errors.push(rule + ": '" + key + "' must be a whole number, found " + JSON.stringify(value)); }
                if (type === 'flag' && value !== true) { errors.push(rule + ": '" + key + "' must be true"); }
                if (type === 'text' && typeof value !== 'string') { errors.push(rule + ": '" + key + "' must be a name in quotes"); }
                if (type === 'delays' && !isDelays(value)) { errors.push(rule + ": '" + key + "' must be a list of milliseconds, e.g. [100, 100, 200]"); }
                if (type === 'props') {
                    for (k in value || {}) {
                        if (!has(value, k)) { continue; }
                        v = value[k];
                        if (PROP_KEYS.indexOf(k) === -1) { errors.push("outfiter_creature_props: '" + key + "' has unknown setting '" + k + "' (allowed: " + PROP_KEYS.join(', ') + ')'); }
                        else if ((k === 'standing' || k === 'walking') && !isCount(v)) { errors.push("outfiter_creature_props: '" + key + "'." + k + ' must be a whole number'); }
                        else if (/_delays$/.test(k) && !isDelays(v)) { errors.push("outfiter_creature_props: '" + key + "'." + k + ' must be a list of milliseconds'); }
                        else if (/_delay$/.test(k) && !(typeof v === 'number' && v > 0)) { errors.push("outfiter_creature_props: '" + key + "'." + k + ' must be a number of milliseconds'); }
                        else if (['colourisable', 'addon1', 'addon2', 'exclusive_addons'].indexOf(k) !== -1 && typeof v !== 'boolean') { errors.push("outfiter_creature_props: '" + key + "'." + k + ' must be true or false'); }
                    }
                    p = creatureProps(A, key);
                    if (p.standing + p.walking === 0) { errors.push("outfiter_creature_props: '" + key + "' has 0 standing and 0 walking frames"); }
                }
            }
        }
        for (key in A.outfiter_special_delays_mount_standing || {}) {
            if (has(A.outfiter_special_delays_mount_standing, key) && isDelays(A.outfiter_special_delays_mount_standing[key])) {
                k = has(A.outfiter_sprites_mount_standing, key) ? A.outfiter_sprites_mount_standing[key] : 1;
                if (A.outfiter_special_delays_mount_standing[key].length !== k) {
                    warnings.push("outfiter_special_delays_mount_standing: '" + key + "' lists " + A.outfiter_special_delays_mount_standing[key].length + ' delays but has ' + k + ' standing frames');
                }
            }
        }
        return { errors: errors, warnings: warnings };
    }

    return {
        FRAME: FRAME,
        TYPES: TYPES,
        FIELDS: FIELDS,
        REQUIRED: REQUIRED,
        ADDON_CHOICES: ADDON_CHOICES,
        toAssetName: toAssetName,
        describeEntry: describeEntry,
        allOutfits: allOutfits,
        namesById: namesById,
        nextFreeId: nextFreeId,
        creatureProps: creatureProps,
        expectedSheetSize: expectedSheetSize,
        expectedFiles: expectedFiles,
        compareSheetSize: compareSheetSize,
        parseSpriteFile: parseSpriteFile,
        makeSpriteFile: makeSpriteFile,
        checkEntryFields: checkEntryFields,
        mergeNewAssets: mergeNewAssets,
        filesForEntry: filesForEntry,
        guessLayout: guessLayout,
        formatEntry: formatEntry,
        checkData: checkData
    };
}));

/* ============================================================================ */
/*  4b/5 PNG DECODER       (js/outfitter-png.js - [standalone] added 2026-12-13) */
/* ============================================================================ */
/*
 * =============================================================================
 *  TibiaWiki Outfitter - PNG DECODER                       (program code)
 * =============================================================================
 *  Decodes a sprite sheet's PNG into exact RGBA pixels without a canvas.
 *
 *  Why: the Outfitter finds the transparent background (magenta 255,0,255) and
 *  the colour template (pure yellow, red, green, blue) by exact pixel values.
 *  Browsers with canvas fingerprinting protection (Brave by default, Firefox and
 *  Safari privacy modes) change a few pixels read back with getImageData by one
 *  unit or so, which left pink specks and uncoloured pixels in the picture.
 *  Genuine sprite colours lie as close as one unit to those key colours, so a
 *  tolerance cannot fix it; reading the PNG itself can.
 *
 *  Supports what the sprite sheets use: non-interlaced PNG, 8-bit RGB / RGBA /
 *  grey / grey+alpha, and palette images of 1, 2, 4 or 8 bits (with tRNS).
 *  Anything else is rejected, and the Outfitter then falls back to the canvas.
 *  Needs DecompressionStream (Chrome 80, Firefox 113, Safari 16.4 and later).
 *  Plain ES5 plus Promises.
 * =============================================================================
 */
(function (root, factory) {
    'use strict';
    // [standalone] Browser-only copy: always publish the decoder on window, where the
    // Outfitter reads it (see the same note in part 4).
    root.OutfiterPng = factory();
}(window, function () {
    'use strict';

    var SIGNATURE = [137, 80, 78, 71, 13, 10, 26, 10];

    var supported = function () {
        return typeof DecompressionStream === 'function' && typeof Response === 'function' &&
            typeof Blob === 'function' && typeof Promise === 'function' && typeof Uint8Array === 'function';
    };

    var fromBase64 = function (b64) {
        var bin = atob(String(b64).replace(/\s+/g, '')), n = bin.length, out = new Uint8Array(n), i;
        for (i = 0; i < n; i++) { out[i] = bin.charCodeAt(i); }
        return out;
    };

    var u32 = function (b, p) { return ((b[p] << 24) >>> 0) + (b[p + 1] << 16) + (b[p + 2] << 8) + b[p + 3]; };

    // chunks -> { width, height, bitDepth, colorType, palette, trns, idat }
    var parse = function (bytes) {
        var p = 8, i, length, type, info = { palette: null, trns: null, idat: [] }, size = 0, idat, o;
        for (i = 0; i < 8; i++) { if (bytes[i] !== SIGNATURE[i]) { throw new Error('not a PNG'); } }
        while (p + 8 <= bytes.length) {
            length = u32(bytes, p);
            type = String.fromCharCode(bytes[p + 4], bytes[p + 5], bytes[p + 6], bytes[p + 7]);
            if (p + 12 + length > bytes.length) { throw new Error('truncated PNG'); }
            if (type === 'IHDR') {
                info.width = u32(bytes, p + 8);
                info.height = u32(bytes, p + 12);
                info.bitDepth = bytes[p + 16];
                info.colorType = bytes[p + 17];
                if (bytes[p + 18] !== 0 || bytes[p + 19] !== 0) { throw new Error('unsupported PNG compression or filter method'); }
                if (bytes[p + 20] !== 0) { throw new Error('interlaced PNG not supported'); }
            } else if (type === 'PLTE') {
                info.palette = bytes.subarray(p + 8, p + 8 + length);
            } else if (type === 'tRNS') {
                info.trns = bytes.subarray(p + 8, p + 8 + length);
            } else if (type === 'IDAT') {
                info.idat.push(bytes.subarray(p + 8, p + 8 + length));
                size += length;
            } else if (type === 'IEND') {
                break;
            }
            p += 12 + length;
        }
        if (!info.width || !info.height || !info.idat.length) { throw new Error('PNG without image data'); }
        idat = new Uint8Array(size);
        for (i = 0, o = 0; i < info.idat.length; i++) { idat.set(info.idat[i], o); o += info.idat[i].length; }
        info.idat = idat;
        return info;
    };

    var CHANNELS = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 };

    var layout = function (info) {
        var channels = CHANNELS[info.colorType], bits;
        if (!channels) { throw new Error('unsupported PNG colour type ' + info.colorType); }
        if (info.colorType === 3 ? [1, 2, 4, 8].indexOf(info.bitDepth) < 0 : info.bitDepth !== 8) {
            throw new Error('unsupported PNG bit depth ' + info.bitDepth);
        }
        if (info.colorType === 3 && !info.palette) { throw new Error('palette PNG without PLTE'); }
        bits = channels * info.bitDepth;
        return { stride: Math.ceil(info.width * bits / 8), bpp: Math.max(1, bits >> 3) };
    };

    // undo the per-row filters (PNG spec 9.2): returns the raw scanlines without filter bytes
    var unfilter = function (data, height, stride, bpp) {
        var out = new Uint8Array(height * stride), y, x, f, src, row, prev, a, b, c, pa, pb, pc, pr;
        for (y = 0; y < height; y++) {
            src = y * (stride + 1);
            if (src + 1 + stride > data.length) { throw new Error('PNG image data too short'); }
            f = data[src];
            row = y * stride;
            prev = row - stride;
            for (x = 0; x < stride; x++) {
                a = x >= bpp ? out[row + x - bpp] : 0;
                b = y > 0 ? out[prev + x] : 0;
                c = y > 0 && x >= bpp ? out[prev + x - bpp] : 0;
                if (f === 0) { pr = 0; }
                else if (f === 1) { pr = a; }
                else if (f === 2) { pr = b; }
                else if (f === 3) { pr = (a + b) >> 1; }
                else if (f === 4) {
                    pa = Math.abs(b - c); pb = Math.abs(a - c); pc = Math.abs(a + b - 2 * c);
                    pr = pa <= pb && pa <= pc ? a : (pb <= pc ? b : c);
                } else { throw new Error('bad PNG filter type ' + f); }
                out[row + x] = (data[src + 1 + x] + pr) & 255;
            }
        }
        return out;
    };

    var toRgba = function (info, raw, stride) {
        var w = info.width, h = info.height, out = new Uint8ClampedArray(w * h * 4), x, y, i, o = 0, row, v,
            pal = info.palette, trns = info.trns, depth = info.bitDepth, ct = info.colorType, mask = (1 << depth) - 1,
            per = 8 / depth, tr = -1, tg = -1, tb = -1;
        if (trns && ct === 0 && trns.length >= 2) { tr = (trns[0] << 8) | trns[1]; }
        if (trns && ct === 2 && trns.length >= 6) { tr = (trns[0] << 8) | trns[1]; tg = (trns[2] << 8) | trns[3]; tb = (trns[4] << 8) | trns[5]; }
        for (y = 0; y < h; y++) {
            row = y * stride;
            for (x = 0; x < w; x++, o += 4) {
                if (ct === 3) {
                    v = depth === 8 ? raw[row + x] : (raw[row + Math.floor(x / per)] >> (8 - depth * (x % per + 1))) & mask;
                    out[o] = pal[v * 3]; out[o + 1] = pal[v * 3 + 1]; out[o + 2] = pal[v * 3 + 2];
                    out[o + 3] = trns && v < trns.length ? trns[v] : 255;
                } else if (ct === 6) {
                    i = row + x * 4;
                    out[o] = raw[i]; out[o + 1] = raw[i + 1]; out[o + 2] = raw[i + 2]; out[o + 3] = raw[i + 3];
                } else if (ct === 2) {
                    i = row + x * 3;
                    out[o] = raw[i]; out[o + 1] = raw[i + 1]; out[o + 2] = raw[i + 2];
                    out[o + 3] = raw[i] === tr && raw[i + 1] === tg && raw[i + 2] === tb ? 0 : 255;
                } else if (ct === 4) {
                    i = row + x * 2;
                    out[o] = out[o + 1] = out[o + 2] = raw[i]; out[o + 3] = raw[i + 1];
                } else {
                    out[o] = out[o + 1] = out[o + 2] = raw[row + x];
                    out[o + 3] = raw[row + x] === tr ? 0 : 255;
                }
            }
        }
        return out;
    };

    var inflate = function (bytes) {
        var stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate'));
        return new Response(stream).arrayBuffer().then(function (buffer) { return new Uint8Array(buffer); });
    };

    /** PNG bytes (Uint8Array) -> Promise of { width, height, data: Uint8ClampedArray (RGBA) } */
    var decode = function (bytes) {
        var info, lay;
        try {
            if (!supported()) { throw new Error('DecompressionStream is not available'); }
            info = parse(bytes);
            lay = layout(info);
        } catch (e) { return Promise.reject(e); }
        return inflate(info.idat).then(function (data) {
            return { width: info.width, height: info.height, data: toRgba(info, unfilter(data, info.height, lay.stride, lay.bpp), lay.stride) };
        });
    };

    /** base64 PNG (as in the sprite files) -> Promise of { width, height, data } */
    var decodeBase64 = function (b64) {
        try { return decode(fromBase64(b64)); } catch (e) { return Promise.reject(e); }
    };

    return { supported: supported, decode: decode, decodeBase64: decodeBase64 };
}));

/* ============================================================================ */
/*  5/5  OUTFITTER APP     (was js/outfitter.js  - MediaWiki:Outfiter.js) */
/* ============================================================================ */
/*global $ */
/*jslint devel: true, browser: true, indent: 2, white: true, plusplus: true, bitwise: true, vars: true, ass: true */

$(function () {
    'use strict';
    // [standalone] Only build the Outfitter on a page that has its box
    // (<div id="outfiter_container"></div>); on any other page do nothing.
    if (!document.getElementById('outfiter_container')) { return; }
    // [standalone] TibiaWiki's Outfiter page shows a "Loading Outfiter" placeholder
    // (<div class="outfiter_img">) until the script runs; the Outfitter on TibiaWiki
    // has always hidden it.
    $('.outfiter_img').hide();
    // Data and settings come from two separate files that index.html loads first:
    //   js/outfitter-assets.js   - creature / mount / outfit lists and sprite rules
    //   js/outfitter-settings.js - a few adjustable settings (zoom, image paths ...)
    var
        outfiter_settings = window.OutfiterSettings || {},
        outfiter_assets = window.OutfiterAssets;
    if (!outfiter_assets) {
        // Usually a typo (missing comma or quote) in js/outfitter-assets.js.
        $('#outfiter_container').html(
            '<p class="outfiter_fatal">The Outfitter could not start because js/outfitter-assets.js did not load. ' +
            'If you just edited that file, check it for a missing comma or quote (the browser console, F12, shows the line).</p>'
        );
        if (window.console && console.error) { console.error('[Outfitter] window.OutfiterAssets is missing - js/outfitter-assets.js failed to load or has a syntax error.'); }
        return;
    }
    // Rules shared with the Asset Helper and the checker (js/outfitter-asset-rules.js).
    var outfiter_rules = window.OutfiterAssetRules;
    if (!outfiter_rules) {
        $('#outfiter_container').html('<p class="outfiter_fatal">The Outfitter could not start because js/outfitter-asset-rules.js did not load.</p>');
        if (window.console && console.error) { console.error('[Outfitter] window.OutfiterAssetRules is missing - js/outfitter-asset-rules.js failed to load.'); }
        return;
    }
    // [standalone] Decodes the sprite sheets' PNG data itself (part 4b), so their key colours
    // (magenta background, yellow/red/green/blue template) are read exactly even where the
    // browser alters pixels read back from a canvas (Brave, Firefox/Safari privacy modes),
    // which left pink specks in the picture. Without it the canvas is read as before.
    var outfiter_png = window.OutfiterPng && window.OutfiterPng.supported() ? window.OutfiterPng : null;
    // Preview of a not-yet-saved item: the Asset Helper (tools/asset-helper.html) loads
    // this page in a frame with "?preview" and hands over the item and its sprite data.
    // It exists only inside that frame and is never saved.
    var outfiter_preview = (function () {
        try {
            if (window.parent !== window && /[?&]preview(=|&|$)/.test(location.search) && window.parent.OutfiterPreview) {
                return window.parent.OutfiterPreview;
            }
        } catch (ignore) { } // a parent page from another site is not allowed to preview
        return null;
    }());
    // Add the items from js/outfitter-new-assets.js. A broken entry is skipped (and
    // reported) instead of stopping the whole Outfitter.
    var outfiter_new_asset_problems = (function () {
        var entries = window.OutfiterNewAssets, problems = [];
        if (entries === undefined) {
            problems.push('js/outfitter-new-assets.js did not load (missing file, or a typo such as a missing comma or quote). Newly added items are not shown.');
            entries = [];
        }
        if (outfiter_preview && outfiter_preview.entry) {
            entries = (Object.prototype.toString.call(entries) === '[object Array]' ? entries : []).concat([outfiter_preview.entry]);
        }
        $.each(outfiter_rules.mergeNewAssets(outfiter_assets, entries).problems, function (i, problem) {
            problems.push(problem.message);
        });
        if (window.console && console.error) {
            $.each(problems, function (i, message) { console.error('[Outfitter] ' + message); });
        }
        return problems;
    }());
    // read a numeric setting, falling back to the default when it is missing or invalid
    function outfiter_setting_number(name, fallback) {
        var value = outfiter_settings[name];
        return (typeof value === 'number' && isFinite(value) && value >= 0) ? value : fallback;
    }
    var
        // true when the Outfitter runs inside the Asset Helper's preview (tools/asset-helper.html)
        outfiter_preview_mode = !!outfiter_preview,
        // The interface images are embedded as base64 at the end of this file, keyed by
        // their path inside images/ (regenerate them with: node tools/embed-images.js).
        outfiter_images = outfiter_embedded_images(),
        loading_img = outfiter_settings.loading_image || outfiter_images['outfitter-loading.gif'],
        error_img = outfiter_settings.error_image || outfiter_images['outfitter-error.png'],
        outfiter_mount_names = outfiter_assets.outfiter_mount_names,
        outfiter_creature_names = outfiter_assets.outfiter_creature_names,
        outfiter_names0 = outfiter_assets.outfiter_names0,
        outfiter_names100 = outfiter_assets.outfiter_names100,
        outfiter_names200 = outfiter_assets.outfiter_names200,
        outfiter_sprites_standing = outfiter_assets.outfiter_sprites_standing,
        outfiter_sprites_walking = outfiter_assets.outfiter_sprites_walking,
        outfiter_sprites_creature_standing = outfiter_assets.outfiter_sprites_creature_standing,
        outfiter_sprites_creature_walking = outfiter_assets.outfiter_sprites_creature_walking,
        outfiter_creature_props = outfiter_assets.outfiter_creature_props,
        outfiter_special_delays_standing = outfiter_assets.outfiter_special_delays_standing,
        outfiter_special_delays_mount_standing = outfiter_assets.outfiter_special_delays_mount_standing,
        outfiter_pingpong_animation = outfiter_assets.outfiter_pingpong_animation,
        outfiter_4096h = outfiter_assets.outfiter_4096h,
        outfiter_sprites_mount_standing = outfiter_assets.outfiter_sprites_mount_standing,
        outfiter_sprites_mount_walking = outfiter_assets.outfiter_sprites_mount_walking,
        outfiter_mount_colourisable = outfiter_assets.outfiter_mount_colourisable,
        outfiter_f_suffix_inames = outfiter_assets.outfiter_f_suffix_inames,
        outfiter_u_names = outfiter_assets.outfiter_u_names,
        outfiter_m_names = outfiter_assets.outfiter_m_names,
        outfiter_a_names = outfiter_assets.outfiter_a_names,
        outfiter_no_ride_names = outfiter_assets.outfiter_no_ride_names,
        outfiter_no_floor_move_names = outfiter_assets.outfiter_no_floor_move_names,
        outfiter_o_names = outfiter_assets.outfiter_o_names,
        outfiter_separator = outfiter_assets.outfiter_separator,
        outfiter_mount_separator = outfiter_assets.outfiter_mount_separator,
        outfiter_creature_separator = outfiter_assets.outfiter_creature_separator,
        outfiter_f_names = outfiter_assets.outfiter_f_names,
        //combine outfit names preserving indexes/ids (copy, so the asset list itself is not modified)
        outfiter_names = outfiter_names0.slice();
    if (outfiter_names100.length) {
        outfiter_names.length = 100;
        outfiter_names = outfiter_names.concat(outfiter_names100);
    }
    if (outfiter_names200.length) {
        outfiter_names.length = 200;
        outfiter_names = outfiter_names.concat(outfiter_names200);
    }
    // css/outfitter.css takes its interface images from CSS variables: every embedded
    // images/ui/ file becomes one, e.g. ui/panel-light.png -> --outfiter-ui-panel-light.
    (function () {
        var vars = '';
        $.each(outfiter_images, function (file, src) {
            var name = /^ui\/([\w\-]+)\.\w+$/.exec(file);
            if (name) { vars += '--outfiter-ui-' + name[1] + ':url("' + src + '");'; }
        });
        $('<style id="outfiter_ui_images" />').text('.outfiter{' + vars + '}').appendTo('head');
    }());
    //automatically create list of 'Other' outfits
    var ii, outfiter_names_extra = [105],
        outfiter_names100_sorted = outfiter_names100.slice().sort();
    for (ii = 0; ii < outfiter_names100.length; ii++) {
        if (outfiter_names100_sorted[ii] == 'None') { continue; }
        outfiter_names_extra.push(100 + outfiter_names100.indexOf(outfiter_names100_sorted[ii]));
    }

    $('#outfiter_container').html(
        '<div class="outfiter show-list-oselector">' +
        // List switcher - only shown on narrow screens, where one list is visible at a time
        '<div class="list_tabs" role="group" aria-label="Choose a list">' +
        '<button type="button" class="list_tab" data-list="oselector" aria-pressed="true" title="Show the list of outfits">Outfits</button>' +
        '<button type="button" class="list_tab" data-list="mselector" aria-pressed="false" title="Show the list of mounts">Mounts</button>' +
        '<button type="button" class="list_tab" data-list="cselector" aria-pressed="false" title="Show the list of creatures">Creatures</button>' +
        '</div>' +
        // Mounts Selector
        '<div class="outer_border radio_list_wrap mselector">' +
        '<div class="div2_no_padding">' +
        '<div class="div2_title">Mounts</div>' +
        '<div class="radio_list_cont">' +
        '<div class="radio_list_out radio_mounts">' +
        '<input type="text" size="15" class="dark_input omsearch" placeholder="Search" aria-label="Search mounts" autocomplete="off" />' +
        '<div class="omsearch_empty" hidden>No matches</div>' +
        '</div>' +
        '</div>' +
        '</div>' +
        '</div>' +
        // Creatures Selector
        '<div class="outer_border radio_list_wrap cselector">' +
        '<div class="div2_no_padding">' +
        '<div class="div2_title">Creatures</div>' +
        '<div class="radio_list_cont">' +
        '<div class="radio_list_out radio_creatures">' +
        '<input type="text" size="15" class="dark_input omsearch" placeholder="Search" aria-label="Search creatures" autocomplete="off" />' +
        '<div class="omsearch_empty" hidden>No matches</div>' +
        '</div>' +
        '</div>' +
        '</div>' +
        '</div>' +
        // Outfits Selector
        '<div class="outer_border radio_list_wrap oselector">' +
        '<div class="div2_no_padding">' +
        '<div class="div2_title">Outfits & Others</div>' +
        '<div class="radio_list_cont">' +
        '<div class="radio_list_out radio_outfits">' +
        '<input type="text" size="15" class="dark_input omsearch" placeholder="Search" aria-label="Search outfits" autocomplete="off" />' +
        '<div class="omsearch_empty" hidden>No matches</div>' +
        '</div>' +
        '</div>' +
        '</div>' +
        '</div>' +
        // Viewer
        '<div class="outer_border viewer">' +
        '<div class="div2">' +
        '<div class="div2_title">TibiaWiki Outfitter</div>' +
        '<div class="omain_wrap">' +
        // side column: options, then colours (desktop); narrow screens reorder them (css)
        '<div class="omain_wrap_left">' +
        '<div class="omain_opts">' +
        '<div class="omain_cont_left">' +
        '<div class="divtitle">Preview:</div>' +
        '<label class="divcheck" title="Play the animation in the preview (walking, or standing when Standing Animation is ticked)">' +
        '<input type="checkbox" class="darkchk animate" /><span class="darkchk_in"></span>Animate' +
        '</label>' +
        '<label class="divcheck" title="Play the idle animation shown while standing still (only for outfits, mounts and creatures that have one)">' +
        '<input type="checkbox" class="darkchk sanim" /><span class="darkchk_in"></span>Standing Animation' +
        '</label>' +
        '<label class="divcheck" title="Show or hide the outfit, e.g. to see the mount on its own">' +
        '<input type="checkbox" checked="checked" class="darkchk show_outfit" /><span class="darkchk_in"></span>Show Outfit' +
        '</label>' +
        '<label class="divcheck" title="Draw a floor tile under the character">' +
        '<input type="checkbox" class="darkchk floor" /><span class="darkchk_in"></span>Show Floor' +
        '</label>' +
        '</div>' +
        '<div class="omain_cont_left">' +
        '<div class="divtitle">Extra:</div>' +
        '<label class="divcheck" title="Smooth the sprite edges instead of showing sharp pixels">' +
        '<input type="checkbox" class="darkchk soft" /><span class="darkchk_in"></span>Soft Image' +
        '</label>' +
        '<label class="divcheck" title="Show a health bar above the character">' +
        '<input type="checkbox" class="darkchk hpbar" /><span class="darkchk_in"></span>HP Bar' +
        '</label>' +
        // advanced options toggle
        '<label class="divcheck" title="Show the Save as options, Animation Steps and Template Code">' +
        '<input type="checkbox" class="darkchk show_advanced" /><span class="darkchk_in"></span>Show Advanced Options' +
        '</label>' +
        // hidden until Show advanced options is checked
        '<div class="save_advanced_opts">' +
        '<label class="divcheck" title="Show every frame of the animation as a separate image below the Outfitter">' +
        '<input type="checkbox" class="darkchk anistep" /><span class="darkchk_in"></span>Animation Steps' +
        '</label>' +
        '<label class="divcheck" title="Show the wiki template code for this preview, ready to copy">' +
        '<input type="checkbox" class="darkchk template_code" /><span class="darkchk_in"></span>Template Code' +
        '</label>' +
        '<div class="divtitle" style="margin-top:8px;">Save as: <span class="help_q help_save" tabindex="0" role="button" aria-label="Help" data-help="APNG: animated PNG (high quality). GIF: widely supported animation. 4x Rotate: one file walking South, East, North, West (1.6s each). All Addons: four rotating files — none, Addon 1, Addon 2, and both (Addon 3). Names look like Outfit_Name_Gender or Outfit_Name_Gender_Addon_#."></span></div>' +
        '<label class="divcheck" title="Save as an animated PNG (best quality)">' +
        '<input type="radio" name="radio_save_format" class="darkrad save_format_apng" value="apng" /><span class="darkrad_in"></span>APNG' +
        '</label>' +
        '<label class="divcheck" title="Save as a GIF (works almost everywhere)">' +
        '<input type="radio" name="radio_save_format" class="darkrad save_format_gif" value="gif" checked="checked" /><span class="darkrad_in"></span>GIF' +
        '</label>' +
        '<label class="divcheck rotate4x_wrap" title="Save one file that turns through all four directions">' +
        '<input type="checkbox" class="darkchk rotate4x" /><span class="darkchk_in"></span><span class="help_label">4x Rotate</span><span class="help_q help_rotate4x" title="" tabindex="0" role="button" aria-label="Help" data-help="One animated file that walks through all four directions (South, East, North, West), 1.6 seconds per facing. Uses the current outfit, gender, addons, and mount."></span>' +
        '</label>' +
        '<label class="divcheck rotate4x_wrap all_addons_wrap" title="Save four files: no addons, Addon 1, Addon 2 and both addons">' +
        '<input type="checkbox" class="darkchk all_addons" /><span class="darkchk_in"></span><span class="help_label">All Addons</span><span class="help_q help_all_addons" title="" tabindex="0" role="button" aria-label="Help" data-help="Downloads four individual rotating files, one for each outfit variant: No Addons, Addon 1, Addon 2, and Both Addons (Addon 3). Every file includes a full animation cycle for all four directions."></span>' +
        '</label>' +
        '</div>' +
        // default label is Download GIF; switches to Download when advanced is on
        '<button type="button" class="nbutton download_image" title="Download the currently displayed options in the outfitter.">Download GIF</button>' +
        '</div>' +
        '<div class="omain_cont_left">' +
        '<div class="divtitle">Configure:</div>' +
        '<label class="divcheck" title="Add the first addon to the outfit">' +
        '<input type="checkbox" class="darkchk addon1" /><span class="darkchk_in"></span>Addon 1' +
        '</label>' +
        '<label class="divcheck" title="Add the second addon to the outfit">' +
        '<input type="checkbox" class="darkchk addon2" /><span class="darkchk_in"></span>Addon 2' +
        '</label>' +
        '<label class="divcheck" title="Show the female version of the outfit">' +
        '<input type="checkbox" class="darkchk female" /><span class="darkchk_in"></span>Female' +
        '</label>' +
        '<label class="divcheck" title="Show or hide the mount chosen in the Mounts list">' +
        '<input type="checkbox" class="darkchk show_mount" /><span class="darkchk_in"></span>Mount' +
        '</label>' +
        '<label class="divcheck" title="Show or hide the creature chosen in the Creatures list">' +
        '<input type="checkbox" class="darkchk show_creature" /><span class="darkchk_in"></span>Creature' +
        '</label>' +
        '</div>' +
        '</div>' +
        '<div class="colourise_cont">' +
        '<div class="colourise_title">Colourise:</div>' +
        '<div class="colourise_btns">' +
        '<button type="button" class="nbutton colourise_copy" title="Copy the outfit colours to the mount">Copy to Mount</button>' +
        '<button type="button" class="nbutton colourise_random" title="Randomise Head, Primary, Secondary and Detail colours for the selected target (Outfit or Mount)">Random Colours</button>' +
        '<button type="button" class="nbutton random_outfit" title="Pick a random outfit (gender and addons are also randomised when available)">Random Outfit</button>' +
        '</div>' +
        '<label class="colourise_item" title="Use the colour palette on the outfit">' +
        '<input type="radio" name="radio_colourise" class="darkrad" value="outfit" checked="checked" /><span class="darkrad_in"></span><div class="t">Outfit</div>' +
        '</label><label class="colourise_item" title="Use the colour palette on the mount">' +
        '<input type="radio" name="radio_colourise" class="darkrad" value="mount" /><span class="darkrad_in"></span><div class="t">Mount</div>' +
        '</label>' +
        '<div class="clear"></div>' +
        '</div>' +
        '<div class="colors_cont">' +
        '<button type="button" class="color_tab cb_1 sel" aria-pressed="true" title="Pick the head colour from the palette below"><span class="color_tab_in outer_border_no_bottom">Head</span></button>' +
        '<button type="button" class="color_tab cb_2" aria-pressed="false" title="Pick the primary colour from the palette below"><span class="color_tab_in outer_border_no_bottom">Primary</span></button>' +
        '<button type="button" class="color_tab cb_3" aria-pressed="false" title="Pick the secondary colour from the palette below"><span class="color_tab_in outer_border_no_bottom">Secondary</span></button>' +
        '<button type="button" class="color_tab cb_4" aria-pressed="false" title="Pick the detail colour from the palette below"><span class="color_tab_in outer_border_no_bottom">Detail</span></button>' +
        '<div class="clear"></div>' +
        '<div class="dcolor_table_out outer_border">' +
        '<div class="dcolor_table" role="radiogroup" aria-label="Head colour">' +
        // 133 colour swatches (7 rows x 19 colours); colours are filled in by outfiter_init()
        new Array(134).join('<div role="radio" aria-checked="false" tabindex="-1"></div>') +
        '</div>' +
        '</div>' +
        '</div>' +
        '</div>' +
        '<div class="omain_wrap_right">' +
        '<div class="omain_cont_right">' +
        '<div class="body_main_div">' +
        '<button type="button" class="zoom_btn zoomout" title="Zoom out of the preview" aria-label="Zoom Out"></button>' +
        '<button type="button" class="zoom_btn zoomreset" title="Reset the zoom and move the character back to the centre" aria-label="Reset View"></button>' +
        '<button type="button" class="zoom_btn zoomin" title="Zoom in on the preview" aria-label="Zoom In"></button>' +
        '<img class="body_main" width="128" height="128" src="' + encodeURI(loading_img) + '" alt="" />' +
        '<button type="button" class="leftb tleftb facingp" aria-label="Rotate left" title="Turn the character to the left"></button>' +
        '<button type="button" class="rightb trightb facingm" aria-label="Rotate right" title="Turn the character to the right"></button>' +
        '</div>' +
        '<div class="outfiter_status" role="status" aria-live="polite"></div>' +
        '<div class="oitem_select_cont">' +
        '<button type="button" class="leftb outfitm" aria-label="Previous outfit" title="Show the previous outfit"></button>' +
        '<button type="button" class="rightb outfitp" aria-label="Next outfit" title="Show the next outfit"></button>' +
        '<div class="oitem_select_name outfit_name"></div>' +
        '<div class="clear"></div>' +
        '</div>' +
        '<div class="oitem_select_cont">' +
        '<button type="button" class="leftb mountm" aria-label="Previous mount" title="Show the previous mount"></button>' +
        '<button type="button" class="rightb mountp" aria-label="Next mount" title="Show the next mount"></button>' +
        '<div class="oitem_select_name mount_name"></div>' +
        '<div class="clear"></div>' +
        '</div>' +
        '<div class="oitem_select_cont">' +
        '<button type="button" class="leftb creaturem" aria-label="Previous creature" title="Show the previous creature"></button>' +
        '<button type="button" class="rightb creaturep" aria-label="Next creature" title="Show the next creature"></button>' +
        '<div class="oitem_select_name creature_name"></div>' +
        '<div class="clear"></div>' +
        '</div>' +
        '<div class="charn_cont">' +
        '<div class="charn_row">' +
        '<span class="charn_title">Enter Name:</span>' +
        '<input type="text" size="30" value="" class="dark_input charn" placeholder="Name" aria-label="Character name" autocomplete="off" />' +
        '<button type="button" class="nbutton clear_name" title="Remove the name from above the character">Clear Name</button>' +
        '<button type="button" class="nbutton use_name" title="Show the typed name above the character">Use Name</button>' +
        '</div>' +
        '</div>' +
        '</div>' +
        '</div>' +
        '<div class="clear"></div>' +
        '<div class="url_input_cont">' +
        '<span class="url_input_text">Link:&nbsp;</span>' +
        '<span class="url_input_out">' +
        '<input type="text" value="" readonly="readonly" class="dark_input url_input" aria-label="Link to this outfit" />' +
        '</span>' +
        '<button type="button" class="copy_btn copy_url" title="Copy the link to this preview" aria-label="Copy link"></button>' +
        '</div>' +
        '<div class="template_code_code_cont"></div>' +
        '</div>' +
        '</div>' +
        '</div>' +
        // full-width animation steps panel under selectors + viewer
        '<div class="outer_border anistep_panel">' +
        '<div class="div2">' +
        '<div class="div2_title">Animation Steps</div>' +
        '<div class="anistep_step_cont"></div>' +
        '</div>' +
        '</div>' +
        '<div class="hide hide_canvas">' +
        '<input type="hidden" value="0" class="show_outfit_prev" />' +
        '<input type="hidden" value="0" class="outfit" />' +
        '<input type="hidden" value="0" class="mount" />' +
        '<input type="hidden" value="0" class="show_mount_prev" />' +
        '<input type="hidden" value="0" class="creature" />' +
        '<input type="hidden" value="0" class="show_creature_prev" />' +
        '<input type="hidden" value="2" class="facing" />' +
        '<input type="hidden" value="0" class="c1" />' +
        '<input type="hidden" value="0" class="c2" />' +
        '<input type="hidden" value="0" class="c3" />' +
        '<input type="hidden" value="0" class="c4" />' +
        '<input type="hidden" value="0" class="mc1" />' +
        '<input type="hidden" value="0" class="mc2" />' +
        '<input type="hidden" value="0" class="mc3" />' +
        '<input type="hidden" value="0" class="mc4" />' +

        '<img class="floor_image" alt="floor_image" src="" />' +
        '<img class="letters_image" alt="letters_image" src="" />' +
        '<img class="hp_bar" alt="hp_bar" src="" />' +

        '<div>' +
        '<canvas class="canvas_work" width="64" height="64"></canvas>' +
        '<canvas class="canvas_zoom" width="64" height="64"></canvas>' +
        '</div>' +

        '<img class="main_image" src="" alt="main_image" />' +
        '<img class="mount_image" src="" alt="mount_image" />' +
        '<img class="creature_image" src="" alt="creature_image" />' +

        '<div>' +
        '<canvas class="canvas_main" width="512" height="6144"></canvas>' +
        '<canvas class="canvas_mount" width="256" height="1152"></canvas>' +
        '<canvas class="canvas_creature" width="256" height="2176"></canvas>' +
        '</div>' +

        '</div>' +
        '</div>'
    );
    $('div.outfiter').each(function () {
        var
            $this_main = $(this),
            browsers_base = 'Firefox/Chrome/Opera/Safari/Edge',
            outfiter_mount_names_extra = [],
            outfiter_mount_names_sorted = [],
            outfiter_creature_names_extra = [],
            outfiter_creature_names_sorted = [],
            outfiter_names_sorted = [],
            outfiter_color_t = [
                [255, 255, 255], [255, 212, 191], [255, 233, 191], [255, 255, 191], [233, 255, 191], [212, 255, 191], [191, 255, 191], [191, 255, 212], [191, 255, 233], [191, 255, 255], [191, 233, 255], [191, 212, 255], [191, 191, 255], [212, 191, 255], [233, 191, 255], [255, 191, 255], [255, 191, 233], [255, 191, 212], [255, 191, 191],
                [218, 218, 218], [191, 159, 143], [191, 175, 143], [191, 191, 143], [175, 191, 143], [159, 191, 143], [143, 191, 143], [143, 191, 159], [143, 191, 175], [143, 191, 191], [143, 175, 191], [143, 159, 191], [143, 143, 191], [159, 143, 191], [175, 143, 191], [191, 143, 191], [191, 143, 175], [191, 143, 159], [191, 143, 143],
                [182, 182, 181], [191, 127, 95], [191, 159, 95], [191, 191, 95], [159, 191, 95], [127, 191, 95], [95, 191, 95], [95, 191, 127], [95, 191, 159], [95, 191, 191], [95, 159, 191], [95, 127, 191], [95, 95, 191], [127, 95, 191], [159, 95, 191], [191, 95, 191], [191, 95, 159], [191, 95, 127], [191, 95, 95],
                [145, 145, 144], [191, 106, 63], [191, 148, 63], [191, 191, 63], [148, 191, 63], [106, 191, 63], [63, 191, 63], [63, 191, 106], [63, 191, 148], [63, 191, 191], [63, 148, 191], [63, 106, 191], [63, 63, 191], [106, 63, 191], [148, 63, 191], [191, 63, 191], [191, 63, 148], [191, 63, 106], [191, 63, 63],
                [109, 109, 109], [255, 85, 0], [255, 170, 0], [255, 255, 0], [170, 255, 0], [84, 255, 0], [0, 255, 0], [0, 255, 84], [0, 255, 170], [0, 255, 255], [0, 169, 255], [0, 85, 255], [0, 0, 255], [85, 0, 255], [169, 0, 255], [254, 0, 255], [255, 0, 170], [255, 0, 85], [255, 0, 0],
                [72, 72, 68], [191, 63, 0], [191, 127, 0], [191, 191, 0], [127, 191, 0], [63, 191, 0], [0, 191, 0], [0, 191, 63], [0, 191, 127], [0, 191, 191], [0, 127, 191], [0, 63, 191], [0, 0, 191], [63, 0, 191], [127, 0, 191], [191, 0, 191], [191, 0, 127], [191, 0, 63], [191, 0, 0],
                [36, 36, 36], [127, 42, 0], [127, 85, 0], [127, 127, 0], [85, 127, 0], [42, 127, 0], [0, 127, 0], [0, 127, 42], [0, 127, 85], [0, 127, 127], [0, 84, 127], [0, 42, 127], [0, 0, 127], [42, 0, 127], [84, 0, 127], [127, 0, 127], [127, 0, 85], [127, 0, 42], [127, 0, 0]
            ],
            outfiter_outfit_none_id = (function () {
                var ret;
                outfiter_names.some(function (v, i) {
                    if (v === 'None') { ret = i; return true; }
                });
                return ret;
            }()),

            outfiter_GET = {},
            outfiter_aframes,
            outfiter_bake_silent = false, // true while baking download frames — keep preview frozen
            outfiter_images_loaded = [false, false, false],
            outfiter_atime,
            outfiter_acurrent = 0,
            //Default Zoom Level (1-4)
            outfiter_zoom = outfiter_setting_number('default_zoom', 2),
            outfiter_base_w = 128,
            outfiter_base_h = 128,
            outfiter_zoom_min = outfiter_setting_number('min_zoom', 1),
            outfiter_zoom_max = outfiter_setting_number('max_zoom', 4),
            outfiter_pan_x = 0,
            outfiter_pan_y = 0,
            outfiter_dragging = false,
            outfiter_drag_start_x = 0,
            outfiter_drag_start_y = 0,
            outfiter_pan_start_x = 0,
            outfiter_pan_start_y = 0,
            //default outfiter options
            outfiter_def = {
                outfit: 0, addon1: false, addon2: false, female: false, facing: 2,
                c1: 0, c2: 0, c3: 0, c4: 0,
                soft: false, animate: false, sanim: false,
                hpbar: false, charn: '',
                mount: 0,
                creature: 0,
                mc1: 0, mc2: 0, mc3: 0, mc4: 0,
                floor: false
            },
            outfiter_def_template = {
                outfit: 0, addon1: false, addon2: false, female: false, facing: 2,
                c1: 0, c2: 0, c3: 0, c4: 0,
                soft: false, animate: false, sanim: false,
                hpbar: false, charn: '',
                mount: 0,
                creature: 0,
                mc1: 0, mc2: 0, mc3: 0, mc4: 0,
                floor: false
            },
            //long name and short name options that can be used
            outfiter_opt_names = {
                outfit: 'o', addon1: 'a1', addon2: 'a2', female: 'fm', facing: 'f',
                c1: 'c1', c2: 'c2', c3: 'c3', c4: 'c4',
                soft: 's', animate: 'a', sanim: 'sa',
                hpbar: 'h', charn: 'n',
                mount: 'm', creature: 'cr',
                mc1: 'mc1', mc2: 'mc2', mc3: 'mc3', mc4: 'mc4',
                floor: 'fl'
            },
            outfiter_opt_namesr = {
                o: 'outfit', a1: 'addon1', a2: 'addon2', fm: 'female', f: 'facing',
                c1: 'c1', c2: 'c2', c3: 'c3', c4: 'c4',
                s: 'soft', a: 'animate', sa: 'sanim',
                h: 'hpbar', n: 'charn',
                m: 'mount', cr: 'creature',
                mc1: 'mc1', mc2: 'mc2', mc3: 'mc3', mc4: 'mc4',
                fl: 'floor'
            },
            //floor
            floor_move_per_frame = 8, //has to be a factor of floor_spr_w and floor_spr_h
            floor_spr_w = 128, //has to be a multiple of floor_move_per_frame
            floor_spr_h = 64, //has to be a multiple of floor_move_per_frame
            floor_offset_x = 16, //left
            floor_offset_y = 16, //top
            floor_offset_y_bottom = 15, //bottom
            floor_w = 318 / 2,
            floor_h = (128 / 2) + floor_offset_y + floor_offset_y_bottom,
            outfiter_title = '', //fix for wikia
            //APNG support
            outfiter_apng_supported,
            ogebi = function (classname, all) { return $this_main.find(all === 1 ? classname : '.' + classname); },
            //canvases
            $canvas_main = ogebi('canvas_main'),
            $canvas_mount = ogebi('canvas_mount'),
            $canvas_creature = ogebi('canvas_creature'),
            $canvas_work = ogebi('canvas_work'),
            $canvas_zoom = ogebi('canvas_zoom'),
            canvas_main = $canvas_main[0],
            canvas_mount = $canvas_mount[0],
            canvas_creature = $canvas_creature[0],
            canvas_work = $canvas_work[0],
            canvas_zoom = $canvas_zoom[0],
            // Rendering reads pixels back from these canvases many times per frame
            // (getImageData). Creating their contexts with willReadFrequently keeps them
            // in normal memory, which makes those reads much faster (browsers that do not
            // know the option ignore it). Must happen before any other getContext call.
            outfiter_canvas_contexts = $.map([canvas_main, canvas_mount, canvas_creature, canvas_work, canvas_zoom], function (canvas) {
                return canvas.getContext('2d', { willReadFrequently: true });
            }),
            //map values depending on key/value.
            empty_string_maps_to = {
                addon1: true,
                addon2: true,
                female: true,
                soft: true,
                animate: true,
                sanim: true,
                hpbar: true,
                floor: true
            },
            // Decode a URL value without ever throwing (a stray "%" used to stop the app).
            outfiter_safe_decode = function (value) {
                var decoded = value;
                try { decoded = decodeURI(decoded); } catch (ignore) { }
                try { decoded = decodeURIComponent(decoded); } catch (ignore2) { }
                return decoded;
            },
            map_GET_values = function (key, value) {
                if (value === '') {
                    if (empty_string_maps_to.hasOwnProperty(key)) {
                        return empty_string_maps_to[key];
                    }
                }
                return outfiter_safe_decode(value);
            },
            //get options from url "search"
            //Accepts both short (?o=3) and long (?outfit=3) option names; unknown keys
            //(e.g. tracking parameters added by other sites) are ignored.
            outfiter_get_get = function () {
                var
                    i, key, assign, array = window.location.search.substring(1).split(/&|;/);
                //URLs can be like either "sample.html?test1=hi&test2=bye" or "sample.html?test1=hi;test2=bye"
                for (i = 0; i < array.length; i++) {
                    if (array[i] !== '') {
                        assign = array[i].indexOf('=');
                        key = assign === -1 ? array[i] : array[i].substring(0, assign);
                        if (key === 'title') { outfiter_title = assign === -1 ? '' : array[i].substring(assign + 1); }
                        else {
                            if (outfiter_opt_namesr.hasOwnProperty(key)) { key = outfiter_opt_namesr[key]; }
                            if (outfiter_def.hasOwnProperty(key)) {
                                outfiter_GET[key] = map_GET_values(key, assign === -1 ? '' : array[i].substring(assign + 1));
                            }
                        }
                    }
                }
            },
            // Turn URL values into valid options. Anything out of range falls back to the
            // default, so a mistyped or outdated link still opens a working outfitter.
            outfiter_sanitize_get = function () {
                var opt, v, n,
                    max_index = {
                        mount: outfiter_mount_names.length - 1,
                        creature: outfiter_creature_names.length - 1,
                        facing: 3,
                        c1: outfiter_color_t.length - 1, c2: outfiter_color_t.length - 1,
                        c3: outfiter_color_t.length - 1, c4: outfiter_color_t.length - 1,
                        mc1: outfiter_color_t.length - 1, mc2: outfiter_color_t.length - 1,
                        mc3: outfiter_color_t.length - 1, mc4: outfiter_color_t.length - 1
                    };
                for (opt in outfiter_def) {
                    if (outfiter_def.hasOwnProperty(opt)) {
                        v = outfiter_GET[opt];
                        if (typeof outfiter_def[opt] === 'boolean') {
                            // "?a1", "?a1=1", "?a1=true" -> on; "?a1=!", "?a1=0", "?a1=false" -> off
                            outfiter_GET[opt] = v === true || (typeof v === 'string' && !/^(!|0|false|no|off)$/i.test(v));
                        } else if (typeof outfiter_def[opt] === 'number') {
                            n = typeof v === 'number' ? v : (/^\s*\d+\s*$/.test(String(v)) ? parseInt(v, 10) : NaN);
                            if (opt === 'outfit') {
                                if (isNaN(n) || outfiter_names[n] === undefined) { n = outfiter_def.outfit; }
                            } else if (isNaN(n) || n < 0 || n > max_index[opt]) {
                                n = outfiter_def[opt];
                            }
                            outfiter_GET[opt] = n;
                        } else {
                            outfiter_GET[opt] = v === undefined || v === null ? outfiter_def[opt] : String(v);
                        }
                    }
                }
                // A creature replaces the outfit and mount (same rule as picking one in the list).
                if (outfiter_GET.creature > 0) {
                    outfiter_GET.outfit = outfiter_outfit_none_id;
                    outfiter_GET.mount = 0;
                }
            },
            //generate url for current options
            outfiter_gen_url = function () {
                var
                    l = location.protocol + '//' + location.host + location.pathname + '?',
                    basea = l.split('?'), base = basea[0],
                    params = '?',
                    mount_n = outfiter_mount_names[outfiter_GET.mount],
                    can_color_mount = outfiter_mount_colourisable[mount_n] === true,
                    opt, url;
                if (outfiter_title !== '') { params += 'title=' + outfiter_title + '&'; }
                for (opt in outfiter_def) {
                    if (
                        outfiter_def.hasOwnProperty(opt) &&
                        outfiter_GET[opt] !== outfiter_def[opt] &&
                        (can_color_mount || !opt.match(/mc\d/))
                    ) {
                        params += outfiter_opt_names[opt] +
                            (typeof outfiter_GET[opt] === 'boolean' ? (outfiter_GET[opt] === true ? '' : '=!') : '=' + outfiter_GET[opt]) + '&';
                    }
                }
                while (params.substr(-1) === '&') { params = params.substr(0, params.length - 1); }
                url = encodeURI(base + (params.length > 1 ? params : ''));
                ogebi('url_input').val(url);
                // Also show it in the address bar (without adding history entries), so
                // reloading or bookmarking the page keeps the current view. Done a moment
                // later: it is slow in some browsers and must not delay the picture.
                if (!outfiter_preview_mode && window.history && history.replaceState) {
                    clearTimeout(outfiter_url_timer);
                    outfiter_url_timer = setTimeout(function () {
                        if (url !== location.href) {
                            try { history.replaceState(history.state, '', url); } catch (ignore) { }
                        }
                    }, 200);
                }
            },
            //generate template code for current options
            outfiter_gen_template = function () {
                var params = [], opt;
                for (opt in outfiter_def_template) {
                    if (outfiter_def_template.hasOwnProperty(opt)) {
                        if (outfiter_GET[opt] !== outfiter_def_template[opt]) {
                            params.push(opt + '=' + outfiter_GET[opt]);
                        }
                    }
                }
                params.push('height=' + canvas_zoom.height);
                params.push('width=' + canvas_zoom.width);
                return params.join('|');
            },
            //get options from currently selected options
            outfiter_options_to_get = function () {
                var opt;
                for (opt in outfiter_GET) {
                    if (outfiter_GET.hasOwnProperty(opt)) {
                        if (typeof outfiter_GET[opt] === 'boolean') { outfiter_GET[opt] = ogebi(opt).is(':checked'); }
                        else if (typeof outfiter_def[opt] === 'number') { outfiter_GET[opt] = parseInt(ogebi(opt).val(), 10); }
                        else { outfiter_GET[opt] = encodeURIComponent(ogebi(opt).val()); }
                    }
                }
            },
            //help other functions to handle default parameters
            outfiter_parameters_get = function (defp, par) {
                var attrname;
                if ((typeof par) !== 'object') { par = defp; }
                else { for (attrname in defp) { if (defp.hasOwnProperty(attrname)) { if (!par.hasOwnProperty(attrname)) { par[attrname] = defp[attrname]; } } } }
                return par;
            },
            //get pixel data from canvases
            // Resolve creature animation / appearance props with sensible defaults.
            // Merges outfiter_creature_props over legacy standing/walking maps.
            outfiter_creature_get_props = function (creature_n) {
                var
                    // Defaults match historic creature behaviour (1 standing, 8 walking)
                    props = {
                        standing: 1,
                        walking: 8,
                        standing_delay: null,
                        walking_delay: null,
                        standing_delays: null,
                        walking_delays: null,
                        colourisable: false,
                        addon1: false,
                        addon2: false,
                        exclusive_addons: false
                    },
                    custom, k;
                if (!creature_n) { return props; }
                // Legacy irregular frame counts
                if (outfiter_sprites_creature_standing.hasOwnProperty(creature_n)) {
                    props.standing = outfiter_sprites_creature_standing[creature_n];
                }
                if (outfiter_sprites_creature_walking.hasOwnProperty(creature_n)) {
                    props.walking = outfiter_sprites_creature_walking[creature_n];
                }
                // Per-creature overrides (win over legacy maps)
                if (outfiter_creature_props.hasOwnProperty(creature_n)) {
                    custom = outfiter_creature_props[creature_n];
                    for (k in custom) {
                        if (custom.hasOwnProperty(k) && custom[k] !== undefined) {
                            props[k] = custom[k];
                        }
                    }
                }
                return props;
            },
            outfiter_pixels_get_sub = function (par) {

                par = outfiter_parameters_get({ x: 0, y: 0, w: 64, h: 64, src: 'main', pink: true }, par);
                var
                    big_canvas, context, r, p, m, $img, sx, sy, exact, sheet, row, from, to,
                    outfit_n = outfiter_names[outfiter_GET.outfit],
                    is_4096h = par.src === 'main' && outfiter_4096h[outfit_n] === true;

                if (par.src === 'mount') { big_canvas = canvas_mount; $img = ogebi('mount_image'); }
                else if (par.src === 'creature') { big_canvas = canvas_creature; $img = ogebi('creature_image'); }
                else { big_canvas = canvas_main; $img = ogebi('main_image'); }

                sx = (is_4096h && par.y >= 64 ? (Math.floor(par.y / 64) * 8) + par.x : par.x) * par.w;
                sy = (is_4096h && par.y >= 64 ? par.y - 64 : par.y) * par.h;
                exact = $img.data('outfiter_pixels');
                if (exact && exact.src === $img.attr('src')) {
                    // [standalone] exact pixels decoded from the PNG; outside the sheet stays transparent, like getImageData
                    sheet = exact.sheet;
                    r = canvas_work.getContext('2d').createImageData(par.w, par.h);
                    for (row = 0; row < par.h; row++) {
                        if (sy + row < 0 || sy + row >= sheet.height) { continue; }
                        from = Math.max(0, sx); to = Math.min(sheet.width, sx + par.w);
                        if (to > from) {
                            r.data.set(sheet.data.subarray(((sy + row) * sheet.width + from) * 4, ((sy + row) * sheet.width + to) * 4), (row * par.w + from - sx) * 4);
                        }
                    }
                } else {
                    context = big_canvas.getContext('2d');
                    r = context.getImageData(sx, sy, par.w, par.h);
                }
                if (par.pink) {
                    p = 0; m = r.width * r.height * 4;
                    while (p < m) { if (r.data[p] === 255 && r.data[p + 1] === 0 && r.data[p + 2] === 255) { r.data[p + 3] = 0; } p += 4; }
                }
                return r;
            },
            //merge pixel data
            outfiter_pixels_merge = function (bottomp, topp) {
                if (bottomp === false) { return topp; }
                if (topp === false) { return bottomp; }
                var
                    i, bpix = bottomp.data, tpix = topp.data, p = bottomp.width * bottomp.height,
                    pixr = p * 4, pixg, pixb, pixa, r1, g1, b1, a1,
                    res = canvas_work.getContext('2d').createImageData(bottomp.width, bottomp.height),
                    rpix;
                rpix = res.data;
                if (rpix.set) { rpix.set(bpix); }
                else { for (i = 0; i < bpix.length; i++) { rpix[i] = bpix[i]; } }
                while (p--) {
                    r1 = tpix[pixr -= 4];
                    g1 = tpix[pixg = pixr + 1];
                    b1 = tpix[pixb = pixr + 2];
                    a1 = tpix[pixa = pixr + 3];
                    if (a1 !== 0) {
                        rpix[pixr] = r1;
                        rpix[pixg] = g1;
                        rpix[pixb] = b1;
                        rpix[pixa] = a1;
                    }
                }
                return res;
            },
            //apply colors to pixel data
            outfiter_pixels_blend = function (main, blend, is_mount) {
                var
                    color_t = outfiter_color_t,
                    c1 = is_mount ? outfiter_GET.mc1 : outfiter_GET.c1,
                    c2 = is_mount ? outfiter_GET.mc2 : outfiter_GET.c2,
                    c3 = is_mount ? outfiter_GET.mc3 : outfiter_GET.c3,
                    c4 = is_mount ? outfiter_GET.mc4 : outfiter_GET.c4,
                    bpix = blend.data, mpix = main.data, p = blend.width * blend.height,
                    pixr = p * 4, pixg, pixb, r1, g1, b1;
                while (p--) {
                    r1 = bpix[pixr -= 4]; g1 = bpix[pixg = pixr + 1]; b1 = bpix[pixb = pixr + 2];
                    //change blend colors
                    if (r1 === 255 && g1 === 255 && b1 === 0) { r1 = color_t[c1][0]; g1 = color_t[c1][1]; b1 = color_t[c1][2]; }
                    else if (r1 === 255 && g1 === 0 && b1 === 0) { r1 = color_t[c2][0]; g1 = color_t[c2][1]; b1 = color_t[c2][2]; }
                    else if (r1 === 0 && g1 === 255 && b1 === 0) { r1 = color_t[c3][0]; g1 = color_t[c3][1]; b1 = color_t[c3][2]; }
                    else if (r1 === 0 && g1 === 0 && b1 === 255) { r1 = color_t[c4][0]; g1 = color_t[c4][1]; b1 = color_t[c4][2]; }
                    if (mpix[pixr] === 255 && mpix[pixg] === 0 && mpix[pixb] === 255) { mpix[pixb + 1] = 0; }
                    if (!(r1 === 255 && g1 === 0 && b1 === 255)) {
                        //Multiply
                        mpix[pixr] = r1 * mpix[pixr] / 255;
                        mpix[pixg] = g1 * mpix[pixg] / 255;
                        mpix[pixb] = b1 * mpix[pixb] / 255;
                    }
                }
                return main;
            },
            //get outfit pixel data merged and colored
            outfiter_pixels_get_out = function (anim) {
                var
                    pixel_data = false,
                    outfit_n = outfiter_names[outfiter_GET.outfit],
                    noaddons = outfiter_a_names[outfit_n] === true,
                    noride = outfiter_no_ride_names[outfit_n] === true,
                    pingpong = outfiter_pingpong_animation[outfit_n] === true,
                    //Don't treat "other" outfits differently
                    //mult_y = outfiter_GET.outfit >= 100 ? 1 : (noaddons ? 2 : 6),
                    mult_y = (noaddons ? 1 : 3) * (noride ? 1 : 2);
                anim = pingpong ? Math.abs(anim - (anim % (8 / 2)) * 2) : anim;
                var base_y = (outfiter_GET.mount ? (noaddons ? 1 : 3) : 0) + (anim * mult_y);
                base_y += (outfiter_GET.animate ?
                    (!outfiter_GET.sanim && outfiter_sprites_standing.hasOwnProperty(outfit_n) ?
                        outfiter_sprites_standing[outfit_n] : 0
                    ) : 0) * mult_y;
                $.each([true, outfiter_GET.addon1, outfiter_GET.addon2], function (i, v) {
                    if (v) {
                        pixel_data = outfiter_pixels_merge(
                            pixel_data,
                            outfiter_pixels_blend(
                                outfiter_pixels_get_sub({ x: outfiter_GET.facing * 2, y: base_y + i }),
                                outfiter_pixels_get_sub({ x: outfiter_GET.facing * 2 + 1, y: base_y + i })
                            )
                        );
                    }
                });
                return pixel_data;
            },
            //get mount pixel data merged and colored
            outfiter_pixels_get_mount = function (anim) {
                if (anim === undefined) { anim = 0; }
                var
                    pixel_data = false, colourisable, colourisable_mult, base_y_m,
                    mount_n = outfiter_mount_names[outfiter_GET.mount];
                if (outfiter_GET.mount) {
                    colourisable = outfiter_mount_colourisable[mount_n] === true;
                    colourisable_mult = colourisable ? 2 : 1;
                    base_y_m = anim + (outfiter_GET.animate ?
                        (!outfiter_GET.sanim && outfiter_sprites_mount_standing.hasOwnProperty(mount_n) ?
                            outfiter_sprites_mount_standing[mount_n] : 0
                        ) : 0
                    );
                    //base
                    pixel_data = outfiter_pixels_get_sub({ x: outfiter_GET.facing * colourisable_mult, y: base_y_m, src: 'mount' });
                    //blend color
                    if (colourisable) {
                        pixel_data = outfiter_pixels_merge(
                            false,
                            outfiter_pixels_blend(
                                pixel_data,
                                outfiter_pixels_get_sub({ x: outfiter_GET.facing * colourisable_mult + 1, y: base_y_m, src: 'mount' }),
                                true
                            )
                        );
                    }
                }
                return pixel_data;
            },
            // Get creature pixel data (supports colourisation + optional addons).
            // Sheet layout is derived from props so any 256-wide height works.
            outfiter_pixels_get_creature = function (anim) {
                if (anim === undefined) { anim = 0; }
                var
                    pixel_data = false,
                    creature_n = outfiter_creature_names[outfiter_GET.creature],
                    props, colourisable_mult, mult_y, addon2_row, base_y_c, standing_frames;
                if (outfiter_GET.creature) {
                    props = outfiter_creature_get_props(creature_n);
                    colourisable_mult = props.colourisable ? 2 : 1;
                    // One row per layer that exists: base, then addon1 (if any), then addon2 (if any).
                    // e.g. addon1 only -> 2 rows per frame; both addons -> 3 rows per frame.
                    mult_y = 1 + (props.addon1 ? 1 : 0) + (props.addon2 ? 1 : 0);
                    addon2_row = props.addon1 ? 2 : 1;
                    standing_frames = props.standing;
                    base_y_c = (anim * mult_y) + (outfiter_GET.animate ?
                        (!outfiter_GET.sanim ? standing_frames * mult_y : 0) : 0
                    );
                    // Base layer (always)
                    pixel_data = outfiter_pixels_get_sub({
                        x: outfiter_GET.facing * colourisable_mult,
                        y: base_y_c,
                        src: 'creature'
                    });
                    if (props.colourisable) {
                        pixel_data = outfiter_pixels_merge(
                            false,
                            outfiter_pixels_blend(
                                pixel_data,
                                outfiter_pixels_get_sub({
                                    x: outfiter_GET.facing * colourisable_mult + 1,
                                    y: base_y_c,
                                    src: 'creature'
                                }),
                                false
                            )
                        );
                    }
                    // Addon 1 layer
                    if (props.addon1 && outfiter_GET.addon1) {
                        pixel_data = outfiter_pixels_merge(
                            pixel_data,
                            props.colourisable ?
                                outfiter_pixels_blend(
                                    outfiter_pixels_get_sub({
                                        x: outfiter_GET.facing * colourisable_mult,
                                        y: base_y_c + 1,
                                        src: 'creature'
                                    }),
                                    outfiter_pixels_get_sub({
                                        x: outfiter_GET.facing * colourisable_mult + 1,
                                        y: base_y_c + 1,
                                        src: 'creature'
                                    }),
                                    false
                                ) :
                                outfiter_pixels_get_sub({
                                    x: outfiter_GET.facing * colourisable_mult,
                                    y: base_y_c + 1,
                                    src: 'creature'
                                })
                        );
                    }
                    // Addon 2 layer
                    if (props.addon2 && outfiter_GET.addon2) {
                        pixel_data = outfiter_pixels_merge(
                            pixel_data,
                            props.colourisable ?
                                outfiter_pixels_blend(
                                    outfiter_pixels_get_sub({
                                        x: outfiter_GET.facing * colourisable_mult,
                                        y: base_y_c + addon2_row,
                                        src: 'creature'
                                    }),
                                    outfiter_pixels_get_sub({
                                        x: outfiter_GET.facing * colourisable_mult + 1,
                                        y: base_y_c + addon2_row,
                                        src: 'creature'
                                    }),
                                    false
                                ) :
                                outfiter_pixels_get_sub({
                                    x: outfiter_GET.facing * colourisable_mult,
                                    y: base_y_c + addon2_row,
                                    src: 'creature'
                                })
                        );
                    }
                }
                return pixel_data;
            },
            //draw pixel data to a canvas
            outfiter_pixels_draw = function (par) {
                par = outfiter_parameters_get({ $canvas: $canvas_work, pixels: false, x: 0, y: 0, clear: false, resize: false }, par);
                if (par.pixels === false) { return; }
                if (par.resize) { par.$canvas.attr({ width: par.pixels.width, height: par.pixels.height }); }
                if (par.clear) { par.$canvas.attr({ width: par.$canvas[0].width, height: par.$canvas[0].height }); }
                par.$canvas[0].getContext('2d').putImageData(par.pixels, par.x, par.y);
            },
            //draw floor on canvas
            outfiter_floor_draw = function (par) {
                par = outfiter_parameters_get({ $canvas: $canvas_work, ctx: false, img: ogebi('floor_image')[0], floor_x: 0, floor_y: 0, clear: true }, par);
                if (!par.ctx) { par.ctx = par.$canvas[0].getContext('2d'); }
                var
                    floor_xs = [par.floor_x],
                    floor_ys = [par.floor_y];
                while (floor_xs[0] > 0) { floor_xs.unshift(floor_xs[0] - floor_spr_w); }
                while (floor_xs[floor_xs.length - 1] + floor_spr_w < floor_w) { floor_xs.push(floor_xs[floor_xs.length - 1] + floor_spr_w); }
                while (floor_ys[0] > 0) { floor_ys.unshift(floor_ys[0] - floor_spr_h); }
                while (floor_ys[floor_ys.length - 1] + floor_spr_h < floor_h) { floor_ys.push(floor_ys[floor_ys.length - 1] + floor_spr_h); }
                if (par.clear) { par.$canvas.attr({ width: par.$canvas[0].width, height: par.$canvas[0].height }); }
                floor_xs.forEach(function (floor_x) {
                    floor_ys.forEach(function (floor_y) {
                        par.ctx.drawImage(
                            ogebi('floor_image')[0],
                            0, 0, floor_spr_w, floor_spr_h,
                            floor_x, floor_y, floor_spr_w, floor_spr_h
                        );
                    });
                });
            },
            //get the limits to horizontally crop pixel data
            // Returns [left, right) — left inclusive, right exclusive — so hcrop keeps the
            // last non-transparent column (previously endx was inclusive and one px was lost).
            outfiter_pixels_hlimits = function (pixels) {
                var ppix = pixels.data, x, y, pixr, startx = false, endx = false;
                for (x = 0; x < pixels.width; x++) {
                    for (y = 0; y < pixels.height; y++) {
                        pixr = (y * pixels.width + x) * 4;
                        if (ppix[pixr + 3] !== 0) { startx = x; x = pixels.width; break; }
                    }
                    if (startx !== false) { break; }
                }
                // scan from the last valid column/row (width-1 / height-1)
                for (x = pixels.width - 1; x >= 0; x--) {
                    for (y = pixels.height - 1; y >= 0; y--) {
                        pixr = (y * pixels.width + x) * 4;
                        if (ppix[pixr + 3] !== 0) { endx = x; break; }
                    }
                    if (endx !== false) { break; }
                }
                // endx is inclusive; return exclusive right edge for hcrop (right - left)
                return (startx === false || endx === false) ? [0, pixels.width] : [startx, endx + 1];
            },
            //horizontally crops or extends area of pixel data
            outfiter_pixels_hcrop_expand = function (pixels, left, right, min_width) {
                if (min_width === undefined) { min_width = false; }
                var
                    ppix = pixels.data, npix, x, y, pixr, npixr, new_pixels,
                    neww = right - left,
                    x_extra = min_width === false ? 0 : neww < min_width ? Math.floor((min_width - neww) / 2) : 0;
                new_pixels = canvas_work.getContext('2d').createImageData(neww, pixels.height);
                npix = new_pixels.data;
                for (x = 0; x < neww; x++) {
                    for (y = 0; y < pixels.height; y++) {
                        pixr = (y * pixels.width + x + left) * 4;
                        npixr = (y * neww + x) * 4;
                        npix[npixr] = ppix[pixr];
                        npix[npixr + 1] = ppix[pixr + 1];
                        npix[npixr + 2] = ppix[pixr + 2];
                        npix[npixr + 3] = ppix[pixr + 3];
                    }
                }
                // pad to min_width (also when only 1px is missing: x_extra is then 0, and
                // such frames used to stay 63px wide)
                if (min_width !== false && neww < min_width) {
                    $canvas_work.attr({ width: min_width, height: pixels.height });
                    canvas_work.getContext('2d').putImageData(new_pixels, x_extra, 0);
                    new_pixels = canvas_work.getContext('2d').getImageData(0, 0, min_width, pixels.height);
                }
                return new_pixels;
            },
            // Controls that are locked while a sprite loads: buttons, checkboxes and radios,
            // except the list rows (users may pick another item at any time). Plain CSS
            // selectors keep this fast; it runs twice for every redraw.
            outfiter_lockable_controls = 'button, input[type="checkbox"], input[type="radio"]:not([name="radio_outfits"]):not([name="radio_mounts"]):not([name="radio_creatures"])',
            //toggle loading and some controls usability
            outfiter_hide_body = function (h, is_fail) {
                if (h === true) {
                    clearTimeout(outfiter_atime);
                    var
                        i = ogebi('.body_main_div .body_main', 1),
                        src = i.attr('src'),
                        new_src = is_fail ? error_img : loading_img;
                    ogebi(outfiter_lockable_controls, 1)
                        .not('.outfitm, .outfitp, .mountm, .mountp, .creaturem, .creaturep, .list_tab')
                        .prop({ disabled: true });
                    $this_main.addClass('outfiter_loading');
                    if (new_src && src !== new_src) {
                        outfiter_pan_x = 0;
                        outfiter_pan_y = 0;
                        outfiter_dragging = false;
                        i[0].style.setProperty('--outfiter-img-h', '128px');
                        i
                            .attr('src', '')
                            .attr({ src: new_src, alt: is_fail ? 'Sprite could not be loaded' : 'Loading' })
                            .css({ height: '', width: '', transform: 'translate(-50%, 0)', cursor: 'default' })
                            .attr({ height: 128, width: 128 })
                            .removeClass('body_main_with_floor is-zoomed is-dragging');
                    }
                }
                else {
                    ogebi(outfiter_lockable_controls, 1).filter(':disabled').prop({ disabled: false });
                    $this_main.removeClass('outfiter_loading');
                }
            },
            // Increases every time a new selection starts loading. Responses that arrive
            // for an older selection are ignored, so a slow download can never replace
            // the sprite the user picked afterwards.
            outfiter_load_token = 0,
            // Text shown under the preview (and read out by screen readers). Empty hides it.
            outfiter_status_timer = null,
            outfiter_set_status = function (message, is_error) {
                clearTimeout(outfiter_status_timer);
                ogebi('outfiter_status')
                    .text(message || '')
                    .toggleClass('is-error', !!is_error);
                // confirmations disappear on their own; errors stay until the next selection
                if (message && !is_error) {
                    outfiter_status_timer = setTimeout(function () { outfiter_set_status(''); }, 4000);
                }
            },
            // Show the error image plus a readable message, and log details for developers.
            outfiter_load_failed = function (token, file_url, reason) {
                if (token !== outfiter_load_token) { return; }
                if (window.console && console.error) {
                    console.error('[Outfitter] Could not load sprite sheet "' + file_url + '": ' + reason);
                }
                outfiter_hide_body(true, true);
                outfiter_set_status('Sorry, this sprite could not be loaded. Please pick another item or try again later.', true);
            },
            // [standalone] Where a sprite sheet is downloaded from (setting sprite_source).
            // On TibiaWiki every sheet is a wiki page, Outfiter:<Folder>/<Name> (for example
            // Outfiter:Male/Citizen), read as raw page text from the same site with
            // index.php?action=raw - the way the Outfitter on tibia.fandom.com has always
            // loaded them. Elsewhere it is the file <asset_folder><Folder>/<Name>.txt.
            // Page and file hold the same text: <pre id="Name">data:image/png;base64,...</pre>
            outfiter_sprite_from_wiki = (function () {
                var source = outfiter_settings.sprite_source;
                if (source === 'wiki') { return true; }
                if (source === 'files') { return false; }
                // 'auto' (default): the same test the Outfitter on TibiaWiki has always used
                return !!window.location.host.match(/(tibia|dantest)\.fandom\.com/);
            }()),
            outfiter_sprite_url = function (utype, iname) {
                if (outfiter_sprite_from_wiki) {
                    return ((window.mw && window.mw.config && window.mw.config.get('wgScript')) || '/index.php') +
                        '?title=Outfiter:' + utype + '/' + encodeURIComponent(iname) + '&action=raw';
                }
                return (outfiter_settings.asset_folder || 'base64/') + utype + '/' + iname + '.txt';
            },
            // get mount, outfit or creature sprite sheets
            outfiter_get_ajax = function (item_n, type, female_suffix) {
                var
                    token = outfiter_load_token,
                    iname = item_n + (female_suffix ? '_Female' : ''),
                    utype = type.substr(0, 1).toUpperCase() + type.substr(1),
                    file_url = outfiter_sprite_url(utype, iname), // [standalone] wiki page or file
                    retry_max = outfiter_setting_number('download_retries', 1),
                    retry_wait = outfiter_setting_number('retry_wait_ms', 500),
                    retry_i = 0,
                    // turn the downloaded file into the image of the right layer
                    use_text = function (text) {
                        var $img, sprite = outfiter_rules.parseSpriteFile(text, iname);
                        if (token !== outfiter_load_token) { return; } // user already picked something else
                        if (sprite.error) {
                            outfiter_load_failed(token, file_url, sprite.error);
                            return;
                        }
                        if (type === 'mount') { $img = ogebi('mount_image'); }
                        else if (type === 'creature') { $img = ogebi('creature_image'); }
                        else { $img = ogebi('main_image'); }
                        // [standalone] decode the PNG first (exact pixels), then show the image
                        var show = function (pixels) {
                            if (token !== outfiter_load_token) { return; }
                            // the exact pixels belong to this data URI only (see outfiter_pixels_get_sub)
                            $img.data({ outfiter_token: token, outfiter_file: file_url, outfiter_pixels: pixels ? { src: sprite.dataUri, sheet: pixels } : null });
                            $img.attr('src', '').attr('src', sprite.dataUri);
                        };
                        if (outfiter_png) {
                            outfiter_png.decodeBase64(sprite.base64).then(show, function (e) {
                                if (window.console && console.warn) { console.warn('[Outfitter] ' + file_url + ': exact PNG decoding failed, reading the canvas instead (' + (e && e.message) + ')'); }
                                show(null);
                            });
                        } else {
                            show(null);
                        }
                    },
                    preview_text = outfiter_preview && outfiter_preview.files ? outfiter_preview.files[utype + '/' + iname] : undefined,
                    ajax_call = function () {
                        $.ajax({
                            dataType: 'text',
                            success: use_text,
                            error: function (xhr) {
                                if (token !== outfiter_load_token) { return; }
                                retry_i++;
                                if (retry_i <= retry_max) { setTimeout(ajax_call, retry_wait); }
                                else {
                                    outfiter_load_failed(token, file_url, 'HTTP ' + (xhr && xhr.status) +
                                        // [standalone] name the usual cause on the wiki
                                        (outfiter_sprite_from_wiki && xhr && xhr.status === 404 ? ' (the wiki page Outfiter:' + utype + '/' + iname + ' does not exist)' : ''));
                                }
                            },
                            url: file_url
                        });
                    };
                // the Asset Helper's preview supplies the sprite of the item being added
                if (typeof preview_text === 'string') {
                    setTimeout(function () { use_text(preview_text); }, 0);
                    return;
                }
                ajax_call();
            },
            outfiter_load_outfit = function (param) {
                // show_outfit_prev save
                if (param !== 'mount') {
                    ogebi('show_outfit_prev').val(
                        ogebi('show_outfit').prop('checked') ? parseInt(ogebi('outfit').val(), 10) : outfiter_GET.outfit
                    );
                }
                outfiter_options_to_get();

                // creature vs outfit/mount are mutually exclusive
                if (param === 'creature' && outfiter_GET.creature !== 0) {
                    ogebi('outfit').val(outfiter_outfit_none_id);
                    ogebi('mount').val(0);
                    ogebi('radio_outfits_' + outfiter_outfit_none_id).prop('checked', true);
                    ogebi('radio_mounts_0').prop('checked', true);
                    outfiter_options_to_get();
                } else if ((param === 'outfit' || param === 'mount') && (outfiter_GET.outfit !== outfiter_outfit_none_id || outfiter_GET.mount !== 0)) {
                    ogebi('creature').val(0);
                    ogebi('radio_creatures_0').prop('checked', true);
                    outfiter_options_to_get();
                }

                var
                    outfit = outfiter_GET.outfit,
                    mount = outfiter_GET.mount,
                    creature = outfiter_GET.creature,
                    outfit_n = outfiter_names[outfit],
                    mount_n = outfiter_mount_names[mount],
                    creature_n = outfiter_creature_names[creature],
                    has_standing_animation_any = outfiter_sprites_standing.hasOwnProperty(outfit_n) || outfiter_sprites_mount_standing.hasOwnProperty(mount_n) || outfiter_sprites_creature_standing.hasOwnProperty(creature_n) || (creature > 0 && outfiter_creature_get_props(creature_n).standing > 1);

                if (outfiter_m_names[outfit_n] === true || outfiter_mount_names[mount] === undefined) {
                    mount = 0; ogebi('mount').val(0);
                    mount_n = outfiter_mount_names[mount];
                    ogebi('radio_mounts_0').trigger('click');
                    if (param === 'mount') { return; }
                    outfiter_options_to_get();
                }
                if (outfiter_u_names[outfit_n] === true) {
                    ogebi('female').prop({ checked: false });
                    if (param === 'female') { return; }
                    outfiter_options_to_get();
                }
                // Apply addon rules on every load (links used to keep addons the outfit
                // does not have, which drew an unrelated sprite row on top).
                (function () {
                    var cprops = creature > 0 ? outfiter_creature_get_props(creature_n) : null,
                        can1 = cprops ? !!cprops.addon1 : outfiter_a_names[outfit_n] !== true,
                        can2 = cprops ? !!cprops.addon2 : outfiter_a_names[outfit_n] !== true,
                        one_only = cprops ? !!cprops.exclusive_addons : outfiter_o_names[outfit_n] === true;
                    if (!can1) { ogebi('addon1').prop({ checked: false }); }
                    if (!can2) { ogebi('addon2').prop({ checked: false }); }
                    if (one_only && ogebi('addon1').is(':checked') && ogebi('addon2').is(':checked')) {
                        ogebi('addon2').prop({ checked: false });
                    }
                    outfiter_options_to_get();
                }());
                if (!has_standing_animation_any) {
                    ogebi('sanim').prop({ checked: false });
                    outfiter_options_to_get();
                }

                ogebi('radio_outfits_' + outfit).trigger('click');
                outfiter_hide_body(true);
                ogebi('outfit_name').text((
                    (outfiter_GET.female && outfiter_f_names[outfit_n]) ?
                        outfiter_f_names[outfit_n] : outfit_n
                ).replace(/_/g, ' '));
                ogebi('mount_name').text(mount_n.replace(/_/g, ' '));
                ogebi('creature_name').text(creature_n.replace(/_/g, ' '));

                outfiter_load_token++;
                outfiter_set_status('');
                outfiter_images_loaded[1] = mount === 0;
                outfiter_images_loaded[2] = creature === 0;
                outfiter_images_loaded[0] = false;

                if (mount !== 0) { outfiter_get_ajax(mount_n, 'mount'); }
                if (creature !== 0) { outfiter_get_ajax(creature_n, 'creature'); }
                outfiter_get_ajax(
                    outfit_n,
                    outfit >= 100 && outfit < 200 ? 'other' : (outfiter_GET.female ? 'female' : 'male'),
                    outfiter_GET.female && outfiter_f_suffix_inames[outfit_n] === true
                );
            },
            outfiter_do_get_outfit_pos = function (outfit) {
                var x;
                for (x = 0; x < outfiter_names_sorted.length; x++) { if (outfit === outfiter_names_sorted[x]) { break; } }
                if (outfiter_names_sorted[x] !== undefined) { return x; }
                return -1;
            },
            outfiter_do_get_mount_pos = function (mount) {
                var x;
                for (x = 0; x < outfiter_mount_names_sorted.length; x++) { if (mount === outfiter_mount_names_sorted[x]) { break; } }
                if (outfiter_mount_names_sorted[x] !== undefined) { return x; }
                return -1;
            },
            outfiter_do_get_creature_pos = function (creature) {
                var x;
                for (x = 0; x < outfiter_creature_names_sorted.length; x++) { if (creature === outfiter_creature_names_sorted[x]) { break; } }
                if (outfiter_creature_names_sorted[x] !== undefined) { return x; }
                return -1;
            },
            outfiter_do_creature = function (i, absolute) {
                var
                    creature = outfiter_GET.creature,
                    creature_pos = absolute ? outfiter_do_get_creature_pos(i) : outfiter_do_get_creature_pos(creature) + i;
                creature = outfiter_creature_names[outfiter_creature_names_sorted[creature_pos]];
                if (outfiter_creature_names_sorted[creature_pos] === undefined) {
                    if (creature_pos < 0) { creature_pos = outfiter_creature_names_sorted.length - 1; }
                    else if (creature_pos >= outfiter_creature_names_sorted.length) { creature_pos = 0; }
                }
                ogebi('show_creature_prev').val(
                    ogebi('show_creature').length && ogebi('show_creature').prop('checked') ? outfiter_creature_names_sorted[creature_pos] : outfiter_GET.creature
                );
                ogebi('creature').val(outfiter_creature_names_sorted[creature_pos]);
                outfiter_load_outfit('creature');
            },
            outfiter_do_mount = function (i, absolute) {
                var
                    mount = outfiter_GET.mount,
                    mount_pos = absolute ? outfiter_do_get_mount_pos(i) : outfiter_do_get_mount_pos(mount) + i;
                mount = outfiter_mount_names[outfiter_mount_names_sorted[mount_pos]];
                if (outfiter_mount_names_sorted[mount_pos] === undefined) {
                    if (mount_pos < 0) { mount_pos = outfiter_mount_names_sorted.length - 1; }
                    else if (mount_pos >= outfiter_mount_names_sorted.length) { mount_pos = 0; }
                }
                ogebi('show_mount_prev').val(
                    ogebi('show_mount').prop('checked') ? outfiter_mount_names_sorted[mount_pos] : outfiter_GET.mount
                );
                ogebi('mount').val(outfiter_mount_names_sorted[mount_pos]);
                outfiter_load_outfit('mount');
            },
            outfiter_do_outfit = function (i, absolute) {
                outfiter_options_to_get();
                var
                    mount = outfiter_GET.mount,
                    mount_pos = outfiter_do_get_mount_pos(mount),
                    outfit = outfiter_GET.outfit,
                    outfit_pos = (absolute ? outfiter_do_get_outfit_pos(i) : outfiter_do_get_outfit_pos(outfit) + i),
                    has_standing_animation;
                if (outfiter_names_sorted[outfit_pos] === undefined) {
                    if (outfit_pos < 0) { outfit_pos = outfiter_names_sorted.length - 1; }
                    else if (outfit_pos >= outfiter_names_sorted.length) { outfit_pos = 0; }
                }
                outfit = outfiter_names[outfiter_names_sorted[outfit_pos]];
                mount = outfiter_mount_names[outfiter_mount_names_sorted[mount_pos]];
                ogebi('outfit').val(outfiter_names_sorted[outfit_pos]);
                if (outfiter_a_names[outfit] === true) {
                    ogebi('addon1').prop({ checked: false });
                    ogebi('addon2').prop({ checked: false });
                }
                else if (outfiter_o_names[outfit] === true) {
                    if (ogebi('addon1').is(':checked')) { ogebi('addon2').prop({ checked: false }); }
                    else if (ogebi('addon2').is(':checked')) { ogebi('addon1').prop({ checked: false }); }
                }
                if (outfiter_m_names[outfit] === true || mount === undefined) {
                    ogebi('radio_mounts_0').trigger('click');
                    outfiter_options_to_get();
                    mount = outfiter_GET.mount;
                    mount_pos = outfiter_do_get_mount_pos(mount);
                }
                if (ogebi('sanim').is(':checked')) {
                    has_standing_animation = outfiter_sprites_standing.hasOwnProperty(outfit) ||
                        outfiter_sprites_mount_standing.hasOwnProperty(mount) ||
                        outfiter_sprites_creature_standing.hasOwnProperty(outfiter_creature_names[outfiter_GET.creature]);
                    if (!has_standing_animation) { ogebi('sanim').prop({ checked: false }); }
                }
                outfiter_load_outfit('outfit');
            },
            outfiter_animate_char = function () {
                clearTimeout(outfiter_atime);
                outfiter_acurrent++;
                if (outfiter_acurrent >= outfiter_aframes.length) { outfiter_acurrent = 0; }
                if (!ogebi('animate').is(':checked')) { return; }
                ogebi('.body_main_div .body_main', 1).attr('src', '').attr('src', outfiter_aframes[outfiter_acurrent]);
                outfiter_atime = setTimeout(outfiter_animate_char, outfiter_outfit_speed(outfiter_acurrent));
            },
            greatest_common_factor = function (x, y) {
                var a = Math.max(x, y), b = Math.min(x, y), c = 1, res;
                if (!(b > 0)) { return a > 0 ? a : 1; } // gcd(n, 0) = n; avoids an endless loop on 0 / NaN
                do {
                    c = a % b;
                    // capture last value of $b as the potential last GCF result
                    res = b;
                    // if $c did not = 0 we need to repeat with the values held in $b and $c
                    // at this point $b is higher than $c so we set up for the next iteration
                    // set $a to the higher number and $b to the lower number
                    a = b;
                    b = c;
                } while (c !== 0);
                return res;
            },
            least_common_multiple = function (x, y) {
                return (x * y) / greatest_common_factor(x, y);
            },
            use_special_delays = false,
            special_delays = [],
            outfiter_outfit_speed = function (i) {
                var
                    res = 100,
                    outfit_n = outfiter_names[outfiter_GET.outfit],
                    creature_n, props, frames;
                if (use_special_delays && special_delays && special_delays.length) {
                    res = special_delays[i % special_delays.length];
                }
                // Creature-specific timing when a creature is selected
                else if (outfiter_GET.creature > 0) {
                    creature_n = outfiter_creature_names[outfiter_GET.creature];
                    props = outfiter_creature_get_props(creature_n);
                    if (outfiter_GET.sanim) {
                        if (props.standing_delay !== null && props.standing_delay !== undefined) {
                            res = props.standing_delay;
                        } else {
                            frames = props.standing > 0 ? props.standing : 1;
                            res = 800 / frames;
                        }
                    } else {
                        if (props.walking_delay !== null && props.walking_delay !== undefined) {
                            res = props.walking_delay;
                        } else {
                            frames = props.walking > 0 ? props.walking : 8;
                            res = 800 / frames;
                        }
                    }
                    res = res < 100 ? 100 : res;
                }
                else {
                    res = 800 / (outfiter_sprites_walking.hasOwnProperty(outfit_n) ?
                        outfiter_sprites_walking[outfit_n] : 8
                    );
                    res = res < 100 ? 100 : res;
                }
                return res;
            },
            outfiter_do_display2 = function () {
                var
                    // Format: [column, row, width, leftOffset, rightOffset]
                    outfiter_letters = {
                        'À': [0, 5, 9, 0, 0], 'Á': [1, 5, 9, 0, 0], 'Â': [2, 5, 9, 0, 0], 'Ã': [3, 5, 9, 0, 0], 'Ä': [4, 5, 9, 0, 0], 'Å': [5, 5, 9, 0, 0], 'Æ': [6, 5, 12, 0, 0], 'Ç': [7, 5, 8, 0, 0],
                        'È': [8, 5, 8, 0, 0], 'É': [9, 5, 8, 0, 0], 'Ê': [10, 5, 8, 0, 0], 'Ë': [11, 5, 8, 0, 0], 'Ì': [12, 5, 6, 0, 0], 'Í': [13, 5, 6, 0, 0], 'Î': [14, 5, 6, 0, 0], 'Ï': [15, 5, 6, 0, 0],
                        'Ð': [16, 5, 9, 0, 0], 'Ñ': [17, 5, 9, 0, 0], 'Ò': [18, 5, 9, 0, 0], 'Ó': [19, 5, 9, 0, 0], 'Ô': [20, 5, 9, 0, 0], 'Õ': [21, 5, 9, 0, 0], 'Ö': [22, 5, 9, 0, 0], '×': [23, 5, 10, 0, 0],
                        'Ø': [24, 5, 9, 0, 0], 'Ù': [25, 5, 9, 0, 0], 'Ú': [26, 5, 9, 0, 0], 'Û': [27, 5, 9, 0, 0], 'Ü': [28, 5, 9, 0, 0], 'Ý': [29, 5, 8, 0, 0], 'Þ': [30, 5, 8, 0, 0], 'ß': [31, 5, 8, 0, 0],
                        'à': [0, 6, 8, 0, 0], 'á': [1, 6, 8, 0, 0], 'â': [2, 6, 8, 0, 0], 'ã': [3, 6, 8, 0, 0], 'ä': [4, 6, 8, 0, 0], 'å': [5, 6, 8, 0, 0], 'æ': [6, 6, 12, 0, 0], 'ç': [7, 6, 7, 0, 0],
                        'è': [8, 6, 8, 0, 0], 'é': [9, 6, 8, 0, 0], 'ê': [10, 6, 8, 0, 0], 'ë': [11, 6, 8, 0, 0], 'ì': [12, 6, 4, 0, 0], 'í': [13, 6, 4, 0, 0], 'î': [14, 6, 4, 0, 0], 'ï': [15, 6, 4, 0, 0],
                        'ð': [16, 6, 8, 0, 0], 'ñ': [17, 6, 8, 0, 0], 'ò': [18, 6, 8, 0, 0], 'ó': [19, 6, 8, 0, 0], 'ô': [20, 6, 8, 0, 0], 'õ': [21, 6, 8, 0, 0], 'ö': [22, 6, 8, 0, 0], '÷': [23, 6, 9, 0, 0],
                        'ø': [24, 6, 8, 0, 0], 'ù': [25, 6, 8, 0, 0], 'ú': [26, 6, 8, 0, 0], 'û': [27, 6, 8, 0, 0], 'ü': [28, 6, 8, 0, 0], 'ý': [29, 6, 8, 0, 0], 'þ': [30, 6, 8, 0, 0], 'ÿ': [31, 6, 8, 0, 0],
                        ' ': [0, 0, 4, 0, 0], '.': [14, 0, 4, 0, 0], '-': [13, 4, 6, 0, 0], ',': [12, 0, 4, 0, 0],
                        '@': [0, 1, 9, 0, 0], 'A': [1, 1, 9, 0, 0], 'B': [2, 1, 8, 0, 0], 'C': [3, 1, 8, 0, 0], 'D': [4, 1, 9, 0, 0], 'E': [5, 1, 8, 0, 0], 'F': [6, 1, 8, 0, 0], 'G': [7, 1, 9, 0, 0],
                        'H': [8, 1, 9, 0, 0], 'I': [9, 1, 6, 0, 0], 'J': [10, 1, 6, 1, 0], 'K': [11, 1, 8, 0, 0], 'L': [12, 1, 7, 0, 1], 'M': [13, 1, 10, 0, 0], 'N': [14, 1, 9, 0, 0], 'O': [15, 1, 9, 0, 0],
                        'P': [16, 1, 8, 0, 0], 'Q': [17, 1, 9, 0, 0], 'R': [18, 1, 8, 0, 1], 'S': [19, 1, 8, 0, 0], 'T': [20, 1, 8, 1, 1], 'U': [21, 1, 9, 0, 0], 'V': [22, 1, 8, 0, 0], 'W': [23, 1, 12, 0, 0],
                        'X': [24, 1, 8, 0, 0], 'Y': [25, 1, 8, 0, 0], 'Z': [26, 1, 8, 0, 0],
                        '\'': [7, 0, 4, 0, 0], 'a': [1, 2, 8, 0, 0], 'b': [2, 2, 8, 0, 0], 'c': [3, 2, 7, 0, 0], 'd': [4, 2, 8, 0, 0], 'e': [5, 2, 8, 0, 0], 'f': [6, 2, 5, 1, 1], 'g': [7, 2, 8, 0, 0],
                        'h': [8, 2, 8, 0, 0], 'i': [9, 2, 4, 0, 0], 'j': [10, 2, 5, 1, 0], 'k': [11, 2, 8, 0, 0], 'l': [12, 2, 4, 0, 0], 'm': [13, 2, 12, 0, 0], 'n': [14, 2, 8, 0, 0], 'o': [15, 2, 8, 0, 0],
                        'p': [16, 2, 8, 0, 0], 'q': [17, 2, 8, 0, 0], 'r': [18, 2, 6, 0, 1], 's': [19, 2, 7, 0, 0], 't': [20, 2, 5, 1, 1], 'u': [21, 2, 8, 0, 0], 'v': [22, 2, 8, 0, 0], 'w': [23, 2, 10, 0, 0],
                        'x': [24, 2, 8, 0, 0], 'y': [25, 2, 8, 0, 0], 'z': [26, 2, 7, 0, 0],
                        '0': [16, 0, 8, 0, 0], '1': [17, 0, 6, 0, 0], '2': [18, 0, 8, 0, 0], '3': [19, 0, 8, 0, 0], '4': [20, 0, 8, 0, 0],
                        '5': [21, 0, 8, 0, 0], '6': [22, 0, 8, 0, 0], '7': [23, 0, 8, 0, 0], '8': [24, 0, 8, 0, 0], '9': [25, 0, 8, 0, 0],
                    },
                    outfit_n = outfiter_names[outfiter_GET.outfit],
                    mount_n = outfiter_mount_names[outfiter_GET.mount],
                    creature_n = outfiter_creature_names[outfiter_GET.creature],
                    af_o = outfiter_GET.animate ?
                        (outfiter_GET.sanim ?
                            (outfiter_sprites_standing.hasOwnProperty(outfit_n) ?
                                outfiter_sprites_standing[outfit_n] +
                                (outfiter_pingpong_animation.hasOwnProperty(outfit_n) ?
                                    outfiter_sprites_standing[outfit_n] - 2 : 0) : 1
                            ) :
                            (outfiter_sprites_walking.hasOwnProperty(outfit_n) ?
                                outfiter_sprites_walking[outfit_n] +
                                (outfiter_pingpong_animation.hasOwnProperty(outfit_n) ?
                                    outfiter_sprites_walking[outfit_n] - 2 : 0) : 8
                            )
                        ) : 0,
                    af_m = outfiter_GET.mount ?
                        (outfiter_GET.animate ?
                            (outfiter_GET.sanim ?
                                (outfiter_sprites_mount_standing.hasOwnProperty(mount_n) ?
                                    outfiter_sprites_mount_standing[mount_n] : 1
                                ) :
                                (outfiter_sprites_mount_walking.hasOwnProperty(mount_n) ?
                                    outfiter_sprites_mount_walking[mount_n] : 8
                                )
                            ) : 0
                        ) : af_o,
                    // Creature frame counts come from outfiter_creature_get_props
                    af_c = outfiter_GET.creature ?
                        (outfiter_GET.animate ?
                            (outfiter_GET.sanim ?
                                outfiter_creature_get_props(creature_n).standing :
                                outfiter_creature_get_props(creature_n).walking
                            ) : 0
                        ) : 0,
                    done = false,
                    delays_o, delays_m, total_o, total_m,
                    keyframes_o, keyframes_m, keyframes,
                    has_creature = outfiter_GET.creature > 0,
                    af = has_creature ? af_c : ((af_o === 0 || af_m === 0) ? 0 : least_common_multiple(af_o, af_m)),
                    af_tmp,
                    afi,
                    frames_all = [],
                    frames_o = [],
                    frames_m = [],
                    frames_c = [],
                    pos_o,
                    pos_m,
                    pos_c,
                    limit_left = false,
                    limit_right = false,
                    pixel_data,
                    ctx_zoom,
                    ctx_work,
                    neww, newh,
                    output_image,
                    soft_mult = outfiter_GET.soft ? 2 : 1,
                    //name vars
                    bar_xpos = outfiter_GET.soft ? (outfiter_GET.outfit === 103 ? 44 : 82) : (outfiter_GET.outfit === 103 ? 16 : 34),
                    namew,
                    name_center = bar_xpos + 13,
                    name_left,
                    name_right,
                    char_name = decodeURIComponent(outfiter_GET.charn).split(''),
                    lastpos,
                    //floor
                    floor_offset = { x: 1, y: 1 },
                    floor_move = outfiter_GET.animate && !outfiter_GET.sanim && outfiter_no_floor_move_names[outfit_n] !== true,
                    floor_x,
                    floor_y,
                    //
                    has_standing_animation_o = outfiter_GET.animate && outfiter_sprites_standing.hasOwnProperty(outfit_n),
                    has_standing_animation_m = outfiter_GET.animate && outfiter_sprites_mount_standing.hasOwnProperty(mount_n),
                    has_standing_animation_any = outfiter_sprites_standing.hasOwnProperty(outfit_n) || outfiter_sprites_mount_standing.hasOwnProperty(mount_n) || (outfiter_GET.creature > 0 && outfiter_creature_get_props(creature_n).standing > 1) || outfiter_sprites_creature_standing.hasOwnProperty(creature_n),
                    has_outfit = outfiter_GET.outfit !== outfiter_outfit_none_id,
                    can_have_mount = outfiter_m_names[outfit_n] !== true && has_outfit,
                    can_color_mount = outfiter_mount_colourisable[mount_n] === true,
                    show_mount_prev = parseInt(ogebi('show_mount_prev').val(), 10),
                    show_mount_checked = false,
                    show_mount_disabled = false,
                    show_outfit_prev = parseInt(ogebi('show_outfit_prev').val(), 10),
                    show_outfit_checked = false,
                    show_outfit_disabled = false,
                    draw_text_char = function (i) {
                        var v = char_name[i];
                        if (outfiter_letters.hasOwnProperty(v)) {
                            ctx_zoom.drawImage(
                                ogebi('letters_image')[0],
                                outfiter_letters[v][0] * 16 - outfiter_letters[v][3],
                                outfiter_letters[v][1] * 16,
                                outfiter_letters[v][2] + outfiter_letters[v][3] + outfiter_letters[v][4], 15,
                                lastpos + 1 + floor_offset.x - outfiter_letters[v][3],
                                (outfiter_GET.soft ? 48 : 16) - 1 + floor_offset.y,
                                outfiter_letters[v][2] + outfiter_letters[v][3] + outfiter_letters[v][4], 15
                            );
                            lastpos += outfiter_letters[v][2];
                        }
                    },
                    namew_add = function (i) { if (outfiter_letters.hasOwnProperty(char_name[i])) { namew += outfiter_letters[char_name[i]][2]; } },
                    array_fill = function (amount, val) {
                        var i, ret = [];
                        for (i = 0; i < amount; i++) { ret.push(typeof val === 'function' ? val(i) : val); }
                        return ret;
                    };
                //clean saved image frames
                outfiter_aframes = [];
                //clear canvases
                $canvas_main.attr({ width: canvas_main.width, height: canvas_main.height });
                $canvas_mount.attr({ width: canvas_mount.width, height: canvas_mount.height });
                $canvas_creature.attr({ width: canvas_creature.width, height: canvas_creature.height });
                //fill canvases with images
                try { canvas_main.getContext('2d').drawImage(ogebi('main_image')[0], 0, 0); } catch (ignore) { }
                try { canvas_mount.getContext('2d').drawImage(ogebi('mount_image')[0], 0, 0); } catch (ignore) { }
                try { canvas_creature.getContext('2d').drawImage(ogebi('creature_image')[0], 0, 0); } catch (ignore) { }

                ctx_zoom = canvas_zoom.getContext('2d');
                ctx_work = canvas_work.getContext('2d');
                use_special_delays = false;
                // Creature per-frame delay arrays (standing_delays / walking_delays)
                if (has_creature) {
                    (function () {
                        var cprops = outfiter_creature_get_props(creature_n), delay_arr = null, di;
                        if (outfiter_GET.sanim && cprops.standing_delays && cprops.standing_delays.length) {
                            delay_arr = cprops.standing_delays;
                        } else if (!outfiter_GET.sanim && cprops.walking_delays && cprops.walking_delays.length) {
                            delay_arr = cprops.walking_delays;
                        }
                        if (delay_arr) {
                            special_delays = [];
                            for (di = 0; di < delay_arr.length; di++) {
                                special_delays[di] = delay_arr[di];
                            }
                            use_special_delays = true;
                            af = delay_arr.length;
                        }
                    }());
                }
                if (outfiter_GET.sanim && (
                    outfiter_special_delays_standing.hasOwnProperty(outfit_n) ||
                    outfiter_special_delays_mount_standing.hasOwnProperty(mount_n))
                ) {
                    delays_o = [];
                    delays_m = [];
                    var special_o = outfiter_special_delays_standing.hasOwnProperty(outfit_n);
                    var special_m = outfiter_special_delays_mount_standing.hasOwnProperty(mount_n);
                    if (special_o && special_m) {
                        delays_o = outfiter_special_delays_standing[outfit_n];
                        delays_m = outfiter_special_delays_mount_standing[mount_n];
                    } else if (special_o) {
                        delays_o = outfiter_special_delays_standing[outfit_n];
                        if (outfiter_sprites_mount_standing.hasOwnProperty(mount_n)) {
                            delays_m = array_fill(outfiter_sprites_mount_standing[mount_n], 100);
                        } else {
                            delays_m = [delays_o.reduce(function (a, b) { return Math.min(a, b); })];
                        }
                    } else if (special_m) {
                        delays_m = outfiter_special_delays_mount_standing[mount_n];
                        if (outfiter_sprites_standing.hasOwnProperty(outfit_n)) {
                            delays_o = array_fill(outfiter_sprites_standing[outfit_n], 100);
                        } else {
                            delays_o = [delays_m.reduce(function (a, b) { return Math.min(a, b); })];
                        }
                    }
                    total_o = delays_o.reduce(function (a, b) { return a + b; });
                    total_m = delays_m.reduce(function (a, b) { return a + b; });
                    var
                        anim_duration = least_common_multiple(total_o, total_m),
                        delays_all_o = [],
                        delays_all_m = [],
                        d_all_i, keyframes_i;
                    keyframes_o = [];
                    keyframes_m = [];
                    keyframes = [];
                    special_delays = [];
                    for (d_all_i = 0; d_all_i < anim_duration / total_o; d_all_i++) {
                        delays_all_o = delays_all_o.concat(delays_o);
                    }
                    for (d_all_i = 0; d_all_i < anim_duration / total_m; d_all_i++) {
                        delays_all_m = delays_all_m.concat(delays_m);
                    }
                    delays_all_o.reduce(function (a, b, i) { return (keyframes_o[i] = a + b); }, 0);
                    delays_all_m.reduce(function (a, b, i) { return (keyframes_m[i] = a + b); }, 0);
                    keyframes = keyframes_o.concat(keyframes_m).sort(function (a, b) { return a - b; });
                    keyframes = keyframes.filter(function (v, i) { return keyframes.indexOf(v) === i; });
                    keyframes.unshift(0);
                    for (keyframes_i = 1; keyframes_i < keyframes.length; keyframes_i++) {
                        special_delays[keyframes_i - 1] = keyframes[keyframes_i] - keyframes[keyframes_i - 1];
                    }
                    use_special_delays = true;
                    af = keyframes.length - 1;
                    //console.log(delays_o.join(','));
                    //console.log(keyframes_o.join(','));
                    //console.log(delays_m.join(','));
                    //console.log(keyframes_m.join(','));
                    //console.log(keyframes.join(','));
                    //console.log(special_delays.join(','));
                }
                //floor_move frame adjust
                if (floor_move && af > 0) {
                    af_tmp = least_common_multiple(af, floor_spr_w / floor_move_per_frame);
                    af = af_tmp < 128 ? af_tmp : af;
                }
                //getting animation frame
                var kf_red = function (a, b) { return keyframes[afi + 1] < b ? a : b; };
                for (afi = 0; afi < af || (af === 0 && done === false); afi++) {
                    //get basic data
                    if (af === 0) {
                        if (has_creature) {
                            pixel_data = outfiter_pixels_get_creature(0);
                        } else {
                            pixel_data = outfiter_pixels_merge(outfiter_pixels_get_mount(0), outfiter_pixels_get_out(0));
                        }
                        done = true;
                    } else if (use_special_delays) {
                        if (has_creature) {
                            // Creature delay-array animation: one frame index per special_delays entry
                            pos_c = afi % special_delays.length;
                            if (!frames_c[pos_c]) { frames_c[pos_c] = outfiter_pixels_get_creature(pos_c); }
                            pixel_data = frames_c[pos_c];
                        } else {
                            pos_o = keyframes_o.indexOf(keyframes_o.reduce(kf_red));
                            pos_o = pos_o % delays_o.length;
                            pos_m = keyframes_m.indexOf(keyframes_m.reduce(kf_red));
                            pos_m = pos_m % delays_m.length;
                            //console.log({afi: afi, pos_o: pos_o, pos_m: pos_m});
                            if (!frames_m[pos_m]) { frames_m[pos_m] = outfiter_pixels_get_mount(pos_m); }
                            if (!frames_o[pos_o]) { frames_o[pos_o] = outfiter_pixels_get_out(pos_o); }
                            pixel_data = outfiter_pixels_merge(frames_m[pos_m], frames_o[pos_o]);
                        }
                    } else {
                        if (has_creature) {
                            // Frame index only; standing-row offset is applied inside outfiter_pixels_get_creature
                            pos_c = afi % af_c;
                            if (!frames_c[pos_c]) { frames_c[pos_c] = outfiter_pixels_get_creature(pos_c); }
                            pixel_data = frames_c[pos_c];
                        } else {
                            pos_o = (afi % af_o) + (has_standing_animation_o ? 0 : (outfiter_GET.sanim ? 0 : 1));
                            pos_m = (afi % af_m) + (has_standing_animation_m ? 0 : (outfiter_GET.sanim ? 0 : 1));
                            //console.log({afi: afi, pos_o: pos_o, pos_m: pos_m});
                            if (!frames_m[pos_m]) { frames_m[pos_m] = outfiter_pixels_get_mount(pos_m); }
                            if (!frames_o[pos_o]) { frames_o[pos_o] = outfiter_pixels_get_out(pos_o); }
                            pixel_data = outfiter_pixels_merge(frames_m[pos_m], frames_o[pos_o]);
                        }
                    }
                    //floor
                    if (outfiter_GET.floor) {
                        //resize/reposition
                        $canvas_work.attr({ width: floor_w, height: floor_h });
                        floor_offset.x = (floor_w - 64) / 2;
                        floor_offset.y = floor_offset_y;
                        outfiter_pixels_draw({ pixels: pixel_data, x: floor_offset.x, y: floor_offset.y });
                        pixel_data = ctx_work.getImageData(0, 0, canvas_work.width, canvas_work.height);
                        //coords (0 north 1 east 2 south 3 west)
                        floor_x = (floor_move && (outfiter_GET.facing % 2) ? (afi * floor_move_per_frame * (outfiter_GET.facing === 1 ? -1 : 1)) : 0) - floor_offset_x;
                        floor_y = (floor_move && !(outfiter_GET.facing % 2) ? (afi * floor_move_per_frame * (outfiter_GET.facing === 2 ? -1 : 1)) : 0) - floor_offset_y;
                        outfiter_floor_draw({ ctx: ctx_work, floor_x: floor_x, floor_y: floor_y });
                        //merge
                        pixel_data = outfiter_pixels_merge(
                            ctx_work.getImageData(0, 0, canvas_work.width, canvas_work.height),
                            pixel_data
                        );
                        //update offset
                        floor_offset.x *= soft_mult;
                        floor_offset.y *= soft_mult;
                    }
                    else {
                        $canvas_work.attr({ width: 64, height: 64 });
                    }
                    //draw normal
                    outfiter_pixels_draw({ pixels: pixel_data, clear: true });
                    //draw zoomed
                    $canvas_zoom.attr({ width: canvas_work.width * soft_mult, height: canvas_work.height * soft_mult });
                    ctx_zoom.drawImage(
                        canvas_work,
                        0, 0, canvas_work.width, canvas_work.height,
                        0, 0, canvas_work.width * soft_mult, canvas_work.height * soft_mult
                    );
                    pixel_data = ctx_zoom.getImageData(0, 0, canvas_zoom.width, canvas_zoom.height);
                    //hp bar
                    if (outfiter_GET.hpbar) {
                        ctx_zoom.drawImage(
                            ogebi('hp_bar')[0],
                            0, 0, 64, 64,
                            bar_xpos + floor_offset.x, (outfiter_GET.soft ? 60 : 28) + floor_offset.y, 64, 64
                        );
                        pixel_data = ctx_zoom.getImageData(0, 0, canvas_zoom.width, canvas_zoom.height);
                    }
                    //name
                    if (outfiter_GET.charn !== '') {
                        namew = 0;
                        name_left = 0;
                        name_right = 0;
                        //get total length
                        $.each(char_name, namew_add);
                        namew += 2;
                        //resize canvas if needed and set start position
                        if (canvas_zoom.width - name_center < namew / 2) { name_right = Math.ceil((namew / 2) - (canvas_zoom.width - name_center)); }
                        if (name_center < namew / 2) { name_left = Math.ceil((namew / 2) - name_center); }
                        $canvas_zoom.attr({ width: canvas_zoom.width + name_left + name_right });
                        outfiter_pixels_draw({ $canvas: $canvas_zoom, pixels: pixel_data, x: name_left });
                        lastpos = name_center + name_left - Math.floor(namew / 2);
                        //draw the text
                        $.each(char_name, draw_text_char);
                        pixel_data = ctx_zoom.getImageData(0, 0, canvas_zoom.width, canvas_zoom.height);
                    }
                    //save frame pixel_data
                    frames_all[afi] = pixel_data;
                }
                //get limits
                if (outfiter_GET.floor) {
                    limit_left = 0;
                    limit_right = canvas_zoom.width;
                } else {
                    $.each(frames_all, function (i) {
                        var limits = outfiter_pixels_hlimits(frames_all[i]);
                        limit_left = limit_left === false ? limits[0] : Math.min(limits[0], limit_left);
                        limit_right = limit_right === false ? limits[1] : Math.max(limits[1], limit_right);
                    });
                }

                $.each(frames_all, function (i) {
                    frames_all[i] = outfiter_pixels_hcrop_expand(frames_all[i], limit_left, limit_right, 64 * soft_mult);
                    outfiter_pixels_draw({ $canvas: $canvas_zoom, pixels: frames_all[i], resize: true });
                    outfiter_aframes[i] = canvas_zoom.toDataURL();
                });

                output_image = outfiter_aframes[0];

                if (outfiter_bake_silent) {
                    return;
                }

                if (outfiter_GET.animate) {
                    outfiter_animate_char();
                }

                neww = frames_all[0].width * 2 / soft_mult;
                newh = frames_all[0].height * 2 / soft_mult;
                outfiter_base_w = neww;
                outfiter_base_h = newh;
                ogebi('.body_main_div .body_main', 1)
                    .attr('src', '')
                    .attr({ src: output_image, alt: outfiter_describe_preview() }).toggleClass('body_main_with_floor', outfiter_GET.floor);
                outfiter_fit_zoom();
                outfiter_apply_zoom();

                ogebi('anistep_step_cont').empty();
                if (ogebi('anistep').is(':checked') && outfiter_aframes && outfiter_aframes.length) {
                    $.each(outfiter_aframes, function (i, v) {
                        ogebi('anistep_step_cont').append(
                            $('<div />', { class: 'anistep_step' }).append(
                                $('<img />', {
                                    alt: 'Animation step ' + (i + 1),
                                    title: 'Step ' + (i + 1),
                                    src: v
                                })
                            )
                        );
                    });
                    ogebi('anistep_panel').addClass('is-visible');
                } else {
                    ogebi('anistep_panel').removeClass('is-visible');
                }

                ogebi('template_code_code_cont').empty();
                if (ogebi('template_code').is(':checked')) {
                    ogebi('template_code_code_cont').append(
                        $('<span />', { class: 'url_input_text', html: 'Template:&nbsp;' }),
                        // a one-line field like the Link field above it (same look, see css)
                        $('<span />', { class: 'template_code_out' }).append(
                            $('<input />', {
                                type: 'text',
                                class: 'dark_input template_code_code',
                                readonly: 'readonly',
                                'aria-label': 'Template code'
                            }).val('{{Outfitter|' + outfiter_gen_template() + '}}')
                        ),
                        $('<button />', {
                            type: 'button',
                            class: 'copy_btn copy_template',
                            title: 'Copy the template code',
                            'aria-label': 'Copy template'
                        })
                    );
                }

                outfiter_hide_body(false);
                outfiter_apply_zoom();

                // Colours: what can be recoloured right now? A recolourable creature uses the
                // "Outfit" colours (c1-c4); the "Mount" colours (mc1-mc4) only exist for
                // recolourable mounts. The palette always edits the selected target, so the
                // target is switched when the other one is the only thing that can change.
                (function () {
                    var cprops = has_creature ? outfiter_creature_get_props(creature_n) : null,
                        can_main = has_creature ? cprops.colourisable === true : has_outfit,
                        can_mnt = !has_creature && can_color_mount,
                        target = ogebi('[name="radio_colourise"]:checked', 1).val(),
                        nothing = !can_main && !can_mnt;
                    if (target === 'mount' && !can_mnt && can_main) { target = 'outfit'; }
                    if (target === 'outfit' && !can_main && can_mnt) { target = 'mount'; }
                    ogebi('[name="radio_colourise"][value="' + target + '"]', 1).prop({ checked: true }).trigger('change');
                    // choosing a target only makes sense when both can be coloured
                    ogebi('[name="radio_colourise"]', 1).prop({ disabled: !(can_main && can_mnt) }).parent().toggleClass('disabled', !(can_main && can_mnt));
                    ogebi('colourise_copy').prop({ disabled: !(can_main && can_mnt) });
                    ogebi('colourise_random').prop({ disabled: nothing });
                    ogebi('colors_cont').toggleClass('is-unavailable', nothing);
                    ogebi('dcolor_table').attr('aria-disabled', nothing ? 'true' : 'false');
                    if (has_creature) {
                        ogebi('female').parent().toggleClass('disabled', true);
                        // Per-addon enable based on creature props
                        ogebi('addon1').parent().toggleClass('disabled', !cprops.addon1);
                        ogebi('addon2').parent().toggleClass('disabled', !cprops.addon2);
                        if (!cprops.addon1) { ogebi('addon1').prop({ checked: false }); }
                        if (!cprops.addon2) { ogebi('addon2').prop({ checked: false }); }
                    } else {
                        ogebi('female').parent().toggleClass('disabled', outfiter_u_names[outfit_n] === true);
                        ogebi('.addon1, .addon2', 1).parent().toggleClass('disabled', outfiter_a_names[outfit_n] === true);
                    }
                }());
                ogebi('sanim').prop({ disabled: !has_standing_animation_any }).parent().toggleClass('disabled', !has_standing_animation_any);

                if (outfiter_GET.outfit === outfiter_outfit_none_id && show_outfit_prev === outfiter_outfit_none_id) { show_outfit_disabled = true; }
                else { show_outfit_checked = has_outfit; }
                ogebi('show_outfit').prop({ checked: show_outfit_checked, disabled: show_outfit_disabled }).parent().toggleClass('disabled', show_outfit_disabled);

                if ((has_outfit && !can_have_mount) || (!outfiter_GET.mount && !show_mount_prev)) { show_mount_disabled = true; }
                show_mount_checked = !!outfiter_GET.mount;
                ogebi('show_mount').prop({ checked: show_mount_checked, disabled: show_mount_disabled }).parent().toggleClass('disabled', show_mount_disabled);

                var show_creature_prev2 = parseInt(ogebi('show_creature_prev').val(), 10),
                    show_creature_checked = false, show_creature_disabled = false;
                if (!outfiter_GET.creature && !show_creature_prev2) { show_creature_disabled = true; }
                show_creature_checked = !!outfiter_GET.creature;
                ogebi('show_creature').prop({ checked: show_creature_checked, disabled: show_creature_disabled }).parent().toggleClass('disabled', show_creature_disabled);

                ogebi('.mountm, .mountp', 1).parent().toggleClass('disabled', !can_have_mount);
                outfiter_sync_lists();
                outfiter_gen_url();
            },
            outfiter_do_display = function () {
                var display2_delay;
                outfiter_options_to_get();
                outfiter_hide_body(true);
                clearTimeout(outfiter_atime);
                display2_delay = (outfiter_GET.animate && outfiter_apng_supported === '') ? 1500 : 1;
                outfiter_ui_images_ready.always(function () {
                    setTimeout(outfiter_do_display2, display2_delay);
                });
            },
            outfiter_do_addon = function (id) {
                id = (typeof id === 'number') ? id : 0;
                var
                    tmp, has_standing_animation,
                    outfit_n = outfiter_names[outfiter_GET.outfit],
                    mount_n = outfiter_mount_names[outfiter_GET.mount],
                    creature_n = outfiter_creature_names[outfiter_GET.creature],
                    cprops;
                if (outfiter_GET.creature > 0) {
                    // Creature-mode addon rules (per-creature props)
                    cprops = outfiter_creature_get_props(creature_n);
                    if (!cprops.addon1 && !cprops.addon2) {
                        ogebi('addon1, .addon2').prop({ checked: false });
                        if (id) { return; }
                    } else {
                        if (!cprops.addon1) { ogebi('addon1').prop({ checked: false }); }
                        if (!cprops.addon2) { ogebi('addon2').prop({ checked: false }); }
                        // Mutually exclusive addons when configured
                        if (id && cprops.exclusive_addons) {
                            tmp = ogebi('addon' + id).is(':checked');
                            ogebi('addon1, .addon2').prop({ checked: false });
                            if (tmp && ((id === 1 && cprops.addon1) || (id === 2 && cprops.addon2))) {
                                ogebi('addon' + id).prop({ checked: true });
                            }
                        }
                    }
                } else if (outfiter_a_names[outfit_n] === true) {
                    ogebi('addon1, .addon2').prop({ checked: false });
                    if (id) { return; }
                }
                else if (id && outfiter_o_names[outfit_n] === true) {
                    tmp = ogebi('addon' + id).is(':checked');
                    ogebi('addon1, .addon2').prop({ checked: false });
                    if (tmp) { ogebi('addon' + id).prop({ checked: true }); }
                }
                if (ogebi('sanim').is(':checked')) {
                    has_standing_animation = outfiter_sprites_standing.hasOwnProperty(outfit_n) ||
                        outfiter_sprites_mount_standing.hasOwnProperty(mount_n) ||
                        outfiter_sprites_creature_standing.hasOwnProperty(creature_n) ||
                        (outfiter_GET.creature > 0 && outfiter_creature_get_props(creature_n).standing > 1);
                    if (!has_standing_animation) { ogebi('sanim').prop({ checked: false }); }
                    if (!ogebi('animate').is(':checked')) {
                        if ($(this).hasClass('animate')) { ogebi('sanim').prop({ checked: false }); }
                        else if ($(this).hasClass('sanim')) { ogebi('animate').prop({ checked: true }); }
                    }
                }
                if (outfiter_m_names[outfit_n] === true) { ogebi('mount').val(0); ogebi('radio_mounts_0').trigger('click'); }
                outfiter_do_display();
            },
            outfiter_do_facing = function (i) {
                var facing = parseInt(ogebi('facing').val(), 10) + parseInt(i, 10);
                if (facing < 0) { facing = 3; }
                else if (facing > 3) { facing = 0; }
                ogebi('facing').val(facing);
                outfiter_do_display();
            },
            /* Pan is unrestricted when zoomed so the outfit can be dragged wherever needed. */
            outfiter_clamp_pan = function () {
                if (outfiter_zoom <= 1) {
                    outfiter_pan_x = 0;
                    outfiter_pan_y = 0;
                }
            },
            // Narrow-screen layout (keep in sync with the @media rule in css/outfitter.css).
            outfiter_compact_query = '(max-width: 1180px)',
            outfiter_is_compact = function () {
                return !!(window.matchMedia && window.matchMedia(outfiter_compact_query).matches);
            },
            outfiter_zoom_user_set = false, // true once the user used the zoom buttons / wheel
            // Size of the preview box on narrow screens. Reading an element's size forces the
            // browser to lay out the whole page, so it is measured once and again only after
            // a resize / rotation (see the resize handler in outfiter_init).
            outfiter_box_size = null,
            outfiter_preview_box_size = function () {
                var box;
                if (!outfiter_box_size) {
                    box = ogebi('body_main_div')[0];
                    outfiter_box_size = box ? { w: box.clientWidth, h: box.clientHeight } : { w: 0, h: 0 };
                }
                return outfiter_box_size;
            },
            // Until the user zooms, pick the zoom that suits the preview box:
            //  - narrow screens: the largest zoom (up to the default) at which the sprite fits;
            //  - wide screens: bigger than the default (up to auto_zoom_max in
            //    js/outfitter-settings.js) when the sprite still fits with room for the
            //    buttons, otherwise as on narrow screens.
            outfiter_fit_zoom = function () {
                var box, z,
                    def = outfiter_setting_number('default_zoom', 2),
                    fits = function (zoom, margin_w, margin_h) {
                        return outfiter_base_w * zoom <= box.w - margin_w && outfiter_base_h * zoom <= box.h - margin_h;
                    };
                if (outfiter_zoom_user_set) { return; }
                box = outfiter_preview_box_size();
                if (!box.w) { return; }
                z = def;
                if (!outfiter_is_compact()) {
                    z = Math.min(Math.max(def, outfiter_setting_number('auto_zoom_max', 3)), outfiter_zoom_max);
                    while (z > def && !fits(z, 16, 72)) { z--; }
                }
                while (z > outfiter_zoom_min && !fits(z, 0, 0)) { z--; }
                // Still too big at the smallest zoom (only the floor scene, on phones
                // narrower than about 340px): shrink it just enough to fit instead of
                // cutting off its edges. All other cases use whole-number zoom steps,
                // which keep the pixel art sharp.
                if (!fits(z, 0, 0)) {
                    z = Math.max(0.25, Math.floor(Math.min(box.w / outfiter_base_w, box.h / outfiter_base_h) * 100) / 100);
                }
                outfiter_zoom = z;
            },
            outfiter_apply_zoom = function () {
                var
                    $img = ogebi('.body_main_div .body_main', 1),
                    w = Math.round(outfiter_base_w * outfiter_zoom),
                    h = Math.round(outfiter_base_h * outfiter_zoom),
                    box, tx;
                // used by the narrow-screen CSS to centre the sprite vertically
                if ($img[0]) { $img[0].style.setProperty('--outfiter-img-h', h + 'px'); }
                // Touch-dragging (panning) is allowed whenever zoomed in on the desktop layout
                // (as before). On narrow screens only when the sprite is bigger than the
                // preview, so swiping over it still scrolls the page on phones.
                if (outfiter_is_compact()) {
                    box = outfiter_preview_box_size();
                    $img.toggleClass('is-pannable', outfiter_zoom > 1 && (w > box.w || h > box.h));
                } else {
                    $img.toggleClass('is-pannable', outfiter_zoom > 1);
                }
                if (outfiter_zoom <= 1) {
                    outfiter_pan_x = 0;
                    outfiter_pan_y = 0;
                }
                tx = 'translate(calc(-50% + ' + outfiter_pan_x + 'px), ' + outfiter_pan_y + 'px)';
                $img
                    .css({
                        height: h,
                        width: w,
                        transform: tx,
                        cursor: outfiter_zoom > 1 ? (outfiter_dragging ? 'grabbing' : 'grab') : 'default'
                    })
                    .attr({ height: h, width: w })
                    .toggleClass('is-zoomed', outfiter_zoom > 1)
                    .toggleClass('is-dragging', outfiter_dragging);
                ogebi('zoomin').prop({ disabled: outfiter_zoom >= outfiter_zoom_max });
                ogebi('zoomout').prop({ disabled: outfiter_zoom <= outfiter_zoom_min });
            },
            outfiter_do_zoom = function (delta) {
                var cur = outfiter_zoom, next;
                // from a shrunk-to-fit size (see outfiter_fit_zoom) zooming in goes to the
                // next whole step, and zooming out does nothing
                if (cur % 1) { next = delta > 0 ? Math.ceil(cur) : cur; }
                else { next = cur + parseInt(delta, 10); }
                outfiter_zoom_user_set = true;
                if (next < outfiter_zoom_min) { next = Math.min(cur, outfiter_zoom_min); }
                else if (next > outfiter_zoom_max) { next = outfiter_zoom_max; }
                if (next === outfiter_zoom) { return; }
                outfiter_zoom = next;
                if (outfiter_zoom <= 1) {
                    outfiter_pan_x = 0;
                    outfiter_pan_y = 0;
                }
                outfiter_apply_zoom();
            },
            // "Reset View": back to the size the preview opened at, centred
            outfiter_do_zoom_reset = function () {
                outfiter_zoom_user_set = false;
                outfiter_zoom = outfiter_setting_number('default_zoom', 2);
                outfiter_fit_zoom();
                outfiter_pan_x = 0;
                outfiter_pan_y = 0;
                outfiter_apply_zoom();
            },
            // Multi-file downloads (4x Rotate / All Addons) render frames over several timer
            // ticks. While that runs, every enabled button / checkbox / list row is locked:
            // picking something else used to mix two outfits into one download and leave the
            // view turned the wrong way. Unlocking re-enables exactly what was locked.
            outfiter_busy_controls = null,
            outfiter_set_busy = function (busy) {
                if (busy) {
                    if (outfiter_busy_controls) { return; }
                    // everything that changes the picture (the colour palette checks the busy class itself)
                    outfiter_busy_controls = ogebi('button, input[type="checkbox"], input[type="radio"], input.charn', 1).filter(':enabled');
                    outfiter_busy_controls.prop({ disabled: true });
                    $this_main.addClass('outfiter_busy');
                    outfiter_set_status('Preparing your download...');
                } else if (outfiter_busy_controls) {
                    outfiter_busy_controls.prop({ disabled: false });
                    outfiter_busy_controls = null;
                    $this_main.removeClass('outfiter_busy');
                    outfiter_set_status('');
                }
            },
            /* ---- Download helpers: APNG assembler + compact GIF encoder ---- */
            outfiter_file_comment = String(outfiter_settings.file_comment || 'Created using the TibiaWiki Outfitter, developed collaboratively by the TibiaWiki Team.'),
            outfiter_dataurl_to_u8 = function (dataUrl) {
                var b64 = dataUrl.split(',')[1], bin = atob(b64), u8 = new Uint8Array(bin.length), i;
                for (i = 0; i < bin.length; i++) { u8[i] = bin.charCodeAt(i); }
                return u8;
            },
            outfiter_crc32_table = (function () {
                var table = new Uint32Array(256), n, c, k;
                for (n = 0; n < 256; n++) {
                    c = n;
                    for (k = 0; k < 8; k++) { c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1); }
                    table[n] = c >>> 0;
                }
                return table;
            }()),
            outfiter_crc32 = function (buf) {
                var crc = 0xFFFFFFFF, i, table = outfiter_crc32_table;
                for (i = 0; i < buf.length; i++) { crc = table[(crc ^ buf[i]) & 0xFF] ^ (crc >>> 8); }
                return (crc ^ 0xFFFFFFFF) >>> 0;
            },
            outfiter_png_chunk = function (typeStr, data) {
                var type = new Uint8Array([typeStr.charCodeAt(0), typeStr.charCodeAt(1), typeStr.charCodeAt(2), typeStr.charCodeAt(3)]),
                    len = data ? data.length : 0,
                    out = new Uint8Array(12 + len),
                    view = new DataView(out.buffer),
                    crcBuf, i;
                view.setUint32(0, len);
                out[4] = type[0]; out[5] = type[1]; out[6] = type[2]; out[7] = type[3];
                if (data && len) { out.set(data, 8); }
                crcBuf = new Uint8Array(4 + len);
                crcBuf.set(type, 0);
                if (data && len) { crcBuf.set(data, 4); }
                view.setUint32(8 + len, outfiter_crc32(crcBuf));
                return out;
            },
            outfiter_concat_u8 = function (parts) {
                var total = 0, i, offset = 0, out;
                for (i = 0; i < parts.length; i++) { total += parts[i].length; }
                out = new Uint8Array(total);
                for (i = 0; i < parts.length; i++) { out.set(parts[i], offset); offset += parts[i].length; }
                return out;
            },
            outfiter_parse_png_chunks = function (u8) {
                var chunks = [], offset = 8, view = new DataView(u8.buffer, u8.byteOffset, u8.byteLength), len, type, data;
                while (offset + 12 <= u8.length) {
                    len = view.getUint32(offset);
                    type = String.fromCharCode(u8[offset + 4], u8[offset + 5], u8[offset + 6], u8[offset + 7]);
                    data = u8.subarray(offset + 8, offset + 8 + len);
                    chunks.push({ type: type, data: data });
                    offset += 12 + len;
                    if (type === 'IEND') { break; }
                }
                return chunks;
            },
            outfiter_build_apng = function (frameDataUrls, delaysMs) {
                var sig = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]),
                    parts = [sig],
                    first = outfiter_parse_png_chunks(outfiter_dataurl_to_u8(frameDataUrls[0])),
                    ihdr, idats = [], i, j, chunks, idatParts, seq = 0,
                    actl, fctl, fdat, delay;
                for (i = 0; i < first.length; i++) {
                    if (first[i].type === 'IHDR') { ihdr = first[i].data; }
                    if (first[i].type === 'IDAT') { idats.push(first[i].data); }
                }
                if (!ihdr) { return null; }
                parts.push(outfiter_png_chunk('IHDR', ihdr));
                (function () {
                    var kw = 'Comment',
                        text = outfiter_file_comment,
                        data = new Uint8Array(kw.length + 1 + text.length),
                        ti;
                    for (ti = 0; ti < kw.length; ti++) { data[ti] = kw.charCodeAt(ti) & 0xFF; }
                    data[kw.length] = 0;
                    for (ti = 0; ti < text.length; ti++) { data[kw.length + 1 + ti] = text.charCodeAt(ti) & 0xFF; }
                    parts.push(outfiter_png_chunk('tEXt', data));
                }());
                actl = new Uint8Array(8);
                new DataView(actl.buffer).setUint32(0, frameDataUrls.length);
                new DataView(actl.buffer).setUint32(4, 0);
                parts.push(outfiter_png_chunk('acTL', actl));
                for (i = 0; i < frameDataUrls.length; i++) {
                    chunks = (i === 0) ? first : outfiter_parse_png_chunks(outfiter_dataurl_to_u8(frameDataUrls[i]));
                    idatParts = [];
                    for (j = 0; j < chunks.length; j++) {
                        if (chunks[j].type === 'IDAT') { idatParts.push(chunks[j].data); }
                    }
                    delay = delaysMs[i] || 100;
                    fctl = new Uint8Array(26);
                    (function (v) {
                        v.setUint32(0, seq++);
                        v.setUint32(4, new DataView(ihdr.buffer, ihdr.byteOffset, 4).getUint32(0));
                        v.setUint32(8, new DataView(ihdr.buffer, ihdr.byteOffset, 8).getUint32(4));
                        v.setUint32(12, 0);
                        v.setUint32(16, 0);
                        v.setUint16(20, Math.max(1, Math.round(delay / 10)));
                        v.setUint16(22, 100);
                        v.setUint8(24, 1);
                        v.setUint8(25, 0);
                    }(new DataView(fctl.buffer)));
                    parts.push(outfiter_png_chunk('fcTL', fctl));
                    if (i === 0) {
                        for (j = 0; j < idatParts.length; j++) { parts.push(outfiter_png_chunk('IDAT', idatParts[j])); }
                    } else {
                        for (j = 0; j < idatParts.length; j++) {
                            fdat = new Uint8Array(4 + idatParts[j].length);
                            new DataView(fdat.buffer).setUint32(0, seq++);
                            fdat.set(idatParts[j], 4);
                            parts.push(outfiter_png_chunk('fdAT', fdat));
                        }
                    }
                }
                parts.push(outfiter_png_chunk('IEND', new Uint8Array(0)));
                return outfiter_concat_u8(parts);
            },
            outfiter_build_gif = function (frameDataUrls, delaysMs) {
                var canvas = document.createElement('canvas'),
                    ctx = canvas.getContext('2d'),
                    w = 0,
                    h = 0,
                    frames = [];

                function loadFrames() {
                    return new Promise(function (resolve) {
                        var n = 0;
                        function next() {
                            if (n >= frameDataUrls.length) {
                                resolve();
                                return;
                            }
                            var img = new Image();
                            img.onload = function () {
                                if (n === 0) {
                                    w = img.naturalWidth || img.width;
                                    h = img.naturalHeight || img.height;
                                    canvas.width = w;
                                    canvas.height = h;
                                }
                                ctx.clearRect(0, 0, w, h);
                                ctx.drawImage(img, 0, 0);
                                frames.push(new Uint8ClampedArray(ctx.getImageData(0, 0, w, h).data));
                                n += 1;
                                next();
                            };
                            img.onerror = function () {
                                n += 1;
                                next();
                            };
                            img.src = frameDataUrls[n];
                        }
                        next();
                    });
                }

                function buildPalette(rgbaFrames) {
                    var count = {},
                        keys = [],
                        palette = [],
                        map = {},
                        transparentIndex = -1,
                        i, j, r, g, b, a, key, parts, used;

                    for (i = 0; i < rgbaFrames.length; i++) {
                        for (j = 0; j < rgbaFrames[i].length; j += 4) {
                            a = rgbaFrames[i][j + 3];
                            if (a < 128) {
                                key = 't';
                            } else {
                                r = rgbaFrames[i][j];
                                g = rgbaFrames[i][j + 1];
                                b = rgbaFrames[i][j + 2];
                                key = r + ',' + g + ',' + b;
                            }
                            count[key] = (count[key] || 0) + 1;
                        }
                    }
                    for (key in count) {
                        if (count.hasOwnProperty(key)) {
                            keys.push(key);
                        }
                    }
                    keys.sort(function (a, b) { return count[b] - count[a]; });

                    if (count.t) {
                        transparentIndex = 0;
                        palette.push(0, 0, 0);
                        map.t = 0;
                    }
                    for (i = 0; i < keys.length; i++) {
                        key = keys[i];
                        if (key === 't') { continue; }
                        if ((palette.length / 3) >= 256) { break; }
                        parts = key.split(',');
                        map[key] = palette.length / 3;
                        palette.push(+parts[0], +parts[1], +parts[2]);
                    }
                    if (!palette.length) {
                        palette.push(0, 0, 0);
                    }
                    used = palette.length / 3;
                    while (used < 2) {
                        palette.push(0, 0, 0);
                        used += 1;
                    }
                    while (used & (used - 1)) {
                        palette.push(0, 0, 0);
                        used += 1;
                    }
                    if (used > 256) {
                        palette = palette.slice(0, 768);
                        used = 256;
                    }
                    return {
                        palette: palette,
                        map: map,
                        transparentIndex: transparentIndex,
                        size: used
                    };
                }

                function indexFrame(rgba, pal) {
                    var indices = [],
                        map = pal.map,
                        ti = pal.transparentIndex,
                        i, r, g, b, a, key, p, pr, pg, pb, best, dist, d, n;

                    n = pal.size;
                    for (i = 0; i < rgba.length; i += 4) {
                        a = rgba[i + 3];
                        if (a < 128 && ti >= 0) {
                            indices.push(ti);
                            continue;
                        }
                        r = rgba[i];
                        g = rgba[i + 1];
                        b = rgba[i + 2];
                        key = r + ',' + g + ',' + b;
                        if (map.hasOwnProperty(key)) {
                            indices.push(map[key]);
                            continue;
                        }
                        best = (ti === 0) ? 1 : 0;
                        dist = 1e12;
                        for (p = 0; p < n; p++) {
                            if (p === ti) { continue; }
                            pr = pal.palette[p * 3];
                            pg = pal.palette[p * 3 + 1];
                            pb = pal.palette[p * 3 + 2];
                            d = (pr - r) * (pr - r) + (pg - g) * (pg - g) + (pb - b) * (pb - b);
                            if (d < dist) {
                                dist = d;
                                best = p;
                            }
                        }
                        indices.push(best);
                    }
                    return indices;
                }

                /* gif.js / LZWEncoder-style compressor (verified round-trip) */
                function lzwEncode(minCodeSize, pixels) {
                    var htab = [],
                        codetab = [],
                        hsize = 5003,
                        clearCode = 1 << minCodeSize,
                        EOFCode = clearCode + 1,
                        freeEnt,
                        nBits,
                        maxCode,
                        clearFlg = false,
                        initBits = minCodeSize + 1,
                        remaining = pixels.length,
                        curPixel = 0,
                        curAccum = 0,
                        curBits = 0,
                        out = [],
                        masks = [0x0000, 0x0001, 0x0003, 0x0007, 0x000F, 0x001F, 0x003F, 0x007F,
                            0x00FF, 0x01FF, 0x03FF, 0x07FF, 0x0FFF],
                        i;

                    for (i = 0; i < hsize; i++) {
                        htab[i] = -1;
                        codetab[i] = 0;
                    }

                    function charOut(c) {
                        out.push(c & 0xff);
                    }

                    function output(code) {
                        curAccum &= masks[curBits];
                        if (curBits > 0) {
                            curAccum |= (code << curBits);
                        } else {
                            curAccum = code;
                        }
                        curBits += nBits;
                        while (curBits >= 8) {
                            charOut(curAccum & 0xff);
                            curAccum >>= 8;
                            curBits -= 8;
                        }
                        if (freeEnt > maxCode || clearFlg) {
                            if (clearFlg) {
                                nBits = initBits;
                                maxCode = (1 << nBits) - 1;
                                clearFlg = false;
                            } else {
                                nBits += 1;
                                if (nBits === 12) {
                                    maxCode = 4095;
                                } else {
                                    maxCode = (1 << nBits) - 1;
                                }
                            }
                        }
                    }

                    function clBlock() {
                        var j;
                        for (j = 0; j < hsize; j++) {
                            htab[j] = -1;
                        }
                        freeEnt = clearCode + 2;
                        clearFlg = true;
                        output(clearCode);
                    }

                    function nextPixel() {
                        if (remaining === 0) {
                            return -1;
                        }
                        remaining -= 1;
                        return pixels[curPixel++] & 0xff;
                    }

                    nBits = initBits;
                    maxCode = (1 << nBits) - 1;
                    freeEnt = clearCode + 2;
                    clearFlg = false;

                    output(clearCode);

                    var ent = nextPixel();
                    var hshift = 0;
                    for (var fcode = hsize; fcode < 65536; fcode *= 2) {
                        hshift += 1;
                    }
                    hshift = 8 - hshift;

                    outer:
                    while (true) {
                        var c = nextPixel();
                        if (c === -1) {
                            break;
                        }
                        fcode = (c << 12) + ent;
                        i = (c << hshift) ^ ent;
                        if (htab[i] === fcode) {
                            ent = codetab[i];
                            continue;
                        }
                        if (htab[i] >= 0) {
                            var disp = hsize - i;
                            if (i === 0) {
                                disp = 1;
                            }
                            do {
                                i -= disp;
                                if (i < 0) {
                                    i += hsize;
                                }
                                if (htab[i] === fcode) {
                                    ent = codetab[i];
                                    continue outer;
                                }
                            } while (htab[i] >= 0);
                        }
                        output(ent);
                        ent = c;
                        if (freeEnt < 4096) {
                            codetab[i] = freeEnt;
                            freeEnt += 1;
                            htab[i] = fcode;
                        } else {
                            clBlock();
                        }
                    }
                    output(ent);
                    output(EOFCode);
                    if (curBits > 0) {
                        charOut(curAccum & 0xff);
                    }
                    return out;
                }

                function encode() {
                    var out = [],
                        pal = buildPalette(frames),
                        colourCount = pal.size,
                        psize = 0,
                        i,
                        minCodeSize,
                        indices,
                        compressed,
                        delayCs,
                        packedGCE,
                        pos,
                        size,
                        gctSize;

                    function pushByte(b) { out.push(b & 0xFF); }
                    function pushBytes(arr) {
                        var k;
                        for (k = 0; k < arr.length; k++) { out.push(arr[k] & 0xFF); }
                    }
                    function pushStr(s) {
                        var k;
                        for (k = 0; k < s.length; k++) { out.push(s.charCodeAt(k) & 0xFF); }
                    }

                    while ((1 << (psize + 1)) < colourCount) { psize += 1; }
                    if (psize > 7) { psize = 7; }
                    gctSize = 1 << (psize + 1);

                    pushStr('GIF89a');
                    pushByte(w & 0xFF);
                    pushByte((w >> 8) & 0xFF);
                    pushByte(h & 0xFF);
                    pushByte((h >> 8) & 0xFF);
                    pushByte(0x80 | 0x70 | psize);
                    pushByte(pal.transparentIndex >= 0 ? pal.transparentIndex : 0);
                    pushByte(0);

                    for (i = 0; i < gctSize; i++) {
                        if (i < colourCount) {
                            pushByte(pal.palette[i * 3]);
                            pushByte(pal.palette[i * 3 + 1]);
                            pushByte(pal.palette[i * 3 + 2]);
                        } else {
                            pushByte(0);
                            pushByte(0);
                            pushByte(0);
                        }
                    }

                    pushBytes([0x21, 0xFF, 0x0B]);
                    pushStr('NETSCAPE2.0');
                    pushBytes([0x03, 0x01, 0x00, 0x00, 0x00]);

                    // GIF Comment Extension (0x21 0xFE)
                    (function () {
                        var text = outfiter_file_comment,
                            pos = 0,
                            size;
                        pushBytes([0x21, 0xFE]);
                        while (pos < text.length) {
                            size = Math.min(255, text.length - pos);
                            pushByte(size);
                            pushStr(text.substring(pos, pos + size));
                            pos += size;
                        }
                        pushByte(0x00);
                    }());

                    minCodeSize = Math.max(2, psize + 1);

                    for (i = 0; i < frames.length; i++) {
                        delayCs = Math.max(2, Math.round((delaysMs[i] || 100) / 10));
                        packedGCE = 0x08;
                        if (pal.transparentIndex >= 0) { packedGCE |= 0x01; }
                        pushBytes([
                            0x21, 0xF9, 0x04,
                            packedGCE,
                            delayCs & 0xFF, (delayCs >> 8) & 0xFF,
                            pal.transparentIndex >= 0 ? pal.transparentIndex : 0,
                            0x00
                        ]);
                        pushBytes([
                            0x2C,
                            0x00, 0x00, 0x00, 0x00,
                            w & 0xFF, (w >> 8) & 0xFF,
                            h & 0xFF, (h >> 8) & 0xFF,
                            0x00
                        ]);
                        indices = indexFrame(frames[i], pal);
                        compressed = lzwEncode(minCodeSize, indices);
                        pushByte(minCodeSize);
                        pos = 0;
                        while (pos < compressed.length) {
                            size = Math.min(255, compressed.length - pos);
                            pushByte(size);
                            pushBytes(compressed.slice(pos, pos + size));
                            pos += size;
                        }
                        pushByte(0);
                    }

                    pushByte(0x3B);
                    return new Uint8Array(out);
                }

                return loadFrames().then(function () {
                    if (!frames.length || !w || !h) { return null; }
                    return encode();
                });
            },
            outfiter_download_blob = function (u8, mime, filename) {
                var blob = new Blob([u8], { type: mime }),
                    url = URL.createObjectURL(blob),
                    a = document.createElement('a');
                a.href = url;
                a.download = filename;
                document.body.appendChild(a);
                a.click();
                setTimeout(function () {
                    document.body.removeChild(a);
                    URL.revokeObjectURL(url);
                }, 0);
            },
            outfiter_download_name_base = function (opts) {
                // Naming: Outfit_<Name>_<Male|Female>[_Addon_1|_Addon_2|_Addon_3]
                // Addon_3 = both addons. opts.forceAddon1/2 override current selection (All Addons batch).
                var
                    parts = [],
                    // letters, digits and - only; other characters become single underscores
                    // ("Midnight_Panther_(Mount)" -> "Midnight_Panther_Mount")
                    clean = function (s) {
                        return String(s || '').replace(/[^a-zA-Z0-9\-]+/g, '_').replace(/^_+|_+$/g, '');
                    },
                    includeAddons = !opts || opts.includeAddons !== false,
                    a1 = opts && opts.hasOwnProperty('forceAddon1') ? opts.forceAddon1 : outfiter_GET.addon1,
                    a2 = opts && opts.hasOwnProperty('forceAddon2') ? opts.forceAddon2 : outfiter_GET.addon2,
                    outfit_n = outfiter_names[outfiter_GET.outfit],
                    display_n,
                    gender;
                if (outfiter_GET.creature > 0) {
                    parts.push('Creature');
                    parts.push(clean(outfiter_creature_names[outfiter_GET.creature] || 'Unknown'));
                    if (includeAddons) {
                        if (a1 && a2) { parts.push('Addon_3'); }
                        else if (a1) { parts.push('Addon_1'); }
                        else if (a2) { parts.push('Addon_2'); }
                    }
                } else if (outfiter_GET.outfit === outfiter_outfit_none_id && outfiter_GET.mount > 0) {
                    // only a mount is shown
                    parts.push('Mount');
                    parts.push(clean(outfiter_mount_names[outfiter_GET.mount]));
                } else {
                    parts.push('Outfit');
                    // Prefer gendered display name when female + mapped (Noblewoman etc.), else list name
                    display_n = outfit_n;
                    if (display_n && display_n !== 'None') {
                        if (outfiter_GET.female && outfiter_f_names[outfit_n]) {
                            display_n = outfiter_f_names[outfit_n];
                        }
                        parts.push(clean(display_n));
                    } else {
                        parts.push('Unknown');
                    }
                    // Gender: Female if selected and outfit supports it, otherwise Male
                    if (outfiter_GET.female && outfiter_u_names[outfit_n] !== true) {
                        gender = 'Female';
                    } else {
                        gender = 'Male';
                    }
                    parts.push(gender);
                    // Addons: 1, 2, or 3 (both)
                    if (includeAddons) {
                        if (a1 && a2) { parts.push('Addon_3'); }
                        else if (a1) { parts.push('Addon_1'); }
                        else if (a2) { parts.push('Addon_2'); }
                    }
                    if (outfiter_GET.mount > 0) {
                        parts.push(clean(outfiter_mount_names[outfiter_GET.mount] || 'mount'));
                    }
                }
                return parts.join('_');
            },
            // Which addon combinations are valid for the current selection
            outfiter_addon_combo_list = function () {
                var
                    outfit_n = outfiter_names[outfiter_GET.outfit],
                    creature_n = outfiter_creature_names[outfiter_GET.creature],
                    cprops,
                    can1 = true,
                    can2 = true,
                    exclusive = false,
                    combos = [];
                if (outfiter_GET.creature > 0) {
                    cprops = outfiter_creature_get_props(creature_n);
                    can1 = !!cprops.addon1;
                    can2 = !!cprops.addon2;
                    exclusive = !!cprops.exclusive_addons;
                } else {
                    if (outfiter_a_names[outfit_n] === true) {
                        can1 = false;
                        can2 = false;
                    } else if (outfiter_o_names[outfit_n] === true) {
                        // One-addon outfits (e.g. Yalaharian): only addon 1
                        can2 = false;
                    }
                }
                // Always include base (no addons)
                combos.push({ a1: false, a2: false, tag: 'no_addons' });
                if (can1) { combos.push({ a1: true, a2: false, tag: 'addon_1' }); }
                if (can2) { combos.push({ a1: false, a2: true, tag: 'addon_2' }); }
                if (can1 && can2 && !exclusive) {
                    combos.push({ a1: true, a2: true, tag: 'addon_1_addon_2' });
                }
                return combos;
            },
            // keep a copy of the current preview while multi-direction downloads run
            outfiter_preview_snapshot = function () {
                return {
                    src: ogebi('.body_main_div .body_main', 1).attr('src'),
                    withFloor: ogebi('.body_main_div .body_main', 1).hasClass('body_main_with_floor'),
                    aframes: (outfiter_aframes && outfiter_aframes.length) ? outfiter_aframes.slice() : [],
                    base_w: outfiter_base_w,
                    base_h: outfiter_base_h,
                    acurrent: outfiter_acurrent,
                    zoom: outfiter_zoom,
                    pan_x: outfiter_pan_x,
                    pan_y: outfiter_pan_y
                };
            },
            outfiter_preview_restore = function (snap) {
                if (!snap) { return; }
                clearTimeout(outfiter_atime);
                outfiter_aframes = snap.aframes || [];
                outfiter_base_w = snap.base_w;
                outfiter_base_h = snap.base_h;
                outfiter_acurrent = snap.acurrent || 0;
                outfiter_zoom = snap.zoom || 1;
                outfiter_pan_x = snap.pan_x || 0;
                outfiter_pan_y = snap.pan_y || 0;
                if (snap.src) {
                    ogebi('.body_main_div .body_main', 1)
                        .attr('src', '')
                        .attr({ src: snap.src })
                        .toggleClass('body_main_with_floor', !!snap.withFloor);
                }
                outfiter_apply_zoom();
                if (outfiter_GET.animate && outfiter_aframes.length > 1) {
                    outfiter_animate_char();
                }
            },
            // 4 directions (S, E, N, W), ~1600ms each using natural frame delays; opts.restore / opts.onDone for batching
            outfiter_do_download_4x_rotate = function (nameBase, format, opts) {
                var
                    DIR_MS = 1600,
                    dirs = [2, 1, 0, 3], // South, East, North, West (0=N 1=E 2=S 3=W)
                    dirIdx = 0,
                    allFrames = [],
                    allDelays = [],
                    options = opts || {},
                    doRestore = options.restore !== false,
                    onDone = typeof options.onDone === 'function' ? options.onDone : null,
                    previewSnap = options.previewSnap || (doRestore ? outfiter_preview_snapshot() : null),
                    saved = {
                        facing: outfiter_GET.facing,
                        animate: outfiter_GET.animate,
                        sanim: outfiter_GET.sanim,
                        facingVal: ogebi('facing').val(),
                        animateChk: ogebi('animate').is(':checked'),
                        sanimChk: ogebi('sanim').is(':checked')
                    },
                    emitFile = function () {
                        var fileBase = nameBase;
                        if (!allFrames.length) {
                            if (onDone) { onDone(); }
                            return;
                        }
                        if (format === 'gif') {
                            outfiter_build_gif(allFrames, allDelays).then(function (u8) {
                                if (u8) { outfiter_download_blob(u8, 'image/gif', fileBase + '.gif'); }
                                if (onDone) { onDone(); }
                            });
                        } else {
                            (function () {
                                var u8 = outfiter_build_apng(allFrames, allDelays);
                                if (u8) { outfiter_download_blob(u8, 'image/png', fileBase + '.png'); }
                                if (onDone) { onDone(); }
                            }());
                        }
                    },
                    finish = function () {
                        outfiter_bake_silent = false;
                        if (doRestore) {
                            ogebi('facing').val(saved.facingVal);
                            ogebi('animate').prop({ checked: saved.animateChk });
                            ogebi('sanim').prop({ checked: saved.sanimChk });
                            outfiter_GET.facing = saved.facing;
                            outfiter_GET.animate = saved.animate;
                            outfiter_GET.sanim = saved.sanim;
                            outfiter_preview_restore(previewSnap);
                            outfiter_set_busy(false);
                        }
                        emitFile();
                    },
                    processDir = function () {
                        var facing, frames, delays, i, sum, d, fi, safety;
                        if (dirIdx >= dirs.length) {
                            finish();
                            return;
                        }
                        facing = dirs[dirIdx];
                        ogebi('facing').val(facing);
                        outfiter_GET.facing = facing;
                        outfiter_GET.animate = true;
                        outfiter_GET.sanim = false;

                        clearTimeout(outfiter_atime);
                        outfiter_do_display2();

                        frames = (outfiter_aframes && outfiter_aframes.length) ? outfiter_aframes.slice() : [];
                        delays = [];
                        for (i = 0; i < frames.length; i++) {
                            d = outfiter_outfit_speed(i);
                            if (!(d > 0)) { d = 100; }
                            delays.push(d);
                        }
                        if (!frames.length) {
                            dirIdx += 1;
                            setTimeout(processDir, 0);
                            return;
                        }
                        // Keep natural frame timing (creature special delays, etc).
                        // Repeat the cycle until the direction is about DIR_MS long —
                        // e.g. 2 frames @ 500ms → three frames = 1500ms (~1.6s).
                        sum = 0;
                        fi = 0;
                        safety = 0;
                        while (safety < frames.length * 24) {
                            d = delays[fi % frames.length];
                            if (sum > 0 && sum + d > DIR_MS &&
                                Math.abs(sum - DIR_MS) <= Math.abs(sum + d - DIR_MS)) {
                                break;
                            }
                            if (sum >= DIR_MS) { break; }
                            allFrames.push(frames[fi % frames.length]);
                            allDelays.push(Math.max(20, Math.round(d)));
                            sum += d;
                            fi += 1;
                            safety += 1;
                        }
                        if (fi === 0) {
                            allFrames.push(frames[0]);
                            allDelays.push(Math.max(20, Math.round(delays[0])));
                        }
                        dirIdx += 1;
                        setTimeout(processDir, 0);
                    };

                if (doRestore) { outfiter_set_busy(true); }
                outfiter_GET.animate = true;
                outfiter_GET.sanim = false;
                outfiter_bake_silent = true;
                clearTimeout(outfiter_atime);
                processDir();
            },
            // one rotating download per addon combo (none / 1 / 2 / both)
            outfiter_do_download_4x_all_addons = function (format) {
                var
                    combos = outfiter_addon_combo_list(),
                    comboIdx = 0,
                    previewSnap = outfiter_preview_snapshot(),
                    saved = {
                        addon1: outfiter_GET.addon1,
                        addon2: outfiter_GET.addon2,
                        addon1Chk: ogebi('addon1').is(':checked'),
                        addon2Chk: ogebi('addon2').is(':checked'),
                        facing: outfiter_GET.facing,
                        animate: outfiter_GET.animate,
                        sanim: outfiter_GET.sanim,
                        facingVal: ogebi('facing').val(),
                        animateChk: ogebi('animate').is(':checked'),
                        sanimChk: ogebi('sanim').is(':checked')
                    },
                    restoreAll = function () {
                        outfiter_bake_silent = false;
                        ogebi('addon1').prop({ checked: saved.addon1Chk });
                        ogebi('addon2').prop({ checked: saved.addon2Chk });
                        ogebi('facing').val(saved.facingVal);
                        ogebi('animate').prop({ checked: saved.animateChk });
                        ogebi('sanim').prop({ checked: saved.sanimChk });
                        outfiter_GET.addon1 = saved.addon1;
                        outfiter_GET.addon2 = saved.addon2;
                        outfiter_GET.facing = saved.facing;
                        outfiter_GET.animate = saved.animate;
                        outfiter_GET.sanim = saved.sanim;
                        outfiter_preview_restore(previewSnap);
                        outfiter_set_busy(false);
                    },
                    nextCombo = function () {
                        var combo, nameBase;
                        if (comboIdx >= combos.length) {
                            restoreAll();
                            return;
                        }
                        combo = combos[comboIdx];
                        comboIdx += 1;
                        outfiter_GET.addon1 = combo.a1;
                        outfiter_GET.addon2 = combo.a2;
                        nameBase = outfiter_download_name_base({
                            forceAddon1: combo.a1,
                            forceAddon2: combo.a2
                        });
                        outfiter_do_download_4x_rotate(nameBase, format, {
                            restore: false,
                            previewSnap: previewSnap,
                            onDone: function () { setTimeout(nextCombo, 50); }
                        });
                    };

                outfiter_set_busy(true);
                clearTimeout(outfiter_atime);
                outfiter_bake_silent = true;
                nextCombo();
            },
            outfiter_do_download = function () {
                var advanced = ogebi('show_advanced').is(':checked'),
                    format = advanced
                        ? (ogebi('[name="radio_save_format"]:checked', 1).val() || 'gif')
                        : 'gif',
                    frames, delays = [], i, nameBase, single,
                    // 4x / All Addons only apply when advanced options are shown
                    rotate4x = advanced && ogebi('rotate4x').is(':checked'),
                    allAddons = advanced && ogebi('all_addons').is(':checked');
                if (!outfiter_aframes || !outfiter_aframes.length) { return; }

                // All Addons: one rotating file per addon combo
                if (allAddons) {
                    if (format !== 'gif' && format !== 'apng') { format = 'gif'; }
                    outfiter_do_download_4x_all_addons(format);
                    return;
                }

                nameBase = outfiter_download_name_base();

                // 4x Rotate: all four facings in sequence
                if (rotate4x) {
                    if (format !== 'gif' && format !== 'apng') { format = 'gif'; }
                    outfiter_do_download_4x_rotate(nameBase, format);
                    return;
                }

                frames = outfiter_aframes.slice();
                for (i = 0; i < frames.length; i++) { delays.push(outfiter_outfit_speed(i)); }

                if (!outfiter_GET.animate || frames.length < 2) {
                    single = outfiter_dataurl_to_u8(frames[0]);
                    outfiter_download_blob(single, 'image/png', nameBase + '.png');
                    return;
                }

                if (format === 'gif') {
                    outfiter_build_gif(frames, delays).then(function (u8) {
                        if (u8) { outfiter_download_blob(u8, 'image/gif', nameBase + '.gif'); }
                    });
                } else {
                    (function () {
                        var u8 = outfiter_build_apng(frames, delays);
                        if (u8) { outfiter_download_blob(u8, 'image/png', nameBase + '.png'); }
                    }());
                }
            },
            outfiter_do_colourise_copy = function () {
                var
                    i, from_suffix = ogebi('[name="radio_colourise"]:checked', 1).val() === 'mount' ? 'm' : '',
                    to_suffix = from_suffix === 'm' ? '' : 'm',
                    value = to_suffix === 'm' ? 'mount' : 'outfit';
                for (i = 1; i <= 4; i++) { ogebi(to_suffix + 'c' + i).val(ogebi(from_suffix + 'c' + i).val()); }
                ogebi('[name="radio_colourise"][value="' + value + '"]', 1).prop({ checked: true }).trigger('change', { is_copy: true });
            },
            // Pick a random outfit from the sorted list (skips "None"). Also randomises
            // gender and addons when the chosen outfit supports them.
            outfiter_do_random_outfit = function () {
                if ($this_main.hasClass('outfiter_loading')) { return; }
                var
                    candidates = [],
                    i, id, outfit_n, addon_roll;
                for (i = 0; i < outfiter_names_sorted.length; i++) {
                    id = outfiter_names_sorted[i];
                    if (id !== outfiter_outfit_none_id && outfiter_names[id] !== undefined) {
                        candidates.push(id);
                    }
                }
                if (!candidates.length) { return; }
                id = candidates[Math.floor(Math.random() * candidates.length)];
                outfit_n = outfiter_names[id];
                // Gender (skip unisex / no-female outfits)
                if (outfiter_u_names[outfit_n] !== true) {
                    ogebi('female').prop({ checked: Math.random() < 0.5 });
                }
                // Addons
                if (outfiter_a_names[outfit_n] === true) {
                    ogebi('addon1').prop({ checked: false });
                    ogebi('addon2').prop({ checked: false });
                } else if (outfiter_o_names[outfit_n] === true) {
                    // single-addon outfits: none / addon1 / addon2
                    addon_roll = Math.floor(Math.random() * 3);
                    ogebi('addon1').prop({ checked: addon_roll === 1 });
                    ogebi('addon2').prop({ checked: addon_roll === 2 });
                } else {
                    ogebi('addon1').prop({ checked: Math.random() < 0.5 });
                    ogebi('addon2').prop({ checked: Math.random() < 0.5 });
                }
                outfiter_do_outfit(id, true);
            },
            // Randomise the four colour slots for the currently selected colourise target
            // (Outfit → c1–c4, Mount → mc1–mc4). Updates the colour-table highlight and redraws.
            outfiter_do_random_colours = function () {
                if ($this_main.hasClass('outfiter_loading')) { return; }
                var
                    col_type = ogebi('[name="radio_colourise"]:checked', 1).val(),
                    prefix = col_type === 'mount' ? 'm' : '',
                    n = outfiter_color_t.length,
                    i;
                for (i = 1; i <= 4; i++) {
                    ogebi(prefix + 'c' + i).val(Math.floor(Math.random() * n));
                }
                // Refresh selection highlight for the active colour tab
                ogebi('.cb_1, .cb_2, .cb_3, .cb_4', 1).filter('.sel').trigger('click');
                outfiter_do_addon();
            },
            outfiter_do_show_outfit = function () {
                var
                    checked = $(this).prop('checked'),
                    show_outfit_prev = checked ? parseInt(ogebi('show_outfit_prev').val(), 10) : outfiter_outfit_none_id;
                outfiter_do_outfit(show_outfit_prev, true);
            },
            outfiter_do_show_creature = function () {
                var
                    checked = $(this).prop('checked'),
                    show_creature_prev = checked ? parseInt(ogebi('show_creature_prev').val(), 10) : 0;
                outfiter_do_creature(show_creature_prev, true);
            },
            outfiter_do_show_mount = function () {
                var
                    checked = $(this).prop('checked'),
                    show_mount_prev = checked ? parseInt(ogebi('show_mount_prev').val(), 10) : 0;
                outfiter_do_mount(show_mount_prev, true);
            },
            // Sort [id, name] pairs: id 0 ("None") always first, the rest alphabetically.
            // (The old comparator returned contradictory answers, so "None" ended up mid-list.)
            // Normalised text used for searching: case, underscores, hyphens, apostrophes,
            // brackets and extra spaces are ignored ("black_sheep (mount" finds "Black Sheep (Mount)").
            outfiter_search_key = function (text) {
                return String(text || '').toLowerCase()
                    .replace(/[_\-]/g, ' ')
                    .replace(/['\u2019().,]/g, '')
                    .replace(/\s+/g, ' ')
                    .replace(/^\s+|\s+$/g, '');
            },
            // Create the rows of one selection list ("outfits", "mounts" or "creatures").
            // Rows are built with plain DOM calls into a fragment and inserted in one go:
            // growing a jQuery set row by row re-sorted it every time and made start-up slow.
            //   sorted_ids  - ids in display order       names      - id -> name
            //   separators  - names with a line above     checked_id - id selected initially
            //   alt_names   - extra searchable names (female outfit names)
            outfiter_build_list = function (kind, sorted_ids, names, separators, checked_id, alt_names) {
                var fragment = document.createDocumentFragment(), i, id, name, label, input, mark, text, line;
                for (i = 0; i < sorted_ids.length; i++) {
                    id = sorted_ids[i];
                    name = names[id];
                    if (separators[name]) {
                        line = document.createElement('div');
                        line.className = 'sep_line';
                        fragment.appendChild(line);
                    }
                    label = document.createElement('label');
                    label.className = 'list_el' + (i % 2 === 1 ? ' list_el_alt' : ''); // alternate row shading
                    label.setAttribute('data-search', outfiter_search_key(name + ' ' + ((alt_names && alt_names[name]) || '')));
                    input = document.createElement('input');
                    input.type = 'radio';
                    input.name = 'radio_' + kind;
                    input.className = 'darkrad radio_' + kind + '_' + id;
                    input.checked = checked_id !== null && String(id) === String(checked_id);
                    mark = document.createElement('span');
                    mark.className = 'darkrad_in';
                    text = document.createElement('div');
                    text.className = 't';
                    text.textContent = name.replace(/_/g, ' ');
                    label.appendChild(input);
                    label.appendChild(mark);
                    label.appendChild(text);
                    fragment.appendChild(label);
                }
                ogebi('radio_' + kind)[0].appendChild(fragment);
            },
            // Tick the list rows of the current outfit, mount and creature (the arrow buttons
            // used to leave the mount / creature lists showing the old row) and scroll each
            // list - not the page - so a newly selected row is visible.
            outfiter_revealed = {},
            // the list ('outfits', 'mounts' or 'creatures') used last; the Left / Right
            // arrow keys step through it
            outfiter_last_list = 'outfits',
            outfiter_key_step = false, // true while the Left / Right keys select a row
            outfiter_reveal_pending = false,
            outfiter_url_timer,
            outfiter_sync_lists = function () {
                var selected = { outfits: outfiter_GET.outfit, mounts: outfiter_GET.mount, creatures: outfiter_GET.creature },
                    after_draw = window.requestAnimationFrame || function (fn) { setTimeout(fn, 16); };
                $.each(selected, function (kind, id) {
                    var box = ogebi('radio_' + kind)[0],
                        input = box && box.querySelector('.radio_' + kind + '_' + id);
                    if (input) { input.checked = true; }
                });
                // Scrolling the lists needs the page layout; measure it after the picture
                // is drawn so it does not slow the drawing down.
                if (outfiter_reveal_pending) { return; }
                outfiter_reveal_pending = true;
                after_draw(function () {
                    outfiter_reveal_pending = false;
                    outfiter_reveal_selected();
                });
            },
            // scroll each list so that its selected row is visible (once per new selection)
            outfiter_reveal_selected = function () {
                $.each({ outfits: outfiter_GET.outfit, mounts: outfiter_GET.mount, creatures: outfiter_GET.creature }, function (kind, id) {
                    var box = ogebi('radio_' + kind)[0],
                        input = box && box.querySelector('.radio_' + kind + '_' + id),
                        row, search, box_rect, row_rect, top_limit;
                    if (!input) { return; }
                    if (outfiter_revealed[kind] === id) { return; } // don't fight the user's own scrolling
                    row = input.parentNode;
                    if (!row.offsetParent || !box.clientHeight) { return; } // list hidden or row filtered out
                    outfiter_revealed[kind] = id;
                    search = box.querySelector('.omsearch');
                    box_rect = box.getBoundingClientRect();
                    row_rect = row.getBoundingClientRect();
                    top_limit = box_rect.top + (search ? search.offsetHeight : 0);
                    if (row_rect.top < top_limit || row_rect.bottom > box_rect.bottom) {
                        box.scrollTop += (row_rect.top - top_limit) - Math.max(0, (box_rect.bottom - top_limit - row_rect.height) / 2);
                    }
                });
            },
            // keep screen-reader state of the colour palette in sync with the highlighted swatch
            outfiter_sync_swatches = function () {
                ogebi('.dcolor_table div', 1).each(function () {
                    var on = $(this).hasClass('color_table_d_sel');
                    this.setAttribute('aria-checked', on ? 'true' : 'false');
                    this.tabIndex = on ? 0 : -1;
                });
            },
            // Short description of the preview for screen readers (the image's alt text).
            outfiter_describe_preview = function () {
                var nice = function (n) { return String(n || '').replace(/_/g, ' '); },
                    outfit_n = outfiter_names[outfiter_GET.outfit],
                    text = '';
                if (outfiter_GET.creature > 0) { return nice(outfiter_creature_names[outfiter_GET.creature]) + ' (creature)'; }
                if (outfiter_GET.outfit !== outfiter_outfit_none_id) {
                    text = nice(outfiter_GET.female && outfiter_f_names[outfit_n] ? outfiter_f_names[outfit_n] : outfit_n) + ' outfit';
                    if (outfiter_GET.female && outfiter_u_names[outfit_n] !== true) { text += ', female'; }
                    if (outfiter_GET.addon1 && outfiter_GET.addon2) { text += ', both addons'; }
                    else if (outfiter_GET.addon1) { text += ', addon 1'; }
                    else if (outfiter_GET.addon2) { text += ', addon 2'; }
                }
                if (outfiter_GET.mount) { text += text ? ' on ' + nice(outfiter_mount_names[outfiter_GET.mount]) : nice(outfiter_mount_names[outfiter_GET.mount]) + ' (mount)'; }
                return text || 'Empty preview';
            },
            outfiter_sort_none_first = function (a, b) {
                if (a[0] === 0 || b[0] === 0) { return a[0] === 0 ? (b[0] === 0 ? 0 : -1) : 1; }
                if (a[1] < b[1]) { return -1; }
                if (a[1] > b[1]) { return 1; }
                return 0;
            },
            // Images that are drawn onto the canvas (floor tile, name font, HP bar). The first
            // render waits for them, otherwise the floor / name could silently be missing.
            outfiter_ui_images_ready = null,
            outfiter_load_ui_images = function () {
                var files = { floor_image: 'ui/floor.png', letters_image: 'ui/name-font.png', hp_bar: 'ui/hp-bar.png' },
                    waits = $.map(files, function (file, cls) {
                        var done = $.Deferred(), img = ogebi(cls)[0];
                        $(img).one('load error', function (e) {
                            if (e.type === 'error' && window.console && console.error) {
                                console.error('[Outfitter] Could not load the embedded image ' + file + ' - run tools/embed-images.js again.');
                            }
                            done.resolve();
                        });
                        img.src = outfiter_images[file] || '';
                        return done.promise();
                    });
                outfiter_ui_images_ready = $.when.apply($, waits);
            },
            outfiter_init = function () {
                outfiter_load_ui_images();
                $.each(outfiter_mount_names, function (i, v) { if ($.inArray(i, outfiter_mount_names_extra) === -1) { outfiter_mount_names_sorted.push([i, v]); } });
                outfiter_mount_names_sorted.sort(outfiter_sort_none_first);
                $.each(outfiter_mount_names_sorted, function (i, v) { outfiter_mount_names_sorted[i] = v[0]; });
                outfiter_mount_names_sorted = outfiter_mount_names_sorted.concat(outfiter_mount_names_extra);

                $.each(outfiter_creature_names, function (i, v) { if ($.inArray(i, outfiter_creature_names_extra) === -1) { outfiter_creature_names_sorted.push([i, v]); } });
                outfiter_creature_names_sorted.sort(outfiter_sort_none_first);
                $.each(outfiter_creature_names_sorted, function (i, v) { outfiter_creature_names_sorted[i] = v[0]; });
                outfiter_creature_names_sorted = outfiter_creature_names_sorted.concat(outfiter_creature_names_extra);

                $.each(outfiter_names, function (i, v) {
                    if (v !== undefined && $.inArray(i, outfiter_names_extra) === -1) { outfiter_names_sorted.push([i, v]); }
                });
                outfiter_names_sorted.sort(function (a, b) { if (a[1] < b[1]) { return -1; } if (a[1] > b[1]) { return 1; } return 0; });
                $.each(outfiter_names_sorted, function (i, v) { outfiter_names_sorted[i] = v[0]; });
                outfiter_names_sorted = outfiter_names_sorted.concat(outfiter_names_extra);

                outfiter_get_get();
                var opt;
                for (opt in outfiter_def) {
                    if (outfiter_def.hasOwnProperty(opt)) {
                        if (!outfiter_GET.hasOwnProperty(opt)) { outfiter_GET[opt] = outfiter_def[opt]; }
                    }
                }
                outfiter_sanitize_get();
                // narrow screens show one list at a time: start with the creature list when
                // the link shows a creature
                if (outfiter_GET.creature > 0) {
                    outfiter_last_list = 'creatures';
                    $this_main.removeClass('show-list-oselector').addClass('show-list-cselector');
                    ogebi('.list_tab', 1).attr('aria-pressed', 'false').filter('[data-list="cselector"]').attr('aria-pressed', 'true');
                }
                for (opt in outfiter_def) {
                    if (outfiter_def.hasOwnProperty(opt)) {
                        if (typeof outfiter_def[opt] === 'boolean') { ogebi(opt).prop({ checked: outfiter_GET[opt] }); }
                        else { ogebi(opt).val(outfiter_GET[opt]); }
                    }
                }

                var d2h = function (d) { d = d.toString(16); return d.length === 1 ? '0' + d : d; };
                ogebi('dcolor_table div').removeClass('color_table_d_sel')
                    .each(function (i) {
                        $(this).css('background-color', '#' + d2h(outfiter_color_t[i][0]) + d2h(outfiter_color_t[i][1]) + d2h(outfiter_color_t[i][2]));
                    });
                ogebi('.dcolor_table div', 1).each(function (i) {
                    this.setAttribute('aria-label', 'Colour ' + (i + 1));
                });
                ogebi('.cb_1, .cb_2, .cb_3, .cb_4', 1).on('click', function () {
                    ogebi('.cb_1, .cb_2, .cb_3, .cb_4', 1).removeClass('sel').attr('aria-pressed', 'false');
                    $(this).addClass('sel').attr('aria-pressed', 'true');
                    ogebi('dcolor_table').attr('aria-label', $(this).text() + ' colour');
                    var
                        num = ($(this).attr('class').match(/\bcb_(\d+)\b/) || [])[1],
                        i = parseInt(num, 10),
                        col_type = ogebi('[name="radio_colourise"]:checked', 1).val(),
                        val_name = (col_type === 'mount' ? 'm' : '') + 'c' + i;
                    ogebi('.dcolor_table div', 1).removeClass('color_table_d_sel')
                        .filter(':eq(' + ogebi(val_name).val() + ')').addClass('color_table_d_sel');
                    outfiter_sync_swatches();
                });
                ogebi('cb_1').trigger('click');

                var comp = true, big_canvas = ogebi('canvas_main')[0], context;
                if (!big_canvas || !big_canvas.getContext) { comp = false; }
                else {
                    context = big_canvas.getContext('2d');
                    if (!context || !context.getImageData || !context.putImageData || !context.drawImage) { comp = false; }
                }
                if (!comp) {
                    outfiter_hide_body(true);
                    alert('Browser not compatible, try latest version of ' + browsers_base);
                    return false;
                }

                ogebi('.dcolor_table div', 1).on('click', function () {
                    if ($this_main.is('.outfiter_loading, .outfiter_busy') || ogebi('colors_cont').hasClass('is-unavailable')) { return; }
                    var
                        num = (ogebi('.cb_1, .cb_2, .cb_3, .cb_4', 1).filter('.sel').attr('class').match(/\bcb_(\d+)\b/) || [])[1],
                        i = parseInt(num, 10),
                        col_type = ogebi('[name="radio_colourise"]:checked', 1).val(),
                        val_name = (col_type === 'mount' ? 'm' : '') + 'c' + i;
                    ogebi('.dcolor_table div', 1).removeClass('color_table_d_sel');
                    $(this).addClass('color_table_d_sel');
                    outfiter_sync_swatches();
                    ogebi(val_name).val($(this).index());
                    outfiter_do_addon();
                });
                // Keyboard: arrow keys move through the palette (19 colours per row), Enter/Space pick.
                ogebi('dcolor_table').on('keydown', 'div', function (e) {
                    var i = $(this).index(), $all = ogebi('.dcolor_table div', 1), next;
                    if (e.which === 13 || e.which === 32) { e.preventDefault(); $(this).trigger('click'); return; }
                    next = { 37: i - 1, 39: i + 1, 38: i - 19, 40: i + 19, 36: 0, 35: $all.length - 1 }[e.which];
                    if (next === undefined) { return; }
                    e.preventDefault();
                    if (next < 0 || next >= $all.length || $this_main.is('.outfiter_loading, .outfiter_busy')) { return; }
                    $all.eq(next).trigger('click').focus();
                });
                ogebi('[name="radio_colourise"]', 1).on('change', function (e, data) {
                    var from_mount = ogebi('[name="radio_colourise"]:checked', 1).val() === 'mount';
                    ogebi('colourise_copy')
                        .text('Copy to ' + (from_mount ? 'Outfit' : 'Mount'))
                        .attr('title', from_mount ? 'Copy the mount colours to the outfit' : 'Copy the outfit colours to the mount');
                    ogebi('.cb_1, .cb_2, .cb_3, .cb_4', 1).filter('.sel').trigger('click');
                    if (data && data.is_copy) { outfiter_do_addon(); }
                });

                outfiter_apng_supported = '';
                try {
                    (function () {
                        var canvas = document.createElement('canvas');
                        if (!(canvas.getContext && canvas.getContext('2d'))) { outfiter_apng_supported = false; }
                        var image = new Image();
                        var ctx = canvas.getContext('2d');
                        image.onload = function () {
                            if (!canvas.getContext) { outfiter_apng_supported = false; }
                            else {
                                ctx.drawImage(image, 0, 0);
                                outfiter_apng_supported = ctx.getImageData(0, 0, 1, 1).data[3] === 0;
                            }
                        };
                        image.src = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAACGFjVEwAAAABAAAAAcMq2TYAAAANSURBVAiZY2BgYPgPAAEEAQB9ssjfAAAAGmZjVEwAAAAAAAAAAQAAAAEAAAAAAAAAAAD6A+gBAbNU+2sAAAARZmRBVAAAAAEImWNgYGBgAAAABQAB6MzFdgAAAABJRU5ErkJggg==';
                    }());
                } catch (ignore) { }

                ogebi('.main_image, .mount_image, .creature_image', 1).each(function (i) {
                    $(this).on('load', function () {
                        // ignore the empty src reset and images that belong to an older selection
                        if (!this.getAttribute('src') || $(this).data('outfiter_token') !== outfiter_load_token) { return true; }
                        outfiter_images_loaded[i] = true;
                        (i === 0 ? $canvas_main : (i === 1 ? $canvas_mount : $canvas_creature)).attr({ height: this.naturalHeight, width: this.naturalWidth });
                        if (outfiter_images_loaded[0] && outfiter_images_loaded[1] && outfiter_images_loaded[2]) { outfiter_do_display(); }
                        return true;
                    });
                    // a file that downloads fine but holds corrupt base64 / PNG data
                    $(this).on('error', function () {
                        if (!this.getAttribute('src') || $(this).data('outfiter_token') !== outfiter_load_token) { return; }
                        outfiter_load_failed(outfiter_load_token, $(this).data('outfiter_file'), 'image data could not be decoded (corrupt base64 or PNG)');
                    });
                });

                // Fill the three selection lists, then react to clicks on any row.
                outfiter_build_list('outfits', outfiter_names_sorted, outfiter_names, outfiter_separator, null, outfiter_f_names);
                outfiter_build_list('mounts', outfiter_mount_names_sorted, outfiter_mount_names, outfiter_mount_separator, ogebi('mount').val(), null);
                outfiter_build_list('creatures', outfiter_creature_names_sorted, outfiter_creature_names, outfiter_creature_separator, ogebi('creature').val(), null);
                // One click handler per list (instead of one per row). The id is the number in
                // the radio's class name, e.g. "radio_mounts_12".
                $.each({ outfits: ['outfit', outfiter_do_outfit], mounts: ['mount', outfiter_do_mount], creatures: ['creature', outfiter_do_creature] }, function (kind, cfg) {
                    ogebi('radio_' + kind).on('click', 'input[name="radio_' + kind + '"]', function (e) {
                        var match = this.className.match(new RegExp('\\bradio_' + kind + '_(\\d+)\\b')),
                            id = match ? parseInt(match[1], 10) : NaN,
                            by_user = outfiter_key_step || !!(e.originalEvent && e.originalEvent.isTrusted);
                        outfiter_key_step = false; // not for the clicks made while loading below
                        // Picked by the user (mouse, touch, keys) - not one of the clicks the
                        // Outfitter makes itself to tick a row (e.g. the outfit "None" when a
                        // creature is picked): remember the list and keep the keyboard focus on
                        // the row, so the arrow keys step through this list next (Safari does
                        // not focus a radio button that is clicked with the mouse).
                        if (by_user) {
                            outfiter_last_list = kind;
                            if (document.activeElement !== this) {
                                try { this.focus({ preventScroll: true }); } catch (ignore) { this.focus(); }
                            }
                        }
                        if (!isNaN(id) && id !== parseInt(ogebi(cfg[0]).val(), 10)) { cfg[1](id, true); }
                    });
                });

                ogebi('animate').on('change', outfiter_do_addon);
                ogebi('sanim').on('change', outfiter_do_addon);
                ogebi('show_outfit').on('change', outfiter_do_show_outfit);
                ogebi('floor').on('change', outfiter_do_addon);
                ogebi('soft').on('change', outfiter_do_addon);
                ogebi('hpbar').on('change', outfiter_do_addon);
                ogebi('anistep').on('change', outfiter_do_addon);
                ogebi('template_code').on('change', outfiter_do_addon);
                ogebi('addon1').on('change', function () { outfiter_do_addon(1); });
                ogebi('addon2').on('change', function () { outfiter_do_addon(2); });
                ogebi('show_mount').on('change', outfiter_do_show_mount);
                ogebi('show_creature').on('change', outfiter_do_show_creature);
                ogebi('female').on('change', function () { outfiter_load_outfit('female'); });

                ogebi('facingm').on('click', function () { outfiter_do_facing(-1); });
                ogebi('facingp').on('click', function () { outfiter_do_facing(1); });
                ogebi('zoomin').on('click', function () { outfiter_do_zoom(1); });
                ogebi('zoomout').on('click', function () { outfiter_do_zoom(-1); });
                ogebi('zoomreset').on('click', function () { outfiter_do_zoom_reset(); });
                ogebi('download_image').on('click', function () { outfiter_do_download(); });

                // toggle advanced save options and download button label
                (function () {
                    var syncAdvanced = function () {
                        var on = ogebi('show_advanced').is(':checked'),
                            $btn = ogebi('download_image');
                        ogebi('save_advanced_opts').toggleClass('is-visible', on);
                        if (on) {
                            $btn.text('Download').attr('title', 'Download using the selected Save as options.');
                        } else {
                            // hide extras that live under advanced options
                            if (ogebi('anistep').is(':checked')) {
                                ogebi('anistep').prop({ checked: false });
                            }
                            if (ogebi('template_code').is(':checked')) {
                                ogebi('template_code').prop({ checked: false });
                            }
                            ogebi('anistep_step_cont').empty();
                            ogebi('anistep_panel').removeClass('is-visible');
                            ogebi('template_code_code_cont').empty();
                            $btn.text('Download GIF').attr(
                                'title',
                                'Download the currently displayed options in the outfitter.'
                            );
                        }
                    };
                    ogebi('show_advanced').on('change', syncAdvanced);
                    syncAdvanced();
                }());

                // help tips for the ? icons (shown next to the icon; works on hover/click)
                (function () {
                    var $tip = $('<div class="outfiter_help_tip" role="tooltip" />').appendTo('body'),
                        hideTimer = null,
                        activeEl = null,
                        showTip = function (el) {
                            var text, rect, tipW, tipH, left, top, pad = 8;
                            if (!el) { return; }
                            text = el.getAttribute('data-help') || '';
                            if (!text) { return; }
                            if (hideTimer) { clearTimeout(hideTimer); hideTimer = null; }
                            activeEl = el;
                            $tip.text(text);
                            $tip.addClass('is-visible');
                            tipW = $tip.outerWidth() || 220;
                            tipH = $tip.outerHeight() || 40;
                            rect = el.getBoundingClientRect();
                            // place below icon, or above if near the bottom of the window
                            left = rect.left + (rect.width / 2) - (tipW / 2);
                            top = rect.bottom + pad;
                            if (top + tipH > window.innerHeight - 4) {
                                top = rect.top - tipH - pad;
                            }
                            if (left < 4) { left = 4; }
                            if (left + tipW > window.innerWidth - 4) {
                                left = window.innerWidth - tipW - 4;
                            }
                            if (top < 4) { top = 4; }
                            $tip.css({ left: Math.round(left) + 'px', top: Math.round(top) + 'px' });
                            $(el).addClass('is-open');
                        },
                        hideTip = function (immediate) {
                            var doHide = function () {
                                $tip.removeClass('is-visible');
                                ogebi('.help_q', 1).removeClass('is-open');
                                activeEl = null;
                                hideTimer = null;
                            };
                            if (hideTimer) { clearTimeout(hideTimer); hideTimer = null; }
                            if (immediate) { doHide(); }
                            else { hideTimer = setTimeout(doHide, 120); }
                        };
                    ogebi('.help_q', 1)
                        .on('mouseenter focus', function () { showTip(this); })
                        .on('mouseleave blur', function () { hideTip(false); })
                        .on('click', function (e) {
                            var el = this, isOpen = $(el).hasClass('is-open') && activeEl === el;
                            e.preventDefault();
                            e.stopPropagation();
                            if (isOpen) { hideTip(true); }
                            else { showTip(el); }
                        })
                        .on('keydown', function (e) {
                            if (e.which === 13 || e.which === 32) {
                                e.preventDefault();
                                $(this).trigger('click');
                            }
                        });
                    $(document).on('click.outfiterHelp', function () { hideTip(true); });
                    $(window).on('scroll.outfiterHelp resize.outfiterHelp', function () {
                        if (activeEl) { showTip(activeEl); }
                    });
                }());

                /* Scroll-wheel zoom over the preview */
                ogebi('.body_main_div', 1).on('wheel', function (e) {
                    var oe = e.originalEvent, delta;
                    if (!oe) { return; }
                    delta = oe.deltaY !== undefined ? oe.deltaY : (oe.wheelDelta ? -oe.wheelDelta : 0);
                    if (delta === 0) { return; }
                    e.preventDefault();
                    outfiter_do_zoom(delta > 0 ? -1 : 1);
                });

                /* Drag-to-pan when zoomed in */
                ogebi('.body_main_div .body_main', 1).on('mousedown', function (e) {
                    if (outfiter_zoom <= 1 || e.which !== 1) { return; }
                    outfiter_dragging = true;
                    outfiter_drag_start_x = e.clientX;
                    outfiter_drag_start_y = e.clientY;
                    outfiter_pan_start_x = outfiter_pan_x;
                    outfiter_pan_start_y = outfiter_pan_y;
                    $(this).css({ cursor: 'grabbing' }).addClass('is-dragging');
                    e.preventDefault();
                });
                $(document).on('mousemove.outfiter_pan', function (e) {
                    if (!outfiter_dragging) { return; }
                    outfiter_pan_x = outfiter_pan_start_x + (e.clientX - outfiter_drag_start_x);
                    outfiter_pan_y = outfiter_pan_start_y + (e.clientY - outfiter_drag_start_y);
                    outfiter_clamp_pan();
                    ogebi('.body_main_div .body_main', 1).css({
                        transform: 'translate(calc(-50% + ' + outfiter_pan_x + 'px), ' + outfiter_pan_y + 'px)'
                    });
                });
                $(document).on('mouseup.outfiter_pan', function () {
                    if (!outfiter_dragging) { return; }
                    outfiter_dragging = false;
                    ogebi('.body_main_div .body_main', 1)
                        .css({ cursor: outfiter_zoom > 1 ? 'grab' : 'default' })
                        .removeClass('is-dragging');
                });
                /* Touch support for pan */
                ogebi('.body_main_div .body_main', 1).on('touchstart', function (e) {
                    var t;
                    if (outfiter_zoom <= 1 || !$(this).hasClass('is-pannable')) { return; }
                    t = e.originalEvent.touches[0];
                    if (!t) { return; }
                    outfiter_dragging = true;
                    outfiter_drag_start_x = t.clientX;
                    outfiter_drag_start_y = t.clientY;
                    outfiter_pan_start_x = outfiter_pan_x;
                    outfiter_pan_start_y = outfiter_pan_y;
                    $(this).addClass('is-dragging');
                    e.preventDefault();
                });
                $(document).on('touchmove.outfiter_pan', function (e) {
                    var t;
                    if (!outfiter_dragging) { return; }
                    t = e.originalEvent.touches[0];
                    if (!t) { return; }
                    outfiter_pan_x = outfiter_pan_start_x + (t.clientX - outfiter_drag_start_x);
                    outfiter_pan_y = outfiter_pan_start_y + (t.clientY - outfiter_drag_start_y);
                    outfiter_clamp_pan();
                    ogebi('.body_main_div .body_main', 1).css({
                        transform: 'translate(calc(-50% + ' + outfiter_pan_x + 'px), ' + outfiter_pan_y + 'px)'
                    });
                    e.preventDefault();
                });
                $(document).on('touchend.outfiter_pan touchcancel.outfiter_pan', function () {
                    if (!outfiter_dragging) { return; }
                    outfiter_dragging = false;
                    ogebi('.body_main_div .body_main', 1).removeClass('is-dragging');
                });
                // narrow screens: switch between the Outfits / Mounts / Creatures lists
                ogebi('.list_tab', 1).on('click', function () {
                    var list = $(this).attr('data-list');
                    ogebi('.list_tab', 1).attr('aria-pressed', 'false');
                    $(this).attr('aria-pressed', 'true');
                    $this_main.removeClass('show-list-oselector show-list-mselector show-list-cselector').addClass('show-list-' + list);
                    outfiter_sync_lists();
                });
                // re-fit the preview after rotating a phone / resizing the window, or when the
                // preview box changes size for another reason (e.g. template code shown on a
                // wide screen, where the preview takes the room that is left)
                (function () {
                    var resize_timer,
                        refit = function () {
                            clearTimeout(resize_timer);
                            resize_timer = setTimeout(function () {
                                outfiter_box_size = null; // measure the preview box again
                                if ($this_main.hasClass('outfiter_loading')) { return; }
                                outfiter_fit_zoom();
                                outfiter_apply_zoom();
                            }, 150);
                        };
                    $(window).on('resize.outfiter orientationchange.outfiter', refit);
                    if (window.ResizeObserver) {
                        new window.ResizeObserver(refit).observe(ogebi('body_main_div')[0]);
                    }
                }());
                ogebi('outfitm').on('click', function () { outfiter_last_list = 'outfits'; outfiter_do_outfit(-1); });
                ogebi('outfitp').on('click', function () { outfiter_last_list = 'outfits'; outfiter_do_outfit(1); });
                ogebi('mountm').on('click', function () { outfiter_last_list = 'mounts'; outfiter_do_mount(-1); });
                ogebi('mountp').on('click', function () { outfiter_last_list = 'mounts'; outfiter_do_mount(1); });
                ogebi('creaturem').on('click', function () { outfiter_last_list = 'creatures'; outfiter_do_creature(-1); });
                ogebi('creaturep').on('click', function () { outfiter_last_list = 'creatures'; outfiter_do_creature(1); });
                // Left / Right arrow keys: previous / next item of the list used last, in
                // the order of that list (a search filter is respected), wherever the focus
                // is in the Outfitter. Not in text fields, the colour palette or radio
                // buttons, which use the arrow keys themselves (in a list, the browser's own
                // radio-button keys already step through it, with Up / Down as well).
                $(document).on('keydown.outfiter_step', function (e) {
                    var dir = e.which === 39 ? 1 : (e.which === 37 ? -1 : 0),
                        target = e.target, $rows, cur, next;
                    if (!dir || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.isDefaultPrevented()) { return; }
                    if (target !== document.body && !$.contains($this_main[0], target)) { return; }
                    if ($(target).is('input[type="text"], textarea, input[type="radio"], .dcolor_table div') ||
                            $this_main.hasClass('outfiter_busy')) { return; }
                    $rows = ogebi('radio_' + outfiter_last_list).children('label').filter(function () { return this.style.display !== 'none'; });
                    if (!$rows.length) { return; }
                    cur = $rows.index($rows.filter(function () { return $(this).find('input')[0].checked; }));
                    if (cur === -1) { cur = dir > 0 ? -1 : 0; } // selection hidden by the search: start at an end
                    next = $rows.eq((cur + dir + $rows.length) % $rows.length).find('input')[0];
                    e.preventDefault();
                    outfiter_key_step = true;
                    next.click(); // selects it like a mouse click (and moves the focus there)
                    outfiter_key_step = false;
                });
                ogebi('colourise_copy').on('click', outfiter_do_colourise_copy);
                ogebi('colourise_random').on('click', outfiter_do_random_colours);
                ogebi('random_outfit').on('click', outfiter_do_random_outfit);
                ogebi('use_name').on('click', outfiter_do_addon);
                ogebi('clear_name').on('click', function () { ogebi('charn').val(''); outfiter_do_addon(); });
                // pressing Enter in the name box works like "Use Name"
                ogebi('charn').on('keydown', function (e) {
                    if (e.which === 13) { e.preventDefault(); outfiter_do_addon(); }
                });
                ogebi('url_input').on('click', function () { $(this).select(); });
                // the template field is rebuilt on every redraw, so listen on the container
                $this_main.on('click', '.template_code_code', function () { $(this).select(); });

                // copy text to clipboard and say whether it worked (no popup)
                var outfiter_copy_text = function (text, what) {
                    var
                        report = function (ok) {
                            outfiter_set_status(ok ? what + ' copied to clipboard.' : 'Could not copy automatically. Select the text and copy it manually.', !ok);
                        },
                        legacy_copy = function () {
                            var ta = document.createElement('textarea'), ok = false;
                            ta.value = text;
                            ta.setAttribute('readonly', 'readonly');
                            ta.style.position = 'fixed';
                            ta.style.left = '-9999px';
                            document.body.appendChild(ta);
                            ta.select();
                            try { ok = document.execCommand('copy'); } catch (ignore) { }
                            document.body.removeChild(ta);
                            report(ok);
                        };
                    text = text == null ? '' : String(text);
                    if (!text) { return; }
                    if (navigator.clipboard && navigator.clipboard.writeText) {
                        // writeText can be refused (permissions, insecure page) — fall back instead of failing silently
                        navigator.clipboard.writeText(text).then(function () { report(true); }, legacy_copy);
                        return;
                    }
                    legacy_copy();
                };
                $this_main.on('click', '.copy_url', function (e) {
                    e.preventDefault();
                    outfiter_copy_text(ogebi('url_input').val(), 'Link');
                });
                $this_main.on('click', '.copy_template', function (e) {
                    e.preventDefault();
                    outfiter_copy_text(ogebi('template_code_code').val(), 'Template code');
                });

                // Filter a list as the user types (also reacts to paste, autofill and clearing).
                ogebi('omsearch').on('input', function () {
                    var
                        query = outfiter_search_key(this.value),
                        shown = 0;
                    $(this).siblings('label').each(function () {
                        var match = query === '' || this.getAttribute('data-search').indexOf(query) !== -1;
                        this.style.display = match ? '' : 'none';
                        if (match) { shown++; }
                    });
                    $(this).siblings('.sep_line').toggle(query === '');
                    $(this).siblings('.omsearch_empty').prop('hidden', shown !== 0);
                });

                return true;
            };
        if (outfiter_init()) {
            if (outfiter_new_asset_problems.length) {
                $('<p class="outfiter_notice" role="status" />')
                    .text(outfiter_new_asset_problems.length === 1 ?
                        'One newly added item could not be added: ' + outfiter_new_asset_problems[0] :
                        outfiter_new_asset_problems.length + ' newly added items could not be added. Details are in the browser console (F12), or check them with tools/asset-helper.html.')
                    .insertBefore($this_main);
            }
            outfiter_load_outfit();
        }
    });

    // ==== BEGIN EMBEDDED IMAGES (generated by tools/embed-images.js from images/ - do not edit by hand) ====
    // Function declarations are hoisted, so the code above can call this before this point.
    function outfiter_embedded_images() {
        return {
            'outfitter-error.png': 'data:image/png;base64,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',
            'outfitter-loading.gif': 'data:image/gif;base64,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',
            'ui/arrow-buttons.png': 'data:image/png;base64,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',
            'ui/background-dark.png': 'data:image/png;base64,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',
            'ui/checkbox-radio.png': 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABgAAAAkBAMAAABh4ecdAAAAJFBMVEVHcExwcHAnJyc2NjZ2dna+vr4tLS1GRkZYWFhQUFChoaGGhobMWLNQAAAAAXRSTlMAQObYZgAAANRJREFUeF6djjFLBEEMRj+2sDassK3MgGIZEhktF+4PiAyIdpfiznLY7joRK6vDzn4L/6XMhOMWtBCbwOMlMw8XYR3CFlgHAFFERBFEAmAV+KTOczfcLUB9QprxZb9Rn7Cl8e32wOkvwPVTAl5oXI1nwLgCfrbdLts+98e2m3nfSc4VPmT3oPE653vF81eaX9kqMK4e3+9EzY29zb0cTOSnlpNzy+n/1ZaWbaUc2xKVTogqTFIGjUzUKzZDoomtAuOSyiBqbqzQJAcT09ByiFrO9Ie2b2LhVKVMtycmAAAAAElFTkSuQmCC',
            'ui/copy.png': 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAwAAAAMCAYAAABWdVznAAAAdklEQVR4nGNgIBEwwhgHDhz4j0uRg4MDXB0LskRbezuG4qrKShQ+C7qCaVOnYmi6c+fOfwYGBgYVFRVGDA0MDAwMdfX1GGJNjY3YbYCBtNRUOHvW7Nm4nYRNETKgsw3IQUjQBljkwIIQlw2M6AIwDdiAiooKIwDO2ygXPlrkqwAAAABJRU5ErkJggg==',
            'ui/floor.png': 'data:image/png;base64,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',
            'ui/help.png': 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAwAAAAMCAYAAABWdVznAAAAa0lEQVR42r2SwQ3AIAwDk6oz8fBWTJKpzFruqy1BFIlPT+JBlGArxiVZT2stFQB4fz/HxlpreiAilAYlGUmVUp5DUrOapFehZ1TpcZKa2LAPe3bYJj8MAPDb84qIMAC+v6U76UVwKXHf/RoXawNNsyyrilkAAAAASUVORK5CYII=',
            'ui/hp-bar.png': 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABAAgMAAADXB5lNAAAACVBMVEX///8AAAAAwAC1q34TAAAAAXRSTlMAQObYZgAAAB9JREFUOE9jCAWDEAY4yFoFAkvwCGBoGQWjYBSMSAAAZB0NZefq320AAAAASUVORK5CYII=',
            'ui/list-tab-selected.png': 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGIAAAAoCAIAAACKBLhTAAAWwklEQVR42oV6SXsjS44kNnePCC6ipEpJ+aqzpq49fer//5/q1UuRjPAFwBwQ5Mycmgd9uVARvgBmBgPwP//zP4lIVZk5ZRldzQ0Be++ISETP/x1jIKK7uzszt97AIeecUuq9E5GZqSoRjTEAMYmoKgvrUGJGBABQtWkq4GBm7g4ADo6AZvZ8AgCMMeZ5RsTWmrsTESICQCwgFhYriVcD4jxN67q6eylF1QDczFJK8R1mfv4iIsY642n/497/+OMPIaJ//vOftdZpmoZqb80BcspE4A6I0FonolLKGGPbtsPhEDskwjGGmSMiIJgaERGhO4wxYhFjDEmp915ycTcd6uAAmHISZnevtYoIEQN4XIOqOjhhnIsjkrullAFcRMbQ1pq55ZSJqPfu4G6eS9ahZpZyQsDWGgCYGTOnlMboRJxz/v7+ZmYRieX13nPOZgYIJZfWqki6rysTqw4zSykj4n/91//mX79+HY7HJEJEJe+rud/v0zS5uwOklFRVktRamfl+v7MIM7sDM0/TRESjj5RSLIuIACDlNHQQcW+NiWPR0zyZGTOZmqqqKjGLiNoAAGY2cxFJKamZu+VcmAkRHXwMjXM/Ho9xT0hEhEnSHr/gvff4w7IsY3RmdnBVzblEgCzLUmuttaaUaquEFP8OANfrVSSZWclZVXsfOecIt7e3N359fT2fz0QUSSSPDHJ35ti/bLXq0PPLmZAAoLUmIogwdAwdACAiY4xnHgGAu7v5GF1S0jGI0NxVLedkZiLi7kSC4GOMuN4xhrvHz3meweGRdNZqBQQRMTMA6L27uzAhEjMJS5kmd5jnOZYxxoijgVgOQqTSGON8Prs7IAiLueFjtTlnAI/EN7O4Enc3s8/PT/758+tyubg7IUXYS8oA7uAOKMwpJXBorY0xcs6BFN/XKzGBAzPnnMfocVKxf3dflmVdV0Q0VRFBpN76PE+lFABovQOAuwUMxZoAYJqm6+1WSrlev+d5IcJpKgBIxEkSM+WcEXcEAEQAULM+eqxQRI7Ho7n33ljEzRCRmWPbcRO9dwBnljgdczczZum9m/kYA4kQ0czcLeWSUnp7f+fX17fT6XRYnohDqmM/VFUi3rb1cDjUuhFxACQRvZzPAbfbtomIJIkNx093q7VFhO8AmTIz9TFaazmXeZr7GJHpkaQOAO7zPAtzfOd6vSISs0SIRUabOYCnlMfo7hCYKCKPjcGOvkgWX3XfMxQxblTNkuRt2/roASwppTFGSmmoztO0bZu7z8syVE2t1vr19ZP/8Y9fKeWIlGeiEvMjRfcEDKhT1Vrbuq6qOs9z8MX9fk8pBbi4OzERUhBWKZODP7mGEHPOrXURJiQH6L1HksY+W2vLsgQAz/N8X+8AcDydtnUtJataYNxWa04ZAAITW2txFimJqh6PxwhYZkoizNx7J2Yzq7XO87Su99Pp9Pv3VVWDNFLOZp5yGmNM02RmOkaA/el0+vz84NPp/PX1FftEQlWNm+2t55xLmeKkIlLmeRbhAKNa6/F4jAA0MyQS5sDLWJmIbNvKzDknAOy9R9qLSET+6B3iWmBPXjNDwmma1nUlouPxtK3bVLKZb9sGgLlkYdHRcy5DNdJ8f2xKrVZ3b60TYc559KFmJR6LmHMORULEpRREUFVm6aNv61qmog+qFRFi1sfn8vrKP378LTh+mqbv7+v5dI63Ri7EcokYEdy99R43EKezruuyLIj4ff1Oknd1415bzSmLiJpKEgfsvS+Hg6kNHc8VmzkzbdsWyisiIkgaEWutbhYIuCyzmauqDt22LVAckUrJAUlDlRBjYTnnMUbEhZv1MVJO7t56m0oJitShIiIit9ttnqbYTkrJn7pkjFLyNJVa2x8/fxKzRFqpaU7per2mlHSoqqqFYIExhpohEQLg42NmOefb7eYAh+VYW91B0fR8Ovc+EDGnrEPBvUxlvd+nqSDAGKPWpqrTVEJAODgz77mHyMwsnJLUVhGRmLatinBKSUSWZSEiSan11nsfqr13fiADIm7bBghx0CxccnbzfTFqgIAAzEHlHDomqNPMmFhVzYyYWusjONqM39/fLpdXBGi95ZzXdZ3n2dxD+5WSidjdDsuy86BIxDAi1daIaPQ+TdO6rcG4iBSiMU4twjjS6na7HQ6HPnok2hPO4oyWZWHm6/W6bVuSxCzuhoCqg4hFEjMTYa01ouby8rJt2zRN5hav299I5ObMrGru3kefp9nM1MxNmZlZamtB0+4uIimn0XftFrJzKlO8hUU+fnyQqk3TxMJM3FojonW9z9OkqqWU+/0etL2uKyGmlProIqKq7naMbJ3n7+/v97e34+Hw+vrqADlnc99qba1FvLTW4yDWdS25ROYSUR8tpeRuzPznn38y88fHx/F0PB6PY/ScS8irYMxaa6SYiDj4/X5fliVCYNu2AFBJwkQ5p3XbQpoiYEDYy/kMAL0PVT0ejmUqInI8Hc0UAUTkcDjc73ckPBwOceUiMnpnZv78/CylzPMEiBEF7qCqKaVt206nU2ttmiZmdgBEnKe5tsrC27ZutR2W5X6/51xqrQC4rutUcgRwpEBgPzOt2yqcmImYU06mFtVAgK6IsPDoo7YqLLfbDQBKyb2PQI0+esmFiPvoYwxT2ymMCAndfJ7nobptNe5j9O4AbrbLFB2tNRYGAGK63+7u3lvLKeeS1YyZIwd7763V0+l0v69mBoA/fvzgX79+pSRB3ojovj83+LX19iTdlFIfw91LLogoLOu6muo8z5HqAJ5SWrdNTUsugGiqxBRonXPpvYkIEpoaAERdighmHkzfe8u5jNHhkd0hrOJcngX26XxCREAMbgq2aa0dj8f77QaIYwwWAXd3n+Y5sP98PgtL783MosRBpFAJRNRaq7WWqdzvd0nJHY6nY3z558+f/PHx8fLyEoq5lCmUy7OADoTLOTtAqzWJIFFrbfSxLMs8TbXWYJbIxFrrYTnEliDE6tA4QSSMc9GhABC/VWuN8pKI3C345OlDBFGEWIlTCxFfW0NEQjydTt/f34EvgQxvb2/3+z2qUXfPuagOEUlJQmSnlEYfj7cYEYVkcY9KC4/H4+12W9e1t55SYpbPz08+v7x8fn2eT+fWah/jfDr9/v1XzmXbtrgxcAeEnBIRDVWm/RMwEXm6E5b729tbyO7b7SYie/0NMMYwVUBkkeDvnEsoADUVluCagOGnHAnRu23b0BGeRjzNzQJrW2sfHx+11jgRRLzd7jnn8+m0rmtU0QAYAriUEjkBCDZ0PLRl6+1wPI6hALhtWymllJJzzjmH1Hx/f+fPj4/j4dh7P51PtVYdmnN28KjOSs7higRrEpGZxw2EpAKA2+0W3Gdm5qZmsaZ1XUNzxpaGjsOy/P79OyWZyvT9/R3gFW5BKcXMJMmzEu6jM3Hcv6TUW2Nh4v2aQty11lQ15bRum7shYim59x5Lra06QNAcAIRuDO0eysPNlsOy3tf77R4letxcoF5rLQyGr68vSinFDn//9ft4OAZOu+3a+nq97tSNkHO+fn8jobvnUnLOYQ/kUpgZAFtrZo4ArbWItR1iEVPK4S68vb3dbvcxxuFweFpuDtDHWJaFkCSl4EFhkbQXa6N3ADQ1HSOK8IC2rW59dB3jfDrdbrcRWX88xpJHH6Z6v98i3s196Ag8SSm5KREh4OVyibLueQf3+z1KQh26myXnl5eXlxcAaL2FlhXZ0zjn3PpO/7Hoksvvv/4iIgQ4nU/hhAUKAHjKWceY5zngcJrmkEiqqjpSSrU1U728vv7rX3+WMqWUt7qllMB9jL67i0xBN6rq5uYWu2qtRmET4u7pt8Rq4zu11t57ShI3FFEc3494n6Ypjqm1Fvh9v99bb+/v7zrG7XrNOYejME3T9fs7HJGvry/+/Pi4XC4igoDgHnVAWLSttfy4WwfvrU/zvMzzuq4p5+v397ws67peXl6maQpPY1vX19fXlDMi9tHcnYmJKPJI1dyhbjUI3t2Wea5blZR8RyYMDUFMJRcigoc6CSRiJmZeliUeuBe9AOHSXF4vCOgG4WSY2Va3aZqQyFQDm6LCDwLJOfU+ROT6fVVTMy85R66xSOhMAPj8/OQfP37EnRCTm7s7ID7cjNx7j6cDIDFv6xpavI+ecz4sS7gFtdZlWcJ82NYVAA6HQ1TRwW7uTsxh8oW1EGESwBdx9Mx0ACCiMbrqw8BjRoBpmmqt67rO83K/3yKzJAkz55Rut1urDRGnqdRa+xghm0cPC9/MPfZCROYGDrW2IND39/fe++i9lIKEJRcEKKX03iXJz6+f/PX1Nc9zzhkBAyZ0jKEjGDQc3mmaWus5JXefpul+vwcDtt4Czolo27ZtXQ+Hw19//RV1GRKt93spk5oyUWTfGIoEAFAftnrIV+IIDZ2mKfKdiJlZVcNHLbmErkGkEPcsHEY4IfUxCHGeZzOrrUV4ttaOh6O7v1xeWmtJ0rNrENo9pJOq3m63y+VSawUACvOYSMdIKSHgx8cn//jx4+XlJeWkpm6ecnqq29BpAW/TVAIvAEBSokgBYkAAQHMlpJyzqkZputV6eXmptaqOnHMwcc45lpJzLqV8f39fLpdt23gPtGzmqrubYab8IIFw5qZpioxIkqI0RQAiqrWWUm63W+QaIiIAE5l5bZubb+uWJMVjo24PtdFaQ0JhYZHb9RraIrA4PWxYVd3lZUopJckpm5mbBxAE1EkSU0ParfW4anBnkf0LIkPHMi/hn87zfL1eW2tJJBJWRNwsFFbgBTPfbvfo7+yygAjD88UdiQKpAh3ir8zcewszs9bq5jnnKFPCP2ut/b9yAQAQYZ7mqJzim+kBtWOMeV6eSm0XUK09mmy7tlDVMpX3tzf+9evXz58/r9draMjdRiBy8CcdBqdEAypqnyDyMFjyo5QJlJ2myQHiXwJiEfFp2pkZi5Sco5CO6wL3eGZov97607oKZzqexiyqmtPe8IgnxzaZWZKs97u5mepUStRb4Q4yM5Ns2xrtski93tvDnPCUchDCy8tLnBcA7r01h9fXV9q2jQiXZTG16P8QIRElSQFvzEzM27blnJdlgecHMefsexsj9zFUNUAhp8TCrXVmHjrGGDpUzRBRJCFAmHC993lZQiirargICBiCIKgzAiGIKTi+tQYIQcsOgERDx/V6jfgSltbaLvcQADBCxkwvl1c1SzkDYrQMZA8L33cqbLZnJTEF1RyPB0QkEb7d7rnkyPytbsxspkP3dtC2bXXbRGSr9ZneDh4GW6jtvTQppbdWW22tnY6n3hsALMshnsNErbVogrqDiJh7q1UkTVMBgGWZwxiIdA6+I8Lg3/BP1IyYCcnNidBMhfnlfEaiODJEPBwO4fO5OTPtOAvg7kzUW4saLLo+QUHX65WIcsrrupVSTqfz7XpTVQC/3e4OwK+vb5+fH9tWowJiYmYZI3Q9ijAizvO8bps8rIawr4homiZiPizL9Xr1hxcRuHC/r+9/e//+/TuyHRHCDNKhzFzrhkRTKYg0Ro+ec0BblISqCv9fNxyi+xbK1sGju7ttW/Q1DssSHcaw+nvr0QEOcIgexLZtkYOIFOZBsBMLC0twblSj8zx/fHz8+eefpRRmfn1943/841f42dHkMbOhighBDWPotq2IuCyHdb1HpR5wHi7w6L219scff//9/f0o6zzsxL1rglhK2SNfoxk5WDiCceg4nk5utm1bwF+QYESfOwR/x34iNRzAzU1NzeZpVlVE6r3pGKfjMSgswodptyIdIBoH0zTd7vewqs3N1EJ2RAhHSOacb/fb/X6PUsbd//jjDz6dzu/vf9tLczdCIkS3fYRhXuZHC7Qvy2GMPoZGmwwRRx8s7O7f37+ZGZHCEnCDUsq8zCmlrdXwVaKNbubmBgC9NZGUkqz3e9D5shwQISyd+Di4e6QeichebLunnENwmjsAqg5zJ8RYc5g/Y4w+esBZ1Lf7VEUwj+qyBNPF2EiPsY8gmWmaELDkEr/+crnwjx9/e39/G2OIMCFGRzDnnEuptZoZEQdHinDbZX5X1eVwUB2t1uBjd1BTe7Qk7/db6IBoZMUxhY2NRNHIjNBjogg3d8OHf1JKUTNwiLJp6Ci5hKEa/lfdtlKKuwlzhHZUcBG2y7KoDiZm5mDnsBLj0FNKUTxEAgHAVIrI3hxmZnBQ01abiLjb19cXf35+XS4XIu59mPnT+hq994enEfZmGDTmhkiIOHoPrRxwGIAlIrW1UsreO51n1R1Teu9lmtQM3MMRZqbRO+JubwZOz8uyN9mDGWN2wwEw5mRIzQIHA+mezavY9i7NRJio9yaSiOh6vZZpKqX0PsJ7u1wuYSqllG73+3jA/LN+imRnJlX7+Pjg9/e30+kYkByKaYwRoyYAsNUNEInZVJlZ9sZDezZO1CyO0iNDAFqtuJuT+vv373me99EJBELKpYA7C6ecQ9OHNFuWeavVVHvvSaT1Lg/3faim6E2q7jhimiS12sMeedQJU7iaATTzvDAzEiZJiLSud1UV4Xme120dY5i7m0VTq/eupqpGRNNUzBwRiDCc+K+vL359fbtcLo/6wCKkzc3NS8kAZKr0GLsaqvKgs92EVWURQhyjEzPC3rNV1fP5HJQf9hAhAWIPwQlkj7ohhqTiDq7XKzP3MeI+ot8ZEgnxAVJJeh9ISIRmrmOEdicic7fHxFoUg0GswYZDB4ts2xbDU7YPN6Swxuj/DmVQzGK4O7OY2d///ncKMdJ7i98JTcHEvfcxNJq9vbdYR3BHWGLRSSei3ltrbZoKuEcfLSabrrcbAsTQW3SZTTUyy1zjIY9Qx9vtxsyXy6X33lsPI9hhrybW+308GlBunlMyNVMLyXC73pZlGapTKeEBBCfGYcUZiYib367XOMSAiN77n//+c1kWM42K+tFbi9JyT6wxBv/69ev1cgmeJeIIqVBAu8vnHn3B+JjtUy8I+BiRiE78iJp2ORxqbe9vbxY5xQzuOed9sudpYLmrWVTLgSmxq9fXVyTqvSURM4vxiuPxGID1tEOfFI4AuZRw6QLOUs6mirTTbs45nI8Y64m339cVAZh5mefeWxh70YgOKEDcEZlZfvz4sbcPwzsQkQCt54hI1KsjjIGYpXwIyDAPaq2lTKqKgDFLFyG21RoVspkRornrGCE7UkrR7XhMTnIgXQD/tm0IUHIJKE1JwgMgYn0UcWOMMk2jR2/c4GGPPDo3I6XkZtHB/te//rUsS04pWp5xavLoOLTacsmI0Ht7GINkpmraW2cmU//6+uLzy8vr5SWxPNkUHpARf45CP67rOa8W4RYeqJrGnCQg7DowiTuYqpnVbQsair5WzI1ERIRMC6HvAPQYhtzb+byHw2OyyYS5tZ5SBoRt21JO5/OZiIMlp2naaiXieZ7iiMM2OJ/P//7r3wDexwip/ZyiSSmlnHvvp9Mptk3M6eEaB04Z2OfHJ39+fLy//83dAoZUo1PMcWTMFEMaEa4PpLTo+TzKLnZTiKFc96dMR6J5msKN7r2b+07wD96M4b7wIaKGiHdFyRIShIVNPSXZzd/HWDG4I2DUgJfL5d///tPMckq9t+cEQ7wibABm2Y2knAAhQCesO0AYfTynGYKdnnOFKcnX10/57//+7//4j/8YQx2s5BJTazFbx8xBTI8CWvx5sSLbth2Px9ba09YIJoo6K0DneWQiEo0KJGDaFxRDuwiIhGHFPg2m2GQMorhDzCvFox6jm0CEIUHd7R//65ew/I+7iFQBAHOPvIuSM5qDu7aMC4c9u0Wkj/F/ADQgO679ktSVAAAAAElFTkSuQmCC',
            'ui/name-font.png': 'data:image/png;base64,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Y0hSTQAAeiYAAICEAAD6AAAAgOgAAHUwAADqYAAAOpgAABdwnLpRPAAAAAlQTFRF////AAAAAMAAtat+EwAAAAF0Uk5TAEDm2GYAAAAJcEhZcwAACxMAAAsTAQCanBgAAAX/aVRYdFhNTDpjb20uYWRvYmUueG1wAAAAAAA8P3hwYWNrZXQgYmVnaW49Iu+7vyIgaWQ9Ilc1TTBNcENlaGlIenJlU3pOVGN6a2M5ZCI/PiA8eDp4bXBtZXRhIHhtbG5zOng9ImFkb2JlOm5zOm1ldGEvIiB4OnhtcHRrPSJBZG9iZSBYTVAgQ29yZSA5LjEtYzAwMSA3OS5hOGQ0NzUzLCAyMDIzLzAzLzIzLTA4OjU2OjM3ICAgICAgICAiPiA8cmRmOlJERiB4bWxuczpyZGY9Imh0dHA6Ly93d3cudzMub3JnLzE5OTkvMDIvMjItcmRmLXN5bnRheC1ucyMiPiA8cmRmOkRlc2NyaXB0aW9uIHJkZjphYm91dD0iIiB4bWxuczp4bXA9Imh0dHA6Ly9ucy5hZG9iZS5jb20veGFwLzEuMC8iIHhtbG5zOmRjPSJodHRwOi8vcHVybC5vcmcvZGMvZWxlbWVudHMvMS4xLyIgeG1sbnM6cGhvdG9zaG9wPSJodHRwOi8vbnMuYWRvYmUuY29tL3Bob3Rvc2hvcC8xLjAvIiB4bWxuczp4bXBNTT0iaHR0cDovL25zLmFkb2JlLmNvbS94YXAvMS4wL21tLyIgeG1sbnM6c3RFdnQ9Imh0dHA6Ly9ucy5hZG9iZS5jb20veGFwLzEuMC9zVHlwZS9SZXNvdXJjZUV2ZW50IyIgeG1wOkNyZWF0b3JUb29sPSJBZG9iZSBQaG90b3Nob3AgMjMuNCAoV2luZG93cykiIHhtcDpDcmVhdGVEYXRlPSIyMDIzLTA3LTIxVDA1OjU0OjQwLTA0OjAwIiB4bXA6TW9kaWZ5RGF0ZT0iMjAyMy0wOC0yOFQwMToyMjozNy0wNDowMCIgeG1wOk1ldGFkYXRhRGF0ZT0iMjAyMy0wOC0yOFQwMToyMjozNy0wNDowMCIgZGM6Zm9ybWF0PSJpbWFnZS9wbmciIHBob3Rvc2hvcDpDb2xvck1vZGU9IjIiIHBob3Rvc2hvcDpJQ0NQcm9maWxlPSJzUkdCIElFQzYxOTY2LTIuMSIgeG1wTU06SW5zdGFuY2VJRD0ieG1wLmlpZDplYzQwOGI5Yy0yMGRiLWVkNDMtYWY3OS0yMTgyOGQxZGM5ZTEiIHhtcE1NOkRvY3VtZW50SUQ9InhtcC5kaWQ6NDhkYzI2NGItMjEzYS0yZjQ3LTkwZjgtYzZhZDI1YmY3YjQwIiB4bXBNTTpPcmlnaW5hbERvY3VtZW50SUQ9InhtcC5kaWQ6NDhkYzI2NGItMjEzYS0yZjQ3LTkwZjgtYzZhZDI1YmY3YjQwIj4gPHhtcE1NOkhpc3Rvcnk+IDxyZGY6U2VxPiA8cmRmOmxpIHN0RXZ0OmFjdGlvbj0iY3JlYXRlZCIgc3RFdnQ6aW5zdGFuY2VJRD0ieG1wLmlpZDo0OGRjMjY0Yi0yMTNhLTJmNDctOTBmOC1jNmFkMjViZjdiNDAiIHN0RXZ0OndoZW49IjIwMjMtMDctMjFUMDU6NTQ6NDAtMDQ6MDAiIHN0RXZ0OnNvZnR3YXJlQWdlbnQ9IkFkb2JlIFBob3Rvc2hvcCAyMy40IChXaW5kb3dzKSIvPiA8cmRmOmxpIHN0RXZ0OmFjdGlvbj0ic2F2ZWQiIHN0RXZ0Omluc3RhbmNlSUQ9InhtcC5paWQ6ZWM0MDhiOWMtMjBkYi1lZDQzLWFmNzktMjE4MjhkMWRjOWUxIiBzdEV2dDp3aGVuPSIyMDIzLTA4LTI4VDAxOjIyOjM3LTA0OjAwIiBzdEV2dDpzb2Z0d2FyZUFnZW50PSJBZG9iZSBQaG90b3Nob3AgMjUuMCAoMjAyMzA3MjcubS4yMjU3IDQ3YWM4OTIpICAoV2luZG93cykiIHN0RXZ0OmNoYW5nZWQ9Ii8iLz4gPC9yZGY6U2VxPiA8L3htcE1NOkhpc3Rvcnk+IDwvcmRmOkRlc2NyaXB0aW9uPiA8L3JkZjpSREY+IDwveDp4bXBtZXRhPiA8P3hwYWNrZXQgZW5kPSJyIj8+WcxtsgAAD4hJREFUeJztXdm27CgIhT71/79MPySmZG8ULVN1hutevW4f4gBOqEBSIhsbGxseqqKaZJmsr/skSJ+p/kUZ/kE86ImKOVJFVOCZqfksjhQxkWcOX1qxMnhC6UrslwEcRUB+kI/SSR7F9KBDXDI+SOq/FUUcGnoeGi6rrnuUUkXsOR00aYqqWJVsMJNUjafjnT2jMFTYAVE6zk6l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',
            'ui/panel-dark.png': 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGAAAAAQBAMAAAAblGfKAAAAGFBMVEU4ODg1NjY5Ojo8PDwzMzQ/P0AvMDBDRERjbuM9AAACK0lEQVQYGQUAy3LbIHBZUHxdQPYZgZzzAlZ8BUnuWdbj7qT5gE7a/58OxDR7T2nyTAIUlVHUEKUTGiBvOoAVWRe+1sB5GFAECIOffIwXGTZjXFRkSRN7ZJscrzI4VRawdh/J9HkdPUi5ULyd4+iQK4haq3POcNsEqhxtPobZaiMadICBlYbkBueXur7payhin+lr01T0x1vecDjQS/szaoCKTnfCtwEaTmzO9Tp0X7nO069R2MWDXstrg3x3LqMHPSPfJjS2PluoTz8ow7oul+BE7WfgLYI66/eT9S5ZsqeIvZge39oxwxVyBjcY2My5M5zLLGaDBEHuzaNvlnUSPWUdJTRKfQEyAe0rRgQNanulDouKNUGp7VrkD1UTe7DAUrBPr5KKfYJYzuQBCIxVqZkUTDPkIvSmmuy5V1q2IBP6EOpnqMAA9uEmXhBU+zFrhPrW14DNxxhhOOBkEcHQ2SFLUlalAKsou3LInZweg1FjC6Uk7o87mrMPuKqOb2DvcD0WsUvB8LhpnGwe8PsmVDJKv0wnewfcmHSIEeNSn7qCu8Hht3YneK2KxCTl9j46nD21CoWPYgQfhD1l4vM3td1jQc/do1wFXBpLcuqCOEZsY1UztUYlh4BNaFL+Z9ReRwzBuLya/RthgL03ZpOpGcMpf8a24qSMJhLRkMt3l8ou+2vDJP6qI28Af9BZ00EeL8Veb9j9ft3cHDskEzF7+8SoP5+YQeyjapT7D2DRagKDaYcKAAAAAElFTkSuQmCC',
            'ui/panel-light.png': 'data:image/png;base64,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',
            'ui/zoom-in.png': 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABQAAAAUCAIAAAAC64paAAAD2ElEQVR42k2Ty25TVxRA99n7nPuwr5VENkJ2UktMqGghJEE1UIoVRFFJB/Ar9N8sZZJKDJKIREqwaIEURBSHWnFiXD+4vr7n3UE66PqDpaXFXrz4DREZA2NsFIVKaSIkIu+9Nga8JyLnnBDCOecBEFErBQDdbpcjsoPDA04EwIzRnHPGGGMsDEOttXPOWENIiCiEUEoDeO9Ba3V2dsaLSVIsFI3RWmsk0lrHcTw/P++9J6LJZMId11pba7XWYRgyxrIsY4w553j69au11gMkSTKdTq9f//bu3UatVpvNZkmSfP78eW9vr9PpCCGUUlLKJEkQEQCIiO7f//Hi4oKQvPeNxg8bv2586fe3trb29/e73e7i4mKj0ej3+/1+P4qiSxFEjKIonU45EWqtiPO11dX19fWXL1/u7OwEQeCc63Q6Hz58ePbs2cbGRr/fHwwGc3Pzs1mmlMqltMagc06III6ilZWVN2/+2NvfF0KUkuSXp0+LxSJjbHNzkzF2+/ZtEYh0moZhGIYRIdJlFWttUiqVy+XXrw8JMY7jb+r1tdXVer1eLpeFEAcHBze+u8GJE6JSGpExxqSUmOc5IiPENE3TdOo9NBqNZrMZBMGDBw9u3bqVZVmapgxYFMV5nislrbVxXAAADMPIOW+sKZVKtVrVGLO9vd1qtfI8b7VaOzu7xGlpaSnPcyFEXChwzmd5nmXTOI4RwHNOw39Gnc7pnTt34jgGYOfn561W6/ziwlpz8/uby8vLh4eH3e7fxphSqRSFoVJKKYXGWOccQ7a9vV2tVp88+TkMA63Nx48fZZ7X6/Xnz58XCoUkSebm5pCxwWAQhGGSJN57Wn/0qHNyMpvNsmnW6/Xu3bu3trYWBAEiLi8vP378OAxDzvm1a9eiKDo5OUHEbDp1zk8mE3rYbH75MiBOjMFwOPzz7VsAuHLlysLCwsLCwrv377e2fi+Xy5VKZWlpqVKpnJ6eWucE5+PxmFZXVkejoZQqjmOllMxlt9s9Pj4+Ojp6++7dea83nU6Pjv6K47hWq129erVarZ71eqPRaDKZ0MOHP531ekZrrU2xWHTOOue8BwBAROec914pfXx8LKWs1+uVSmVxcbHdbg+HQ84YQ8YudzXGAAAScU7GWs4FMDBGMwZKqVevXqVp2mw22+22tdY6xxn+h3Nea0OE3vssyxhDZOjBcyILjnkvlWq3258+fZJSeoA4ipETOecAAJGFYSClFEIUiwmAd84qqbQxRmsiIkTv/Xg8VkrJPLfW8N3d3dF4rKS8fM1aCwBBEFjrvHecc0S01jln4X9Ya4noX/DDRnPcr8h7AAAAAElFTkSuQmCC',
            'ui/zoom-out.png': 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABQAAAAUCAIAAAAC64paAAAD0ElEQVR42k2TXW8TRxRA79w7s7tjr5VENgp2okiIQkWLQhJUA1WJgigP6QP8FfrreAmCh4CSSAkWLWBARHGoFRfHdeysP3Y+7vQhfej5B0dHRzx9+jsiCgHO+SSJjbFESEQhBOschEBEzKyUYuYAgIjWGABot9sSUewf7EsiAOGclVIKIYQQcRxba5nZeUdIiKiUMsYChBDAWnNyciKLaVosFJ2z1lokstZqrWdnZ0MIRDQcDiVLa6333lobx7EQYjweCyGYWWbn5977AJCm6Wg0un79+zt36rVabTKZpGn69evX3d3dVqullDLG5HmepikiAgAR0b17P3/79o2QQgj1+k+bv22edrtbW1t7e3vtdnthYaFer3e73W63myTJhQgiJkmSjUaSCK01JOXa6urGxsbLly9fvXoVRREzt1qtT58+PX78eHNzs9vt9nq9mZnZyWRsjJnmuXcOmVmpSCfJysrK27d/7O7tKaUCM4fgnBNCPHv2TAhx69YtFalslMVxHMcJIdJFFe99WiqVy+U3bw4IUWs9f/nyd1ev1mq1crmslNrf37/xww1JkhCNsYhCCJHnuZxOp4iCELMsy7JRCFCv169duwYAAPD58+cXL15kWSZAJInu9U6JSCmldQEAZBwnzMF5VyqVarVqs/lxe3t7Z2cHEb33zIEkLS4uTqdTpZQuFNj7yXRKaLTWCBCkpP4/Z63W8e3bt7XWAGIymZyfn0/z3Ht388eby8vLBwcH7fZfzrlSqZTEsTHGGIPOeWYWKLa3t6vV6qNHv8ZxRCS11gJgaWnpyZMnhUIhTdOZmRkUotfrRXGcpmkIgTYePGgdHU0mk/Fo3Ol07t69u7a2FkURIi4vLz98+DCOYynllStXkiQ5OjpCxPFoxByGwyHdX18/Pe2RJCGg3+//+e4dAFy6dGlubm5ubu79hw9bW8/L5XKlUllcXKxUKsfHx55ZSTkYDGh1ZfXsrJ/nRmttjMmnebvdPjw8bDab796//7vTGY1GzeZHrXWtVpufn69WqyedztnZ2XA4pPv3fznpdJy11rpiscjsmTkEAABEZOYQgjH28PAwz/OlpaVKpbKwsNBoNPr9vhRCoBAXuzrnAACJpCTnvZQKBDhnhQBjzM7OTpZl6+vrjUbDe++ZpcD/YA7WOiIMIYzHYyEQBQYIksgDixByYxqNxpcvX/I8DwA60SiJmBkAEEUcR3meK6WKxRQgMHuTG+ucs5aICDGEMBgMjDH5dOq9k69fvz4bDEyeX7zmvQeAKIq85xBYSomI3jOzh//hvSeifwG6L0Czvd2sNQAAAABJRU5ErkJggg==',
            'ui/zoom-reset.png': 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABQAAAAUCAIAAAAC64paAAADFUlEQVR42mVTu05dVxCd1973nAsYUSAq6GLk2OhGTgOKBT8S11RIztcgUTk/EHc0pIYCFAsprniIBkQZcl9nP2YmxUHIUnY7e82sNWsNfvr0GxEhQq3aNIOcCzMxs7uXWsGdmc0shGBmDkBEJWcAuL+/FyL8+vWvEAIgxBDbtplOZ6UURKy1EhEiMosIp5REJOUcRNz97u5OFhYXQ5CUU9M0xNR1SYQBAABijDlnFkkpuUtVdXcmcvcYo5nJZDwOIZqZm797+3Y0+um5IAIA7q6qDw8Px8fHw7bNJQuLmakqMxMA1lpiHLj79vZO27bMHEJAREQkohDCxsbG/v7+9va2sHRdR0S11jgYEDO5QwjPc9wd/vf6LqPR6M2Pb5g5xohEWqv0DEupInJ0dFRrNbNecK11cWlx693WaDRiZgB4/cPrb39/m81mi0tL3Luiqu5uZsz83BhRRERkOp2dn5+fnZ31FNbW1kSEiP59ekopUdd1AFBKEZHZbJZyMjMz67rOzNwMEa+vr3swMyNijIMYIwDIYNBUrUycUgohIFFOabgwLKUSIhGpakrpRb+ZqRYiatuWAFxYJAgimlkt5f37nz/++lFrzTnXWgFgdXX1BTwcDqfTaVXNOUut2i/J3Ahoa2vrw4df+s3HGFV1fX19d3e3R3Zdp6rLy8uz2czdpWmbtm3NrNa6vr6+t7fX/zs4OOhJEtEL4T++fJlOZwsLw1fLr+7v7wURc07uEGPc2dnpZyJiD/ge+fn3z6WUphmMx+P5fI6IMhlPQogAUGu9ubl5kWdmfQtVvb29PfnzxM1FJNXMzE3TuLvEGErJIQ5U9eLiYmVlZXNzEwAODw+JCRwAIefSb34+nw+Hw/F43AeRENEdTFVViejk5OTy8rK31Mzm3TynHENgYXd/yby5q5kgEQCYqoi4e8759PT06upKVWOM4KCqpZQ+ngAIAMOF4WQ8aZuWhBkA1MzMkLCP9OPjIzOnlAABENzBAZCoap1MJm69i1VOT0//eXrKKfWuqGp/Farmbn2SVc1Mv7+z/p7/A/Hj/e62GRnPAAAAAElFTkSuQmCC'
        };
    }
    // ==== END EMBEDDED IMAGES ====
});
}());