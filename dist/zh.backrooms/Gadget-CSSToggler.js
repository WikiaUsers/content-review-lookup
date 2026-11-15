mw.hook('wikipage.content').add(() => {
	if (!$('span.import-css').length || $('.css-toggler').length) return;
	$('.page-header__meta').append($('<a>', {
		class: 'css-toggler', text: '禁用所有CSS',
		click: function () { $(this).text($(this).text() === '禁用所有CSS' ? '启用所有CSS' : '禁用所有CSS'); }
	}));
});