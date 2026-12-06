/*==== The Middlerooms Wiki Custom Javascripts ====*/
/*==== For use on the Middlerooms Wiki ====*/
/*=== Organized by Khai ===*/
/*== To administrators, please ask permission from Khai before adding/changing javascripts. == */

// T:CSS dependency, borrowed with permission
mw.hook("wikipage.content").add(function () {
	$("span.import-css").each(function () {
		var css = mw.util.addCSS($(this).attr("data-css"));
		$(css.ownerNode).addClass("import-css").attr("data-css-hash", $("span.import-css").attr("data-css-hash")).attr("data-from", $("span.import-css").attr("data-from"));
	});
});

// == Configurations ==
// MessageBlock Configuration 
window.MessageBlock = {
	title : 'You have been blocked',
	message : 'You have received a $2 block. The reason is $1. This is an automated message to the administrator that blocked you.',
	autocheck : false
};
// LockOldComments Configuration
window.lockOldComments = (window.lockOldComments || {}); // Configuration Core

window.lockOldComments.limit = 120; // Amount of time to lock comment


// EditRootPageText Configuration 
window.EditRootPageText = "Edit parent page";
// == Imports (configurations should stay above this) ==
importArticles({
	type: 'script',
	articles: [
		'u:dev:MessageBlock/code.js',
		'u:dev:MediaWiki:ParentPageEdit.js'
	]
});

// == BlockNotifs Configs ==
// UserBlockNotification Confirguration
/*************
 * credit to Vastmine1029 go check out his userpage on dev.fandom.com
 * (modified the text)
Title        :   	UserBlockNotification
Description  :		Whenever a user gets blocked, users will have notification on the bottom-right corner.
Author       :   	Vastmine1029
Version      :   	1.0
*************/
// <nowiki>
mw.loader.using('mediawiki.api', function() {
	var api = new mw.Api(), block_data;
	var user = mw.config.get('wgUserName');
	
	// If no user is logged in, abort JS.
	if (!user) {
		console.error("No user is currently logged in. \'BlockUserNotification\' JS aborted!");
		return;
	}
	
	// Custom CSS Implementation
	mw.util.addCSS(".notifications-placeholder-custom .wds-banner-notification__container{bottom:50px;right:18px;font-family:rubik,helvetica,arial,sans-serif;position:fixed;z-index:200}");
	
	api.get({
	action: 'query',
	list: 'blocks',
	bkusers: user
	}).then(function(d) {
		block_data = d.query.blocks;
		
		// If user is not blocked, do not continue with the script. Abort JS.
		if (block_data.length < 1) {
			console.error(user + " is not blocked. \'BlockUserNotification\' JS aborted!");
			return;
		}
		
		var block_display = document.createElement("div");
		text_to_parse = "<div class=\"notifications-placeholder-custom\"><div class=\"wds-banner-notification__container\"><div class=\"wds-banner-notification wds-alert\"><div class=\"wds-banner-notification__icon\">ⓧ</div><div class=\"wds-banner-notification__text\"><b>You are currently blocked.</b> <i>The reason, ending and start of the block can be found on your [[Special:MyPage|userpage]] </i></div></div></div></div>";
		api.parse(text_to_parse).done(function(text_output) {
			var textParagraph = document.createElement("div");
			textParagraph.innerHTML = text_output;
			block_display.appendChild(textParagraph);
			$(".mediawiki").eq(0).after(block_display);
		});
	});
});
// </nowiki>

// == UserTags Configuration ==
window.UserTagsJS = {
	modules: {},
	tags: {
		// usergroup: { associated tag data }
		inactive: { order:-2 },
		bot: { link:'Help:Bots', order:-1 },
		bureaucrat: { order:0 }, // <- lower order number = before other order tags (ex: tag with 1 will be placed before tag with 2)
		sysop: { order:1 },
		manager: { u:'Technician', order:2 },
		inactivenotable: { u:'Legacy User', order:-2 }, 
		cw: { u:'Contest Winner', order:7 },
		ra: { u:'Regional Admin', order:3 },
		gf: { u:'Good Effort', order:8 },
		'content-moderator': { order:4 }, // <- usergroup wrapped in quotes as there is a hyphen in the name
		threadmoderator: { order:5 },
		rollback: { u:'Rollbacker', order:6 },
	},
};

UserTagsJS.modules.inactive = { days: 90, zeroIsInactive: true }; // Since UserTags replaces Inactive script (if there is a person with a custom tag and becomes inactive, it will not show so this is a patch.)
UserTagsJS.modules.autoconfirmed = false;
UserTagsJS.modules.newuser = false;
UserTagsJS.modules.metafilter = false;
UserTagsJS.modules.userfilter = { 'Blueberry Bot': ['bureaucrat'] };
UserTagsJS.modules.custom = {
	'Blueberry Bot': ['bot'],
	'Ntdll32': ['cw'],
	'Dan7935': ['gf'],
	'Khaibeltra1291991': ['manager', 'sysop', 'bureaucrat'],
	'Strawberry Bot': ['bot'],
	'PlutoniumOnInternet': ['inactivenotable'],
	'KeelerWeeler': ['ra']
};

