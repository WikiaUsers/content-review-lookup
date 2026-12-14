mw.loader.using(['mediawiki.util', 'mediawiki.api']).then(function () {
  'use strict';

  var MOVESET_PAGE = 'Unarchived';

  var panel = document.createElement('div');
  panel.className = 'pk-ms-panel';
  panel.setAttribute('aria-hidden', 'true');
  document.body.appendChild(panel);

  var cache = {};

  function skillsFromTable(table) {
    var skills = [];
    table.querySelectorAll('th, td').forEach(function (cell) {
      var img = cell.querySelector('img');
      if (!img) return;

      var src =
        img.getAttribute('data-src') ||
        img.getAttribute('data-lazy-src') ||
        (img.dataset && (img.dataset.src || img.dataset.lazySrc)) ||
        img.getAttribute('src') ||
        img.src ||
        '';

      if (src.indexOf('data:') === 0) {
        src = img.getAttribute('data-src') || img.getAttribute('data-lazy-src') || '';
      }

      var nameEl = cell.querySelector('.pk-ms-name');
      var name = nameEl
        ? nameEl.textContent.trim()
        : (cell.textContent || '').replace(/\s+/g, ' ').trim();

      skills.push({ src: src, name: name });
    });
    return skills;
  }

  function indexRoot(root) {
    if (!root || !root.querySelectorAll) return;
    root.querySelectorAll('.pk-ms-source[data-ms-id]').forEach(function (table) {
      var id = table.getAttribute('data-ms-id');
      if (!id) return;
      cache[id] = skillsFromTable(table);
    });
  }

  // Same-page sources (if any)
  indexRoot(document);

  // Remote data page
  new mw.Api().get({
    action: 'parse',
    page: MOVESET_PAGE,
    prop: 'text',
    disablelimitreport: true
  }).done(function (data) {
    var html = data && data.parse && data.parse.text && data.parse.text['*'];
    if (!html) {
      console.warn('[pk-ms] empty parse for', MOVESET_PAGE);
      return;
    }
    var wrap = document.createElement('div');
    wrap.innerHTML = html;
    indexRoot(wrap);
    console.log('[pk-ms] loaded from', MOVESET_PAGE, 'ids:', Object.keys(cache));
  }).fail(function (err) {
    console.warn('[pk-ms] failed to load', MOVESET_PAGE, err);
  });

  function fillPanel(skills) {
    panel.innerHTML = '';
    skills.forEach(function (s) {
      var slot = document.createElement('div');
      slot.className = 'pk-ms-skill';

      if (s.src) {
        var img = document.createElement('img');
        img.src = s.src;
        img.alt = s.name || '';
        slot.appendChild(img);
      }

      var label = document.createElement('span');
      label.className = 'pk-ms-skill-name';
      label.textContent = s.name || '';
      slot.appendChild(label);

      panel.appendChild(slot);
    });
  }

  function placePanel(tip) {
    var r = tip.getBoundingClientRect();
    panel.style.top = (window.scrollY + r.bottom + 8) + 'px';
    panel.style.left = (window.scrollX + r.left) + 'px';

    requestAnimationFrame(function () {
      var pr = panel.getBoundingClientRect();
      if (pr.right > window.innerWidth - 8) {
        panel.style.left = Math.max(8, window.scrollX + window.innerWidth - pr.width - 8) + 'px';
      }
    });
  }

  function show(tip) {
    var id = tip.getAttribute('data-ms-id');
    if (!id) return;

    var skills = cache[id];
    if (!skills || !skills.length) {
      console.warn('[pk-ms] no skills for', id, 'cache keys:', Object.keys(cache));
      return;
    }

    fillPanel(skills);
    placePanel(tip);
    panel.classList.add('is-open');
    panel.setAttribute('aria-hidden', 'false');
  }

  function hide() {
    panel.classList.remove('is-open');
    panel.setAttribute('aria-hidden', 'true');
  }

  document.addEventListener('mouseover', function (e) {
    var tip = e.target.closest && e.target.closest('.pk-ms-tip');
    if (tip) show(tip);
  });

  document.addEventListener('mouseout', function (e) {
    var tip = e.target.closest && e.target.closest('.pk-ms-tip');
    if (!tip) return;
    var to = e.relatedTarget;
    if (to && tip.contains(to)) return;
    hide();
  });

  console.log('[pk-ms] ready');
});

// --------------------------------------------------------------------------------------------
// Make Archives display tooltip

