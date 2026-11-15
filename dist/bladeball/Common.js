/* Any JavaScript here will be loaded for all users on every page load. */

/* Custom Navigation Icons */
importScript('MediaWiki:CustomNavigationIcons.js');
/* Custom Navigation Icons Dropdown*/
importArticle({ type: 'script', article: 'MediaWiki:Custom-Navigation-Icons.js' });
/* User Account Age Configurations*/
window.customUserAccountAge = {
  showFullDate: true
};

importArticles({
  type: 'script',
  articles: [
    'u:dev:MediaWiki:UserAccountAge/code2.js'
  ]
});
/* Load avatar and user on the main page*/
importScript('MediaWiki:CircleAvatar.js');
/* Merchant Spawning Time Converter */
importScript('MediaWiki:MerchantTime.js');
/* Prevents existing tags from being hidden */
(window.dev = window.dev || {}).profileTags = { noHideTags: true };
/* View pages status */
importArticles({
    type: 'script',
    articles: ['MediaWiki:PageStatus.js']
});

var swordPages = ['Sword_Skins', 'Sword_Skins_TEST'];
if (swordPages.indexOf(mw.config.get('wgPageName')) !== -1) {
	importArticle({ type: 'script', article: 'MediaWiki:HoverTooltip.js' });
	importArticle({ type: 'script', article: 'MediaWiki:SwordFilter.js' });
}