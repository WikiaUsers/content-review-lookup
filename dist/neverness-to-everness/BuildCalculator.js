(function($, mw) {
    'use strict';
    mw.hook('wikipage.content').add(function($content) {
    var $root = ($content || $(document)).find('#char-build-calculator');
    if (!$root.length || $root.data('nte-init')) return;
    $root.data('nte-init', true);

    var HiddenCharacters = {};
    var HiddenArcs = {};

    var CharNameMap = {
        "Female": "Esper Zero", "Sagiri": "Sakiri", "Nanally": "Nanally",
        "Mint": "Mint", "Adler": "Adler", "Lacrimosa": "Lacrimosa",
        "Skia": "Skia", "Fadia": "Fadia", "Cang": "Baicang",
        "Haniel": "Haniel", "Hathor": "Hathor", "Jin": "Hotori",
        "Kuhara": "Jiuyuan", "daffodill": "Daffodill", "Edgar": "Edgar",
        "Chiichan": "Chiz", "mitsuki": "Aurelia", "chaos": "Chaos",
        "shinku": "Shinku", "oneiroi": "Iroi", "radio": "Linko",
        "zankou": "Zankou", "Akane": "Akane Rin", "blackbird": "Blackbird",
        "Exe": "Exe", "elyms": "Elyms"
    };
    var CharElementMap = {
        "Female": "Cosmos", "Jin": "Cosmos", "Chiichan": "Cosmos", "elyms": "Cosmos",
        "radio": "Anima", "Sagiri": "Anima", "Nanally": "Anima", "Kuhara": "Anima", "Fadia": "Anima",
        "Lacrimosa": "Chaos", "daffodill": "Chaos", "blackbird": "Chaos", "zankou": "Chaos",
        "chaos": "Lakshana", "shinku": "Lakshana", "Cang": "Lakshana", "Adler": "Lakshana",
        "mitsuki": "Psyche", "oneiroi": "Psyche", "Haniel": "Psyche",
        "Mint": "Incantation", "Skia": "Incantation", "Hathor": "Incantation", "Edgar": "Incantation",
        "Akane": "Mental", "Exe": "Mental"
    };

    var CharAwakenIdMap = {
        "Sagiri": "1003", "Lacrimosa": "1004", "Skia": "1008",
        "Nanally": "1010", "Mint": "1019", "Haniel": "1020",
        "Edgar": "1021", "Cang": "1023", "Hathor": "1025",
        "Adler": "1033", "zankou": "1036", "Fadia": "1039",
        "blackbird": "1042", "Female": "1051", "Jin": "1052",
        "daffodill": "1054", "Kuhara": "1055", "Akane": "1057",
        "mitsuki": "1070", "chaos": "1071", "radio": "1072",
        "Chiichan": "1073", "Exe": "1074", "oneiroi": "1075",
        "shinku": "1076", "elyms": "1090"
    };

    var CharPlanIdMap = $.extend({}, CharAwakenIdMap);
    var SlotsEffectMap = {
        "Female": { prop: "AtkUp", val: 0.10, label: "+10% ATK" },
        "Mint": { prop: "CritBase", val: 0.075, label: "+7.5% CRIT Rate" },
        "Sagiri": { prop: "DamageUpIncantationBase", val: 0.09, label: "+9% Incantation DMG" },
        "Nanally": { prop: "CritBase", val: 0.06, label: "+6% CRIT Rate" },
        "Adler": { prop: "DefUp", val: 0.12, label: "+12% DEF" },
        "Fadia": { prop: "HPMaxUp", val: 0.06, label: "+6% HP" },
        "Lacrimosa": { prop: "DamageUpChaosBase", val: 0.10, label: "+10% Chaos DMG" },
        "Skia": { prop: "AtkUp", val: 0.10, label: "+10% ATK" },
        "Jin": { prop: "DamageUpCosmosBase", val: 0.10, label: "+10% Cosmos DMG" },
        "Hathor": { prop: "AtkUp", val: 0.10, label: "+10% ATK" },
        "Haniel": { prop: "AtkUp", val: 0.10, label: "+10% ATK" },
        "Cang": { prop: "CritBase", val: 0.075, label: "+7.5% CRIT Rate" },
        "Kuhara": { prop: "CritBase", val: 0.06, label: "+6% CRIT Rate" },
        "Edgar": { prop: "HPMaxUp", val: 0.10, label: "+10% HP" },
        "daffodill": { prop: "DamageUpChaosBase", val: 0.10, label: "+10% Chaos DMG" },
        "Chiichan": { prop: "DamageUpCosmosBase", val: 0.10, label: "+10% Cosmos DMG" },
        "mitsuki": { prop: "AtkUp", val: 0.10, label: "+10% ATK" },
        "chaos": { prop: "CritDamageBase", val: 0.16, label: "+16% CRIT DMG" },
        "shinku": { prop: "CritDamageBase", val: 0.16, label: "+16% CRIT DMG" },
        "oneiroi": { prop: "AtkUp", val: 0.10, label: "+10% ATK" },
        "zankou": { prop: "CritDamageBase", val: 0.16, label: "+16% CRIT DMG" },
        "radio": { prop: "CritBase", val: 0.08, label: "+8% CRIT Rate" },
        "blackbird": { prop: "CritBase", val: 0.08, label: "+8% CRIT Rate" },
        "Akane": { prop: "AtkUp", val: 0.10, label: "+10% ATK" },
        "elyms": { prop: "CritBase", val: 0.08, label: "+8% CRIT Rate" },
        "Exe": { prop: "CritBase", val: 0.08, label: "+8% CRIT Rate" }
    };
    var BondBonusMap = {
        "Female": null,
        "Sagiri": { prop: "AtkUp", val: 0.05, label: "+5% ATK" },
        "Skia": { prop: "AtkUp", val: 0.05, label: "+5% ATK" },
        "Mint": { prop: "AtkUp", val: 0.05, label: "+5% ATK" },
        "Haniel": { prop: "AtkUp", val: 0.05, label: "+5% ATK" },
        "mitsuki": { prop: "AtkUp", val: 0.05, label: "+5% ATK" },
        "oneiroi": { prop: "AtkUp", val: 0.05, label: "+5% ATK" },
        "elyms": { prop: "AtkUp", val: 0.05, label: "+5% ATK" },
        "Chiichan": { prop: "AtkUp", val: 0.05, label: "+5% ATK" },
        "daffodill": { prop: "AtkUp", val: 0.05, label: "+5% ATK" },
        "Kuhara": { prop: "AtkUp", val: 0.05, label: "+5% ATK" },
        "Lacrimosa": { prop: "CritBase", val: 0.04, label: "+4% CRIT Rate" },
        "Nanally": { prop: "CritBase", val: 0.04, label: "+4% CRIT Rate" },
        "Cang": { prop: "CritBase", val: 0.04, label: "+4% CRIT Rate" },
        "Hathor": { prop: "CritBase", val: 0.04, label: "+4% CRIT Rate" },
        "zankou": { prop: "CritBase", val: 0.04, label: "+4% CRIT Rate" },
        "blackbird": { prop: "CritBase", val: 0.04, label: "+4% CRIT Rate" },
        "chaos": { prop: "CritBase", val: 0.04, label: "+4% CRIT Rate" },
        "radio": { prop: "CritBase", val: 0.04, label: "+4% CRIT Rate" },
        "shinku": { prop: "CritBase", val: 0.04, label: "+4% CRIT Rate" },
        "Jin": { prop: "CritBase", val: 0.04, label: "+4% CRIT Rate" },
        "Akane": { prop: "CritDamageBase", val: 0.08, label: "+8% CRIT DMG" },
        "Exe": { prop: "CritDamageBase", val: 0.08, label: "+8% CRIT DMG" },
        "Adler": { prop: "DefUp", val: 0.08, label: "+8% DEF" },
        "Edgar": { prop: "HPMaxUp", val: 0.05, label: "+5% HP" },
        "Fadia": { prop: "HPMaxUp", val: 0.05, label: "+5% HP" }
    };
    var AwakenNamesEN = {
        "Female": ["Blooming Gaze", "Finding the Calling", "Anomalies Record", "Undecided Factors", "Theopneustos", "Deceptive Liberation"],
        "Adler": ["Form", "Sensation", "Perception", "Formation", "Discernment", "All Forms Are Void"],
        "Akane": ["After-School Tabs", "Capo On", "Shade Capsules", "Headphone Static", "Rehearsal Click", "Front-Row Supernova"],
        "blackbird": ["Renegade", "Wayward Chronicle", "Blind Spot", "Bad Seed", "Revenant", "Mortal Coil"],
        "Cang": ["Yo, Captain!", "Soul Caller", "Curses Spoken Into Being", "Or Perhaps Blessings", "In Honor of Moonlight", "White Aspect"],
        "chaos": ["Piercing Insight", "Charge / Sin", "Emberflare", "Drowning Tide", "Voidgaze", "False Origin"],
        "Chiichan": ["Sun, Sun… speak to me!", "Fireworks in Silence", "If There Were No Rainy Days", "To Riceball, Bandage, Fons", "Blank Diary Pages", "Thirty-Three Days"],
        "daffodill": ["Eye", "Mechanical March", "Assembly of Creations", "In Concealment", "Perfect Truth", "Bloom in the Lake"],
        "Edgar": ["Anomaly-Loving Observer", "Intern Anomaly Hunter", "One of the Eibon Detectives", "Skilled Strategist", "Guardian of the Antique Shop's Light", "Visitor from Planet Curiosity"],
        "Fadia": ["Apostate", "Instinct", "Curser of Blessings", "Breaker of Taboos", "Survivor of Death", "Bringer of Love and Death"],
        "Haniel": ["New here! Genius transfer student reporting in!", "Legendary! The g'old back row window seat!", "Assemble! The hero team is formed!", "Seaside! Beach episode!", "Crisis! Shattering trust!", "Finale! For the coming dawn!"],
        "Hathor": ["Elite Courier", "Thorn Dominion", "Lost Wings", "Engine Resonance", "Regular Sandwich", "Daily Life Walkthrough"],
        "Jin": ["Flourish", "Distant Memories", "Momentary Gaze", "Scattered Relics", "All-Seeing", "Time Takes Away"]
    };
    $.extend(AwakenNamesEN, {
        "Kuhara": ["To Know, To Balance", "Intel Turns Into Blades", "Advantage Established", "Strike to Kill", "Intel Superiority", "Know Every Secret"],
        "Lacrimosa": ["Morning Spell", "Rise and Shine", "Molten Ice Cream", "Almighty Lord of Tomatoes", "Tempered Glass Judgment", "Clock Out Clemency"],
        "radio": ["All Frequencies Live", "Friendly Haunting", "Across the Airwaves", "Starlit Whispers", "Love, Loud and Clear", "The World Answers"],
        "Mint": ["Task Force Operation", "Re-examination", "Attendance Bonus", "Lunch Break", "First Instinct", "Elite Member"],
        "mitsuki": ["Futuristic Prelude", "Unique Melody", "Trio Rest", "Staff Gap", "Simple Melody", "Bygone Fugue"],
        "Nanally": ["Gang Formation", "Second Member", "Call Me the Boss", "Not a Troublemaker", "Followers Everywhere", "Because We're Family"],
        "oneiroi": ["Iterated Prisoner's Dilemma", "Strategy: Tit for Tat", "Trait: Cooperative", "Trait: Retaliatory", "Trait: Transparent", "Trait: Forgiving"],
        "Sagiri": ["Diffusive Haze", "Dextrous Separation", "Adhesive Grip", "Wishful Reliance", "Sensory Collapse", "Gluttonous Dissolution"],
        "shinku": ["Rain-Lashed Alley", "Pre-Dawn Training Grounds", "Sunset Beach", "Snowfall Slope", "Room of Laughter", "Dragon's Treasure"],
        "Skia": ["Process of Elimination", "Law and Order", "Solution", "Resolution", "Social Contract", "Unbothered Appearance"],
        "zankou": ["Eyes of Abyss", "Abyssal Kiss", "Kiss in a Nightmare", "Nightmare Bloom", "Bloom in Blood", "Blood Stained Eyes"],
        "elyms": ["404: Island Out of Reach", "200: Nodes Connected", "504: Gateway Timeout", "302: Wish Redirected", "304: Nothing Has Changed", "301: Moved Permanently"]
    });
    var ResonanceNamesEN = {
        "Female":    { r1: "Discern (+1 Basic/Skill/Ult Lv)", r2: "Zero Display (Max Resonance Awakening)" },
        "Adler":     { r1: "Cleanse (+1 Basic/Skill/Ult Lv)", r2: "Enlightened Guardian (Max Resonance Awakening)" },
        "Akane":     { r1: "Diatonic (+1 Basic/Skill/Ult Lv)", r2: "Polyphony (Max Resonance Awakening)" },
        "blackbird": { r1: "Atonement Unveiled (+1 Basic/Skill/Ult Lv)", r2: "When the Stars Mourn (Max Resonance Awakening)" },
        "Cang":      { r1: "Earth Sequence (+1 Basic/Skill/Ult Lv)", r2: "Remained (Max Resonance Awakening)" },
        "chaos":     { r1: "Justice / Truth (+1 Basic/Skill/Ult Lv)", r2: "Light / Daybreak (Max Resonance Awakening)" },
        "Chiichan":  { r1: "Friends and Family (+1 Basic/Skill/Ult Lv)", r2: "Homecoming (Max Resonance Awakening)" },
        "daffodill": { r1: "Covert Operation (+1 Basic/Skill/Ult Lv)", r2: "Sunlight and Sanctuary (Max Resonance Awakening)" },
        "Edgar":     { r1: "Pursuit of Knowledge (+1 Basic/Skill/Ult Lv)", r2: "Keen Insight (Max Resonance Awakening)" },
        "Fadia":     { r1: "The Disrespecting Saint (+1 Basic/Skill/Ult Lv)", r2: "The Unified Saint (Max Resonance Awakening)" },
        "Haniel":    { r1: "Prequel (+1 Basic/Skill/Ult Lv)", r2: "Sequel (Max Resonance Awakening)" },
        "Hathor":    { r1: "Doubled Capacity (+1 Basic/Skill/Ult Lv)", r2: "Unhindered Passage (Max Resonance Awakening)" },
        "Jin":       { r1: "Eternity Shattered (+1 Basic/Skill/Ult Lv)", r2: "The Ultimate Treasure of Clear Understanding (Max Resonance Awakening)" },
        "Kuhara":    { r1: "The Moment Intel Lands (+1 Basic/Skill/Ult Lv)", r2: "Marked Prey (Max Resonance Awakening)" },
        "Lacrimosa": { r1: "The Heart's Drowsy Flames (+1 Basic/Skill/Ult Lv)", r2: "Lullaby (Max Resonance Awakening)" },
        "radio":     { r1: "Shared Pulse (+1 Skill/Ult/Support Lv)", r2: "Perfect Reception (Max Resonance Awakening)" },
        "Mint":      { r1: "Minty Bubble Tea (+1 Basic/Skill/Ult Lv)", r2: "Fluffy Mousse (Max Resonance Awakening)" },
        "mitsuki":   { r1: "Universal Harmony (+1 Basic/Skill/Ult Lv)", r2: "Shared Melody (Max Resonance Awakening)" },
        "Nanally":   { r1: "Colucci Secrets - Part 1 (+1 Basic/Skill/Ult Lv)", r2: "Colucci Secrets - Part 2 (Max Resonance Awakening)" },
        "oneiroi":   { r1: "Primate Among All Things (+1 Basic/Skill/Ult Lv)", r2: "Self-Proclaimed Crown of Creation (Max Resonance Awakening)" },
        "Sagiri":    { r1: "Insatiable Appetite (+1 Basic/Skill/Ult Lv)", r2: "Fog Penetration (Max Resonance Awakening)" },
        "shinku":    { r1: "Awakened Resolve (+1 Basic/Skill/Ult Lv)", r2: "Crimson Hero (Max Resonance Awakening)" },
        "Skia":      { r1: "Cubical Survival Manual (+1 Basic/Skill/Ult Lv)", r2: "Employee of the Month (Max Resonance Awakening)" },
        "zankou":    { r1: "Scarlet Feast (+1 Basic/Skill/Ult Lv)", r2: "Venom Flame (Max Resonance Awakening)" },
        "elyms":     { r1: "For Auld Lang Syne, My Dear (+1 Basic/Skill/Ult Lv & instant Strong Connection)", r2: "Until Next Time, New Friend (+12% Team All RES Ignore & bonus Goodbye hit)" }
    };
    var EsperPassivesMap = {
        "Female": {
            p1: { name: "Anomaly Perception", desc: "Restores HP equal to 50% Base ATK on Ult Energy gain" },
            p2: { name: "Theopneustos", desc: "+25% Divide by Zero (Ultimate) DMG", ultDmg: 0.25 }
        },
        "Sagiri": {
            p1: { name: "Can I Eat This?", desc: "+25% DoT taken per DoT effect (Max +100%)" },
            p2: { name: "Impish Trick", desc: "-10% Enemy DEF on Airborne/Suppress (20s)", defIgnore: 0.10, inCombat: true }
        },
        "Lacrimosa": {
            p1: { name: "Tomato Banquet", desc: "400% ATK bonus hit on Broken Discord" },
            p2: { name: "Sleep In", desc: "+1 Morning Tomato charge after 5 Basic Attacks" }
        },
        "Mint": {
            p1: { name: "Transform! Super Mint!", desc: "Expands Vita Pistils AoE radius" },
            p2: { name: "Bingo! We're Done Here!", desc: "+20% DEF & +30% Interruption RES on-field", stats: { DefUp: 0.20 } }
        },
        "Adler": {
            p1: { name: "Temperance", desc: "-20% Enemy ATK / -10% RES / +10% Break", resIgnore: 0.10, inCombat: true },
            p2: { name: "Righteous Heart", desc: "+20% DEF", stats: { DefUp: 0.20 } }
        },
        "Cang": {
            p1: { name: "Moderate Mischief", desc: "Re-applies Scorch on Power Word" },
            p2: { name: "Moderate Working", desc: "+20% ATK & ETD-4 Co-op attacks", stats: { AtkUp: 0.20 } }
        }
    };
    $.extend(EsperPassivesMap, {
        "Fadia": {
            p1: { name: "Furnace of Guilt", desc: "Drains enemy Max HP & boosts team Max HP" },
            p2: { name: "Denial and Plunder", desc: "+10% Team Max HP", stats: { HPMaxUp: 0.10 } }
        },
        "Jin": {
            p1: { name: "Ghost Orchid Crest", desc: "Vita Buds keep attacking during Time Stop" },
            p2: { name: "All Treasures Under Heaven", desc: "+100% World's Tide Finisher DMG Ratio" }
        },
        "Skia": {
            p1: { name: "Suppression", desc: "Inflicts extra Remora on Fang Thrust lock" },
            p2: { name: "Apprehension", desc: "+10% Fang Thrust DMG after The Pack (15s)", dmgBonus: 0.10, inCombat: true }
        },
        "Hathor": {
            p1: { name: "Delay Warning", desc: "+10% CRIT Rate vs. Remora targets (12s)", stats: { CritBase: 0.10 }, inCombat: true },
            p2: { name: "Efficiency Boost", desc: "+1 Express Delivery Power stack on defeat" }
        },
        "daffodill": {
            p1: { name: "Blade Draw", desc: "-10% to -20% Enemy Break Cap" },
            p2: { name: "Cicada Shell", desc: "+80% Phantom Step DMG" }
        },
        "Chiichan": {
            p1: { name: "Hanahaki Disease", desc: "+4 Ultimate Energy gained on-field" },
            p2: { name: "Hoarding", desc: "+20% Charge Efficiency on-field", stats: { ChargeGetEfficiencyBase: 0.20 } }
        },
        "oneiroi": {
            p1: { name: "Mirror Image", desc: "Spawns Vita Bud Copy (20 Copied Pistils)" },
            p2: { name: "Sympathetic Nerves", desc: "+5% Team DEF Ignore after healing (20s)", defIgnore: 0.05, inCombat: true }
        }
    });
    $.extend(EsperPassivesMap, {
        "shinku": {
            p1: { name: "Lone Stride", desc: "+5% ATK/stack (Max +50% ATK) & 400% AoE", stats: { AtkUp: 0.50 }, inCombat: true },
            p2: { name: "Wrathscale", desc: "+50% Ultimate DMG vs. non-Boss targets" }
        },
        "zankou": {
            p1: { name: "Silent Sunset", desc: "Stacks Scorch up to 3 layers & spreads DoTs" },
            p2: { name: "Crimson Reverie", desc: "+100 Cycle Intensity & 100 starting Cycle", stats: { MagBase: 100 } }
        },
        "chaos": {
            p1: { name: "Justice in Time", desc: "800% ATK Lakshana burst when Remora ends" },
            p2: { name: "Prime Target", desc: "+30% DMG vs. Warrant targets", dmgBonus: 0.30, inCombat: true }
        },
        "radio": {
            p1: { name: "Weakness Radar", desc: "+10% Follow-Up DMG taken by Hexed targets", dmgBonus: 0.10, inCombat: true, dpsOnly: true },
            p2: { name: "Precision Tuning", desc: "-8% Enemy Attribute RES on Synced Strike (12s)", resIgnore: 0.08, inCombat: true, dpsOnly: true }
        },
        "blackbird": {
            p1: { name: "Thrushsong", desc: "+30% Stain DMG Bonus (20s) & 20% Nova echo", dmgBonus: 0.30, inCombat: true },
            p2: { name: "Ever Onward", desc: "+20 Malice on Judgment Upon Me" }
        },
        "Akane": {
            p1: { name: "Perfect Pitch", desc: "Reapplies Remora every 3s & 150% ATK bonus DMG" },
            p2: { name: "Starlit Anthem", desc: "+20% ATK for 20s after Sonic Boom", stats: { AtkUp: 0.20 }, inCombat: true }
        },
        "Nanally": {
            p1: { name: "More Than Passionate", desc: "Vita Bud fires 10 Pistils at 1s intervals" },
            p2: { name: "Fair Duel", desc: "Follow-up Anima attack on Esper Cycle DMG" }
        },
        "Haniel": {
            p1: { name: "It's Friendship!", desc: "Drains enemy ATK & boosts team ATK on Nova" },
            p2: { name: "It's Bond!", desc: "Gains Plot Armor stacks on Ensemble" }
        },
        "Edgar": {
            p1: { name: "Gentle Edge", desc: "Grants 120 Ultimate Energy on Support Charge" },
            p2: { name: "Unchanging Warmth", desc: "Grants Key of Truth (+1s Finnegan's Wake)" }
        },
        "Kuhara": {
            p1: { name: "Seize the Moment", desc: "+1 Vita Bud spawned (Max 6 on field)" },
            p2: { name: "Whispers at My Command", desc: "Binds targets & +15% extra Anima settlement" }
        },
        "mitsuki": {
            p1: { name: "Harmonics", desc: "3× 50% ATK Psyche hits when Nova ends" },
            p2: { name: "Crescendo", desc: "+1% ATK/stack on jellyfish hit (Max +10% ATK)", stats: { AtkUp: 0.10 }, inCombat: true }
        },
        "elyms": {
            p1: { name: "Relay Node", desc: "+3.75% Team Cosmos DMG/stack (Max +30%)", stats: { DamageUpCosmosBase: 0.30 }, inCombat: true },
            p2: { name: "Pity System", desc: "+10% CRIT DMG", stats: { CritDamageBase: 0.10 } }
        }
    });
    var ArcNameMap = {
        "fork_Arachne": "Eternal Waltz", "fork_BitGame": "Blow up the Crowd",
        "fork_BlackBook": "Youthful Fantasy", "fork_Butterfly": "Reality Refuge",
        "fork_DemonBlade": "Ravenous Blade", "fork_Door": "The Wrong Gate",
        "fork_elyms": "Echoes on Hold", "fork_exe": "Exe_TBA",
        "fork_GoldRecord": "Voice of the Voyager", "fork_GoldWool": "What's Desired",
        "fork_jingmotingyuan": "Camellia Society", "fork_LunarPhase": "Blushing Mirage",
        "fork_mamen": "Contemplative Cat", "fork_mofeikesi": "Good Boy's Grand Adventure",
        "fork_moon": "Stellar Veil", "fork_Nakupeda": "Your Happiness is Priceless",
        "fork_NestBird": "Tears Beneath the Mask", "fork_PoliceRat": "Hethereau's Keeper",
        "fork_prism": "Far Side of the Moon", "fork_rishi": "Day Off",
        "fork_Rose": "The Last Rose", "fork_TigerTally": "Ready-Ready",
        "fork_Time": "Marching Beyond Time", "fork_twinbirds": "Crime and Punishment",
        "fork_Whale": "Song of the Whale", "fork_worldrain": "The Rain That Shook the World",
        "fork_wushoutieyu": "Raging Flames", "fork_bopu": "Clear Skies (Arc)",
        "fork_Castle": "Call of the Twisted City", "fork_Crowbar": "The Great Thief",
        "fork_jiaojuan": "Cosmos Daze, Wild Reverie", "fork_Kite": "Shiny Days",
        "fork_koinobori": "A Time Will Come", "fork_lingganzhongjiezhe": "Mind Royale",
        "fork_oulaquantao": "Oraora!", "fork_PaperPlane": "Watch Your Heads!",
        "fork_snowman": "The Fools’ Spring", "fork_spider": "Failing You, Heavy in My Heart",
        "fork_tuansanlang": "Time Bandit", "fork_wuhuakuang": "The Forgotten",
        "fork_yaodao": "Drawn Blade", "fork_yuren": "Umbrella",
        "fork_appliance": "Us.", "fork_dustbin": "Dangerous Game",
        "fork_nonos": "\"Real Music\"", "fork_Prokaryon": "First Step to Success",
        "fork_vine": "Be Happy", "fork_BitterCake": "The Good, The Bad, The Bitter",
        "fork_BoxingCandy": "Fluff of Fortitude", "fork_KnightCandy": "Fluff of Ferocity",
        "fork_ThiefCandy": "Fluff of Finesse", "fork_MotorCandy": "Fluff of Fleetness",
        "fork_BlastCandy": "Fluff of Fearlessness"
    };
    var SuitMeta = {
        "none":   { name: "-- No Cartridge Set --", desc2: "", desc4: "", b2: {}, b4Always: {}, b4Combat: {} },
        "Suit1":  { name: "Diabolos (Chaos)", desc2: "+10% Chaos DMG", desc4: "Ignore 12% Chaos RES (24% in combat)", b2: { DamageUpChaosBase: 0.10 }, b4Always: { IgnoreRes: 0.12 }, b4Combat: { IgnoreRes: 0.12 } },
        "Suit2":  { name: "Fireflies and the Forest (Anima)", desc2: "+10% Anima DMG", desc4: "+8% Crit DMG/stack (Max 56% in combat)", b2: { DamageUpNatureBase: 0.10 }, b4Always: {}, b4Combat: { CritDamageBase: 0.56 } },
        "Suit3":  { name: "Devil's Blood: Curse (Psyche)", desc2: "+10% Psyche DMG", desc4: "+18% DMG Bonus (+36% vs Stain/Dark Star)", b2: { DamageUpPsycheBase: 0.10 }, b4Always: { DamageUpGeneralBase: 0.18 }, b4Combat: { DamageUpGeneralBase: 0.18 } },
        "Suit4":  { name: "Crimson: Twin Butterflies (Incantation)", desc2: "+10% Incantation DMG", desc4: "+6% ATK/stack (Max 36% in combat)", b2: { DamageUpIncantationBase: 0.10 }, b4Always: {}, b4Combat: { AtkUp: 0.36 } },
        "Suit5":  { name: "Street Boxer (Lakshana)", desc2: "+10% Lakshana DMG", desc4: "+14% Crit Rate (+28% in combat)", b2: { DamageUpLakshanaBase: 0.10 }, b4Always: { CritBase: 0.14 }, b4Combat: { CritBase: 0.14 } },
        "Suit6":  { name: "Lost Radiance (Cosmos)", desc2: "+10% Cosmos DMG", desc4: "Ignore 25% Enemy DEF after Ult", b2: { DamageUpCosmosBase: 0.10 }, b4Always: {}, b4Combat: { IgnoreDef: 0.25 } },
        "Suit7":  { name: "Kingdom's Guard (Shield)", desc2: "+15% DEF", desc4: "+20% Shield Strength", b2: { DefUp: 0.15 }, b4Always: {}, b4Combat: {} },
        "Suit8":  { name: "Shadow Creed (Attack)", desc2: "+10% ATK", desc4: "+25% ATK after Switch Skill", b2: { AtkUp: 0.10 }, b4Always: {}, b4Combat: { AtkUp: 0.25 } },
        "Suit9":  { name: "Thea's Night Tavern (Heal)", desc2: "+10% HP", desc4: "+20% Healing Bonus", b2: { HPMaxUp: 0.10 }, b4Always: { HealUp: 0.20 }, b4Combat: {} },
        "Suit10": { name: "Tiny Big Adventure (HP)", desc2: "+10% HP", desc4: "+4% Max HP/stack (Max 40% in combat)", b2: { HPMaxUp: 0.10 }, b4Always: {}, b4Combat: { HPMaxUp: 0.40 } },
        "Suit11": { name: "Speedy Hedgehog (Energy)", desc2: "+12% Energy Regen", desc4: "+15% Team ATK on Ult", b2: { ChargeGetEfficiencyBase: 0.12 }, b4Always: {}, b4Combat: { AtkUp: 0.15 } },
        "Suit12": { name: "Quiet Manor (Mental)", desc2: "+10% Mental DMG", desc4: "+12% Mental DMG/stack (Max 36% in combat)", b2: { DamageUpPsychicallyBase: 0.10 }, b4Always: {}, b4Combat: { DamageUpPsychicallyBase: 0.36 } }
    };
    var AnomalyFurnitureMeta = [
        { id: "yaodao",  domId: "nte-furn-yaodao",  name: "Nameless Blade", prop: "AtkAdd",         step: 2.0,   isPct: false },
        { id: "kaijia",  domId: "nte-furn-kaijia",  name: "Empty Shell",    prop: "DefAdd",         step: 3.0,   isPct: false },
        { id: "quantao", domId: "nte-furn-quantao", name: "Resting Boxer",  prop: "CritDamageBase", step: 0.004, isPct: true  }
    ];

    var PukaBootCampSteps = [
        { atk: 0, def: 0, hp: 0,  cr: 0,      cd: 0,     mag: 0, unbal: 0 },
        { atk: 2, def: 0, hp: 0,  cr: 0.001,  cd: 0,     mag: 0, unbal: 0 },
        { atk: 0, def: 2, hp: 0,  cr: 0,      cd: 0.002, mag: 0, unbal: 0 },
        { atk: 0, def: 0, hp: 20, cr: 0,      cd: 0,     mag: 1, unbal: 0 },
        { atk: 0, def: 0, hp: 0,  cr: 0.001,  cd: 0,     mag: 0, unbal: 1 },
        { atk: 5, def: 5, hp: 80, cr: 0.005,  cd: 0.010, mag: 2, unbal: 2 },
        { atk: 0, def: 2, hp: 0,  cr: 0,      cd: 0,     mag: 1, unbal: 0 },
        { atk: 0, def: 0, hp: 20, cr: 0,      cd: 0,     mag: 0, unbal: 1 },
        { atk: 0, def: 2, hp: 0,  cr: 0.001,  cd: 0,     mag: 0, unbal: 0 },
        { atk: 2, def: 0, hp: 0,  cr: 0,      cd: 0.002, mag: 0, unbal: 0 },
        { atk: 5, def: 5, hp: 80, cr: 0.005,  cd: 0.010, mag: 2, unbal: 2 },
        { atk: 0, def: 0, hp: 20, cr: 0,      cd: 0,     mag: 0, unbal: 1 },
        { atk: 0, def: 0, hp: 20, cr: 0.001,  cd: 0,     mag: 0, unbal: 0 },
        { atk: 2, def: 0, hp: 0,  cr: 0,      cd: 0.002, mag: 0, unbal: 0 },
        { atk: 0, def: 2, hp: 0,  cr: 0,      cd: 0,     mag: 1, unbal: 0 },
        { atk: 5, def: 5, hp: 80, cr: 0.005,  cd: 0.010, mag: 2, unbal: 2 },
        { atk: 2, def: 0, hp: 0,  cr: 0,      cd: 0.002, mag: 0, unbal: 0 },
        { atk: 0, def: 2, hp: 0,  cr: 0,      cd: 0.002, mag: 0, unbal: 0 },
        { atk: 0, def: 0, hp: 20, cr: 0,      cd: 0,     mag: 1, unbal: 0 },
        { atk: 0, def: 0, hp: 0,  cr: 0.001,  cd: 0,     mag: 0, unbal: 1 },
        { atk: 5, def: 5, hp: 80, cr: 0.005,  cd: 0.010, mag: 2, unbal: 2 }
    ];
    var ShapeLabels = {
        "EquipmentGeometry_Hen2": "2-Tile Horiz (1x2)",
        "EquipmentGeometry_Shu2": "2-Tile Vert (2x1)",
        "EquipmentGeometry_Hen3": "3-Tile Horiz (1x3)",
        "EquipmentGeometry_Shu3": "3-Tile Vert (3x1)",
        "EquipmentGeometry_ZhiJiao1": "3-Tile L-1 (Bottom-Left)",
        "EquipmentGeometry_ZhiJiao2": "3-Tile L-2 (Top-Left)",
        "EquipmentGeometry_ZhiJiao3": "3-Tile L-3 (Top-Right)",
        "EquipmentGeometry_ZhiJiao4": "3-Tile L-4 (Bottom-Right)",
        "EquipmentGeometry_Hen4": "4-Tile Horiz (1x4)",
        "EquipmentGeometry_Shu4": "4-Tile Vert (4x1)",
        "EquipmentGeometry_Z3": "4-Tile Z-Block (Horiz)",
        "EquipmentGeometry_Z4": "4-Tile Z-Block (Vert)"
    };

    var StyleToGeometry = {
        "cell2_style1": "EquipmentGeometry_Hen2", "cell2_style2": "EquipmentGeometry_Shu2",
        "cell3_style1": "EquipmentGeometry_Hen3", "cell3_style2": "EquipmentGeometry_Shu3",
        "cell3_style3": "EquipmentGeometry_ZhiJiao1", "cell3_style4": "EquipmentGeometry_ZhiJiao2",
        "cell3_style5": "EquipmentGeometry_ZhiJiao3", "cell3_style6": "EquipmentGeometry_ZhiJiao4",
        "cell4_style1": "EquipmentGeometry_Hen4", "cell4_style2": "EquipmentGeometry_Shu4",
        "cell4_style3": "EquipmentGeometry_Z3", "cell4_style4": "EquipmentGeometry_Z4",
        "cell4_style5": "EquipmentGeometry_Z3", "cell4_style6": "EquipmentGeometry_Z4"
    };

    var QualityInfo = {
        "ORANGE": { label: "Orange (5★)", color: "#f59e0b", mult: 1.0 },
        "PURPLE": { label: "Purple (4★)", color: "#a855f7", mult: 0.8 },
        "BLUE":   { label: "Blue (3★)",   color: "#3b82f6", mult: 0.6 }
    };

    var ShapeOrder = [
        "EquipmentGeometry_Hen2", "EquipmentGeometry_Shu2",
        "EquipmentGeometry_Hen3", "EquipmentGeometry_Shu3",
        "EquipmentGeometry_ZhiJiao1", "EquipmentGeometry_ZhiJiao2",
        "EquipmentGeometry_ZhiJiao3", "EquipmentGeometry_ZhiJiao4",
        "EquipmentGeometry_Hen4", "EquipmentGeometry_Shu4",
        "EquipmentGeometry_Z3", "EquipmentGeometry_Z4"
    ];

    var PieceColors = ["#3b82f6", "#10b981", "#f59e0b", "#8b5cf6", "#ec4899", "#06b6d4", "#f97316", "#6366f1"];
    function getProp(obj, key) {
        if (!obj || !key) return undefined;
        var desc = Object.getOwnPropertyDescriptor(obj, key);
        return desc ? desc.value : undefined;
    }

    function setProp(obj, key, val) {
        if (!obj || !key) return;
        Object.defineProperty(obj, key, { value: val, writable: true, enumerable: true, configurable: true });
    }

    function atIndex(arr, idx) {
        return $.isArray(arr) ? arr.slice(idx, idx + 1).pop() : undefined;
    }

    function mergeDataSources(d1, d2, d3) {
        var combined = $.extend({}, d1 || {}, d2 || {});
        if (d3 && typeof d3 === 'object') {
            Object.keys(d3).forEach(function(secKey) {
                var patchRows = extractRows(getProp(d3, secKey));
                if (patchRows && typeof patchRows === 'object' && Object.keys(patchRows).length > 0) {
                    var existingSection = findSection(combined, secKey);
                    if (existingSection) {
                        var existingRows = extractRows(existingSection);
                        $.extend(existingRows, patchRows);
                    } else {
                        setProp(combined, secKey, getProp(d3, secKey));
                    }
                }
            });
        }
        return combined;
    }
    var url1 = mw.util.getUrl('Template:CalcData.json', { action: 'raw', ctype: 'application/json' });
    var url2 = mw.util.getUrl('Template:CalcData2.json', { action: 'raw', ctype: 'application/json' });
    var url3 = mw.util.getUrl('Template:CalcData3.json', { action: 'raw', ctype: 'application/json' });
    var req3 = $.Deferred();
    $.getJSON(url3).done(function(d3) { req3.resolve(d3); }).fail(function() { req3.resolve({}); });

    $.when($.getJSON(url1), $.getJSON(url2), req3)
        .done(function(res1, res2, res3) {
            var d1 = $.isArray(res1) ? atIndex(res1, 0) : res1;
            var d2 = $.isArray(res2) ? atIndex(res2, 0) : res2;
            var d3 = $.isArray(res3) ? atIndex(res3, 0) : res3;
            var merged = mergeDataSources(d1, d2, d3);
            var db = parseUnrealTables(merged);
            renderCalculator($root, db);
        })
        .fail(function(jqxhr, status, err) {
            if (mw.log && mw.log.error) {
                mw.log.error('CalcData load failed:', status, err);
            }
            $root.html('<p style="color:#d33;">Failed to load calculator data. Check Template:CalcData.json and Template:CalcData2.json syntax.</p>');
        });
    function findSection(rawObj, targetName) {
        var lower = targetName.toLowerCase();
        var found = null;
        Object.keys(rawObj || {}).forEach(function(k) {
            if (k.toLowerCase() === lower) found = getProp(rawObj, k);
        });
        return found;
    }

    function extractRows(tableWrapper) {
        if (!tableWrapper) return {};
        if ($.isArray(tableWrapper)) {
            var first = atIndex(tableWrapper, 0);
            if (first && first.Rows) return first.Rows;
        }
        return tableWrapper.Rows || tableWrapper;
    }

    // Index only data tables after the JSON merge is complete; preserve exact-key priority.
    var rowIndexes = new WeakMap();
    function indexRows(tableObj) {
        if (!tableObj || typeof tableObj !== 'object' || rowIndexes.has(tableObj)) return;
        var index = new Map();
        Object.keys(tableObj).forEach(function(k) {
            var lower = k.toLowerCase();
            if (!index.has(lower)) index.set(lower, k);
        });
        rowIndexes.set(tableObj, index);
    }
    function getRowCI(tableObj, targetKey) {
        if (!tableObj || !targetKey) return null;
        var direct = getProp(tableObj, targetKey);
        if (direct !== undefined) return direct;
        var lower = targetKey.toLowerCase();
        var index = rowIndexes.get(tableObj);
        if (index) return index.has(lower) ? getProp(tableObj, index.get(lower)) : null;
        var keys = Object.keys(tableObj);
        for (var idx = 0; idx < keys.length; idx++) {
            var k = atIndex(keys, idx);
            if (k && k.toLowerCase() === lower) return getProp(tableObj, k);
        }
        return null;
    }
    function parseModifyList(rowObj) {
        var out = {};
        if (!rowObj || !$.isArray(rowObj.ModifyData)) return out;
        rowObj.ModifyData.forEach(function(mod) {
            var cur = getProp(out, mod.PropName) || 0;
            setProp(out, mod.PropName, cur + (mod.PropValue || 0));
        });
        return out;
    }

    function evalCurve(curveRow, level) {
        if (!curveRow || !$.isArray(curveRow.Keys) || !curveRow.Keys.length) return 0;
        var keys = curveRow.Keys;
        var firstKey = atIndex(keys, 0);
        if (level <= firstKey.Time) return firstKey.Value;
        var last = atIndex(keys, keys.length - 1);
        if (level >= last.Time) return last.Value;
        for (var i = 0; i < keys.length - 1; i++) {
            var k1 = atIndex(keys, i), k2 = atIndex(keys, i + 1);
            if (level >= k1.Time && level <= k2.Time) {
                var t = (level - k1.Time) / (k2.Time - k1.Time);
                return k1.Value + t * (k2.Value - k1.Value);
            }
        }
        return last.Value;
    }
    function parseUnrealTables(raw) {
        var jsonHiddenChars = findSection(raw, 'HiddenCharacters');
        var jsonHiddenArcs  = findSection(raw, 'HiddenArcs');
        if (jsonHiddenChars && typeof jsonHiddenChars === 'object') $.extend(HiddenCharacters, jsonHiddenChars);
        if (jsonHiddenArcs && typeof jsonHiddenArcs === 'object') $.extend(HiddenArcs, jsonHiddenArcs);
        var playerBaseRows  = extractRows(findSection(raw, 'PlayerBase'));
        var playerModRows   = extractRows(findSection(raw, 'PlayerModify'));
        var forkItemRows    = extractRows(findSection(raw, 'ForkItems'));
        var forkUpgradeRows = extractRows(findSection(raw, 'ForkUpgrade'));
        var forkModRows     = extractRows(findSection(raw, 'ForkModify'));
        var forkStarRows    = extractRows(findSection(raw, 'ForkStar'));
        var forkBuffRows    = extractRows(findSection(raw, 'ForkBuff'));
        var skillDmgRows    = extractRows(findSection(raw, 'SkillDamage'));
        var skillModRows    = extractRows(findSection(raw, 'SkillModify'));
        var equipSlotRows   = extractRows(findSection(raw, 'EquipSlots'));
        var equipBaseRows   = extractRows(findSection(raw, 'EquipBaseAttr'));
        var equipSuitRows   = extractRows(findSection(raw, 'EquipSuit'));
        var equipPlanRows   = extractRows(findSection(raw, 'EquipPlans'));
        var specFurnRows    = extractRows(findSection(raw, 'SpecialFurnitureModify') || findSection(raw, 'DT_SpecialFurnitureModifyData'));

        var characters = {};
        Object.keys(playerBaseRows).forEach(function(rowKey) {
            if (rowKey.slice(-5) !== '_base') return;
            var rawId = rowKey.slice(0, -5);
            var modPrefix = rawId;
            if (!getProp(playerModRows, modPrefix + '_lv_1')) {
                var cap = rawId.charAt(0).toUpperCase() + rawId.slice(1);
                var low = rawId.toLowerCase();
                if (getProp(playerModRows, cap + '_lv_1')) modPrefix = cap;
                else if (getProp(playerModRows, low + '_lv_1')) modPrefix = low;
            }
            var displayName = getProp(CharNameMap, modPrefix) || getProp(CharNameMap, rawId) || rawId;
            setProp(characters, modPrefix, { id: modPrefix, name: displayName, base: getProp(playerBaseRows, rowKey) });
        });
        var arcs = {
            "none": { id: "none", name: "None (Unarmed)", quality: "NONE", rarityNum: 0, upgradePack: "", aliasId: "", defaultUpgradePack: "", breakthroughPack: "", defaultBreakthroughPack: "", starPack: "" }
        };
        var arcAliasMap = {
            "fork_blackbook": "fork_heizhishu",
            "fork_twinbirds": "fork_shuangshengniao",
            "fork_lunarphase": "fork_yuexiang",
            "fork_goldrecord": "fork_jinchangpian",
            "fork_goldwool": "fork_jinyangmao",
            "fork_door": "fork_suixiangzhimen",
            "fork_demonblade": "fork_yaodao",
            "fork_rose": "fork_luotuomeigui",
            "fork_time": "fork_shijian"
        };

        Object.keys(forkItemRows).forEach(function(forkKey) {
            var item = getProp(forkItemRows, forkKey);
            if (!item || typeof item !== 'object') return;
            var elData = item.ElementData || {};
            var fallbackName = forkKey.replace(/^fork_/i, '').replace(/_/g, ' ');
            var qStr = item.ItemQuality || '';
            var isOrange = qStr.indexOf('ORANGE') !== -1;
            var isPurple = qStr.indexOf('PURPLE') !== -1;
            var isBlue   = qStr.indexOf('BLUE') !== -1;
            var starTag  = isOrange ? '5★ ' : (isPurple ? '4★ ' : (isBlue ? '3★ ' : ''));
            var rarityNum = isOrange ? 5 : (isPurple ? 4 : 3);
            var rawUpg = elData.UpgradePackId || item.UpgradePackId || '';
            var rawBt  = elData.BreakthroughPackId || item.BreakthroughPackId || '';
            var rawSt  = elData.UpgradeStarPackID || item.UpgradeStarPackID || ('upgradestar_pack_' + forkKey);
            var upgId  = typeof rawUpg === 'object' ? (rawUpg.RowName || '') : rawUpg;
            var btId   = typeof rawBt === 'object' ? (rawBt.RowName || '') : rawBt;
            var stId   = typeof rawSt === 'object' ? (rawSt.RowName || '') : rawSt;
            var aliasId = getProp(arcAliasMap, forkKey.toLowerCase()) || '';
            var defTierPack = isOrange ? 'upgrade_pack_orange_01' : (isPurple ? 'upgrade_pack_purple_01' : 'upgrade_pack_blue_01');
            var defBtPack   = isOrange ? 'breakthrough_pack_orange_01' : (isPurple ? 'breakthrough_pack_purple_01' : 'breakthrough_pack_blue_01');
            if (!upgId || upgId === 'None') upgId = aliasId || forkKey;
            if (!btId || btId === 'None') btId = aliasId || forkKey;
            setProp(arcs, forkKey, {
                id: forkKey,
                name: starTag + (getProp(ArcNameMap, forkKey) || fallbackName),
                quality: qStr,
                rarityNum: rarityNum,
                upgradePack: upgId,
                aliasId: aliasId,
                defaultUpgradePack: defTierPack,
                breakthroughPack: btId,
                defaultBreakthroughPack: defBtPack,
                starPack: stId
            });
        });
        var awakenByCharNum = {};
        Object.keys(raw).forEach(function(topKey) {
            var m = topKey.match(/^(\d+)AwakenEffect$/i);
            if (m) {
                var numId = atIndex(m, 1);
                var rows = extractRows(getProp(raw, topKey));
                var charRow = getProp(rows, numId) || rows;
                setProp(awakenByCharNum, numId, charRow);
            }
        });

        return {
            characters: characters, playerMod: playerModRows, arcs: arcs,
            forkUpgrade: forkUpgradeRows, forkMod: forkModRows, forkStar: forkStarRows,
            forkBuff: forkBuffRows, skillDamage: skillDmgRows, skillModify: skillModRows,
            awakenByCharNum: awakenByCharNum, equipSlots: equipSlotRows,
            equipBase: equipBaseRows, equipSuit: equipSuitRows, equipPlans: equipPlanRows,
            specialFurniture: specFurnRows
        };
    }
    function renderCalculator($container, db) {
        Object.keys(db).forEach(function(k) { indexRows(getProp(db, k)); });
        var charSkillCache = new Map();
        var charKeys = Object.keys(db.characters).filter(function(k) {
            return !getRowCI(HiddenCharacters, k);
        }).sort(function(a, b) {
            return getProp(db.characters, a).name.localeCompare(getProp(db.characters, b).name);
        });

        var arcKeys = Object.keys(db.arcs).filter(function(k) {
            return !getRowCI(HiddenArcs, k);
        }).sort(function(a, b) {
            if (a === 'none') return -1;
            if (b === 'none') return 1;
            var arcA = getProp(db.arcs, a);
            var arcB = getProp(db.arcs, b);
            return (arcB.rarityNum - arcA.rarityNum) || arcA.name.localeCompare(arcB.name);
        });

        var charOptions = charKeys.map(function(k) {
            return '<option value="' + k + '">' + mw.html.escape(getProp(db.characters, k).name) + '</option>';
        }).join('');

        var arcOptions = arcKeys.map(function(k) {
            return '<option value="' + k + '">' + mw.html.escape(getProp(db.arcs, k).name) + '</option>';
        }).join('');
        var stageOptions = '';
        for (var s = 0; s <= 6; s++) {
            stageOptions += '<option value="' + s + '"' + (s === 0 ? ' selected' : '') + '>Stage ' + s + '</option>';
        }

        var mixOptions =
            '<option value="1" selected>T1 (Base)</option>' +
            '<option value="2">T2</option>' +
            '<option value="3">T3</option>' +
            '<option value="4">T4</option>' +
            '<option value="5">T5 (Max)</option>';

        var suitOptions = Object.keys(SuitMeta).map(function(sk) {
            return '<option value="' + sk + '">' + mw.html.escape(getProp(SuitMeta, sk).name) + '</option>';
        }).join('');

        var shapeOptions = ShapeOrder.map(function(sh) {
            return '<option value="' + sh + '">' + mw.html.escape(getProp(ShapeLabels, sh) || sh) + '</option>';
        }).join('');

        var tierOptions =
            '<option value="ORANGE" selected>Orange (5★)</option>' +
            '<option value="PURPLE">Purple (4★)</option>' +
            '<option value="BLUE">Blue (3★)</option>';
        var coreMainOptions =
            '<option value="none" selected>-- None --</option>' +
            '<option value="AtkUp">ATK%</option>' +
            '<option value="AtkAdd">Flat ATK</option>' +
            '<option value="DefUp">DEF%</option>' +
            '<option value="DefAdd">Flat DEF</option>' +
            '<option value="HPMaxUp">HP%</option>' +
            '<option value="HPMaxAdd">Flat HP</option>' +
            '<option value="CritBase">CRIT Rate%</option>' +
            '<option value="CritDamageBase">CRIT DMG%</option>' +
            '<option value="DamageUpNatureBase">Anima DMG%</option>' +
            '<option value="DamageUpCosmosBase">Cosmos DMG%</option>' +
            '<option value="DamageUpChaosBase">Chaos DMG%</option>' +
            '<option value="DamageUpLakshanaBase">Lakshana DMG%</option>' +
            '<option value="DamageUpPsycheBase">Psyche DMG%</option>' +
            '<option value="DamageUpIncantationBase">Incantation DMG%</option>' +
            '<option value="DamageUpPsychicallyBase">Mental DMG%</option>' +
            '<option value="HealUpBase">Healing Bonus%</option>' +
            '<option value="MagBase">Cycle Intensity</option>' +
            '<option value="UnbalIntensityBase">Break Intensity</option>';
        function buildFurnOptions(step, isPct) {
            var opts = '<option value="0" selected>None (0)</option>';
            for (var fl = 1; fl <= 10; fl++) {
                var rawV = step * fl;
                var valLbl = isPct ? ('+' + (rawV * 100).toFixed(1) + '%') : ('+' + Math.round(rawV));
                opts += '<option value="' + fl + '">Lv.' + fl + ' (' + valLbl + ')</option>';
            }
            return opts;
        }

        var furnBoxesHtml = AnomalyFurnitureMeta.map(function(fItem) {
            var statTag = fItem.id === 'yaodao' ? 'ATK' : (fItem.id === 'kaijia' ? 'DEF' : 'CRIT DMG');
            return '<label style="font-size:0.95em; display:block;">' + mw.html.escape(fItem.name) + ' (' + statTag + ')<br>' +
                '<select id="' + fItem.domId + '" style="width:100%; padding:4px; border-radius:4px; margin-top:2px;">' + buildFurnOptions(fItem.step, fItem.isPct) + '</select>' +
                '<div id="' + fItem.domId + '-val" style="margin-top:3px; font-size:0.88em; color:#9ca3af; font-weight:bold;">None</div></label>';
        }).join('');

        var pukaOptionsHtml = '<option value="0" selected>Lv. 0 (None)</option>';
        for (var pl = 1; pl <= 20; pl++) {
            pukaOptionsHtml += '<option value="' + pl + '">Lv. ' + pl + '</option>';
        }
        if (!document.getElementById('nte-calc-dropdown-css')) {
            var styleNode = mw.util.addCSS('#nte-calc-wrap select, #nte-calc-wrap input[type="number"] { background: #1c1f29 !important; color: #f3f4f6 !important; border: 1px solid #3c4252 !important; } #nte-calc-wrap select option { background: #1c1f29; color: #f3f4f6; }');
            if (styleNode) {
                styleNode.id = 'nte-calc-dropdown-css';
            }
        }

        var awakeCheckboxesHtml = '';
        for (var aw = 1; aw <= 6; aw++) {
            awakeCheckboxesHtml += '<label id="nte-awake-lbl-' + aw + '" style="display:inline-flex; align-items:center; gap:3px; cursor:pointer; padding:2px 6px; border-radius:4px; background:rgba(255,255,255,0.04); border:1px solid rgba(255,255,255,0.1);"><input type="checkbox" class="nte-awake-node" data-idx="' + aw + '" data-node="Effect' + aw + '"> <span>A' + aw + '</span></label>';
        }

        var ascCapNote = '<div style="font-size:0.75em; opacity:0.72; margin-top:4px; line-height:1.35;">Ascension Caps: Stage 0 (1–20) • Stage 1 (20/30) • Stage 2 (30/40) • Stage 3 (40/50) • Stage 4 (50/60) • Stage 5 (60/70) • Stage 6 (70/80)</div>';
        var htmlParts = [
            '<div id="nte-calc-wrap" style="border:1px solid var(--theme-border-color,#444); border-radius:12px; padding:20px; max-width:1100px; background:var(--theme-page-background-color--secondary,#1a1c23); color:var(--theme-page-text-color,#eee); box-shadow:0 6px 20px rgba(0,0,0,0.28);">',
                '<div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; border-bottom:1px solid var(--theme-border-color,#383c4a); padding-bottom:12px; margin-bottom:16px; gap:10px;">',
                    '<div>',
                        '<h3 style="margin:0; font-size:1.3em;">Esper, Arc, Cartridge &amp; Module Build Simulator</h3>',
                        '<div style="font-size:0.85em; opacity:0.75; margin-top:2px;">v0.7.1 UI Preview &mdash; calculation audit in progress; numerical results are provisional.</div>',
                    '</div>',
                    '<div style="display:flex; gap:8px; flex-wrap:wrap;">',
                        '<button type="button" id="nte-btn-preset-80" style="padding:6px 12px; border-radius:6px; border:1px solid var(--theme-accent-color,#4da6ff); background:transparent; color:inherit; cursor:pointer; font-size:0.85em;">Max Lv.80 Preset</button>',
                        '<button type="button" id="nte-btn-reset-all" style="padding:6px 12px; border-radius:6px; border:1px solid rgba(239,68,68,0.55); background:rgba(239,68,68,0.12); color:#fca5a5; cursor:pointer; font-size:0.85em;">Reset All</button>',
                        '<label style="display:flex; align-items:center; gap:5px; font-size:0.82em;">Colourblind Mode <select id="nte-colour-mode" aria-label="Colourblind Mode" style="max-width:195px; padding:5px; border-radius:5px;"><option value="normal">Off / Normal</option><option value="protan">Protanopia / Protanomaly</option><option value="deutan">Deuteranopia / Deuteranomaly</option><option value="tritan">Tritanopia / Tritanomaly</option><option value="mono">Monochrome / Achromatopsia</option></select></label>',
                    '</div>',
                '</div>',
                '<div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(340px, 1fr)); gap:18px; align-items:start;">',
                    '<div style="display:flex; flex-direction:column; gap:14px;">',
                        '<div style="padding:14px; border-radius:8px; background:var(--theme-page-background-color,#13151a); border:1px solid var(--theme-border-color,#333);">',
                            '<h4 style="margin:0 0 8px 0; color:var(--theme-accent-color,#4da6ff); font-size:1em;">1. Esper &amp; Arc Setup</h4>',
                            '<h5 style="margin:0 0 8px 0; font-size:0.95em;">1A. Esper Setup</h5>',
                            '<div style="display:grid; grid-template-columns:1.2fr 0.8fr 1fr; gap:8px; font-size:0.82em;">',
                                '<label>Character<br><select id="nte-char" style="width:100%; padding:5px; border-radius:4px;">' + charOptions + '</select></label>',
                                '<label>Esper Lv<br><input type="number" id="nte-char-lvl" value="1" min="1" max="80" style="width:100%; padding:5px; border-radius:4px;"></label>',
                                '<label>Esper Ascension<br><select id="nte-char-stage" style="width:100%; padding:5px; border-radius:4px;">' + stageOptions + '</select></label>',
                            '</div>',
                            ascCapNote,
                            '<div style="margin-top:8px; padding:6px 8px; border-radius:5px; background:rgba(255,255,255,0.03); border:1px solid rgba(255,255,255,0.08); font-size:0.82em; display:flex; align-items:center; justify-content:space-between;">',
                                '<label style="display:flex; align-items:center; gap:6px; cursor:pointer; margin:0;"><input type="checkbox" id="nte-bond-check"> <span>Lv. 10 Bond Bonus</span></label>',
                                '<span id="nte-bond-label" style="color:#34d399; font-weight:bold;"></span>',
                            '</div>',
                            '<div style="border-top:1px solid #2b303e; margin-top:10px; padding-top:10px;">',
                                '<h4 style="margin:0 0 8px 0; color:var(--theme-accent-color,#4da6ff); font-size:1em;">1B. Arc Setup</h4>',
                                '<div style="margin-bottom:8px; font-size:0.84em;">',
                                    '<label style="font-weight:bold;">Equipped Arc<br><select id="nte-arc" style="width:100%; padding:6px; border-radius:5px; margin-top:3px;">' + arcOptions + '</select></label>',
                                '</div>',
                                '<div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:8px; font-size:0.82em;">',
                                    '<label>Arc Lv (1–80)<br><input type="number" id="nte-arc-lvl" value="1" min="1" max="80" style="width:100%; padding:5px; border-radius:4px;"></label>',
                                    '<label>Arc Ascension<br><select id="nte-arc-stage" style="width:100%; padding:5px; border-radius:4px;">' + stageOptions + '</select></label>',
                                    '<label>Mixing Tier<br><select id="nte-arc-mix" style="width:100%; padding:5px; border-radius:4px;">' + mixOptions + '</select></label>',
                                '</div>',
                                ascCapNote,
                                '<div id="nte-arc-stats-disp" style="margin-top:6px; font-size:0.8em; color:#93c5fd;"></div>',
                                '<div id="nte-arc-passives" style="margin-top:3px; font-size:0.8em; opacity:0.85;"></div>',
                            '</div>',
                        '</div>',
                        '<div style="display:flex; flex-direction:column; gap:14px;">',
                            '<div style="padding:14px; border-radius:8px; background:var(--theme-page-background-color,#13151a); border:1px solid var(--theme-border-color,#333);">',
                                '<h4 style="margin:0 0 10px; color:var(--theme-accent-color,#4da6ff); font-size:1em;">2. Console Setup</h4>',
                                '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px; gap:6px; flex-wrap:wrap;">',
                                    '<h4 style="margin:0; color:var(--theme-accent-color,#4da6ff); font-size:1em;">2A. Cartridge Setup</h4>',
                                    '<button type="button" id="nte-btn-rec-board" style="padding:4px 10px; border-radius:5px; border:none; background:var(--theme-accent-color,#4da6ff); color:#fff; font-weight:bold; cursor:pointer; font-size:0.78em;">Load Recommended Board</button>',
                                '</div>',
                                '<div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; font-size:0.84em; margin-bottom:8px;">',
                                    '<label>Cartridge Set<br><select id="nte-core-suit" style="width:100%; padding:5px; border-radius:4px;">' + suitOptions + '</select></label>',
                                    '<label>Cartridge Main Stat<br><select id="nte-core-main" style="width:100%; padding:5px; border-radius:4px;">' + coreMainOptions + '</select></label>',
                                '</div>',
                                '<div style="margin-bottom:8px; padding:5px 8px; border-radius:5px; background:rgba(255,255,255,0.03); border:1px solid rgba(255,255,255,0.08); font-size:0.8em;">',
                                    '<label style="display:flex; align-items:center; gap:6px; cursor:pointer; margin:0;"><input type="checkbox" id="nte-cond-set-check"> <span>Include Conditional 4-Set &amp; Arc In-Combat Buffs (off = exact out-of-combat Character Screen)</span></label>',
                                '</div>',
                                '<div id="nte-suit-shapes-box" style="margin-bottom:8px; padding:6px 8px; border-radius:5px; background:rgba(255,255,255,0.03); border:1px solid rgba(255,255,255,0.08); font-size:0.8em;"></div>',
                                '<div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; font-size:0.84em; margin-bottom:6px;">',
                                    '<label>Cartridge Rarity<br><select id="nte-core-tier" style="width:100%; padding:5px; border-radius:4px;">' + tierOptions + '</select></label>',
                                    '<label>Cartridge Level (+0–20)<br><input type="number" id="nte-core-lvl" value="0" min="0" max="20" style="width:100%; padding:5px; border-radius:4px;"></label>',
                                '</div>',
                                '<div id="nte-core-main-preview" style="margin-bottom:8px; font-size:0.83em; text-align:center; padding:5px 8px; border-radius:4px; background:rgba(245,158,11,0.12); border:1px solid rgba(245,158,11,0.3); color:#fbbf24;"></div>',
                                '<div style="padding:8px; border-radius:6px; background:rgba(255,255,255,0.03); border:1px solid rgba(255,255,255,0.08); margin-bottom:12px;">',
                                    '<div style="font-size:0.78em; font-weight:bold; opacity:0.9; margin-bottom:2px;">Cartridge Sub-stats (Fixed Roll Tiers _3–_7)</div>',
                                    '<div style="font-size:0.73em; opacity:0.72; margin-bottom:6px;">Sub-stats unlock in order at +5, +10, +15, and +20 per Cartridge/Module.</div>',
                                    '<div id="nte-core-subs-list" style="display:grid; grid-template-columns:1fr 1fr; gap:6px;"></div>',
                                '</div>',
                                '<div style="border-top:1px solid #2b303e; padding-top:10px;">',
                                    '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px; gap:6px; flex-wrap:wrap;">',
                                        '<h4 style="margin:0; color:var(--theme-accent-color,#4da6ff); font-size:1em;">2B. Module Setup</h4>',
                                        '<span id="nte-board-spec" style="font-size:0.78em; padding:2px 8px; border-radius:10px; background:rgba(77,166,255,0.18); color:var(--theme-accent-color,#4da6ff);"></span>',
                                    '</div>',
                                    '<div style="padding:8px; border-radius:6px; background:rgba(255,255,255,0.04); margin-bottom:10px; font-size:0.84em;">',
                                        '<div style="display:flex; gap:6px; align-items:center; margin-bottom:6px;">',
                                            '<select id="nte-piece-shape" style="flex:1; padding:5px; border-radius:4px;">' + shapeOptions + '</select>',
                                            '<button type="button" id="nte-btn-clear-board" style="padding:5px 10px; border-radius:4px; border:1px solid #a33; background:transparent; color:#f66; cursor:pointer;">Clear</button>',
                                        '</div>',
                                        '<div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">',
                                            '<label>Module Rarity<br><select id="nte-piece-tier" style="width:100%; padding:5px; border-radius:4px;">' + tierOptions + '</select></label>',
                                            '<label>Module Level (+0–20)<br><input type="number" id="nte-piece-lvl" value="0" min="0" max="20" style="width:100%; padding:5px; border-radius:4px;"></label>',
                                        '</div>',
                                        '<div id="nte-piece-preview" style="margin-top:6px; font-size:0.85em; opacity:0.85; text-align:center;"></div>',
                                        '<div style="margin-top:4px; font-size:0.73em; opacity:0.72; text-align:center;">Sub-stats unlock in order at +5, +10, +15, and +20 per Cartridge/Module.</div>',
                                    '</div>',
                                    '<div style="display:flex; flex-direction:column; align-items:center; position:relative;">',
                                        '<div id="nte-grid-board" style="display:grid; grid-template-columns:repeat(7, 36px); grid-template-rows:repeat(7, 36px); gap:3px; padding:8px; background:#0d0f13; border:1px solid #333; border-radius:8px; user-select:none;"></div>',
                                        '<div id="nte-grid-tooltip" style="display:none; position:fixed; z-index:9999; pointer-events:none; min-width:190px; max-width:270px; padding:8px 10px; border-radius:8px; background:#141720; border:1px solid #4da6ff; box-shadow:0 8px 24px rgba(0,0,0,0.65); color:#f3f4f6; font-size:0.8em; line-height:1.4;"></div>',
                                        '<div style="font-size:0.78em; opacity:0.75; margin-top:6px;">Click open tile to place Module • Hover tile to inspect • Click Module to remove</div>',
                                        '<div id="nte-placement-status" aria-live="polite" style="font-size:0.8em; min-height:1.2em; font-weight:bold;"></div>',
                                    '</div>',
                                    '<div id="nte-placed-modules-wrap" style="width:100%; margin-top:12px;"></div>',
                                '</div>',
                            '</div>',
                        '</div>',
                    '<div style="display:flex; flex-direction:column; gap:14px;">',
                        '<div style="padding:14px; border-radius:8px; background:var(--theme-page-background-color,#13151a); border:1px solid var(--theme-border-color,#333);">',
                            '<h4 style="margin:0 0 8px 0; color:var(--theme-accent-color,#4da6ff); font-size:1em;">3. Awakening &amp; Abilities</h4>',
                            '<div style="margin-bottom:12px;">',
                                '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">',
                                    '<h4 style="margin:0; color:var(--theme-accent-color,#4da6ff); font-size:1em;">3A. Awakening / Resonance</h4>',
                                    '<span id="nte-char-res-disp" style="padding:2px 8px; border-radius:4px; background:#1c1f29; border:1px solid #3c4252; color:#9ca3af; font-size:0.78em; font-weight:bold;">R0 (None)</span>',
                                '</div>',
                                '<div style="padding:6px 8px; border-radius:5px; background:rgba(255,255,255,0.03); border:1px solid rgba(255,255,255,0.08); font-size:0.81em;">',
                                    '<div style="margin-bottom:4px; opacity:0.85;">Select Unlocked Awakening Nodes (A1–A6):</div>',
                                    '<div style="display:flex; flex-wrap:wrap; gap:5px;">' + awakeCheckboxesHtml + '</div>',
                                    '<div id="nte-awake-active-list" style="margin-top:6px; padding-top:5px; border-top:1px solid rgba(255,255,255,0.08); font-size:0.95em; line-height:1.45;"></div>',
                                '</div>',
                            '</div>',
                            '<h5 style="margin:0 0 8px 0; border-top:1px solid #2b303e; padding-top:10px; font-size:0.95em;">3B. Esper Abilities Setup</h5>',
                            '<div style="display:grid; grid-template-columns:repeat(4, 1fr); gap:8px; font-size:0.82em; margin-bottom:10px;">',
                                '<label style="text-align:center;">Basic Atk Lv<br><input type="number" id="nte-lv-normal" value="1" min="1" max="10" style="width:100%; padding:4px; text-align:center;"><div id="nte-lv-normal-tot" style="margin-top:3px; font-size:0.92em; font-weight:bold; color:#34d399;">1/10</div></label>',
                                '<label style="text-align:center;">Skill Lv<br><input type="number" id="nte-lv-skill" value="1" min="1" max="10" style="width:100%; padding:4px; text-align:center;"><div id="nte-lv-skill-tot" style="margin-top:3px; font-size:0.92em; font-weight:bold; color:#34d399;">1/10</div></label>',
                                '<label style="text-align:center;">Ultimate Lv<br><input type="number" id="nte-lv-ult" value="1" min="1" max="10" style="width:100%; padding:4px; text-align:center;"><div id="nte-lv-ult-tot" style="margin-top:3px; font-size:0.92em; font-weight:bold; color:#34d399;">1/10</div></label>',
                                '<label style="text-align:center;">Support Skill Lv<br><input type="number" id="nte-lv-qte" value="1" min="1" max="10" style="width:100%; padding:4px; text-align:center;"><div id="nte-lv-qte-tot" style="margin-top:3px; font-size:0.92em; font-weight:bold; color:#93c5fd;">1/10</div></label>',
                            '</div>',
                            '<div style="margin-bottom:10px; padding:7px 9px; border-radius:6px; background:rgba(255,255,255,0.03); border:1px solid rgba(255,255,255,0.08); font-size:0.8em; display:flex; flex-direction:column; gap:5px;">',
                                '<label style="display:flex; align-items:flex-start; gap:6px; cursor:pointer; margin:0;"><input type="checkbox" id="nte-pas1-check" style="margin-top:2px;"> <span id="nte-pas1-label">Passive 1</span></label>',
                                '<label style="display:flex; align-items:flex-start; gap:6px; cursor:pointer; margin:0;"><input type="checkbox" id="nte-pas2-check" style="margin-top:2px;"> <span id="nte-pas2-label">Passive 2</span></label>',
                            '</div>',
                        '</div>',
                        '<div style="padding:14px; border-radius:8px; background:var(--theme-page-background-color,#13151a); border:1px solid var(--theme-border-color,#333);">',
                            '<h4 style="margin:0 0 8px 0; color:var(--theme-accent-color,#4da6ff); font-size:1em;">4. Account-wide Buffs</h4>',
                            '<div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:8px; font-size:0.82em; margin-bottom:8px;">' + furnBoxesHtml + '</div>',
                            '<div style="padding:7px 9px; border-radius:6px; background:rgba(255,255,255,0.03); border:1px solid rgba(255,255,255,0.08); font-size:0.82em;">',
                                '<div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">',
                                    '<span style="font-weight:bold; color:#38bdf8;">Puka Boot Camp Level (0–20)</span>',
                                    '<select id="nte-puka-lvl" style="padding:4px 8px; border-radius:4px;">' + pukaOptionsHtml + '</select>',
                                '</div>',
                                '<div id="nte-puka-summary" style="margin-top:5px; font-size:0.9em; line-height:1.4; color:#bae6fd;">Total (Lv. 0): None active</div>',
                            '</div>',
                        '</div>',
                        "<section id=\"nte-custom-modifiers\" style=\"padding:14px; border-radius:8px; background:var(--theme-page-background-color,#13151a); border:1px solid var(--theme-border-color,#333);\"><h4 style=\"margin:0 0 8px; color:var(--theme-accent-color,#4da6ff); font-size:1em;\">5. Custom Combat Modifiers</h4><p style=\"font-size:0.8em; margin:0 0 10px;\">Enter positive buffs or negative debuffs. Disabled fields are layout previews awaiting game-data validation.</p><details class=\"nte-mod-group\" open style=\"border:1px solid var(--theme-border-color,#3c4252); border-radius:6px; margin:0 0 8px; padding:8px;\"><summary style=\"font-weight:bold; font-size:0.85em; cursor:pointer;\">Core Stat Modifiers <span class=\"nte-mod-count\" style=\"font-weight:normal; font-size:0.85em;\">(0 active)</span></summary><div style=\"display:grid; grid-template-columns:repeat(auto-fit,minmax(100px,1fr)); gap:8px; margin-top:9px; font-size:0.8em;\"><label style=\"min-width:0; overflow-wrap:anywhere;\">ATK %<br><input class=\"nte-custom-mod\" type=\"number\" id=\"nte-bonus-atk\" value=\"0\" step=\"any\" style=\"box-sizing:border-box; width:100%; padding:4px; border-radius:4px;\"></label><label style=\"min-width:0; overflow-wrap:anywhere;\">DEF %<br><input class=\"nte-custom-mod\" type=\"number\" id=\"nte-bonus-def\" value=\"0\" step=\"any\" style=\"box-sizing:border-box; width:100%; padding:4px; border-radius:4px;\"></label><label style=\"min-width:0; overflow-wrap:anywhere;\">HP %<br><input class=\"nte-custom-mod\" type=\"number\" id=\"nte-bonus-hp\" value=\"0\" step=\"any\" style=\"box-sizing:border-box; width:100%; padding:4px; border-radius:4px;\"></label><label style=\"min-width:0; overflow-wrap:anywhere;\">Flat ATK<br><input class=\"nte-custom-mod\" type=\"number\" id=\"nte-bonus-flat-atk\" value=\"0\" step=\"any\" style=\"box-sizing:border-box; width:100%; padding:4px; border-radius:4px;\"></label><label style=\"min-width:0; overflow-wrap:anywhere;\">Flat DEF<br><input class=\"nte-custom-mod\" type=\"number\" id=\"nte-bonus-flat-def\" value=\"0\" step=\"any\" style=\"box-sizing:border-box; width:100%; padding:4px; border-radius:4px;\"></label><label style=\"min-width:0; overflow-wrap:anywhere;\">Flat HP<br><input class=\"nte-custom-mod\" type=\"number\" id=\"nte-bonus-flat-hp\" value=\"0\" step=\"any\" style=\"box-sizing:border-box; width:100%; padding:4px; border-radius:4px;\"></label><label style=\"min-width:0; overflow-wrap:anywhere;\">CRIT Rate %<br><input class=\"nte-custom-mod\" type=\"number\" id=\"nte-bonus-cr\" value=\"0\" step=\"any\" style=\"box-sizing:border-box; width:100%; padding:4px; border-radius:4px;\"></label><label style=\"min-width:0; overflow-wrap:anywhere;\">CRIT DMG %<br><input class=\"nte-custom-mod\" type=\"number\" id=\"nte-bonus-cd\" value=\"0\" step=\"any\" style=\"box-sizing:border-box; width:100%; padding:4px; border-radius:4px;\"></label><label style=\"min-width:0; overflow-wrap:anywhere;\">Universal DMG %<br><input class=\"nte-custom-mod\" type=\"number\" id=\"nte-bonus-dmg\" value=\"0\" step=\"any\" style=\"box-sizing:border-box; width:100%; padding:4px; border-radius:4px;\"></label><label style=\"min-width:0; overflow-wrap:anywhere;\">Flat DMG Bonus<br><input class=\"nte-custom-mod\" type=\"number\" id=\"nte-preview-mod-0-9\" value=\"0\" step=\"any\" disabled title=\"Awaiting verification; not used in calculations\" style=\"box-sizing:border-box; width:100%; padding:4px; border-radius:4px;\"></label></div></details><details class=\"nte-mod-group\" style=\"border:1px solid var(--theme-border-color,#3c4252); border-radius:6px; margin:0 0 8px; padding:8px;\"><summary style=\"font-weight:bold; font-size:0.85em; cursor:pointer;\">Cycle &amp; Break Modifiers <span class=\"nte-mod-count\" style=\"font-weight:normal; font-size:0.85em;\">(0 active)</span></summary><div style=\"display:grid; grid-template-columns:repeat(auto-fit,minmax(100px,1fr)); gap:8px; margin-top:9px; font-size:0.8em;\"><label style=\"min-width:0; overflow-wrap:anywhere;\">Flat Cycle Intensity<br><input class=\"nte-custom-mod\" type=\"number\" id=\"nte-preview-mod-1-0\" value=\"0\" step=\"any\" disabled title=\"Awaiting verification; not used in calculations\" style=\"box-sizing:border-box; width:100%; padding:4px; border-radius:4px;\"></label><label style=\"min-width:0; overflow-wrap:anywhere;\">Cycle Intensity %<br><input class=\"nte-custom-mod\" type=\"number\" id=\"nte-preview-mod-1-1\" value=\"0\" step=\"any\" disabled title=\"Awaiting verification; not used in calculations\" style=\"box-sizing:border-box; width:100%; padding:4px; border-radius:4px;\"></label><label style=\"min-width:0; overflow-wrap:anywhere;\">Flat Break Intensity<br><input class=\"nte-custom-mod\" type=\"number\" id=\"nte-preview-mod-1-2\" value=\"0\" step=\"any\" disabled title=\"Awaiting verification; not used in calculations\" style=\"box-sizing:border-box; width:100%; padding:4px; border-radius:4px;\"></label><label style=\"min-width:0; overflow-wrap:anywhere;\">Break Intensity %<br><input class=\"nte-custom-mod\" type=\"number\" id=\"nte-preview-mod-1-3\" value=\"0\" step=\"any\" disabled title=\"Awaiting verification; not used in calculations\" style=\"box-sizing:border-box; width:100%; padding:4px; border-radius:4px;\"></label><label style=\"min-width:0; overflow-wrap:anywhere;\">Cycle Reaction DMG %<br><input class=\"nte-custom-mod\" type=\"number\" id=\"nte-preview-mod-1-4\" value=\"0\" step=\"any\" disabled title=\"Awaiting verification; not used in calculations\" style=\"box-sizing:border-box; width:100%; padding:4px; border-radius:4px;\"></label><label style=\"min-width:0; overflow-wrap:anywhere;\">Break DMG %<br><input class=\"nte-custom-mod\" type=\"number\" id=\"nte-preview-mod-1-5\" value=\"0\" step=\"any\" disabled title=\"Awaiting verification; not used in calculations\" style=\"box-sizing:border-box; width:100%; padding:4px; border-radius:4px;\"></label></div></details><details class=\"nte-mod-group\" style=\"border:1px solid var(--theme-border-color,#3c4252); border-radius:6px; margin:0 0 8px; padding:8px;\"><summary style=\"font-weight:bold; font-size:0.85em; cursor:pointer;\">Attribute DMG Modifiers <span class=\"nte-mod-count\" style=\"font-weight:normal; font-size:0.85em;\">(0 active)</span></summary><div style=\"display:grid; grid-template-columns:repeat(auto-fit,minmax(100px,1fr)); gap:8px; margin-top:9px; font-size:0.8em;\"><label style=\"min-width:0; overflow-wrap:anywhere;\">Anima DMG %<br><input class=\"nte-custom-mod\" type=\"number\" id=\"nte-preview-mod-2-0\" value=\"0\" step=\"any\" disabled title=\"Awaiting verification; not used in calculations\" style=\"box-sizing:border-box; width:100%; padding:4px; border-radius:4px;\"></label><label style=\"min-width:0; overflow-wrap:anywhere;\">Cosmos DMG %<br><input class=\"nte-custom-mod\" type=\"number\" id=\"nte-preview-mod-2-1\" value=\"0\" step=\"any\" disabled title=\"Awaiting verification; not used in calculations\" style=\"box-sizing:border-box; width:100%; padding:4px; border-radius:4px;\"></label><label style=\"min-width:0; overflow-wrap:anywhere;\">Chaos DMG %<br><input class=\"nte-custom-mod\" type=\"number\" id=\"nte-preview-mod-2-2\" value=\"0\" step=\"any\" disabled title=\"Awaiting verification; not used in calculations\" style=\"box-sizing:border-box; width:100%; padding:4px; border-radius:4px;\"></label><label style=\"min-width:0; overflow-wrap:anywhere;\">Lakshana DMG %<br><input class=\"nte-custom-mod\" type=\"number\" id=\"nte-preview-mod-2-3\" value=\"0\" step=\"any\" disabled title=\"Awaiting verification; not used in calculations\" style=\"box-sizing:border-box; width:100%; padding:4px; border-radius:4px;\"></label><label style=\"min-width:0; overflow-wrap:anywhere;\">Psyche DMG %<br><input class=\"nte-custom-mod\" type=\"number\" id=\"nte-preview-mod-2-4\" value=\"0\" step=\"any\" disabled title=\"Awaiting verification; not used in calculations\" style=\"box-sizing:border-box; width:100%; padding:4px; border-radius:4px;\"></label><label style=\"min-width:0; overflow-wrap:anywhere;\">Incantation DMG %<br><input class=\"nte-custom-mod\" type=\"number\" id=\"nte-preview-mod-2-5\" value=\"0\" step=\"any\" disabled title=\"Awaiting verification; not used in calculations\" style=\"box-sizing:border-box; width:100%; padding:4px; border-radius:4px;\"></label><label style=\"min-width:0; overflow-wrap:anywhere;\">Mental DMG %<br><input class=\"nte-custom-mod\" type=\"number\" id=\"nte-preview-mod-2-6\" value=\"0\" step=\"any\" disabled title=\"Awaiting verification; not used in calculations\" style=\"box-sizing:border-box; width:100%; padding:4px; border-radius:4px;\"></label></div></details><details class=\"nte-mod-group\" style=\"border:1px solid var(--theme-border-color,#3c4252); border-radius:6px; margin:0 0 8px; padding:8px;\"><summary style=\"font-weight:bold; font-size:0.85em; cursor:pointer;\">Ability DMG Modifiers <span class=\"nte-mod-count\" style=\"font-weight:normal; font-size:0.85em;\">(0 active)</span></summary><div style=\"display:grid; grid-template-columns:repeat(auto-fit,minmax(100px,1fr)); gap:8px; margin-top:9px; font-size:0.8em;\"><label style=\"min-width:0; overflow-wrap:anywhere;\">Basic Attack DMG %<br><input class=\"nte-custom-mod\" type=\"number\" id=\"nte-preview-mod-3-0\" value=\"0\" step=\"any\" disabled title=\"Awaiting verification; not used in calculations\" style=\"box-sizing:border-box; width:100%; padding:4px; border-radius:4px;\"></label><label style=\"min-width:0; overflow-wrap:anywhere;\">Redirect Skill DMG %<br><input class=\"nte-custom-mod\" type=\"number\" id=\"nte-preview-mod-3-1\" value=\"0\" step=\"any\" disabled title=\"Awaiting verification; not used in calculations\" style=\"box-sizing:border-box; width:100%; padding:4px; border-radius:4px;\"></label><label style=\"min-width:0; overflow-wrap:anywhere;\">Ultimate DMG %<br><input class=\"nte-custom-mod\" type=\"number\" id=\"nte-preview-mod-3-2\" value=\"0\" step=\"any\" disabled title=\"Awaiting verification; not used in calculations\" style=\"box-sizing:border-box; width:100%; padding:4px; border-radius:4px;\"></label><label style=\"min-width:0; overflow-wrap:anywhere;\">Support Skill DMG %<br><input class=\"nte-custom-mod\" type=\"number\" id=\"nte-preview-mod-3-3\" value=\"0\" step=\"any\" disabled title=\"Awaiting verification; not used in calculations\" style=\"box-sizing:border-box; width:100%; padding:4px; border-radius:4px;\"></label><label style=\"min-width:0; overflow-wrap:anywhere;\">Summon DMG %<br><input class=\"nte-custom-mod\" type=\"number\" id=\"nte-preview-mod-3-4\" value=\"0\" step=\"any\" disabled title=\"Awaiting verification; not used in calculations\" style=\"box-sizing:border-box; width:100%; padding:4px; border-radius:4px;\"></label><label style=\"min-width:0; overflow-wrap:anywhere;\">Critical Riposte DMG %<br><input class=\"nte-custom-mod\" type=\"number\" id=\"nte-preview-mod-3-5\" value=\"0\" step=\"any\" disabled title=\"Awaiting verification; not used in calculations\" style=\"box-sizing:border-box; width:100%; padding:4px; border-radius:4px;\"></label><label style=\"min-width:0; overflow-wrap:anywhere;\">Air Attack DMG %<br><input class=\"nte-custom-mod\" type=\"number\" id=\"nte-preview-mod-3-6\" value=\"0\" step=\"any\" disabled title=\"Awaiting verification; not used in calculations\" style=\"box-sizing:border-box; width:100%; padding:4px; border-radius:4px;\"></label><label style=\"min-width:0; overflow-wrap:anywhere;\">Charged Attack DMG %<br><input class=\"nte-custom-mod\" type=\"number\" id=\"nte-preview-mod-3-7\" value=\"0\" step=\"any\" disabled title=\"Awaiting verification; not used in calculations\" style=\"box-sizing:border-box; width:100%; padding:4px; border-radius:4px;\"></label><label style=\"min-width:0; overflow-wrap:anywhere;\">Damage over Time DMG %<br><input class=\"nte-custom-mod\" type=\"number\" id=\"nte-preview-mod-3-8\" value=\"0\" step=\"any\" disabled title=\"Awaiting verification; not used in calculations\" style=\"box-sizing:border-box; width:100%; padding:4px; border-radius:4px;\"></label></div></details><details class=\"nte-mod-group\" style=\"border:1px solid var(--theme-border-color,#3c4252); border-radius:6px; margin:0 0 8px; padding:8px;\"><summary style=\"font-weight:bold; font-size:0.85em; cursor:pointer;\">Defensive &amp; Support Modifiers <span class=\"nte-mod-count\" style=\"font-weight:normal; font-size:0.85em;\">(0 active)</span></summary><div style=\"display:grid; grid-template-columns:repeat(auto-fit,minmax(100px,1fr)); gap:8px; margin-top:9px; font-size:0.8em;\"><label style=\"min-width:0; overflow-wrap:anywhere;\">Healing Bonus %<br><input class=\"nte-custom-mod\" type=\"number\" id=\"nte-preview-mod-4-0\" value=\"0\" step=\"any\" disabled title=\"Awaiting verification; not used in calculations\" style=\"box-sizing:border-box; width:100%; padding:4px; border-radius:4px;\"></label><label style=\"min-width:0; overflow-wrap:anywhere;\">Healing Received %<br><input class=\"nte-custom-mod\" type=\"number\" id=\"nte-preview-mod-4-1\" value=\"0\" step=\"any\" disabled title=\"Awaiting verification; not used in calculations\" style=\"box-sizing:border-box; width:100%; padding:4px; border-radius:4px;\"></label><label style=\"min-width:0; overflow-wrap:anywhere;\">Shield Strength %<br><input class=\"nte-custom-mod\" type=\"number\" id=\"nte-preview-mod-4-2\" value=\"0\" step=\"any\" disabled title=\"Awaiting verification; not used in calculations\" style=\"box-sizing:border-box; width:100%; padding:4px; border-radius:4px;\"></label><label style=\"min-width:0; overflow-wrap:anywhere;\">DMG Reduction %<br><input class=\"nte-custom-mod\" type=\"number\" id=\"nte-preview-mod-4-3\" value=\"0\" step=\"any\" disabled title=\"Awaiting verification; not used in calculations\" style=\"box-sizing:border-box; width:100%; padding:4px; border-radius:4px;\"></label><label style=\"min-width:0; overflow-wrap:anywhere;\">Anima RES %<br><input class=\"nte-custom-mod\" type=\"number\" id=\"nte-preview-mod-4-4\" value=\"0\" step=\"any\" disabled title=\"Awaiting verification; not used in calculations\" style=\"box-sizing:border-box; width:100%; padding:4px; border-radius:4px;\"></label><label style=\"min-width:0; overflow-wrap:anywhere;\">Cosmos RES %<br><input class=\"nte-custom-mod\" type=\"number\" id=\"nte-preview-mod-4-5\" value=\"0\" step=\"any\" disabled title=\"Awaiting verification; not used in calculations\" style=\"box-sizing:border-box; width:100%; padding:4px; border-radius:4px;\"></label><label style=\"min-width:0; overflow-wrap:anywhere;\">Chaos RES %<br><input class=\"nte-custom-mod\" type=\"number\" id=\"nte-preview-mod-4-6\" value=\"0\" step=\"any\" disabled title=\"Awaiting verification; not used in calculations\" style=\"box-sizing:border-box; width:100%; padding:4px; border-radius:4px;\"></label><label style=\"min-width:0; overflow-wrap:anywhere;\">Lakshana RES %<br><input class=\"nte-custom-mod\" type=\"number\" id=\"nte-preview-mod-4-7\" value=\"0\" step=\"any\" disabled title=\"Awaiting verification; not used in calculations\" style=\"box-sizing:border-box; width:100%; padding:4px; border-radius:4px;\"></label><label style=\"min-width:0; overflow-wrap:anywhere;\">Psyche RES %<br><input class=\"nte-custom-mod\" type=\"number\" id=\"nte-preview-mod-4-8\" value=\"0\" step=\"any\" disabled title=\"Awaiting verification; not used in calculations\" style=\"box-sizing:border-box; width:100%; padding:4px; border-radius:4px;\"></label><label style=\"min-width:0; overflow-wrap:anywhere;\">Incantation RES %<br><input class=\"nte-custom-mod\" type=\"number\" id=\"nte-preview-mod-4-9\" value=\"0\" step=\"any\" disabled title=\"Awaiting verification; not used in calculations\" style=\"box-sizing:border-box; width:100%; padding:4px; border-radius:4px;\"></label><label style=\"min-width:0; overflow-wrap:anywhere;\">Mental RES %<br><input class=\"nte-custom-mod\" type=\"number\" id=\"nte-preview-mod-4-10\" value=\"0\" step=\"any\" disabled title=\"Awaiting verification; not used in calculations\" style=\"box-sizing:border-box; width:100%; padding:4px; border-radius:4px;\"></label></div></details><details class=\"nte-mod-group\" style=\"border:1px solid var(--theme-border-color,#3c4252); border-radius:6px; margin:0 0 8px; padding:8px;\"><summary style=\"font-weight:bold; font-size:0.85em; cursor:pointer;\">Resource &amp; Speed Modifiers <span class=\"nte-mod-count\" style=\"font-weight:normal; font-size:0.85em;\">(0 active)</span></summary><div style=\"display:grid; grid-template-columns:repeat(auto-fit,minmax(100px,1fr)); gap:8px; margin-top:9px; font-size:0.8em;\"><label style=\"min-width:0; overflow-wrap:anywhere;\">Charge Efficiency %<br><input class=\"nte-custom-mod\" type=\"number\" id=\"nte-preview-mod-5-0\" value=\"0\" step=\"any\" disabled title=\"Awaiting verification; not used in calculations\" style=\"box-sizing:border-box; width:100%; padding:4px; border-radius:4px;\"></label><label style=\"min-width:0; overflow-wrap:anywhere;\">Max Stamina<br><input class=\"nte-custom-mod\" type=\"number\" id=\"nte-preview-mod-5-1\" value=\"0\" step=\"any\" disabled title=\"Awaiting verification; not used in calculations\" style=\"box-sizing:border-box; width:100%; padding:4px; border-radius:4px;\"></label><label style=\"min-width:0; overflow-wrap:anywhere;\">Stamina Consumption %<br><input class=\"nte-custom-mod\" type=\"number\" id=\"nte-preview-mod-5-2\" value=\"0\" step=\"any\" disabled title=\"Awaiting verification; not used in calculations\" style=\"box-sizing:border-box; width:100%; padding:4px; border-radius:4px;\"></label><label style=\"min-width:0; overflow-wrap:anywhere;\">Stamina Recovery %<br><input class=\"nte-custom-mod\" type=\"number\" id=\"nte-preview-mod-5-3\" value=\"0\" step=\"any\" disabled title=\"Awaiting verification; not used in calculations\" style=\"box-sizing:border-box; width:100%; padding:4px; border-radius:4px;\"></label><label style=\"min-width:0; overflow-wrap:anywhere;\">Attack Speed %<br><input class=\"nte-custom-mod\" type=\"number\" id=\"nte-preview-mod-5-4\" value=\"0\" step=\"any\" disabled title=\"Awaiting verification; not used in calculations\" style=\"box-sizing:border-box; width:100%; padding:4px; border-radius:4px;\"></label><label style=\"min-width:0; overflow-wrap:anywhere;\">Cooldown Reduction %<br><input class=\"nte-custom-mod\" type=\"number\" id=\"nte-preview-mod-5-5\" value=\"0\" step=\"any\" disabled title=\"Awaiting verification; not used in calculations\" style=\"box-sizing:border-box; width:100%; padding:4px; border-radius:4px;\"></label><label style=\"min-width:0; overflow-wrap:anywhere;\">Movement Speed %<br><input class=\"nte-custom-mod\" type=\"number\" id=\"nte-preview-mod-5-6\" value=\"0\" step=\"any\" disabled title=\"Awaiting verification; not used in calculations\" style=\"box-sizing:border-box; width:100%; padding:4px; border-radius:4px;\"></label></div></details><details class=\"nte-mod-group\" style=\"border:1px solid var(--theme-border-color,#3c4252); border-radius:6px; margin:0 0 8px; padding:8px;\"><summary style=\"font-weight:bold; font-size:0.85em; cursor:pointer;\">Penetration &amp; Enemy Modifiers <span class=\"nte-mod-count\" style=\"font-weight:normal; font-size:0.85em;\">(0 active)</span></summary><div style=\"display:grid; grid-template-columns:repeat(auto-fit,minmax(100px,1fr)); gap:8px; margin-top:9px; font-size:0.8em;\"><label style=\"min-width:0; overflow-wrap:anywhere;\">DEF Ignore %<br><input class=\"nte-custom-mod\" type=\"number\" id=\"nte-preview-mod-6-0\" value=\"0\" step=\"any\" disabled title=\"Awaiting verification; not used in calculations\" style=\"box-sizing:border-box; width:100%; padding:4px; border-radius:4px;\"></label><label style=\"min-width:0; overflow-wrap:anywhere;\">Universal RES Ignore %<br><input class=\"nte-custom-mod\" type=\"number\" id=\"nte-preview-mod-6-1\" value=\"0\" step=\"any\" disabled title=\"Awaiting verification; not used in calculations\" style=\"box-sizing:border-box; width:100%; padding:4px; border-radius:4px;\"></label><label style=\"min-width:0; overflow-wrap:anywhere;\">Enemy DEF Reduction %<br><input class=\"nte-custom-mod\" type=\"number\" id=\"nte-preview-mod-6-2\" value=\"0\" step=\"any\" disabled title=\"Awaiting verification; not used in calculations\" style=\"box-sizing:border-box; width:100%; padding:4px; border-radius:4px;\"></label><label style=\"min-width:0; overflow-wrap:anywhere;\">Enemy RES Reduction %<br><input class=\"nte-custom-mod\" type=\"number\" id=\"nte-preview-mod-6-3\" value=\"0\" step=\"any\" disabled title=\"Awaiting verification; not used in calculations\" style=\"box-sizing:border-box; width:100%; padding:4px; border-radius:4px;\"></label><label style=\"min-width:0; overflow-wrap:anywhere;\">Enemy DMG Taken Increase %<br><input class=\"nte-custom-mod\" type=\"number\" id=\"nte-preview-mod-6-4\" value=\"0\" step=\"any\" disabled title=\"Awaiting verification; not used in calculations\" style=\"box-sizing:border-box; width:100%; padding:4px; border-radius:4px;\"></label><label style=\"min-width:0; overflow-wrap:anywhere;\">Anima RES Ignore %<br><input class=\"nte-custom-mod\" type=\"number\" id=\"nte-preview-mod-6-5\" value=\"0\" step=\"any\" disabled title=\"Awaiting verification; not used in calculations\" style=\"box-sizing:border-box; width:100%; padding:4px; border-radius:4px;\"></label><label style=\"min-width:0; overflow-wrap:anywhere;\">Cosmos RES Ignore %<br><input class=\"nte-custom-mod\" type=\"number\" id=\"nte-preview-mod-6-6\" value=\"0\" step=\"any\" disabled title=\"Awaiting verification; not used in calculations\" style=\"box-sizing:border-box; width:100%; padding:4px; border-radius:4px;\"></label><label style=\"min-width:0; overflow-wrap:anywhere;\">Chaos RES Ignore %<br><input class=\"nte-custom-mod\" type=\"number\" id=\"nte-preview-mod-6-7\" value=\"0\" step=\"any\" disabled title=\"Awaiting verification; not used in calculations\" style=\"box-sizing:border-box; width:100%; padding:4px; border-radius:4px;\"></label><label style=\"min-width:0; overflow-wrap:anywhere;\">Lakshana RES Ignore %<br><input class=\"nte-custom-mod\" type=\"number\" id=\"nte-preview-mod-6-8\" value=\"0\" step=\"any\" disabled title=\"Awaiting verification; not used in calculations\" style=\"box-sizing:border-box; width:100%; padding:4px; border-radius:4px;\"></label><label style=\"min-width:0; overflow-wrap:anywhere;\">Psyche RES Ignore %<br><input class=\"nte-custom-mod\" type=\"number\" id=\"nte-preview-mod-6-9\" value=\"0\" step=\"any\" disabled title=\"Awaiting verification; not used in calculations\" style=\"box-sizing:border-box; width:100%; padding:4px; border-radius:4px;\"></label><label style=\"min-width:0; overflow-wrap:anywhere;\">Incantation RES Ignore %<br><input class=\"nte-custom-mod\" type=\"number\" id=\"nte-preview-mod-6-10\" value=\"0\" step=\"any\" disabled title=\"Awaiting verification; not used in calculations\" style=\"box-sizing:border-box; width:100%; padding:4px; border-radius:4px;\"></label><label style=\"min-width:0; overflow-wrap:anywhere;\">Mental RES Ignore %<br><input class=\"nte-custom-mod\" type=\"number\" id=\"nte-preview-mod-6-11\" value=\"0\" step=\"any\" disabled title=\"Awaiting verification; not used in calculations\" style=\"box-sizing:border-box; width:100%; padding:4px; border-radius:4px;\"></label><label style=\"min-width:0; overflow-wrap:anywhere;\">Enemy Anima RES Reduction %<br><input class=\"nte-custom-mod\" type=\"number\" id=\"nte-preview-mod-6-12\" value=\"0\" step=\"any\" disabled title=\"Awaiting verification; not used in calculations\" style=\"box-sizing:border-box; width:100%; padding:4px; border-radius:4px;\"></label><label style=\"min-width:0; overflow-wrap:anywhere;\">Enemy Cosmos RES Reduction %<br><input class=\"nte-custom-mod\" type=\"number\" id=\"nte-preview-mod-6-13\" value=\"0\" step=\"any\" disabled title=\"Awaiting verification; not used in calculations\" style=\"box-sizing:border-box; width:100%; padding:4px; border-radius:4px;\"></label><label style=\"min-width:0; overflow-wrap:anywhere;\">Enemy Chaos RES Reduction %<br><input class=\"nte-custom-mod\" type=\"number\" id=\"nte-preview-mod-6-14\" value=\"0\" step=\"any\" disabled title=\"Awaiting verification; not used in calculations\" style=\"box-sizing:border-box; width:100%; padding:4px; border-radius:4px;\"></label><label style=\"min-width:0; overflow-wrap:anywhere;\">Enemy Lakshana RES Reduction %<br><input class=\"nte-custom-mod\" type=\"number\" id=\"nte-preview-mod-6-15\" value=\"0\" step=\"any\" disabled title=\"Awaiting verification; not used in calculations\" style=\"box-sizing:border-box; width:100%; padding:4px; border-radius:4px;\"></label><label style=\"min-width:0; overflow-wrap:anywhere;\">Enemy Psyche RES Reduction %<br><input class=\"nte-custom-mod\" type=\"number\" id=\"nte-preview-mod-6-16\" value=\"0\" step=\"any\" disabled title=\"Awaiting verification; not used in calculations\" style=\"box-sizing:border-box; width:100%; padding:4px; border-radius:4px;\"></label><label style=\"min-width:0; overflow-wrap:anywhere;\">Enemy Incantation RES Reduction %<br><input class=\"nte-custom-mod\" type=\"number\" id=\"nte-preview-mod-6-17\" value=\"0\" step=\"any\" disabled title=\"Awaiting verification; not used in calculations\" style=\"box-sizing:border-box; width:100%; padding:4px; border-radius:4px;\"></label><label style=\"min-width:0; overflow-wrap:anywhere;\">Enemy Mental RES Reduction %<br><input class=\"nte-custom-mod\" type=\"number\" id=\"nte-preview-mod-6-18\" value=\"0\" step=\"any\" disabled title=\"Awaiting verification; not used in calculations\" style=\"box-sizing:border-box; width:100%; padding:4px; border-radius:4px;\"></label></div></details><div style=\"display:flex; flex-wrap:wrap; gap:8px; align-items:center; justify-content:space-between;\"><span id=\"nte-mod-total\" aria-live=\"polite\" style=\"font-size:0.8em;\">0 active modifiers</span><button type=\"button\" id=\"nte-clear-modifiers\" style=\"padding:5px 9px; border:1px solid var(--theme-border-color,#666); border-radius:5px; background:transparent; color:inherit; cursor:pointer;\">Clear Modifiers</button></div></section>",
                        '<div id="nte-output" style="padding:16px; border-radius:8px; background:var(--theme-page-background-color,#13151a); border:1px solid var(--theme-border-color,#333);"></div>',
                    '</div>',
                '</div>',
            '</div>'
        ];
        $container.html(htmlParts.join(''));

        // v0.7.1 UI preview only. The calculation engine remains the v0.7.0 baseline.
        var colourMode = 'normal';
        var colourPalettes = {
            protan: ['#145478','#875b08','#55427f','#286d8b','#795125','#59456f','#376978','#624b27'],
            deutan: ['#145478','#875b08','#55427f','#286d8b','#795125','#59456f','#376978','#624b27'],
            tritan: ['#8b3d2c','#21666b','#803e70','#5e574d','#693e31','#31646a','#784e6f','#45474c'],
            mono: ['#303030','#505050','#3c3c3c','#616161','#262626','#484848','#565656','#363636']
        };
        function accessiblePieceBackground(id) {
            var palette = getProp(colourPalettes, colourMode) || colourPalettes.mono;
            var bg = atIndex(palette, (id - 1) % palette.length);
            var patterns = [
                'repeating-linear-gradient(45deg,transparent 0 6px,rgba(255,255,255,.22) 6px 8px)',
                'repeating-linear-gradient(-45deg,transparent 0 6px,rgba(255,255,255,.22) 6px 8px)',
                'repeating-linear-gradient(0deg,transparent 0 6px,rgba(255,255,255,.22) 6px 8px)',
                'repeating-linear-gradient(90deg,transparent 0 6px,rgba(255,255,255,.22) 6px 8px)'
            ];
            return atIndex(patterns, (id - 1) % patterns.length) + ',' + bg;
        }
        function applyColourMode(mode) {
            colourMode = getProp(colourPalettes, mode) ? mode : 'normal';
            $('#nte-colour-mode').val(colourMode);
            $('#nte-calc-wrap').attr('data-colour-mode', colourMode);
            try { window.localStorage.setItem('nte-colour-mode-v1', colourMode); } catch (e) { /* optional persistence */ }
        }
        if (!document.getElementById('nte-accessibility-preview-css')) {
            var aStyle = mw.util.addCSS(
                '#nte-calc-wrap[data-colour-mode]:not([data-colour-mode="normal"]) {color:#f5f5f5!important;background:#17191e!important;--theme-page-background-color:#1e2025;--theme-page-text-color:#f5f5f5;--theme-accent-color:#e5e5e5;--theme-border-color:#999;}'+
                '#nte-calc-wrap[data-colour-mode]:not([data-colour-mode="normal"]) :is(h3,h4,h5,span,strong,label,summary,button,td,th,p,div):not(.nte-grid-cell){color:#f5f5f5!important;}'+
                '#nte-calc-wrap[data-colour-mode]:not([data-colour-mode="normal"]) button{background:#292c33!important;border:1px solid #aaa!important;}'+
                '#nte-calc-wrap[data-colour-mode]:not([data-colour-mode="normal"]) :is(input,select,button,summary):focus-visible{outline:3px solid #fff;outline-offset:2px;}'+
                '#nte-calc-wrap[data-colour-mode="mono"]{filter:grayscale(1);}'+
                '#nte-custom-modifiers input:disabled{opacity:.55;cursor:not-allowed;}'+
                '#nte-custom-modifiers summary:focus-visible{outline:2px solid currentColor;outline-offset:3px;}'
            );
            if (aStyle) aStyle.id = 'nte-accessibility-preview-css';
        }
        var storedColourMode = 'normal';
        try { storedColourMode = window.localStorage.getItem('nte-colour-mode-v1') || 'normal'; } catch(e) { /* optional persistence */ }
        applyColourMode(storedColourMode);
        $('#nte-colour-mode').on('change', function() {
            applyColourMode($(this).val());
            recalculate(); renderGrid();
        });
        function updateCustomModifierCounts() {
            var total = 0;
            $('#nte-custom-modifiers .nte-mod-group').each(function() {
                var count = $(this).find('input.nte-custom-mod:enabled').filter(function() { var n = Number($(this).val()); return Number.isFinite(n) && n !== 0; }).length;
                $(this).find('.nte-mod-count').text('(' + count + ' active)');
                total += count;
            });
            $('#nte-mod-total').text(total + ' active modifier' + (total === 1 ? '' : 's'));
        }
        function clearCustomModifiers() {
            $('#nte-custom-modifiers .nte-custom-mod').val(0);
            updateCustomModifierCounts();
        }
        $('#nte-clear-modifiers').on('click', function() { clearCustomModifiers(); recalculate(); });
        var HardcodedShapes = {
            "EquipmentGeometry_Hen2":      [{r:0,c:0},{r:0,c:1}],
            "EquipmentGeometry_Shu2":      [{r:0,c:0},{r:1,c:0}],
            "EquipmentGeometry_Hen3":      [{r:0,c:0},{r:0,c:-1},{r:0,c:1}],
            "EquipmentGeometry_Shu3":      [{r:0,c:0},{r:-1,c:0},{r:1,c:0}],
            "EquipmentGeometry_ZhiJiao1":  [{r:0,c:0},{r:1,c:0},{r:1,c:1}],
            "EquipmentGeometry_ZhiJiao2":  [{r:0,c:0},{r:0,c:1},{r:1,c:0}],
            "EquipmentGeometry_ZhiJiao3":  [{r:0,c:0},{r:0,c:1},{r:1,c:1}],
            "EquipmentGeometry_ZhiJiao4":  [{r:0,c:0},{r:1,c:-1},{r:1,c:0}],
            "EquipmentGeometry_Hen4":      [{r:0,c:0},{r:0,c:-1},{r:0,c:1},{r:0,c:2}],
            "EquipmentGeometry_Shu4":      [{r:0,c:0},{r:-1,c:0},{r:1,c:0},{r:2,c:0}],
            "EquipmentGeometry_Z3":        [{r:0,c:0},{r:0,c:1},{r:1,c:-1},{r:1,c:0}],
            "EquipmentGeometry_Z4":        [{r:0,c:0},{r:0,c:1},{r:-1,c:1},{r:1,c:0}]
        };

        var SkillLabelMap = {
            "Female": {
                "melee1": "Appraisal (1st Hit)", "melee2": "Appraisal (2nd Hit)", "melee3": "Appraisal (3rd Hit)", "melee4": "Appraisal (4th Hit)", "melee5": "Appraisal (5th Hit)",
                "airattack": "Appraisal - Break (Plunge)", "airattack1": "Appraisal - Break (Plunge)",
                "perfectevade": "Flash of Inspiration (Critical Riposte)", "perfectevade1": "Flash of Inspiration (Critical Riposte)",
                "skill1": "Appraise and Engrave", "skill2": "Appraise and Engrave (Extra Hit)", "skill3": "Appraise and Engrave (Extra Hit)",
                "qte": "Rift Blossom (Support)", "qte1": "Rift Blossom (Support)",
                "ultraskill": "Divide by Zero (Ultimate)", "ultraskill1": "Divide by Zero (Ultimate)"
            },
            "Adler": {
                "melee1": "Deliverance (1st Hit)", "melee2": "Deliverance (2nd Hit)", "melee3": "Deliverance (3rd Hit)", "melee4": "Deliverance (4th Hit)", "melee5": "Deliverance (5th Hit)",
                "aim": "Liberation (Aim)", "branch1": "Liberation (Aim)", "branch": "Liberation (Aim)",
                "airattack": "Ignorance (Plunge)", "airattack1": "Ignorance (Plunge)",
                "perfectevade": "Revelation (Critical Riposte)", "perfectevade1": "Revelation (Critical Riposte)",
                "skill": "Evil's Bane (1st Hit)", "skill1": "Evil's Bane (1st Hit)", "skill2": "Evil's Bane (2nd Hit)", "skill3": "Evil's Bane (3rd Hit)",
                "qte": "Pristine Reflection (Support)", "qte1": "Pristine Reflection (Support)",
                "ultraskill": "Tranquility (Ultimate)", "ultraskill1": "Tranquility (Ultimate)"
            },
            "Akane": {
                "melee1": "Stringblade (1st Hit)", "melee2": "Stringblade (2nd Hit)", "melee3": "Stringblade (3rd Hit)", "melee4": "Stringblade (4th Hit)",
                "airattack1": "Stage Dive (Plunge)", "perfectevade1": "Featherblade Reverb (Critical Riposte)",
                "skill1": "Rhythm Wave (Overtone)", "skill2": "Rhythm Wave (Reverb Field)", "skill3": "Synced Resonance (Overtone)", "skill4": "Synced Resonance (Reverb Field)",
                "qte": "Altered Chord (Support)", "qte1": "Altered Chord (Support)",
                "ultraskill": "Sonic Boom (Stage 1)", "ultraskill1": "Sonic Boom (Stage 1)", "ultraskill2": "Sonic Boom (Stage 2)"
            }
        };
        $.extend(SkillLabelMap, {
            "blackbird": {
                "melee1": "Fleeting Shadow (1st Hit)", "melee2": "Fleeting Shadow (2nd Hit)", "melee3": "Fleeting Shadow (3rd Hit)", "melee4": "Fleeting Shadow (4th Hit)", "melee5": "Fleeting Shadow (5th Hit)",
                "evolvemelee1": "Pyreflame (1st Hit)", "evolvemelee2": "Pyreflame (2nd Hit)", "evolvemelee3": "Pyreflame (3rd Hit)", "evolvemelee4": "Pyreflame (4th Hit)", "evolvemelee5": "Pyreflame (5th Hit)",
                "branch1": "Roostcall (Charged)", "branch": "Roostcall (Charged)", "evolvebranch1": "Bestowed Grace", "evolvebranch2": "Tidings Unto All",
                "airattack1": "Lingering Affliction (Plunge)", "evolveairattack1": "Searing Scar (Plunge)",
                "perfectevade1": "Avian Instinct (Critical Riposte)", "evolveperfectevade1": "Born of Calamity (Critical Riposte)",
                "skill1": "Netherplume Rite", "skill2": "Forsaken Bird (Co-op)", "evolveskill1": "Flames of Deliverance",
                "qte": "Judgment Upon Me (Support)", "qte1": "Judgment Upon Me (Support)", "evolveqte1": "Naught but Mercy (Support)",
                "ultraskill": "Requies Animarum (Ultimate)", "ultraskill1": "Requies Animarum (Ultimate)", "ultraskill2": "Flammae in Unum (Witch Ult)", "evolveultraskill1": "Flammae in Unum (Witch Ult)"
            },
            "Cang": {
                "melee1": "Walk the Talk (1st Hit)", "melee2": "Walk the Talk (2nd Hit)", "melee3": "Walk the Talk (3rd Hit)", "melee4": "Walk the Talk (4th Hit)", "melee5": "Walk the Talk (5th Hit)",
                "branch1": "Formless Words", "branch2": "Unrestrained Words",
                "airattack1": "In the Wind (Plunge)", "perfectevade1": "Truth Exposed (Critical Riposte)",
                "skill1": "Silenced Thought", "skill2": "Such Crime", "skill3": "Heart of Heaven and Earth",
                "qte": "Break Time Over (Support)", "qte1": "Break Time Over (Support)",
                "ultraskill": "Judgment of Autumn (Ultimate)", "ultraskill1": "Judgment of Autumn (Ultimate)"
            },
            "chaos": {
                "melee1": "Pursuit (1st Hit)", "melee2": "Pursuit (2nd Hit)", "melee3": "Pursuit (3rd Hit)", "melee4": "Pursuit (4th Hit)", "melee5": "Pursuit (5th Hit)",
                "branch1": "Final Verdict (1st Hit)", "branch2": "Final Verdict (2nd Hit)",
                "airattack1": "Overturn (Plunge)", "perfectevade1": "Intuition / Instinct (Critical Riposte)",
                "skill1": "Doubtmark (Shot)", "skill2": "Doubtmark (Bite)",
                "qte": "Onslaught (Support)", "qte1": "Onslaught (Support)",
                "ultraskill": "Retribution (Ultimate)", "ultraskill1": "Retribution (Ultimate)"
            },
            "Chiichan": {
                "melee1": "Exiled Swordplay (1st Hit)", "melee2": "Exiled Swordplay (2nd Hit)", "melee3": "Exiled Swordplay (3rd Hit)", "melee4": "Exiled Swordplay (4th Hit)", "melee5": "Exiled Swordplay (5th Hit)",
                "branch1": "Blighted Vale (Branch)", "branch": "Blighted Vale (Branch)",
                "airattack1": "Bountiful Grain (Plunge)", "perfectevade1": "Minsky Moment (Critical Riposte)",
                "skill1": "Pink Paws: No Grain", "skill2": "Pink Paws: Half Grain", "skill3": "Pink Paws: Full Grain",
                "qte": "Temporary Entry (Support)", "qte1": "Temporary Entry (Support)",
                "ultraskill": "Zero-Sum Game (Ultimate)", "ultraskill1": "Zero-Sum Game (Ultimate)"
            }
        });
        $.extend(SkillLabelMap, {
            "daffodill": {
                "melee1": "Still Waters (1st Hit)", "melee2": "Still Waters (2nd Hit)", "melee3": "Still Waters (3rd Hit)", "melee4": "Still Waters (4th Hit)", "melee5": "Still Waters (5th Hit)",
                "branch1": "Mirror on Water (Charged)", "branch": "Mirror on Water (Charged)",
                "airattack1": "Crosshair Lock (Plunge)", "perfectevade1": "Close Call (Critical Riposte)",
                "skill1": "Resonance", "skill2": "Echoes (Enhanced)",
                "qte": "Crossed Blades (Support)", "qte1": "Crossed Blades (Support)", "entryattack": "Phantom Step",
                "ultraskill": "Finale (Ultimate)", "ultraskill1": "Finale (Ultimate)"
            },
            "Edgar": {
                "melee1": "Combat Practice (1st Hit)", "melee2": "Combat Practice (2nd Hit)", "melee3": "Combat Practice (3rd Hit)", "melee4": "Combat Practice (4th Hit)", "melee5": "Combat Practice (5th Hit)",
                "airattack1": "Calculated Landing (Plunge)", "perfectevade1": "Crisis is Opportunity (Critical Riposte)",
                "skill1": "Wild Current", "skill2": "Wild Current (Channel)",
                "qte": "Weight of Knowledge (Support)", "qte1": "Weight of Knowledge (Support)",
                "ultraskill": "Finnegan's Wake (Ultimate)", "ultraskill1": "Finnegan's Wake (Ultimate)"
            },
            "elyms": {
                "melee1": "Instant Glitch (1st Hit)", "melee2": "Instant Glitch (2nd Hit)", "melee3": "Instant Glitch (3rd Hit)", "melee4": "Instant Glitch (4th Hit)", "melee5": "Instant Glitch (5th Hit)",
                "meleeb1": "Crosstalk (1st Hit)", "meleeb2": "Crosstalk (2nd Hit)", "meleeb3": "Crosstalk (3rd Hit)",
                "melee31": "Interference (Charged)", "branch": "Interference (Charged)", "branch1": "Interference (Charged)",
                "aimattack": "Memory Anchor (Aimed)", "aimattack1": "Memory Anchor (Aimed)",
                "airattack": "Falling Dream (Plunge)", "airattack1": "Falling Dream (Plunge)",
                "perfectevade": "Okay! Shake on It! (Critical Riposte)", "perfectevade1": "Okay! Shake on It! (Critical Riposte)",
                "skill1": "The Ones Who Left", "skill2": "Intermittent Existence", "skill21": "Intermittent Existence",
                "skill3": "Goodbye to You", "skill31": "Goodbye to You",
                "qte": "I'm Here (Support)", "qte1": "I'm Here (Support)",
                "ultraskill": "Do You Get Deja-Vu (AoE)", "ultraskill1": "Do You Get Deja-Vu (AoE)", "ultraskill2": "Do You Get Deja-Vu (Single)",
                "ultraskilla1": "Do You Get Deja-Vu (AoE)", "ultraskilla2": "Do You Get Deja-Vu (Single)",
                "ultraskillb1": "Remembrance (AoE)", "ultraskillb2": "Remembrance (Single)"
            },
            "Fadia": {
                "melee1": "Wordless Rejection (1st Hit)", "melee2": "Wordless Rejection (2nd Hit)", "melee3": "Wordless Rejection (3rd Hit)", "melee4": "Wordless Rejection (4th Hit)", "melee5": "Wordless Rejection (5th Hit)",
                "airattack1": "Falling Contempt (Plunge)", "perfectevade1": "Evasion Trigger (Critical Riposte)",
                "skill1": "Existence", "skill2": "Destructive Experience",
                "qte": "Outsider (Support)", "qte1": "Outsider (Support)",
                "ultraskill": "Agony to Euphoria (Ultimate)", "ultraskill1": "Agony to Euphoria (Ultimate)"
            },
            "Haniel": {
                "melee1": "Genesse Technique (1st Hit)", "melee2": "Genesse Technique (2nd Hit)", "melee3": "Genesse Technique (3rd Hit)", "melee4": "Genesse Technique (4th Hit)", "melee5": "Genesse Technique (5th Hit)",
                "branch1": "Paranormal Cannon (Charged)", "branch": "Paranormal Cannon (Charged)",
                "airattack1": "Paranormal Entrance (Plunge)", "perfectevade1": "Ace Sweep (Critical Riposte)",
                "skill1": "Silent Moonlit Forest Guardian", "skill2": "Ensemble",
                "qte": "Easter Egg Time (Support)", "qte1": "Easter Egg Time (Support)",
                "ultraskill": "A Melody Named Haniel (Ultimate)", "ultraskill1": "A Melody Named Haniel (Ultimate)"
            }
        });
        $.extend(SkillLabelMap, {
            "Hathor": {
                "melee1": "Rapid Delivery (1st Hit)", "melee2": "Rapid Delivery (2nd Hit)", "melee3": "Rapid Delivery (3rd Hit)", "melee4": "Rapid Delivery (4th Hit)", "melee5": "Rapid Delivery (5th Hit)",
                "branch1": "Final Dispatch (Charged)", "branch": "Final Dispatch (Charged)",
                "airattack1": "To The Skies (Plunge)", "perfectevade1": "Zero-Error Operation (Critical Riposte)",
                "skill1": "Aerial Command (Press)", "skill2": "Aerial Command (Hold)",
                "exskill1": "Cyclone Strike (1st Hit)", "exskill2": "Cyclone Strike (2nd Hit)", "exskill3": "Cyclone Strike (3rd Hit)",
                "qte": "Impact Point Designation (Support)", "qte1": "Impact Point Designation (Support)",
                "ultraskill": "Rider Express (Ultimate)", "ultraskill1": "Rider Express (Ultimate)"
            },
            "Jin": {
                "melee1": "Misty Moon Style (1st Hit)", "melee2": "Misty Moon Style (2nd Hit)", "melee3": "Misty Moon Style (3rd Hit)", "melee4": "Misty Moon Style (4th Hit)", "melee5": "Misty Moon Style (5th Hit)",
                "branch1": "Rippling Waves (Charged)", "branch": "Rippling Waves (Charged)",
                "airattack1": "Crescent (Plunge)", "perfectevade1": "Half Moment (Critical Riposte)",
                "skill1": "Present Replay", "qte": "Shopkeeper's Authority (Support)", "qte1": "Shopkeeper's Authority (Support)",
                "ultraskill": "World's Tide (Cast)", "ultraskill1": "World's Tide (Cast)",
                "ultraskillmelee1": "World's Tide: Katana (1st Hit)", "ultraskillmelee2": "World's Tide: Katana (2nd Hit)", "ultraskillmelee3": "World's Tide: Katana (3rd Hit)",
                "ultraskillmelee4": "World's Tide: Katana (4th Hit)", "ultraskillmelee5": "World's Tide: Katana (5th Hit)", "ultraskillmelee6": "World's Tide: Finisher"
            },
            "Kuhara": {
                "melee1": "When Secrets Take Shape (1st Hit)", "melee2": "When Secrets Take Shape (2nd Hit)", "melee3": "When Secrets Take Shape (3rd Hit)", "melee4": "When Secrets Take Shape (4th Hit)", "melee5": "When Secrets Take Shape (5th Hit)",
                "branch1": "Info-Guided Arts (Charged)", "branch": "Info-Guided Arts (Charged)", "branchpower1": "Rose Pact Bullet",
                "aimattack1": "Opportunity Lock-On (Aim)", "airattack1": "Bird's Eye View (Plunge)", "perfectevade1": "Turning the Tide (Critical Riposte)",
                "skill1": "Intel Hunter", "seed": "Lethal Rose Pact (DoT)", "boom": "Pact Settlement", "autoboom": "Pact Settlement (Auto)",
                "qte": "Intel Lock-On (Support)", "qte1": "Intel Lock-On (Support)",
                "ultraskill": "Final Reckoning (Ultimate)", "ultraskill1": "Final Reckoning (Ultimate)"
            },
            "Lacrimosa": {
                "melee1": "Tomato Percussion (1st Hit)", "melee2": "Tomato Percussion (2nd Hit)", "melee3": "Tomato Percussion (3rd Hit)", "melee4": "Tomato Percussion (4th Hit)", "melee5": "Tomato Percussion (5th Hit)",
                "meleemoda1": "Tomato Metal (1st Hit)", "meleemoda2": "Tomato Metal (2nd Hit)", "meleemoda3": "Tomato Metal (3rd Hit)", "meleemoda4": "Tomato Metal (4th Hit)", "meleemoda5": "Tomato Metal (5th Hit)",
                "switchmoda": "Flavor Variation (Melee to Ranged)", "switchmodb": "Flavor Variation (Ranged to Melee)",
                "airattack1": "Lycopersicum Meteors (Plunge)", "perfectevade1": "fff Rest (Critical Riposte)",
                "skill1": "Morning Tomato", "dot": "Nightmare (DoT)", "blood": "Nightmare (DoT)",
                "qte": "Microwake (Support)", "qte1": "Microwake (Support)",
                "ultraskill": "Working Day Judgement (Ultimate)", "ultraskill1": "Working Day Judgement (Truck)", "ultraskill2": "Working Day Judgement (Car)"
            }
        });
        $.extend(SkillLabelMap, {
            "radio": {
                "melee1": "Poltergeist CQC (1st Hit)", "melee2": "Poltergeist CQC (2nd Hit)", "melee3": "Poltergeist CQC (3rd Hit)",
                "melee41": "Poltergeist CQC (4th Hit - Part 1)", "melee42": "Poltergeist CQC (4th Hit - Part 2)", "melee43": "Poltergeist CQC (4th Hit - Part 3)", "melee4": "Poltergeist CQC (4th Hit - Part 4)",
                "melee5": "Poltergeist CQC (5th Hit)",
                "branch": "Spectral Smack (Charged)", "branch1": "Spectral Smack (Charged)",
                "airattack": "Spectral Entrance (Plunge)", "airattack1": "Spectral Entrance (Plunge)",
                "perfectevade": "Ghosthand Counter (Critical Riposte)", "perfectevade1": "Ghosthand Counter (Critical Riposte)",
                "xiaozhenskill1": "Spectral Rush (Xiaozhen)",
                "skill": "Full-Frequency Pulse", "skill1": "Full-Frequency Pulse",
                "lte": "Synced Strike (Linko)", "ltexiaozhen": "Synced Strike (Xiaozhen)", "lteteammate": "Synced Strike (Ally)",
                "qte": "Spectral Cross (Support)", "qte1": "Spectral Cross (Support)",
                "ultraskill": "Oversync (Multi-Hit)", "ultraskill1": "Oversync (Multi-Hit)",
                "ultraskillaoe": "Oversync (Area)", "ultraskill3": "Oversync (Burst)"
            },
            "Mint": {
                "melee1": "Perfect Containment (1st Hit)", "melee2": "Perfect Containment (2nd Hit)", "melee3": "Perfect Containment (3rd Hit)", "melee4": "Perfect Containment (4th Hit)", "melee5": "Perfect Containment (5th Hit)",
                "branch1": "Minty Whirlwind (Charged)", "branch": "Minty Whirlwind (Charged)",
                "airattack1": "Justice from Above (Plunge)", "perfectevade1": "Caramel Crisp (Critical Riposte)",
                "skill1": "Ultimate: Super Claws", "qte": "Ultimate: Invincible Tornado Slash (Support)", "qte1": "Ultimate: Invincible Tornado Slash (Support)",
                "ultraskill": "Ultimate: Thunderous Whirlwind Slash", "ultraskill1": "Ultimate: Thunderous Whirlwind Slash (Impact)", "ultraskill2": "Ultimate: Thunderous Whirlwind Slash (Combo)", "ultraskill3": "Ultimate: Thunderous Whirlwind Slash (Slash)"
            },
            "mitsuki": {
                "melee1": "Legato (1st Hit)", "melee2": "Legato (2nd Hit)", "melee3": "Legato (3rd Hit)", "melee4": "Legato (4th Hit)",
                "evadebranch": "Staccato (Hold Dodge)", "airattack1": "Portamento (Plunge)",
                "perfectevade1": "Syncopation (Critical Riposte)", "perfectevadeattackevade": "Syncopation (Cadenza Blast)",
                "skill1": "Cadenza Aria", "qte": "Dissonance (Support)", "qte1": "Dissonance (Support)",
                "ultraskill": "Canon Chorus (Ultimate)", "ultraskill1": "Canon Chorus (Ultimate)"
            },
            "Nanally": {
                "melee1": "Colucci Secret Skill (1st Hit)", "melee2": "Colucci Secret Skill (2nd Hit)", "melee3": "Colucci Secret Skill (3rd Hit)", "melee4": "Colucci Secret Skill (4th Hit)", "melee5": "Colucci Secret Skill (5th Hit)",
                "extraatk1": "Heavy Hitter! (1st Hit)", "extraatk2": "Heavy Hitter! (2nd Hit)", "extraatk3": "Heavy Hitter! (3rd Hit)",
                "aimattack1": "Colucci Secret Gundo (Aim)", "airattack1": "Grand Entrance! (Plunge)", "perfectevade1": "Can't Touch This! (Critical Riposte)",
                "skill1": "Colucci Howling Technique", "qte": "Justice from Above (Support)", "qte1": "Justice from Above (Support)",
                "ultraskill": "Colucci Ultimate Technique", "ultraskill1": "Colucci Ultimate Technique",
                "catmelee1": "Underboss: Basic (1st Hit)", "catmelee2": "Underboss: Basic (2nd Hit)", "catmelee3": "Underboss: Basic (3rd Hit)", "catmelee4": "Underboss: Basic (4th Hit)", "catmelee5": "Underboss: Basic (5th Hit)",
                "catskill": "Underboss: Skill", "catqte": "Underboss: Support", "catairatk": "Underboss: Plunge", "catperfectevadedmg": "Underboss: Riposte"
            }
        });
        $.extend(SkillLabelMap, {
            "oneiroi": {
                "melee1": "Collaboration (1st Hit)", "melee2": "Collaboration (2nd Hit)", "melee3": "Collaboration (3rd Hit)", "melee4": "Collaboration (4th Hit)", "melee5": "Collaboration (5th Hit)",
                "branch1": "Daydream (1st Instance)", "branch2": "Daydream (2nd Instance)", "branch3": "Daydream (3rd Instance)", "branch4": "Lucid Dream",
                "airattack1": "Wakey-Wakey (Plunge)", "perfectevade1": "Reflexive Response (Critical Riposte)",
                "skill1": "Self-Identity Extension", "qte": "Bang! (Support)", "qte1": "Bang! (Support)",
                "ultraskill": "3.8-Billion-Year Mirage (Ultimate)", "ultraskill1": "3.8-Billion-Year Mirage (Post-Cast)", "ultraskill5": "3.8-Billion-Year Mirage (DoT)",
                "sheep1skill1": "Morpheus: Sweet Dreams", "sheep1skill2": "Morpheus: Deep Slumber",
                "sheep2skill1": "Icelos: Little Prick", "sheep2skill2": "Icelos: Double Dose",
                "sheep3skill1": "Phantasos: Lullaby Time", "sheep3skill2": "Phantasos: Off-Key", "sheepqte": "Lambs: Support Skill"
            },
            "Sagiri": {
                "melee1": "Kiroumaru Headbutt (1st Hit)", "melee2": "Kiroumaru Headbutt (2nd Hit)", "melee3": "Kiroumaru Headbutt (3rd Hit)", "melee4": "Kiroumaru Headbutt (4th Hit)", "melee5": "Kiroumaru Headbutt (5th Hit)",
                "airattack1": "Swallow (Plunge)", "perfectevade1": "Mischief (Critical Riposte)",
                "skill1": "Burp (Press)", "skill2": "Gravity Eater (Hold)",
                "qte": "Squash! (Support)", "qte1": "Squash! (Support)",
                "ultraskill": "Feast of Gluttony (Ultimate)", "ultraskill1": "Feast of Gluttony (Gravity Slurry)"
            },
            "shinku": {
                "melee1": "Special Combat Arts (1st Hit)", "melee2": "Special Combat Arts (2nd Hit)", "melee3": "Special Combat Arts (3rd Hit)", "melee4": "Special Combat Arts (4th Hit)", "melee5": "Special Combat Arts (5th Hit)",
                "melee6": "Tidal Assault (1st Hit)", "melee7": "Tidal Assault (2nd Hit)", "melee8": "Tidal Assault (3rd Hit)", "melee9": "Tidal Assault (4th Hit)", "melee10": "Tidal Assault (5th Hit)",
                "branch11": "Special Combat Arts (Altered)", "branch21": "Tidal Assault (Scorn)",
                "airattack1": "Arrowfall (Plunge)", "airattack21": "Hammerfall (Surging Plunge)",
                "perfectevade1": "Split-Second Victory (Critical Riposte)", "perfectevade21": "No Respite (Surging Riposte)",
                "skill11": "High-Speed Breach", "skill21": "Scarlet Descent (1st Hit)", "skill22": "Scarlet Descent (2nd Hit)",
                "qte": "Breaching Tactics (Support)", "qte1": "Breaching Tactics (Support)",
                "ultraskill1": "Crimson Fury (Ultimate)", "ultraskill2": "Crimson Judgment", "ultraskill3": "Dragonflame Verdict"
            },
            "Skia": {
                "melee1": "Arresting Art (1st Hit)", "melee2": "Arresting Art (2nd Hit)", "melee3": "Arresting Art (3rd Hit)", "melee4": "Arresting Art (4th Hit)", "melee5": "Arresting Art (5th Hit)",
                "shadow1": "Fang Thrust", "sneakatk1": "Fang Thrust (Gnaw Extra)", "sneakatkquit1": "Shadow Hound Gnaw (Outro)",
                "airattack1": "Territory Control (Plunge)", "perfectevade1": "Pen to Paper (Critical Riposte)",
                "skill1": "Shadow Hound Chase (Quad Strike)", "skill2": "Shadow Hound Chase (Dive)",
                "qte": "Arrest Warrant (Support)", "qte1": "Arrest Warrant (Support)",
                "ultraskill1": "The Pack (Spread)", "ultraskill2": "The Pack (Converge)"
            },
            "zankou": {
                "melee1": "Wildfire (1st Hit)", "melee2": "Wildfire (2nd Hit)", "melee3": "Wildfire (3rd Hit)", "melee4": "Wildfire (4th Hit)", "melee5": "Wildfire (5th Hit)",
                "magicmelee1": "Nightmare Waltz (1st Hit)", "magicmelee2": "Nightmare Waltz (2nd Hit)", "magicmelee3": "Nightmare Waltz (3rd Hit)", "magicmelee4": "Nightmare Waltz (4th Hit)",
                "branch1": "Flickering Shadow (Charged)", "magicbranch1": "Moonfall (Illusion Charged)",
                "airattack1": "Broken Twigs (Plunge)", "perfectevade1": "Voidstep (Critical Riposte)",
                "skill1": "Sanguine Dash", "skill2": "Sanguine Dash (Enhanced)", "skill3": "Soulcross", "skill4": "Soulcross (Enhanced)",
                "qte": "Stoked Flame (Support)", "qte1": "Stoked Flame (Support)",
                "ultraskill1": "Inferno Flamenco", "ultraskill2": "Inferno Flamenco (Enhanced)", "ultraskill3": "Bloodfeast Reverie",
                "dotdamage": "Heartwrench (DoT)", "ultradotdamage": "Vile Ash (DoT)"
            }
        });
        var placedPieces = [];
        var nextPieceId = 1;
        var hoverCell = null;

        function resolveSkillLabel(charId, rawSuffix) {
            var cleanKey = rawSuffix.toLowerCase().replace(/[^a-z0-9]/g, '');
            var charLabels = getRowCI(SkillLabelMap, charId);
            if (charLabels) {
                var mapped = getRowCI(charLabels, cleanKey) || getRowCI(charLabels, cleanKey + '1');
                if (mapped) return mapped;
                var hitMatch = cleanKey.match(/^([a-z]+\d+)(\d+)$/);
                if (hitMatch) {
                    var basePart = getRowCI(charLabels, atIndex(hitMatch, 1));
                    if (basePart) return basePart + ' - Hit ' + atIndex(hitMatch, 2);
                }
            }
            if (cleanKey.indexOf('airattack') !== -1) return 'Plunge Attack';
            if (cleanKey.indexOf('perfectevade') !== -1) return 'Critical Riposte';
            if (cleanKey.indexOf('aimattack') !== -1) return 'Aimed Shot';
            if (cleanKey.indexOf('branch') !== -1) return 'Charged / Branch Attack';
            var mMelee = cleanKey.match(/^melee(\d+)$/);
            if (mMelee) return 'Basic Attack ' + atIndex(mMelee, 1);
            var mSkill = cleanKey.match(/^skill(\d+)$/);
            if (mSkill) return 'Skill Hit ' + atIndex(mSkill, 1);
            var mUlt = cleanKey.match(/^ultraskill(\d*)$/);
            if (mUlt) return 'Ultimate' + (atIndex(mUlt, 1) ? (' Hit ' + atIndex(mUlt, 1)) : '');
            if (cleanKey.indexOf('qte') !== -1) return 'Support Skill';
            return rawSuffix.replace(/_/g, ' ');
        }

        function getCharSkills(charId) {
            if (charSkillCache.has(charId)) return charSkillCache.get(charId);
            var numId = getProp(CharAwakenIdMap, charId) || '';
            var shortNum = numId ? numId.slice(-3) : '';
            var p1 = ('GE_Player_' + charId + '_').toLowerCase();
            var p2 = shortNum ? ('GE_Player_' + charId + shortNum + '_').toLowerCase() : p1;
            var keys = Object.keys(db.skillDamage || {});
            var found = [];
            keys.forEach(function(k) {
                var kLow = k.toLowerCase();
                if (kLow.indexOf('test') !== -1 || kLow.indexOf('unarmed') !== -1 || kLow.indexOf('boss') !== -1) return;
                if (kLow.indexOf('shield') !== -1 || kLow.indexOf('heal') !== -1 || kLow.indexOf('buff') !== -1 || kLow.indexOf('recover') !== -1 || kLow.indexOf('restore') !== -1) return;
                var matchedPrefix = '';
                if (kLow.indexOf(p1) === 0) matchedPrefix = p1;
                else if (kLow.indexOf(p2) === 0) matchedPrefix = p2;
                else if (charId.toLowerCase() === 'radio' && kLow.indexOf('ge_xiaozhen_') === 0) matchedPrefix = 'ge_';
                if (matchedPrefix && kLow.slice(-7) === '_damage') {
                    var row = getProp(db.skillDamage, k);
                    if (!row) return;
                    var hasAtk = $.isArray(row.AtkRateBaseArray) && row.AtkRateBaseArray.length > 0 && atIndex(row.AtkRateBaseArray, 0) > 0.001;
                    var hasDef = $.isArray(row.DefRateBaseArray) && row.DefRateBaseArray.length > 0 && atIndex(row.DefRateBaseArray, 0) > 0.001;
                    var hasHP  = $.isArray(row.HPRateBaseArray)  && row.HPRateBaseArray.length > 0  && atIndex(row.HPRateBaseArray, 0) > 0.001;
                    if (!hasAtk && !hasDef && !hasHP) return;
                    var rawSuffix = k.slice(matchedPrefix.length, -7);
                    var prettyLabel = resolveSkillLabel(charId, rawSuffix);
                    var catRaw = row.DamageSourceCategory || '';
                    var cat = 'normal';
                    var tag = '[Basic] ';
                    if (catRaw.indexOf('ULTRA') !== -1 || kLow.indexOf('ultra') !== -1 || kLow.indexOf('entryattack') !== -1) { cat = 'ult'; tag = '[Ult] '; }
                    else if (catRaw.indexOf('SKILL') !== -1 || kLow.indexOf('skill') !== -1) { cat = 'skill'; tag = '[Skill] '; }
                    else if (catRaw.indexOf('SWITCH') !== -1 || kLow.indexOf('qte') !== -1 || kLow.indexOf('lte') !== -1) { cat = 'qte'; tag = '[Support] '; }
                    else if (catRaw.indexOf('DODGE') !== -1) { cat = 'normal'; tag = '[Evade] '; }
                    found.push({ key: k, cat: cat, label: tag + prettyLabel, row: row });
                }
            });
            if (!found.length) {
                found.push({ key: 'custom_100', cat: 'normal', label: '[Basic] Basic Attack', row: { AtkRateBaseArray: [1.0] } });
            }
            charSkillCache.set(charId, found);
            return found;
        }
        var SubStatMeta = [
            { id: "none", label: "-- None --", isPct: false, baseVal: 0 },
            { id: "AtkUp", label: "ATK%", isPct: true, baseVal: 3.75 },
            { id: "AtkAdd", label: "Flat ATK", isPct: false, baseVal: 52 },
            { id: "DefUp", label: "DEF%", isPct: true, baseVal: 5.25 },
            { id: "DefAdd", label: "Flat DEF", isPct: false, baseVal: 45 },
            { id: "HPMaxUp", label: "HP%", isPct: true, baseVal: 3.75 },
            { id: "HPMaxAdd", label: "Flat HP", isPct: false, baseVal: 360 },
            { id: "CritBase", label: "CRIT Rate%", isPct: true, baseVal: 3.00 },
            { id: "CritDamageBase", label: "CRIT DMG%", isPct: true, baseVal: 6.00 },
            { id: "DamageUpGeneralBase", label: "DMG%", isPct: true, baseVal: 3.75 },
            { id: "MagBase", label: "Cycle Intensity", isPct: false, baseVal: 18 },
            { id: "UnbalIntensityBase", label: "Break Intensity", isPct: false, baseVal: 18 }
        ];

        function findSubMeta(statId) {
            for (var i = 0; i < SubStatMeta.length; i++) {
                var item = atIndex(SubStatMeta, i);
                if (item && item.id === statId) return item;
            }
            return null;
        }

        function getUnlockedSubSlots(lvl) {
            return Math.min(4, Math.max(0, Math.floor((parseInt(lvl, 10) || 0) / 5)));
        }
        function getFixedSubValue(statId, tier) {
            var meta = findSubMeta(statId);
            if (!meta || meta.id === 'none') return 0;
            var rMult = (getProp(QualityInfo, tier) || { mult: 1.0 }).mult;
            var rawVal = meta.baseVal * rMult;
            return meta.isPct ? Number(rawVal.toFixed(2)) : Math.round(rawVal);
        }

        function formatFixedSubValue(statId, tier) {
            var meta = findSubMeta(statId);
            if (!meta || meta.id === 'none') return '—';
            var v = getFixedSubValue(statId, tier);
            return '+' + (meta.isPct ? v.toFixed(2) + '%' : v.toLocaleString());
        }

        function buildSubOptionsHtml(tier) {
            return SubStatMeta.map(function(st) {
                if (st.id === 'none') return '<option value="none">-- None --</option>';
                var valStr = formatFixedSubValue(st.id, tier);
                return '<option value="' + st.id + '">' + mw.html.escape(st.label) + ' (' + valStr + ')</option>';
            }).join('');
        }

        var coreSubs = ["none", "none", "none", "none"];

        function formatSubListText(subIds, tier, lvl) {
            var out = [];
            var maxSlots = getUnlockedSubSlots(lvl);
            for (var i = 0; i < maxSlots; i++) {
                var stId = atIndex(subIds || [], i);
                if (stId && stId !== 'none') {
                    var sMeta = findSubMeta(stId);
                    out.push((sMeta ? sMeta.label : stId) + ': ' + formatFixedSubValue(stId, tier));
                }
            }
            return out;
        }
        function renderCoreSubsUI() {
            var cTier = $('#nte-core-tier').val() || 'ORANGE';
            var cLvl = Math.max(0, Math.min(20, parseInt($('#nte-core-lvl').val(), 10) || 0));
            var unlocked = getUnlockedSubSlots(cLvl);
            var optsHtml = buildSubOptionsHtml(cTier);
            var html = '';
            for (var i = 0; i < 4; i++) {
                var reqLvl = (i + 1) * 5;
                if (i >= unlocked) {
                    html += '<div style="padding:4px 6px; border-radius:4px; background:rgba(0,0,0,0.25); border:1px dashed #333; font-size:0.75em; opacity:0.55; text-align:center;">Slot ' + (i + 1) + ': Unlocks at +' + reqLvl + '</div>';
                } else {
                    var curSub = atIndex(coreSubs, i) || 'none';
                    var valText = formatFixedSubValue(curSub, cTier);
                    html += '<div style="display:flex; gap:4px; align-items:center;">' +
                        '<select class="nte-core-sub-stat" data-idx="' + i + '" style="flex:1; padding:4px; border-radius:4px; font-size:0.78em;">' + optsHtml + '</select>' +
                        '<span style="min-width:56px; text-align:right; font-size:0.78em; font-weight:bold; color:#fbbf24;">' + valText + '</span>' +
                    '</div>';
                }
            }
            $('#nte-core-subs-list').html(html);
            for (var j = 0; j < unlocked; j++) {
                $('#nte-core-subs-list .nte-core-sub-stat[data-idx="' + j + '"]').val(atIndex(coreSubs, j) || 'none');
            }
        }
        function renderPlacedModulesUI() {
            var $wrap = $('#nte-placed-modules-wrap').empty();
            if (!placedPieces.length) return;
            var html = '<div style="font-size:0.82em; font-weight:bold; color:var(--theme-accent-color,#4da6ff); margin-bottom:6px;">Placed Modules &amp; Fixed Sub-stats (' + placedPieces.length + ')</div>';
            placedPieces.forEach(function(p, idx) {
                var qMeta = getProp(QualityInfo, p.tier) || { label: p.tier, color: '#fff' };
                var mStats = getModuleDualStats(p.cells.length, p.tier, p.level);
                var shapeName = getProp(ShapeLabels, p.shape) || p.shape;
                var unlocked = getUnlockedSubSlots(p.level);
                var modOptsHtml = buildSubOptionsHtml(p.tier);
                html += '<div style="padding:8px; margin-bottom:8px; border-radius:6px; background:rgba(255,255,255,0.03); border-left:4px solid ' + p.color + '; border-top:1px solid rgba(255,255,255,0.08); border-right:1px solid rgba(255,255,255,0.08); border-bottom:1px solid rgba(255,255,255,0.08);">' +
                    '<div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap; margin-bottom:6px; font-size:0.82em;">' +
                        '<span><strong>Module #' + p.id + ': ' + mw.html.escape(shapeName) + '</strong> <span style="color:' + qMeta.color + ';">[' + qMeta.label + ']</span> <span class="nte-mod-dual-disp" data-piece-id="' + p.id + '">(+' + mStats.atk + ' ATK, +' + mStats.hp + ' HP)</span></span>' +
                        '<div style="display:flex; align-items:center; gap:6px;">' +
                            '<label style="margin:0; font-size:0.95em;">Lv: <input type="number" class="nte-mod-lvl-inp" data-piece-id="' + p.id + '" value="' + p.level + '" min="0" max="20" style="width:46px; padding:2px 4px; border-radius:3px; text-align:center;"></label>' +
                            '<button type="button" class="nte-btn-rem-mod" data-piece-id="' + p.id + '" style="padding:2px 7px; border-radius:4px; border:1px solid #a33; background:transparent; color:#f66; cursor:pointer; font-size:0.85em;">Remove</button>' +
                        '</div>' +
                    '</div>' +
                    '<div style="display:grid; grid-template-columns:1fr 1fr; gap:5px;">';
                for (var s = 0; s < 4; s++) {
                    var reqLvl = (s + 1) * 5;
                    if (s >= unlocked) {
                        html += '<div style="padding:3px 5px; border-radius:4px; background:rgba(0,0,0,0.25); border:1px dashed #333; font-size:0.74em; opacity:0.55; text-align:center;">Slot ' + (s + 1) + ': Unlocks at +' + reqLvl + '</div>';
                    } else {
                        var stId = atIndex(p.subs, s) || 'none';
                        var sValText = formatFixedSubValue(stId, p.tier);
                        html += '<div style="display:flex; gap:4px; align-items:center;">' +
                            '<select class="nte-mod-sub-stat" data-piece-id="' + p.id + '" data-idx="' + s + '" style="flex:1; padding:3px 4px; border-radius:4px; font-size:0.78em;">' + modOptsHtml + '</select>' +
                            '<span style="min-width:52px; text-align:right; font-size:0.78em; font-weight:bold; color:#34d399;">' + sValText + '</span>' +
                        '</div>';
                    }
                }
                html += '</div></div>';
            });
            $wrap.html(html);
            placedPieces.forEach(function(p) {
                var unlocked = getUnlockedSubSlots(p.level);
                for (var s = 0; s < unlocked; s++) {
                    var stId = atIndex(p.subs, s) || 'none';
                    $wrap.find('.nte-mod-sub-stat[data-piece-id="' + p.id + '"][data-idx="' + s + '"]').val(stId);
                }
            });
        }
        function findCharEquipRow(tableObj, charId) {
            if (!tableObj || !charId) return null;
            var exact = getRowCI(tableObj, 'EquipmentSlots_' + charId) || getRowCI(tableObj, charId);
            if (exact) return exact;
            var target = charId.toLowerCase();
            var keys = Object.keys(tableObj);
            for (var i = 0; i < keys.length; i++) {
                var k = atIndex(keys, i);
                if (!k) continue;
                var kLower = k.toLowerCase();
                if (kLower === target || kLower.indexOf(target + '_') === 0 || kLower.indexOf('_' + target) !== -1) {
                    return getProp(tableObj, k);
                }
            }
            return null;
        }

        function getCharMatrix(charId) {
            var slotRow = findCharEquipRow(db.equipSlots, charId);
            var mat = [];
            if (slotRow && $.isArray(slotRow.EquipmentSlots)) {
                for (var r = 0; r < slotRow.EquipmentSlots.length; r++) {
                    var rObj = atIndex(slotRow.EquipmentSlots, r);
                    var rowNums = typeof rObj === 'string' ? rObj.split(',').map(function(n) { return Number($.trim(n)); }) :
                                  ($.isArray(rObj) ? rObj.map(Number) : null);
                    if (rowNums && rowNums.length >= 7) mat.push(rowNums);
                }
            }
            if (mat.length < 7) {
                mat = [];
                for (var fr = 0; fr < 7; fr++) {
                    var fRow = [];
                    for (var fc = 0; fc < 7; fc++) fRow.push((fr === 3 && fc === 3) ? -1 : 0);
                    mat.push(fRow);
                }
            }
            return { matrix: mat, ownerGrid: Number(slotRow && slotRow.OwnerGridCount) || 3 };
        }

        function getShapeCells(shapeName, anchorR, anchorC) {
            var offsets = getProp(HardcodedShapes, shapeName) || [{r:0,c:0}];
            return offsets.map(function(pt) { return { r: anchorR + pt.r, c: anchorC + pt.c }; });
        }

        function renderMiniShapeSvg(shapeName, isMatched) {
            var offsets = getProp(HardcodedShapes, shapeName) || [{r:0,c:0}];
            var fill = isMatched ? '#10b981' : '#64748b';
            var rects = offsets.map(function(pt) {
                var x = (pt.c + 1) * 7 + 1;
                var y = (pt.r + 1) * 7 + 1;
                return '<rect x="' + x + '" y="' + y + '" width="6" height="6" rx="1" fill="' + fill + '"/>';
            }).join('');
            return '<svg width="32" height="32" viewBox="0 0 35 35" style="vertical-align:middle; background:#0d0f13; border-radius:3px; border:1px solid #334155;">' + rects + '</svg>';
        }

        function getModuleDualStats(tileCount, tier, lvl) {
            var count = Math.max(1, Math.min(4, tileCount));
            var t = tier || 'ORANGE';
            var l = Math.max(0, Math.min(20, lvl || 0));
            return {
                atk: Math.floor(evalCurve(getRowCI(db.equipBase, 'AtkAdd_' + count + '_ITEM_QUALITY_' + t), l)),
                hp:  Math.floor(evalCurve(getRowCI(db.equipBase, 'HPMaxAdd_' + count + '_ITEM_QUALITY_' + t), l))
            };
        }
        function updatePiecePreview() {
            var selShape = $('#nte-piece-shape').val();
            var tier = $('#nte-piece-tier').val() || 'ORANGE';
            var lvl = Math.max(0, Math.min(20, parseInt($('#nte-piece-lvl').val(), 10) || 0));
            var stats = getModuleDualStats(getShapeCells(selShape, 3, 3).length, tier, lvl);
            var qLabel = (getProp(QualityInfo, tier) || { label: tier }).label;
            $('#nte-piece-preview').html(qLabel + ' +' + lvl + ' Module: <strong style="color:#34d399;">+' + stats.atk + ' ATK</strong> &amp; <strong style="color:#60a5fa;">+' + stats.hp + ' HP</strong>');
        }

        function canPlace(matrix, cells) {
            for (var i = 0; i < cells.length; i++) {
                var cell = atIndex(cells, i);
                var r = cell.r, c = cell.c;
                if (r < 0 || r >= 7 || c < 0 || c >= 7) return false;
                var rowArr = atIndex(matrix, r);
                if (!rowArr || Number(atIndex(rowArr, c)) === -1) return false;
                for (var p = 0; p < placedPieces.length; p++) {
                    var piece = atIndex(placedPieces, p);
                    for (var k = 0; k < piece.cells.length; k++) {
                        var pCell = atIndex(piece.cells, k);
                        if (pCell.r === r && pCell.c === c) return false;
                    }
                }
            }
            return true;
        }

        function loadRecommendedPlan(charId) {
            placedPieces = [];
            var planId = getProp(CharPlanIdMap, charId);
            var planRow = (planId ? getRowCI(db.equipPlans, planId) : null) || findCharEquipRow(db.equipPlans, charId);
            if (!planRow) {
                mw.notify('No recommended board preset found for ' + (getProp(CharNameMap, charId) || charId) + '.', { type: 'warn' });
                return;
            }
            if (planRow.CoreID) {
                var suitMatch = atIndex(planRow.CoreID.split('_'), 0) || '';
                Object.keys(SuitMeta).forEach(function(sk) {
                    var meta = getProp(SuitMeta, sk);
                    if (meta && meta.name.toLowerCase().indexOf(suitMatch.toLowerCase()) !== -1) $('#nte-core-suit').val(sk);
                });
                if (planRow.CoreID.toLowerCase().indexOf('orange') !== -1) $('#nte-core-tier').val('ORANGE');
                else if (planRow.CoreID.toLowerCase().indexOf('purple') !== -1) $('#nte-core-tier').val('PURPLE');
                else if (planRow.CoreID.toLowerCase().indexOf('blue') !== -1) $('#nte-core-tier').val('BLUE');
            }
            if ($.isArray(planRow.CoreMainAttrList) && planRow.CoreMainAttrList.length) {
                var prefAttr = atIndex(planRow.CoreMainAttrList, 0);
                if (prefAttr && $('#nte-core-main option[value="' + prefAttr + '"]').length) $('#nte-core-main').val(prefAttr);
            }
            if (typeof planRow.CoreLvl === 'number') $('#nte-core-lvl').val(planRow.CoreLvl);
            var matrix = getCharMatrix(charId).matrix;
            var slotList = planRow.EquipmentSlots || [];
            var recLvl = typeof planRow.EquipmentLvl === 'number' ? planRow.EquipmentLvl : 20;
            for (var r = 0; r < slotList.length; r++) {
                var cols = String(atIndex(slotList, r)).split(',');
                for (var c = 0; c < cols.length; c++) {
                    var token = $.trim(atIndex(cols, c));
                    if (token && token !== '0' && token !== '-1') {
                        var geom = getProp(StyleToGeometry, token.split('_').slice(0, 2).join('_'));
                        var tier = token.toLowerCase().indexOf('orange') !== -1 ? 'ORANGE' : (token.toLowerCase().indexOf('purple') !== -1 ? 'PURPLE' : 'BLUE');
                        if (geom) {
                            var cells = getShapeCells(geom, r, c);
                            if (canPlace(matrix, cells)) {
                                var colColor = atIndex(PieceColors, (nextPieceId - 1) % PieceColors.length);
                                placedPieces.push({ id: nextPieceId++, shape: geom, tier: tier, level: recLvl, cells: cells, color: colColor, subs: ["none", "none", "none", "none"] });
                            }
                        }
                    }
                }
            }
        }
        function findPieceById(pId) {
            for (var i = 0; i < placedPieces.length; i++) {
                var item = atIndex(placedPieces, i);
                if (item && item.id === pId) return item;
            }
            return null;
        }

        function updateHoverPreview() {
            $('#nte-grid-board .nte-grid-cell').each(function() {
                var $el = $(this);
                if (!$el.attr('data-piece-id') && $el.attr('data-open') === '1') {
                    $el.css({ background: '#222733', border: '1px solid #384152', cursor: 'pointer' });
                    $el.text('');
                }
            });
            $('#nte-placement-status').text('');
            if (!hoverCell) return;
            var matrix = getCharMatrix($('#nte-char').val()).matrix;
            var hoverRow = atIndex(matrix, hoverCell.r);
            if (!hoverRow || Number(atIndex(hoverRow, hoverCell.c)) === -1) return;
            var pCells = getShapeCells($('#nte-piece-shape').val(), hoverCell.r, hoverCell.c);
            var previewValid = canPlace(matrix, pCells);
            if (colourMode !== "normal") $("#nte-placement-status").text(previewValid ? "✓ Valid placement" : "✕ Invalid placement");
            pCells.forEach(function(pt) {
                if (pt.r >= 0 && pt.r < 7 && pt.c >= 0 && pt.c < 7) {
                    var $t = $('#nte-grid-board .nte-grid-cell[data-r="' + pt.r + '"][data-c="' + pt.c + '"]');
                    if ($t.length && !$t.attr('data-piece-id') && $t.attr('data-open') === '1') {
                        $t.css({
                            background: previewValid ? 'rgba(16, 185, 129, 0.45)' : 'rgba(239, 68, 68, 0.45)',
                            border: previewValid ? '1px solid #10b981' : '1px solid #ef4444',
                            cursor: previewValid ? 'pointer' : 'not-allowed'
                        });
                        if (colourMode !== 'normal') {
                            $t.css({ background: previewValid ? '#185877' : '#82451c', border: previewValid ? '2px solid #fff' : '2px dashed #fff' }).text(previewValid ? '✓' : '✕');
                        }
                    }
                }
            });
        }

        function renderGrid() {
            var charId = $('#nte-char').val();
            var boardInfo = getCharMatrix(charId);
            var matrix = boardInfo.matrix;
            var reqTiles = boardInfo.ownerGrid;
            var specNum = reqTiles === 4 ? 'IV' : (reqTiles === 2 ? 'II' : 'III');
            var matchingTypeCount = 0;
            placedPieces.forEach(function(p) {
                if (p.cells.length === reqTiles) matchingTypeCount++;
            });
            var slotEff = getRowCI(SlotsEffectMap, charId);
            var specText = 'Board Bonus (Type ' + specNum + '): ';
            if (slotEff) {
                specText += matchingTypeCount + '× (' + slotEff.label + ' ea.)';
            } else {
                specText += matchingTypeCount + '× Type ' + specNum + ' Modules';
            }
            $('#nte-board-spec').text(specText);
            var cellMap = {};
            placedPieces.forEach(function(piece) {
                piece.cells.forEach(function(pt, idx) { setProp(cellMap, pt.r + ',' + pt.c, { piece: piece, isAnchor: idx === 0 }); });
            });
            var html = '';
            for (var r = 0; r < 7; r++) {
                var rowVals = atIndex(matrix, r) || [];
                for (var c = 0; c < 7; c++) {
                    var cellVal = Number(atIndex(rowVals, c));
                    var isCore = (r === 3 && c === 3 && cellVal === -1);
                    var isOpen = (cellVal !== -1);
                    var occ = getProp(cellMap, r + ',' + c);
                    var bg = '#161920', border = '1px solid #262a35', label = '', cursor = 'default';
                    if (isCore) {
                        bg = 'linear-gradient(135deg, #d97706, #b45309)'; border = '1px solid #fbbf24'; label = 'CART'; cursor = 'help';
                    } else if (occ) {
                        var p = occ.piece, qMeta = getProp(QualityInfo, p.tier) || { label: p.tier, color: '#fff' };
                        bg = p.color; border = '2px solid ' + qMeta.color; label = occ.isAnchor ? ('+' + p.level) : (p.cells.length + 'T'); cursor = 'pointer';
                        if (colourMode !== 'normal') {
                            bg = accessiblePieceBackground(p.id);
                            border = '2px ' + (p.tier === 'ORANGE' ? 'solid' : p.tier === 'PURPLE' ? 'dashed' : 'dotted') + ' #f3f4f6';
                            label = 'M' + p.id + '<br>' + (occ.isAnchor ? '+' + p.level : p.cells.length + 'T');
                        }
                    } else if (isOpen) {
                        bg = '#222733'; border = '1px solid #384152'; cursor = 'pointer';
                    }
                    html += '<div class="nte-grid-cell" ' + (occ ? 'title="Module ' + occ.piece.id + ' — ' + mw.html.escape((getProp(QualityInfo, occ.piece.tier) || {label:occ.piece.tier}).label) + '" ' : '') + 'data-r="' + r + '" data-c="' + c + '" data-open="' + (isOpen ? '1' : '0') + '" ' +
                        (occ ? 'data-piece-id="' + occ.piece.id + '" ' : '') +
                        (occ && occ.isAnchor ? 'data-anchor="1" ' : '') +
                        'style="width:36px; height:36px; border-radius:4px; background:' + bg + '; border:' + border + '; display:flex; align-items:center; justify-content:center; font-size:0.68em; font-weight:bold; color:#fff; text-align:center; line-height:1.05; cursor:' + cursor + '; box-sizing:border-box;">' + label + '</div>';
                }
            }
            $('#nte-grid-board').html(html);
            updateHoverPreview();
            renderPlacedModulesUI();
        }
        function showGridTooltip(evt, $cell) {
            var $tip = $('#nte-grid-tooltip');
            var pId = $cell.attr('data-piece-id');
            var isCore = ($cell.attr('data-r') === '3' && $cell.attr('data-c') === '3' && $cell.attr('data-open') === '0');
            var html = '';
            if (isCore) {
                var cTier = $('#nte-core-tier').val() || 'ORANGE';
                var cLvl = Math.max(0, Math.min(20, parseInt($('#nte-core-lvl').val(), 10) || 0));
                var cSubs = formatSubListText(coreSubs, cTier, cLvl);
                var cMainText = $('#nte-core-main-preview').text() || 'Cartridge Main Stat: None';
                html = '<div style="font-weight:bold; color:#fbbf24; border-bottom:1px solid #2d3343; padding-bottom:4px; margin-bottom:4px;">Equipped Cartridge</div>' +
                    '<div style="color:#fcd34d;">' + mw.html.escape(cMainText) + '</div>' +
                    (cSubs.length ? ('<div style="margin-top:4px; color:#cbd5e1;"><strong>Sub-stats:</strong><br>' + cSubs.map(mw.html.escape).join('<br>') + '</div>') : '<div style="margin-top:4px; opacity:0.65;">No sub-stats selected</div>');
            } else if (pId) {
                var p = findPieceById(parseInt(pId, 10));
                if (!p) { $tip.hide(); return; }
                var qMeta = getProp(QualityInfo, p.tier) || { label: p.tier, color: '#fff' };
                var mStats = getModuleDualStats(p.cells.length, p.tier, p.level);
                var subTexts = formatSubListText(p.subs, p.tier, p.level);
                var shapeName = getProp(ShapeLabels, p.shape) || p.shape;
                html = '<div style="font-weight:bold; border-left:3px solid ' + p.color + '; padding-left:6px; margin-bottom:4px;">' +
                        'Module: ' + mw.html.escape(shapeName) + '<br><span style="color:' + qMeta.color + '; font-size:0.9em;">' + mw.html.escape(qMeta.label) + ' +' + p.level + '</span>' +
                    '</div>' +
                    '<div style="color:#34d399;">Main ATK: <strong>+' + mStats.atk + '</strong></div>' +
                    '<div style="color:#60a5fa;">Main HP: <strong>+' + mStats.hp + '</strong></div>' +
                    (subTexts.length ? ('<div style="margin-top:4px; padding-top:4px; border-top:1px solid #2d3343; color:#e2e8f0;"><strong>Sub-stats:</strong><br>' + subTexts.map(mw.html.escape).join('<br>') + '</div>') : '<div style="margin-top:4px; opacity:0.65;">No sub-stats selected</div>');
            } else {
                $tip.hide();
                return;
            }
            $tip.html(html).css({ left: (evt.clientX + 14) + 'px', top: (evt.clientY + 14) + 'px' }).show();
        }

        $container.on('mouseenter', '.nte-grid-cell', function(evt) {
            var $cell = $(this);
            showGridTooltip(evt, $cell);
            if ($cell.attr('data-open') !== '1') { hoverCell = null; updateHoverPreview(); return; }
            hoverCell = { r: parseInt($cell.attr('data-r'), 10), c: parseInt($cell.attr('data-c'), 10) };
            updateHoverPreview();
        });
        $container.on('mousemove', '.nte-grid-cell', function(evt) {
            var $tip = $('#nte-grid-tooltip');
            if ($tip.is(':visible')) {
                $tip.css({ left: (evt.clientX + 14) + 'px', top: (evt.clientY + 14) + 'px' });
            }
        });
        $container.on('mouseleave', '#nte-grid-board', function() {
            hoverCell = null;
            updateHoverPreview();
            $('#nte-grid-tooltip').hide();
        });
        $container.on('click', '.nte-grid-cell', function() {
            $('#nte-grid-tooltip').hide();
            var pId = $(this).attr('data-piece-id');
            if (pId) { placedPieces = placedPieces.filter(function(p) { return p.id !== parseInt(pId, 10); }); renderGrid(); recalculate(); return; }
            var r = parseInt($(this).attr('data-r'), 10), c = parseInt($(this).attr('data-c'), 10);
            var matrix = getCharMatrix($('#nte-char').val()).matrix;
            var selShape = $('#nte-piece-shape').val();
            var cells = getShapeCells(selShape, r, c);
            if (canPlace(matrix, cells)) {
                var colColor = atIndex(PieceColors, (nextPieceId - 1) % PieceColors.length);
                placedPieces.push({ id: nextPieceId++, shape: selShape, tier: $('#nte-piece-tier').val() || 'ORANGE', level: Math.max(0, Math.min(20, parseInt($('#nte-piece-lvl').val(), 10) || 0)), cells: cells, color: colColor, subs: ["none", "none", "none", "none"] });
                renderGrid(); recalculate();
            }
        });
        $container.on('click', '.nte-btn-rem-mod', function() {
            var numId = parseInt($(this).attr('data-piece-id'), 10);
            placedPieces = placedPieces.filter(function(p) { return p.id !== numId; });
            renderGrid(); recalculate();
        });
        $container.on('input', '.nte-mod-lvl-inp', function() {
            var pId = parseInt($(this).attr('data-piece-id'), 10);
            var lvl = Math.max(0, Math.min(20, parseInt($(this).val(), 10) || 0));
            var piece = findPieceById(pId);
            if (piece) {
                piece.level = lvl;
                var mStats = getModuleDualStats(piece.cells.length, piece.tier, lvl);
                $container.find('.nte-mod-dual-disp[data-piece-id="' + pId + '"]').text('(+' + mStats.atk + ' ATK, +' + mStats.hp + ' HP)');
                $container.find('#nte-grid-board .nte-grid-cell[data-piece-id="' + pId + '"][data-anchor="1"]').text('+' + lvl);
                recalculate();
            }
        });
        $container.on('change', '.nte-mod-lvl-inp', function() {
            var pId = parseInt($(this).attr('data-piece-id'), 10);
            var lvl = Math.max(0, Math.min(20, parseInt($(this).val(), 10) || 0));
            $(this).val(lvl);
            var piece = findPieceById(pId);
            if (piece) piece.level = lvl;
            renderGrid(); recalculate();
        });
        $container.on('change', '.nte-core-sub-stat', function() {
            var idx = parseInt($(this).attr('data-idx'), 10);
            coreSubs.splice(idx, 1, $(this).val());
            renderCoreSubsUI(); recalculate(); renderGrid();
        });
        $container.on('change', '.nte-mod-sub-stat', function() {
            var pId = parseInt($(this).attr('data-piece-id'), 10);
            var idx = parseInt($(this).attr('data-idx'), 10);
            var piece = findPieceById(pId);
            if (piece) { piece.subs.splice(idx, 1, $(this).val()); renderGrid(); recalculate(); }
        });
        $container.on('change', '.nte-awake-node', function() {
            recalculate();
        });
        $('#nte-btn-clear-board').on('click', function() {
            placedPieces = []; nextPieceId = 1; renderGrid(); recalculate();
        });
        $('#nte-btn-rec-board').on('click', function() {
            loadRecommendedPlan($('#nte-char').val());
            renderCoreSubsUI(); updatePiecePreview(); recalculate(); renderGrid();
        });
        $('#nte-btn-preset-80').on('click', function() {
            $('#nte-char-lvl').val(80); $('#nte-char-stage').val(6);
            $('#nte-arc-lvl').val(80); $('#nte-arc-stage').val(6);
            $('#nte-core-lvl').val(20); $('#nte-piece-lvl').val(20);
            placedPieces.forEach(function(p) { p.level = 20; });
            renderCoreSubsUI(); updatePiecePreview(); recalculate(); renderGrid();
        });
        $('#nte-btn-reset-all').on('click', function() {
            $('#nte-char-lvl').val(1); $('#nte-char-stage').val(0);
            // Bond and account-wide bonuses intentionally retained.
            $container.find('.nte-awake-node').prop('checked', false);
            $('#nte-arc').val('none'); $('#nte-arc-lvl').val(1); $('#nte-arc-stage').val(0); $('#nte-arc-mix').val(1);
            $('#nte-core-suit').val('none'); $('#nte-core-main').val('none');
            $('#nte-cond-set-check').prop('checked', false);
            $('#nte-cond-set-check-out').prop('checked', false);
            $('#nte-core-tier').val('ORANGE'); $('#nte-core-lvl').val(0);
            coreSubs = ["none", "none", "none", "none"];
            renderCoreSubsUI();
            $('#nte-piece-shape').val(atIndex(ShapeOrder, 0));
            $('#nte-piece-tier').val('ORANGE'); $('#nte-piece-lvl').val(0);
            placedPieces = []; nextPieceId = 1; hoverCell = null; $('#nte-grid-tooltip').hide();
            updatePiecePreview();
            $('#nte-lv-normal').val(1); $('#nte-lv-skill').val(1); $('#nte-lv-ult').val(1); $('#nte-lv-qte').val(1);
            $('#nte-pas1-check').prop('checked', false); $('#nte-pas2-check').prop('checked', false);
            clearCustomModifiers();
            renderGrid(); recalculate();
        });
        $('#nte-char').on('change', function() {
            placedPieces = []; nextPieceId = 1;
            $('#nte-bond-check').prop('checked', false);
            $container.find('.nte-awake-node').prop('checked', false);
            $('#nte-pas1-check').prop('checked', false);
            $('#nte-pas2-check').prop('checked', false);
            recalculate(); renderGrid();
        });
        $container.on('change', '#nte-cond-set-check', function() {
            $('#nte-cond-set-check-out').prop('checked', $(this).is(':checked'));
            recalculate(); renderGrid();
        });
        $container.on('change', '#nte-cond-set-check-out', function() {
            $('#nte-cond-set-check').prop('checked', $(this).is(':checked'));
            recalculate(); renderGrid();
        });
        $container.on('input change', 'select, input', function() {
            var $t = $(this);
            if ($t.hasClass('nte-custom-mod')) updateCustomModifierCounts();
            if (this.id === 'nte-colour-mode' || this.id === 'nte-char' || this.id === 'nte-cond-set-check' || this.id === 'nte-cond-set-check-out' || $t.hasClass('nte-core-sub-stat') || $t.hasClass('nte-mod-sub-stat') || $t.hasClass('nte-mod-lvl-inp') || $t.hasClass('nte-awake-node')) return;
            if (this.id === 'nte-core-tier' || this.id === 'nte-core-lvl') renderCoreSubsUI();
            updatePiecePreview(); recalculate(); renderGrid();
        });
        function formatArcBtNotes(subObj) {
            var labels = {
                CritBase: "CRIT Rate", CritDamageBase: "CRIT DMG", AtkUp: "ATK",
                HPMaxUp: "HP", DefUp: "DEF", UnbalIntensityBase: "Break Intensity",
                ChargeGetEfficiencyBase: "Charge Efficiency", HealUpBase: "Healing Bonus"
            };
            var out = [];
            Object.keys(subObj || {}).forEach(function(k) {
                var v = getProp(subObj, k) || 0;
                if (v > 0.0001) {
                    var lbl = getProp(labels, k) || k;
                    if (k === 'UnbalIntensityBase') out.push('+' + Math.floor(v) + ' ' + lbl);
                    else out.push('+' + (v * 100).toFixed(2) + '% ' + lbl);
                }
            });
            return out;
        }
        function recalculate() {
            var charId       = $('#nte-char').val();
            var charStage    = parseInt($('#nte-char-stage').val(), 10) || 0;
            var minCharLv    = charStage === 0 ? 1 : (charStage + 1) * 10;
            var maxCharLv    = charStage === 0 ? 20 : (charStage + 2) * 10;
            var charLvl      = Math.max(minCharLv, Math.min(maxCharLv, parseInt($('#nte-char-lvl').val(), 10) || minCharLv));
            $('#nte-char-lvl').attr({ min: minCharLv, max: maxCharLv }).val(charLvl);
            var checkedAwake = $container.find('.nte-awake-node:checked').length;
            var charRes      = checkedAwake >= 6 ? 2 : (checkedAwake >= 3 ? 1 : 0);
            var bondActive   = $('#nte-bond-check').is(':checked');
            var condSetOn    = $('#nte-cond-set-check').is(':checked');
            var pas1On       = $('#nte-pas1-check').is(':checked');
            var pas2On       = $('#nte-pas2-check').is(':checked');
            var arcId        = $('#nte-arc').val();
            var arcStage     = parseInt($('#nte-arc-stage').val(), 10) || 0;
            var minArcLv     = arcStage === 0 ? 1 : (arcStage + 1) * 10;
            var maxArcLv     = arcStage === 0 ? 20 : (arcStage + 2) * 10;
            var arcLvl       = Math.max(minArcLv, Math.min(maxArcLv, parseInt($('#nte-arc-lvl').val(), 10) || minArcLv));
            $('#nte-arc-lvl').attr({ min: minArcLv, max: maxArcLv }).val(arcLvl);
            var arcMix       = Math.max(1, Math.min(5, parseInt($('#nte-arc-mix').val(), 10) || 1));
            var coreTier     = $('#nte-core-tier').val() || 'ORANGE';
            var coreLvl      = Math.max(0, Math.min(20, parseInt($('#nte-core-lvl').val(), 10) || 0));
            var coreSuit     = $('#nte-core-suit').val() || 'none';
            var coreMain     = $('#nte-core-main').val();
            var $resDisp = $('#nte-char-res-disp');
            if (charRes === 2) {
                $resDisp.text('R2 (Max Resonance)').css({ color: '#fbbf24', borderColor: 'rgba(245,158,11,0.5)' });
            } else if (charRes === 1) {
                $resDisp.text('R1 (Unlocked)').css({ color: '#34d399', borderColor: 'rgba(52,211,153,0.5)' });
            } else {
                $resDisp.text('R0 (None)').css({ color: '#9ca3af', borderColor: '#3c4252' });
            }
            var enNames = getRowCI(AwakenNamesEN, charId);
            var resNames = getRowCI(ResonanceNamesEN, charId);
            var activeAwakeLines = [];
            for (var awIdx = 1; awIdx <= 6; awIdx++) {
                var $awLbl = $('#nte-awake-lbl-' + awIdx);
                var awTitle = enNames ? atIndex(enNames, awIdx - 1) : '';
                if (awTitle) $awLbl.attr('title', 'A' + awIdx + ': ' + awTitle);
                else $awLbl.attr('title', 'Awakening Node A' + awIdx);
                if ($awLbl.find('input').is(':checked')) {
                    activeAwakeLines.push('<span style="color:#93c5fd;"><strong>A' + awIdx + ':</strong> ' + mw.html.escape(awTitle || ('Node ' + awIdx)) + '</span>');
                }
            }
            var activeResLines = [];
            if (charRes >= 1) {
                var r1Txt = (resNames && resNames.r1) ? resNames.r1 : 'R1 Resonance (+1 Basic/Skill/Ult Lv)';
                activeResLines.push('<div style="color:#34d399;"><strong>[R1 Active]</strong> ' + mw.html.escape(r1Txt) + '</div>');
            }
            if (charRes >= 2) {
                var r2Txt = (resNames && resNames.r2) ? resNames.r2 : 'R2 Resonance (Max Resonance)';
                activeResLines.push('<div style="color:#fbbf24;"><strong>[R2 Active]</strong> ' + mw.html.escape(r2Txt) + '</div>');
            }
            if (!activeResLines.length) {
                activeResLines.push('<div style="opacity:0.65;">Active Resonance: None (Select 3 Awakening nodes for R1, 6 for R2)</div>');
            }
            var awakeSummaryHtml = activeResLines.join('') +
                (activeAwakeLines.length ? ('<div style="margin-top:3px;">' + activeAwakeLines.join(' • ') + '</div>') : '<div style="opacity:0.65;">No Awakening nodes selected</div>');
            $('#nte-awake-active-list').html(awakeSummaryHtml);
            var extraAtkP    = (parseFloat($('#nte-bonus-atk').val()) || 0) / 100;
            var extraFlatAtk = parseFloat($('#nte-bonus-flat-atk').val()) || 0;
            var extraDefP    = (parseFloat($('#nte-bonus-def').val()) || 0) / 100;
            var extraFlatDef = parseFloat($('#nte-bonus-flat-def').val()) || 0;
            var extraHPP     = (parseFloat($('#nte-bonus-hp').val()) || 0) / 100;
            var extraFlatHP  = parseFloat($('#nte-bonus-flat-hp').val()) || 0;
            var extraCR      = (parseFloat($('#nte-bonus-cr').val()) || 0) / 100;
            var extraCD      = (parseFloat($('#nte-bonus-cd').val()) || 0) / 100;
            var extraDmgP    = (parseFloat($('#nte-bonus-dmg').val()) || 0) / 100;
            var bondInfo = getRowCI(BondBonusMap, charId);
            if (bondInfo) {
                $('#nte-bond-check').prop('disabled', false);
                $('#nte-bond-label').text(bondInfo.label).css('opacity', bondActive ? '1' : '0.5');
            } else {
                $('#nte-bond-check').prop('checked', false).prop('disabled', true);
                $('#nte-bond-label').text('None (Protagonist)').css('opacity', '0.5');
                bondActive = false;
            }
            var cObj     = getRowCI(db.characters, charId);
            var cBase    = cObj ? cObj.base : {};
            var cLvlMods = parseModifyList(getRowCI(db.playerMod, charId + '_lv_' + charLvl));
            var cStgMods = charStage > 0 ? parseModifyList(getRowCI(db.playerMod, charId + '_stage_' + charStage)) : {};
            var charHP   = Math.floor((cBase.HPMaxBase || 0) + (cLvlMods.HPMaxBase || 0) + (cStgMods.HPMaxBase || 0));
            var charAtk  = Math.floor((cBase.AtkBase || 0)   + (cLvlMods.AtkBase || 0)   + (cStgMods.AtkBase || 0));
            var charDef  = Math.floor((cBase.DefBase || 0)   + (cLvlMods.DefBase || 0)   + (cStgMods.DefBase || 0));
            var charStam = (cBase.EnergyMaxBase || cBase.StaminaBase || 0) + (cLvlMods.EnergyMaxBase || 0) + (cStgMods.EnergyMaxBase || 0);
            var arcObj      = getRowCI(db.arcs, arcId);
            var arcAtk      = 0;
            var arcSubStats = {};
            var mixNotes    = [];
            var btNotes     = [];
            if (arcObj && arcObj.id !== 'none') {
                var upgRow = getRowCI(db.forkUpgrade, arcObj.upgradePack + '_' + arcLvl) ||
                             getRowCI(db.forkUpgrade, arcObj.upgradePack + '_lv' + arcLvl) ||
                             (arcObj.aliasId ? getRowCI(db.forkUpgrade, arcObj.aliasId + '_' + arcLvl) : null) ||
                             getRowCI(db.forkUpgrade, arcObj.id + '_' + arcLvl) ||
                             getRowCI(db.forkUpgrade, arcObj.defaultUpgradePack + '_' + arcLvl);
                if (upgRow && upgRow.ModifyPack) {
                    arcAtk += (parseModifyList(getRowCI(db.forkMod, upgRow.ModifyPack)).AtkBase || 0);
                } else {
                    var atkCurve = getRowCI(db.forkUpgrade, arcObj.upgradePack + '_AtkBase') ||
                                   getRowCI(db.forkUpgrade, arcObj.upgradePack) ||
                                   (arcObj.aliasId ? getRowCI(db.forkUpgrade, arcObj.aliasId + '_AtkBase') : null) ||
                                   getRowCI(db.forkUpgrade, arcObj.defaultUpgradePack + '_AtkBase');
                    if (atkCurve) arcAtk += evalCurve(atkCurve, arcLvl);
                }
                var btPrefix = arcObj.breakthroughPack.replace(/^Breakthrough_pack_/i, '');
                var btMatchPrefix = '';
                if (getRowCI(db.forkMod, btPrefix + '_rank' + arcObj.rarityNum + '_stage1')) {
                    btMatchPrefix = btPrefix + '_rank' + arcObj.rarityNum + '_stage';
                } else if (getRowCI(db.forkMod, btPrefix + '_stage1')) {
                    btMatchPrefix = btPrefix + '_stage';
                } else if (arcObj.aliasId && getRowCI(db.forkMod, arcObj.aliasId + '_stage1')) {
                    btMatchPrefix = arcObj.aliasId + '_stage';
                } else {
                    var shortId = arcObj.id.replace(/^fork_/i, '');
                    var modKeys = Object.keys(db.forkMod);
                    for (var m = 0; m < modKeys.length; m++) {
                        var mk = atIndex(modKeys, m);
                        if (mk && mk.toLowerCase().indexOf('fork_' + shortId.toLowerCase() + '_') === 0 && mk.toLowerCase().slice(-7) === '_stage1') {
                            btMatchPrefix = mk.slice(0, -1);
                            break;
                        }
                    }
                }
                if (!btMatchPrefix && arcObj.defaultBreakthroughPack && getRowCI(db.forkMod, arcObj.defaultBreakthroughPack + '_1')) {
                    btMatchPrefix = arcObj.defaultBreakthroughPack + '_';
                }
                if (btMatchPrefix && arcStage > 0) {
                    var btMods = parseModifyList(getRowCI(db.forkMod, btMatchPrefix + arcStage));
                    arcAtk += (btMods.AtkBase || 0);
                    Object.keys(btMods).forEach(function(prop) {
                        if (prop !== 'AtkBase') setProp(arcSubStats, prop, (getProp(arcSubStats, prop) || 0) + getProp(btMods, prop));
                    });
                    btNotes = formatArcBtNotes(btMods);
                }
                arcAtk = Math.floor(arcAtk);
                $('#nte-arc-stats-disp').html('<strong>Arc Stats:</strong> +' + arcAtk + ' Base ATK' + (btNotes.length ? (' • ' + btNotes.join(' • ')) : ''));
            } else {
                $('#nte-arc-stats-disp').html('');
            }
            var combatArcStats = {};
            var skillScopedArc = {
                passiveNormalDmg: 0, passiveSkillDmg: 0, passiveUltDmg: 0, passiveUltCosmosDmg: 0, passiveSkillCosmosDmg: 0,
                combatNormalDmg: 0, combatSkillDmg: 0, combatUltDmg: 0, combatUltCritDmg: 0, combatQteCritDmg: 0
            };
            if (arcObj && arcObj.id !== 'none') {
                var starRow = getRowCI(db.forkStar, arcObj.starPack + '_' + arcMix) || getRowCI(db.forkStar, arcObj.starPack);
                var buffKeys = [];
                if ($.isArray(starRow)) buffKeys = starRow;
                else if (starRow && $.isArray(starRow.DataList)) {
                    starRow.DataList.forEach(function(d) {
                        if (d.FloatCurve && d.FloatCurve.RowName) buffKeys.push(d.FloatCurve.RowName);
                        else if (d.NameId) buffKeys.push(d.NameId);
                    });
                }
                var alwaysPassiveRe = /^(buff_goldrecord_atkup|buff_twinbirds_magup|buff_twinbirds_psycheup|buff_time_atkup|buff_rose_atkup|buff_demonblade_crit|buff_lunarphase_atk|buff_door_atk|buff_elyms_atkup|buff_jueduijielv_atk|buff_wutou_atk|buff_mofeikesi_chargegetefficiency|buff_heizhishu_chargegetefficiency|buff_butterfly_damageupnaturebase|buff_moon_psycheup|buff_nakipeda_hp|buff_arachne_hp|buff_whale_atkup|buff_prism_critup|buff_exe_critdamageup|buff_boxingcandy_up|buff_koinobori_atkup|buff_koinobori_defup|buff_koinobori_hpmaxup|buff_snowman_atkup|buff_policerat_atkup|buff_bowenchanggui_hp|buff_kudangao_atk|buff_kudangao_def|buff_wushoutieyu_uplakshana)$/i;
                var stackMultMap = {
                    "buff_goldrecord_qcritdmaup": 3, "buff_demonblade_critdamageup": 7, "buff_rose_critdamageup": 10,
                    "buff_moon_critdamageup": 10, "buff_knightcandy_critdamageup": 10, "buff_thiefcandy_up": 3,
                    "buff_motorcandy_atkup": 5, "buff_oulaquantao_up": 10, "buff_wushoutieyu_up2": 2,
                    "buff_exe_stackdmgup": 10, "buff_bitgame2_atkup2": 4, "buff_bitgame2_damageuppsychebase2": 10,
                    "buff_wujinjieti_up": 10, "buff_bogetedeliwu_atk": 5, "buff_mofeikesi_atk": 3,
                    "buff_mofeikesi_up": 3, "buff_tingyuan_critdamageup": 4, "buff_rishi_atkup": 5,
                    "buff_huizhuanmenwai_mag": 2, "buff_jueduijielv_damageup": 2, "buff_wutou_damageup": 2
                };
                buffKeys.forEach(function(bKey) {
                    var bCurve = getRowCI(db.forkBuff, bKey);
                    var bVal = $.isArray(bCurve) ? (Number(atIndex(bCurve, arcMix - 1)) || 0) : (bCurve ? evalCurve(bCurve, arcMix) : 0);
                    if (bVal <= 0) return;
                    var kLow = bKey.toLowerCase();
                    if (kLow.slice(-3) === '_cd' || kLow.slice(-4) === '_cd1' || kLow.slice(-4) === '_cd2' || kLow.slice(-4) === '_cd3' || kLow.slice(-4) === '_cd4' || kLow.slice(-4) === '_dur' || kLow.slice(-6) === '_stack' || kLow.indexOf('unbaltime') !== -1 || kLow.indexOf('fons') !== -1 || kLow.indexOf('hpreduce') !== -1 || kLow.indexOf('heizhishu_q') !== -1 || kLow.indexOf('heizhishu_p') !== -1 || kLow.indexOf('heizhishu_t') !== -1) return;
                    var effVal = bVal * (getProp(stackMultMap, kLow) || 1);
                    if (kLow === 'buff_goldwool_up') { setProp(arcSubStats, 'DamageUpLakshanaBase', (getProp(arcSubStats, 'DamageUpLakshanaBase') || 0) + effVal); mixNotes.push('+' + (effVal * 100).toFixed(1) + '% Lakshana DMG'); return; }
                    if (kLow === 'buff_prism_damageup1' || kLow === 'buff_appliance_up') { skillScopedArc.passiveSkillDmg += effVal; mixNotes.push('+' + (effVal * 100).toFixed(1) + '% Redirect Skill DMG'); return; }
                    if (kLow === 'buff_prism_damageup2') { skillScopedArc.combatNormalDmg += effVal; if (condSetOn) mixNotes.push('+' + (effVal * 100).toFixed(1) + '% Basic Atk DMG'); return; }
                    if (kLow === 'buff_worldrain_cosmosup') { skillScopedArc.passiveSkillCosmosDmg += effVal; skillScopedArc.passiveUltCosmosDmg += effVal; mixNotes.push('+' + (effVal * 100).toFixed(1) + '% Skill/Ult Cosmos DMG'); return; }
                    if (kLow === 'buff_prokaryon_up') { skillScopedArc.passiveNormalDmg += effVal; mixNotes.push('+' + (effVal * 100).toFixed(1) + '% Basic Atk DMG'); return; }
                    if (kLow === 'buff_paperplane_up') { skillScopedArc.passiveSkillDmg += effVal; skillScopedArc.passiveUltDmg += effVal; mixNotes.push('+' + (effVal * 100).toFixed(1) + '% Skill/Ult Anima DMG'); return; }
                    if (kLow === 'buff_wushoutieyu_up') { skillScopedArc.combatSkillDmg += effVal; skillScopedArc.combatUltDmg += effVal; if (condSetOn) mixNotes.push('+' + (effVal * 100).toFixed(1) + '% Skill/Ult DMG'); return; }
                    if (kLow === 'buff_wushoutieyu_up2') { skillScopedArc.combatSkillDmg += effVal; if (condSetOn) mixNotes.push('+' + (effVal * 100).toFixed(1) + '% Redirect Skill DMG'); return; }
                    if (kLow === 'buff_tigertally_qup') { skillScopedArc.combatUltDmg += effVal; if (condSetOn) mixNotes.push('+' + (effVal * 100).toFixed(1) + '% Ult DMG'); return; }
                    if (kLow === 'buff_tigertally_normalup') { skillScopedArc.combatNormalDmg += effVal; if (condSetOn) mixNotes.push('+' + (effVal * 100).toFixed(1) + '% Basic/Riposte DMG'); return; }
                    if (kLow === 'buff_goldrecord_qcritdmaup') { skillScopedArc.combatUltCritDmg += effVal; if (condSetOn) mixNotes.push('+' + (effVal * 100).toFixed(1) + '% Ult Crit DMG (3 stacks)'); return; }
                    if (kLow === 'buff_goldrecord_qtecritdmaup') { skillScopedArc.combatQteCritDmg += effVal; if (condSetOn) mixNotes.push('+' + (effVal * 100).toFixed(1) + '% Support Crit DMG'); return; }
                    if (kLow === 'buff_butterfly_attachedup' || kLow === 'buff_butterfly_attachedup2' || kLow === 'buff_yaodao_up' || kLow === 'buff_exe_summondmgup' || kLow === 'buff_exe_stackdmgup') { if (condSetOn || kLow === 'buff_butterfly_attachedup') mixNotes.push('+' + (effVal * 100).toFixed(1) + '% Special/Summon DMG'); return; }
                    var isAlwaysPassive = alwaysPassiveRe.test(kLow);
                    var targetBag = isAlwaysPassive ? arcSubStats : combatArcStats;
                    var showNote = isAlwaysPassive || condSetOn;
                    var mappedProp = '', mappedNote = '';
                    if (kLow.indexOf('critdamage') !== -1 || kLow.indexOf('critdma') !== -1) { mappedProp = 'CritDamageBase'; mappedNote = '+' + (effVal * 100).toFixed(1) + '% Crit DMG'; }
                    else if (kLow.indexOf('crit') !== -1) { mappedProp = 'CritBase'; mappedNote = '+' + (effVal * 100).toFixed(1) + '% Crit Rate'; }
                    else if (kLow.indexOf('atkup') !== -1 || kLow.slice(-4) === '_atk') { mappedProp = 'AtkUp'; mappedNote = '+' + (effVal * 100).toFixed(1) + '% ATK'; }
                    else if (kLow.indexOf('hpmaxup') !== -1 || kLow.slice(-3) === '_hp') { mappedProp = 'HPMaxUp'; mappedNote = '+' + (effVal * 100).toFixed(1) + '% HP'; }
                    else if (kLow.indexOf('defup') !== -1 || kLow.slice(-4) === '_def') { mappedProp = 'DefUp'; mappedNote = '+' + (effVal * 100).toFixed(1) + '% DEF'; }
                    else if (kLow.indexOf('mag') !== -1) { mappedProp = 'MagBase'; mappedNote = '+' + Math.floor(effVal) + ' Cycle Intensity'; }
                    else if (kLow.indexOf('unbal') !== -1) { mappedProp = 'UnbalIntensityBase'; mappedNote = '+' + Math.floor(effVal) + ' Break Intensity'; }
                    else if (kLow.indexOf('charge') !== -1) { mappedProp = 'ChargeGetEfficiencyBase'; mappedNote = '+' + (effVal * 100).toFixed(1) + '% Energy Regen'; }
                    else if (kLow.indexOf('heal') !== -1) { mappedProp = 'HealUpBase'; mappedNote = '+' + (effVal * 100).toFixed(1) + '% Healing'; }
                    else if (kLow.indexOf('defignore') !== -1 || kLow.indexOf('penetrate') !== -1) { mappedProp = 'DefIgnore'; mappedNote = (effVal * 100).toFixed(0) + '% DEF Ignore'; }
                    else if (kLow.indexOf('nature') !== -1) { mappedProp = 'DamageUpNatureBase'; mappedNote = '+' + (effVal * 100).toFixed(1) + '% Anima DMG'; }
                    else if (kLow.indexOf('cosmos') !== -1) { mappedProp = 'DamageUpCosmosBase'; mappedNote = '+' + (effVal * 100).toFixed(1) + '% Cosmos DMG'; }
                    else if (kLow.indexOf('chaos') !== -1) { mappedProp = 'DamageUpChaosBase'; mappedNote = '+' + (effVal * 100).toFixed(1) + '% Chaos DMG'; }
                    else if (kLow.indexOf('lakshana') !== -1) { mappedProp = 'DamageUpLakshanaBase'; mappedNote = '+' + (effVal * 100).toFixed(1) + '% Lakshana DMG'; }
                    else if (kLow.indexOf('psyche') !== -1) { mappedProp = 'DamageUpPsycheBase'; mappedNote = '+' + (effVal * 100).toFixed(1) + '% Psyche DMG'; }
                    else if (kLow.indexOf('incantation') !== -1) { mappedProp = 'DamageUpIncantationBase'; mappedNote = '+' + (effVal * 100).toFixed(1) + '% Incantation DMG'; }
                    else if (kLow.indexOf('psychically') !== -1 || kLow.indexOf('mental') !== -1) { mappedProp = 'DamageUpPsychicallyBase'; mappedNote = '+' + (effVal * 100).toFixed(1) + '% Mental DMG'; }
                    else if (kLow.indexOf('damageup') !== -1 || kLow.indexOf('otherup') !== -1 || kLow.slice(-3) === '_up' || kLow.slice(-4) === '_up1' || kLow.slice(-4) === '_up2') { mappedProp = 'DamageUpGeneralBase'; mappedNote = '+' + (effVal * 100).toFixed(1) + '% DMG'; }
                    if (mappedProp) { setProp(targetBag, mappedProp, (getProp(targetBag, mappedProp) || 0) + effVal); if (showNote) mixNotes.push(mappedNote); }
                });
            }
            $('#nte-arc-passives').html(mixNotes.length ? ('<strong>T' + arcMix + ' Mixing Passives:</strong> ' + mixNotes.join(' • ')) : '');
            var awakeBonus = { DamageUpGeneralBase: 0, DefIgnore: 0, ResIgnore: 0, SkillLvlAdd: 0 };
            if (charRes >= 1) awakeBonus.SkillLvlAdd += 1;
            if (charRes >= 2 && charId.toLowerCase() === 'elyms') awakeBonus.ResIgnore += 0.12;
            var awakeNumId = getProp(CharAwakenIdMap, charId);
            var awakeRow = awakeNumId ? getProp(db.awakenByCharNum, awakeNumId) : null;
            if (awakeRow) {
                $container.find('.nte-awake-node:checked').each(function() {
                    var eff = getProp(awakeRow, $(this).attr('data-node'));
                    if (eff && $.isArray(eff.ModifyDataList)) {
                        eff.ModifyDataList.forEach(function(m) {
                            if (m.DamageBonus > 0) awakeBonus.DamageUpGeneralBase += m.DamageBonus;
                            if (m.DamageIgnoreDef > 0) awakeBonus.DefIgnore += m.DamageIgnoreDef;
                        });
                    }
                });
                if (charRes >= 2 && awakeRow.resonance_6 && $.isArray(awakeRow.resonance_6.ModifyDataList)) {
                    awakeRow.resonance_6.ModifyDataList.forEach(function(m) {
                        if (m.DamageBonus > 0) awakeBonus.DamageUpGeneralBase += m.DamageBonus;
                        if (m.DamageIgnoreDef > 0) awakeBonus.DefIgnore += m.DamageIgnoreDef;
                    });
                }
            }
            var eqStats = {}, combatPasStats = {};
            if (bondActive && bondInfo) setProp(eqStats, bondInfo.prop, (getProp(eqStats, bondInfo.prop) || 0) + bondInfo.val);
            AnomalyFurnitureMeta.forEach(function(fItem) {
                var fLvl = parseInt($('#' + fItem.domId).val(), 10) || 0;
                var $fLbl = $('#' + fItem.domId + '-val');
                if (fLvl > 0) {
                    var fRow = getRowCI(db.specialFurniture, fItem.id + '_' + (fLvl - 1));
                    var fMods = fRow ? parseModifyList(fRow) : {};
                    var addV = getProp(fMods, fItem.prop);
                    if (addV === undefined) addV = fItem.step * fLvl;
                    setProp(eqStats, fItem.prop, (getProp(eqStats, fItem.prop) || 0) + addV);
                    var statShort = fItem.id === 'yaodao' ? ' ATK' : (fItem.id === 'kaijia' ? ' DEF' : ' Crit DMG');
                    $fLbl.text(fItem.isPct ? ('+' + (addV * 100).toFixed(1) + '%' + statShort) : ('+' + Math.round(addV) + statShort)).css('color', '#fbbf24');
                } else { $fLbl.text('None').css('color', '#9ca3af'); }
            });
            var pukaLvl = Math.max(0, Math.min(20, parseInt($('#nte-puka-lvl').val(), 10) || 0));
            var pukaTot = { atk: 0, def: 0, hp: 0, cr: 0, cd: 0, mag: 0, unbal: 0 };
            for (var pi = 1; pi <= pukaLvl; pi++) {
                var stepObj = atIndex(PukaBootCampSteps, pi);
                if (stepObj) {
                    pukaTot.atk += stepObj.atk; pukaTot.def += stepObj.def; pukaTot.hp += stepObj.hp;
                    pukaTot.cr += stepObj.cr; pukaTot.cd += stepObj.cd; pukaTot.mag += stepObj.mag; pukaTot.unbal += stepObj.unbal;
                }
            }
            if (pukaLvl > 0) {
                setProp(eqStats, 'AtkAdd', (getProp(eqStats, 'AtkAdd') || 0) + pukaTot.atk);
                setProp(eqStats, 'DefAdd', (getProp(eqStats, 'DefAdd') || 0) + pukaTot.def);
                setProp(eqStats, 'HPMaxAdd', (getProp(eqStats, 'HPMaxAdd') || 0) + pukaTot.hp);
                setProp(eqStats, 'CritBase', (getProp(eqStats, 'CritBase') || 0) + pukaTot.cr);
                setProp(eqStats, 'CritDamageBase', (getProp(eqStats, 'CritDamageBase') || 0) + pukaTot.cd);
                setProp(eqStats, 'MagBase', (getProp(eqStats, 'MagBase') || 0) + pukaTot.mag);
                setProp(eqStats, 'UnbalIntensityBase', (getProp(eqStats, 'UnbalIntensityBase') || 0) + pukaTot.unbal);
                var pukaNotes = [];
                if (pukaTot.atk > 0) pukaNotes.push('+' + pukaTot.atk + ' ATK');
                if (pukaTot.def > 0) pukaNotes.push('+' + pukaTot.def + ' DEF');
                if (pukaTot.hp > 0) pukaNotes.push('+' + pukaTot.hp + ' HP');
                if (pukaTot.cr > 0) pukaNotes.push('+' + (pukaTot.cr * 100).toFixed(2) + '% Crit Rate');
                if (pukaTot.cd > 0) pukaNotes.push('+' + (pukaTot.cd * 100).toFixed(2) + '% Crit DMG');
                if (pukaTot.mag > 0) pukaNotes.push('+' + pukaTot.mag + ' Cycle Int');
                if (pukaTot.unbal > 0) pukaNotes.push('+' + pukaTot.unbal + ' Break Int');
                $('#nte-puka-summary').html('<strong>Total (Lv. 1–' + pukaLvl + '):</strong> ' + pukaNotes.join(' • '));
            } else { $('#nte-puka-summary').text('Total (Lv. 0): None active'); }
            var pasBonus = { dmgBonus: 0, ultDmg: 0, defIgnore: 0, resIgnore: 0, combatDmgBonus: 0, combatDefIgnore: 0, combatResIgnore: 0, dpsOnlyDmgBonus: 0, dpsOnlyResIgnore: 0 };
            var charPasMeta = getRowCI(EsperPassivesMap, charId) || {};
            function applyPassiveItem(pObj, isEnabled, $lblEl, fallbackTag) {
                if (pObj) {
                    $lblEl.html('<strong>' + fallbackTag + ' (' + mw.html.escape(pObj.name) + '):</strong> <span style="opacity:0.85;">' + mw.html.escape(pObj.desc) + '</span>');
                    if (isEnabled) {
                        var isCombatPas = !!pObj.inCombat, isDpsOnlyPas = !!pObj.dpsOnly;
                        if (pObj.stats) { var statBag = isCombatPas ? combatPasStats : eqStats; Object.keys(pObj.stats).forEach(function(sk) { setProp(statBag, sk, (getProp(statBag, sk) || 0) + getProp(pObj.stats, sk)); }); }
                        if (pObj.dmgBonus) { if (isDpsOnlyPas) pasBonus.dpsOnlyDmgBonus += pObj.dmgBonus; else if (isCombatPas) pasBonus.combatDmgBonus += pObj.dmgBonus; else pasBonus.dmgBonus += pObj.dmgBonus; }
                        if (pObj.ultDmg) pasBonus.ultDmg += pObj.ultDmg;
                        if (pObj.defIgnore) { if (isCombatPas) pasBonus.combatDefIgnore += pObj.defIgnore; else pasBonus.defIgnore += pObj.defIgnore; }
                        if (pObj.resIgnore) { if (isDpsOnlyPas) pasBonus.dpsOnlyResIgnore += pObj.resIgnore; else if (isCombatPas) pasBonus.combatResIgnore += pObj.resIgnore; else pasBonus.resIgnore += pObj.resIgnore; }
                    }
                } else { $lblEl.html('<strong>' + fallbackTag + ':</strong> <span style="opacity:0.65;">Unlocked Passive Trait</span>'); }
            }
            applyPassiveItem(charPasMeta.p1, pas1On, $('#nte-pas1-label'), 'Passive 1');
            applyPassiveItem(charPasMeta.p2, pas2On, $('#nte-pas2-label'), 'Passive 2');
            if (coreMain && coreMain !== 'none') {
                var coreVal = evalCurve(getRowCI(db.equipBase, coreMain + '_Core_ITEM_QUALITY_' + coreTier), coreLvl);
                setProp(eqStats, coreMain, (getProp(eqStats, coreMain) || 0) + coreVal);
                var coreLabel = $('#nte-core-main option:selected').text();
                $('#nte-core-main-preview').html('Cartridge Main Stat: <strong>' + (coreLabel.indexOf('%') !== -1 ? ('+' + (coreVal * 100).toFixed(2) + '%') : ('+' + Math.floor(coreVal))) + ' ' + mw.html.escape(coreLabel) + '</strong>');
            } else { $('#nte-core-main-preview').html('Cartridge Main Stat: <strong>None</strong>'); }
            function applyFixedSubList(subIds, tier, lvl) {
                var maxSlots = getUnlockedSubSlots(lvl);
                for (var i = 0; i < maxSlots; i++) {
                    var stId = atIndex(subIds || [], i);
                    if (!stId || stId === 'none') continue;
                    var meta = findSubMeta(stId), rawV = getFixedSubValue(stId, tier);
                    setProp(eqStats, stId, (getProp(eqStats, stId) || 0) + ((meta && meta.isPct) ? (rawV / 100) : rawV));
                }
            }
            applyFixedSubList(coreSubs, coreTier, coreLvl);
            var flatBlockAtk = 0, flatBlockHP = 0, matchingShapes = 0;
            var suitRow = coreSuit !== 'none' ? getRowCI(db.equipSuit, coreSuit) : null;
            var validGeoms = (suitRow && $.isArray(suitRow.SuitGeometryCondition)) ? suitRow.SuitGeometryCondition : [];
            var placedShapeSet = {};
            placedPieces.forEach(function(piece) {
                var mStats = getModuleDualStats(piece.cells.length, piece.tier, piece.level);
                flatBlockAtk += mStats.atk; flatBlockHP += mStats.hp;
                applyFixedSubList(piece.subs, piece.tier, piece.level);
                if (validGeoms.indexOf(piece.shape) !== -1) { matchingShapes++; setProp(placedShapeSet, piece.shape, true); }
            });
            if (validGeoms.length) {
                var shapeChips = validGeoms.map(function(gName) {
                    var matched = !!getProp(placedShapeSet, gName);
                    var shortName = (getProp(ShapeLabels, gName) || gName).replace(/\s*\(.*?\)/, '');
                    return '<span style="display:inline-flex; align-items:center; gap:5px; padding:3px 7px; border-radius:5px; background:' + (matched ? 'rgba(16,185,129,0.18)' : 'rgba(255,255,255,0.04)') + '; border:1px solid ' + (matched ? '#10b981' : '#334155') + '; color:' + (matched ? '#34d399' : '#cbd5e1') + ';">' + renderMiniShapeSvg(gName, matched) + '<span>' + (colourMode !== 'normal' ? (matched ? '✓ ' : '○ ') : '') + mw.html.escape(shortName) + '</span></span>';
                }).join(' ');
                $('#nte-suit-shapes-box').html('<div style="margin-bottom:4px; opacity:0.85;"><strong>Required Set Module Shapes</strong> (2-Set: 2 pcs • 4-Set: 4 pcs):</div><div style="display:flex; flex-wrap:wrap; gap:6px;">' + shapeChips + '</div>').show();
            } else { $('#nte-suit-shapes-box').hide(); }
            var reqTileCount = getCharMatrix(charId).ownerGrid, typeMatchCnt = 0;
            placedPieces.forEach(function(piece) { if (piece.cells.length === reqTileCount) typeMatchCnt++; });
            var charSlotEff = getRowCI(SlotsEffectMap, charId);
            if (charSlotEff && typeMatchCnt > 0) setProp(eqStats, charSlotEff.prop, (getProp(eqStats, charSlotEff.prop) || 0) + (charSlotEff.val * typeMatchCnt));
                        var suitInfo = coreSuit !== 'none' ? getProp(SuitMeta, coreSuit) : null;
            var activeSetTier = 0;
            var combatSetStats = {};
            if (suitInfo) {
                if (matchingShapes >= 2) {
                    activeSetTier = 2;
                    Object.keys(suitInfo.b2).forEach(function(k) { setProp(eqStats, k, (getProp(eqStats, k) || 0) + getProp(suitInfo.b2, k)); });
                }
                if (matchingShapes >= 4) {
                    activeSetTier = 4;
                    Object.keys(suitInfo.b4Always || {}).forEach(function(k) { setProp(eqStats, k, (getProp(eqStats, k) || 0) + getProp(suitInfo.b4Always, k)); });
                    Object.keys(suitInfo.b4Combat || {}).forEach(function(k) { setProp(combatSetStats, k, (getProp(combatSetStats, k) || 0) + getProp(suitInfo.b4Combat, k)); });
                }
            }
            var hasResBoost = awakeBonus.SkillLvlAdd > 0;
            var capBoosted  = hasResBoost ? 11 : 10;
            var isRadioR1   = (charId.toLowerCase() === 'radio');
            var lvMap = {
                normal: Math.min(capBoosted, Math.max(1, Math.min(10, parseInt($('#nte-lv-normal').val(), 10) || 1)) + (isRadioR1 ? 0 : awakeBonus.SkillLvlAdd)),
                skill:  Math.min(capBoosted, Math.max(1, Math.min(10, parseInt($('#nte-lv-skill').val(), 10) || 1)) + awakeBonus.SkillLvlAdd),
                ult:    Math.min(capBoosted, Math.max(1, Math.min(10, parseInt($('#nte-lv-ult').val(), 10) || 1)) + awakeBonus.SkillLvlAdd),
                qte:    Math.min(capBoosted, Math.max(1, Math.min(10, parseInt($('#nte-lv-qte').val(), 10) || 1)) + (isRadioR1 ? awakeBonus.SkillLvlAdd : 0))
            };
            var boostColor = hasResBoost ? '#34d399' : '#93c5fd';
            $('#nte-lv-normal-tot').text(lvMap.normal + '/' + (isRadioR1 ? 10 : capBoosted)).css('color', isRadioR1 ? '#93c5fd' : boostColor);
            $('#nte-lv-skill-tot').text(lvMap.skill + '/' + capBoosted).css('color', boostColor);
            $('#nte-lv-ult-tot').text(lvMap.ult + '/' + capBoosted).css('color', boostColor);
            $('#nte-lv-qte-tot').text(lvMap.qte + '/' + (isRadioR1 ? capBoosted : 10)).css('color', isRadioR1 ? boostColor : '#93c5fd');

            var charSkills = getCharSkills(charId);
            var charElem   = getRowCI(CharElementMap, charId) || 'Cosmos';
            function avgOf(arr) {
                if (!arr || !arr.length) return 0;
                var sum = 0;
                for (var i = 0; i < arr.length; i++) sum += atIndex(arr, i);
                return sum / arr.length;
            }
            function computeBuildSnapshot(combatFactor) {
                function s5(propA, propB) {
                    var v = (getProp(cBase, propA) || 0) + (getProp(cLvlMods, propA) || 0) + (getProp(cStgMods, propA) || 0) +
                            (getProp(arcSubStats, propA) || 0) + (getProp(eqStats, propA) || 0) +
                            combatFactor * ((getProp(combatArcStats, propA) || 0) + (getProp(combatSetStats, propA) || 0) + (getProp(combatPasStats, propA) || 0));
                    if (propB) {
                        v += (getProp(cBase, propB) || 0) + (getProp(cLvlMods, propB) || 0) + (getProp(cStgMods, propB) || 0) +
                             (getProp(arcSubStats, propB) || 0) + (getProp(eqStats, propB) || 0) +
                             combatFactor * ((getProp(combatArcStats, propB) || 0) + (getProp(combatSetStats, propB) || 0) + (getProp(combatPasStats, propB) || 0));
                    }
                    return v;
                }
                var hpUp  = s5('HPMaxUp', null) + extraHPP;
                var atkUp = s5('AtkUp', null) + extraAtkP;
                var defUp = s5('DefUp', null) + extraDefP;
                var fHP   = Math.floor(((charHP + flatBlockHP) * (1 + hpUp)) + (eqStats.HPMaxAdd || 0) + extraFlatHP);
                var fAtk  = Math.floor(((charAtk + arcAtk + flatBlockAtk) * (1 + atkUp)) + (eqStats.AtkAdd || 0) + extraFlatAtk);
                var fDef  = Math.floor((charDef * (1 + defUp)) + (eqStats.DefAdd || 0) + extraFlatDef);
                var cInt  = Math.floor(s5('MagBase', 'MagUp'));
                var bInt  = Math.floor(s5('UnbalIntensityBase', null) * (1 + (arcSubStats.UnbalIntensityUp || 0)));
                var cr    = s5('CritBase', 'CritUp') + extraCR;
                var cd    = s5('CritDamageBase', 'CritDamageUp') + extraCD;
                var eReg  = s5('ChargeGetEfficiencyBase', 'ChargeGetEfficiencyUp');
                var hBon  = s5('HealUpBase', 'HealUp');
                var gDmg  = s5('DamageUpGeneralBase', 'DamageUpBase') + s5('DamageUpGeneralUp', null) + awakeBonus.DamageUpGeneralBase + pasBonus.dmgBonus + (combatFactor * pasBonus.combatDmgBonus) + extraDmgP;
                var aDmg  = s5('DamageUpNatureBase', 'DamageUpNatureUp');
                var coDmg = s5('DamageUpCosmosBase', 'DamageUpCosmosUp');
                var chDmg = s5('DamageUpChaosBase', 'DamageUpChaosUp');
                var lDmg  = s5('DamageUpLakshanaBase', 'DamageUpLakshanaUp');
                var pDmg  = s5('DamageUpPsycheBase', 'DamageUpPsycheUp');
                var iDmg  = s5('DamageUpIncantationBase', 'DamageUpIncantationUp');
                var mDmg  = s5('DamageUpPsychicallyBase', 'DamageUpPsychicallyUp');
                var elemMap = { Anima: aDmg, Cosmos: coDmg, Chaos: chDmg, Lakshana: lDmg, Psyche: pDmg, Incantation: iDmg, Mental: mDmg };
                var dMult = 1 + gDmg + (getProp(elemMap, charElem) || 0);
                var dIgn  = Math.min(0.9, (arcSubStats.DefIgnore || 0) + (eqStats.IgnoreDef || 0) + awakeBonus.DefIgnore + pasBonus.defIgnore +
                                      combatFactor * ((combatArcStats.DefIgnore || 0) + (combatSetStats.IgnoreDef || 0) + pasBonus.combatDefIgnore));
                var rIgn  = (eqStats.IgnoreRes || 0) + awakeBonus.ResIgnore + pasBonus.resIgnore +
                            combatFactor * ((combatArcStats.IgnoreRes || 0) + (combatSetStats.IgnoreRes || 0) + pasBonus.combatResIgnore);
                var defMult = 1 / (1 + (1 - dIgn));
                var resMult = 1 + rIgn + (combatFactor * pasBonus.dpsOnlyResIgnore);
                var dpsDMult = dMult + (combatFactor * pasBonus.dpsOnlyDmgBonus);
                var catSums = { normal: [], skill: [], qte: [], ult: [] };
                var rows = charSkills.map(function(sk) {
                    var effLv = getProp(lvMap, sk.cat) || lvMap.normal;
                    var idx = effLv - 1;
                    var row = sk.row;
                    var sStat = fAtk, sMult = 1.0, sLabel = 'ATK';
                    if ($.isArray(row.DefRateBaseArray) && row.DefRateBaseArray.length > 0 && atIndex(row.DefRateBaseArray, 0) > 0.001) {
                        sStat = fDef; sLabel = 'DEF';
                        sMult = atIndex(row.DefRateBaseArray, Math.min(idx, row.DefRateBaseArray.length - 1)) || 0;
                    } else if ($.isArray(row.HPRateBaseArray) && row.HPRateBaseArray.length > 0 && atIndex(row.HPRateBaseArray, 0) > 0.001) {
                        sStat = fHP; sLabel = 'HP';
                        sMult = atIndex(row.HPRateBaseArray, Math.min(idx, row.HPRateBaseArray.length - 1)) || 0;
                    } else if ($.isArray(row.AtkRateBaseArray) && row.AtkRateBaseArray.length > 0 && atIndex(row.AtkRateBaseArray, 0) > 0.001) {
                        sStat = fAtk; sLabel = 'ATK';
                        sMult = atIndex(row.AtkRateBaseArray, Math.min(idx, row.AtkRateBaseArray.length - 1)) || 0;
                    }
                    var modRow = getRowCI(db.skillModify, sk.key);
                    if (modRow && modRow.FTAtkRateBaseCoefficient > 0) sMult *= modRow.FTAtkRateBaseCoefficient;
                    var skCR = Math.min(1, Math.max(0, cr + Number(row.FixedCritRate || 0)));
                    var catCD = cd + (sk.cat === 'ult' ? (combatFactor * skillScopedArc.combatUltCritDmg) : 0) + (sk.cat === 'qte' ? (combatFactor * skillScopedArc.combatQteCritDmg) : 0);
                    var scopedExtra = 0;
                    if (sk.cat === 'normal') scopedExtra += skillScopedArc.passiveNormalDmg + (combatFactor * skillScopedArc.combatNormalDmg);
                    if (sk.cat === 'skill') scopedExtra += skillScopedArc.passiveSkillDmg + (charElem === 'Cosmos' ? skillScopedArc.passiveSkillCosmosDmg : 0) + (combatFactor * skillScopedArc.combatSkillDmg);
                    if (sk.cat === 'ult') scopedExtra += pasBonus.ultDmg + skillScopedArc.passiveUltDmg + (charElem === 'Cosmos' ? skillScopedArc.passiveUltCosmosDmg : 0) + (combatFactor * skillScopedArc.combatUltDmg);
                    var nonCrit = sStat * sMult * (dpsDMult + scopedExtra) * defMult * resMult;
                    var crit    = nonCrit * (1 + catCD);
                    var avg     = nonCrit * (1 + (skCR * catCD));
                    var arr = getProp(catSums, sk.cat);
                    if (arr) arr.push(avg);
                    return { label: sk.label, effLv: effLv, multText: (sMult * 100).toFixed(1) + '% ' + sLabel, nonCrit: nonCrit, crit: crit, avg: avg };
                });
                var dps = ((avgOf(catSums.normal) * 6) + (avgOf(catSums.skill) * 2) + avgOf(catSums.qte) + avgOf(catSums.ult)) / 15;
                return {
                    finalHP: fHP, finalAtk: fAtk, finalDef: fDef, cycleInt: cInt, breakInt: bInt,
                    baseCR: cr, finalCD: cd, energyRegen: eReg, healBonus: hBon, genDmgBonus: gDmg,
                    animaDmg: aDmg, cosmosDmg: coDmg, chaosDmg: chDmg, lakshanaDmg: lDmg,
                    psycheDmg: pDmg, incantDmg: iDmg, mentalDmg: mDmg, defIgnore: dIgn, resIgnore: rIgn,
                    skillRowsData: rows, estRotationDps: dps
                };
            }
            var snapOut    = computeBuildSnapshot(0);
            var snapMid    = computeBuildSnapshot(0.5);
            var snapPeak   = computeBuildSnapshot(1.0);
            var activeSnap = condSetOn ? snapPeak : snapOut;

            var setBadgeHtml = '<span style="opacity:0.7;">No Cartridge Set Selected</span>';
            if (suitInfo && coreSuit !== 'none') {
                var hasCondBonus = Object.keys(suitInfo.b4Combat || {}).length > 0;
                if (activeSetTier === 4) {
                    var condTag = (hasCondBonus && !condSetOn) ? ' <span style="opacity:0.75;">(In-Combat 4-Set Bonus Off)</span>' : '';
                    setBadgeHtml = '<span style="color:#fbbf24; font-weight:bold;">4-Set Active (' + matchingShapes + ' modules): ' + mw.html.escape(suitInfo.desc2) + ' + ' + mw.html.escape(suitInfo.desc4) + '</span>' + condTag;
                } else if (activeSetTier === 2) {
                    setBadgeHtml = '<span style="color:#34d399; font-weight:bold;">2-Set Active (' + matchingShapes + '/4 modules): ' + mw.html.escape(suitInfo.desc2) + '</span>';
                } else {
                    setBadgeHtml = '<span style="opacity:0.75;">' + matchingShapes + '/2 Matching Modules for ' + mw.html.escape(suitInfo.name) + '</span>';
                }
            }

            var leftDpsTitle = condSetOn ? 'MID-COMBAT AVG DPS' : 'OUT-OF-COMBAT AVG DPS';
            var leftDpsSub   = condSetOn ? '~50% Buff Uptime / Half Stacks (15s)' : 'Base &amp; Permanent Passives Only (15s)';
            var leftDpsVal   = condSetOn ? snapMid.estRotationDps : snapOut.estRotationDps;
            var rightDpsVal  = snapPeak.estRotationDps;

            var extraStatPills = [];
            var secList = [
                { label: "Max Stamina", val: Math.floor(charStam), isPct: false },
                { label: "Charge Efficiency", val: activeSnap.energyRegen, isPct: true },
                { label: "Healing Bonus", val: activeSnap.healBonus, isPct: true },
                { label: "Universal DMG Bonus", val: activeSnap.genDmgBonus, isPct: true },
                { label: "Anima DMG Bonus", val: activeSnap.animaDmg, isPct: true },
                { label: "Cosmos DMG Bonus", val: activeSnap.cosmosDmg, isPct: true },
                { label: "Chaos DMG Bonus", val: activeSnap.chaosDmg, isPct: true },
                { label: "Lakshana DMG Bonus", val: activeSnap.lakshanaDmg, isPct: true },
                { label: "Psyche DMG Bonus", val: activeSnap.psycheDmg, isPct: true },
                { label: "Incantation DMG Bonus", val: activeSnap.incantDmg, isPct: true },
                { label: "Mental DMG Bonus", val: activeSnap.mentalDmg, isPct: true },
                { label: "Penetration (DEF Ignore)", val: activeSnap.defIgnore, isPct: true },
                { label: "RES Ignore", val: activeSnap.resIgnore, isPct: true }
            ];
            secList.forEach(function(item) {
                if (item.val > 0.0001) {
                    var disp = item.isPct ? ('+' + (item.val * 100).toFixed(2) + '%') : item.val.toLocaleString();
                    extraStatPills.push('<div style="padding:5px 8px; border-radius:5px; background:rgba(255,255,255,0.04); border:1px solid rgba(255,255,255,0.08); display:flex; justify-content:space-between; font-size:0.8em;"><span>' + item.label + '</span><strong style="color:#60a5fa;">' + disp + '</strong></div>');
                }
            });
            var tableRowsHtml = activeSnap.skillRowsData.map(function(sr) {
                return '<tr style="border-bottom:1px solid rgba(255,255,255,0.06);">' +
                    '<td style="padding:5px 6px;">' + mw.html.escape(sr.label) + ' <span style="opacity:0.65; font-size:0.88em;">(Lv.' + sr.effLv + ')</span></td>' +
                    '<td style="padding:5px 6px; text-align:right; opacity:0.8; font-size:0.9em;">' + mw.html.escape(sr.multText) + '</td>' +
                    '<td style="padding:5px 6px; text-align:right;">' + Math.floor(sr.nonCrit).toLocaleString() + '</td>' +
                    '<td style="padding:5px 6px; text-align:right; color:#fbbf24;">' + Math.floor(sr.crit).toLocaleString() + '</td>' +
                    '<td style="padding:5px 6px; text-align:right; font-weight:bold; color:#4da6ff;">' + Math.floor(sr.avg).toLocaleString() + '</td>' +
                '</tr>';
            }).join('');

            var outParts = [
                '<h4 style="margin:0 0 10px 0; color:var(--theme-accent-color,#4da6ff); font-size:1.05em;">6. Final Build Stats &amp; Full-Kit Output</h4>',
                '<div style="margin-bottom:8px; font-size:0.78em; opacity:0.9;">UI preview: underlying v0.7.0 calculation formulas remain unverified. Not a validated build result.</div>',
                '<div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:8px; margin-bottom:8px;">',
                    '<div style="padding:8px 10px; border-radius:6px; background:rgba(255,255,255,0.04);"><div style="font-size:0.74em; opacity:0.75;">MAX HP</div><div style="font-size:1.15em; font-weight:bold;">' + activeSnap.finalHP.toLocaleString() + '</div></div>',
                    '<div style="padding:8px 10px; border-radius:6px; background:rgba(255,255,255,0.04);"><div style="font-size:0.74em; opacity:0.75;">TOTAL ATK</div><div style="font-size:1.15em; font-weight:bold;">' + activeSnap.finalAtk.toLocaleString() + '</div></div>',
                    '<div style="padding:8px 10px; border-radius:6px; background:rgba(255,255,255,0.04);"><div style="font-size:0.74em; opacity:0.75;">TOTAL DEF</div><div style="font-size:1.15em; font-weight:bold;">' + activeSnap.finalDef.toLocaleString() + '</div></div>',
                '</div>',
                '<div style="display:grid; grid-template-columns:repeat(2, 1fr); gap:8px; margin-bottom:8px;">',
                    '<div style="padding:8px 10px; border-radius:6px; background:rgba(255,255,255,0.04);">',
                        '<div style="display:flex; justify-content:center; align-items:stretch; gap:20px; text-align:center;">',
                            '<div><div style="font-size:0.72em; opacity:0.75; margin-bottom:2px;">CRIT RATE</div><div style="font-size:1.08em; font-weight:bold;">' + (Math.min(1, Math.max(0, activeSnap.baseCR)) * 100).toFixed(2) + '%</div></div>',
                            '<div style="border-left:1px solid rgba(255,255,255,0.14); padding-left:20px;"><div style="font-size:0.72em; color:#fbbf24; margin-bottom:2px;">CRIT DMG</div><div style="font-size:1.08em; font-weight:bold; color:#fbbf24;">' + (activeSnap.finalCD * 100).toFixed(2) + '%</div></div>',
                        '</div>',
                    '</div>',
                    '<div style="padding:8px 10px; border-radius:6px; background:rgba(255,255,255,0.04);">',
                        '<div style="display:flex; justify-content:center; align-items:stretch; gap:20px; text-align:center;">',
                            '<div><div style="font-size:0.72em; opacity:0.75; margin-bottom:2px;">CYCLE INTENSITY</div><div style="font-size:1.08em; font-weight:bold;">' + activeSnap.cycleInt + '</div></div>',
                            '<div style="border-left:1px solid rgba(255,255,255,0.14); padding-left:20px;"><div style="font-size:0.72em; color:#93c5fd; margin-bottom:2px;">BREAK INTENSITY</div><div style="font-size:1.08em; font-weight:bold; color:#93c5fd;">' + activeSnap.breakInt + '</div></div>',
                        '</div>',
                    '</div>',
                '</div>',
                (extraStatPills.length ? ('<div style="display:grid; grid-template-columns:repeat(2, 1fr); gap:6px; margin-bottom:10px;">' + extraStatPills.join('') + '</div>') : ''),
                '<div style="padding:8px 10px; border-radius:6px; background:rgba(77,166,255,0.08); border:1px solid rgba(77,166,255,0.25); font-size:0.84em; margin-bottom:8px;">' + setBadgeHtml + '</div>',
                '<div style="margin-bottom:8px; padding:6px 10px; border-radius:6px; background:rgba(255,255,255,0.04); border:1px solid rgba(255,255,255,0.1); font-size:0.81em;">',
                    '<label style="display:flex; align-items:center; justify-content:space-between; gap:8px; cursor:pointer; margin:0;">',
                        '<span style="display:flex; align-items:center; gap:6px;"><input type="checkbox" id="nte-cond-set-check-out"' + (condSetOn ? ' checked' : '') + '> <strong>Include Conditional 4-Set &amp; Arc In-Combat Buffs</strong></span>',
                        '<span style="font-size:0.88em; opacity:0.78;">' + (condSetOn ? 'In-Combat Active' : 'Out-of-Combat Screen') + '</span>',
                    '</label>',
                '</div>',
                '<div style="display:grid; grid-template-columns:repeat(2, 1fr); gap:8px; margin-bottom:10px;">',
                    '<div style="padding:9px 11px; border-radius:8px; background:rgba(56,189,248,0.12); border:1px solid rgba(56,189,248,0.35);">',
                        '<div style="font-size:0.73em; font-weight:bold; letter-spacing:0.3px; color:#7dd3fc;">' + leftDpsTitle + '</div>',
                        '<div style="font-size:1.25em; font-weight:bold; color:#38bdf8; margin:2px 0;">' + Math.floor(leftDpsVal).toLocaleString() + ' <span style="font-size:0.65em; font-weight:normal; opacity:0.85;">DPS</span></div>',
                        '<div style="font-size:0.71em; opacity:0.75;">' + leftDpsSub + '</div>',
                    '</div>',
                    '<div style="padding:9px 11px; border-radius:8px; background:linear-gradient(135deg, rgba(77,166,255,0.18), rgba(16,185,129,0.14)); border:1px solid rgba(16,185,129,0.4);">',
                        '<div style="font-size:0.73em; font-weight:bold; letter-spacing:0.3px; color:#6ee7b7;">PEAK IN-COMBAT AVG DPS</div>',
                        '<div style="font-size:1.25em; font-weight:bold; color:#34d399; margin:2px 0;">' + Math.floor(rightDpsVal).toLocaleString() + ' <span style="font-size:0.65em; font-weight:normal; opacity:0.85;">DPS</span></div>',
                        '<div style="font-size:0.71em; opacity:0.75;">100% Max Buff Stacks (15s Rotation)</div>',
                    '</div>',
                '</div>',
                '<div style="max-height:340px; overflow-y:auto; border:1px solid rgba(255,255,255,0.08); border-radius:6px;">',
                    '<table style="width:100%; border-collapse:collapse; font-size:0.8em;">',
                        '<thead><tr style="background:rgba(255,255,255,0.05); text-align:left; border-bottom:1px solid #333;">',
                            '<th style="padding:6px;">Ability / Hit</th>',
                            '<th style="padding:6px; text-align:right;">Scale</th>',
                            '<th style="padding:6px; text-align:right;">Normal</th>',
                            '<th style="padding:6px; text-align:right;">Crit</th>',
                            '<th style="padding:6px; text-align:right;">Avg Hit</th>',
                        '</tr></thead>',
                        '<tbody>' + tableRowsHtml + '</tbody>',
                    '</table>',
                '</div>'
            ];
            $('#nte-output').html(outParts.join(''));
        }

        renderCoreSubsUI();
        updatePiecePreview();
        recalculate();
        renderGrid();
    }
});
})(jQuery, mediaWiki);