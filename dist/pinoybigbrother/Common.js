/* Any JavaScript here will be loaded for all users on every page load. */

/* Custom block message send with dev script MessageBlock */
window.MessageBlock = {
  title : 'Im sorry $7, you have been evicted (blocked) from the Big Brother House (Pinoy Big Brother Wiki)',
  message : 'You, $7, have been evicted (blocked) from the Big Brother House (Pinoy Big Brother Wiki) by $3 as you violated the wikis policies. As a preventative measure, you have been blocked from editing for $2 due to $1. If you believe this block is unjustified or that there has been a mistake, you may contest this this block on my wall on Community Central.',
  autocheck : true
};
importArticles({
    type: 'script',
    articles: [
        'u:dev:MediaWiki:MessageBlock/code.js'
    ]
});