mw.loader.using(['mediawiki.api', 'mediawiki.util']).then(function () {
    $(function () {
        var $links = $('.ws-achv-tabs .fandom-table a:not(.new)');
        if (!$links.length) return;

        var cache = {};
        var titles = [];
        $links.each(function () {
            var t = $(this).attr('title');
            if (!t) return;
            $(this).data('archTitle', t).removeAttr('title');
            if (titles.indexOf(t) === -1) titles.push(t);
        });

        function esc(s) {
            return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
        }

        function inline(t) {
            return esc(t)
                .replace(/\[\[(?:[^|\]]*\|)?([^\]]*)\]\]/g, '<span class="arch-tip-link">$1</span>')
                .replace(/'''(.*?)'''/g, '<b>$1</b>')
                .replace(/''(.*?)''/g, '<i>$1</i>')
                .replace(/&lt;(\/?)(u|b|i|s|em|strong|sup|sub)&gt;/gi, '<$1$2>')
                .replace(/&lt;br\s*\/?&gt;/gi, '<br>')
                .replace(/'{2,}/g, '');
        }

        function clean(wt) {
            var s = wt
                .replace(/\[\[File:[^\]]*\]\]/gi, '')
                .replace(/\[\[Category:[^\]]*\]\]/gi, '')
                .replace(/\{\{[^}]*\}\}/g, '')
                .trim()
                .slice(0, 2000)
                .replace(/\[\[[^\]]*$/, '')
                .replace(/<[^>]*$/, '');
            var out = [], list = null;
            function close() {
                if (list) { out.push('</' + list + '>'); list = null; }
            }
            s.split(/\r?\n/).forEach(function (line) {
                var m;
                if ((m = line.match(/^\*+\s*(.*)$/))) {
                    if (list !== 'ul') { close(); out.push('<ul>'); list = 'ul'; }
                    out.push('<li>' + inline(m[1]) + '</li>');
                } else if ((m = line.match(/^#+\s*(.*)$/))) {
                    if (list !== 'ol') { close(); out.push('<ol>'); list = 'ol'; }
                    out.push('<li>' + inline(m[1]) + '</li>');
                } else if (!line.trim()) {
                    close();
                } else if ((m = line.match(/^=+\s*(.*?)\s*=+$/))) {
                    close();
                    out.push('<p><b>' + inline(m[1]) + '</b></p>');
                } else {
                    close();
                    out.push('<p>' + inline(line.trim()) + '</p>');
                }
            });
            close();
            return out.join('');
        }

        var api = new mw.Api();
        for (var i = 0; i < titles.length; i += 50) {
            api.get({
                action: 'query',
                prop: 'revisions',
                rvprop: 'content',
                rvslots: 'main',
                titles: titles.slice(i, i + 50).join('|'),
                formatversion: 2
            }).then(function (res) {
                (res.query.pages || []).forEach(function (p) {
                    if (!p.revisions) return;
                    var wt = p.revisions[0].slots.main.content;
                    var img = wt.match(/\[\[File:([^|\]]+)/i);
                    cache[p.title] = {
                        text: clean(wt),
                        img: img ? img[1].trim() : null
                    };
                    if (img) {
                        new Image().src = mw.util.getUrl('Special:FilePath/' + img[1].trim());
                    }
                });
            });
        }

        var $tip = $('<div id="arch-tooltip">').appendTo('body').hide();

        $links.on('mouseenter', function () {
            var $a = $(this);
            var d = cache[$a.data('archTitle')];
            if (!d) return;
            $tip.empty();
            $('<div class="arch-tip-title">').text($a.text().trim()).appendTo($tip);
            if (d.img) {
                $('<div class="arch-tip-img">').append(
                    $('<img>').attr('src', mw.util.getUrl('Special:FilePath/' + d.img))
                ).appendTo($tip);
            }
            $('<div class="arch-tip-text">').html(d.text).appendTo($tip);
            $tip.show();
        }).on('mousemove', function (e) {
            var x = e.clientX + 15, y = e.clientY + 15;
            if (x + 595 > window.innerWidth) x = e.clientX - 595;
            if (y + $tip.outerHeight() > window.innerHeight) y = window.innerHeight - $tip.outerHeight() - 10;
            $tip.css({ left: x, top: y });
        }).on('mouseleave', function () {
            $tip.hide();
        });
    });
});

// --------------------------------------------------------------------------------------------
// Make NPC display tooltip

