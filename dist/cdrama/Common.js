// Ensure UserTags configuration object exists
window.UserTagsJS = {
    modules: {},
    tags: {
        // Define your custom tag keys and display text
        // Syntax: tag_key: { u: 'Displayed Text', order: priority_number }
        vip: { u: 'VIP Member', order: 100 },
        editor_of_month: { u: 'Editor of the Month', order: 101 },
        wiki_artist: { u: 'Wiki Artist', order: 102 }
    }
};

// Assign custom tags to specific users
UserTagsJS.modules.custom = {
    'Ms. Chaosing': ['vip', 'wiki_artist'], // User gets two tags
};

$(function () {
    // Use event delegation so it works even on dynamically loaded content
    $(document).on('mousemove', '.glass-spotlight-btn', function (e) {
        const rect = this.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        this.style.setProperty('--mouse-x', x + 'px');
        this.style.setProperty('--mouse-y', y + 'px');
    });
});