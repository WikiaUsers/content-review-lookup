/* Any JavaScript here will be loaded for all users on every page load. */
/* --- Lock comments configuration ---*/
window.lockOldComments = (window.lockOldComments || {});
window.lockOldComments.limit = 1000;

/* --- SandboxTab --*/
(function() {
    if (
        window.SandboxTabLoaded ||
        (
            $('#UserProfileMasthead').length === 0 &&
            !mw.config.get('profileUserName')
        )
    ) {
        return;
    }
    window.SandboxTabLoaded = true;
    importArticle({
        type: 'script',
        article: 'u:dev:MediaWiki:I18n-js/code.js'
    });
    function findContainer() {
        var promise = $.Deferred(),
            interval = setInterval(function() {
                var $element = $('#userProfileApp .user-profile-navigation, #WikiaUserPagesHeader .tabs-container .tabs');
                if ($element.length) {
                    clearInterval(interval);
                    promise.resolve($element);
                }
            }, 300);
        return promise;
    }
    mw.hook('dev.i18n').add(function(i18no) {
        $.when(
            i18no.loadMessages('SandboxTab'),
            findContainer(),
            mw.loader.using('mediawiki.util')
        ).then(function(i18n, $container) {
            var username = mw.config.get('profileUserName') || $('#UserProfileMasthead h1').text(),
                title = 'User:' + username + '/' + i18n.inContentLang().msg('sandbox').plain();
            $container.append(
                $('<li>', {
                    'class': 'user-profile-navigation__link false',
                    'data-id': 'sandbox'
                }).append(
                    $('<a>', {
                        href: mw.util.getUrl(title) + '?preload=Template:Sandbox/preload-new-sandbox&redlink=1&action=edit',
                        title: title,
                        text: i18n.msg('sandbox').plain()
                    })
                )
            );
        });
    });
})();
/* Interactive maps: Collectible markers button text  */
window.dev = window.dev || {};
window.dev.i18n = window.dev.i18n || {};
window.dev.i18n.overrides = window.dev.i18n.overrides || {};
var mxoverrides = window.dev.i18n.overrides["MapsExtended"] = window.dev.i18n.overrides["MapsExtended"] || {};

mxoverrides["collect-mark-button"] = "Mark as completed";
mxoverrides["collect-unmark-button"] = "Completed";

/* Interactive maps: Collectible markers button text  */
window.dev = window.dev || {};
window.dev.i18n = window.dev.i18n || {};
window.dev.i18n.overrides = window.dev.i18n.overrides || {};
var mxoverrides = window.dev.i18n.overrides["MapsExtended"] = window.dev.i18n.overrides["MapsExtended"] || {};

mxoverrides["collect-mark-button"] = "Mark as completed";
mxoverrides["collect-unmark-button"] = "Completed";

