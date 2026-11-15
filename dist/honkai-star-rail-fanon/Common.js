
/* Be careful when editing this as it may end up messing with the entire wiki. */

/* Modifying redirect button from WikiEditor's source mode to automatically include the category */
$('#wpTextbox1').on('wikiEditor-toolbar-buildSection-advanced', function(event, section) {
    // The exact paths are available in jquery.wikiEditor.toolbar.config.js file of the extension
    section.groups.insert.tools.redirect.action.options.pre = '#REDIRECT [[';
    section.groups.insert.tools.redirect.action.options.post = ']]\n\n[[Category:Redirect Pages]]';
});


/* UserTags Configuration */
window.UserTagsJS = {
    modules: {
        inactive: {
            days: 30,
            namespaces: [0],
            zeroIsInactive: true
        }
    },
    tags: {
        montheditor: { u: 'Editor of the Month' },
        pagecleaner: { u: 'Page Cleaner' },
        inactive: { u: 'Inactive (Has not edited recently)' },
        elation: { u: 'The Elation' }
    }
};

/* overrides certain i18n strings for MapsExtended */
window.dev = window.dev || {};
window.dev.i18n = window.dev.i18n || {};
window.dev.i18n.overrides = window.dev.i18n.overrides || {};
window.dev.i18n.overrides["MapsExtended"] = window.dev.i18n.overrides["MapsExtended"] || {};

/* 
   for certain marker types like Billboards, 
   using the word "collected" makes little sense.
   instead, we can use "found"
*/
window.dev.i18n.overrides["MapsExtended"]["category-collected-label"] = "$1 of $2 found";
window.dev.i18n.overrides["MapsExtended"]["collected-all-banner"] = "Congratulations! You found all <b>$1</b> of <b>$2</b> \"$3\" markers on $4.";

/* for [[dev:GlobalFileUsage]] */
window.globalFileUsageConfig = {
    'lang': ['th', 'vi', 'es'],
    'auto_show': false
};
/* for Rail Module */
window.AddRailModule = [{prepend: true}];

/* For Welcome Message */
// Optional config — leave blank to use defaults
window.welcomeMessage = {
  enabled: false,
  adminUsername: 'Yuka Ichinose',     // $4
  adminNickname: 'Nico',    // $3
  messageTitle: 'Welcome aboard the Astral Express, $1!',
  messageText: 'Greetings, Trailblazer!\n\nThanks for your first edit to <a href="https://honkai-star-rail-fanon.fandom.com/wiki/$2">$2</a>! Every contribution helps expand our universe and make this wiki a better place for everyone.\n\nBefore you set off on your next adventure, we encourage you to familiarize yourself with our <a href="https://honkai-star-rail-fanon.fandom.com/wiki/Honkai_Star_Rail_Fanon:Policy">Rules and Guidelines</a> to keep your journey smooth and enjoyable!\n\nNeed a little guidance before your next trailblazing expedition? We have prepared a few resources to help you get started:\n\n🚂 <a href="https://honkai-star-rail-fanon.fandom.com/wiki/Getting_Started">Getting Started Guide</a> — Your first stop on the journey.\n\n📖 <a href="https://honkai-star-rail-fanon.fandom.com/wiki/Guides">Wiki Features Guide</a> — Discover the tools and features available to you.\n\n🛠️ <a href="https://honkai-star-rail-fanon.fandom.com/wiki/Page_Code_Assets">Base Page Codes</a> — Helpful resources for creating and formatting pages.\n\nYou are also welcome to join our <a href="https://discord.gg/caAN9K75rh">Discord Server</a>! Meet fellow Trailblazers, share your ideas, ask questions, and become part of our community.\n\nOnce again, welcome aboard! We look forward to seeing what you bring to this little corner of the cosmos. May your edits be stellar and your journey unforgettable!\n\n— $3\nCommunity Administrator',
  debug: false,
  testAllEdits: false,
  preferTalk: false,
};


/*for mass renaming*/
importArticles({
    type: 'script',
    articles: [
        'u:dev:MediaWiki:MassRename/code.js',
        'u:dev:MediaWiki:WelcomeMessage.js',
    ]
});