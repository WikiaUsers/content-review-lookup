
window.editpage_Test2-search-google-list = {
    notpermissioneditpage: window.notpermissioneditthispage,
    adoptionConfig: {
        activityDays: 10,
        adminsDays: 60,
        permissionTypes: [
            'bureaucrat',
            'sysop'
        ],
    }
};

//Redirect Special:Chat to Discord
if (mw.config.get('wgPageName') === 'Special:Chat') {
    mw.loader.using('mediawiki.util').add(function () {
        window.location = mw.util.getUrl('Discord'); 
    });
}

//LockForums - lock after 60 days (default: 30)
window.LockForums = {
    expiryDays: 45
};

if (mw.config.get('profileUserName') === 'Lihat_Sumber_10' && mw.config.get('profileIsMessageWallPage')) {
    mw.loader.using('mediawiki.api').then(function () {
        new mw.Api().get({
            action: 'parse',
            format: 'json',
            page: 'User:Lihat_Sumber_10',
            prop: 'text',
            wrapoutputclass: 'greeting',
            disablelimitreport: 1,
            formatversion: '2'
        }).done(function (data) {
            $('#MessageWall').prepend(data.parse.text).find('.greeting').css('margin-bottom', '20px');
        });
    });
}