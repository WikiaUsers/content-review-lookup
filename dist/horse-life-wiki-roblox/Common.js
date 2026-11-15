/* Any JavaScript here will be loaded for all users on every page load. */
(window.dev = window.dev || {}).profileTags = { noHideTags: true };
mw.config.set('UMFBypassLicenseCheck', true);
window.lockOldComments = (window.lockOldComments || {});
window.lockOldComments.limit = 30;
window.lockOldComments.addNoteAbove = true;

window.MassEditConfig = {
    interval: 2500,
    placement: {
        element: 'toolbar',
        type: 'append'
    }
};

window.MessageWallUserTags = {
    tagColor: 'red',
    txtSize: '10px',
    glow: true,
    glowSize: '15px',
    glowColor: '#f77',
    users: {
        '-selenited-': 'username',
        'cawcaw': 'User3'
    }
};