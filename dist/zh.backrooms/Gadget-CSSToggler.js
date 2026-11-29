mw.hook('wikipage.content').add(() => {
    if (!$('span.import-css').length || $('.css-toggler').length) return;

    const tCSS = window.tCSS,
        masterEnabled = Object.getOwnPropertyDescriptor(tCSS, 'masterEnabled');

    Object.defineProperty(tCSS, 'masterEnabled', {
        configurable: masterEnabled.configurable,
        enumerable: masterEnabled.enumerable,
        get: masterEnabled.get,
        set: value => {
            masterEnabled.set(value);
            $('.page-header__meta>.css-toggler').text(
                tCSS.masterEnabled ? '禁用所有CSS' : '启用所有CSS'
            );
        }
    });

    $('.page-header__meta').append($('<a>', {
        class: 'css-toggler',
        text: tCSS.masterEnabled ? '禁用所有CSS' : '启用所有CSS'
    }));
});