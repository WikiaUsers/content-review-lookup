/* Any JavaScript here will be loaded for all users on every page load. */
// RailModule
window.AddRailModule = ['Template:RailModule'];
// for the community to do list //
mw.hook('wikipage.content').add(function ($content) {
var $board = $content.find('.mf-mission-board');
if (!$board.length) return;

var storageKey = 'mf_mission_checklist_v1';
var saved = {};
try {
saved = JSON.parse(localStorage.getItem(storageKey) || '{}');
} catch (e) {
saved = {};
}

var badges = {
open: {
text: 'OPEN ACCESS',
bg: 'rgba(255,23,68,0.2)',
border: '#ff1744',
color: '#ff1744'
},
progress: {
text: 'IN PROGRESS',
bg: 'rgba(245,124,0,0.2)',
border: '#f57c00',
color: '#f57c00'
},
complete: {
text: 'COMPLETE',
bg: 'rgba(0,230,118,0.2)',
border: '#00e676',
color: '#00e676'
}
};

function applyState($task, isDone) {
var def = $task.attr('data-default-status') || 'open';
var state = isDone ? 'complete' : (def === 'complete' ? 'open' : def);
var style = badges[state];
var $box = $task.find('.mf-checkbox');
var $title = $task.find('.mf-task-title');
var $badge = $task.find('.mf-status-badge');

if (isDone) {
$box.html('&#10003;').css({
'border-color': '#00e676',
'background': 'rgba(0,230,118,0.15)'
});
$title.css('text-decoration', 'line-through');
$task.css('opacity', '0.8');
} else {
$box.html('').css({
'border-color': '#00d2ff',
'background': '#111424'
});
$title.css('text-decoration', 'none');
$task.css('opacity', '1');
}

$badge.text(style.text).css({
'background': style.bg,
'border-color': style.border,
'color': style.color
});
}

function updateProgress() {
var $tasks = $board.find('.mf-task');
var total = $tasks.length;
var done = 0;

$tasks.each(function () {
var id = $(this).attr('data-task-id');
var defDone = $(this).attr('data-default-status') === 'complete';
var isDone = saved.hasOwnProperty(id) ? saved[id] : defDone;
if (isDone) done++;
});

var pct = total ? Math.round((done / total) * 100) : 0;
$board.find('.mf-progress-text').text(pct + '%');
$board.find('.mf-progress-count').text(done + ' / ' + total + ' Missions Complete');
$board.find('.mf-progress-bar').css('width', pct + '%');
}

$board.find('.mf-task').each(function () {
var $task = $(this);
var id = $task.attr('data-task-id');
var defDone = $task.attr('data-default-status') === 'complete';
var isDone = saved.hasOwnProperty(id) ? saved[id] : defDone;
applyState($task, isDone);

$task.on('click', function () {
var current = saved.hasOwnProperty(id) ? saved[id] : defDone;
saved[id] = !current;
try {
localStorage.setItem(storageKey, JSON.stringify(saved));
} catch (e) {}
applyState($task, saved[id]);
updateProgress();
});
});

updateProgress();
});