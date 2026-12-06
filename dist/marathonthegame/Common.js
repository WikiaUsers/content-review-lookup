/* Any JavaScript here will be loaded for all users on every page load. */
importScript('MediaWiki:ModStats.js');
importScript('MediaWiki:CodecDiscord.js');
importScript('MediaWiki:MainPageRows.js');
importScript('MediaWiki:Carousel.js');

/* MapsExtended global config */
window.mapsExtendedConfig = {
    "minimalLayout": true,
    "enableSidebar": false,
    "iconAnchor": "center",
    "enableSearch": false,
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
    "collectibleCategories": ["contracts"],
    "collectibleCheckboxStyle": "fandom",
};