(function ($) {
    'use strict';

    $(document)
        .off('click.mainpageArt', '.mainpage-art-next')
        .on('click.mainpageArt', '.mainpage-art-next', function () {
            $(this)
                .closest('.mainpage-art-wrapper')
                .find('.mainpage-art-timed')
                .trigger('tsanimate');
        });

    $(document)
        .off('click.mainpageArt', '.mainpage-art-prev')
        .on('click.mainpageArt', '.mainpage-art-prev', function () {
            var $slides = $(this)
                .closest('.mainpage-art-wrapper')
                .find('.mainpage-art-timed')
                .children('.ts-slide');

            var $current = $slides.filter('.ts-active');
            var $previous = $current.prev('.ts-slide');

            if (!$previous.length) {
                $previous = $slides.last();
            }

            $current.removeClass('ts-active');
            $previous.addClass('ts-active');
        });

})(jQuery);