/*
 * RelationshipMap / storage.js
 * Everything that talks to the wiki API: load, save, upload, parse.
 * Usage: var store = RelMap.storage(api, userName, config);
 */
(function () {
  var RM = window.RelMap = window.RelMap || {};

  RM.storage = function (api, userName, config) {

    function request(promise, phase) {
      return new Promise(function (resolve, reject) {
        promise.then(resolve, function (code, result) { reject({ phase: phase, code: code, result: result }); });
      });
    }

    function fetchPage(title) {
      return request(api.get({
        action: 'query', prop: 'revisions', titles: title, rvprop: 'content|timestamp',
        rvslots: 'main', curtimestamp: true, formatversion: 2
      }), 'load').then(function (res) {
        var page = (res.query.pages || [])[0] || {};
        var rev = page.revisions && page.revisions[0];
        if (page.missing) return { text: '', base: null, start: res.curtimestamp };
        if (!rev || typeof rev.slots.main.content !== 'string') return Promise.reject({ phase: 'load', code: 'invalid-response' });
        return { text: rev.slots.main.content, base: rev.timestamp, start: res.curtimestamp };
      });
    }

    function savePage(title, fetched, text, mapName) {
      var params = {
        action: 'edit', title: title, text: text, minor: true, watchlist: 'nochange',
        summary: 'Update relationship map: ' + mapName.replace(/_/g, ' '),
        assert: 'user', assertuser: userName, starttimestamp: fetched.start
      };
      if (config.markAsBot) params.bot = true;
      if (fetched.base) params.basetimestamp = fetched.base; else params.createonly = true;
      return request(api.postWithToken('csrf', params), 'save');
    }

    function parseOwnerFile(text) {
      if (!text || !text.trim()) return { root: { maps: {} }, maps: {} };
      var root = JSON.parse(text);
      if (!root || typeof root !== 'object' || Array.isArray(root)) throw new Error('not an object');
      if (!root.maps || typeof root.maps !== 'object') root.maps = {};
      return { root: root, maps: root.maps };
    }

    function uploadImage(file) {
      if (!/^image\//.test(file.type)) return Promise.reject('not an image');
      if (file.size > 10 * 1024 * 1024) return Promise.reject('larger than 10 MB');
      var ext = (/\.([a-z0-9]+)$/i.exec(file.name) || [0, 'png'])[1].toLowerCase();
      var base = file.name.replace(/\.[^.]*$/, '').replace(/[^\w ]+/g, '').trim().replace(/ +/g, '_').slice(0, 40) || 'Image';
      var name = base + '_' + Math.random().toString(36).slice(2, 6) + '.' + ext;
      return Promise.resolve(api.getToken('csrf')).then(function (token) {
        var form = new FormData();
        form.append('action', 'upload');
        form.append('format', 'json');
        form.append('assert', 'user');
        form.append('filename', name);
        form.append('comment', 'Image for a relationship map');
        form.append('ignorewarnings', '1');
        form.append('token', token);
        form.append('file', file);
        return Promise.resolve($.ajax({ url: mw.util.wikiScript('api'), type: 'POST', data: form, processData: false, contentType: false, dataType: 'json' }));
      }).then(function (res) {
        if (res.upload && res.upload.result === 'Success') return res.upload.filename;
        return Promise.reject((res.error && res.error.info) || 'wiki refused the file');
      }, function () { return Promise.reject('network error'); });
    }

    return {
      request: request,
      fetchPage: fetchPage,
      savePage: savePage,
      parseOwnerFile: parseOwnerFile,
      uploadImage: uploadImage
    };
  };
})();