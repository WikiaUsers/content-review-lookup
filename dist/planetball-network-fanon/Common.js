/* Any JavaScript here will be loaded for all users on every page load. */
function addHeaderLocalClock() {
    var pageCounter = document.querySelector('.page-counter');
    if (!pageCounter || document.getElementById('visitor-local-clock')) return;

    var rightGroup = document.createElement('div');
    rightGroup.style.cssText = 'display: flex; flex-direction: column; align-items: flex-end; margin-left: auto;';

    var topRow = document.createElement('div');
    topRow.style.cssText = 'display: flex; align-items: center;';

    pageCounter.parentNode.insertBefore(rightGroup, pageCounter);

    while (rightGroup.nextSibling) {
        topRow.appendChild(rightGroup.nextSibling);
    }
    rightGroup.appendChild(topRow);

    var clockBox = document.createElement('div');
    clockBox.id = 'visitor-local-clock';
    clockBox.style.cssText = 'margin-top: 6px; font-size: 13px; font-weight: 500; color: #ffffff; text-align: right;';
    rightGroup.appendChild(clockBox);

    function tick() {
        var now = new Date();
        var time = now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
        var date = now.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
        var tzPart = now.toLocaleTimeString('en-US', { timeZoneName: 'short' }).split(' ').pop();
        clockBox.textContent = time + ' ' + date + ' (' + tzPart + ')';
    }
    tick();
    setInterval(tick, 1000);
}

mw.hook('wikipage.content').add(addHeaderLocalClock);