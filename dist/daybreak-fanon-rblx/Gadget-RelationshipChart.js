// I used ai, i'm so fucking sorry. Basically it's a relationship chart / family tree.
mw.hook('wikipage.content').add(function ($content) {
  $content.find('.rel-chart').each(function () {
    var chart = this;
    var NS = 'http://www.w3.org/2000/svg';

    // sizes (px), change these to adjust the spacing
    var PW = 130;    // width of one person
    var BOX = 76;    // circle size
    var PH = 125;    // height of circle + name + years
    var PAIR = 50;   // space between partners
    var SIB = 36;    // space between siblings
    var ROW = 270;   // distance between generations
    var BUS = 55;    // height of the bar above the children
    var PAD = 30;
    var R = 16;      // how round the corners are

    // how many people the chart needs before each button shows up
    // (below that only Lock and Fit are shown; the rest is behind the "more" menu)
    var SHOW_AT = { describe: 8, zoom: 8, legend: 8, collapse: 8, search: 16, relate: 30, map: 30 };
    // what is on when the page loads
    var START_OPEN = { legend: false, map: false, describe: true };

    // how different two surname colors must be (bigger = more different)
    var MIN_DIST = 100;

    // colors given to surnames that have no color= (they are checked so no two look alike)
    var PALETTE = ['#2d6fd4', '#f0ab26', '#d9362b', '#4cb86b', '#7d54b3', '#ff6bd6', '#26c6c6', '#8d6e63', '#b5d334', '#e8744f', '#5b6ee1', '#009688'];

    var people = Array.prototype.slice.call(chart.querySelectorAll('.rel-person'));
    var byId = {};
    people.forEach(function (p) { byId[p.id.slice(4)] = p; });
    var N = people.length;
    function has(key) { return N >= SHOW_AT[key]; }

    function idOf(p) { return p.id.slice(4); }
    function attr(p, n) { return (p.getAttribute(n) || '').trim(); }
    function parentsOf(p) {
      var l = attr(p, 'data-parents');
      if (!l) return [];
      return l.split(',').map(function (x) { return x.trim(); })
        .filter(function (i) { return byId[i]; });
    }
    function withOf(p) { var w = attr(p, 'data-with'); return byId[w] && w !== idOf(p) ? w : ''; }
    function primaryOf(p) { var n = 0; while (withOf(p) && n++ < 10) p = byId[withOf(p)]; return p; }

    // line meaning: bond between partners and type of child
    function bondOf(p) {
      var b = attr(p, 'data-bond').toLowerCase();
      if (!b && attr(p, 'data-divorced')) b = 'ex';
      return b;
    }
    function typeOf(p) { return attr(p, 'data-type').toLowerCase(); }

    // ---------- icons ----------
    var ICON = {
      lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
      unlock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 7.6-1.7"/>',
      fit: '<circle cx="12" cy="12" r="3"/><path d="M12 3v4M12 17v4M3 12h4M17 12h4"/>',
      info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.6h.01"/>',
      infoOff: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.6h.01"/><path d="M4.5 4.5l15 15"/>',
      more: '<path style="stroke-width:3.6" d="M5 12h.01M12 12h.01M19 12h.01"/>',
      search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
      relate: '<circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.5 6H14a3 3 0 0 1 0 6h-4a3 3 0 0 0 0 6h5.5"/>',
      legend: '<path d="M4 6h16"/><path d="M4 12h3.5M10.2 12h3.6M16.5 12h3.5"/><path d="M4 18h.01M8 18h.01M12 18h.01M16 18h.01M20 18h.01"/>',
      map: '<path d="M9 4L3.5 6.5v13L9 17l6 3 5.5-2.5v-13L15 7 9 4z"/><path d="M9 4v13M15 7v13"/>',
      collapse: '<path d="M7 4l5 5 5-5"/><path d="M7 20l5-5 5 5"/>',
      expand: '<path d="M7 9l5-5 5 5"/><path d="M7 15l5 5 5-5"/>',
      plus: '<path d="M12 5v14M5 12h14"/>',
      minus: '<path d="M5 12h14"/>',
      full: '<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>',
      fullExit: '<path d="M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5"/>',
      close: '<path d="M6 6l12 12M18 6L6 18"/>'
    };
    function icon(name) {
      return '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + ICON[name] + '</svg>';
    }

    // ---------- colors by surname ----------
    var colorOf = {};
    function surnameOf(p) {
      var s = attr(p, 'data-surname');
      if (!s) {
        var nameEl = p.querySelector('.rel-name');
        var words = (nameEl ? nameEl.textContent : '').trim().split(/\s+/);
        s = words[words.length - 1] || '';
      }
      return s.toLowerCase();
    }

    // read any CSS color (#hex, name, hsl) as [r, g, b]
    var probe = document.createElement('span');
    probe.style.display = 'none';
    chart.appendChild(probe);
    function rgbOf(c) {
      probe.style.color = '';
      probe.style.color = c;
      if (!probe.style.color) return null;
      var m = window.getComputedStyle(probe).color.match(/[\d.]+/g);
      return m && m.length >= 3 ? [+m[0], +m[1], +m[2]] : null;
    }
    // how different two colors look (bigger = more different)
    function dist(a, b) {
      var r = (a[0] + b[0]) / 2, dr = a[0] - b[0], dg = a[1] - b[1], db = a[2] - b[2];
      return Math.sqrt((2 + r / 256) * dr * dr + 4 * dg * dg + (2 + (255 - r) / 256) * db * db);
    }
    function hslHex(h, s, l) {
      s /= 100; l /= 100;
      var a = s * Math.min(l, 1 - l);
      function f(n) {
        var k = (n + h / 30) % 12;
        var v = l - a * Math.max(-1, Math.min(k - 3, Math.min(9 - k, 1)));
        return ('0' + Math.round(255 * v).toString(16)).slice(-2);
      }
      return '#' + f(0) + f(8) + f(4);
    }

    var bySurname = {};   // surname -> color
    var taken = [];       // colors already given to a surname
    function tooClose(rgb) {
      return taken.some(function (t) { return dist(t, rgb) < MIN_DIST; });
    }
    function give(k, c) {
      bySurname[k] = c;
      var rgb = rgbOf(c);
      if (rgb) taken.push(rgb);
    }
    function freeColor() {
      var i, c, rgb;
      for (i = 0; i < PALETTE.length; i++) {
        rgb = rgbOf(PALETTE[i]);
        if (rgb && !tooClose(rgb)) return PALETTE[i];
      }
      for (i = 0; i < 300; i++) {   // palette used up: make new colors
        c = hslHex((i * 137.5) % 360, 60 + (i % 3) * 8, 44 + (i % 2) * 10);
        rgb = rgbOf(c);
        if (rgb && !tooClose(rgb)) return c;
      }
      return PALETTE[taken.length % PALETTE.length];
    }
    function surnameColor(p) {
      var k = surnameOf(p);
      if (!k) return PALETTE[0];
      if (!bySurname[k]) give(k, freeColor());
      return bySurname[k];
    }

    (function () {
      var count = {}, order = [], wanted = {}, roots = {};
      people.forEach(function (p) {
        var k = surnameOf(p);
        if (!k) return;
        if (!(k in count)) { count[k] = 0; order.push(k); }
        count[k]++;
        if (!parentsOf(p).length) {
          roots[k] = true;
          var c = attr(p, 'data-color');
          if (c && !wanted[k]) wanted[k] = c;   // first color= on a person without parents
        }
      });
      var bySize = order.slice().sort(function (a, b) {
        return count[b] - count[a] || order.indexOf(a) - order.indexOf(b);
      });
      // 1. wanted colors, biggest families first (skipped if too close to one already given)
      bySize.forEach(function (k) {
        if (!wanted[k]) return;
        var rgb = rgbOf(wanted[k]);
        if (rgb && !tooClose(rgb)) give(k, wanted[k]);
      });
      // 2. every other surname gets a free color
      bySize.forEach(function (k) {
        if (roots[k] && !bySurname[k]) give(k, freeColor());
      });
    })();

    // children take the color of the parent with their surname (or the first parent)
    function colorFor(p) {
      var id = idOf(p);
      if (id in colorOf) return colorOf[id];
      colorOf[id] = '';   // stops endless loops if two people list each other as parents
      var c = attr(p, 'data-own');
      if (!c) {
        var ps = parentsOf(p);
        if (ps.length) {
          var k = surnameOf(p);
          var pick = ps.filter(function (pid) { return surnameOf(byId[pid]) === k; })[0] || ps[0];
          c = colorFor(byId[pick]);
        }
      }
      c = c || surnameColor(p);
      colorOf[id] = c;
      return c;
    }
    people.forEach(function (p) {
      p.style.setProperty('--c', colorFor(p));
    });
    chart.removeChild(probe);

    var unitOf = {};        // person id -> id of the main person of their couple
    var members = {};       // main person id -> people in the couple, left to right
    var kids = {};          // parent id -> people listing them as a parent
    var followersOf = {};   // person id -> partners that point to them
    var childrenOf = {};    // couple id -> children placed below the couple
    var hangUnitOf = {};    // married-in person id -> couple shown above them
    var hangDeps = {};      // parent id -> married-in people they are the parent of
    var collapsed = {};
    var pos = {};
    var legend = null, tip = null, mini = null, miniGeo = null, miniDrag = false, miniDots = [];
    var pinned = null, lastFocus = '', focusSet = null, hoverId = null, goToken = 0;
    var descOn = START_OPEN.describe;
    var curPerson = people[0] || null;
    var lockBtn = null, descBtn = null, moreBtn = null, fsBtn = null;
    var s = 1, tx = 0, ty = 0;
    var coarse = !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
    var locked = coarse;
    var uid = 'rel' + Math.random().toString(36).slice(2, 7);

    people.forEach(function (p) {
      var id = idOf(p);
      var u = idOf(primaryOf(p));
      unitOf[id] = u;
      (members[u] = members[u] || []).push(p);
      parentsOf(p).forEach(function (pid) {
        (kids[pid] = kids[pid] || []).push(p);
        byId[pid].classList.add('rel-has-kids');
      });
      var w = withOf(p);
      if (w) (followersOf[w] = followersOf[w] || []).push(p);
    });

    people.forEach(function (p) {
      var id = idOf(p), ps = parentsOf(p);
      if (!ps.length) return;
      if (unitOf[id] !== id) {
        hangUnitOf[id] = unitOf[ps[0]];
        ps.forEach(function (pid) { (hangDeps[pid] = hangDeps[pid] || []).push(p); });
      } else {
        var u = unitOf[ps[0]];
        (childrenOf[u] = childrenOf[u] || []).push(p);
      }
    });

    Object.keys(members).forEach(function (u) {
      var primary = byId[u];
      var rest = members[u].filter(function (m) { return m !== primary; });
      var left = rest.filter(function (m) { return attr(m, 'data-side') === 'left'; }).reverse();
      var right = rest.filter(function (m) { return attr(m, 'data-side') !== 'left'; });
      members[u] = left.concat([primary], right);
    });

    // ---------- tree layout ----------
    function vis(p) { return p.style.display !== 'none'; }
    function visMembers(u) { return (members[u] || []).filter(vis); }
    function kidsOf(u) { return (childrenOf[u] || []).filter(vis); }

    // parents of a married-in person are drawn above them (unless they have other children to place)
    function hangFor(p) {
      var h = hangUnitOf[idOf(p)];
      if (!h || !visMembers(h).length || kidsOf(h).length) return '';
      return h;
    }
    function slotW(p, d) { var h = hangFor(p); return h ? unitW(h, d + 1) : PW; }
    function unitW(u, d) {
      if (d > 30) return PW;
      var w = 0;
      visMembers(u).forEach(function (m, i) { w += slotW(m, d) + (i ? PAIR : 0); });
      return w;
    }
    function subW(u, d) {
      if (d > 30) return PW;
      var cw = 0;
      kidsOf(u).forEach(function (k, i) { cw += subW(idOf(k), d + 1) + (i ? SIB : 0); });
      return Math.max(unitW(u, 0), cw);
    }

    function placeRow(u, cx, gen) {
      var x = cx - unitW(u, 0) / 2;
      visMembers(u).forEach(function (m) {
        var w = slotW(m, 0), mx = Math.round(x + w / 2);
        pos[idOf(m)] = { x: mx, g: gen };
        var h = hangFor(m);
        if (h) placeRow(h, mx, gen - 1);
        x += w + PAIR;
      });
    }

    function placeUnit(u, left, gen) {
      if (pos[u]) return;
      var sw = subW(u, 0);
      placeRow(u, left + sw / 2, gen);
      var ks = kidsOf(u), cw = 0;
      ks.forEach(function (k, i) { cw += subW(idOf(k), 0) + (i ? SIB : 0); });
      var x = left + (sw - cw) / 2;
      ks.forEach(function (k) {
        var kid = idOf(k);
        placeUnit(kid, x, gen + 1);
        x += subW(kid, 0) + SIB;
      });
    }

    function layout() {
      pos = {};
      var hung = {};
      people.forEach(function (p) {
        if (!vis(p)) return;
        var h = hangFor(p);
        if (h) hung[h] = true;
      });

      var x = PAD;
      people.forEach(function (p) {
        var id = idOf(p);
        if (!vis(p) || unitOf[id] !== id || parentsOf(p).length || hung[id]) return;
        var w = subW(id, 0);
        placeUnit(id, x, 0);
        x += w + 70;
      });
      // anything not placed yet (unusual links) goes at the end
      people.forEach(function (p) {
        var id = idOf(p);
        if (!vis(p) || pos[id] || unitOf[id] !== id) return;
        var w = subW(id, 0);
        placeUnit(id, x, 0);
        x += w + 70;
      });

      var ids = Object.keys(pos);
      if (!ids.length) { chart.style.width = '0px'; chart.style.height = '0px'; return; }
      var minX = Infinity, maxX = -Infinity, minG = Infinity, maxG = -Infinity;
      ids.forEach(function (id) {
        var q = pos[id];
        minX = Math.min(minX, q.x); maxX = Math.max(maxX, q.x);
        minG = Math.min(minG, q.g); maxG = Math.max(maxG, q.g);
      });
      var shiftX = PAD - (minX - PW / 2);
      people.forEach(function (p) {
        var q = pos[idOf(p)];
        if (!q) return;
        q.x += shiftX;
        q.y = (q.g - minG) * ROW + PAD;
        p.style.left = (q.x - PW / 2) + 'px';
        p.style.top = q.y + 'px';
      });
      var W = Math.ceil(maxX - minX + PW + 2 * PAD);
      var H = Math.ceil((maxG - minG) * ROW + PH + 2 * PAD);
      chart.style.width = W + 'px';
      chart.style.height = H + 'px';
      draw(W, H);
      drawMini();
    }

    // ---------- lines and hearts ----------
    function draw(W, H) {
      var old = chart.querySelector('svg.rel-lines');
      if (old) old.parentNode.removeChild(old);
      var svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('class', 'rel-lines');
      svg.setAttribute('aria-hidden', 'true');
      svg.setAttribute('width', W);
      svg.setAttribute('height', H);

      // one path per line style
      var paths = { solid: '', dash: '', dot: '', half: '' };
      var used = { adopted: false, step: false, half: false, pairs: false, engaged: false, married: false, ex: false };

      // partners: a line with a heart in the middle (style = kind of bond)
      Object.keys(members).forEach(function (u) {
        var ms = visMembers(u).filter(function (m) { return pos[idOf(m)]; });
        for (var i = 0; i < ms.length - 1; i++) {
          var a = pos[idOf(ms[i])], b = pos[idOf(ms[i + 1])];
          var follower = ms[i] === byId[u] ? ms[i + 1] : ms[i];
          var bond = bondOf(follower);
          var cls = bond === 'engaged' ? 'dash' : bond === 'ex' ? 'dot' : 'solid';
          var ym = a.y + BOX / 2, mid = (a.x + b.x) / 2;
          var rows = bond === 'married' ? [ym - 3, ym + 3] : [ym];

          used.pairs = true;
          if (bond === 'engaged') used.engaged = true;
          if (bond === 'married') used.married = true;
          if (bond === 'ex') used.ex = true;

          rows.forEach(function (y) {
            paths[cls] += 'M' + (a.x + BOX / 2 + 4) + ' ' + y + ' H' + (mid - 15) + ' ';
            paths[cls] += 'M' + (mid + 15) + ' ' + y + ' H' + (b.x - BOX / 2 - 4) + ' ';
          });

          var t = document.createElementNS(NS, 'text');
          t.setAttribute('class', 'rel-heart');
          t.setAttribute('x', mid);
          t.setAttribute('y', ym);
          t.setAttribute('fill', colorOf[u] || '#3a9bd5');
          t.textContent = bond === 'ex' ? '\uD83D\uDC94' : '\u2665';
          svg.appendChild(t);
        }
      });

      // children: a line from the parents down to a bar, then down to each child
      var groups = {}, gCount = {};
      people.forEach(function (c) {
        var cid = idOf(c);
        if (!vis(c) || !pos[cid]) return;
        var ps = parentsOf(c).filter(function (pid) { return pos[pid]; });
        if (!ps.length) return;
        var key = ps.slice().sort().join('|');
        (groups[key] = groups[key] || { ps: ps, kids: [] }).kids.push(c);
      });

      // which groups of children share a parent with another group (= half-siblings)
      var pk = {};
      Object.keys(groups).forEach(function (key) {
        groups[key].ps.forEach(function (pid) { (pk[pid] = pk[pid] || {})[key] = true; });
      });

      Object.keys(groups).forEach(function (key) {
        var g = groups[key];
        var xs = g.ps.map(function (pid) { return pos[pid].x; });
        var ys = g.ps.map(function (pid) { return pos[pid].y; });
        var sx = Math.round((Math.min.apply(null, xs) + Math.max.apply(null, xs)) / 2);
        var sameRow = Math.min.apply(null, ys) === Math.max.apply(null, ys);
        var sy = Math.max.apply(null, ys) + (g.ps.length > 1 && sameRow ? BOX / 2 + 16 : PH);
        var u = unitOf[g.ps[0]];
        var n = gCount[u] = (gCount[u] || 0) + 1;
        var top = Math.min.apply(null, g.kids.map(function (k) { return pos[idOf(k)].y; }));
        var busY = Math.round(top - BUS - (n - 1) * 14);

        var half = g.ps.some(function (pid) { return Object.keys(pk[pid]).length > 1; });
        var main = half ? 'half' : 'solid';
        if (half) used.half = true;

        // stem from the parents down to the bar
        paths[main] += 'M' + sx + ' ' + sy + ' V' + busY + ' ';

        // each child gets a rounded corner where the bar turns down to it
        var leftEnd = null, rightEnd = null;
        g.kids.forEach(function (k) {
          var q = pos[idOf(k)];
          var t = typeOf(k);
          var cls = t === 'adopted' ? 'dash' : (t === 'step' || t === 'foster') ? 'dot' : 'solid';
          if (cls === 'dash') used.adopted = true;
          if (cls === 'dot') used.step = true;

          var dx = q.x - sx;
          if (dx === 0) {
            paths[cls] += 'M' + q.x + ' ' + busY + ' V' + q.y + ' ';
            return;
          }
          var rr = Math.min(R, Math.abs(dx));
          var dir = dx > 0 ? 1 : -1;
          paths[cls] += 'M' + (q.x - dir * rr) + ' ' + busY + ' Q' + q.x + ' ' + busY + ' ' + q.x + ' ' + (busY + rr) + ' V' + q.y + ' ';
          var end = q.x - dir * rr;
          if (dir < 0) leftEnd = leftEnd === null ? end : Math.min(leftEnd, end);
          else rightEnd = rightEnd === null ? end : Math.max(rightEnd, end);
        });

        // the bar itself, from the stem to the last rounded corner on each side
        if (leftEnd !== null) paths[main] += 'M' + leftEnd + ' ' + busY + ' H' + sx + ' ';
        if (rightEnd !== null) paths[main] += 'M' + sx + ' ' + busY + ' H' + rightEnd + ' ';
      });

      var first = svg.firstChild;
      ['solid', 'dash', 'dot', 'half'].forEach(function (c) {
        if (!paths[c]) return;
        var path = document.createElementNS(NS, 'path');
        path.setAttribute('d', paths[c]);
        if (c !== 'solid') path.setAttribute('class', 'rel-' + c);
        svg.insertBefore(path, first);
      });
      chart.appendChild(svg);
      updateLegend(used);
    }

    // ---------- legend ----------
    function sample(kind) {
      var inner = {
        solid: '<line x1="0" y1="5" x2="44" y2="5"/>',
        dash: '<line class="rel-dash" x1="0" y1="5" x2="44" y2="5"/>',
        dot: '<line class="rel-dot" x1="0" y1="5" x2="44" y2="5"/>',
        half: '<line class="rel-half" x1="0" y1="5" x2="44" y2="5"/>',
        double: '<line x1="0" y1="2" x2="44" y2="2"/><line x1="0" y1="8" x2="44" y2="8"/>'
      }[kind];
      return '<svg width="44" height="10" viewBox="0 0 44 10" aria-hidden="true">' + inner + '</svg>';
    }

    function updateLegend(u) {
      if (!legend) return;
      var rows = [['h', 'Children'], ['solid', 'Biological child']];
      if (u.adopted) rows.push(['dash', 'Adopted child']);
      if (u.step) rows.push(['dot', 'Step / foster child']);
      if (u.half) rows.push(['half', 'Half-siblings (bar)']);
      if (u.pairs) {
        rows.push(['h', 'Partners'], ['solid', '\u2665 Together']);
        if (u.engaged) rows.push(['dash', '\u2665 Engaged']);
        if (u.married) rows.push(['double', '\u2665 Married']);
        if (u.ex) rows.push(['dot', '\uD83D\uDC94 Ex / divorced']);
      }
      legend.innerHTML = rows.map(function (r) {
        if (r[0] === 'h') return '<div class="rel-lg-h">' + r[1] + '</div>';
        return '<div class="rel-lg-row">' + sample(r[0]) + '<span>' + r[1] + '</span></div>';
      }).join('');
    }

    // ---------- relatives and descriptions ----------
    var NAME = {}, YEARS = {}, SUR = {}, nameCount = {};
    people.forEach(function (p) {
      var id = idOf(p);
      var nEl = p.querySelector('.rel-name'), yEl = p.querySelector('.rel-years');
      NAME[id] = (nEl ? nEl.textContent : id).trim();
      YEARS[id] = (yEl ? yEl.textContent : '').trim();
      var w = NAME[id].split(/\s+/);
      SUR[id] = attr(p, 'data-surname') || w[w.length - 1] || '';
      nameCount[NAME[id]] = (nameCount[NAME[id]] || 0) + 1;
    });

    function esc(str) {
      return String(str).replace(/[&<>"]/g, function (c) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
      });
    }
    function uniq(a) {
      var seen = {};
      return a.filter(function (x) { return seen[x] ? false : (seen[x] = true); });
    }
    function flat(levels) { return [].concat.apply([], levels); }

    // a name, with the birth year when two people have the same name
    function who(id) {
      var n = NAME[id];
      if (nameCount[n] > 1) {
        var born = (YEARS[id].match(/\d{3,4}/) || [''])[0];
        if (born) n += ' (b. ' + born + ')';
      }
      return n;
    }
    // "A, B and C" (long lists are cut: "A, B and 7 more")
    function names(ids, max) {
      max = max || 6;
      var l = ids.slice(0, max).map(who);
      var more = ids.length - l.length;
      if (more > 0) return l.join(', ') + ' and ' + more + ' more';
      if (l.length > 1) return l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1];
      return l.join('');
    }
    // a partner's name, with their family when it is another family
    function withFamily(id, fromId) {
      var n = who(id);
      if (SUR[id] && SUR[id].toLowerCase() !== SUR[fromId].toLowerCase()) n += ' (' + SUR[id] + ' family)';
      return n;
    }

    function parentIds(id) { return parentsOf(byId[id]); }
    function childIds(id) { return (kids[id] || []).map(idOf); }
    function levelsOf(id, next) {   // [ [], level 1, level 2, ... ] of parents or children
      var levels = [[]], cur = [id], seen = {};
      seen[id] = true;
      for (var d = 1; d <= 12; d++) {
        var nxt = [];
        cur.forEach(function (x) {
          next(x).forEach(function (y) { if (!seen[y]) { seen[y] = true; nxt.push(y); } });
        });
        if (!nxt.length) break;
        levels.push(nxt);
        cur = nxt;
      }
      return levels;
    }
    function siblingsOf(id) {   // everybody who shares at least one parent
      var out = [];
      parentIds(id).forEach(function (pid) {
        childIds(pid).forEach(function (c) { if (c !== id) out.push(c); });
      });
      return uniq(out);
    }
    function sameParents(a, b) {
      return parentIds(a).slice().sort().join('|') === parentIds(b).slice().sort().join('|');
    }

    function partnersOf(p) {
      var id = idOf(p), out = [];
      var w = withOf(p);
      if (w) out.push({ id: w, bond: bondOf(p) });   // the bond is written on the partner that has with=
      (followersOf[id] || []).forEach(function (f) { out.push({ id: idOf(f), bond: bondOf(f) }); });
      return out;
    }

    function partnerLine(p) {
      var id = idOf(p), ps = partnersOf(p);
      if (!ps.length) return '';
      var exes = ps.filter(function (x) { return x.bond === 'ex'; });
      var now = ps.filter(function (x) { return x.bond !== 'ex'; });

      var g = { married: [], engaged: [], together: [] };
      now.forEach(function (x) {
        var k = x.bond === 'married' ? 'married' : x.bond === 'engaged' ? 'engaged' : 'together';
        g[k].push(withFamily(x.id, id));
      });
      var parts = [];
      if (g.married.length) parts.push('married to ' + g.married.join(' and '));
      if (g.engaged.length) parts.push('engaged to ' + g.engaged.join(' and '));
      if (g.together.length) parts.push('together with ' + g.together.join(' and '));
      var nowText = parts.join(' and ');

      var exText = exes.length ? 'Divorced ' + exes.map(function (x) { return withFamily(x.id, id); }).join(' and ') : '';
      if (exText && nowText) return exText + ', then ' + nowText;
      if (exText) return exText;
      return nowText.charAt(0).toUpperCase() + nowText.slice(1);
    }

    function describe(p) {
      var id = idOf(p), mine = SUR[id].toLowerCase();
      var lines = [];

      // family
      var fam = SUR[id] ? SUR[id] + ' family' : '';
      var w = withOf(p);
      if (w && SUR[w].toLowerCase() !== mine) {
        var prim = idOf(primaryOf(p));
        var b = bondOf(p);
        var extra = b === 'married' ? 'Married into the ' + SUR[prim] + ' family'
          : b === 'ex' ? 'Was married into the ' + SUR[prim] + ' family'
          : 'From another family than ' + who(prim);
        fam += (fam ? ' \u00B7 ' : '') + extra;
      }
      if (fam) lines.push(fam);

      // partners
      var pl = partnerLine(p);
      if (pl) lines.push(pl);

      // parents, grandparents
      var par = parentIds(id), t = typeOf(p);
      var anc = levelsOf(id, parentIds);
      if (par.length) {
        var kind = t === 'adopted' ? 'Adopted child of ' : t === 'step' ? 'Stepchild of ' : t === 'foster' ? 'Foster child of ' : 'Child of ';
        lines.push(kind + names(par));
      }
      if (anc[2] && anc[2].length) lines.push('Grandchild of ' + names(anc[2]));
      if (anc[3] && anc[3].length) lines.push('Great-grandchild of ' + names(anc[3]));

      // siblings, aunts and uncles, cousins
      var sibs = siblingsOf(id);
      var full = sibs.filter(function (x) { return sameParents(id, x); });
      var half = sibs.filter(function (x) { return !sameParents(id, x); });
      if (full.length) lines.push('Sibling of ' + names(full));
      if (half.length) lines.push('Half-sibling of ' + names(half));

      var aunts = uniq([].concat.apply([], par.map(siblingsOf))).filter(function (x) { return par.indexOf(x) === -1; });
      if (aunts.length) lines.push('Niece or nephew of ' + names(aunts));
      var nieces = uniq([].concat.apply([], sibs.map(childIds))).filter(function (x) { return x !== id && sibs.indexOf(x) === -1; });
      if (nieces.length) lines.push('Aunt or uncle of ' + names(nieces));
      var cousins = uniq([].concat.apply([], aunts.map(childIds))).filter(function (x) { return x !== id && sibs.indexOf(x) === -1; });
      if (cousins.length) lines.push('Cousin of ' + names(cousins));

      // children (grouped by the other parent), grandchildren
      var ch = childIds(id);
      if (ch.length) {
        var groups = {}, order = [];
        ch.forEach(function (c) {
          var others = parentIds(c).filter(function (x) { return x !== id; });
          var key = others.join('|');
          if (!groups[key]) { groups[key] = { others: others, kids: [] }; order.push(key); }
          groups[key].kids.push(c);
        });
        lines.push('Parent of ' + order.map(function (k) {
          var g = groups[k];
          return names(g.kids) + (g.others.length ? ' (with ' + names(g.others) + ')' : '');
        }).join('; '));
      }
      var desc = levelsOf(id, childIds);
      if (desc[2] && desc[2].length) lines.push('Grandparent of ' + names(desc[2]));
      if (desc[3] && desc[3].length) lines.push('Great-grandparent of ' + names(desc[3]));

      // other blood relatives (share an ancestor, but none of the above)
      var known = {};
      known[id] = true;
      [].concat(flat(anc), flat(desc), sibs, aunts, nieces, cousins).forEach(function (x) { known[x] = true; });
      var mineAnc = {};
      flat(anc).concat([id]).forEach(function (x) { mineAnc[x] = true; });
      var distant = people.map(idOf).filter(function (q) {
        if (known[q]) return false;
        return flat(levelsOf(q, parentIds)).concat([q]).some(function (x) { return mineAnc[x]; });
      });
      if (distant.length) lines.push('Distant relative of ' + names(distant, 5));

      if (lines.length <= 1 && !pl && !par.length && !ch.length) lines.push('No relatives listed');
      return lines;
    }

    // ---------- focus (fades everyone who is not a close relative, on the chart and on the map) ----------
    function relativesOf(id) {
      var set = {};
      set[id] = true;
      flat(levelsOf(id, parentIds)).concat(flat(levelsOf(id, childIds)), siblingsOf(id)).forEach(function (x) { set[x] = true; });
      Object.keys(set).forEach(function (x) {
        partnersOf(byId[x]).forEach(function (pt) { set[pt.id] = true; });
      });
      return Object.keys(set);
    }
    function refreshFocus(hoverIds) {
      var ids = pinned || hoverIds;
      var key = ids ? ids.join(',') : '';
      if (key === lastFocus) return;
      lastFocus = key;
      focusSet = null;
      if (ids) {
        focusSet = {};
        ids.forEach(function (x) { focusSet[x] = true; });
      }
      people.forEach(function (p) { p.classList.toggle('rel-dim', !!focusSet && !focusSet[idOf(p)]); });
      if (view) view.classList.toggle('rel-focusing', !!focusSet);
      drawMini();
    }

    function showCard(p) {
      if (!tip) return;
      var id = idOf(p);
      var html = '<div class="rel-tip-h"><span class="rel-tip-dot" style="background:' + esc(colorOf[id] || '#888') + '"></span>' + esc(NAME[id]) + '</div>';
      if (YEARS[id]) html += '<div class="rel-tip-y">' + esc(YEARS[id]) + '</div>';
      describe(p).forEach(function (l) { html += '<div class="rel-tip-l">' + esc(l) + '</div>'; });
      tip.innerHTML = html;
      tip.style.display = 'block';

      var vr = view.getBoundingClientRect(), pr = p.getBoundingClientRect();
      var tw = tip.offsetWidth, th = tip.offsetHeight;
      var x = pr.right - vr.left + 8;
      if (x + tw > vr.width - 8) x = pr.left - vr.left - tw - 8;
      x = Math.max(8, Math.min(x, vr.width - tw - 8));
      var y = Math.max(8, Math.min(pr.top - vr.top, vr.height - th - 8));
      tip.style.left = x + 'px';
      tip.style.top = y + 'px';
    }
    function hideCard() { if (tip) tip.style.display = 'none'; }

    // hover, keyboard focus or long-press on a person: focus fade always, description card if it is on
    function hoverOn(p) {
      hoverId = idOf(p);
      refreshFocus(relativesOf(hoverId));
      if (descOn) showCard(p); else hideCard();
    }
    function hoverOff() {
      hoverId = null;
      hideCard();
      refreshFocus(null);
    }

    // ---------- how are two people related ----------
    function ancDist(id) {   // steps up to every ancestor, and who we came from
      var d = {}, via = {}, cur = [id], n = 0;
      d[id] = 0;
      while (cur.length && n < 30) {
        n++;
        var nxt = [];
        cur.forEach(function (x) {
          parentIds(x).forEach(function (y) {
            if (!(y in d)) { d[y] = n; via[y] = x; nxt.push(y); }
          });
        });
        cur = nxt;
      }
      return { d: d, via: via };
    }
    function chainTo(info, from, c) {   // c -> ... -> from, going down the family
      var out = [c], cur = c, n = 0;
      while (cur !== from && info.via[cur] && n++ < 40) { cur = info.via[cur]; out.push(cur); }
      return out;
    }
    function greats(n) { return n > 0 ? new Array(n + 1).join('great-') : ''; }
    function ordinal(n) { return ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth'][n] || n + 'th'; }
    function bondPhrase(bond) {
      return bond === 'married' ? 'married to' : bond === 'engaged' ? 'engaged to' : bond === 'ex' ? 'divorced from' : 'together with';
    }
    function edgeText(u, v) {
      if (parentIds(u).indexOf(v) > -1) return 'the child of';
      if (childIds(u).indexOf(v) > -1) return 'the parent of';
      var pt = partnersOf(byId[u]).filter(function (x) { return x.id === v; })[0];
      return pt ? bondPhrase(pt.bond) : 'connected to';
    }
    function connect(a, b) {   // shortest way over parents, children and partners
      var prev = {}, queue = [a];
      prev[a] = null;
      while (queue.length) {
        var u = queue.shift();
        if (u === b) break;
        uniq(parentIds(u).concat(childIds(u), partnersOf(byId[u]).map(function (x) { return x.id; }))).forEach(function (v) {
          if (!(v in prev)) { prev[v] = u; queue.push(v); }
        });
      }
      if (!(b in prev)) return null;
      var path = [], cur = b;
      while (cur !== null) { path.unshift(cur); cur = prev[cur]; }
      return path;
    }

    function relation(a, b) {
      var A = who(a), B = who(b);
      if (a === b) return { lines: ['That is the same person.'], ids: [a] };

      // partners
      var pt = partnersOf(byId[a]).filter(function (x) { return x.id === b; })[0];
      if (pt) return { lines: [A + ' is ' + bondPhrase(pt.bond) + ' ' + B + '.'], ids: [a, b] };

      // blood relatives: find the closest shared ancestor
      var da = ancDist(a), db = ancDist(b), best = null;
      Object.keys(da.d).forEach(function (c) {
        if (!(c in db.d)) return;
        var sum = da.d[c] + db.d[c];
        if (!best || sum < best.sum) best = { c: c, x: da.d[c], y: db.d[c], sum: sum };
      });
      if (best) {
        var x = best.x, y = best.y, text, g;
        if (x === 0) {
          text = A + ' is the ' + greats(y - 2) + (y === 1 ? 'parent' : 'grandparent') + ' of ' + B + '.';
        } else if (y === 0) {
          text = A + ' is the ' + greats(x - 2) + (x === 1 ? 'child' : 'grandchild') + ' of ' + B + '.';
        } else if (x === 1 && y === 1) {
          text = A + ' and ' + B + ' are ' + (sameParents(a, b) ? 'siblings' : 'half-siblings') + '.';
        } else if (x === 1) {
          g = greats(y - 2);
          text = A + ' is the ' + g + 'aunt or ' + g + 'uncle of ' + B + '.';
        } else if (y === 1) {
          g = x >= 3 ? greats(x - 3) + 'grand-' : '';
          text = A + ' is the ' + g + 'niece or ' + g + 'nephew of ' + B + '.';
        } else {
          var rem = Math.abs(x - y);
          text = A + ' and ' + B + ' are ' + ordinal(Math.min(x, y) - 1) + ' cousins' +
            (rem ? ' ' + (rem === 1 ? 'once' : rem === 2 ? 'twice' : rem + ' times') + ' removed' : '') + '.';
        }
        var lines = [text], ids = [a, b];
        if (x > 0 && y > 0) {
          var cs = Object.keys(da.d).filter(function (c) {
            return (c in db.d) && da.d[c] === x && db.d[c] === y;
          });
          lines.push('Shared ancestor' + (cs.length > 1 ? 's' : '') + ': ' + names(cs));
          cs.forEach(function (c) { ids = ids.concat(chainTo(da, a, c), chainTo(db, b, c)); });
        } else {
          ids = ids.concat(x === 0 ? chainTo(db, b, a) : chainTo(da, a, b));
        }
        return { lines: lines, ids: uniq(ids) };
      }

      // not related by blood: show how they are connected
      var path = connect(a, b);
      if (!path) return { lines: ['No connection found between ' + A + ' and ' + B + '.'], ids: [a, b] };
      var out = ['Not related by blood. They are connected like this:'];
      for (var i = 0; i < path.length - 1; i++) {
        out.push(who(path[i]) + ' is ' + edgeText(path[i], path[i + 1]) + ' ' + who(path[i + 1]) + '.');
      }
      return { lines: out, ids: path };
    }

    function setPinned(ids) {
      pinned = ids;
      people.forEach(function (p) { p.classList.toggle('rel-path', !!ids && ids.indexOf(idOf(p)) > -1); });
      refreshFocus(null);
    }
    function clearPinned() { setPinned(null); }

    // ---------- collapse ----------
    // who is hidden when the people in cmap are collapsed
    function computeHidden(cmap) {
      var memo = {};

      function isHidden(id) {
        if (id in memo) return memo[id];
        memo[id] = false;
        var p = byId[id];
        var hide = parentsOf(p).some(function (pid) { return cmap[pid] || isHidden(pid); });
        var w = withOf(p);
        if (!hide && w) hide = isHidden(w);
        if (!hide && !w && hangDeps[id] && hangDeps[id].length) {
          hide = hangDeps[id].every(function (f) { var fw = withOf(f); return fw && isHidden(fw); });
        }
        memo[id] = hide;
        return hide;
      }

      people.forEach(function (p) { isHidden(idOf(p)); });
      return memo;
    }

    function update() {
      hoverOff();
      var hiddenNow = computeHidden(collapsed);
      people.forEach(function (p) {
        var id = idOf(p);
        var box = p.querySelector('.rel-box');
        p.style.display = hiddenNow[id] ? 'none' : '';
        p.classList.toggle('rel-collapsed', !!collapsed[id]);
        if (collapsed[id]) {
          // the number on the badge = people that really disappear when only this person is collapsed
          var only = {};
          only[id] = true;
          var h = computeHidden(only), n = 0;
          Object.keys(h).forEach(function (k) { if (h[k]) n++; });
          box.setAttribute('data-count', n);
        } else {
          box.removeAttribute('data-count');
        }
      });
      if (curPerson && !vis(curPerson)) {
        var firstVisible = people.filter(vis)[0];
        if (firstVisible) setCurrent(firstVisible);
      }
      layout();
    }

    function toggleCollapse(id) {
      collapsed[id] = !collapsed[id];
      update();
      var count = collapsed[id] ? byId[id].querySelector('.rel-box').getAttribute('data-count') : 0;
      say(collapsed[id] ? NAME[id] + ' collapsed, ' + count + ' hidden' : NAME[id] + ' expanded', true);
    }

    // ---------- the zoomable view ----------
    var view = document.createElement('div');
    view.className = 'rel-view';
    view.tabIndex = 0;
    view.setAttribute('role', 'group');
    view.setAttribute('aria-label', 'Family tree with ' + N + ' people. Press Tab to reach the people, use the arrow keys to move between relatives and Enter to collapse or expand a branch.');
    chart.parentNode.insertBefore(view, chart);
    view.appendChild(chart);

    var UI = '.rel-dock, .rel-legend, .rel-mini, .rel-panel, .rel-menu';

    function apply() {
      hideCard();
      chart.style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + s + ')';
      drawMini();
    }
    function zoomAt(factor, cx, cy) {
      var ns = Math.min(3, Math.max(0.1, s * factor));
      tx = cx - (cx - tx) * (ns / s);
      ty = cy - (cy - ty) * (ns / s);
      s = ns;
      apply();
    }
    function fit() {
      var vw = view.clientWidth, vh = view.clientHeight;
      var cw = chart.offsetWidth || 1, ch = chart.offsetHeight || 1;
      s = Math.max(0.1, Math.min(1, vw / cw, vh / ch));
      tx = (vw - cw * s) / 2;
      ty = Math.max(10, (vh - ch * s) / 2);
      apply();
    }
    function toggleFullscreen() {
      if (document.fullscreenElement) document.exitFullscreen();
      else if (view.requestFullscreen) view.requestFullscreen();
    }
    function ensureVisible(p) {
      var q = pos[idOf(p)];
      if (!q) return;
      var x = tx + q.x * s, y = ty + (q.y + BOX / 2) * s, m = 70;
      if (x < m || x > view.clientWidth - m || y < m || y > view.clientHeight - m * 1.6) {
        tx = view.clientWidth / 2 - q.x * s;
        ty = view.clientHeight / 2 - (q.y + BOX / 2) * s;
        apply();
      }
    }

    // ---------- feedback: message, screen reader, vibration ----------
    var sr = document.createElement('div');
    sr.className = 'rel-sr';
    sr.setAttribute('aria-live', 'polite');
    sr.setAttribute('aria-atomic', 'true');
    var toast = document.createElement('div');
    toast.className = 'rel-toast';
    toast.setAttribute('aria-hidden', 'true');
    var toastTimer = null, srTimer = null;

    // say(text) shows a short message and reads it out; say(text, true) only reads it out
    function say(msg, quiet) {
      clearTimeout(srTimer);
      sr.textContent = '';
      srTimer = setTimeout(function () { sr.textContent = msg; }, 40);
      if (quiet) return;
      toast.textContent = msg;
      toast.classList.add('rel-show');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(function () { toast.classList.remove('rel-show'); }, 2400);
    }
    function buzz(ms) {
      if (coarse && navigator.vibrate) {
        try { navigator.vibrate(ms || 10); } catch (err) { /* not allowed, ignore */ }
      }
    }

    // jump to a person: opens collapsed branches, centers them and shows their card
    function goTo(id) {
      var p = byId[id];
      if (!p) return;
      var prim = idOf(primaryOf(p));
      flat(levelsOf(id, parentIds)).concat([id], flat(levelsOf(prim, parentIds)), [prim]).forEach(function (x) { delete collapsed[x]; });
      update();
      if (!vis(p)) { collapsed = {}; update(); }
      var q = pos[id];
      if (!q) return;
      s = Math.min(1.1, Math.max(s, 0.8));
      tx = view.clientWidth / 2 - q.x * s;
      ty = view.clientHeight / 2 - (q.y + BOX / 2) * s;
      apply();
      setCurrent(p);
      p.classList.remove('rel-pulse');
      void p.offsetWidth;
      p.classList.add('rel-pulse');
      setTimeout(function () { p.classList.remove('rel-pulse'); }, 3200);
      hoverOn(p);
      var token = ++goToken;
      setTimeout(function () {
        if (token === goToken && hoverId === id && document.activeElement !== p) hoverOff();
      }, 3500);
      say(NAME[id] + ' found', true);
    }

    // ---------- buttons ----------
    function makeBtn(iconName, label, fn, cls, title) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'rel-btn' + (cls ? ' ' + cls : '');
      b.innerHTML = icon(iconName);
      b.setAttribute('aria-label', label);
      b.title = title || label;
      b.addEventListener('click', function (e) { buzz(); fn(e, b); });
      return b;
    }

    var pan = null, pinch = null, justDragged = false, drag = null;

    function setLock(v, announce) {
      locked = v;
      pan = null;
      pinch = null;
      view.classList.remove('rel-drag');
      view.classList.toggle('rel-locked', locked);
      lockBtn.innerHTML = icon(locked ? 'lock' : 'unlock');
      lockBtn.setAttribute('aria-pressed', locked ? 'true' : 'false');
      if (announce) say(locked ? 'Chart locked. The page scrolls normally. The buttons still work.' : 'Chart unlocked. Drag to move, pinch or scroll to zoom.');
    }
    function setDesc(v, announce) {
      descOn = v;
      if (descBtn) {
        descBtn.innerHTML = icon(v ? 'info' : 'infoOff');
        descBtn.setAttribute('aria-pressed', v ? 'true' : 'false');
      }
      if (!v) hideCard();
      if (announce) say(v ? 'Descriptions on' : 'Descriptions off');
    }

    // the bar at the bottom: Lock, Fullscreen (center hero), Fit, Descriptions, More
    var dock = document.createElement('div');
    dock.className = 'rel-dock';
    dock.setAttribute('role', 'toolbar');
    dock.setAttribute('aria-label', 'Chart controls');

    var dLeft = document.createElement('div');
    dLeft.className = 'rel-dock-left';
    var dCenter = document.createElement('div');
    dCenter.className = 'rel-dock-center';
    var dRight = document.createElement('div');
    dRight.className = 'rel-dock-right';

    dock.appendChild(dLeft);
    dock.appendChild(dCenter);
    dock.appendChild(dRight);

    lockBtn = makeBtn('unlock', 'Lock chart', function () { setLock(!locked, true); }, '', 'Lock chart (L)');
    dLeft.appendChild(lockBtn);

    if (has('describe')) {
      dLeft.appendChild(makeBtn('fit', 'Fit chart to screen', function () { fit(); say('Chart fitted to the screen'); }, '', 'Fit chart to screen (0)'));
    }

    fsBtn = makeBtn('full', 'Full screen', toggleFullscreen, 'rel-btn-hero', 'Full screen (F)');
    dCenter.appendChild(fsBtn);

    if (has('describe')) {
      descBtn = makeBtn('info', 'Show descriptions', function () { setDesc(!descOn, true); }, '', 'Show descriptions (D)');
      dRight.appendChild(descBtn);
    } else {
      dRight.appendChild(makeBtn('fit', 'Fit chart to screen', function () { fit(); say('Chart fitted to the screen'); }, '', 'Fit chart to screen (0)'));
    }

    // search and relation panels (top)
    var panel = document.createElement('div');
    panel.className = 'rel-panel';
    panel.setAttribute('role', 'dialog');
    var panelMode = '', panelOpener = null;

    function closePanel(refocus) {
      panelMode = '';
      panel.style.display = 'none';
      panel.innerHTML = '';
      clearPinned();
      if (refocus && panelOpener && panelOpener.focus) panelOpener.focus();
    }
    function panelHeader(title) {
      var h = document.createElement('div');
      h.className = 'rel-panel-h';
      var t = document.createElement('span');
      t.textContent = title;
      h.appendChild(t);
      h.appendChild(makeBtn('close', 'Close', function () { closePanel(true); }, 'rel-ghost'));
      panel.appendChild(h);
    }
    function openPanel(mode, opener) {
      if (panelMode === mode) { closePanel(true); return; }
      closePanel(false);
      panelMode = mode;
      panelOpener = opener || moreBtn;
      panel.style.display = 'block';
      panel.setAttribute('aria-label', mode === 'search' ? 'Search people' : 'How are two people related');
      if (mode === 'search') buildSearch(); else buildRelate();
    }

    function buildSearch() {
      panelHeader('Search people');
      var field = document.createElement('div');
      field.className = 'rel-field';
      var qid = uid + '-q';
      field.innerHTML = '<label for="' + qid + '">Name or year</label><input id="' + qid + '" type="search" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="For example Steve or 1985">';
      var res = document.createElement('div');
      res.className = 'rel-results';
      panel.appendChild(field);
      panel.appendChild(res);
      var inp = field.querySelector('input');
      function list() {
        var q = inp.value.trim().toLowerCase();
        var found = q ? people.filter(function (p) {
          var id = idOf(p);
          return (NAME[id] + ' ' + YEARS[id]).toLowerCase().indexOf(q) > -1;
        }).slice(0, 8) : [];
        res.innerHTML = found.map(function (p) {
          var id = idOf(p);
          return '<button type="button" class="rel-res" data-id="' + esc(id) + '"><span class="rel-tip-dot" style="background:' + esc(colorOf[id] || '#888') + '"></span><span>' + esc(NAME[id]) + '</span><i>' + esc(YEARS[id]) + '</i></button>';
        }).join('') || (q ? '<div class="rel-none">No match</div>' : '');
        if (q) say(found.length ? found.length + (found.length === 1 ? ' result' : ' results') : 'No match', true);
      }
      inp.addEventListener('input', list);
      inp.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          var first = res.querySelector('.rel-res');
          if (first) { goTo(first.getAttribute('data-id')); buzz(); }
        }
      });
      res.addEventListener('click', function (e) {
        var btn = e.target.closest ? e.target.closest('.rel-res') : null;
        if (btn) { buzz(); goTo(btn.getAttribute('data-id')); }
      });
      inp.focus();
    }

    function buildRelate() {
      panelHeader('How are two people related?');
      var ids = people.map(idOf).sort(function (a, b) {
        return NAME[a].localeCompare(NAME[b]) || a.localeCompare(b);
      });
      var opts = '<option value="">Choose a person</option>' + ids.map(function (id) {
        return '<option value="' + esc(id) + '">' + esc(NAME[id] + (YEARS[id] ? ' \u00B7 ' + YEARS[id] : '')) + '</option>';
      }).join('');
      var box = document.createElement('div');
      box.innerHTML =
        '<div class="rel-field"><label for="' + uid + '-a">First person</label><select id="' + uid + '-a">' + opts + '</select></div>' +
        '<div class="rel-field"><label for="' + uid + '-b">Second person</label><select id="' + uid + '-b">' + opts + '</select></div>' +
        '<div class="rel-answer" role="status"></div>';
      panel.appendChild(box);
      var sels = box.querySelectorAll('select'), ans = box.querySelector('.rel-answer');
      function run() {
        var a = sels[0].value, b = sels[1].value;
        if (!a || !b) { ans.innerHTML = ''; clearPinned(); return; }
        var r = relation(a, b);
        ans.innerHTML = r.lines.map(function (l) { return '<div class="rel-tip-l">' + esc(l) + '</div>'; }).join('');
        setPinned(r.ids);
      }
      Array.prototype.forEach.call(sels, function (sel) { sel.addEventListener('change', run); });
      sels[0].focus();
    }
    panel.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { closePanel(true); e.stopPropagation(); }
    });

    // the "more" menu: only the buttons this chart is big enough for
    var menu = document.createElement('div');
    menu.className = 'rel-menu';
    menu.id = uid + '-menu';
    menu.setAttribute('role', 'group');
    menu.setAttribute('aria-label', 'More controls');
    var menuCount = 0, legendItem = null, mapItem = null;

    function closeMenu(refocus) {
      menu.classList.remove('rel-open');
      if (moreBtn) {
        moreBtn.setAttribute('aria-expanded', 'false');
        if (refocus) moreBtn.focus();
      }
    }
    function openMenu(focusFirst) {
      menu.classList.add('rel-open');
      moreBtn.setAttribute('aria-expanded', 'true');
      if (focusFirst) {
        var first = menu.querySelector('.rel-item');
        if (first) first.focus();
      }
    }
    function addItem(key, iconName, label, fn, toggle) {
      if (!has(key)) return null;
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'rel-item';
      b.innerHTML = icon(iconName) + '<span>' + label + '</span>';
      if (toggle) b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', function (e) {
        buzz();
        closeMenu(e.detail === 0);   // keyboard users get their focus back on the menu button
        fn(b);
      });
      menu.appendChild(b);
      menuCount++;
      return b;
    }

    addItem('search', 'search', 'Search', function () { openPanel('search', moreBtn); });
    addItem('relate', 'relate', 'Relate', function () { openPanel('relate', moreBtn); });
    legendItem = addItem('legend', 'legend', 'Legend', function (b) {
      var on = legend.style.display === 'none';
      legend.style.display = on ? '' : 'none';
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      say(on ? 'Legend shown' : 'Legend hidden');
    }, true);
    mapItem = addItem('map', 'map', 'Map', function (b) {
      var on = mini.style.display === 'none';
      mini.style.display = on ? '' : 'none';
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      drawMini();
      say(on ? 'Map shown' : 'Map hidden');
    }, true);
    addItem('collapse', 'collapse', 'Collapse all', function () {
      people.forEach(function (p) {
        if (p.classList.contains('rel-has-kids')) collapsed[idOf(p)] = true;
      });
      update();
      say('All branches collapsed');
    });
    addItem('collapse', 'expand', 'Expand all', function () {
      collapsed = {};
      update();
      say('All branches expanded');
    });

    if (menuCount) {
      var wrap = document.createElement('div');
      wrap.className = 'rel-more';
      moreBtn = makeBtn('more', 'More controls', function (e) {
        if (menu.classList.contains('rel-open')) closeMenu(false);
        else openMenu(e.detail === 0);
      }, '', 'More');
      moreBtn.setAttribute('aria-haspopup', 'true');
      moreBtn.setAttribute('aria-expanded', 'false');
      moreBtn.setAttribute('aria-controls', menu.id);
      wrap.appendChild(menu);
      wrap.appendChild(moreBtn);
      dRight.appendChild(wrap);
    }

    menu.addEventListener('keydown', function (e) {
      var items = Array.prototype.slice.call(menu.querySelectorAll('.rel-item'));
      var i = items.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') items[(i + 1) % items.length].focus();
      else if (e.key === 'ArrowUp') items[(i - 1 + items.length) % items.length].focus();
      else if (e.key === 'Home') items[0].focus();
      else if (e.key === 'End') items[items.length - 1].focus();
      else if (e.key === 'Escape') { closeMenu(true); e.stopPropagation(); }
      else if (e.key === 'Tab') { closeMenu(false); return; }
      else return;
      e.preventDefault();
    });
    // a tap anywhere else closes the menu
    view.addEventListener('pointerdown', function (e) {
      if (!e.target.closest || !e.target.closest('.rel-more')) closeMenu(false);
    }, true);

    function sayZoom() { say('Zoom ' + Math.round(s * 100) + ' percent', true); }

    // legend (above the bar)
    legend = document.createElement('div');
    legend.className = 'rel-legend';
    legend.setAttribute('role', 'group');
    legend.setAttribute('aria-label', 'Legend');
    if (!has('legend') || !START_OPEN.legend) legend.style.display = 'none';

    // description card
    tip = document.createElement('div');
    tip.className = 'rel-tip';
    tip.setAttribute('aria-hidden', 'true');   // screen readers get the same text through the status message

    // ---------- map (overview) ----------
    var MW = 150, MH = 105, DPR = Math.min(2, window.devicePixelRatio || 1);

    function drawMini() {
      if (!mini || mini.style.display === 'none') return;
      var cw = chart.offsetWidth, ch = chart.offsetHeight;
      if (!cw || !ch) return;
      var k = Math.min(MW / cw, MH / ch);
      var ox = (MW - cw * k) / 2, oy = (MH - ch * k) / 2;
      miniGeo = { k: k, ox: ox, oy: oy };
      miniDots = [];
      var ctx = mini.getContext('2d');
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      ctx.clearRect(0, 0, MW, MH);
      var radius = Math.max(2.2, BOX * k / 2);
      people.forEach(function (p) {
        var id = idOf(p), q = pos[id];
        if (!q || !vis(p)) return;
        var cx = ox + q.x * k, cy = oy + (q.y + BOX / 2) * k;
        miniDots.push({ id: id, x: cx, y: cy, r: radius });
        // same focus as the chart: people who are not close relatives fade
        ctx.globalAlpha = focusSet && !focusSet[id] ? 0.18 : 1;
        ctx.fillStyle = colorOf[id] || '#888';
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.fill();
        if (pinned && pinned.indexOf(id) > -1) {
          ctx.globalAlpha = 1;
          ctx.strokeStyle = '#ff9f1c';
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
      });
      ctx.globalAlpha = 1;
      // the part of the chart you see right now
      ctx.strokeStyle = '#ff9f1c';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(ox + (-tx / s) * k, oy + (-ty / s) * k, (view.clientWidth / s) * k, (view.clientHeight / s) * k);
    }
    function miniGo(e) {
      if (!miniGeo) return;
      var r = mini.getBoundingClientRect();
      var cx = (e.clientX - r.left - miniGeo.ox) / miniGeo.k;
      var cy = (e.clientY - r.top - miniGeo.oy) / miniGeo.k;
      tx = view.clientWidth / 2 - cx * s;
      ty = view.clientHeight / 2 - cy * s;
      apply();
    }
    function miniHit(e) {
      var r = mini.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top;
      var best = null, bestDist = 1e9;
      miniDots.forEach(function (d) {
        var dd = Math.sqrt((d.x - mx) * (d.x - mx) + (d.y - my) * (d.y - my));
        if (dd < bestDist && dd <= Math.max(d.r + 5, 8)) { bestDist = dd; best = d.id; }
      });
      return best;
    }
    if (has('map')) {
      mini = document.createElement('canvas');
      mini.className = 'rel-mini';
      mini.width = MW * DPR;
      mini.height = MH * DPR;
      mini.setAttribute('aria-hidden', 'true');   // the keyboard has Search and the arrow keys instead
      if (!START_OPEN.map) mini.style.display = 'none';
      mini.addEventListener('pointerdown', function (e) {
        e.preventDefault();
        e.stopPropagation();
        miniDrag = true;
        refreshFocus(null);
        if (mini.setPointerCapture) mini.setPointerCapture(e.pointerId);
        miniGo(e);
      });
      mini.addEventListener('pointermove', function (e) {
        if (miniDrag) { miniGo(e); return; }
        if (e.pointerType !== 'mouse') return;
        var id = miniHit(e);
        refreshFocus(id ? relativesOf(id) : null);   // hover a dot: focus that person, like on the chart
      });
      mini.addEventListener('pointerleave', function () { if (!miniDrag) refreshFocus(null); });
      mini.addEventListener('pointerup', function () { miniDrag = false; });
      mini.addEventListener('pointercancel', function () { miniDrag = false; });
    }

    // put everything in the view
    view.appendChild(dock);
    view.appendChild(legend);
    if (mini) view.appendChild(mini);
    view.appendChild(panel);
    view.appendChild(tip);
    view.appendChild(toast);
    view.appendChild(sr);
    if (legendItem) legendItem.setAttribute('aria-pressed', legend.style.display !== 'none' ? 'true' : 'false');
    if (mapItem && mini) mapItem.setAttribute('aria-pressed', mini.style.display !== 'none' ? 'true' : 'false');

    // ---------- people: keyboard, hover, long-press, tap ----------
    function setCurrent(p) {
      if (curPerson && curPerson !== p) curPerson.tabIndex = -1;
      p.tabIndex = 0;
      curPerson = p;
    }
    function firstVisible(ids) {
      for (var i = 0; i < ids.length; i++) {
        var q = byId[ids[i]];
        if (q && vis(q) && pos[ids[i]]) return q;
      }
      return null;
    }
    function sideNeighbour(p, dir) {
      var me = pos[idOf(p)];
      if (!me) return null;
      var row = people.filter(function (x) {
        var r = pos[idOf(x)];
        return r && vis(x) && r.g === me.g;
      }).sort(function (a, b) { return pos[idOf(a)].x - pos[idOf(b)].x; });
      return row[row.indexOf(p) + dir] || null;
    }
    function goFocus(p) {
      setCurrent(p);
      p.focus({ preventScroll: true });
      ensureVisible(p);
    }

    var lastTouch = 0, held = false, lpTimer = null, lpStart = null;
    people.forEach(function (p, i) {
      var id = idOf(p);
      p.tabIndex = p === curPerson ? 0 : -1;
      p.setAttribute('role', 'group');
      p.setAttribute('aria-label', NAME[id] + (YEARS[id] ? ', ' + YEARS[id] : ''));
      var link = p.querySelector('.rel-name a');
      if (link) link.tabIndex = -1;   // the arrow keys move between people; press O to open the page

      // mouse
      p.addEventListener('mouseenter', function () {
        if (Date.now() - lastTouch < 800 || drag) return;   // ignore the fake mouse events after a touch
        hoverOn(p);
      });
      p.addEventListener('mouseleave', hoverOff);

      // keyboard
      p.addEventListener('focus', function () {
        setCurrent(p);
        hoverOn(p);
        say(describe(p).join('. '), true);
      });
      p.addEventListener('blur', hoverOff);
      p.addEventListener('keydown', function (e) {
        var k = e.key, nxt = null;
        if (k === 'Enter' || k === ' ') {
          if (e.shiftKey && link) link.click();
          else if (p.classList.contains('rel-has-kids')) toggleCollapse(id);
          else say('Nothing to collapse here', true);
          if (document.activeElement === p) hoverOn(p);
          e.preventDefault();
          return;
        }
        if (k === 'o' || k === 'O') { if (link) link.click(); e.preventDefault(); return; }
        if (k === 'ArrowLeft') nxt = sideNeighbour(p, -1);
        else if (k === 'ArrowRight') nxt = sideNeighbour(p, 1);
        else if (k === 'ArrowUp') nxt = firstVisible(parentIds(id));
        else if (k === 'ArrowDown') nxt = firstVisible(childIds(id));
        else return;
        e.preventDefault();
        e.stopPropagation();
        if (nxt) goFocus(nxt);
        else say(k === 'ArrowUp' ? 'No parents shown' : k === 'ArrowDown' ? 'No children shown' : 'No one further this way', true);
      });

      // touch: long-press shows the focus and the description
      p.addEventListener('touchstart', function (e) {
        lastTouch = Date.now();
        held = false;
        if (e.touches.length !== 1) { clearTimeout(lpTimer); return; }
        lpStart = { x: e.touches[0].clientX, y: e.touches[0].clientY };
        clearTimeout(lpTimer);
        lpTimer = setTimeout(function () { held = true; buzz(15); hoverOn(p); }, 450);
      }, { passive: true });
      p.addEventListener('touchmove', function (e) {
        if (!lpStart || !e.touches.length) return;
        if (Math.abs(e.touches[0].clientX - lpStart.x) + Math.abs(e.touches[0].clientY - lpStart.y) > 10) clearTimeout(lpTimer);
      }, { passive: true });
      p.addEventListener('touchend', function () { clearTimeout(lpTimer); lastTouch = Date.now(); }, { passive: true });
      p.addEventListener('touchcancel', function () { clearTimeout(lpTimer); }, { passive: true });

      // tap / click on the circle: collapse or expand
      p.querySelector('.rel-box').addEventListener('click', function () {
        if (!p.classList.contains('rel-has-kids')) return;
        if (locked) {
          buzz();
          say('Chart is locked. Unlock it to collapse branches.');
          return;
        }
        buzz();
        toggleCollapse(id);
      });
    });
    // touching anything else closes the card
    document.addEventListener('touchstart', function (e) {
      if (!e.target.closest || !e.target.closest('.rel-person')) hoverOff();
    }, { passive: true });

    // ---------- keyboard on the chart ----------
    // + - zoom, arrows move, 0 fit, F full screen, L lock, D descriptions, / search, Esc close
    view.addEventListener('keydown', function (e) {
      var tgt = e.target;
      if (tgt && tgt.matches && tgt.matches('input, select, textarea')) return;
      var k = e.key, handled = true, cx = view.clientWidth / 2, cy = view.clientHeight / 2;
      if (k === 'Escape') { closeMenu(false); closePanel(false); hoverOff(); }
      else if (k === '/' && has('search')) openPanel('search', null);
      else if (k === 'f' || k === 'F') toggleFullscreen();
      else if (k === 'l' || k === 'L') setLock(!locked, true);
      else if ((k === 'd' || k === 'D') && has('describe')) setDesc(!descOn, true);
      else if (k === '+' || k === '=') { zoomAt(1.2, cx, cy); sayZoom(); }
      else if (k === '-' || k === '_') { zoomAt(1 / 1.2, cx, cy); sayZoom(); }
      else if (k === '0') { fit(); say('Chart fitted to the screen'); }
      else if (tgt === view && k === 'ArrowLeft') { tx += 60; apply(); }
      else if (tgt === view && k === 'ArrowRight') { tx -= 60; apply(); }
      else if (tgt === view && k === 'ArrowUp') { ty += 60; apply(); }
      else if (tgt === view && k === 'ArrowDown') { ty -= 60; apply(); }
      else handled = false;
      if (handled) e.preventDefault();
    });

    // mouse wheel zoom (only when unlocked, so a locked chart never blocks page scrolling)
    view.addEventListener('wheel', function (e) {
      if (locked) return;
      if (e.target.closest && e.target.closest(UI)) return;
      e.preventDefault();
      var r = view.getBoundingClientRect();
      zoomAt(e.deltaY < 0 ? 1.15 : 1 / 1.15, e.clientX - r.left, e.clientY - r.top);
    }, { passive: false });

    // mouse: drag to pan
    view.addEventListener('pointerdown', function (e) {
      if (locked || e.pointerType === 'touch') return;
      if (e.button !== 0 || e.target.closest(UI)) return;
      drag = { x: e.clientX, y: e.clientY, tx: tx, ty: ty, moved: false };
    });
    window.addEventListener('pointermove', function (e) {
      if (!drag) return;
      var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.moved && Math.abs(dx) + Math.abs(dy) < 5) return;
      drag.moved = true;
      view.classList.add('rel-drag');
      tx = drag.tx + dx;
      ty = drag.ty + dy;
      apply();
    });
    window.addEventListener('pointerup', function () {
      if (!drag) return;
      if (drag.moved) {
        justDragged = true;
        setTimeout(function () { justDragged = false; }, 0);
      }
      view.classList.remove('rel-drag');
      drag = null;
    });

    // touch: one finger moves the chart, two fingers pinch to zoom (only when unlocked)
    function pinchInfo(e) {
      var a = e.touches[0], b = e.touches[1], r = view.getBoundingClientRect();
      return {
        d: Math.max(1, Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY)),
        cx: (a.clientX + b.clientX) / 2 - r.left,
        cy: (a.clientY + b.clientY) / 2 - r.top
      };
    }
    view.addEventListener('touchstart', function (e) {
      if (locked || e.target.closest(UI)) return;
      if (e.touches.length === 2) {
        var t = pinchInfo(e);
        pan = null;
        pinch = { d: t.d, cx: t.cx, cy: t.cy, s: s, tx: tx, ty: ty };
      } else if (e.touches.length === 1) {
        pan = { x: e.touches[0].clientX, y: e.touches[0].clientY, tx: tx, ty: ty, moved: false };
      }
    }, { passive: true });
    view.addEventListener('touchmove', function (e) {
      if (locked) return;
      if (pinch && e.touches.length === 2) {
        e.preventDefault();
        var t = pinchInfo(e);
        var ns = Math.min(3, Math.max(0.1, pinch.s * t.d / pinch.d));
        var px = (pinch.cx - pinch.tx) / pinch.s;   // chart point that was under the fingers
        var py = (pinch.cy - pinch.ty) / pinch.s;
        s = ns;
        tx = t.cx - px * ns;
        ty = t.cy - py * ns;
        apply();
        justDragged = true;
      } else if (pan && e.touches.length === 1) {
        var dx = e.touches[0].clientX - pan.x, dy = e.touches[0].clientY - pan.y;
        if (!pan.moved && Math.abs(dx) + Math.abs(dy) < 6) return;
        pan.moved = true;
        e.preventDefault();
        tx = pan.tx + dx;
        ty = pan.ty + dy;
        apply();
        justDragged = true;
      }
    }, { passive: false });
    view.addEventListener('touchend', function (e) {
      if (e.touches.length < 2) pinch = null;
      if (e.touches.length === 1 && !locked) {
        // one finger left after a pinch: keep moving with it
        pan = { x: e.touches[0].clientX, y: e.touches[0].clientY, tx: tx, ty: ty, moved: true };
      } else if (e.touches.length === 0) {
        pan = null;
        setTimeout(function () { justDragged = false; }, 50);
      }
    }, { passive: true });
    view.addEventListener('touchcancel', function () { pan = null; pinch = null; justDragged = false; }, { passive: true });

    // a drag or a long-press should not count as a click on a person
    view.addEventListener('click', function (e) {
      if (justDragged || held) {
        held = false;
        e.stopPropagation();
        e.preventDefault();
      }
    }, true);

    document.addEventListener('fullscreenchange', function () {
      var on = !!document.fullscreenElement;
      if (fsBtn) {
        fsBtn.innerHTML = icon(on ? 'fullExit' : 'full');
        fsBtn.setAttribute('aria-label', on ? 'Exit full screen' : 'Full screen');
        fsBtn.title = on ? 'Exit full screen (F)' : 'Full screen (F)';
      }
      setTimeout(fit, 50);
    });

    // ---------- start ----------
    setLock(locked, false);
    setDesc(descOn, false);
    update();
    fit();
    if (coarse) setTimeout(function () { say('Tap the lock to move and zoom the chart'); }, 700);
  });
});