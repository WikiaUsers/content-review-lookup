/*We will regulate the CSS use. Any harmful CSS injected into a page will be quickly reverted and the doer punished.*/
mw.hook("wikipage.content").add(function () {
	$("span.import-css").each(function () {
		mw.util.addCSS($(this).attr("data-css"));
	});
});