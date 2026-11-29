/* Any JavaScript here will be loaded for all users on every page load. */

/*** Twistvivor Vote Hover Highlighting ***/

$(function () {

    function getVoteName(cell) {
        var copy = $(cell).clone();

        // Remove footnotes
        copy.find('sup').remove();

        return copy.text()
            .replace(/\s+/g, ' ')
            .trim();
    }

    // Detect when a vote cell is hovered
    $(document).on('mouseenter', '.vote-hover td.efn-inherit', function () {

        var cell = $(this);
        var table = cell.closest('table.vote-hover');
        var selectedVote = getVoteName(this);

        // Ignore empty and non-vote cells
        if (!selectedVote || selectedVote === 'None' ||
            selectedVote === 'Justin' || selectedVote === '—') {
            return;
        }

        // Activate hover effect
        table.addClass('vote-hovering');

        // Clear previous highlights
        table.find('td').removeClass('vote-hl');

        // Find and highlight matching votes
        table.find('td.efn-inherit').each(function () {

            var currentVote = getVoteName(this);

            if (currentVote === selectedVote) {
                $(this).addClass('vote-hl');
            }

        });

    });

    // Reset when leaving the voting table
    $(document).on('mouseleave', 'table.vote-hover', function () {

        $(this).removeClass('vote-hovering');
        $(this).find('td').removeClass('vote-hl');

    });

});