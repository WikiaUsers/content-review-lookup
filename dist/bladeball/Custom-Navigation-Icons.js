/* Custom Navigation Icons for Dropdown Menu */

$(function () {
    const iconMap = {
        // Wiki Guidelines section
        'General Rules': 'https://static.wikia.nocookie.net/bladeball/images/9/9c/Editing_Rules.png',
        'Page Structures': 'https://static.wikia.nocookie.net/bladeball/images/a/ab/Page_Structures.png',
        'User Rights & Roles': 'https://static.wikia.nocookie.net/bladeball/images/6/64/User_Roles.png',
        'Activity': 'https://static.wikia.nocookie.net/bladeball/images/9/96/Activity.png',

        // Game Contents section
        'Abilities': 'https://static.wikia.nocookie.net/bladeball/images/7/78/No_Ability_Reward.png',
        'Skins': 'https://static.wikia.nocookie.net/bladeball/images/f/fe/Apex_Blade.png',
        'Gamemodes': 'https://static.wikia.nocookie.net/bladeball/images/9/9d/Menacing.png',
        'Limited Time Modes': 'https://static.wikia.nocookie.net/bladeball/images/1/1d/Update_Crate_Tier_5.png',
        'Maps': 'https://static.wikia.nocookie.net/bladeball/images/a/a5/Zero_Gravity_Boost.png',
        'Emotes': 'https://static.wikia.nocookie.net/bladeball/images/3/39/Zombie_Slide.png',

        // Game Infos section
        'Currency': 'https://static.wikia.nocookie.net/bladeball/images/4/41/Robux.png',
        'Battle Pass': 'https://static.wikia.nocookie.net/bladeball/images/0/04/Easter_Bunny.png',
        'Wheel': 'https://static.wikia.nocookie.net/bladeball/images/4/44/Wheel.png',
        'Clans': 'https://static.wikia.nocookie.net/bladeball/images/f/f3/Crown.png',
        'Trading': 'https://static.wikia.nocookie.net/bladeball/images/7/76/Trade_Token_Currency.png'
    };

    function addNavIcons() {
        document.querySelectorAll('.wds-dropdown__content a span').forEach(function (span) {
            const link = span.closest('a');
            if (!link) return;

            // Guard: skip if this link already has an icon
            if (link.querySelector('.custom-nav-icon')) return;

            const label = span.textContent.trim();
            const src = iconMap[label];
            if (!src) return;

            const img = document.createElement('img');
            img.src = src;
            img.alt = label + ' icon';
            img.loading = 'lazy';
            img.className = 'custom-nav-icon';
            img.style.cssText =
                'width:18px;height:18px;margin-right:6px;vertical-align:middle;object-fit:contain;';

            span.parentNode.insertBefore(img, span);

            link.style.display = 'flex';
            link.style.alignItems = 'center';
            link.style.justifyContent = 'flex-start';
            link.style.gap = '6px';
        });
    }

    addNavIcons();
});