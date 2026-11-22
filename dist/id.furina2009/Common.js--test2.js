/* Any JavaScript here will be loaded for all users on every page load. */

//  ====================== testing ======================

if ( mw.config.get( 'wgUserGroups', [] ).indexOf( 'autoconfirmed' ) !== -1 ) {
	jQuery( edit );
}

if ( mw.config.get( 'wgUserGroups', [] ).indexOf( 'autoconfirmed' ) === -1 ) {
	jQuery( edit );
}