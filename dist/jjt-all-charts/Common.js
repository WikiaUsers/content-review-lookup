
(function () {
    // Cool People 태그를 표시할 사용자 목록
    const TAGGED_USERS = [
        "Neo NwN"
    ];

    function addCoolPeopleTags() {
        document.querySelectorAll(
            'a.EntityHeader_name__PAxYW'
        ).forEach(link => {
            const username = link.textContent.trim();

            if (!TAGGED_USERS.includes(username)) return;

            if (
                link.nextElementSibling?.classList.contains(
                    'cool-people-tag'
                )
            ) return;

            const tag = document.createElement('span');

            tag.className = 'cool-people-tag';
            tag.textContent = 'Cool People';

            Object.assign(tag.style, {
                display: 'inline-block',
                marginLeft: '6px',
                padding: '2px 7px',
                borderRadius: '5px',
                background: '#5865F2',
                color: '#ffffff',
                fontSize: '11px',
                fontWeight: 'bold',
                verticalAlign: 'middle'
            });

            link.insertAdjacentElement('afterend', tag);
        });
    }

    addCoolPeopleTags();

    new MutationObserver(addCoolPeopleTags).observe(
        document.body,
        {
            childList: true,
            subtree: true
        }
    );
})();