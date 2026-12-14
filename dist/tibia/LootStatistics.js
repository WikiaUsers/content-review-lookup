
/*jslint browser: true, devel: true, plusplus: true, white: true, indent: 2 */
/*global $, wgUserName, wgUserGroups */
(function () {
  'use strict';
  var
  //list of tibia versions on the parser
  lootparser_tibia_versions = {'8.4': '8.4', '8.5': '8.5', '8.54': '8.54', '8.6': 'Current version'},
  //maximum version that will use the old template
  lootparser_template1_max_tibia_version = '8.54',
  //from MediaWiki:LootStatistics-Data.js
  current_tibia_version = window.loot_parser_data.current_tibia_version,
  //from MediaWiki:LootStatistics-Data.js
  lootparser_versions_ex = window.loot_parser_data.versions,
  //to generate list: "-", "player", {{#dpl:include={Infobox Creature}:name|format=,","&#44; ,|category=Creatures|category=Bosses|notcategory=Lists|namespace=|nottitlematch=Vampire Lords}}{{#dpl:include={Infobox Creature}:name|format=,","&#44; ,|category=Creatures|category=Arena Bosses|notcategory=Lists|namespace=|nottitlematch=Vampire Lords}}
  //remove the comma at the end, text inside parenthesis should be removed if it doesn't appear on the server log: e.g.: "Owin (Creature)" should be "Owin"
  not_player_names = [
    "-", "player", "A Shielded Astral Glyph", "Abyssador", "Aftershock", "Alptramun", "An Astral Glyph", "An Observer Eye", "Ancient Spawn of Morgathla", "Anmothra", "Annihilon", "Anomaly", "Apocalypse", "Apprentice Sheng", "Arachir the Ancient One", "Arkhothep", "Armenius", "Arthei", "Arthom the Hunter", "Ascending Ferumbras", "Azerus", "Bane Lord", "Barbaria", "Bazir", "Bibby Bloodbath", "Big Boss Trolliver", "Black Vixen", "Bloodback", "Bloom of Doom", "Bones", "Boogey", "Boreth", "Bretzecutioner", "Brokul", "Brother Chill", "Brother Freeze", "Bruise Payne", "Brutus Bloodbeard", "Bullwark", "Burster", "Captain Jones", "Cave Spider", "Charged Anomaly", "Charged Disruption", "Charging Outburst", "Chayenne", "Chikhaton", "Chizzoron the Distorter", "Chopper", "Cocoon", "Count Tofifti", "Countess Sorrow", "Craban", "Cublarc the Plunderer", "Damage Resonance", "Darkfang", "Deadeye Devious", "Death Priest Shargon", "Deathbine", "Deathstrike", "Deep Terror", "Demodras", "Denson Larika", "Destabilized Ferumbras", "Devovorga", "Dharalion", "Diblis the Fair", "Dirtbeard", "Diseased Bill", "Diseased Dan", "Diseased Fred", "Doctor Perhaps", "Dragonking Zyrtarch", "Dreadmaw", "Earth Overlord", "Ekatrix", "Elvira Hammerthrust", "Energized Raging Mage", "Energy Overlord", "Eradicator", "Esmeralda", "Essence of Malice", "Ethershreck", "Evil Mastermind", "Faceless Bane", "Fahim the Wise", "Fazzrah", "Fernfang", "Feroxa", "Ferumbras Essence", "Ferumbras Mortal Shell", "Ferumbras Soul Splinter", "Fire Overlord", "Flameborn", "Flamecaller Zazrak", "Fleabringer", "Fleshcrawler", "Fleshslicer", "Fluffy", "Football", "Foreman Kneebiter", "Foreshock", "Freegoiz", "Frenzy", "Fury of the Emperor", "Furyosa", "Gaz'haragoth", "Gelidrazah the Frozen", "General Murius", "Ghazbaran", "Ghulosh", "Ghulosh' Deathgaze", "Glitterscale", "Glooth Bomb", "Glooth Fairy", "Gnomevil", "Golgordan", "Gorgo", "Gorzindel", "Grand Canon Dominus", "Grand Chaplain Gaunder", "Grand Commander Soeren", "Grand Master Oberon", "Grand Mother Foulscale", "Grandfather Tridian", "Gravelord Oshuran", "Greed", "Grimrat", "Groam", "Grorlam", "Hairman the Huge", "Hatebreeder", "Hellgorak", "Hemming", "Heoni", "Hide", "High Templar Cobrass", "Hirintror", "Horadron", "Horestis", "Ice Overlord", "Infernatil", "Inky", "Irahsae", "Izcandar Champion of Summer", "Izcandar Champion of Winter", "Izcandar the Banished", "Jailer", "Jaul", "Jesse the Wicked", "Kalyassa", "Kerberos", "Koshei the Deathless", "Kraknaknork", "Kraknaknork's Demon", "Kroazur", "Lady Tenebris", "Lagatos", "Last Planegazer", "Latrivan", "Leiden", "Lersatio", "Lethal Lissy", "Leviathan", "Lisa", "Lizard Abomination", "Lizard Gate Guardian", "Lloyd", "Lokathmor", "Lord of the Elements", "Lyxoph", "Mad Technomancer", "Madareth", "Mahatheb", "Malofur Mangrinder", "Mamma Longlegs", "Marziel", "Massacre", "Maw", "Mawhawk", "Maxxenius", "Mazoran", "Mazzinor", "Melting Frozen Horror", "Mephiles", "Merikh the Slaughterer", "Mindmasher", "Minishabaal", "Monstor", "Mooh'Tah Master", "Moohtant Wallbreaker", "Morik the Gladiator", "Mornenion", "Mounted Thorn Knight", "Mr. Punish", "Munster", "Mutated Zalamon", "Necropharus", "Obujos", "Ocyakao", "Oodok Witchmaster", "Orshabaal", "Outburst", "Overcharged Disruption", "Owin", "Paiz the Pauperizer", "Penciljack", "Phrodomo", "Plagirath", "Plagueroot", "Preceptor Lazare", "Prince Drazzak", "Professor Maxxen", "Pythius the Rotten", "Ragiaz", "Raging Mage", "Ravennous Hunger", "Raxias", "Razzagorn", "Realityquake", "Reflection of Obujos", "Renegade Orc", "Ribstride", "Robby the Reckless", "Ron the Ripper", "Rotspit", "Rottie the Rotworm", "Rotworm Queen", "Rukor Zad", "Rupture", "Scorn of the Emperor", "Shadow of Boreth", "Shadow of Lersatio", "Shadow of Marziel", "Shadowpelt", "Shadowstalker", "Shard of Corruption", "Shardhead", "Sharpclaw", "Sharptooth", "Shlorg", "Shulgrax", "Sir Valorcrest", "Skyrr", "Smuggler Baron Silvertoe", "Snake God Essence", "Snake Thing", "Solid Frozen Horror", "Soul of Dragonking Zyrtarch", "Spite of the Emperor", "Splasher", "Stonecracker", "Sulphur Scuttler", "Supercharged Mazzinor", "Tanjis", "Tarbaz", "Tazhadur", "Teleskor", "Teneshpar", "Terofar", "The Abomination", "The Armored Voidborn", "The Astral Source", "The Baron from Below", "The Big Bad One", "The Blazing Rose", "The Blazing Time Guardian", "The Blightfather", "The Bloodtusk", "The Bloodweb", "The Book of Death", "The Collector", "The Corruptor of Souls", "The Count", "The Count of the Core", "The Destruction", "The Devourer of Secrets", "The Diamond Blossom", "The Distorted Astral Source", "The Duke of the Depths", "The Enraged Thorn Knight", "The Evil Eye", "The False God", "The Fettered Shatterer", "The Fire Empowered Duke", "The First Dragon", "The Flaming Orchid", "The Freezing Time Guardian", "The Frog Prince", "The Handmaiden", "The Horned Fox", "The Hunger", "The Hungry Baron from Below", "The Imperor", "The Keeper", "The Last Lore Keeper", "The Lily of Night", "The Manhunter", "The Many", "The Mean Masher", "The Nightmare Beast", "The Noxious Spawn", "The Old Whopper", "The Old Widow", "The Pale Count", "The Plasmother", "The Rage", "The Ravager", "The Remorseless Corruptor", "The Sandking", "The Scion of Havoc", "The Scourge of Oblivion", "The Shatterer", "The Shielded Thorn Knight", "The Sinister Hermit", "The Snapper", "The Souldespoiler", "The Source of Corruption", "The Spellstealer", "The Time Guardian", "The Unarmored Voidborn", "The Voice of Ruin", "The Weakened Count", "The Welter", "Tiquandas Revenge", "Tjured", "Tormentor", "Tromphonyte", "Tyrn", "Tzumrah the Dazzler", "Ungreez", "Ushuriel", "Verminor", "Versperoth", "Vulnerable Cocoon", "Warlord Ruzad", "Weakened Shlorg", "White Pale", "Willi Wasp", "World Devourer", "Wrath of the Emperor", "Xenia", "Yaga the Crone", "Yakchal", "Zamulosh", "Zanakeph", "Zarabustor", "Zarcorix of Yalahar", "Zavarash", "Zevelon Duskbringer", "Zomba", "Zoralurk", "Zorvorax", "Zugurosh", "Zulazza the Corruptor", "Zushuka", "Achad", "Avalanche", "Axeitus Headbanger", "Baron Brute", "Bloodpaw", "Bovinus", "Coldheart", "Colerian the Barbarian", "Cursed Gladiator", "Darakan the Executioner", "Deathbringer", "Doomhowl", "Drasilla", "Dreadwing", "Fallen Mooh'Tah Master Ghar", "Fatality", "Frostfur", "Gnorre Chyllson", "Grimgor Guteater", "Haunter", "Incineron", "Kreebosh the Exile", "Menace", "Norgle Glacierbeard", "Orcus the Cruel", "Rocko", "Rocky", "Slim", "Spirit of Earth", "Spirit of Fire", "Spirit of Water", "Svoren the Mad", "The Axeorcist", "The Dark Dancer", "The Dreadorian", "The Hag", "The Hairy One", "The Masked Marauder", "The Obliverator", "The Pit Lord", "Tirecz", "Tremorak", "Webster"
  ],
  //name of the page for creatures (when updating copy to MediaWiki:LootStatistics-Checker.js)
  lootparser_creature_special_names = {
    'Arkhothep': 'Arkhothep (Creature)',
    'Armenius': 'Armenius (Creature)',
    'Avalanche': 'Avalanche (Creature)',
    'Fish': 'Fish (Creature)',
    'Gamemaster': 'Gamemaster (Creature)',
    'Goshnar\'s Greed \\(Feeding\\)': 'Goshnar\'s Greed',
    'Goshnar\'s Greed \\(feeding\\)': 'Goshnar\'s Greed',
    'Hacker': 'Hacker (Creature)',
    'Lionet': 'Lionet (Creature)',
    'Mirade': 'Mirade (Creature)',
    'Mooh\'tah Warrior': 'Mooh\'Tah Warrior',
    'Nomad': 'Nomad (Basic)',
    'Northern Pike': 'Northern Pike (Creature)',
    'Owin': 'Owin (Creature)',
    'Pythius the Rotten': 'Pythius the Rotten (Creature)',
    'Sabretooth': 'Sabretooth (Creature)',
    'Thief': 'Thief (Creature)',
    'The Sinister Hermit': 'The Sinister Hermit (Blue)',
    'Yalahari': 'Yalahari (Creature)'
  },
  //exceptions for items that are dropped by specific creatures (when updating copy to MediaWiki:LootStatistics-Checker.js)
  creature_items_name_change = {
    'Acolyte of the Cult': {'Book': 'Book (Orange)', 'Music Sheet': 'Music Sheet (Second Verse)'},
    'Adept of the Cult': {'Book': 'Book (Orange)', 'Music Sheet': 'Music Sheet (Third Verse)'},
    'Ahau': {'Amber': 'Amber (Item)', 'Ritual Teeth': 'Ritual Tooth'},
    'Barbarian Brutetamer': {'Book': 'Book (Grey)'},
    'Blemished Spawn': {'Giant Shimmering Pearl': 'Giant Shimmering Pearl (Green)'},
    'Blightwalker': {'Giant Shimmering Pearl': 'Giant Shimmering Pearl (Green)'},
    'Blue Djinn': {'Book': 'Book (Blue)'},
    'Boar Man': {'Boar Men Hoof': 'Boar Man Hoof'},
    'Bony Sea Devil': {'Giant Shimmering Pearl': 'Giant Shimmering Pearl (Green)', 'Rod': 'Rod (Creature Product)'},
    'Brachiodemon': {'Head': 'Head (Brachiodemon)'},
    'Bragrumol': {'Giant Shimmering Pearl': 'Giant Shimmering Pearl (Green)'},
    'Brain Squid': {'Inkwell': 'Inkwell (Black)'},
    'Brain Head': {'Amber': 'Amber (Item)','Enchanted Ring of Souls':'Ring of Souls'},
    'Cave Chimera': {'Giant Shimmering Pearl': 'Giant Shimmering Pearl (Green)'},
    'Chopper': {'Dung Ball': 'Dung Ball (Quest)'},
    'Cloak of Terror': {'Crown': 'Crown (Plant)'},
    'Cobra Vizier': {'Giant Shimmering Pearl': 'Giant Shimmering Pearl (Brown)'},
    'Control Tower': {'Crystal Pedestal': 'Crystal Pedestal (Red)'},
    'Converter': {'Darklight Core': 'Darklight Core (Object)', 'Darklight Matter': 'Darklight Matter (Object)'},
    'Crape Man': {'Giant Shimmering Pearl': 'Giant Shimmering Pearl (Green)'},
    'Crazed Winter Rearguard': {'Ice Flower': 'Ice Flower (Item)'},
    'Crazed Winter Vanguard': {'Ice Flower': 'Ice Flower (Item)'},
    'Creepy Crawler': {'Amber': 'Amber (Item)'},
    'Crusader': {'Cookbook': 'Cookbook (Creature Product)'},
    'Crypt Construct': {'Amber': 'Amber (Item)'},
    'Crypt Crawler': {'Amber': 'Amber (Item)'},
    'Crypt Fiend': {'Amber': 'Amber (Item)'},
    'Darklight Construct': {'Darklight Core': 'Darklight Core (Object)'},
    'Darklight Emitter': {'Darklight Core': 'Darklight Core (Object)'},
    'Darklight Matter': {'Darklight Core': 'Darklight Core (Object)', 'Darklight Matter': 'Darklight Matter (Object)'},
    'Darklight Striker': {'Darklight Core': 'Darklight Core (Object)'},
    'Darklight Source': {'Darklight Core': 'Darklight Core (Object)'},
    'Deepworm': {'Giant Shimmering Pearl': 'Giant Shimmering Pearl (Brown)'},
    'Demodras': {'Book': 'Book (Gemmed)'},
    'Dharalion': {'Parchment': 'Parchment (Rewritable)'},
    'Diamond Servant': {'Crystal Pedestal': 'Crystal Pedestal (Cyan)'},
    'Diamond Servant Replica': {'Crystal Pedestal': 'Crystal Pedestal (Cyan)'},
    'Diremaw': {'Giant Shimmering Pearl': 'Giant Shimmering Pearl (Green)'},
    'Dragon Lord': {'Book': 'Book (Gemmed)'},
    'Emerald Tortoise': {'Giant Shimmering Pearl': 'Giant Shimmering Pearl (Green)'},
    'Enlightened of the Cult': {'Book': 'Book (Orange)', 'Music Sheet': 'Music Sheet (Fourth Verse)'},
    'Falcon Knight': {'Giant Shimmering Pearl': 'Giant Shimmering Pearl (Green)'},
    'Falcon Paladin': {'Giant Shimmering Pearl': 'Giant Shimmering Pearl (Green)'},
    'Ferumbras Mortal Shell': {'Ferumbras\' Staff': 'Ferumbras\' Staff (Blunt)'},
    'Fleshslicer': {'Dung Ball': 'Dung Ball (Quest)'},
    'Flimsy Lost Soul': {'Lost Soul': 'Lost Soul (Item)'},
    'Foam Stalker': {'Giant Shimmering Pearl': 'Giant Shimmering Pearl (Green)'},
    'Freakish Lost Soul': {'Lost Soul': 'Lost Soul (Item)'},
    'Frost Dragon': {'Book': 'Book (Gemmed)'},
    'Fury': {'Jalapeño Pepper': 'Jalapeno Pepper', 'Jalapeńo Pepper': 'Jalapeno Pepper', 'Jalape\uFFFDo Pepper': 'Jalapeno Pepper'},
    'Furyosa': {'Jalapeño Pepper': 'Jalapeno Pepper', 'Jalapeńo Pepper': 'Jalapeno Pepper', 'Jalape\uFFFDo Pepper': 'Jalapeno Pepper'},
    'Ghost': {'Book': 'Book (Orange)'},
    'Glooth Battery': {'Crystal Pedestal': 'Crystal Pedestal (Red)'},
    'Glooth Brigand': {'Giant Shimmering Pearl': 'Giant Shimmering Pearl (Green)'},
    'Gore Horn': {'Gore Horn': 'Gore Horn (Item)'},
    'Green Djinn': {'Book': 'Book (Green)'},
    'Grynch Clan Goblin': {'Picture': 'Picture (Landscape)'},
    'Hand of Cursed Fate': {'Book': 'Book (Orange)'},
    'Headwalker': {'Book with An Hourglass': 'Book with an Hourglass'},
    'Hellflayer': {'Giant Shimmering Pearl': 'Giant Shimmering Pearl (Green)'},
    'Hive Overseer': {'Giant Shimmering Pearl': 'Giant Shimmering Pearl (Brown)'},
    'Iks Ahpututu': {'Giant Shimmering Pearl': 'Giant Shimmering Pearl (Green)'},
    'Iks Pututu': {'Giant Shimmering Pearl': 'Giant Shimmering Pearl (Green)'},
    'Ink Blob': {'Inkwell': 'Inkwell (Black)', 'Giant Shimmering Pearl': 'Giant Shimmering Pearl (Brown)'},
    'Juggernaut': {'Giant Shimmering Pearl': 'Giant Shimmering Pearl (Green)'},
    'Killer Caiman': {'Giant Shimmering Pearl': 'Giant Shimmering Pearl (Green)'},
    'Kollos': {'Giant Shimmering Pearl': 'Giant Shimmering Pearl (Brown)'},
    'Last Lore Keeper': {'Key To Knowledge': 'Key to Knowledge'},
    'Lady Tenebris': {'Part of a Rune': 'Part of a Rune (Four)'},
    'Lloyd': {'Part of a Rune': 'Part of a Rune (Six)'},
    'Lumbering Carnivor': {'Giant Shimmering Pearl': 'Giant Shimmering Pearl (Brown)'},
    'Many Faces': {'Head': 'Head (Many Faces)'},
    'Maw': {'Dung Ball': 'Dung Ball (Quest)'},
    'Mean Lost Soul': {'Lost Soul': 'Lost Soul (Item)'},
    'Melting Frozen Horror': {'Part of a Rune': 'Part of a Rune (Five)'},
    'Memory of a Banshee': {'Candy Floss': 'Candy Floss (Large)'},
    'Memory of a Book': {'Candy Floss': 'Candy Floss (Large)'},
    'Memory of a Carnisylvan': {'Candy Floss': 'Candy Floss (Large)'},
    'Memory of a Dwarf': {'Candy Floss': 'Candy Floss (Large)'},
    'Memory of a Faun': {'Candy Floss': 'Candy Floss (Large)'},
    'Memory of a Frazzlemaw': {'Candy Floss': 'Candy Floss (Large)'},
    'Memory of a Fungus': {'Candy Floss': 'Candy Floss (Large)'},
    'Memory of a Golem': {'Candy Floss': 'Candy Floss (Large)'},
    'Memory of a Hero': {'Candy Floss': 'Candy Floss (Large)'},
    'Memory of a Hydra': {'Candy Floss': 'Candy Floss (Large)'},
    'Memory of a Lizard': {'Candy Floss': 'Candy Floss (Large)'},
    'Memory of a Mammoth': {'Candy Floss': 'Candy Floss (Large)'},
    'Memory of a Manticore': {'Candy Floss': 'Candy Floss (Large)'},
    'Memory of a Pirate': {'Candy Floss': 'Candy Floss (Large)'},
    'Memory of a Scarab': {'Candy Floss': 'Candy Floss (Large)'},
    'Memory of a Shaper': {'Candy Floss': 'Candy Floss (Large)'},
    'Memory of a Vampire': {'Candy Floss': 'Candy Floss (Large)'},
    'Memory of a Werelion': {'Candy Floss': 'Candy Floss (Large)'},
    'Memory of a Wolf': {'Candy Floss': 'Candy Floss (Large)'},
    'Memory of a Yalahari': {'Candy Floss': 'Candy Floss (Large)'},
    'Memory of an Amazon': {'Candy Floss': 'Candy Floss (Large)'},
    'Memory of an Elf': {'Candy Floss': 'Candy Floss (Large)'},
    'Memory of an Insectoid': {'Candy Floss': 'Candy Floss (Large)'},
    'Memory of an Ogre': {'Candy Floss': 'Candy Floss (Large)'},
    'Michael the Stalwart': {'Personal Letter of Michael The Stalwart I': 'Personal Letter of Michael the Stalwart I', 'Personal Letter of Michael The Stalwart II': 'Personal Letter of Michael the Stalwart II', 'Personal Letter of Michael The Stalwart III': 'Personal Letter of Michael the Stalwart III'},
    'Mindmasher': {'Dung Ball': 'Dung Ball (Quest)'},
    'Night Harpy': {'Night Harpy Featherse': 'Night Harpy Feathers'},
    'Novice of the Cult': {'Book': 'Book (Orange)', 'Music Sheet': 'Music Sheet (First Verse)'},
    'Ogre Rowdy': {'Giant Shimmering Pearl': 'Giant Shimmering Pearl (Brown)'},
    'Ogre Savage': {'Jalapeño Pepper': 'Jalapeno Pepper', 'Jalapeńo Pepper': 'Jalapeno Pepper', 'Jalape\uFFFDo Pepper': 'Jalapeno Pepper'},
    'Orc Shaman': {'Book': 'Book (Grey)'},
    'Parder': {'Parder Teeth': 'Parder Tooth'},
    'Piñata Dragon': {'Costume Bag': 'Costume Bag (Retro)'},
    'Pirate Buccaneer': {'Treasure Map': 'Treasure Map (Pirate)'},
    'Pirate Cutthroat': {'Treasure Map': 'Treasure Map (Pirate)'},
    'Pirate Ghost': {'Parchment': 'Parchment (Rewritable)'},
    'Pirate Marauder': {'Treasure Map': 'Treasure Map (Pirate)'},
    'Poisonous Carnisylvan': {'Giant Shimmering Pearl': 'Giant Shimmering Pearl (Green)'},
    'Priestess': {'Book': 'Book (Orange)'},
    'Prince Drazzak': {'Giant Shimmering Pearl': 'Giant Shimmering Pearl (Brown)'},
    'Rage Squid': {'Inkwell': 'Inkwell (Black)'},
    'Ratmiral Blackwhiskers': {'Amber': 'Amber (Item)'},
    'Ravenous Hunger': {'Blood of the Mountain': 'Blood of the Mountain (Item)'},
    'Renegade Quara Hydromancer': {'Giant Shimmering Pearl': 'Giant Shimmering Pearl (Green)'},
    'Renegade Quara Pincher': {'Giant Shimmering Pearl': 'Giant Shimmering Pearl (Brown)'},
    'Retros Treasure': {'Watermelon Tourmaline': 'Watermelon Tourmaline (Slice)'},
    'Rootthing Amber Shaper': {'Amber': 'Amber (Item)'},
    'Rotten Golem': {'Giant Shimmering Pearl': 'Giant Shimmering Pearl (Green)'},
    'Rotspit': {'Dung Ball': 'Dung Ball (Quest)'},
    'Seacrest Serpent': {'Giant Shimmering Pearl': 'Giant Shimmering Pearl (Green)'},
    'Shadowpelt': {'Giant Shimmering Pearl': 'Giant Shimmering Pearl (Brown)'},
    'Shadowstalker': {'Dung Ball': 'Dung Ball (Quest)'},
    'Shark': {'Giant Shimmering Pearl': 'Giant Shimmering Pearl (Brown)'},
    'Soul of Dragonking Zyrtarch': {'Part of a Rune': 'Part of a Rune (Two)'},
    'Soul-Broken Harbinger': {'Ice Flower': 'Ice Flower (Item)'},
    'Sorcerer\'s Apparition': {'Giant Shimmering Pearl': 'Giant Shimmering Pearl (Brown)'},
    'Spidris': {'Giant Shimmering Pearl': 'Giant Shimmering Pearl (Green)'},
    'Spidris Elite': {'Giant Shimmering Pearl': 'Giant Shimmering Pearl (Green)'},
    'Srezz Yellow Eyes': {'Giant Shimmering Pearl': 'Giant Shimmering Pearl (Brown)'},
    'Sulphur Spouter': {'Giant Shimmering Pearl': 'Giant Shimmering Pearl (Green)'},
    'Squid Warden': {'Inkwell': 'Inkwell (Black)'},
    'Tarnished Spirit': {'Book': 'Book (Orange)'},
    'Thaian': {'Amber': 'Amber (Item)'},
    'Thawing Dragon Lord': {'Ice Cream Cone': 'Ice Cream Cone (Blue-Barian)'},
    'The Baron from Below': {'Chitinous Mouth': 'Chitinous Mouth (Baron from Below)'},
    'The Blazing Time Guardian': {'Part of a Rune': 'Part of a Rune (Three)'},
    'The Dread Maiden': {'Amber': 'Amber (Item)', 'Dark Bell': 'Dark Bell (Silver)'},
    'The Count of the Core': {'Chitinous Mouth': 'Chitinous Mouth (Count of the Core)'},
    'The Enraged Thorn Knight': {'Part of a Rune': 'Part of a Rune (One)'},
    'The False God': {'Blood of the Mountain': 'Blood of the Mountain (Item)'},
    'The Fear Feaster': {'Amber': 'Amber (Item)'},
    'The Freezing Time Guardian': {'Part of a Rune': 'Part of a Rune (Three)'},
    'The Many': {'Egg of the Many': 'Egg of The Many'},
    'The Pale Worm': {'Amber': 'Amber (Item)','Enchanted Ring of Souls':'Ring of Souls'},
    'The Percht Queen': {'Icicle': 'Icicle (Percht)', 'Fly Agaric': 'Fly Agaric (Item)'},
    'The Rootkraken': {'Amber': 'Amber (Item)'},
    'The Sandking': {'Heart of the Mountain': 'Heart of the Mountain (Item)'},
    'The Scourge of Oblivion': {'Giant Shimmering Pearl': 'Giant Shimmering Pearl (Brown)'},
    'The Time Guardian': {'Part of a Rune': 'Part of a Rune (Three)'},
    'The Unarmored Voidborn': {'Heart of the Mountain': 'Heart of the Mountain (Item)'},
    'The Unwelcome': {'Amber': 'Amber (Item)', 'Amber With A Bug': 'Amber With a Bug'},
    'Two-Headed Turtle': {'Giant Shimmering Pearl': 'Giant Shimmering Pearl (Green)'},
    'Unexpected': {'Candy Floss': 'Candy Floss (Large)', 'Ice Cream Cone': 'Ice Cream Cone (Sprinkles)'},
    'Uninvited': {'Candy Floss': 'Candy Floss (Large)', 'Ice Cream Cone': 'Ice Cream Cone (Sprinkles)'},
    'Unsolicited': {'Candy Floss': 'Candy Floss (Large)', 'Ice Cream Cone': 'Ice Cream Cone (Sprinkles)'},
    'Usurper Archer': {'Giant Shimmering Pearl': 'Giant Shimmering Pearl (Green)'},
    'Usurper Commander': {'Giant Shimmering Pearl': 'Giant Shimmering Pearl (Brown)'},
    'Usurper Warlock': {'Giant Shimmering Pearl': 'Giant Shimmering Pearl (Green)'},
    'Unwanted': {'Candy Floss': 'Candy Floss (Large)', 'Ice Cream Cone': 'Ice Cream Cone (Sprinkles)'},
    'Vibrant Phantom': {'Giant Shimmering Pearl': 'Giant Shimmering Pearl (Brown)'},
    'Walking Pillar': {'Darklight Core': 'Darklight Core (Object)'},
    'Wandering Pillar': {'Darklight Core': 'Darklight Core (Object)'},
    'War Golem': {'Crystal Pedestal': 'Crystal Pedestal (Red)'},
    'Worker Golem': {'Crystal Pedestal': 'Crystal Pedestal (Cyan)'},
    'White Pale': {'Horn': 'Horn (Ring)'}
  },

  //singular exceptions
  lootparser_s_words = {
    '*Knife': 'Knives',
    '*Piece of *': 'Pieces of ',
    '*Sandwich': 'Sandwiches',
    'Bunch of *': 'Bunches of ',
    'Haunch of *': 'Haunches of ',
    'Flask of *': 'Flasks of ',
    'Vein of *': 'Veins of ',
    'Bowl of *': 'Bowls of ',
    '*Hoof' : 'Hooves'
  },
  
  //plural exceptions
  lootparser_p_words = {
    '*Pieces of *': 'Piece of ',
    'Bowls of *': 'Bowl of ',
    'Bunches of *': 'Bunch of ',
    'Cookies': 'Cookie',
    'Flasks of *': 'Flask of ',
    'Clusters of *': 'Cluster of ',
    'Gooey Masses' : 'Gooey Mass',
    'Haunches of *': 'Haunch of ',
    'Huge Chunks *': 'Huge Chunk ',
    'Mushroom Pies' : 'Mushroom Pie',
    'Essences of *': 'Essence of ',
    'Veins of *': 'Vein of ',
    'Bars of *': 'Bar of '
  },

  //exceptions for plural endings (after removing the last 's')
  lootparser_p_ends = {
    'che': 'ch', 'she': 'sh', 'ie': 'y', 've': 'fe', 'oe': 'o', 'ze': 'z'
  },
  
  //exceptions for items that should not be changed to singular
  lootparser_p_items = [
  	'Corrupt Naga Scales', 'Rogue Naga Scales', 'Naga Archer Scales', 'Naga Warrior Scales',
  	'Ripptor Scales', 'Stalking Seeds', 'Fairy Wings', 'Prehemoth Horns', 'Moonlight Crystals',
  	'Grapes', 'Stampor Talons', 'Deepling Warts', 'Deepworm Spike Roots', 'Diremaw Legs',
  	'Half-Digested Stones', 'Terramite Eggs', 'Crab Man Claws', 'Seeds'
  ],
  
  //exceptions for items that don't match the auto to_singular rules
  lootparser_s_items = {
  	'Boar Man Hooves': 'Boar Man Hoof' //doesn't match the ve / fe ending
  },

  //skip/rename creatures if they drop any of the loot in the list
  lootparser_creature_by_loot = {
    'a demon': [
      {
        loot_match: ['Nothing', 'Bone', 'Leather Armor', 'Mouldy Cheese', 'Small Stone'],
        new_name: 'a demon (goblin)',
        rename: true
      }
    ]
  },

  //exceptions for template names
  lootparser_t_creature_special_names = {
    //'Demon (Goblin)': 'Demon (Goblin)'
  },
 //list of all archfoe bosses to be updated so they can show gems in their statistics
 archfoe_bosses = {
	'the winter bloom': '',
	'utua stone sting': '',
	'yirkas blue scales': '',
	'ancient spawn of morgathla': '',
	'anomaly': '',
	'bibby bloodbath': '',
	'essence of malice': '',
	'faceless bane': '',
	'amenef the burning': '',
	'timira the many-headed': '',
	'gelidrazah the frozen': '',
	'ghulosh': '',
	'gorzindel': '',
	'goshnar\'s cruelty': '',
	'goshnar\'s greed': '',
	'goshnar\'s hatred': '',
	'goshnar\'s malice': '',
	'goshnar\'s spite': '',
	'grand master oberon': '',
	'irgix the flimsy': '',
	'kalyassa': '',
	'king zelos': '',
	'lady tenebris': '',
	'lloyd': '',
	'lokathmor': '',
	'lord azaram': '',
	'lord of the elements': '',
	'lord retro': '',
	'mazoran': '',
	'mazzinor': '',
	'neferi the spy': '',
	'outburst': '',
	'plagirath': '',
	'ragiaz': '',
	'ratmiral blackwhiskers': '',
	'ravenous hunger': '',
	'razzagorn': '',
	'realityquake': '',
	'rupture': '',
	'shulgrax': '',
	'sir baeloc': '',
	'sir nictros': '',
	'sister hetai': '',
	'soul of dragonking zyrtarch': '',
	'tarbaz': '',
	'tazhadur': '',
	'tentugly\'s head': '',
	'thaian': '',
	'the blazing rose': '',
	'the brainstealer': '',
	'the dread maiden': '',
	'the enraged thorn knight': '',
	'the false god': '',
	'the fear feaster': '',
	'the lily of night': '',
	'the mega magmaoid': '',
	'the nightmare beast': '',
	'the pale worm': '',
	'the sandking': '',
	'the scourge of oblivion': '',
	'the souldespoiler': '',
	'the source of corruption': '',
	'the time guardian': '',
	'the unarmored voidborn': '',
	'the unwelcome': '',
	'unaz the mean': '',
	'vok the freakish': '',
	'zamulosh': '',
	'zorvorax': '',
	'owin (creature)': '',
	'raging mage': '',
	'melting frozen horror': '',
	'the diamond blossom': '',
	'ahau': '',
	'the monster': '',
	'ayana the crimson curse': '',
	'murcion': '',
	'chagorz': '',
	'vemiath': '',
	'ichgahal': '',
	'urmahlullu the weakened': '',
	'tamru the black': '',
	'brokul': '',
	'despor': '',
	'dragon hoard': '',	
	'mitmah vanguard': ''
	},
  //item: {creatures that drop them normally as keys}
  //all here needs to be lower case
  event_items = {
    '...': {}, //this is not event item and should not have any creature added to it
    'bunch of winterberries': {},
    'coloured egg': {},
    'envelope from the wizards': {},
    'fireworks rocket': {},
    'party hat': {},
    'party trumpet': {},
    'party lampions': {},
    'party wall tinsel': {},
    'party wall snake': {},
    'very old piece of paper': {},
    'snowball': {'yeti': '', 'grynch clan goblin': '', 'animated snowman': ''},
    'silver raid token': {},
    'sliver': {},
    'old rag': {},
    'orc tusk': {},
    'soul prism': {},
	'greater gem' : archfoe_bosses,
	'greater guardian gem' : archfoe_bosses,
	'greater marksman gem' : archfoe_bosses,
	'greater mystic gem' : archfoe_bosses,
	'greater sage gem' : archfoe_bosses,
	'greater spiritualist gem' : archfoe_bosses,
	'regular gem' : archfoe_bosses,
	'mystic gem' : archfoe_bosses,
	'sage gem' : archfoe_bosses,
	'marksman gem' : archfoe_bosses,
	'guardian gem' : archfoe_bosses,
	'spiritualist gem' : archfoe_bosses,
	'lesser gem' : archfoe_bosses,
	'lesser mystic gem' : archfoe_bosses,
	'lesser sage gem' : archfoe_bosses,
	'lesser marksman gem' : archfoe_bosses,
	'lesser guardian gem' : archfoe_bosses,
	'lesser spiritualist gem' : archfoe_bosses
  },

  //loot contents rows
  loot_contents_rows = 10,

  not_player_nameso = {},

  //code used for Loot_Statistics
  lootparser_use_version,
  lootparser_use_loot2,

  //shown on the page, so it is easy to see which version of this script the browser is running
  lootparser_script_version = '2026-12-11',

  //Upload pacing and retry settings (all times are in milliseconds). Change these to tune the uploader.
  lootparser_upload_settings = {
    //"Upload All": pause after each statistics entry before the next one starts.
    //It is raised automatically when the account's edit rate limit (read from the wiki) needs a longer pause.
    batch_delay: 3000,
    //how many hits one edit counts against the wiki's edit rate limit. MediaWiki 1.43 counts an API edit twice
    //(permission check + save), so an account limited to 40 edits per minute can really save 20 per minute.
    rate_limit_hits_per_edit: 2,
    //safety margin added to the edit rate limit reported by the wiki (0.25 = pause 25% longer than the limit needs)
    rate_limit_margin: 0.25,
    //"Upload All": when the wiki reports throttling, the pause is doubled, up to this value
    batch_delay_max: 30000,
    //automatic retries per statistics entry for temporary problems (throttling, server busy, network errors)
    retry_max: 4,
    //wait before the first retry, doubled for every further retry (exponential backoff: 5, 10, 20, 40 seconds)
    retry_delay: 5000,
    //longest wait between two retries
    retry_delay_max: 60000,
    //longest "Retry-After" wait requested by the server that is honored automatically (longer: the entry fails)
    retry_after_max: 120000,
    //a request without an answer after this long is treated as failed
    request_timeout: 60000
  },

  uploading_all = 0, uploading_all_result = [], $uploading_all_to_do,
  uploading_all_current = '', //block id of the entry "Upload All" is waiting for ('' = none)
  uploading_all_timer = null, //pending pause between two entries of "Upload All"
  uploading_all_delay = 0, //pause between entries used by the running "Upload All"
  uploading_all_delay_base = 0, //normal pause of the running "Upload All" (batch_delay, or longer for the rate limit)
  uploading_all_delay_note = '', //why the pause is longer than batch_delay
  uploading_all_delay_base_note = '',
  uploading_all_slowed = false, //the current entry already made the pause longer
  uploading_all_run = 0, //number of the current "Upload All" run, callbacks of an aborted run are ignored
  uploading_all_started = 0, //time the running "Upload All" started
  lootparser_last_response = 0, //time the last answer from the wiki API arrived
  //end of a failure message when the edit may have been saved: such entries are not selected again automatically
  lootparser_unsure_text = 'Check the page history before uploading these statistics again, so they are not added twice.',
  //order of the creature entries: 'name' (as the parser lists them), 'kills_desc' or 'kills_asc'
  lootparser_sort_mode = 'name',
  ucwords = function (str) {
    /*jslint regexp: true */
    str = String(str).replace(/\((.)/g, function ($1) { return $1.toUpperCase(); }).replace(/^(.)|\s(.)|-(.)/g, function ($1) { return $1.toUpperCase(); });
    //str = String(str).replace(/\b(.)/g, function ($1) { return $1.toUpperCase(); });
    /*jslint regexp: false */
    return str.replace(/( To The | In The | In A | Of The | Of A | Of An | On A | Of | The | For A | From The | From | And | With A | With )/, function ($1) { return $1.toLowerCase(); });
  },
  lootparser_numcs = function (n) { n = String(n); while ((/\d{4}/).test(n)) { n = n.replace(/(\d{3},|\d{3}$)/, ',$1'); } return n; },
  stripslashes = function (str) {
    /*jslint regexp: true, unparam: true */
    var r = String(str).replace(/\\(.?)/g, function (s, n1) {
      switch (n1) {
        case '\\': return '\\';
        case '': return '';
        default: return n1;
      }
    });
    /*jslint regexp: false, unparam: false */
    return r;
  },
  html_e = function (t) {
    var cmap = {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;'};
    return String(t).replace(/[&<>"']/g, function (m) { return cmap[m]; });
  },
  crc32 = function (g) {
    /*jslint bitwise: true */
    var a, d = "00000000 77073096 EE0E612C 990951BA 076DC419 706AF48F E963A535 9E6495A3 0EDB8832 79DCB8A4 E0D5E91E 97D2D988 09B64C2B 7EB17CBD E7B82D07 90BF1D91 1DB71064 6AB020F2 F3B97148 84BE41DE 1ADAD47D 6DDDE4EB F4D4B551 83D385C7 136C9856 646BA8C0 FD62F97A 8A65C9EC 14015C4F 63066CD9 FA0F3D63 8D080DF5 3B6E20C8 4C69105E D56041E4 A2677172 3C03E4D1 4B04D447 D20D85FD A50AB56B 35B5A8FA 42B2986C DBBBC9D6 ACBCF940 32D86CE3 45DF5C75 DCD60DCF ABD13D59 26D930AC 51DE003A C8D75180 BFD06116 21B4F4B5 56B3C423 CFBA9599 B8BDA50F 2802B89E 5F058808 C60CD9B2 B10BE924 2F6F7C87 58684C11 C1611DAB B6662D3D 76DC4190 01DB7106 98D220BC EFD5102A 71B18589 06B6B51F 9FBFE4A5 E8B8D433 7807C9A2 0F00F934 9609A88E E10E9818 7F6A0DBB 086D3D2D 91646C97 E6635C01 6B6B51F4 1C6C6162 856530D8 F262004E 6C0695ED 1B01A57B 8208F4C1 F50FC457 65B0D9C6 12B7E950 8BBEB8EA FCB9887C 62DD1DDF 15DA2D49 8CD37CF3 FBD44C65 4DB26158 3AB551CE A3BC0074 D4BB30E2 4ADFA541 3DD895D7 A4D1C46D D3D6F4FB 4369E96A 346ED9FC AD678846 DA60B8D0 44042D73 33031DE5 AA0A4C5F DD0D7CC9 5005713C 270241AA BE0B1010 C90C2086 5768B525 206F85B3 B966D409 CE61E49F 5EDEF90E 29D9C998 B0D09822 C7D7A8B4 59B33D17 2EB40D81 B7BD5C3B C0BA6CAD EDB88320 9ABFB3B6 03B6E20C 74B1D29A EAD54739 9DD277AF 04DB2615 73DC1683 E3630B12 94643B84 0D6D6A3E 7A6A5AA8 E40ECF0B 9309FF9D 0A00AE27 7D079EB1 F00F9344 8708A3D2 1E01F268 6906C2FE F762575D 806567CB 196C3671 6E6B06E7 FED41B76 89D32BE0 10DA7A5A 67DD4ACC F9B9DF6F 8EBEEFF9 17B7BE43 60B08ED5 D6D6A3E8 A1D1937E 38D8C2C4 4FDFF252 D1BB67F1 A6BC5767 3FB506DD 48B2364B D80D2BDA AF0A1B4C 36034AF6 41047A60 DF60EFC3 A867DF55 316E8EEF 4669BE79 CB61B38C BC66831A 256FD2A0 5268E236 CC0C7795 BB0B4703 220216B9 5505262F C5BA3BBE B2BD0B28 2BB45A92 5CB36A04 C2D7FFA7 B5D0CF31 2CD99E8B 5BDEAE1D 9B64C2B0 EC63F226 756AA39C 026D930A 9C0906A9 EB0E363F 72076785 05005713 95BF4A82 E2B87A14 7BB12BAE 0CB61B38 92D28E9B E5D5BE0D 7CDCEFB7 0BDBDF21 86D3D2D4 F1D4E242 68DDB3F8 1FDA836E 81BE16CD F6B9265B 6FB077E1 18B74777 88085AE6 FF0F6A70 66063BCA 11010B5C 8F659EFF F862AE69 616BFFD3 166CCF45 A00AE278 D70DD2EE 4E048354 3903B3C2 A7672661 D06016F7 4969474D 3E6E77DB AED16A4A D9D65ADC 40DF0B66 37D83BF0 A9BCAE53 DEBB9EC5 47B2CF7F 30B5FFE9 BDBDF21C CABAC28A 53B39330 24B4A3A6 BAD03605 CDD70693 54DE5729 23D967BF B3667A2E C4614AB8 5D681B02 2A6F2B94 B40BBE37 C30C8EA1 5A05DF1B 2D02EF8D", c, e = 0, b = 0, h = 0; e = e ^ (-1); for (c = 0, a = g.length; c < a; c++) { h = (e ^ g[c]) & 255; b = "0x" + d.substr(h * 9, 8); e = (e >>> 8) ^ b; } e = e ^ (-1);
    /*jslint bitwise: false */
    return e < 0 ? 4294967296 + e : e;
  },
  sort_functions = {
    creature: function (a, b) {
      var ta, tb;
      if (a === b) { return 0; }
      //bosses last
      ta = /^a[n]? /.test(a); tb = /^a[n]? /.test(b);
      if (!ta || !tb) {
        if (ta || tb) {
          if (!ta) { return 1; }
          if (!tb) { return -1; }
        }
      }
      //text without article
      if (/^a[n]? /.test(a)) { a = a.substr(a.indexOf(' ') + 1); }
      if (/^a[n]? /.test(b)) { b = b.substr(b.indexOf(' ') + 1); }
      //compare
      if (a > b) { return 1; }
      return -1;
    },
    creature2: function (a, b) {
      var ta, tb;
      if (a === b) { return 0; }
      //bosses last
      ta = /^a[n]? /.test(a); tb = /^a[n]? /.test(b);
      if (!ta || !tb) {
        if (ta || tb) {
          if (!ta) { return -1; }
          if (!tb) { return 1; }
        }
      }
      //text without article
      if (/^a[n]? /.test(a)) { a = a.substr(a.indexOf(' ') + 1); }
      if (/^a[n]? /.test(b)) { b = b.substr(b.indexOf(' ') + 1); }
      //compare
      if (a > b) { return 1; }
      return -1;
    },
    numeric: function (a, b) {
      a = parseFloat(String(a).replace('|', '')) || 0;
      b = parseFloat(String(b).replace('|', '')) || 0;
      return (a - b);
    },
    item_w_article: function (a, b) {
      var na, nb;
      if (a === b) { return 0; }
      //nothing
      if (a === 'Nothing') { return -1; }
      if (b === 'Nothing') { return 1; }
      //numeric
      na = /^\d/.test(a); nb = /^\d/.test(b);
      if (na || nb) {
        if (na && nb) {
          na = parseFloat(a) || 0; nb = parseFloat(b) || 0;
          if (na !== nb) { return (a - b); }
        }
        else {
          if (na) { return 1; }
          if (nb) { return -1; }
        }
      }
      //text without article/number
      if (/^(a[n]?|\d+) /i.test(a)) { a = a.substr(a.indexOf(' ') + 1); }
      if (/^(a[n]?|\d+) /i.test(b)) { b = b.substr(b.indexOf(' ') + 1); }
      if (a > b) { return 1; }
      return -1;
    },
    text: function (a, b) {
      if (a === b) { return 0; }
      if (a > b) { return 1; }
      return -1;
    }
  },
  obj_list_sort = function (obj, sort, by_key, reverse, sub_key, wiki) {
    var k, list = [], sorter;
    if (sort === undefined) { sort = 'text'; }
    if (by_key === undefined) { by_key = false; }
    if (reverse === undefined) { reverse = false; }
    if (sub_key === undefined) { sub_key = ''; }
    if (wiki === undefined) { wiki = false; }
    sorter = sort_functions[sort] || sort_functions.text;
    //list of keys or values
    for (k in obj) { if (obj.hasOwnProperty(k)) { list.push(k); } }
    //sort
    list.sort(function (a, b) {
      var ca = a, cb = b;
      //Empty first for wiki
      if (wiki) {
        if (ca === 'Empty') { return 1; }
        if (cb === 'Empty') { return -1; }
      }
      //by value
      if (!by_key) { ca = obj[ca]; cb = obj[cb]; }
      //subkey value
      if (sub_key !== '') { ca = ca[sub_key]; cb = cb[sub_key]; }
      //sort same values by name
      if ((!by_key || sub_key !== '') && ca === cb) {
        return (sort_functions.text(a, b) * (reverse ? -1 : 1));
      }
      return sorter(ca, cb);
    });
    if (reverse) { list.reverse(); }
    return list;
  },
  lootparser_to_singular = function (t) {
  	if (lootparser_p_items.includes(t)) {
  		//Since SU 22 all items are appearing with amounts before their names
  		//Some of them have names in the plural even as single units and should not be changed to singular
  		return t;
  	} else if (lootparser_s_items.hasOwnProperty(t)) {
  		//to singular exceptions
  		return lootparser_s_items[t];
  	}
    var x, lastletter;
    for (x in lootparser_p_words) { if (lootparser_p_words.hasOwnProperty(x)) {
      if ((new RegExp('^' + x.replace(/\*/g, '.*?') + '$')).test(t)) { return t.replace(x.replace(/\*/g, ''), lootparser_p_words[x]); }
    } }
    lastletter = t.slice(t.length - 1);
    if (lastletter === 's') {
      t = t.slice(0, t.length - 1); //remove the s
      //check last 3 letters
      lastletter = t.slice(t.length - 3);
      if (lootparser_p_ends[lastletter] !== undefined) { t = t.slice(0, t.length - 3) + lootparser_p_ends[lastletter]; }
      //check last 2 letters
      lastletter = t.slice(t.length - 2);
      if (lootparser_p_ends[lastletter] !== undefined) { t = t.slice(0, t.length - 2) + lootparser_p_ends[lastletter]; }
    }
    return t;
  },
  lootparser_to_plural = function (t) {
    var x, lastletter;
    for (x in lootparser_s_words) { if (lootparser_s_words.hasOwnProperty(x)) {
      if ((new RegExp('^' + x.replace(/\*/g, '.*?') + '$')).test(t)) { return t.replace(x.replace(/\*/g, ''), lootparser_s_words[x]); }
    } }
    if (lootparser_s_words[t.substr(1 + t.lastIndexOf(' '))] !== undefined) { return t.substr(0, 1 + t.lastIndexOf(' ')) + lootparser_s_words[t.substr(1 + t.lastIndexOf(' '))]; }
    lastletter = t.substr(-1);
    /*jslint regexp: true */
    if (lastletter === 's' || lastletter === 'h' || (lastletter === 'o' && t.match(/.*[^aeiou]o$/i))) { t += 'es'; }
    else if (lastletter === 'y') { t = t.substr(0, t.length - 1) + 'ies'; }
    else { t += 's'; }
    /*jslint regexp: false */
    return t;
  },
  lootparser_pagename = function (t, us, encoded) {
    if (us === undefined) { us = false; }
    if (encoded === undefined) { encoded = true; }
    t = t.replace(/_/g, ' ');
    if (lootparser_creature_special_names[t] !== undefined) { t = lootparser_creature_special_names[t]; }
    if (us) { t = t.replace(/ /g, '_'); }
    if (encoded) { t = html_e(t); }
    return t;
  },
  //check last 2 lettersa is item name in singular, b is item max count
  lootparser_wiki_links = function (a, b) {
    a = stripslashes(a);
    if (a === 'Empty') { return 'Empty'; }
    if (b < 2) { return '[[' + a + ']]'; }
    var ap = lootparser_to_plural(a);
    if (ap.substr(0, a.length) === a) { return '[[' + a + ']]' + ap.substr(a.length); }
    return '[[' + a + '|' + ap + ']]';
  },
  lootparser_array_to_wiki2 = function (inp) {
    var r, i, x, name_to_use, inp_list;
    name_to_use = lootparser_t_creature_special_names.hasOwnProperty(inp.name) ? lootparser_t_creature_special_names[inp.name] : inp.name;
    inp_list = obj_list_sort(inp, 'numeric', false, true, 'times', true);

    r = '{' + '{Loot2' + (inp.suffix === '2_RC' ? '_RC' : '') + '\r\n|version=' + inp.version + '\r\n|kills=' + inp.kills + '\r\n|name=' + name_to_use + '\r\n';
    for (i = 0; i < inp_list.length; i++) {
      x = inp_list[i];
      //only process objects
      if (typeof inp[x] === 'object') {
        r += '|' + x + ', times:' + inp[x].times +
        (inp[x].min > 0 ? (', amount:' + (inp[x].min === inp[x].max ? inp[x].min : String(inp[x].min) + '-' + String(inp[x].max))) : '') +
        (inp[x].total > 0 ? ', total:' + inp[x].total : '') + '\r\n';
      }
    }
    r += '}' + '}\r\n';
    return r;
  },
  lootparser_array_to_wiki1 = function (inp) {
    var r, i, x, name_to_use, av_gold = 0, inp_list;
    name_to_use = lootparser_t_creature_special_names.hasOwnProperty(inp.name) ? lootparser_t_creature_special_names[inp.name] : inp.name;
    inp_list = obj_list_sort(inp, 'numeric', false, true, 'total', true);

    r = '{' + '{Loot\r\n|version=' + inp.version + '\r\n|kills=' + inp.kills + '\r\n|name=' + name_to_use + '\r\n';
    for (i = 0; i < inp_list.length; i++) {
      x = inp_list[i];
      //only process objects
      if (typeof inp[x] === 'object') {
        if (x.substr(0, 9) === 'Gold Coin') { av_gold = Math.round((inp[x].total / inp.kills) * 100) / 100; }
        r += '|' +
        lootparser_wiki_links(x, 1) +
        ', ' +
        inp[x].total +
        '\r\n';
      }
    }
    r += '}' + '}\r\n' +
    '<br />Average gold: ' + av_gold;
    return r;
  },

  lootparser_add_parse = function (t, isnew) {
    var
    ret = [],
    teo,
    tematch, tematch2, tematch3,
    teregexp, teregexp2, teregexp3, teregexp3_2,
    use_loot2, itemo;
    /*jslint regexp: true */
    teregexp = /\{\{(Loot2_RC|Loot2|Loot)[^\}]*\}\}(?:[\s\S]{0,20}Average \[{0,2}gold\]{0,2}:\s*[\d\.]*\s*)?/gi;
    teregexp2 = /(?:\s*\|\s*(?:(version|kills|name)\s*=\s*)?([^|}]+))/gi;
    teregexp3 = /(.*?),\s*(?:(\d*))?/;
    teregexp3_2 = /(.*?),\s*times:(\d*),?\s*(?:amount:(\d*)-?(\d*))?,?\s*(?:total:(\d*))?/;
    /*jslint regexp: false */
    //templates to objects
    /*jslint ass: true */
    while ((tematch = teregexp.exec(t)) !== null) {
      teo = {iserror: false, isnew: !!isnew, suffix: (tematch[1] || '').replace(/Loot/, '')};
      use_loot2 = teo.suffix.indexOf('2') === 0;
      //properties
      while ((tematch2 = teregexp2.exec(tematch[0])) !== null) {
        //version/kills/name
        if (tematch2[1]) {
          tematch2[2] = $.trim(tematch2[2]);
          teo[tematch2[1]] = tematch2[1] === 'kills' ? parseInt(tematch2[2], 10) : tematch2[2];
        }
        //loot
        else {
          tematch3 = tematch2[2].match(use_loot2 ? teregexp3_2 : teregexp3);
          if (!tematch3 || !tematch3[1] || !tematch3[2]) { teo.iserror = 'loot'; }
          else {
            tematch3[1] = tematch3[1].split('[').join('').split(']', 1).join('');
            tematch3[2] = parseInt(tematch3[2], 10);
            itemo = {};
            if (use_loot2) {
              tematch3[3] = parseInt(tematch3[3], 10) || 0;
              tematch3[4] = parseInt(tematch3[4], 10) || tematch3[3];
              tematch3[5] = parseInt(tematch3[5], 10) || 0;
              itemo.times = tematch3[2];
              itemo.min = tematch3[3];
              itemo.max = tematch3[4];
            }
            itemo.total = (use_loot2 ? tematch3[5] : tematch3[2]);
            teo[tematch3[1]] = itemo;
          }
        }
      }
      ret.push({t: tematch[0], o: teo});
    }
    /*jslint ass: false */
    return ret;
  },
  //returns [<markup>, <Kills added>, <version>]
  //textold can be an input from a wiki textarea
  //textnew should be generated by lootparser_loot_process()
  //gives alert and returns false on failure
  lootparser_add = function (textold, textnew, wysiwygtag) {
    var
    olda = lootparser_add_parse(textold),
    newa = lootparser_add_parse(textnew, true),
    use_loot2,
    x, oldi, newi, oldo, newo, newt, addedo,
    merge_new_to_old = [], merge_2_to_2rc = [],
    res,
    errors = {
      loot: 'loot error',
      name: 'Names of creatures doesn\'t match',
      parameter: 'names/kills/version is missing'
    },
    do_error = function (err) { alert(err); return false; };
    if (wysiwygtag === undefined) { wysiwygtag = true; }
    //chck if news match olds
    for (newi = 0; newi < newa.length; newi++) {
      newo = newa[newi].o;
      merge_new_to_old[newi] = -1;
      merge_2_to_2rc[newi] = 0;
      //parameters check
      if (!newo.kills || !newo.name || !newo.version) { newo.iserror = 'parameter'; }
      //error
      if (newo.iserror) { return do_error(errors[newo.iserror] + ' in New Statistics'); }
      for (oldi = 0; oldi < olda.length; oldi++) {
        oldo = olda[oldi].o;
        //parameters check
        //if (!oldo.kills || !oldo.name || !oldo.version) { oldo.iserror = 'parameter'; }
        //error
        if (oldo.iserror) { return do_error(errors[oldo.iserror] + ' in Old Statistics'); }
        //same version
        if (oldo.version === newo.version) {
          //same suffix
          if (oldo.suffix === newo.suffix) {
            //name error
            if (
              oldo.name !== newo.name &&
              lootparser_creature_special_names[oldo.name] !== newo.name &&
              oldo.name !== lootparser_creature_special_names[newo.name]
            ) { return do_error(errors.name); }
            //found & next newo
            merge_new_to_old[newi] = oldi;
            merge_2_to_2rc[newi] = 0;
            break;
          }
          //2/2_RC suffix
          if (oldo.suffix === '2_RC' && newo.suffix === '2') { merge_2_to_2rc[newi] = -(oldi + 1); }
          else if (oldo.suffix === '2' && newo.suffix === '2_RC') { merge_2_to_2rc[newi] = (oldi + 1); }
        }
      }
    }
    //merge/add news
    res = textold;
    for (newi = 0; newi < merge_new_to_old.length; newi++) {
      oldi = merge_new_to_old[newi];
      newo = newa[newi].o;
      if (!addedo) { addedo = newo; }
      //merge
      if (oldi > -1) {
        oldo = olda[oldi].o;
        use_loot2 = oldo.suffix.indexOf('2') === 0;
        //sum
        for (x in newo) { if (newo.hasOwnProperty(x)) {
          if (!oldo.hasOwnProperty(x)) { oldo[x] = newo[x]; }
          else if (x === 'kills') { oldo[x] += newo[x]; }
          else if (typeof newo[x] === 'object') {
            if (use_loot2) {
              oldo[x].min = Math.min(oldo[x].min, newo[x].min);
              oldo[x].max = Math.max(oldo[x].max, newo[x].max);
              oldo[x].times += newo[x].times;
            }
            oldo[x].total += newo[x].total;
          }
        } }
        newt = (use_loot2 ? lootparser_array_to_wiki2(oldo) : lootparser_array_to_wiki1(oldo)) + '\n\n\n';
        res = res.replace(olda[oldi].t, newt);
        olda[oldi].t = newt;
      }
      //add
      else {
        use_loot2 = newo.suffix.indexOf('2') === 0;
        newt = '\n\n\n' + (use_loot2 ? lootparser_array_to_wiki2(newo) : lootparser_array_to_wiki1(newo)) + '\n\n\n';
        //top
        if (merge_2_to_2rc[newi] === 0) { res = newt + res; }
        //before/after another
        else {
          oldi = Math.abs(merge_2_to_2rc[newi]) - 1;
          res = res.replace(
            olda[oldi].t,
            merge_2_to_2rc[newi] < 0 ? (newt + olda[oldi].t) : (olda[oldi].t + newt)
          );
        }
      }
    }
    //wiki markup
    res = $.trim(res);
    res = (wysiwygtag ? '__NOWYSIWYG__\n\n' : '') + res.replace(/__NOWYSIWYG__/g, '');
    while (res.search(/(?:\r\n|\r|\n){3,}/) !== -1) { res = res.replace(/(?:\r\n|\r|\n){3,}/g, '\n\n'); }
    while (res.search('&a' + 'mp;') !== -1) { res = res.replace('&a' + 'mp;', '&'); }
    while (res.search('&l' + 't;') !== -1) { res = res.replace('&l' + 't;', '<'); }
    while (res.search('&g' + 't;') !== -1) { res = res.replace('&g' + 't;', '>'); }
    while (res.search('<p />') !== -1) { res = res.replace('<p />', ''); }
    return [res, addedo && addedo.kills ? addedo.kills : 0, addedo && addedo.version ? addedo.version : ''];
  },
  lootparser_btns_cbs_enable = function () {
    $('input[id^="lootparser_loot_combined_b"], input[id^="lootparser_loot_combined_c"]')
    .add('#lootparser_stats_b, #lootparser_stats_c')
    .add('#lootparser_stats_rc_b, #lootparser_stats_rc_c')
    .add('#lootparser_upload_all, #lootparser_select_all, #lootparser_select_none')
    .prop({disabled: false});
    lootparser_selection_changed();
  },
  lootparser_btns_cbs_disable = function () {
    $('input[id^="lootparser_loot_combined_b"], input[id^="lootparser_loot_combined_c"]')
    .add('#lootparser_stats_b, #lootparser_stats_c')
    .add('#lootparser_stats_rc_b, #lootparser_stats_rc_c')
    .add('#lootparser_upload_all, #lootparser_select_all, #lootparser_select_none')
    .prop({disabled: true});
  },

  //---- upload helpers: requests, retries, pacing and progress messages ----
  lootparser_now = function () { return new Date().getTime(); },
  //"x seconds" text for the waits shown to the user
  lootparser_secs = function (ms) {
    var s = Math.max(1, Math.ceil(ms / 1000));
    return s + (s === 1 ? ' second' : ' seconds');
  },
  //calls done() after ms milliseconds and tick(ms_left) about once per second until then;
  //done() always runs asynchronously, the returned object can cancel the wait
  lootparser_wait = function (ms, tick, done) {
    var end = lootparser_now() + Math.max(0, ms), h = {t: null, i: null};
    h.cancel = function () { clearTimeout(h.t); clearInterval(h.i); h.t = null; h.i = null; };
    if (tick) {
      tick(Math.max(0, ms));
      h.i = setInterval(function () { tick(Math.max(0, end - lootparser_now())); }, 1000);
    }
    //a single timer (not a chain of timers) so background tabs do not stretch the wait much
    h.t = setTimeout(function () { clearInterval(h.i); h.t = null; h.i = null; done(); }, Math.max(0, ms));
    return h;
  },
  //Retry-After response header (seconds or HTTP date) in milliseconds, 0 when there is none
  lootparser_retry_after = function (xhr) {
    var h = null, d;
    try { h = xhr && xhr.getResponseHeader ? xhr.getResponseHeader('Retry-After') : null; } catch (ignore) { h = null; }
    h = String(h || '').trim();
    if (/^\d+$/.test(h)) { return parseInt(h, 10) * 1000; }
    d = h ? Date.parse(h) : NaN;
    return isNaN(d) ? 0 : Math.max(0, d - lootparser_now());
  },
  //describes a failed API request, returns null when obj is a usable API answer
  //  sure: the wiki answered and rejected the request (false: it may or may not have been carried out)
  //  transient: trying again later can work, throttled: the wiki asks to slow down, wait: Retry-After (ms)
  lootparser_api_problem = function (xhr, text_status, obj) {
    var st = (xhr && xhr.status) || 0, p, code;
    if (obj && typeof obj === 'object') {
      if (!obj.error) { return null; }
      code = String(obj.error.code || 'unknown');
      p = {code: code, info: String(obj.error.info || code), sure: true, transient: false, throttled: false, wait: lootparser_retry_after(xhr)};
      if (code === 'ratelimited' || code === 'maxlag') { p.transient = true; p.throttled = true; }
      else if (code === 'readonly') { p.transient = true; }
      else if (code.indexOf('internal_api_error_') === 0) { p.transient = true; p.sure = false; }
      return p;
    }
    //no usable answer (HTTP error, timeout, network error, HTML page instead of JSON)
    p = {code: 'http' + st, info: 'HTTP ' + st, sure: false, transient: true, throttled: false, wait: lootparser_retry_after(xhr)};
    if (text_status === 'timeout' || st === 408) { p.code = 'timeout'; p.info = 'no answer from the server in time'; }
    else if (st === 0) { p.code = 'network'; p.info = 'network error, no answer from the server'; }
    else if (st === 429) { p.info = 'HTTP 429 Too Many Requests'; p.throttled = true; }
    else if (st === 503) { p.info = 'HTTP 503 Service Unavailable'; p.throttled = true; }
    else if (st >= 500) { p.info = 'HTTP ' + st + ' server error'; }
    else if (st >= 200 && st < 300) { p.code = 'badresponse'; p.info = 'unexpected answer from the server'; }
    else { p.transient = false; }
    return p;
  },
  //short explanation of a problem, used in the progress and error messages
  lootparser_problem_text = function (p) {
    if (typeof p === 'string') { return p; }
    if (p.code === 'ratelimited') { return 'The wiki limits how many edits can be saved per minute, and that limit was reached.'; }
    if (p.code === 'maxlag') { return 'The wiki database is overloaded (' + p.info + ').'; }
    if (p.code === 'readonly') { return 'The wiki is temporarily read-only (' + p.info + ').'; }
    if (p.code === 'badtoken') { return 'The edit token is no longer valid.'; }
    if (p.code === 'editconflict') { return 'The page was changed at the same time (edit conflict).'; }
    if (p.code === 'articleexists') { return 'The page was created by someone else at the same time.'; }
    if (p.code === 'assertuserfailed' || p.code === 'assertnameduserfailed') { return 'You are no longer logged in. Log in again and reload this page.'; }
    if (p.code.indexOf('internal_api_error_') === 0) { return 'The wiki had an internal error (' + p.info + ').'; }
    if (p.sure) { return 'The wiki refused the request: ' + p.info + ' (' + p.code + ').'; }
    if (p.throttled) { return 'The wiki server is busy (' + p.info + ').'; }
    return 'Connection problem (' + p.info + ').';
  },
  //text appended to an error message
  lootparser_problem_reason = function (p) {
    p = p ? lootparser_problem_text(p) : '';
    return p ? '\n\nReason: ' + p : '';
  },
  //one request to the wiki API, callback(problem, obj) with problem === null on success
  lootparser_api_call = function (job, type, data, callback) {
    var finish = function (p, obj) {
      lootparser_last_response = lootparser_now();
      try { callback(p, obj); }
      catch (ex) {
        //never leave an entry (and "Upload All") stuck because of an unexpected error
        if (window.console && window.console.error) { window.console.error('LootStatistics upload:', ex); }
        if (job && job.crash) { job.crash('Unexpected error in the uploader (' + (ex && ex.message ? ex.message : ex) + ').'); }
      }
    };
    $.ajax({
      url: '/api.php', type: type, dataType: 'json', data: data,
      timeout: lootparser_upload_settings.request_timeout,
      error: function (xhr, text_status) { finish(lootparser_api_problem(xhr, text_status, null), null); },
      success: function (obj, text_status, xhr) {
        var p = lootparser_api_problem(xhr, text_status, obj);
        finish(p, p ? null : obj);
      }
    });
  },
  //waits (showing a countdown) and then calls retry(), if another attempt is allowed; returns false otherwise
  lootparser_job_backoff = function (job, p, retry) {
    var s = lootparser_upload_settings, wait, n;
    if (job.retries >= s.retry_max || p.wait > s.retry_after_max) { return false; }
    wait = Math.min(s.retry_delay_max, s.retry_delay * Math.pow(2, job.retries));
    if (p.wait > wait) { wait = p.wait; }
    job.retries++;
    n = job.retries;
    if (p.throttled) { lootparser_batch_slowdown(); }
    job.wait = lootparser_wait(wait, function (left) {
      job.status(lootparser_problem_text(p) + ' Trying again in ' + lootparser_secs(left) + ' (retry ' + n + ' of ' + s.retry_max + ')...', true);
    }, function () { job.wait = null; retry(); });
    return true;
  },
  //read request (safe to repeat): temporary problems are retried with increasing waits
  lootparser_api_get = function (job, data, ok, fail) {
    var go = function () {
      lootparser_api_call(job, 'GET', data, function (p, obj) {
        if (!p) { ok(obj); }
        else if (!(p.transient && lootparser_job_backoff(job, p, go))) { fail(p); }
      });
    };
    go();
  },
  //first page of a query answer, null when there is none
  lootparser_first_page = function (obj) {
    var x;
    if (obj && obj.query && obj.query.pages) {
      for (x in obj.query.pages) { if (obj.query.pages.hasOwnProperty(x)) { return obj.query.pages[x]; } }
    }
    return null;
  },
  //gets a new CSRF token after a "badtoken" answer
  lootparser_api_token = function (job, ok, fail) {
    job.status('The edit token is no longer valid, getting a new one...', true);
    lootparser_api_get(job, {action: 'query', meta: 'tokens', type: 'csrf', format: 'json'}, function (obj) {
      var t = obj && obj.query && obj.query.tokens ? obj.query.tokens.csrftoken : '';
      //"+\" is the token of logged out users: never save the statistics as an anonymous edit
      if (!t || t === '+\\') { fail('You are no longer logged in. Log in again and reload this page.'); return; }
      try { mw.user.tokens.set('csrfToken', t); } catch (ignore) {}
      ok(t);
    }, fail);
  },
  //shows the CAPTCHA next to the entry and asks for the answer: done(answer, or null when cancelled).
  //"Upload All" cannot move on meanwhile, it only starts the next entry after this one has finished.
  lootparser_captcha = function (job, $place, captcha, done) {
    var asked = false, last_scrolltop,
    question = captcha.question ? String(captcha.question).replace(/<[^>]*>/g, '') : '',
    ask = function () {
      var answer;
      if (asked) { return; }
      asked = true;
      answer = prompt('Solve the captcha shown in the page' + (question ? '\n\n' + question : ''));
      $('#lootparser_captcha_img').remove();
      if (uploading_all === 0) { $('html, body').scrollTop(last_scrolltop); }
      else { $('.lootparser_loot_up').first().click(); }
      done(answer !== null && answer !== '' ? answer : null);
    };
    job.status('Waiting for you to solve the CAPTCHA...', true);
    if (captcha.url) {
      //ask once the image is visible (the prompt blocks the page)
      $place.append(
        $('<img />', {alt: 'captcha', id: 'lootparser_captcha_img'}).css({border: '2px ridge black'})
        .on('load error', function () { setTimeout(ask, 100); })
        .attr('src', captcha.url)
      );
    }
    last_scrolltop = $('html, body').scrollTop();
    if ($place.length) { $('html, body').scrollTop(($place.offset().top + $place.outerHeight()) - 80); }
    setTimeout(ask, captcha.url ? 5000 : 100);
  },
  //Saves an edit. An edit is only sent again when the wiki clearly rejected the previous attempt, or when the
  //page history shows the previous attempt was not saved. It is then sent unchanged (same text and same base
  //revision), so even a late duplicate is a "no change" edit (or an edit conflict) and never adds the
  //statistics twice. After an unclear failure (timeout, network or server error) the page history is checked
  //before anything else is done.
  //e: {title, data: edit parameters, base: {exists, revid} of the page the text was based on,
  //    summary: edit summary that identifies the edit (null: any edit by the user counts),
  //    $captcha: where to show a CAPTCHA, restart: function reading the page again (null: none),
  //    ok(), fail(problem or message)}
  lootparser_api_edit = function (job, e) {
    var maybe_saved = false, me = mw.config.get('wgUserName'), send, check;
    send = function () {
      job.status(job.retries > 0 ? 'Saving the edit (retry ' + job.retries + ')...' : 'Saving the edit...');
      lootparser_api_call(job, 'POST', e.data, function (p, obj) {
        var res = !p && obj.edit ? obj.edit : null;
        if (res && res.result === 'Success') { e.ok(); return; }
        if (res && res.result === 'Failure' && res.captcha) {
          lootparser_captcha(job, e.$captcha, res.captcha, function (answer) {
            if (answer === null) { e.fail(''); return; }
            e.data.captchaword = answer;
            e.data.captchaid = res.captcha.id;
            send();
          });
          return;
        }
        if (!p) { e.fail('The wiki did not save the edit' + (res && (res.info || res.code) ? ': ' + (res.info || res.code) : '.')); return; }
        if (p.code === 'badtoken' && job.retries < lootparser_upload_settings.retry_max) {
          //rejected before saving: safe to send again with a new token
          job.retries++;
          lootparser_api_token(job, function (t) { e.data.token = t; send(); }, e.fail);
          return;
        }
        if (!p.sure) { maybe_saved = true; }
        if (!maybe_saved && e.restart && (p.code === 'editconflict' || p.code === 'articleexists')) {
          //nothing of ours was saved: read the page again and add the statistics to its new contents
          if (!lootparser_job_backoff(job, p, e.restart)) { e.fail(p); }
          return;
        }
        if (maybe_saved || p.code === 'editconflict' || p.code === 'articleexists') {
          //unknown whether an attempt was saved: wait, then check the page history before doing anything else
          if (!lootparser_job_backoff(job, p, function () { check(p, false); })) { check(p, true); }
          return;
        }
        //rejected before saving (throttling, read-only...): safe to send the same edit again later
        if (!(p.transient && lootparser_job_backoff(job, p, send))) { e.fail(p); }
      });
    };
    check = function (p, last) {
      job.status('Checking the page history to see whether the edit was saved...', true);
      lootparser_api_get(job, {action: 'query', prop: 'revisions', titles: e.title, rvprop: 'ids|user|comment', rvlimit: 10, format: 'json'}, function (obj) {
        var page = lootparser_first_page(obj), revs = (page && page.revisions) || [], i, mine = false, others = false;
        //newest first, stop at the revision the edit was based on
        for (i = 0; i < revs.length; i++) {
          if (e.base.exists && revs[i].revid <= e.base.revid) { break; }
          if (revs[i].user === me && (e.summary === null || String(revs[i].comment || '').trim() === String(e.summary).trim())) { mine = true; break; }
          others = true;
        }
        if (mine) { e.ok(); } //an earlier attempt was saved: do not send it again
        else if (page && !others && (e.base.exists ? (revs.length > 0 && revs[0].revid === e.base.revid) : page.missing !== undefined)) {
          //not saved and the page is unchanged: sending the same edit again is safe
          if (last) { e.fail(lootparser_problem_text(p) + ' The page history shows the edit was not saved, so it is safe to upload it again.'); }
          else { send(); }
        }
        else {
          e.fail('The upload could not be confirmed because the page was changed in the meantime. ' +
            lootparser_unsure_text);
        }
      }, function (p2) {
        e.fail('It could not be confirmed whether the edit was saved (' + lootparser_problem_text(p2) + '). ' +
          lootparser_unsure_text);
      });
    };
    send();
  },
  //state of one statistics entry upload: retries used, pending wait and progress messages
  lootparser_upload_job = function (block_id) {
    var job = {id: block_id, retries: 0, wait: null, crash: null};
    job.status = function (text, is_problem) {
      $('#' + block_id).find('.lootparser_upload_s').css('color', is_problem ? '#FFE38A' : 'white').text(text || '');
      if (uploading_all > 0 && uploading_all_current === block_id) { lootparser_batch_show(text, is_problem); }
    };
    return job;
  },
  //anchor name of a statistics block (used by the Contents links)
  lootparser_block_anchor = function (block_id) {
    var n = String(block_id).split('block'); //lootparser_stats_block/lootparser_loot_block1
    n = parseInt(n[n.length - 1], 10) || 0;
    if (n !== 0) { return 'lootparser_creature_' + n; }
    return block_id === 'lootparser_stats_rc_block' ? 'Reward_Container_Statistics' : 'Creature_Statistics';
  },
  //name of a statistics entry as shown in the Contents list
  lootparser_block_name = function (block_id) {
    return block_id ? $.trim($('#lootparser_loot_results0 a[href="#' + lootparser_block_anchor(block_id) + '"]').first().text()) : '';
  },
  //"Include in Upload All" checkbox of a statistics block
  lootparser_block_checkbox = function (block_id) {
    var n = String(block_id).match(/^lootparser_loot_block(\d+)$/);
    return $(n ? '#lootparser_loot_combined_c' + n[1] : '#' + String(block_id).replace(/_block$/, '_c'));
  },
  //upload state of an entry, shown by the colour of the entry and of its Contents line: '', 'busy', 'done' or 'failed'
  lootparser_mark = function (block_id, state) {
    var labels = {busy: 'Uploading...', done: 'Uploaded', failed: 'Not uploaded'},
    $entry = $('#' + String(block_id).replace(/_block$/, '_results').replace(/_block(\d+)$/, '_results$1')),
    $line = $('#lootparser_loot_results0 a[href="#' + lootparser_block_anchor(block_id) + '"]').closest('li');
    $entry.add($line).removeClass('lp-busy lp-done lp-failed');
    if (state) { $entry.add($line).addClass('lp-' + state); }
    $entry.find('.lp-state').first().text(labels[state] || '');
  },
  //the "Uploading" cover over the wiki markup of an entry (created the first time it is needed)
  lootparser_overlay = function (block_id) {
    var $o = $('#' + block_id);
    if ($o.length === 0) {
      $o = $('<div></div>', {id: block_id, 'class': 'lp-overlay'}).css({display: 'none', opacity: 0}).html(
        '<p>Uploading...</p><div class="lp-spinner"></div><div class="lootparser_upload_s"></div>'
      );
      $('#' + block_id.replace(/_block$/, '_results').replace(/_block(\d+)$/, '_results$1')).find('.lp-markup').first().append($o);
    }
    else { $o.removeClass('lp-ok').off('click').find('p').text('Uploading...'); }
    return $o;
  },
  //entries "Upload All" can upload, in page order, and the ones selected for it
  lootparser_selectable = function () {
    return $('#lootparser_stats_b:enabled, #lootparser_stats_rc_b:enabled, input[id^="lootparser_loot_combined_b"]:enabled');
  },
  lootparser_selected = function () {
    return lootparser_selectable().filter(function () { return $(this).parent().find('input:checkbox').is(':checked'); });
  },
  //checkboxes of the entries that are not uploaded yet
  lootparser_open_checkboxes = function () {
    return $('input[id^="lootparser_loot_combined_c"], #lootparser_stats_c, #lootparser_stats_rc_c').filter(function () {
      var c = $(this).closest('.lp-controls')[0];
      return !c || c.style.display !== 'none';
    });
  },
  lootparser_selection_changed = function () {
    var total = lootparser_open_checkboxes().length, n = total ? lootparser_selected().length : 0;
    if (uploading_all > 0) { return; }
    $('#lootparser_selected_n').text(total ? n + ' of ' + total + ' selected' : 'Nothing left to upload');
  },
  //select or unselect the entries currently shown (the creature filter hides the others)
  lootparser_select_shown = function (on) {
    lootparser_open_checkboxes().filter(function () { return $(this).closest('.lp-hidden').length === 0; }).prop({checked: !!on});
    lootparser_selection_changed();
  },
  //remembered choices (sort order), kept in the browser
  lootparser_pref = function (key, value) {
    try {
      if (value === undefined) { return window.localStorage.getItem('lootparser_' + key); }
      window.localStorage.setItem('lootparser_' + key, value);
    }
    catch (ignore) { }
    return null;
  },
  //order of the creature entries and of their Contents lines
  lootparser_sort_entries = function (mode) {
    var $box = $('#lootparser_loot_results'), $list = $('#lootparser_index_creatures'), list = [];
    lootparser_sort_mode = mode;
    $box.children('.lp-creature').each(function () { list.push(this); });
    list.sort(function (a, b) {
      var ka = parseInt(a.getAttribute('data-kills'), 10), kb = parseInt(b.getAttribute('data-kills'), 10),
      oa = parseInt(a.getAttribute('data-order'), 10), ob = parseInt(b.getAttribute('data-order'), 10);
      if (mode === 'kills_desc' && ka !== kb) { return kb - ka; }
      if (mode === 'kills_asc' && ka !== kb) { return ka - kb; }
      return oa - ob;
    });
    $.each(list, function (i, el) {
      $box.append(el);
      $list.append($('#lootparser_index_' + el.getAttribute('data-n')));
    });
  },
  //shows only the creatures whose name contains the text
  lootparser_filter_entries = function (text) {
    var t = $.trim(String(text || '')).toLowerCase(), shown = 0, total = 0;
    $('#lootparser_loot_results').children('.lp-creature').each(function () {
      var hit = t === '' || String(this.getAttribute('data-name')).toLowerCase().indexOf(t) !== -1;
      total++;
      if (hit) { shown++; }
      $(this).add('#lootparser_index_' + this.getAttribute('data-n')).toggleClass('lp-hidden', !hit);
    });
    //while searching, only matching creatures are shown (not the heal/damage and reward container statistics)
    $('#lootparser_loot_results').children('.lp-stats').add('#lootparser_loot_results0 .lp-index-fixed').toggleClass('lp-hidden', t !== '');
    $('#lootparser_shown_n').text(t === '' ? '' : (shown === 0 ? 'No creature matches "' + $.trim(text) + '"' : shown + ' of ' + total + ' creatures shown'));
    $('#lootparser_select_all').val(t === '' ? 'Select all' : 'Select shown');
    $('#lootparser_select_none').val(t === '' ? 'Select none' : 'Unselect shown');
  },
  lootparser_batch_ok = function () {
    var x, ok = 0;
    for (x = 0; x < uploading_all_result.length; x++) { if (uploading_all_result[x][0] === '') { ok++; } }
    return ok;
  },
  lootparser_batch_bar = function (done) {
    var pct = uploading_all > 0 ? Math.round(100 * done / uploading_all) : 100;
    $('#lootparser_upload_all_bar').show().children().first().css('width', pct + '%');
  },
  //estimated time "Upload All" still needs, from the average time per entry so far
  lootparser_batch_left = function () {
    var done = uploading_all_result.length, ms;
    if (done < 2 || uploading_all <= done) { return ''; }
    ms = (lootparser_now() - uploading_all_started) / done * (uploading_all - done);
    if (ms < 60000) { return ' Less than a minute left.'; }
    ms = Math.round(ms / 60000);
    return ' About ' + ms + ' minute' + (ms === 1 ? '' : 's') + ' left.';
  },
  //"Upload All" progress while an entry is being uploaded
  lootparser_batch_show = function (detail, is_problem) {
    var done = uploading_all_result.length, ok = lootparser_batch_ok(), name = lootparser_block_name(uploading_all_current);
    lootparser_batch_bar(done);
    $('#lootparser_upload_all_t').html(
      '<div class="lp-status-main">Uploading ' + Math.min(done + 1, uploading_all) + ' / ' + uploading_all + (name ? ': ' + html_e(name) : '') + '...</div>' +
      '<div class="lp-status-sub">' + ok + ' successful, ' + (done - ok) + ' failed so far.' + lootparser_batch_left() + '</div>' +
      (detail ? '<div class="lp-status-detail' + (is_problem ? ' lp-problem' : '') + '">' + html_e(detail) + '</div>' : '')
    );
  },
  //"Upload All" progress during the pause between two entries
  lootparser_batch_show_wait = function (left) {
    var done = uploading_all_result.length, ok = lootparser_batch_ok();
    lootparser_batch_bar(done);
    $('#lootparser_upload_all_t').html(
      '<div class="lp-status-main">' + done + ' / ' + uploading_all + ' done (' + ok + ' successful, ' + (done - ok) + ' failed). ' +
      'Waiting ' + lootparser_secs(left) + ' before the next upload...</div>' +
      '<div class="lp-status-sub">This pause is intentional: the wiki rejects edits that come too fast.' +
      (uploading_all_delay_note ? ' ' + html_e(uploading_all_delay_note) : '') + lootparser_batch_left() + '</div>'
    );
  },
  //shortest time between two edits allowed by the edit rate limits of the account (as MediaWiki applies them:
  //the most permissive of the user/group limits, or the "newbie" limit, plus the "ip" and "subnet" limits).
  //Each edit counts rate_limit_hits_per_edit hits.
  lootparser_rate_spacing = function (lim) {
    var cat, l, ms, user = -1, other = 0, per = Math.max(1, lootparser_upload_settings.rate_limit_hits_per_edit || 1);
    if (!lim || typeof lim !== 'object') { return 0; }
    for (cat in lim) { if (lim.hasOwnProperty(cat)) {
      l = lim[cat];
      if (l && l.hits > 0 && l.seconds > 0) {
        ms = l.seconds * 1000 * per / l.hits;
        if (cat === 'ip' || cat === 'subnet' || cat === 'anon') { other = Math.max(other, ms); }
        else if (cat !== 'newbie' && (user < 0 || ms < user)) { user = ms; }
      }
    } }
    if (lim.newbie && lim.newbie.hits > 0 && lim.newbie.seconds > 0) { user = lim.newbie.seconds * 1000 * per / lim.newbie.hits; }
    return Math.max(user, other, 0);
  },
  //before "Upload All" starts: reads the account's edit rate limit, so the pause between entries respects it
  lootparser_batch_prepare = function (then) {
    var s = lootparser_upload_settings;
    uploading_all_delay_base = s.batch_delay;
    uploading_all_delay_base_note = '';
    lootparser_api_call(null, 'GET', {action: 'query', meta: 'userinfo', uiprop: 'ratelimits', format: 'json'}, function (p, obj) {
      var lim = !p && obj.query && obj.query.userinfo && obj.query.userinfo.ratelimits ? obj.query.userinfo.ratelimits.edit : null,
      need = Math.ceil(lootparser_rate_spacing(lim) * (1 + s.rate_limit_margin));
      if (need > uploading_all_delay_base) {
        uploading_all_delay_base = need;
        uploading_all_delay_base_note = 'The pause is ' + lootparser_secs(need) + ' because of the edit rate limit of your account on this wiki.';
      }
      uploading_all_delay = uploading_all_delay_base;
      uploading_all_delay_note = uploading_all_delay_base_note;
      then();
    });
  },
  //throttling reported during "Upload All": make the pause between entries longer (doubled, once per entry)
  lootparser_batch_slowdown = function () {
    var cap, d;
    if (uploading_all > 0 && !uploading_all_slowed) {
      uploading_all_slowed = true;
      cap = Math.max(lootparser_upload_settings.batch_delay_max, uploading_all_delay_base);
      d = Math.min(cap, Math.max(1000, uploading_all_delay * 2));
      if (d > uploading_all_delay) {
        uploading_all_delay = d;
        uploading_all_delay_note = 'The wiki asked to slow down, so the pause was made longer.';
      }
    }
  },
  //after an entry has finished: pause, then start the next one. The pause is counted from the last answer of
  //the wiki, so an entry that failed without contacting the wiki does not add a second pause.
  lootparser_batch_pause = function () {
    var run = uploading_all_run, wait = uploading_all_delay - (lootparser_now() - lootparser_last_response),
    start = function () {
      uploading_all_timer = null;
      if (run === uploading_all_run && uploading_all > 0 && uploading_all_current === '') { multi_upload_click(); }
    };
    //an entry without throttling brings a longer pause gradually back to the normal one
    if (!uploading_all_slowed && uploading_all_delay > uploading_all_delay_base) {
      uploading_all_delay = Math.max(uploading_all_delay_base, Math.round(uploading_all_delay * 0.75));
      if (uploading_all_delay === uploading_all_delay_base) { uploading_all_delay_note = uploading_all_delay_base_note; }
      wait = uploading_all_delay - (lootparser_now() - lootparser_last_response);
    }
    if (uploading_all_timer) { uploading_all_timer.cancel(); }
    uploading_all_timer = wait <= 0 ? lootparser_wait(0, null, start) : lootparser_wait(wait, lootparser_batch_show_wait, start);
  },
  //all entries of "Upload All" have finished: summary, failed entries, controls back.
  //Failed entries stay selected, so "Upload All" can try them again; entries that may have been saved are not.
  lootparser_batch_finish = function () {
    var x, r, ok = 0, total = uploading_all_result.length, failed = '', again = 0, unsure = 0, msg, aname, is_unsure, sub;
    uploading_all = 0;
    uploading_all_current = '';
    if (uploading_all_timer) { uploading_all_timer.cancel(); uploading_all_timer = null; }
    for (x = 0; x < total; x++) {
      r = uploading_all_result[x];
      if (r[0] === '') { ok++; }
      else {
        aname = lootparser_block_anchor(r[2]);
        is_unsure = String(r[0]).indexOf(lootparser_unsure_text) !== -1;
        msg = String(r[0]).replace(/\s+/g, ' ');
        if (msg.length > 250) { msg = msg.substr(0, 247) + '...'; }
        failed += '<li' + (is_unsure ? ' class="lp-unsure"' : '') + '><a href="#' + aname + '">' + html_e(lootparser_block_name(r[2]) || r[2]) + '</a>: ' + html_e(msg) + '</li>';
        if (is_unsure) { unsure++; }
        else { again++; lootparser_block_checkbox(r[2]).prop({checked: true}); }
      }
    }
    $('.lootparser_loot_up').first().click();
    lootparser_batch_bar(total);
    sub = ok === total ? 'Everything was uploaded correctly.' :
      (ok === 0 ? 'Nothing was uploaded because of errors. ' : '') +
      (again ? (again === 1 ? 'The entry that failed is' : 'The ' + again + ' entries that failed are') + ' still selected: press "Upload All" to try again.' : '') +
      (unsure ? (again ? ' ' : '') + (unsure === 1 ? '1 entry' : unsure + ' entries') + ' may have been saved anyway: check the page history before uploading ' + (unsure === 1 ? 'it' : 'them') + ' again.' : '');
    $('#lootparser_upload_all_td').removeClass('lp-running').addClass(ok === total ? 'lp-all-ok' : 'lp-some-failed');
    $('#lootparser_upload_all_t').html(
      '<div class="lp-status-main">"Upload All" finished. ' + ok + ' successful, ' + (total - ok) + ' failed.</div>' +
      '<div class="lp-status-sub">' + html_e(sub) + '</div>' +
      (failed ? '<div class="lp-failed-list"><div class="lp-status-main">Not uploaded:</div><ul>' + failed + '</ul></div>' : '')
    );
    lootparser_btns_cbs_enable();
    $('#lootparser_upload_all').show();
  },
  //stops a running "Upload All" from starting more entries (the results were processed again)
  lootparser_batch_abort = function () {
    if (uploading_all_timer) { uploading_all_timer.cancel(); uploading_all_timer = null; }
    uploading_all = 0;
    uploading_all_current = '';
    uploading_all_run++;
    $uploading_all_to_do = $([]);
  },
  //starts the next selected entry of "Upload All"
  multi_upload_click = function () {
    var bid = $uploading_all_to_do.eq(0).attr('id') || '', n;
    $uploading_all_to_do = $uploading_all_to_do.slice(1);
    uploading_all_slowed = false;
    if (bid === 'lootparser_stats_b' || bid === 'lootparser_stats_rc_b') {
      uploading_all_current = bid.replace(/_b$/, '_block');
      lootparser_batch_show('');
      lootparser_stats_click(bid === 'lootparser_stats_rc_b');
    }
    else if (bid !== '') {
      n = parseInt(bid.replace(/lootparser_loot_combined_b/, ''), 10);
      uploading_all_current = 'lootparser_loot_block' + n;
      lootparser_batch_show('');
      upload_to_wikia(n);
    }
    else { lootparser_batch_finish(); } //nothing left (should not happen)
  },
  upload_to_wikia_end = function (id, msg, is_error) {
    if (is_error === undefined) { is_error = false; }
    if (msg === undefined) { msg = ''; }
    var check_uploading_all = function () {
      var idna;
      //only the entry "Upload All" is waiting for is counted, and only once
      if (uploading_all > 0 && id === uploading_all_current) {
        uploading_all_current = '';
        idna = id.split('block'); //lootparser_stats_block/lootparser_loot_block1
        idna = parseInt(idna[idna.length - 1], 10) || 0;
        uploading_all_result.push(is_error ? [msg, idna, id] : ['', idna, id]);
        if (uploading_all_result.length >= uploading_all) { lootparser_batch_finish(); }
        else { lootparser_batch_pause(); }
      }
    },
    enable_controls = function () {
      if (uploading_all === 0) {
        //a failed entry is selected again, unless it may have been saved
        if (is_error && String(msg).indexOf(lootparser_unsure_text) === -1) { lootparser_block_checkbox(id).prop({checked: true}); }
        lootparser_btns_cbs_enable();
      }
      else { check_uploading_all(); }
    };
    $('#' + id).find('.lootparser_upload_s').text('');
    lootparser_mark(id, is_error ? 'failed' : 'done');
    if (is_error) {
      if (uploading_all === 0) { $('#' + id).fadeOut(400, function () {
        if (msg !== '') { alert(msg); }
        enable_controls();
      }); }
      else { $('#' + id).fadeOut(0); enable_controls(); }
    }
    else {
      if (uploading_all === 0) { $('#' + id).fadeTo(400, 0.95, enable_controls); }
      else { $('#' + id).fadeTo(0, 0.95); enable_controls(); }
      $('#' + id).addClass('lp-ok').off('click').click(function () { $(this).fadeOut(600); }).find('p').html(
        'Uploaded<span class="lp-hint">Click here to see the text</span>'
      );
    }
  },
  upload_to_wikia = function (div_id) {
    var tmp, parser_text, user_modified = false, creature, basetimestamp, base, page_text, new_page_text, summary,
    ta_multi_version_no_ok_wrong = 0, ta_version_ok = false, cvtext, vdata,
    job = lootparser_upload_job('lootparser_loot_block' + div_id), ended = false,
    request_st = $.now(), request_end = function (msg, is_error) {
      if (ended) { return; } //each upload ends exactly once
      ended = true;
      if (job.wait) { job.wait.cancel(); job.wait = null; }
      if (is_error === undefined) { is_error = true; }
      setTimeout(function () {
        if (is_error) { $('#lootparser_loot_combined_b' + div_id).parent().show(); }
        upload_to_wikia_end('lootparser_loot_block' + div_id, (msg === undefined) ? '' : msg, is_error);
      }, is_error ? Math.max(0, 250 - ($.now() - request_st)) : 0);
    },
    lootparser_ajax_check_upload = function () {
      var errort = 'There was a problem uploading statistics for ' + creature.replace(/_/g, ' ') + ', try again.',
      data;
      page_text = $.trim(page_text);
      parser_text = (parser_text.match(/\{\{[\s\S]*?\}\}/g) || []).join('\n'); //take only the Template(s) part
      new_page_text = lootparser_add(page_text, parser_text);
      if (new_page_text === false) { request_end(errort); }
      else {
        summary = new_page_text[1] + ' kills added with TibiaWiki loot parser' + (user_modified ? '.' : '') + ' (' + new_page_text[2] + ')';
        new_page_text = new_page_text[0];
        request_st = $.now();
        data = {
          action: 'edit',
          title: 'Loot_Statistics:' + lootparser_pagename(creature, true, false),
          format: 'json',
          summary: summary,
          text: new_page_text,
          token: mw.user.tokens.get('csrfToken'),
          basetimestamp: basetimestamp,
          minor: 'minor',
          assert: 'user' //never save as an anonymous edit if the session ended
        };
        //new page: fail instead of overwriting a page somebody else created meanwhile
        if (!base.exists) { data.createonly = 1; }
        lootparser_api_edit(job, {
          title: data.title, data: data, base: base, summary: summary,
          $captcha: $('#lootparser_loot_results' + div_id),
          restart: lootparser_ajax_start,
          ok: function () { request_end('You added current loot view to the statistics page for:\n' + creature.replace(/_/g, ' '), false); },
          fail: function (p) { request_end(errort + lootparser_problem_reason(p)); }
        });
      }
    },
    //reads the current statistics page: its text and the revision the edit is based on, in one request
    lootparser_ajax_start = function () {
      var errort = 'There was a problem getting current statistics for ' + creature.replace(/_/g, ' ') + ', try again.';
      request_st = $.now();
      job.status('Reading the current statistics page...');
      lootparser_api_get(job, {
        action: 'query',
        titles: 'Loot_Statistics:' + lootparser_pagename(creature, true, false),
        format: 'json',
        prop: 'info|revisions',
        rvprop: 'content|timestamp|ids',
        rvslots: 'main'
      }, function (obj) {
        var page = lootparser_first_page(obj), rev = page && page.revisions ? page.revisions[0] : null;
        if (page && page.missing !== undefined) {
          base = {exists: false, revid: 0};
          basetimestamp = '';
          page_text = '';
          lootparser_ajax_check_upload();
        }
        else if (rev) {
          base = {exists: true, revid: rev.revid};
          basetimestamp = rev.timestamp;
          page_text = rev.slots && rev.slots.main ? rev.slots.main['*'] : rev['*'];
          if (typeof page_text === 'string') { lootparser_ajax_check_upload(); }
          else { request_end(errort); }
        }
        else { request_end(errort); }
      }, function (p) { request_end(errort + lootparser_problem_reason(p)); });
    };
    job.crash = function (msg) {
      request_end('There was a problem uploading statistics for ' + String(creature || '').replace(/_/g, ' ') + ', try again.' + lootparser_problem_reason(msg));
    };
    //disabling buttons, overlay div
    $('#lootparser_loot_combined_c' + div_id).prop({checked: false});
    $('#lootparser_loot_combined_b' + div_id + ', #lootparser_loot_combined_c' + div_id).prop({disabled: true});
    lootparser_btns_cbs_disable();
    $('#lootparser_loot_combined_b' + div_id).parent().hide();
    lootparser_overlay('lootparser_loot_block' + div_id).fadeTo(400, 0.94);
    lootparser_mark('lootparser_loot_block' + div_id, 'busy');
    job.status('');

    parser_text = $('#lootparser_loot_combined' + div_id).val();
    if ($('#lootparser_loot_combined' + div_id).data('crc32') !== crc32(parser_text)) { user_modified = true; }

    tmp = parser_text.match(/\{\{[\s\S]*?name=([\s\S]*?)\|[\s\S]*?\}\}/i);
    if (tmp === null) {
      request_end('There was a problem getting statistics from parser page.');
    }
    else {
      creature = ucwords($.trim(tmp[1])).replace(/ /g, '_');
      ta_multi_version_no_ok_wrong = 0; ta_version_ok = false; vdata = parser_text.match(/version\s*?=\s*?([.\da-f]{3,}(\s\(\d\))?)/i);
      if (vdata === null) { request_end('Version info couldn\'t be found, please verify in case you manually edited the statistics.'); }
      else {
        if (lootparser_tibia_versions.hasOwnProperty(vdata[1])) { ta_version_ok = true; }
        cvtext = lootparser_tibia_versions[current_tibia_version];
        if (
          lootparser_versions_ex.hasOwnProperty(lootparser_use_version) &&
          lootparser_versions_ex[lootparser_use_version].combined.hasOwnProperty(creature.replace(/_/g, ' '))
        ) {
          ta_multi_version_no_ok_wrong  = (vdata[1] === lootparser_versions_ex[lootparser_use_version].combined[creature.replace(/_/g, ' ')] ? 1 : 2);
        }
        if (ta_multi_version_no_ok_wrong === 2) {
          request_end(
            'There is no LOOT VERSION "' + vdata[1] + '"' + ' for ' + '"' + (creature.replace(/_/g, ' ')) + '"' +
            '\n\nCurrent tibiawiki LOOT VERSION for this creature is ' +
            lootparser_versions_ex[current_tibia_version].combined[creature.replace(/_/g, ' ')] +
            '\n\nThe parser should give the correct version always,' +
            '\nif you have any doubts about versions you can check\nthe Talk page of the parser.' +
            '\n\nYou can review the version info and try to upload again.'
          );
        }
        else if (ta_multi_version_no_ok_wrong === 0 && !ta_version_ok) {
          request_end(
            'There is no LOOT VERSION "' + vdata[1] + '"' + ' for ' + '"' + (creature.replace(/_/g, ' ')) + '"' +
            '\n\nCurrent tibiawiki LOOT VERSION for this creature is ' +
            current_tibia_version +
            '\nand it is used for clients ' + cvtext +
            '\n\nThe parser should give the correct version always,' +
            '\nif you have any doubts about versions you can check\nthe Talk page of the parser.' +
            '\n\nYou can review the version info and try to upload again.'
          );
        }
        else { lootparser_ajax_start(); }

      }
    }
  },
  lootparser_loot_process_loot = function (amonster_o, loot_o, monsters, loot_exp, loot_tem, reward_chest, stats_rc) {
    var
    loot, monster, amonster,
    y, ibl, breaky,
    removed_event_items, remove_this_item,
    itemlooted, aitemlooted, amount,
    loot_tmp, //temp loot amounts
    monstername,
    loot_stats_rc;
    //loot
    loot_tmp = {};
    loot = loot_o.split(',');
    if (reward_chest) { loot_stats_rc = ''; }
    //monster
    amonster = amonster_o;
    monstername = ucwords(/^a[n]? /.test(amonster) ? amonster.substr(amonster.indexOf(' ') + 1) : amonster);
    //change/skip monster name by loot
    if (lootparser_creature_by_loot.hasOwnProperty(amonster)) {
      breaky = false;
      for (y = 0; y < loot.length; y++) {
        aitemlooted = ucwords($.trim(loot[y])); //capitalized name of the looted item with amount
        amount = parseInt(/^a[n]? /i.test(aitemlooted) ? 1 : (/^\d+ /.test(aitemlooted) ? aitemlooted.match(/^\d+ /) : 0), 10);
        itemlooted = aitemlooted.substr((amount > 0) ? aitemlooted.indexOf(' ') + 1 : 0);
        itemlooted = (amount > 1) ? lootparser_to_singular(itemlooted) : itemlooted; //capitalized name of the looted item
        for (ibl = 0; ibl < lootparser_creature_by_loot[amonster].length; ibl++) {
          if ($.inArray(itemlooted, lootparser_creature_by_loot[amonster][ibl].loot_match) !== -1) {
            //change name
            if (lootparser_creature_by_loot[amonster][ibl].rename && lootparser_creature_by_loot[amonster][ibl].new_name) {
              amonster = lootparser_creature_by_loot[amonster][ibl].new_name;
              monstername = ucwords(/^a[n]? /.test(amonster) ? amonster.substr(amonster.indexOf(' ') + 1) : amonster);
              breaky = true;
              break;
            }
            //skip
            return false;
          }
        }
        if (breaky) { break; }
      }
    }
    //monster add
    if (monsters.killed[amonster] === undefined) { monsters.killed[amonster] = 0; }
    if (monsters.reward_chest[amonster] === undefined) { monsters.reward_chest[amonster] = 0; }
    if (loot_tem[amonster] === undefined) { loot_tem[amonster] = {}; }
    if (loot_exp[amonster] === undefined) { loot_exp[amonster] = {}; }
    if (reward_chest) { monsters.reward_chest[amonster]++; }
    else { monsters.killed[amonster]++; }
    //through loot
    removed_event_items = 0;
    for (y = 0; y < loot.length; y++) {
      remove_this_item = false;
      aitemlooted = ucwords($.trim(loot[y])); //capitalized name of the looted item with amount
      amount = parseInt(/^a[n]? /i.test(aitemlooted) ? 1 : (/^\d+ /.test(aitemlooted) ? aitemlooted.match(/^\d+ /) : 0), 10);
      itemlooted = aitemlooted.substr((amount > 0) ? aitemlooted.indexOf(' ') + 1 : 0);
      itemlooted = (amount > 1) ? lootparser_to_singular(itemlooted) : itemlooted; //capitalized name of the looted item
      //event_items
      if (event_items.hasOwnProperty(itemlooted.toLowerCase())) {
        monster = (/^a[n]? /.test(amonster) ? amonster.substr(amonster.indexOf(' ') + 1) : amonster).toLowerCase();
        if (!event_items[itemlooted.toLowerCase()].hasOwnProperty(monster)) {
          removed_event_items++;
          if (removed_event_items !== loot.length || loot.length - 1 !== y) { remove_this_item = true; }
          else { amount = 0; aitemlooted = itemlooted = 'Nothing'; }
        }
      }
      if (!remove_this_item) {
        //loot_exp
        if (loot_exp[amonster][aitemlooted] === undefined) { loot_exp[amonster][aitemlooted] = 0; }
        loot_exp[amonster][aitemlooted]++;

        if (lootparser_use_loot2) {
          //creature_items_name_change exception
          if (creature_items_name_change.hasOwnProperty(monstername)) {
            if (creature_items_name_change[monstername].hasOwnProperty(itemlooted)) {
              itemlooted = creature_items_name_change[monstername][itemlooted];
            }
          }
        }
        else {
          if (amount === 0) { amount = 1; }
          if (itemlooted === 'Nothing') { itemlooted = 'Empty'; }
        }
        //uncountable items always appear with amounts if > 0 now, so we can treat them as countable
		if (amount === 0) { amount = 1; }
        //loot_tmp
        if (loot_tmp[itemlooted] === undefined) { loot_tmp[itemlooted] = 0; }
        loot_tmp[itemlooted] += amount;

        //reward chest
        if (reward_chest) { loot_stats_rc += '|' + (amount ? (amount + '*') : '') + itemlooted.toLowerCase(); }
      }
    }
    //loot_tem
    for (y in loot_tmp) { if (loot_tmp.hasOwnProperty(y)) {
      if (lootparser_use_loot2) { if (y === 'Nothing') { y = 'Empty'; } }
      if (loot_tem[amonster][y] === undefined) { loot_tem[amonster][y] = {}; }
      if (loot_tem[amonster][y].total === undefined) { loot_tem[amonster][y].total = 0; }
      loot_tem[amonster][y].total += loot_tmp[y] || 0;
      if (lootparser_use_loot2) {
        if (loot_tem[amonster][y].times === undefined) { loot_tem[amonster][y].times = 0; }
        loot_tem[amonster][y].times++;
        if (loot_tem[amonster][y].min === undefined || loot_tmp[y] < loot_tem[amonster][y].min) {
          loot_tem[amonster][y].min = loot_tmp[y];
        }
        if (loot_tem[amonster][y].max === undefined || loot_tmp[y] > loot_tem[amonster][y].max) {
          loot_tem[amonster][y].max = loot_tmp[y];
        }
      }
    } }
    //stats reward chest
    if (reward_chest) {
      if (!stats_rc.hasOwnProperty(amonster)) { stats_rc[amonster] = {}; }
      if (!stats_rc[amonster].hasOwnProperty(loot_stats_rc)) { stats_rc[amonster][loot_stats_rc] = 0; }
      stats_rc[amonster][loot_stats_rc]++;
    }
    return true;
  },
  lootparser_loot_process_stats = function (theline, stats, exp_got) {
    var
    amount,
    tmp, line, line_start, origin, target, action;
    tmp = [];
    line = theline.substr(0, theline.length - (theline.substr(theline.length - 1) === '.' ? 1 : 0));
    line_start = line.substr(2, 1) === ':' ? 6 : 0;
    /*jslint ass: true */
    if ((tmp[0] = line.indexOf(' healed ')) !== -1 && (tmp[1] = line.indexOf('self ')) !== -1 && line.indexOf('You ') === -1) {
      action = 'heal'; origin = line.slice(line_start, tmp[0]); target = '-'; amount = String(parseInt(line.substr(tmp[1] + 9, 5), 10));
      if (stats[action][origin] === undefined) { stats[action][origin] = {}; }
      if (stats[action][origin][target] === undefined) { stats[action][origin][target] = {}; }
      if (stats[action][origin][target][amount] === undefined) { stats[action][origin][target][amount] = 0; }
      stats[action][origin][target][amount]++;
    }
    else if ((tmp[0] = line.indexOf(' loses ')) !== -1 && (tmp[1] = line.indexOf(' by ')) !== -1) {
      action = 'damage'; target = line.slice(line_start, tmp[0]); origin = line.substr(tmp[1] + 4); amount = String(parseInt(line.substr(tmp[0] + 7, 5), 10));
      if (stats[action][origin] === undefined) { stats[action][origin] = {}; }
      if (stats[action][origin][target] === undefined) { stats[action][origin][target] = {}; }
      if (stats[action][origin][target][amount] === undefined) { stats[action][origin][target][amount] = 0; }
      stats[action][origin][target][amount]++;
    }
    else if ((tmp[0] = line.indexOf('You lose ')) !== -1 && (tmp[1] = line.indexOf(' by ')) !== -1) {
      action = 'damage'; target = 'player'; origin = line.substr(tmp[1] + 4); amount = String(parseInt(line.substr(tmp[0] + 9, 5), 10));
      if (stats[action][origin] === undefined) { stats[action][origin] = {}; }
      if (stats[action][origin][target] === undefined) { stats[action][origin][target] = {}; }
      if (stats[action][origin][target][amount] === undefined) { stats[action][origin][target][amount] = 0; }
      stats[action][origin][target][amount]++;
    }
    else if ((tmp[0] = line.indexOf('You gained ')) !== -1 && (tmp[1] = line.indexOf(' experience ')) !== -1) {
      exp_got.val += (parseInt(line.slice(tmp[0] + 11, tmp[1]), 10) || 0);
    }
    /*jslint ass: false */
  },

  lootparser_stats_click = function (rc) {
    var
    id_prefix = 'lootparser_stats' + (rc ? '_rc' : ''),
    stats_name = rc ? 'Reward Container Statistics' : 'Creature Statistics',
    page_name = 'TibiaWiki:' + (rc ? 'Reward_Container_Statistics' : 'Creature_Statistics') + '/Statistics',
    job = lootparser_upload_job(id_prefix + '_block'), ended = false,
    request_error = function (p) {
      if (ended) { return; } //each upload ends exactly once
      ended = true;
      if (job.wait) { job.wait.cancel(); job.wait = null; }
      $('#' + id_prefix + '_b').parent().show();
      upload_to_wikia_end(id_prefix + '_block', 'There was an error uploading the ' + stats_name + ', try again.' + lootparser_problem_reason(p), true);
    };
    job.crash = request_error;

    $('#' + id_prefix + '_c').prop({checked: false});
    lootparser_btns_cbs_disable();
    $('#' + id_prefix + '_b').parent().hide();
    lootparser_overlay(id_prefix + '_block').fadeTo(400, 0.94);
    lootparser_mark(id_prefix + '_block', 'busy');
    job.status('Reading the current statistics page...');
    //the current revision is the base of the edit: with it, the wiki refuses a duplicate of this new section
    lootparser_api_get(job, {
      action: 'query',
      titles: page_name,
      format: 'json',
      prop: 'info|revisions',
      rvprop: 'ids|timestamp'
    }, function (obj) {
      var page = lootparser_first_page(obj), rev = page && page.revisions ? page.revisions[0] : null, base, data;
      if (!page) { request_error(); return; }
      base = rev ? {exists: true, revid: rev.revid} : {exists: false, revid: 0};
      data = {
        action: 'edit',
        title: page_name,
        format: 'json',
        section: 'new',
        text: $('#' + id_prefix + '_t').val(),
        token: mw.user.tokens.get('csrfToken'),
        minor: 'minor',
        assert: 'user' //never save as an anonymous edit if the session ended
      };
      if (rev) { data.basetimestamp = rev.timestamp; }
      lootparser_api_edit(job, {
        title: page_name, data: data, base: base, summary: null,
        $captcha: $('#' + id_prefix + '_results'),
        restart: null,
        ok: function () {
          if (ended) { return; }
          ended = true;
          upload_to_wikia_end(id_prefix + '_block', 'You uploaded the ' + stats_name + '.');
        },
        fail: request_error
      });
    }, request_error);
  },
  //creature name as shown on the page: without "a"/"an", capitalized (as used for the statistics page)
  lootparser_display_name = function (k1) {
    return ucwords(/^a[n]? /.test(k1) ? k1.substr(k1.indexOf(' ') + 1) : k1);
  },
  //height of a wiki markup box: its number of lines, between 6 and 16
  lootparser_fit_rows = function ($ta) {
    $ta.attr('rows', Math.min(16, Math.max(6, String($ta.val()).split('\n').length + 1)));
  },
  //"Include in Upload All" checkbox and "Upload Now" button of an entry (only for logged-in users)
  lootparser_controls_html = function (cb_id, b_id) {
    if (mw.config.get('wgUserName') === null || mw.config.get('wgUserName') === '') { return ''; }
    return '<div class="lp-controls">' +
      (($.inArray('autoconfirmed', mw.config.get('wgUserGroups')) !== -1) ?
        '<label class="lp-include"><input type="checkbox" value="1" checked="checked" id="' + cb_id + '" /> Include in "Upload All"</label>' : '') +
      '<input type="button" value="Upload Now" id="' + b_id + '" class="lp-btn" /></div>';
  },
  //sort/find bar and the Contents list (kill count and a bar for each creature)
  lootparser_loot_process_contents_html = function (got_stats, got_stats_rc, monsters_list, monsters) {
    var x, listi, n, kills, max = 1, fixed = '', rows = '', field;
    for (listi = 0; listi < monsters_list.killed.length; listi++) {
      x = monsters_list.killed[listi];
      max = Math.max(max, (monsters.killed[x] || 0) + (monsters.reward_chest[x] || 0));
    }
    if (got_stats) { fixed += '<li><a href="#Creature_Statistics">Creature Statistics</a></li>'; }
    if (got_stats_rc) { fixed += '<li><a href="#Reward_Container_Statistics">Reward Container Statistics</a></li>'; }
    for (listi = 0; listi < monsters_list.killed.length; listi++) {
      x = monsters_list.killed[listi];
      n = listi + 1;
      kills = (monsters.killed[x] || 0) + (monsters.reward_chest[x] || 0);
      rows += '<li id="lootparser_index_' + n + '"><a href="#lootparser_creature_' + n + '">' + html_e(lootparser_display_name(x)) + '</a>' +
        '<span class="lp-index-n">' + lootparser_numcs(kills) + '</span>' +
        '<span class="lp-index-bar" style="width: ' + Math.max(2, Math.round(100 * kills / max)) + '%;"></span></li>';
    }
    field = function (v, t) { return '<option value="' + v + '"' + (lootparser_sort_mode === v ? ' selected="selected"' : '') + '>' + t + '</option>'; };
    $('#lootparser_loot_results').append(
      (rows ?
        '<div class="lp-toolbar">' +
        '<span class="lp-field"><label for="lootparser_sort">Sort by</label><select id="lootparser_sort">' +
        field('name', 'Name') + field('kills_desc', 'Most kills') + field('kills_asc', 'Fewest kills') + '</select></span>' +
        '<span class="lp-field"><label for="lootparser_filter">Find</label><input type="search" id="lootparser_filter" placeholder="Creature name" autocomplete="off" /></span>' +
        '<span id="lootparser_shown_n" class="lp-muted"></span>' +
        '</div>' : '') +
      '<div id="lootparser_loot_results0" class="lp-index">' +
      '<div class="lp-index-head">Contents</div>' +
      (fixed ? '<ul class="lp-index-fixed">' + fixed + '</ul>' : '') +
      (rows ? '<ul class="lp-index-list" id="lootparser_index_creatures">' + rows + '</ul>' : '') +
      '</div>'
    );
  },
  lootparser_loot_process_uploadall_html = function () {
    $('#lootparser_upload_all_td').append(
      $('<div />', {'class': 'lp-row'}).append(
        $('<input />', {type: 'button', value: 'Upload All', id: 'lootparser_upload_all', 'class': 'lp-btn lp-btn-primary'}),
        $('<span />', {id: 'lootparser_selected_n', 'class': 'lp-muted'}),
        $('<input />', {type: 'button', value: 'Select all', id: 'lootparser_select_all', 'class': 'lp-btn lp-btn-quiet'}),
        $('<input />', {type: 'button', value: 'Select none', id: 'lootparser_select_none', 'class': 'lp-btn lp-btn-quiet'})
      ),
      //progress bar of "Upload All"
      $('<div />', {id: 'lootparser_upload_all_bar', 'class': 'lp-bar'}).css({display: 'none'}).append($('<div />')),
      $('<div />', {id: 'lootparser_upload_all_t', 'class': 'lp-status'})
    );
    //click
    $('#lootparser_upload_all').click(function () {
      var run;
      if (uploading_all > 0) { return; } //already running
      $uploading_all_to_do = lootparser_selected();
      if ($uploading_all_to_do.length === 0) {
        $('#lootparser_upload_all_t').html(
          '<div class="lp-status-main">No statistics are selected.</div>' +
          '<div class="lp-status-sub">Tick "Include in Upload All" on the entries to upload, or use "Select all".</div>'
        );
        return;
      }
      uploading_all_result = [];
      uploading_all = $uploading_all_to_do.length;
      uploading_all_current = '';
      uploading_all_run++;
      uploading_all_started = lootparser_now();
      run = uploading_all_run;
      lootparser_btns_cbs_disable(); //nothing else can be started while "Upload All" runs
      $('#lootparser_selected_n').text('');
      $('#lootparser_upload_all_td').removeClass('lp-all-ok lp-some-failed').addClass('lp-running');
      $('#lootparser_upload_all_t').html(
        '<div class="lp-status-main">Preparing to upload ' + uploading_all + ' statistics entr' + (uploading_all === 1 ? 'y' : 'ies') + '...</div>'
      );
      lootparser_batch_bar(0);
      lootparser_batch_prepare(function () {
        if (run === uploading_all_run && uploading_all > 0) { multi_upload_click(); }
      });
    });
  },
  lootparser_loot_process_stats_html = function (ins_tmp, rc) {
    var
    id_prefix = 'lootparser_stats' + (rc ? '_rc' : ''),
    stats_name = rc ? 'Reward container statistics' : 'Creature heal and damage statistics',
    stats_url = rc ? 'Reward_Container_Statistics' : 'Creature_Statistics';
    $('#lootparser_loot_results').append(
      '<div id="' + id_prefix + '_results" class="lp-entry lp-stats">' +
      '<a name="' + stats_url + '" class="lp-anchor"></a>' +
      '<div class="lp-entry-head"><div class="lp-entry-title"><span class="lp-entry-name">' + stats_name + '</span><span class="lp-state"></span></div>' +
      lootparser_controls_html(id_prefix + '_c', id_prefix + '_b') + '</div>' +
      '<div class="lp-entry-tools"><a href="/wiki/TibiaWiki:' + stats_url + '" target="_blank">TibiaWiki:' + stats_url + '</a>' +
      '<a href="#Parser" class="lootparser_loot_up lp-top">Top</a></div>' +
      '<div class="lp-markup"><textarea rows="12" cols="50" id="' + id_prefix + '_t" readonly="readonly" >' +
      ins_tmp +
      '</textarea></div></div>'
    );
    lootparser_fit_rows($('#' + id_prefix + '_t'));
    //click
    $('#' + id_prefix + '_b').click(function () {
      lootparser_stats_click(rc);
    });
  },
  lootparser_loot_process_kills_html = function (monsters, monsters_list, loot_tem, loot_tem_rc, loot_exp, loot_exp_list, loot_exp_rc, loot_exp_rc_list) {
    var
    in_tmp, out_tmp = '', $tmp,
    k1, k2, monstername, id_inc = 1, id_t,
    listi, listj,
    tmp_version, killed, rc, kills_text;
    //lists and markup
    for (listi = 0; listi < monsters_list.killed.length; listi++) {
      k1 = monsters_list.killed[listi];
      monstername = lootparser_display_name(k1);
      killed = monsters.killed[k1] || 0;
      rc = monsters.reward_chest[k1] || 0;
      kills_text = (killed || !rc ? '<b>' + lootparser_numcs(killed) + '</b> kill' + (killed === 1 ? '' : 's') : '') +
        (rc ? (killed ? ', ' : '') + '<b>' + lootparser_numcs(rc) + '</b> reward chest' + (rc === 1 ? '' : 's') : '');
      in_tmp = '<a name="lootparser_creature_' + id_inc + '" class="lp-anchor"></a>' +
      '<div class="lp-entry-head"><div class="lp-entry-title">' +
      '<span class="lp-entry-name">' + html_e(monstername) + '</span>' +
      '<span class="lp-kills">' + kills_text + '</span><span class="lp-state"></span></div>' +
      lootparser_controls_html('lootparser_loot_combined_c' + id_inc, 'lootparser_loot_combined_b' + id_inc) +
      '</div>' +
      '<div class="lp-entry-tools">' +
      '<input id="lootparser_loot_showhide' + id_inc + '" type="button" value="Show drops" class="lp-btn lp-btn-quiet" />' +
      '<a href="/wiki/Loot_Statistics:' + lootparser_pagename(monstername, true) + '" target="_blank">Loot_Statistics:' + lootparser_pagename(monstername, false) + '</a>' +
      '<a href="#Parser" class="lootparser_loot_up lp-top">Top</a></div>' +
      '<div class="lp-drops" style="display: none;" id="lootparser_loot_results_list' + id_inc + '">';
      if (loot_exp_list[k1]) {
        for (listj = 0; listj < loot_exp_list[k1].length; listj++) {
          k2 = loot_exp_list[k1][listj];
          in_tmp += '<div>' + loot_exp[k1][k2] + 'x ' + html_e(stripslashes(k2.toLowerCase())) + '</div>\r\n';
        }
      }
      if (loot_exp_rc_list[k1]) {
        in_tmp += '<div class="lp-drops-head">From the reward chest:</div>\r\n';
        for (listj = 0; listj < loot_exp_rc_list[k1].length; listj++) {
          k2 = loot_exp_rc_list[k1][listj];
          in_tmp += '<div>' + loot_exp_rc[k1][k2] + 'x ' + html_e(stripslashes(k2.toLowerCase())) + '</div>\r\n';
        }
      }
      in_tmp += '</div>' +
      '<div class="lp-markup"><textarea rows="12" cols="55" id="lootparser_loot_combined' + id_inc + '" readonly="readonly">';
      tmp_version = lootparser_use_version; //for multi version exception list
      if (lootparser_versions_ex.hasOwnProperty(tmp_version) && lootparser_versions_ex[tmp_version].combined.hasOwnProperty(monstername)) {
        tmp_version = lootparser_versions_ex[tmp_version].combined[monstername];
      }
      if (loot_tem[k1]) {
        loot_tem[k1].version = tmp_version; loot_tem[k1].kills = monsters.killed[k1]; loot_tem[k1].name = monstername;
        in_tmp += (lootparser_use_loot2 ? lootparser_array_to_wiki2(loot_tem[k1]) : lootparser_array_to_wiki1(loot_tem[k1]));
      }
      if (loot_tem_rc[k1]) {
        if (loot_tem[k1]) { in_tmp += '\n\n'; }
        loot_tem_rc[k1].version = tmp_version; loot_tem_rc[k1].kills = monsters.reward_chest[k1]; loot_tem_rc[k1].name = monstername;
        loot_tem_rc[k1].suffix = '2_RC';
        in_tmp += (lootparser_use_loot2 ? lootparser_array_to_wiki2(loot_tem_rc[k1]) : lootparser_array_to_wiki1(loot_tem_rc[k1]));
      }
      in_tmp += '</textarea></div>';
      out_tmp += '<div id="lootparser_loot_results' + id_inc + '" class="lp-entry lp-creature" data-n="' + id_inc + '" data-order="' + id_inc + '"' +
        ' data-kills="' + (killed + rc) + '" data-name="' + html_e(monstername) + '">' + in_tmp + '</div>';
      id_inc++;
    }
    $('#lootparser_loot_results').append(out_tmp);
    id_t = id_inc;
    for (id_inc = 1; id_inc < id_t; id_inc++) {
      $tmp = $('#lootparser_loot_combined' + id_inc);
      $tmp.data('crc32', crc32($tmp.val()));
      lootparser_fit_rows($tmp);
    }
    //clicks
    $('input[id^="lootparser_loot_combined_b"]').click(function () {
      upload_to_wikia(parseInt($(this).attr('id').replace(/lootparser_loot_combined_b/, ''), 10));
    });
    $('input[id^="lootparser_loot_showhide"]').click(function () {
      var
      show = $(this).val() === 'Show drops',
      it = $(this).val(show ? 'Hide drops' : 'Show drops').attr('id').replace(/lootparser_loot_showhide/, '');
      $('#lootparser_loot_results_list' + it)[show ? 'show' : 'hide']();
    });
  },
  lootparser_loot_process = function () {
    //clean
    lootparser_batch_abort(); //a running "Upload All" must not continue with the old results
    $('#lootparser_loot_results, #lootparser_loot_totallines').empty();
    $('#lootparser_loot_totalexp').remove();
    $('#lootparser_upload_all_td').empty().attr('class', 'lp-upload');
    //display
    $('#lootparser_loot_main1').hide(); $('#lootparser_loot_main2').show();
    //scroll
    $('html, body').scrollTop($("#lootparser_loot_main2").offset().top - 10);
    lootparser_use_version = $('#lootparser_use_version').val();
    lootparser_use_loot2 = (parseFloat(lootparser_use_version, 10) > parseFloat(lootparser_template1_max_tibia_version, 10));
    //time counter
    var startdate = new Date(), starttime = startdate.getTime(), enddate, endtime, totaltime,
    //monsters[all/reward_chest][amonster] = amount_killed/chest reward amount
    //loot_exp[amonster][A_Item_Name] = repetitions
    //loot_tem[amonster][Item_Name][min/max/total/times] = val
    monsters = {killed: {}, reward_chest: {}}, loot_exp = {}, loot_tem = {}, //temp loot info for template
    monsters_list, loot_exp_list,
    loot_exp_rc = {}, loot_tem_rc = {}, //temp loot info for template reward chest
    loot_exp_rc_list,
    data = $.trim($('#lootparser_loot_log').val()).split("\n"),
    totallines = data.length,

    not_player_names_regexp_remove,
    loot_regexps,
    x, y, theline,
    lootignore, lootmatch,
    lootmatch_rc,
    amount,

    ins_tmp, tmp, origin, target, action, origin_target = {}, stats = {heal: {}, damage: {}}, stats_new = {heal: {}, damage: {}},
    ins_rc_tmp, stats_rc = {},
    name_is_player, stats_new_list1, stats_new_list2, stats_new_list3,
    listi, listj, listk,
    exp_got = {val: 0},

    got_stats = false, got_stats_rc = false, got_kills = false, got_kills_rc = false,
    kills_n = 0, kills_total = 0, rc_total = 0;

    /*jslint regexp: true */
    not_player_names_regexp_remove = /\((.+)\)/g;
    loot_regexps = [
      /Loot of (.+?): (.+?)\.?$/,
      /(?:Your deeds have been noticed and )?[tT]he following items dropped by (.+?) are available in your reward chest: (.+?)\.?$/
    ];
    /*jslint regexp: false */
    //read lines
    $('#lootparser_loot_totallines').text('Analysing ' + totallines + ' lines...');
    for (x = 0; x < data.length; x++) {
      theline = $.trim(data[x]);
      lootmatch = theline.match(loot_regexps[0]);
      //regular loot
      if (lootmatch) {
        lootignore = theline.match(/\b(?:active prey bonus|boss bonus|gut charm|anniversary calendar bonus|bounty talisman|increased loot|boosted loot|active wealth duplex|due to low stamina|goshnar's tribute|hazard|bakragore's tribute|soul core|echo warden kill)\b/i);
        if (!lootignore) {
          lootparser_loot_process_loot(lootmatch[1], lootmatch[2], monsters, loot_exp, loot_tem);
        }
      }
      else {
        //reward container loot
        lootmatch_rc = theline.match(loot_regexps[1]);
        if (lootmatch_rc) {
          lootignore = theline.match(/\b(?:active prey bonus|boss bonus|gut charm|bounty talisman|increased loot|boosted loot|active wealth duplex|due to low stamina|goshnar's tribute)\b/i);
          if (!lootignore) {
            lootparser_loot_process_loot(lootmatch_rc[1], lootmatch_rc[2], monsters, loot_exp_rc, loot_tem_rc, true, stats_rc);
          }
        }
        //stats
        else {
          lootparser_loot_process_stats(theline, stats, exp_got);
        }
      }
    }
    //sort
    monsters_list = {
      killed: obj_list_sort(monsters.killed, 'creature', true),
      reward_chest: obj_list_sort(monsters.reward_chest, 'creature', true)
    };
    loot_exp_list = {};
    for (x in loot_exp) { if (loot_exp.hasOwnProperty(x)) {
      loot_exp_list[x] = obj_list_sort(loot_exp[x], 'item_w_article', true);
    } }
    loot_exp_rc_list = {};
    for (x in loot_exp_rc) { if (loot_exp_rc.hasOwnProperty(x)) {
      loot_exp_rc_list[x] = obj_list_sort(loot_exp_rc[x], 'item_w_article', true);
    } }
    for (x in loot_tem) { if (loot_tem.hasOwnProperty(x)) { got_kills = true; break; } }
    for (x in loot_tem_rc) { if (loot_tem_rc.hasOwnProperty(x)) { got_kills_rc = true; break; } }
    for (action in stats) { if (stats.hasOwnProperty(action)) { for (origin in stats[action]) { if (stats[action].hasOwnProperty(origin)) { got_stats = true; break; } } } }
    for (x in stats_rc) { if (stats_rc.hasOwnProperty(x)) { got_stats_rc = true; break; } }
    //stats
    if (got_stats) {
      for (x = 0; x < not_player_names.length; x++) { not_player_nameso[$.trim(not_player_names[x].replace(not_player_names_regexp_remove, ''))] = 0; }
      name_is_player = function (c) {
        if ((c === 'You') || (c.substr(0, 2).toLowerCase() !== 'a ' && c.substr(0, 3).toLowerCase() !== 'an ' && !not_player_nameso.hasOwnProperty(c))) { return true; }
        return false;
      };
      //cleaning data
      for (action in stats) { if (stats.hasOwnProperty(action)) {
        for (origin in stats[action]) { if (stats[action].hasOwnProperty(origin)) {
          if (origin_target[origin] === undefined) {
            tmp = name_is_player(origin);
            origin_target[origin] = tmp ? 'player' : origin.toLowerCase();
          }
          if (origin_target[origin] !== 'player') {
            if (stats_new[action][origin_target[origin]] === undefined) { stats_new[action][origin_target[origin]] = {}; }
            for (target in stats[action][origin]) { if (stats[action][origin].hasOwnProperty(target)) {
              if (origin_target[target] === undefined) {
                tmp = name_is_player(target);
                origin_target[target] = tmp ? 'player' : target.toLowerCase();
              }
              if (stats_new[action][origin_target[origin]][origin_target[target]] === undefined) { stats_new[action][origin_target[origin]][origin_target[target]] = {}; }
              for (amount in stats[action][origin][target]) { if (stats[action][origin][target].hasOwnProperty(amount)) {
                if (stats_new[action][origin_target[origin]][origin_target[target]][amount] === undefined) { stats_new[action][origin_target[origin]][origin_target[target]][amount] = 0; }
                stats_new[action][origin_target[origin]][origin_target[target]][amount] += stats[action][origin][target][amount];
              } }
            } }
          }
        } }
      } }
      got_stats = false;
      for (action in stats_new) { if (stats_new.hasOwnProperty(action)) { for (origin in stats_new[action]) { if (stats_new[action].hasOwnProperty(origin)) { got_stats = true; break; } } } }
      if (got_stats) {
        ins_tmp = '';
        for (action in stats_new) { if (stats_new.hasOwnProperty(action)) {
          stats_new_list1 = obj_list_sort(stats_new[action], 'creature2', true);
          for (listi = 0; listi < stats_new_list1.length; listi++) {
            origin = stats_new_list1[listi];
            stats_new_list2 = obj_list_sort(stats_new[action][origin], 'creature2', true);
            for (listj = 0; listj < stats_new_list2.length; listj++) {
              target = stats_new_list2[listj];
              ins_tmp += origin + '|' + action + '|' + (target === '-' ? '' : target);
              for (amount in stats_new[action][origin][target]) { if (stats_new[action][origin][target].hasOwnProperty(amount) && amount.substr(0, 1) !== '|') {
                stats_new[action][origin][target]['|' + amount] = stats_new[action][origin][target][amount];
                delete (stats_new[action][origin][target][amount]);
              } }
              stats_new_list3 = obj_list_sort(stats_new[action][origin][target], 'numeric', true);
              for (listk = 0; listk < stats_new_list3.length; listk++) {
                amount = stats_new_list3[listk];
                ins_tmp += amount + ',' + stats_new[action][origin][target][amount];
              }
              ins_tmp += '|\n';
            }
          }
        } }
      }
    }
    //stats reward chest
    if (got_stats_rc) {
      ins_rc_tmp = '';
      for (x in stats_rc) { if (stats_rc.hasOwnProperty(x)) {
        for (y in stats_rc[x]) { if (stats_rc[x].hasOwnProperty(y)) {
          ins_rc_tmp += x + '|' + stats_rc[x][y] + y + '\n';
        } }
      } }
    }
    //no data
    if (!got_kills && !got_kills_rc && !got_stats && !got_stats_rc) { $('#lootparser_loot_results').html('<b>No creatures to process!</b>'); }
    //there is data
    else {
      //experience points
      if (exp_got.val !== 0) {
        $('#lootparser_loot_totallines').after(
          $('<div />', {id: 'lootparser_loot_totalexp'}).text('Experience points received on this log: ' + lootparser_numcs(exp_got.val))
        );
      }
      //contents table
      lootparser_loot_process_contents_html(got_stats, got_stats_rc, monsters_list, monsters);
      //upload all
      if (got_stats || got_stats_rc || got_kills || got_kills_rc) {
        if (mw.config.get('wgUserName') !== null && mw.config.get('wgUserName') !== '' && $.inArray('autoconfirmed', mw.config.get('wgUserGroups')) !== -1) {
          lootparser_loot_process_uploadall_html();
        }
      }
      //stats
      if (got_stats) {
        lootparser_loot_process_stats_html(ins_tmp, false);
      }
      //stats reward chest
      if (got_stats_rc) {
        lootparser_loot_process_stats_html(ins_rc_tmp, true);
      }
      //kills
      if (got_kills || got_kills_rc) {
        lootparser_loot_process_kills_html(monsters, monsters_list, loot_tem, loot_tem_rc, loot_exp, loot_exp_list, loot_exp_rc, loot_exp_rc_list);
        if (lootparser_sort_mode !== 'name') { lootparser_sort_entries(lootparser_sort_mode); }
      }
      $('a.lootparser_loot_up').click(function () {
        $('html, body').scrollTop($('#lootparser_loot_main2').offset().top - 10);
        return false;
      });
      lootparser_selection_changed();
      //totals of the log
      for (x in monsters.killed) { if (monsters.killed.hasOwnProperty(x)) { kills_n++; kills_total += monsters.killed[x]; rc_total += monsters.reward_chest[x] || 0; } }
    }
    //execution time counter
    enddate = new Date(); endtime = enddate.getTime();
    totaltime = Math.round((endtime - starttime) * 1000);
    $('#lootparser_loot_totallines').html(
      'Analysed <b>' + lootparser_numcs(totallines) + '</b> line' + (totallines === 1 ? '' : 's') + ' in ' + (totaltime / 1000000) + ' seconds' +
      (kills_n ? ': <b>' + lootparser_numcs(kills_n) + '</b> creature' + (kills_n === 1 ? '' : 's') + ', <b>' + lootparser_numcs(kills_total) + '</b> kill' + (kills_total === 1 ? '' : 's') +
        (rc_total ? ', <b>' + lootparser_numcs(rc_total) + '</b> reward chest' + (rc_total === 1 ? '' : 's') : '') : '') + '.'
    );
  },

  //styles of the parser, added to the page once. Colours follow the wiki theme (light or dark) when it defines them.
  lootparser_add_css = function () {
    if (document.getElementById('lootparser_css')) { return; }
    var css = [
      '.lp-panel{--lp-bg:var(--theme-page-background-color,#fff);--lp-bg2:var(--theme-page-background-color--secondary,#f2f4f6);',
      '--lp-ink:var(--theme-page-text-color,#1f2a33);--lp-muted:var(--theme-page-text-mix-color,#5d6873);--lp-line:var(--theme-border-color,#cbd3da);',
      '--lp-accent:var(--theme-link-color,#2a64a0);--lp-on-accent:var(--theme-link-label-color,#fff);--lp-ok:var(--theme-success-color,#2e7d32);',
      '--lp-bad:var(--theme-alert-color,#c0392b);--lp-warn:var(--theme-warning-color,#b26a00);--lp-gold:#c8962a;',
      'color:var(--lp-ink);background:var(--lp-bg);border:1px solid var(--lp-line);border-radius:4px;padding:12px 16px;margin:0 0 12px;line-height:1.45}',
      '.lp-panel *,.lp-panel *::before,.lp-panel *::after{box-sizing:border-box}',
      '.lp-panel a{color:var(--lp-accent)}',
      '.lp-title{font-size:1.2em;font-weight:700;margin:0 0 6px;padding-bottom:4px;border-bottom:1px solid var(--lp-line)}',
      '.lp-intro{margin:0 0 10px;max-width:78ch}',
      '.lp-panel textarea{display:block;width:100%;font-family:Consolas,"Liberation Mono",Menlo,monospace;font-size:12.5px;line-height:1.4;',
      'color:var(--lp-ink);background:var(--lp-bg2);border:1px solid var(--lp-line);border-radius:3px;padding:6px 8px;resize:vertical}',
      '.lp-row{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;margin:10px 0 0}',
      '.lp-btn{font:inherit;font-size:13px;font-weight:600;line-height:1.2;padding:6px 12px;border-radius:3px;border:1px solid var(--lp-accent);',
      'background:var(--lp-bg);color:var(--lp-accent);cursor:pointer}',
      '.lp-btn:hover{background:var(--lp-bg2)}',
      '.lp-btn-primary,.lp-btn-primary:hover{background:var(--lp-accent);color:var(--lp-on-accent)}',
      '.lp-btn-primary:hover{filter:brightness(1.12)}',
      '.lp-btn-quiet{border-color:var(--lp-line);color:var(--lp-ink);font-weight:500;padding:4px 10px}',
      '.lp-btn:disabled{opacity:.45;cursor:default;filter:none}',
      '.lp-panel .lp-btn:focus-visible,.lp-panel select:focus-visible,.lp-panel input:focus-visible,.lp-panel textarea:focus-visible,.lp-panel a:focus-visible{outline:2px solid var(--lp-accent);outline-offset:2px}',
      '.lp-muted{color:var(--lp-muted);font-size:.9em}',
      '.lp-version{color:var(--lp-muted);font-size:.8em;margin-left:auto}',
      '.lp-panel select,.lp-panel input[type=search]{font:inherit;padding:4px 8px;border:1px solid var(--lp-line);border-radius:3px;background:var(--lp-bg);color:var(--lp-ink)}',
      '.lp-summary{margin:12px 0 0}',
      '.lp-upload{border:1px solid var(--lp-line);border-left:4px solid var(--lp-accent);border-radius:3px;background:var(--lp-bg2);padding:4px 12px 10px;margin:12px 0}',
      '.lp-upload:empty{display:none}',
      '.lp-upload.lp-running{border-left-color:var(--lp-gold)}.lp-upload.lp-all-ok{border-left-color:var(--lp-ok)}.lp-upload.lp-some-failed{border-left-color:var(--lp-bad)}',
      '.lp-bar{height:6px;background:var(--lp-line);border-radius:3px;overflow:hidden;margin:10px 0 6px}',
      '.lp-bar>div{height:100%;width:0;background:var(--lp-gold);transition:width .4s ease}',
      '.lp-all-ok .lp-bar>div{background:var(--lp-ok)}',
      '.lp-status{margin-top:6px}.lp-status:empty{display:none}',
      '.lp-status-main{font-weight:700}',
      '.lp-status-sub{color:var(--lp-muted);font-size:.9em;margin-top:2px;max-width:78ch}',
      '.lp-status-detail{margin-top:4px}.lp-status-detail.lp-problem{color:var(--lp-warn);font-weight:600}',
      '.lp-failed-list{margin-top:8px;max-height:13em;overflow:auto;font-size:.9em}',
      '.lp-failed-list ul{margin:2px 0 0 1.3em;padding:0}.lp-failed-list li{margin:2px 0}.lp-failed-list li.lp-unsure{color:var(--lp-warn)}',
      '.lp-toolbar{display:flex;flex-wrap:wrap;align-items:center;gap:8px 18px;margin:16px 0 8px}',
      '.lp-field{display:inline-flex;align-items:center;gap:6px}.lp-field label{font-weight:600}',
      '.lp-index{border:1px solid var(--lp-line);border-radius:3px;padding:8px 12px 10px;margin:0 0 16px}',
      '.lp-index-head{font-weight:700;margin-bottom:6px}',
      '.lp-index ul{list-style:none;margin:0;padding:0}',
      '.lp-index ul.lp-index-fixed{margin-bottom:6px}',
      '.lp-index-list{column-width:15em;column-gap:24px;max-height:26em;overflow:auto}',
      '.lp-index li{position:relative;display:flex;align-items:baseline;gap:8px;margin:0;padding:2px 0 5px 14px;break-inside:avoid;-webkit-column-break-inside:avoid}',
      '.lp-index li::before{content:"";position:absolute;left:0;top:.6em;width:7px;height:7px;border-radius:50%;background:var(--lp-line)}',
      '.lp-index li a{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
      '.lp-index-n{font-variant-numeric:tabular-nums;color:var(--lp-muted);font-size:.9em}',
      '.lp-index-bar{position:absolute;left:14px;bottom:1px;height:3px;border-radius:2px;background:var(--lp-gold);max-width:calc(100% - 14px)}',
      '.lp-index li.lp-busy::before{background:var(--lp-gold)}.lp-index li.lp-done::before{background:var(--lp-ok)}',
      '.lp-index li.lp-failed::before{background:var(--lp-bad)}.lp-index li.lp-failed a{color:var(--lp-bad)}',
      '.lp-hidden{display:none!important}',
      '.lp-entry{position:relative;border-top:1px solid var(--lp-line);border-left:4px solid transparent;padding:12px 0 14px 12px}',
      '.lp-entry.lp-busy{border-left-color:var(--lp-gold)}.lp-entry.lp-done{border-left-color:var(--lp-ok)}.lp-entry.lp-failed{border-left-color:var(--lp-bad)}',
      '.lp-anchor{position:absolute;top:-70px}',
      '.lp-entry-head{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px 16px}',
      '.lp-entry-title{display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 12px}',
      '.lp-entry-name{font-size:1.12em;font-weight:700}',
      '.lp-kills{color:var(--lp-muted);font-variant-numeric:tabular-nums}.lp-kills b{color:var(--lp-ink)}',
      '.lp-state{font-size:.85em;font-weight:700}',
      '.lp-busy .lp-state{color:var(--lp-gold)}.lp-done .lp-state{color:var(--lp-ok)}.lp-failed .lp-state{color:var(--lp-bad)}',
      '.lp-controls{display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px}',
      '.lp-include{display:inline-flex;align-items:center;gap:6px;font-size:.92em;cursor:pointer}',
      '.lp-entry-tools{display:flex;flex-wrap:wrap;align-items:center;gap:6px 14px;margin:6px 0 8px;font-size:.92em}',
      '.lp-top{margin-left:auto}',
      '.lp-drops{column-width:14em;column-gap:24px;font-size:.9em;margin:0 0 8px;padding:6px 10px;background:var(--lp-bg2);border-radius:3px}',
      '.lp-drops div{break-inside:avoid}.lp-drops .lp-drops-head{font-weight:700;margin-top:4px}',
      '.lp-markup{position:relative}',
      '.lp-overlay{position:absolute;top:0;right:0;bottom:0;left:0;z-index:1;border-radius:3px;background:#18222c;color:#fff;text-align:center;padding:1.6em 12px 10px;overflow:hidden}',
      '.lp-overlay p{margin:0;font-size:1.35em;font-weight:700}',
      '.lp-overlay .lp-hint{display:block;font-size:.62em;font-weight:400;margin-top:8px;opacity:.85}',
      '.lp-overlay.lp-ok{cursor:pointer;background:var(--lp-bg2);color:var(--lp-ok);border:1px solid var(--lp-line)}.lp-overlay.lp-ok .lp-spinner{display:none}',
      '.lp-overlay.lp-ok .lp-hint{color:var(--lp-muted);opacity:1}',
      '.lp-spinner{position:relative;width:140px;height:4px;margin:16px auto 0;border-radius:2px;background:rgba(255,255,255,.2);overflow:hidden}',
      '.lp-spinner::after{content:"";position:absolute;top:0;left:-40%;width:40%;height:100%;background:var(--lp-gold);animation:lp-slide 1.2s ease-in-out infinite}',
      '@keyframes lp-slide{to{left:100%}}',
      '.lootparser_upload_s{margin:12px auto 0;max-width:60ch;font-size:12px;font-weight:600;line-height:1.3}',
      '.lp-merge{display:grid;grid-template-columns:1fr 1fr;gap:12px}.lp-merge label{display:block;font-weight:700;margin-bottom:4px}',
      '@media (max-width:640px){.lp-merge{grid-template-columns:1fr}.lp-panel{padding:10px}.lp-top{margin-left:0}}',
      '@media (prefers-reduced-motion:reduce){.lp-spinner::after{animation:none;left:30%}.lp-bar>div{transition:none}}'
    ].join('\n');
    $('<style />', {id: 'lootparser_css', type: 'text/css'}).text(css).appendTo('head');
  },
  lootparser_add_process = function () {
    //start execution time counter
    var starttime = $.now(), endtime,
    //end execution time counter
    tmp = lootparser_add($('#lootparser_add_log1').val(), $('#lootparser_add_log2').val())[0];
    $('#lootparser_add_results').val(!tmp ? '' : tmp);
    //start execution time counter
    endtime = $.now();
    $('#lootparser_add_totaltime').html('Calculation made in ' + ((endtime - starttime) / 1000) + ' seconds');
    //end execution time counter
  },
  lootparser_add_init = function () {
    $('#lootparser_add').addClass('lp-panel').append(
      $('<div></div>', {id: 'lootparser_add_main1'}).css('display', 'none').html(
        '<div class="lp-title">Loot Merger</div>' +
        '<p class="lp-intro">Use this to merge or sort statistics. To merge, paste the old statistics on the left and the ones to add on the right. ' +
        'To sort, leave the left box empty and paste the statistics on the right. Only one statistics table is read from "New statistics".</p>' +
        '<div class="lp-merge">' +
        '<div><label for="lootparser_add_log1">Old statistics</label><textarea id="lootparser_add_log1" rows="12" cols="50"></textarea></div>' +
        '<div><label for="lootparser_add_log2">New statistics</label><textarea id="lootparser_add_log2" rows="12" cols="50"></textarea></div>' +
        '</div>' +
        '<div class="lp-row">' +
        '<input id="lootparser_add_bp" type="button" value="Process" class="lp-btn lp-btn-primary" />' +
        '<input id="lootparser_add_bc" type="button" value="Clear" class="lp-btn lp-btn-quiet" />' +
        '</div>'
      ),
      $('<div></div>', {id: 'lootparser_add_main2'}).css('display', 'none').html(
        '<div class="lp-row" style="margin-top: 0;"><input id="lootparser_add_bb" type="button" value="Go back to the form" class="lp-btn lp-btn-quiet" /></div>' +
        '<div class="lp-row"><textarea id="lootparser_add_results" rows="12" cols="60"></textarea></div>' +
        '<div id="lootparser_add_totaltime" class="lp-muted lp-row"></div>'
      )
    );
    $('#lootparser_add_bb').click(function () { $('#lootparser_add_main2').hide(); $('#lootparser_add_main1').show(); });
    $('#lootparser_add_bc').click(function () { $('#lootparser_add_log1, #lootparser_add_log2, #lootparser_add_results').val(''); });
    $('#lootparser_add_bp').click(function () { $('#lootparser_add_main1').hide(); $('#lootparser_add_main2').show(); lootparser_add_process(); });
    $('#lootparser_add_main1').show();
  },
  lootparser_go_back_to_form = function () {
    $('#lootparser_loot_main2').hide();
    $('#lootparser_loot_main1').show();
    $('#lootparser_loot_log').val('');
    $('#lootparser_use_version').val(current_tibia_version);
  },
  lootparser_loot_init = function () {
    var tmp = '', x, version_text = 'Script version ' + lootparser_script_version;
    for (x in lootparser_tibia_versions) { if (lootparser_tibia_versions.hasOwnProperty(x)) {
      tmp += '<option value="' + x + '"' +
      (current_tibia_version === x ? ' selected="selected"' : '') +
      '>' + lootparser_tibia_versions[x] + '</option>';
    } }
    if (lootparser_pref('sort') === 'kills_desc' || lootparser_pref('sort') === 'kills_asc') { lootparser_sort_mode = lootparser_pref('sort'); }
    $('#lootparser_loot').addClass('lp-panel').append(
      $('<div></div>', {id: 'lootparser_loot_main1'}).css('display', 'none').html(
        '<div class="lp-title">Log Analyzer/Uploader</div>' +
        '<p class="lp-intro">This page analyses your Server Log or Loot Channel and shows the creatures you killed and their loot. ' +
        'If you are logged in, it can also upload the statistics for you: there is nothing to count or edit by hand.</p>' +
        '<label for="lootparser_loot_log" class="lp-status-main">Paste the Server Log or Loot Channel here:</label>' +
        '<textarea id="lootparser_loot_log" rows="12" cols="60"></textarea>' +
        '<div class="lp-row">' +
        '<input id="lootparser_loot_bp" type="button" value="Process" class="lp-btn lp-btn-primary" />' +
        '<input id="lootparser_loot_bc" type="button" value="Clear" class="lp-btn lp-btn-quiet" />' +
        '<span class="lp-field"><label for="lootparser_use_version">Version</label><select id="lootparser_use_version" size="1">' +
        tmp +
        '</select></span><span class="lp-muted">Don\'t change this unless you are absolutely sure.</span>' +
        '<span class="lp-version">' + version_text + '</span>' +
        '</div>'
      ),
      $('<div></div>', {id: 'lootparser_loot_main2'}).css('display', 'none').html(
        '<div class="lp-row" style="margin-top: 0;">' +
        '<input id="lootparser_loot_bb" type="button" value="Go back to the form" class="lp-btn lp-btn-quiet" />' +
        '<span class="lp-version">' + version_text + '</span></div>' +
        '<div class="lp-summary"><div id="lootparser_loot_totallines"></div></div>' +
        '<div id="lootparser_upload_all_td" class="lp-upload"></div>' +
        '<div id="lootparser_loot_results"></div>'
      )
    );
    $('#lootparser_loot_bb').click(function () { lootparser_go_back_to_form(); });
    $('#lootparser_loot_bc').click(function () { $('#lootparser_loot_log').val(''); });
    $('#lootparser_loot_bp').click(function () { lootparser_loot_process(); });
    //results page controls (they are created again for every log, so the events are handled here)
    $('#lootparser_loot')
    .on('change', '#lootparser_sort', function () {
      lootparser_pref('sort', $(this).val());
      lootparser_sort_entries($(this).val());
    })
    .on('input', '#lootparser_filter', function () { lootparser_filter_entries($(this).val()); })
    .on('change', 'input:checkbox', lootparser_selection_changed)
    .on('click', '#lootparser_select_all', function () { lootparser_select_shown(true); })
    .on('click', '#lootparser_select_none', function () { lootparser_select_shown(false); });
    $('#lootparser_loot_main1').show();
  };
  //end of Code used for Loot_Statistics

  //hide bar and show loot parser
  lootparser_add_css();
  lootparser_add_init();
  $('#lootparser_add_img').hide();
  $('#lootparser_add').show();
  lootparser_loot_init();
  $('#lootparser_loot_img').hide();
  $('#lootparser_loot').show();

}());