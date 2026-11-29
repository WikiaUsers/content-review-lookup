(function (window, $, mw) {
    'use strict';

    function showSuccess($iconElement, originalText) {
        $iconElement.text('✅');
        $iconElement.css('color', '#00ff44'); // Added green checkmark effect
        setTimeout(function () {
            $iconElement.text(originalText);
            $iconElement.css('color', '');
        }, 1500);
    }

    function initCodes($scope) {
        var $ctx = ($scope && $scope.length) ? $scope : $(document);
        $ctx.find('.pb-copy-pill').addBack('.pb-copy-pill').each(function () {
            if ($(this).data('copy-bound')) return;
            $(this).data('copy-bound', true);

            $(this).on('click', function () {
                var codeToCopy = $(this).attr('data-code');
                var $icon = $(this).find('.pb-copy-icon');
                var originalIcon = $icon.text();

                if (navigator.clipboard && window.isSecureContext) {
                    navigator.clipboard.writeText(codeToCopy).then(function () {
                        showSuccess($icon, originalIcon);
                    }).catch(function () {
                        var $temp = $('<textarea>');
                        $('body').append($temp);
                        $temp.val(codeToCopy).select();
                        try {
                            if (document.execCommand('copy')) {
                                showSuccess($icon, originalIcon);
                            }
                        } finally {
                            $temp.remove();
                        }
                    });
                } else {
                    var textArea = document.createElement("textarea");
                    textArea.value = codeToCopy;
                    textArea.style.position = "fixed";
                    textArea.style.left = "-999999px";
                    document.body.appendChild(textArea);
                    textArea.focus();
                    textArea.select();
                    try {
                        document.execCommand('copy');
                        showSuccess($icon, originalIcon);
                    } catch (err) {
                        console.error('Copy failed', err);
                    }
                    document.body.removeChild(textArea);
                }
            });
        });
    }

    if (mw && mw.hook) {
        mw.hook('wikipage.content').add(initCodes);
    }
    $(function () {
        var $mwContent = $('#mw-content-text');
        initCodes($mwContent.length ? $mwContent : $(document));
    });
}(window, jQuery, window.mediaWiki));