mw.loader.using(['mediawiki.api', 'mediawiki.util']).then(function () {
    $(function () {
        var $links = $('.pk-ow-list li a:not(.new):not(.external)');
        if (!$links.length) return;
        // No hover on touch screens
        if (window.matchMedia && window.matchMedia('(hover: none)').matches) return;

        var api = new mw.Api();
        var cache = {};      // title -> jQuery node (or null if the page has no NPC card)
        var pending = {};    // title -> promise
        var token = 0;       // identifies the link currently hovered
        var mx = 0, my = 0;
        var timer = null;

        // Remove native title tooltips (keep the title for the API lookup)
        $links.each(function () {
            var t = $(this).attr('title');
            if (!t) return;
            $(this).data('npcTitle', t).removeAttr('title');
        });

        var $tip = $('<div id="npc-tooltip" class="pk-npc-page">').appendTo('body').hide();

        // Turn the rendered NPC page into a small preview node
        function build(html) {
            // DOMParser = inert document, so nothing is downloaded until we use it
            var doc = new DOMParser().parseFromString(html, 'text/html');
            var $doc = $(doc);
            if (!$doc.find('.pk-npc-page').length) return null;

            function grab(img) {
                var src = img.getAttribute('data-src') || img.getAttribute('src') || '';
                return src.indexOf('data:') === 0 ? '' : src;
            }

            var $out = $('<div class="pk-tip-body">');
            var $main = $('<div class="pk-tip-main">').appendTo($out);

            // 1. Portrait (first image only, so slideshow pages work too)
            var $pImg = $doc.find('.pk-npc-portrait img').first();
            var pSrc = $pImg.length ? grab($pImg[0]) : '';
            if (pSrc) {
                $('<div class="pk-tip-portrait">')
                    .append($('<img>').attr('src', pSrc))
                    .appendTo($main);
            }

            // 2. Bag & 3. Consult (next to the portrait)
            ['.pk-npc-bag', '.pk-npc-consult'].forEach(function (sel) {
                var $sec = $doc.find(sel).first().closest('.pk-npc-sec');
                if ($sec.length) $main.append(document.importNode($sec[0], true));
            });

            // 4. Life Skill Mastery (full-width strip underneath)
            var $skills = $doc.find('.pk-npc-skills').first();
            if ($skills.length) {
                $out.append(document.importNode($skills[0], true));
            }

            if (!$main.children().length) $main.remove();
            if (!$out.children().length) return null;
            // Portrait-only pages (compact NPCs) get a compact tooltip
            if ($out.children().length === 1 && $main.children().length === 1) $out.addClass('pk-solo');

            // Fit each icon grid to its content: balanced rows, max 5 columns
            $out.find('.pk-npc-bag, .pk-npc-consult').each(function () {
                var n = $(this).children('.pk-npc-cell').length;
                if (!n) return;
                var rows = Math.ceil(n / 5);
                this.style.setProperty('--cols', Math.ceil(n / rows));
            });

            // Clean up the copied markup
            $out.find('[id]').removeAttr('id');
            $out.find('.mw-editsection').remove();
            $out.find('a').removeAttr('title').removeAttr('href');
            $out.find('img').each(function () {
                var s = grab(this);
                if (s) this.setAttribute('src', s);
                this.removeAttribute('data-src');
                this.removeAttribute('srcset');
                this.removeAttribute('loading');
                this.removeAttribute('class');
            });
            // Bag items with a swap image: show only the first one
            $out.find('.pk-swap-b').remove();
            return $out;
        }

        function load(title) {
            if (title in cache) return $.Deferred().resolve(cache[title]).promise();
            if (pending[title]) return pending[title];
            pending[title] = api.get({
                action: 'parse',
                page: title,
                prop: 'text',
                redirects: 1,
                disableeditsection: 1,
                disablelimitreport: 1,
                formatversion: 2
            }).then(function (res) {
                var node = res && res.parse ? build(res.parse.text) : null;
                cache[title] = node;
                return node;
            }, function () {
                cache[title] = null;
                return null;
            });
            return pending[title];
        }

        function place() {
            var w = $tip.outerWidth(), h = $tip.outerHeight();
            var x = mx + 18, y = my + 18;
            if (x + w > window.innerWidth - 8) x = mx - w - 18;
            if (x < 8) x = 8;
            if (y + h > window.innerHeight - 8) y = window.innerHeight - h - 8;
            if (y < 8) y = 8;
            $tip.css({ left: x, top: y });
        }

        $links.on('mouseenter', function (e) {
            var $a = $(this);
            var title = $a.data('npcTitle');
            if (!title) return;
            mx = e.clientX; my = e.clientY;
            var my_token = ++token;
            clearTimeout(timer);
            // Small delay so quickly sweeping the mouse doesn't fire requests
            timer = setTimeout(function () {
                load(title).then(function (node) {
                    if (my_token !== token || !node) return;
                    $tip.empty().append(node.clone()).show();
                    place();
                });
            }, 120);
        }).on('mousemove', function (e) {
            mx = e.clientX; my = e.clientY;
            if ($tip.is(':visible')) place();
        }).on('mouseleave', function () {
            token++;
            clearTimeout(timer);
            $tip.hide();
        });
    });
});