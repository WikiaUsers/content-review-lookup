/* Any JavaScript here will be loaded for all users on every page load. */

/* Auto Refresh customisation */
window.AjaxRCRefreshText = 'Auto-refresh';
window.AjaxRCRefreshHoverText = 'Automatically refresh the page';
window.ajaxPages = ["Special:RecentChanges","Special:WikiActivity"];

/* Template:Cover Language Toggle */
const jpCoverBtn = document.getElementById('jp-cover-btn');
const enCoverBtn = document.getElementById('en-cover-btn');

const jpTabs = document.querySelectorAll("li[data-hash='JP_Cover']");
const enTabs = document.querySelectorAll("li[data-hash='EN_Cover']");

jpCoverBtn.addEventListener("click", function() {
	changeCovers(jpTabs);
})
enCoverBtn.addEventListener("click", function() {
	changeCovers(enTabs);
})

function changeCovers(tabLanguageList) {
	for (let i=0; i<tabLanguageList.length; i++) {
		let tab = tabLanguageList[i];
		tab.click();
	}
}