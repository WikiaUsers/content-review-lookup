/* ここにあるすべてのJavaScriptは、すべてのページ読み込みですべての利用者に対して読み込まれます */
(function () {
  function showEditNotice() {
    try {
      if (sessionStorage.getItem('editNoticeShown')) return;
      sessionStorage.setItem('editNoticeShown', '1');
    } catch (e) {}

    importArticle({ type: 'script', article: 'u:dev:MediaWiki:Modal.js' });

    mw.hook('dev.modal').add(function (modal) {
      var m = new modal.Modal({
        id: 'EditNoticeModal',
        title: '編集前のご注意',
        size: 'medium',
        content: '<ul>' +
          '<li> 公式発表（放送内容・公式サイト・公式SNS・CM・選手やその関係者によって解禁された情報）で確認できなく、決定的な根拠のない未確定情報は記載しないでください。全カットされた選手の情報や放送で確認不可能だった選手のゼッケンについては出典元を明記してください。 </li>' +
        '<li> 出典のない記述は、確認のため要出典のテンプレートの貼り付けや差し戻しを行う場合があります。 </li>' +
        '<li>また、公式発表・番組放送前に解禁されていない情報をリークするのは禁止しています。</li>' +
        '</ul>',
        buttons: [{ text: '了解', primary: true, event: 'close' }]
      });
      m.create();
      m.show();
    });
  }

  var action = mw.config.get('wgAction');
  if (action === 'edit' || action === 'submit') {
    showEditNotice();
  }
  mw.hook('ve.activationComplete').add(showEditNotice);
})();