// == Clock for the Middlerooms Wiki ==
(function () {

"use strict";

var timezones = 

// NORTH AMERICA — USA

// Eastern Time

"new-york"; "America/New_York",

"miami"; "America/New_York",

"orlando"; "America/New_York",

"tampa"; "America/New_York",

"jacksonville"; "America/New_York",

"atlanta"; "America/New_York",

"washington"; "America/New_York",

"boston"; "America/New_York",

"philadelphia"; "America/New_York",

"charlotte"; "America/New_York",

"detroit"; "America/Detroit",

// Central Time

"chicago"; "America/Chicago",

"dallas"; "America/Chicago",

"houston"; "America/Chicago",

"minneapolis"; "America/Chicago",

"new-orleans"; "America/Chicago",

"nashville"; "America/Chicago",

"pensacola"; "America/Chicago",

// Mountain Time

"denver"; "America/Denver",

"salt-lake-city"; "America/Denver",

// Arizona Time

"phoenix"; "America/Phoenix",

// Pacific Time

"las-vegas"; "America/Los_Angeles",

"los-angeles"; "America/Los_Angeles",

"san-francisco"; "America/Los_Angeles",

"san-diego"; "America/Los_Angeles",

"seattle"; "America/Los_Angeles",

"portland"; "America/Los_Angeles",

// Alaska and Hawaii

"anchorage"; "America/Anchorage",

"honolulu"; "Pacific/Honolulu",

//OTHER COUNTRIES

"mexico-city"; "America/Mexico_City",

"sao-paulo"; "America/Sao_Paulo",

// Europe

"london"; "Europe/London",

"paris"; "Europe/Paris",

"berlin"; "Europe/Berlin",

"zurich"; "Europe/Zurich",

"rome"; "Europe/Rome",

"madrid"; "Europe/Madrid",

"amsterdam"; "Europe/Amsterdam",

"moscow"; "Europe/Moscow",

// Middle East and Asia

"dubai"; "Asia/Dubai",

"mumbai"; "Asia/Kolkata",

"singapore"; "Asia/Singapore",

"shanghai"; "Asia/Shanghai",

"tokyo"; "Asia/Tokyo",

"seoul"; "Asia/Seoul",

"hong-kong"; "Asia/Hong_Kong",

"bangkok"; "Asia/Bangkok",

// Africa

"johannesburg"; "Africa/Johannesburg",

"cairo"; "Africa/Cairo",

// Oceania

"sydney"; "Australia/Sydney",

"melbourne"; "Australia/Melbourne",

"perth"; "Australia/Perth",

"auckland"; "Pacific/Auckland";

}

// CLOCK SETTINGS

);
var updateInterval = 1000;

// FIND TIMEZONE

function getTimezone(element) {

for (var city in timezones) {

if (Object.prototype.hasOwnProperty.call(timezones, city)) {

if (element.classList.contains("mr-clock-" + city)) {

return timezones[city];

}

}

}

return null;

}

// FORMAT TIME

function formatClock(element, timezone) 

var use12Hour = element.classList.contains("mr-clock-12h");

var showDate = element.classList.contains("mr-clock-date");

var options = {

timeZone: timezone,

hour: "2-digit",

minute: "2-digit",

second: "2-digit",

hour12: use12Hour

};

try {

var now = new Date();

var time = new Intl.DateTimeFormat(

undefined,

options

).format(now);

if (showDate) {

var date = new Intl.DateTimeFormat(

undefined,

{

timeZone: timezone,

year: "numeric",

month: "2-digit",

day: "2-digit"

}

).format(now);

element.textContent = date + " " + time;

} else {

element.textContent = time;

}

element.setAttribute(

"aria-label",

"Current time: " + time

);

} catch (error) {

element.textContent = "Invalid timezone";

console.warn(

"[Middlerooms World Clock] Invalid timezone:",

timezone,

error

);



}

// UPDATE ALL CLOCKS

function updateClocks() 

var clocks = document.querySelectorAll(clockSelector);

clocks.forEach(function (clock) {

var timezone = getTimezone(clock);

if (!timezone) {

clock.textContent = "Unknown city";

return;

}

formatClock(clock, timezone);

}

);

// INITIALIZE

function initialize() {

updateClocks();

if (!window.mrClockInterval) {

window.mrClockInterval = window.setInterval(

updateClocks,

updateInterval

);

}

}

// MEDIAWIKI INTEGRATION

if (typeof mw !== "undefined" && mw.hook) {

mw.hook("wikipage.content").add(function () {

initialize();

});

}

if (document.readyState === "loading") {

document.addEventListener("DOMContentLoaded", initialize);

} else {

initialize();

}

})();