/* MapsExtended global config */
window.mapsExtendedConfig = {
    "minimalLayout": true,
    "enableSidebar": true,
    "iconAnchor": "center",
    "enableSearch": true,
    "openPopupsOnHover": false,
    "useCustomPopups": true,
    "enableTooltips": true,
    "enableFullscreen": true,
    "fullscreenMode": "window",
    "mapControls": [
                    [],
                    [
                        "zoom",
                        "fullscreen"
                    ],
                    [
                        "edit"
                    ],
                    []
                ],
    "hiddenControls": ["edit"],
    "collectibleCategories": [],
    "collectibleCheckboxStyle": "fandom",
    "sortMarkers": "category",
    "categoryGroups": [
        {
            "label": "Resources",
            "children": [
                "tdd_tinderbox",
                "tdd_oil_canister",
				"tdd_oil_barrel",
                "tdd_laudanum",
				"rb_match",
				"rb_lamp_oil",
				"b_bandage",
				"b_medkit",
				"b_revolver_bullet",
				"b_shotgun_shell",
				"b_grenade",
				"b_gas_grenade",
				"b_empty_bottle",
				"b_flare",
				"b_meat",
				"b_petrol_bomb",
				"b_fuel",
				"b_fuel_bottle"
            ]
        },
        {
            "label": "Items",
            "children": [
                "tdd_lantern",
                "tdd_wine_cellar_key",
                "tdd_chemistry_pot",
                "tdd_calamine",
                "tdd_aqua_regia",
                "tdd_cuprite",
				"tdd_orpiment",
				"tdd_pot_of_acid",
				"tdd_hollow_needle",
				"tdd_crowbar",
				"tdd_machine_room_key",
				"tdd_flow_cycle_rod",
				"tdd_drill_part_handle",
				"tdd_drill_part_crank",
				"tdd_drill_part_drill",
				"tdd_hand_drill",
				"tdd_partially_filled_pot",
				"tdd_explosive",
				"tdd_trinity_steam_rod",
				"tdd_four-phase_amplitude_rod",
				"tdd_hammer",
				"tdd_chipper",
				"tdd_hammer_and_chipper",
				"tdd_glass_jar",
				"tdd_glass_jar_of_acid",
				"tdd_glass_jar_of_oil",
				"tdd_wooden_crank",
				"tdd_copper_tube",
				"tdd_syringe",
				"tdd_pipe",
				"tdd_meat",
				"tdd_remains",
				"tdd_orb_piece_crimson",
				"tdd_orb_piece_emerald",
				"tdd_orb_piece_indigo",
				"tdd_orb_piece_obsidian",
				"tdd_orb_piece_scarlet",
				"tdd_orb_piece_turquoise",
				"tdd_string",
				"tdd_glass_jar_on_string",
				"tdd_glass_jar_of_blood",
				"tdd_poison_gland",
				"tdd_iron_bar",
				"tdd_wooden_bucket",
				"tdd_bucket_of_water",
				"tdd_rusty_key",
				"tdd_incomplete_tonic",
				"tdd_weyers_tonic",
				"tdd_bone_saw",
				"tdd_agrippas_head",
				"tdd_bucket_of_tar",
				"j_broken_ladder",
				"j_wax_cylinder",
				"j_slide_1",
				"j_slide_2",
				"j_slide_3",
				"j_slide_4",
				"j_lever",
				"rb_lantern",
				"rb_amulet",
				"rb_laudanum",
				"rb_makka",
				"rb_salims_ring",
				"rb_cockpit_door_handle",
				"rb_winch",
				"rb_arsenal_key",
				"rb_cage_key",
				"rb_saltpeter",
				"rb_lump_of_charcoal",
				"rb_milled_charcoal",
				"rb_saltpeter_and_charcoal_mix",
				"rb_sulfur_ointment",
				"rb_sulfur_grains",
				"rb_tank_shell",
				"rb_leyden_jar",
				"rb_orb",
				"rb_injector",
				"rb_capsules",
				"b_flashlight",
				"b_lighter",
				"b_torch",
				"b_cutters",
				"b_wrench",
				"b_gun",
				"b_shotgun",
				"b_pocket_watch",
				"b_pocket_bag",
				"b_gas_mask",
				"b_rabbit_toy",
				"b_lockdown_wheel",
				"b_communications_key",
				"b_pillbox_key",
				"b_dynamite_bundle",
				"b_detonator_handle",
            ]
        },
        {
            "label": "Journal",
            "children": [
                "tdd_memento",
                "tdd_hint",
                "tdd_diary",
                "tdd_note",
				"tdd_capsule",
				"j_note",
				"amfp_document",
				"amfp_journal",
				"rb_note",
				"rb_reminder",
				"rb_memory",
				"rb_alys",
				"rb_tablet",
				"rb_capsule",
				"b_notes",
				"b_photo",
				"b_dog_tag",
            ]
        },
        {
            "label": "Environment",
            "children": [
                "start",
                "cave-in",
                "blocked",
                "locked",
                "lever",
				"passage",
				"coal",
				"cogwheel",
				"crank",
				"meat",
				"debris",
				"hole",
				"hatch",
				"transition",
            ]
        },
        {
            "label": "Miscellaneous",
            "children": [
                "tdd_commentary_node",
                "event",
				"light",
            ]
        }
    ]
};