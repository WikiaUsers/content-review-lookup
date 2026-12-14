/* Any JavaScript here will be loaded for all users on every page load. */
/* Quest toggle; author: RheingoldRiver */
$.when( mw.loader.using( 'mediawiki.util' ), $.ready ).then( function () {

	$dealerList = $('.dealer-toggle');

	if (! $dealerList.length) {
		return;
	}

	function togglecontent(dealer, display) {
		$('.' + dealer + '-content').each(function() {
			$(this).css('display',display);
		});
	}

	function setDealer(index, element) {
	$dealerList.each(function() {
		$(this).removeClass('current-dealer');
		togglecontent($(this).attr('data-dealer'), 'none');
		});
		$(element).addClass('current-dealer');
		togglecontent($(element).attr('data-dealer'),'');
		$.cookie("lastDealer", index, { expires: 3, path: window.location.pathname });
	}

	$dealerList.each(function(index) {
		$(this).click(function() {
			setDealer(index, this);
		});
		if (parseInt($.cookie("lastDealer")) === index  || (index === 0 && ! parseInt($.cookie("lastDealer")))) {
			setDealer(index, this);
		}
		else {
			togglecontent($(this).attr('data-dealer'), 'none');
		}
	});
});

/* Temporary add 'Random page' for anons under 'Explore' menu */
$(document).ready(function() {
	if(mw.config.get("wgUserName")) return;

    $(".explore-menu .wds-list").append('<li><a href="/wiki/Special:Random"><span>Random Page</span></a></li>');
});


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
    "collectibleCategories": ["quest"],
    "collectibleCheckboxStyle": "fandom",
    "sortMarkers": "category",
    "categoryGroups": [
        {
            "label": "Extractions",
            "children": [
                "exfil_pmc",
                "exfil_scav",
                "exfil_transit"
            ]
        },
        {
            "label": "Spawns",
            "children": [
                "spawn_pmc",
                "spawn_scav",
                "spawn_sniper",
                "spawn_boss",
                "spawn_rogueraider",
                "spawn_cultist"
            ]
        },
        {
            "label": "Divers",
            "children": [
                "lever",
                "stationarygun",
                "locked",
                "quest"
            ]
        },
        {
            "label": "Butin",
            "children": [
                "loot_keycard",
                "loot_key",
                "loot_loose",
                {
                    "label": "Conteneurs",
                    "children": [
                        "container_ammo",
                        "container_stash",
                        "container_cash",
                        "container_pc",
                        "container_dead",
                        "container_drawer",
                        "container_grenade",
                        "container_jacket",
                        "container_medical",
                        "container_medcase",
                        "container_safe",
                        "container_duffle",
                        "container_suitcase",
                        "container_crate",
                        "container_tool",
                        "container_weapon",
                        "container_greencrate"
                    ]
                }
            ]
        }
    ]
};


/* TTH API integration - endpoint unique de recherche globale */
(function () {
  "use strict";

  var apiBase = "https://tth.nivmizz7.dev/api/v1";
  var batchSize = 100;

  function chunks(values, size) {
    var result = [];
    for (var i = 0; i < values.length; i += size) {
      result.push(values.slice(i, i + size));
    }
    return result;
  }

  function log(msg) {
    try { console.log("[TTH] " + msg); } catch (e) {}
  }

  function buildNodeKey(node) {
    return {
      id: (node.getAttribute("data-tth-id") || "").trim(),
      field: (node.getAttribute("data-tth-field") || "name").trim(),
      language: (node.getAttribute("data-tth-language") || "fr").trim(),
      isLink: node.classList.contains("tth-api-link")
    };
  }

  function isValidNode(node) {
    var b = buildNodeKey(node);
    return /^[A-Za-z0-9_-]{1,100}$/.test(b.id);
  }

  function renderNode(node, entry) {
    if (!entry) return;
    var b = buildNodeKey(node);
    var text = "";

    if (b.field === "objectives") {
      var lines = entry.objectives && entry.objectives[b.language === "fr" ? "fr" : "en"] || [];
      // Ajout automatique des * devant chaque objectif (mise en forme wiki)
      text = lines.map(function (line) { return "* " + line; }).join("\n");
    } else {
      var values = entry[b.field];
      if (values) {
        text = values[b.language] || (b.language === "fr" ? values.en : "") || "";
      }
    }

    text = text || b.id;

    if (b.isLink) {
      if (node.parentNode) {
        var link = document.createElement("a");
        link.href = text ? mw.util.getUrl(text) : "#";
        link.textContent = text;
        node.parentNode.replaceChild(link, node);
      }
    } else {
      node.textContent = text;
    }
  }

  function loadTthValues($content) {
    var nodes = $content.find(".tth-api-value, .tth-api-link")
      .addBack(".tth-api-value, .tth-api-link")
      .toArray();

    if (!nodes.length) return;

    var seen = {};
    var idList = [];
    nodes.forEach(function (node) {
      if (!isValidNode(node)) return;
      var id = buildNodeKey(node).id;
      if (!seen[id]) {
        seen[id] = true;
        idList.push(id);
      }
    });

    if (!idList.length) return;

    chunks(idList, batchSize).forEach(function (batch) {
      var url = apiBase + "/search?ids=" + encodeURIComponent(batch.join(","));
      log("Recherche TTH : " + url);

      fetch(url, { credentials: "omit", mode: "cors" })
        .then(function (response) {
          if (!response.ok) throw new Error("HTTP " + response.status);
          return response.json();
        })
        .then(function (result) {
          var byId = {};
          (result.data || []).forEach(function (entry) { byId[entry.id] = entry; });

          nodes.forEach(function (node) {
            if (!isValidNode(node)) return;
            var b = buildNodeKey(node);
            if (batch.indexOf(b.id) === -1) return;
            var entry = byId[b.id];
            renderNode(node, entry);
          });
        })
        .catch(function (error) {
          log("Erreur TTH : " + (error && error.message ? error.message : error));
        });
    });
  }

  if (window.mw && mw.hook) {
    mw.hook("wikipage.content").add(loadTthValues);
  }

  if (window.jQuery) {
    $(function () { loadTthValues($(document.body)); });
  }
})();