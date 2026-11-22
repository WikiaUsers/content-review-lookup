/ Any JavaScript here will be loaded for all users on every page load. /

// for [[:Category:Element bearers]] only
if (mw.config.get('wgPageName') === 'Category:Element bearers') {
	const emberglow = document.querySelector('a[href="/wiki/Emberglow"]');
	const lofty = document.querySelector('a[href="/wiki/Lofty Tale"]');
	const topaz = document.querySelector('a[href="/wiki/Topaz Glitter"]');
	const heartwing = document.querySelector('a[href="/wiki/Heartwing"]');
	const terminus = document.querySelector('a[href="/wiki/Terminus Flash"]');
	const rarity = document.querySelector('a[href="/wiki/Rarity"]');
	
	if(emberglow){emberglow.style.color = "var(--element-honesty-color)"}
	if(lofty){lofty.style.color = "var(--element-generosity-color)"}
	if(topaz){topaz.style.color = "var(--element-laughter-color)"}
	if(heartwing){heartwing.style.color = "var(--element-loyalty-color)"}
	if(terminus){terminus.style.color = "var(--element-kindness-color)"}
	if(rarity){rarity.style.color = "var(--magic-magic-color)"}

}

/* For [[Template:TopIcon]] */
$(function () {
	const currentPageName = mw.config.get('wgPageName');
	var icons = $('.mw-indicators');
    if (icons.length) {
    	// put this inside the new category bar
        $('.page-header__categories-bar').append(icons);
        $(`<p title="Hover over indicator icons to learn about ${mw.html.escape(currentPageName)}!"><small>Hover for info:</small>&numsp;</p>`).prependTo(icons);
        icons.css('display', 'inline-flex');
    }
});

// applying knight order colors inline - see KnightHighlights.css

//unneeded, can detect fandom light or dark css class
// const rootElement = document.documentElement;
// const bgColor = getComputedStyle(rootElement).getPropertyValue("--theme-page-background-color").trim();
//  console.log(bgColor)
//these come from the defined theme!
// const bgIsLightMode = bgColor ? "#edeee8" : "#1e1c12";

document.querySelectorAll('a[href="/wiki/Knights_Adamant"], a[href="/wiki/Holy_Orders_of_Knighthood#Knights_Adamant"]').forEach(a => {
    a.classList.add("adamant-highlight");
});

document.querySelectorAll('a[href="/wiki/Knights_Jubilant"], a[href="/wiki/Holy_Orders_of_Knighthood#Knights_Jubilant"]').forEach(a => {
    a.classList.add("jubilant-highlight");
});

document.querySelectorAll('a[href="/wiki/Knights_Mystic"], a[href="/wiki/Holy_Orders_of_Knighthood#Knights_Mystic"]').forEach(a => {
    a.classList.add("mystic-highlight");
});

document.querySelectorAll('a[href="/wiki/Knights_Vigilant"], a[href="/wiki/Holy_Orders_of_Knighthood#Knights_Vigilant"]').forEach(a => {
    a.classList.add("vigilant-highlight");
});

document.querySelectorAll('a[href="/wiki/Knights_Radiant"], a[href="/wiki/Holy_Orders_of_Knighthood#Knights_Radiant"]').forEach(a => {
	a.classList.add("radiant-highlight");
});

document.querySelectorAll('a[href="/wiki/Knights_Resplendent"], a[href="/wiki/Holy_Orders_of_Knighthood#Knights_Resplendent"]').forEach(a => {
	a.classList.add("resplendent-highlight");
});

document.querySelectorAll('a[href="/wiki/Knights_of_the_Mother"], a[href="/wiki/Holy_Orders_of_Knighthood#Knights_of_the_Mother"]').forEach(a => {
	a.classList.add("mother-highlight");
});

document.querySelectorAll('a[href="/wiki/Knights_Discordant"], a[href="/wiki/Holy_Orders_of_Knighthood#Knights_Discordant"], a[href="/wiki/Knights_Angelic_(defected)"], a[href="/wiki/Holy_Orders_of_Knighthood#Knights_Angelic_(Defected)"]').forEach(a => {
	a.classList.add("angelic-original-highlight");
});

document.querySelectorAll('a[href="/wiki/Knights_Angelic_(reformed)"], a[href="/wiki/Holy_Orders_of_Knighthood#Knights_Angelic_(Reformed)"]').forEach(a => {
	a.classList.add("angelic-reformed-highlight");
});

document.querySelectorAll('a[href="/wiki/Knights_Angelic"]').forEach(a => {
	a.classList.add("angelic-disambig-highlight");
});

document.querySelectorAll('a[href="/wiki/Diarchy_Armed_Forces"]').forEach(a => {
	a.classList.add("diarchy-armed-forces-highlight");
});