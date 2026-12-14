/*
 * XRMPE Quest Chain — standalone NPC quest-chain renderer
 * Version: 0.5.9
 * Update: Quest cards use previewImage as the primary cover, with image as fallback.
 * Source: MediaWiki Category:Задания / {{Quest Card}}
 * Reads the NPC page sections «Выдаваемые квесты» and «Фигурирует в квестах»; uses Quest Card pages for detail.
 * Does not modify [[MediaWiki:Map.js]], [[MediaWiki:MapEditor.js]], [[Module:Quest/data]] or quest pages.
 */

(function (window, document) {
  'use strict';

  if (window.XRMPEQuestChainLoaded) return;
  window.XRMPEQuestChainLoaded = true;

  var CONFIG = {
    category: 'Категория:Задания',
    cacheKey: 'xrmpe.questchain.category-cache.v6',
    cacheTtl: 60 * 1000,
    maxCategories: 100,
    categoryDepth: 5,
    pageBatch: 40,
    npcPageCacheTtl: 60 * 1000,
    npcPageCachePrefix: 'xrmpe.questchain.npc-page.v3.'
  };

  var memoryData = null;
  var pendingLoad = null;
  var activeObservers = [];
  var observedProfiles = new WeakMap();
  var bodyObserver = null;
  var mapDataCache;
  var npcPageCache = {};
  var npcPagePending = {};
  var profileDataCache = {};
  var profileDataPending = {};
  var edgeLayerSequence = 0;

  function normalizeTitle(value) {
    return String(value || '')
      .replace(/_/g, ' ')
      .replace(/[\u00a0\s]+/g, ' ')
      .replace(/^\s+|\s+$/g, '')
      .toLocaleLowerCase('ru');
  }

  function cleanDisplay(value) {
    return String(value || '')
      .replace(/<ref\b[^>]*>[\s\S]*?<\/ref\s*>/gi, '')
      .replace(/<ref\b[^/>]*\/>/gi, '')
      .replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, '$2')
      .replace(/\[\[([^\]]+)\]\]/g, '$1')
      .replace(/\[https?:\/\/[^\s\]]+\s+([^\]]+)\]/g, '$1')
      .replace(/'''?([^']+?)'''?/g, '$1')
      .replace(/<br\s*\/?>/gi, ' · ')
      .replace(/&nbsp;/gi, ' ')
      .replace(/&quot;/gi, '"')
      .replace(/&#39;/gi, "'")
      .replace(/&amp;/gi, '&')
      .replace(/[\u00a0\s]+/g, ' ')
      .replace(/^\s+|\s+$/g, '')
      .replace(/^[«„“"']+|[»“”"']+$/g, '')
      .trim();
  }

  function extractTargets(value) {
    var source = String(value || ''), found = [], match;
    var linkRx = /\[\[\s*:?(?:([^\]|#]+))(?:#[^\]|]*)?(?:\|[^\]]*)?\]\]/g;
    while ((match = linkRx.exec(source))) {
      var title = String(match[1] || '').replace(/_/g, ' ').trim();
      if (title) found.push(title);
    }
    if (!found.length) {
      var fallback = cleanDisplay(source);
      if (fallback) {
        fallback.split(/[;,\n]/).forEach(function (part) {
          part = part.trim();
          if (part) found.push(part);
        });
      }
    }
    return found;
  }

  function isCategoryTitle(title) {
    return /^(?:категория|category)\s*:/i.test(String(title || '').replace(/^\s*:/, ''));
  }

  // Wiki character pages may carry an addon disambiguator, while the map profile
  // intentionally shows the short in-game name (e.g. «Сидорович»).
  function npcNameKey(value) {
    return normalizeTitle(value).replace(/\s*\([^()]*\)\s*$/, '').trim();
  }

  function matchesNpcGiver(giverTitle, npcName) {
    var giver = normalizeTitle(giverTitle);
    var npc = normalizeTitle(npcName);
    if (!giver || !npc) return false;
    if (giver === npc) return true;
    var giverBase = npcNameKey(giverTitle);
    var npcBase = npcNameKey(npcName);
    return !!giverBase && !!npcBase && giverBase === npcBase;
  }

  function normalizeQuestTitle(value) {
    return normalizeTitle(value)
      .replace(/[«»„“”\"'`]/g, '')
      .replace(/[\[\]]/g, '')
      .replace(/[\u00a0\s]+/g, ' ')
      .trim();
  }

  function questTitleBase(value) {
    return normalizeQuestTitle(value).replace(/\s*\([^()]*\)\s*$/, '').trim();
  }

  function pageTitleFromTarget(value) {
    var raw = String(value || '').trim();
    if (!raw) return '';
    try {
      if (/^https?:\/\//i.test(raw) || raw.charAt(0) === '/') {
        var url = new URL(raw, window.location.origin);
        var title = url.searchParams.get('title');
        if (!title) {
          var path = url.pathname;
          var wikiIndex = path.indexOf('/wiki/');
          if (wikiIndex >= 0) title = path.slice(wikiIndex + 6);
        }
        if (title) raw = decodeURIComponent(title.replace(/\+/g, ' '));
      }
    } catch (error) {}
    return raw.replace(/_/g, ' ').replace(/^\s*:/, '').trim();
  }

  function getMapData() {
    if (mapDataCache !== undefined) return mapDataCache;
    mapDataCache = null;
    var node = document.querySelector('.xrmpe-winter-map-v2 .xw-map-data') || document.querySelector('.xw-map-data');
    if (!node) return mapDataCache;
    var raw = String(node.textContent || node.innerText || '')
      .replace(/^\s*<nowiki>\s*/i, '')
      .replace(/\s*<\/nowiki>\s*$/i, '')
      .trim();
    try { mapDataCache = JSON.parse(raw); } catch (error) { mapDataCache = null; }
    return mapDataCache;
  }

  function mapContextTitles() {
    var data = getMapData() || {}, values = [];
    ['addon', 'addonName', 'mapTitle', 'title', 'name', 'location'].forEach(function (key) {
      if (typeof data[key] === 'string' && data[key].trim()) values.push(data[key].trim());
    });
    try {
      if (window.mw && mw.config && mw.config.get) {
        ['wgPageName', 'wgTitle'].forEach(function (key) {
          var value = mw.config.get(key);
          if (typeof value === 'string' && value.trim()) values.push(value.replace(/_/g, ' ').trim());
        });
      }
    } catch (error) {}
    var seen = {};
    return values.filter(function (value) {
      var key = normalizeTitle(value);
      if (!key || seen[key]) return false;
      seen[key] = true;
      return true;
    });
  }

  function npcPageHintFromMap(npcName) {
    var data = getMapData();
    if (!data || !Array.isArray(data.markers)) return '';
    var wanted = npcNameKey(npcName);
    var matches = data.markers.filter(function (marker) {
      if (!marker) return false;
      var popup = marker.popup || {}, npc = popup.npc || {};
      var labels = [popup.title, marker.title, popup.callsign, npc.callsign, npc.name, popup.link && popup.link.label];
      return labels.some(function (value) { return value && npcNameKey(value) === wanted; });
    });
    for (var i = 0; i < matches.length; i++) {
      var link = matches[i].popup && matches[i].popup.link;
      var target = link && typeof link === 'object' ? (link.url || link.title || link.page) : link;
      var title = pageTitleFromTarget(target);
      if (title) return title;
    }
    return '';
  }

  function splitTopLevel(source, delimiter) {
    var parts = [], start = 0, braces = 0, links = 0;
    for (var i = 0; i < source.length; i++) {
      var pair = source.slice(i, i + 2);
      if (pair === '{{') { braces++; i++; continue; }
      if (pair === '}}') { braces = Math.max(0, braces - 1); i++; continue; }
      if (pair === '[[') { links++; i++; continue; }
      if (pair === ']]') { links = Math.max(0, links - 1); i++; continue; }
      if (source.charAt(i) === delimiter && braces === 0 && links === 0) {
        parts.push(source.slice(start, i));
        start = i + 1;
      }
    }
    parts.push(source.slice(start));
    return parts;
  }

  function findQuestCardTemplates(source) {
    var text = String(source || ''), out = [], rx = /\{\{\s*Quest\s+Card\b/ig, match;
    while ((match = rx.exec(text))) {
      var start = match.index, depth = 0, i = start, end = -1;
      while (i < text.length - 1) {
        var pair = text.slice(i, i + 2);
        if (pair === '{{') { depth++; i += 2; continue; }
        if (pair === '}}') {
          depth--;
          i += 2;
          if (depth === 0) { end = i; break; }
          continue;
        }
        i++;
      }
      if (end > start) {
        out.push(text.slice(start + 2, end - 2));
        rx.lastIndex = end;
      } else {
        rx.lastIndex = start + match[0].length;
      }
    }
    return out;
  }

  function cleanDescription(value) {
    return String(value || '')
      .replace(/<ref\b[^>]*>[\s\S]*?<\/ref\s*>/gi, '')
      .replace(/<ref\b[^/>]*\/>/gi, '')
      .replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, '$2')
      .replace(/\[\[([^\]]+)\]\]/g, '$1')
      .replace(/'{2,5}/g, '')
      .replace(/<br\s*\/?>/gi, ' · ')
      .replace(/&nbsp;/gi, ' ')
      .replace(/&quot;/gi, '"')
      .replace(/&#39;/gi, "'")
      .replace(/&amp;/gi, '&')
      .replace(/[\u00a0\s]+/g, ' ')
      .trim();
  }

  function findNamedTemplateBodies(source, wantedName) {
    var text = String(source || ''), out = [], wanted = String(wantedName || '').toLocaleLowerCase('ru').replace(/[\s_]+/g, '_');
    var cursor = 0;
    while (cursor < text.length - 1) {
      var start = text.indexOf('{{', cursor);
      if (start < 0) break;
      var depth = 1, i = start + 2, end = -1;
      while (i < text.length - 1) {
        var pair = text.slice(i, i + 2);
        if (pair === '{{') { depth++; i += 2; continue; }
        if (pair === '}}') {
          depth--;
          i += 2;
          if (depth === 0) { end = i; break; }
          continue;
        }
        i++;
      }
      if (end < 0) break;
      var body = text.slice(start + 2, end - 2);
      var name = String(splitTopLevel(body, '|')[0] || '').trim().toLocaleLowerCase('ru').replace(/[\s_]+/g, '_');
      if (name === wanted) out.push(body);
      cursor = end;
    }
    return out;
  }

  function cleanTargetTitle(value) {
    return String(value || '')
      .replace(/<ref\b[^>]*>[\s\S]*?<\/ref\s*>/gi, '')
      .replace(/<ref\b[^/>]*\/>/gi, '')
      .replace(/'{2,5}/g, '')
      .replace(/&nbsp;/gi, ' ')
      .replace(/&quot;/gi, '"')
      .replace(/&#39;/gi, "'")
      .replace(/&amp;/gi, '&')
      .replace(/[\u00a0\s]+/g, ' ')
      .trim();
  }

  function parseNpcQuestTemplate(body) {
    var parts = splitTopLevel(String(body || ''), '|');
    if (parts.length < 3) return null;
    var icon = cleanDisplay(parts[1] || '');
    var titleRaw = String(parts[2] || '').trim();
    var descriptionRaw = parts.slice(3).join('|').trim();
    var targets = /\[\[/.test(titleRaw) ? extractTargets(titleRaw) : [];
    var pageTarget = targets.length ? pageTitleFromTarget(targets[0]) : cleanTargetTitle(titleRaw);
    var title = cleanDisplay(titleRaw) || pageTarget;
    if (!title && !pageTarget) return null;
    return {
      icon: icon,
      title: title,
      pageTarget: pageTarget || title,
      description: cleanDescription(descriptionRaw),
      sourceTemplate: 'Выдаваемые_квесты',
      rawTemplate: '{{' + String(body || '') + '}}'
    };
  }

  function headingKey(value) {
    return String(value || '')
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/'{2,5}/g, '')
      .replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, '$2')
      .replace(/\[\[([^\]]+)\]\]/g, '$1')
      .replace(/<[^>]*>/g, ' ')
      .replace(/[\u00a0\s]+/g, ' ')
      .trim()
      .toLocaleLowerCase('ru');
  }

  function parseNpcQuestSections(source, pageTitle) {
    var lines = String(source || '').split(/\r?\n/);
    var sections = { issued: [], involved: [] };
    var activeKey = null, activeLevel = 0, buffer = [];

    function flush() {
      if (!activeKey || !buffer.length) return;
      var templates = findNamedTemplateBodies(buffer.join('\n'), 'Выдаваемые_квесты');
      templates.forEach(function (body) {
        var entry = parseNpcQuestTemplate(body);
        if (entry) sections[activeKey].push(entry);
      });
      buffer = [];
    }

    lines.forEach(function (line) {
      var match = line.match(/^(={2,6})\s*(.*?)\s*\1\s*$/);
      if (match) {
        var level = match[1].length;
        if (activeKey && level <= activeLevel) { flush(); activeKey = null; activeLevel = 0; }
        var heading = headingKey(match[2]);
        if (/^выдаваемые\s+квесты$/.test(heading)) {
          if (activeKey) flush();
          activeKey = 'issued';
          activeLevel = level;
          buffer = [];
        } else if (/^фигур(?:ирует|ируют|ирование)?\s+в\s+квестах$/.test(heading)) {
          if (activeKey) flush();
          activeKey = 'involved';
          activeLevel = level;
          buffer = [];
        }
      } else if (activeKey) {
        buffer.push(line);
      }
    });
    flush();
    return { pageTitle: pageTitle || '', issued: sections.issued, involved: sections.involved };
  }

  function extractHeadingSection(source, wantedHeading) {
    var lines = String(source || '').split(/\r?\n/);
    var activeLevel = 0, collected = [], found = false;
    for (var i = 0; i < lines.length; i++) {
      var match = lines[i].match(/^(={2,6})\s*(.*?)\s*\1\s*$/);
      if (!match) {
        if (found) collected.push(lines[i]);
        continue;
      }
      var level = match[1].length;
      var heading = headingKey(match[2]);
      if (!found && heading === wantedHeading) {
        found = true;
        activeLevel = level;
        continue;
      }
      if (found && level <= activeLevel) break;
    }
    return found ? collected.join('\n').trim() : '';
  }

  function parseQuestDescriptionSection(pageContent, fallbackDescription) {
    var section = extractHeadingSection(pageContent, 'описание');
    if (section) {
      var quotations = findNamedTemplateBodies(section, 'Цитата');
      if (quotations.length) {
        var quoteParts = splitTopLevel(quotations[0], '|');
        // {{Цитата|Текст|автор=...}}: the author is metadata, not quest text.
        return cleanDescription(quoteParts[1] || '');
      }
      // A plain-text description section is also supported.
      return cleanDescription(section.replace(/<!--[\s\S]*?-->/g, ' '));
    }
    return cleanDescription(fallbackDescription || '');
  }

  function normalizeRewardMoney(amount, currency) {
    var numberText = String(amount || '').replace(/[\s\u00a0]/g, '').replace(',', '.');
    var number = Number(numberText);
    if (!isFinite(number) || number < 0) return null;
    var currencyText = String(currency || 'RUB').trim().toUpperCase();
    if (/^(?:₽|РУБ(?:ЛЕЙ|ЛЯ|ЛЬ)?\.?|РУБЛ)$/.test(currencyText)) currencyText = 'RUB';
    if (currencyText === 'RUR') currencyText = 'RUB';
    if (!/^[A-ZА-ЯЁ₽]{1,8}$/.test(currencyText)) currencyText = 'RUB';
    return { amount: number, currency: currencyText };
  }

  function parseQuestRewardSection(sectionSource, fallbackSource) {
    var source = String(sectionSource || '').trim();
    var usedFallback = false;
    if (!source) {
      source = String(fallbackSource || '').trim();
      usedFallback = true;
    }
    var rewardItems = [], rewardMoney = [], seenMoney = {};

    findNamedTemplateBodies(source, 'item').forEach(function (body) {
      var values = splitTopLevel(body, '|').slice(1).map(function (value) { return String(value || '').trim(); });
      if (!values.length) return;
      // Legacy map loot syntax uses {{item|ws|Name|Quantity}}.
      if (/^ws$/i.test(values[0])) values.shift();
      var itemName = cleanDescription(values[0] || '');
      if (!itemName) return;
      var quantity = 1;
      if (values.length > 1) {
        var qtyMatch = String(values[1]).match(/^\s*(\d+)\s*$/);
        if (qtyMatch) quantity = Math.max(1, parseInt(qtyMatch[1], 10));
      }
      rewardItems.push({ name: itemName, quantity: quantity });
    });

    function addMoney(amount, currency) {
      var value = normalizeRewardMoney(amount, currency);
      if (!value) return;
      var key = value.amount + '|' + value.currency;
      if (seenMoney[key]) return;
      seenMoney[key] = true;
      rewardMoney.push(value);
    }

    findNamedTemplateBodies(source, 'QuestMoney').forEach(function (body) {
      var parts = splitTopLevel(body, '|').slice(1), amount = '', currency = 'RUB';
      parts.forEach(function (part, index) {
        var pair = splitTopLevel(part, '='), key = String(pair[0] || '').trim().toLocaleLowerCase('ru');
        if (pair.length > 1 && /^(?:amount|sum|сумма)$/.test(key)) amount = pair.slice(1).join('=').trim();
        else if (pair.length > 1 && /^(?:currency|валюта)$/.test(key)) currency = pair.slice(1).join('=').trim() || 'RUB';
        else if (pair.length === 1 && index === 0 && !amount) amount = part.trim();
        else if (pair.length === 1 && index === 1 && currency === 'RUB') currency = part.trim() || 'RUB';
      });
      addMoney(amount, currency);
    });

    // Also recognize explicit currency notation for legacy pages that do not use QuestMoney.
    var moneySource = source.replace(/\{\{\s*QuestMoney\b[\s\S]*?\}\}/gi, ' ');
    var moneyRx = /(\d[\d\s\u00a0]*(?:[.,]\d+)?)\s*(RUB|RUR|₽|руб(?:лей|ля|ль)?\.?)/gi;
    var moneyMatch;
    while ((moneyMatch = moneyRx.exec(moneySource))) addMoney(moneyMatch[1], moneyMatch[2]);

    return {
      rewardItems: rewardItems,
      rewardMoney: rewardMoney,
      rewardRaw: source,
      rewardSectionPresent: !usedFallback && !!sectionSource
    };
  }

  function parseQuestCard(source, pageTitle, pageContent) {
    var pieces = splitTopLevel(source, '|'), fields = {};
    pieces.slice(1).forEach(function (piece) {
      var pair = splitTopLevel(piece, '=');
      if (pair.length < 2) return;
      var key = String(pair.shift() || '').trim().toLocaleLowerCase('ru').replace(/[\s_]+/g, ' ');
      var value = pair.join('=').trim();
      if (key) fields[key] = value;
    });
    function get() {
      for (var i = 0; i < arguments.length; i++) {
        var key = String(arguments[i]).toLocaleLowerCase('ru').replace(/[\s_]+/g, ' ');
        if (fields[key] !== undefined) return fields[key];
      }
      return '';
    }
    var rewardParam = get('Награда');
    var rewardSection = extractHeadingSection(pageContent, 'награда');
    var rewardData = parseQuestRewardSection(rewardSection, rewardParam);
    return {
      pageTitle: pageTitle,
      title: cleanDisplay(get('Название')) || pageTitle,
      image: cleanDisplay(get('Изображение')) || 'No_img.png',
      previewImage: cleanDisplay(get('previewImage', 'Превью изображения', 'Превью изображение')),
      addon: cleanDisplay(get('Аддон')),
      category: cleanDisplay(get('Категория')),
      giverRaw: get('Квестодатель'),
      giverTargets: extractTargets(get('Квестодатель')),
      location: cleanDisplay(get('Локация')),
      place: cleanDisplay(get('Место действия')),
      reward: cleanDisplay(rewardParam),
      rewardItems: rewardData.rewardItems,
      rewardMoney: rewardData.rewardMoney,
      rewardRaw: rewardData.rewardRaw,
      rewardSectionPresent: rewardData.rewardSectionPresent,
      description: parseQuestDescriptionSection(pageContent, get('Полное описание', 'Описание')),
      goal: '',
      deadline: cleanDisplay(get('Срок на выполнение')),
      acquisition: cleanDisplay(get('Условия получения')),
      conditions: cleanDisplay(get('Условия выполнения')),
      cancel: cleanDisplay(get('Условия отмены')),
      fail: cleanDisplay(get('Условия провала')),
      parentRaw: get('Родительский квест'),
      previousRaw: get('Предыдущий квест'),
      nextRaw: get('Следующий квест'),
      childRaw: get('Дочерний квест')
    };
  }

  function parsePage(page) {
    var content = getPageContent(page);
    if (!content) return null;
    var templates = findQuestCardTemplates(content);
    if (!templates.length) return null;
    return parseQuestCard(templates[0], page.title || '', content);
  }

  function getPageContent(page) {
    var revisions = page && page.revisions;
    if (!revisions || !revisions.length) return '';
    var revision = revisions[0] || {};
    if (revision.slots && revision.slots.main) {
      return revision.slots.main.content || revision.slots.main['*'] || '';
    }
    return revision.content || revision['*'] || '';
  }

  function apiGet(params) {
    if (!window.mw || !mw.Api) return Promise.reject(new Error('MediaWiki API недоступен'));
    return new mw.Api().get(params);
  }

  function resolveNpcPageTitle(npcName) {
    var hint = npcPageHintFromMap(npcName);
    if (hint) return Promise.resolve(hint);

    var context = mapContextTitles();
    var candidates = [npcName];
    context.forEach(function (value) { candidates.push(npcName + ' (' + value + ')'); });
    var unique = [], seen = {};
    candidates.forEach(function (value) {
      var key = normalizeTitle(value);
      if (key && !seen[key]) { seen[key] = true; unique.push(value); }
    });

    function choose(pages) {
      var wanted = npcNameKey(npcName);
      var eligible = (pages || []).filter(function (page) {
        return page && !page.missing && npcNameKey(page.title) === wanted;
      });
      if (!eligible.length) return '';
      eligible.sort(function (a, b) {
        function score(page) {
          var title = normalizeTitle(page.title), value = 0;
          if (title === normalizeTitle(npcName)) value += 100;
          context.forEach(function (ctx) { if (title.indexOf(normalizeTitle(ctx)) >= 0) value += 50; });
          return value;
        }
        return score(b) - score(a);
      });
      return eligible[0].title;
    }

    return apiGet({ action: 'query', titles: unique.join('|'), prop: 'info', formatversion: 2 })
      .then(function (response) {
        var pages = response && response.query && response.query.pages || [];
        if (!Array.isArray(pages)) pages = Object.keys(pages).map(function (key) { return pages[key]; });
        var title = choose(pages);
        if (title) return title;
        return apiGet({
          action: 'query', list: 'search', srsearch: npcName, srwhat: 'title',
          srnamespace: 0, srlimit: 50, formatversion: 2
        }).then(function (searchResponse) {
          var results = searchResponse && searchResponse.query && searchResponse.query.search || [];
          var titleOnly = results.map(function (item) { return { title: item.title, missing: false }; });
          return choose(titleOnly) || npcName;
        });
      });
  }

  function readNpcPageCache(pageTitle) {
    try {
      var raw = window.localStorage.getItem(CONFIG.npcPageCachePrefix + encodeURIComponent(normalizeTitle(pageTitle)));
      if (!raw) return null;
      var data = JSON.parse(raw);
      if (!data || !data.savedAt || Date.now() - data.savedAt > CONFIG.npcPageCacheTtl || !data.value) return null;
      return data.value;
    } catch (error) { return null; }
  }

  function writeNpcPageCache(pageTitle, value) {
    try {
      window.localStorage.setItem(CONFIG.npcPageCachePrefix + encodeURIComponent(normalizeTitle(pageTitle)), JSON.stringify({ savedAt: Date.now(), value: value }));
    } catch (error) {}
  }

  function loadNpcPageData(npcName, force) {
    var nameKey = normalizeTitle(npcName);
    if (npcPagePending[nameKey]) return npcPagePending[nameKey];
    return resolveNpcPageTitle(npcName).then(function (pageTitle) {
      var key = normalizeTitle(pageTitle || npcName);
      if (!force && npcPageCache[key]) return npcPageCache[key];
      if (force) delete npcPageCache[key];
      var cached = !force ? readNpcPageCache(pageTitle || npcName) : null;
      if (cached) { npcPageCache[key] = cached; return cached; }
      return apiGet({
        action: 'query', titles: pageTitle || npcName, prop: 'revisions',
        rvprop: 'content', rvslots: 'main', maxage: 0, smaxage: 0, formatversion: 2
      }).then(function (response) {
        var pages = response && response.query && response.query.pages || [];
        if (!Array.isArray(pages)) pages = Object.keys(pages).map(function (item) { return pages[item]; });
        var page = pages.find(function (item) { return item && !item.missing; });
        var value = page ? parseNpcQuestSections(getPageContent(page), page.title) : {
          pageTitle: pageTitle || npcName, issued: [], involved: [], missing: true
        };
        npcPageCache[key] = value;
        writeNpcPageCache(pageTitle || npcName, value);
        return value;
      });
    }).catch(function (error) {
      // A missing/unavailable character article must not suppress Quest Card giver matching.
      if (window.console && console.warn) console.warn('[XRMPE QuestChain] NPC page read failed for ' + npcName + ':', error);
      return { pageTitle: '', issued: [], involved: [], error: String(error && error.message || error) };
    }).then(function (value) {
      delete npcPagePending[nameKey];
      return value;
    }, function (error) {
      delete npcPagePending[nameKey];
      throw error;
    });
  }

  function fetchQuestPagesByTitles(titles) {
    var unique = [], seen = {};
    (titles || []).forEach(function (title) {
      title = pageTitleFromTarget(title);
      var key = normalizeTitle(title);
      if (title && key && !seen[key]) { seen[key] = true; unique.push(title); }
    });
    if (!unique.length) return Promise.resolve([]);
    var batches = [];
    for (var i = 0; i < unique.length; i += CONFIG.pageBatch) batches.push(unique.slice(i, i + CONFIG.pageBatch));
    return batches.reduce(function (chain, batch) {
      return chain.then(function (collected) {
        return apiGet({
          action: 'query', titles: batch.join('|'), prop: 'revisions',
          rvprop: 'content', rvslots: 'main', maxage: 0, smaxage: 0, formatversion: 2
        }).then(function (response) {
          var pages = response && response.query && response.query.pages || [];
          if (!Array.isArray(pages)) pages = Object.keys(pages).map(function (key) { return pages[key]; });
          return collected.concat(pages);
        });
      });
    }, Promise.resolve([])).then(function (pages) {
      return pages.map(function (page) {
        return { page: page, quest: parsePage(page) };
      });
    });
  }

  function readCache() {
    try {
      var raw = window.localStorage.getItem(CONFIG.cacheKey);
      if (!raw) return null;
      var cache = JSON.parse(raw);
      if (!cache || !cache.savedAt || !Array.isArray(cache.quests)) return null;
      if (Date.now() - cache.savedAt > CONFIG.cacheTtl) return null;
      return cache.quests;
    } catch (error) {
      return null;
    }
  }

  function writeCache(quests) {
    try {
      window.localStorage.setItem(CONFIG.cacheKey, JSON.stringify({ savedAt: Date.now(), quests: quests }));
    } catch (error) {
      // Storage may be disabled or full; in-memory caching still works.
    }
  }

  function collectCategoryMembers(categoryTitle, visited, pageMap, depth) {
    var key = normalizeTitle(categoryTitle);
    if (!key || visited[key] || depth > CONFIG.categoryDepth || Object.keys(visited).length >= CONFIG.maxCategories) {
      return Promise.resolve();
    }
    visited[key] = true;
    var continuation = null;
    function next() {
      var params = {
        action: 'query',
        list: 'categorymembers',
        cmtitle: categoryTitle,
        cmtype: 'page|subcat',
        cmlimit: '500',
        maxage: 0, smaxage: 0, formatversion: 2
      };
      if (continuation) params.cmcontinue = continuation;
      return apiGet(params).then(function (response) {
        var members = response && response.query && response.query.categorymembers || [];
        var subcategories = [];
        members.forEach(function (member) {
          if (Number(member.ns) === 14) subcategories.push(member.title);
          else if (Number(member.ns) === 0 && member.pageid) pageMap[String(member.pageid)] = member;
        });
        continuation = response && response.continue && response.continue.cmcontinue || null;
        if (continuation) return next();
        return subcategories.reduce(function (chain, subcategory) {
          return chain.then(function () { return collectCategoryMembers(subcategory, visited, pageMap, depth + 1); });
        }, Promise.resolve());
      });
    }
    return next();
  }

  function fetchPageBatch(pageIds) {
    return apiGet({
      action: 'query',
      pageids: pageIds.join('|'),
      prop: 'revisions',
      rvprop: 'content',
      rvslots: 'main',
      maxage: 0, smaxage: 0, formatversion: 2
    }).then(function (response) {
      var pages = response && response.query && response.query.pages || [];
      if (!Array.isArray(pages)) pages = Object.keys(pages).map(function (key) { return pages[key]; });
      return pages;
    });
  }

  function fetchAllQuestCards() {
    var pageMap = {}, visited = {};
    return collectCategoryMembers(CONFIG.category, visited, pageMap, 0).then(function () {
      var ids = Object.keys(pageMap), batches = [];
      for (var i = 0; i < ids.length; i += CONFIG.pageBatch) batches.push(ids.slice(i, i + CONFIG.pageBatch));
      return batches.reduce(function (chain, batch) {
        return chain.then(function (collected) {
          return fetchPageBatch(batch).then(function (pages) { return collected.concat(pages); });
        });
      }, Promise.resolve([]));
    }).then(function (pages) {
      var records = [];
      pages.forEach(function (page) {
        var quest = parsePage(page);
        if (quest && quest.pageTitle) records.push(quest);
      });
      return records;
    });
  }

  function loadDatabase(force) {
    if (!force && memoryData) return Promise.resolve(memoryData);
    if (pendingLoad) return pendingLoad;
    if (!force) {
      var cached = readCache();
      if (cached) { memoryData = cached; return Promise.resolve(cached); }
    }
    pendingLoad = fetchAllQuestCards().then(function (quests) {
      memoryData = quests;
      writeCache(quests);
      pendingLoad = null;
      return quests;
    }).catch(function (error) {
      pendingLoad = null;
      throw error;
    });
    return pendingLoad;
  }

  function resolveLinks(raw, index) {
    return extractTargets(raw).filter(function (title) { return !isCategoryTitle(title); }).map(function (title) {
      return index[normalizeQuestTitle(title)] || index[normalizeTitle(title)] || null;
    }).filter(Boolean);
  }

  function buildGraph(allQuests, npcName, selectedQuests) {
    var quests = Array.isArray(selectedQuests) ? selectedQuests.slice() : allQuests.filter(function (quest) {
      return quest.giverTargets.some(function (giver) {
        return !isCategoryTitle(giver) && matchesNpcGiver(giver, npcName);
      });
    });
    var index = {};
    (allQuests || []).concat(quests).forEach(function (quest) {
      if (!quest) return;
      index[normalizeQuestTitle(quest.pageTitle)] = quest;
      index[normalizeQuestTitle(quest.title)] = quest;
      index[normalizeTitle(quest.pageTitle)] = quest;
      index[normalizeTitle(quest.title)] = quest;
    });
    var unique = {}, deduped = [];
    quests.forEach(function (quest) {
      var key = normalizeQuestTitle(quest.pageTitle || quest.title);
      if (!key || unique[key]) return;
      unique[key] = true;
      deduped.push(quest);
    });
    quests = deduped;
    var included = {}, stableIndex = {};
    quests.forEach(function (quest, index) { var key = normalizeQuestTitle(quest.pageTitle || quest.title); included[key] = quest; stableIndex[key] = index; });
    var edges = [], seen = {};
    function addEdge(from, to, type) {
      if (!from || !to || from === to) return;
      var fromKey = normalizeQuestTitle(from.pageTitle || from.title), toKey = normalizeQuestTitle(to.pageTitle || to.title);
      if (!included[fromKey] || !included[toKey]) return;
      var direct = type + '|' + fromKey + '|' + toKey;
      var reverse = type + '|' + toKey + '|' + fromKey;
      if (seen[direct] || seen[reverse]) return;
      seen[direct] = true;
      edges.push({ from: fromKey, to: toKey, type: type });
    }
    quests.forEach(function (quest) {
      resolveLinks(quest.previousRaw, index).forEach(function (previous) { addEdge(previous, quest, 'sequence'); });
      resolveLinks(quest.nextRaw, index).forEach(function (next) { addEdge(quest, next, 'sequence'); });
      resolveLinks(quest.parentRaw, index).forEach(function (parent) { addEdge(parent, quest, 'relation'); });
      resolveLinks(quest.childRaw, index).forEach(function (child) { addEdge(quest, child, 'relation'); });
    });
    var indegree = {}, outgoing = {};
    quests.forEach(function (quest) { var key = normalizeQuestTitle(quest.pageTitle || quest.title); indegree[key] = 0; outgoing[key] = []; });
    edges.filter(function (edge) { return edge.type === 'sequence'; }).forEach(function (edge) {
      if (!outgoing[edge.from] || indegree[edge.to] === undefined) return;
      outgoing[edge.from].push(edge.to);
      indegree[edge.to]++;
    });
    var queue = quests.filter(function (quest) { return indegree[normalizeQuestTitle(quest.pageTitle || quest.title)] === 0; });
    function stableSort(a, b) { return stableIndex[normalizeQuestTitle(a.pageTitle || a.title)] - stableIndex[normalizeQuestTitle(b.pageTitle || b.title)]; }
    queue.sort(stableSort);
    var ordered = [];
    while (queue.length) {
      var current = queue.shift(), currentKey = normalizeQuestTitle(current.pageTitle || current.title);
      ordered.push(current);
      outgoing[currentKey].forEach(function (nextKey) {
        indegree[nextKey]--;
        if (indegree[nextKey] === 0) {
          queue.push(included[nextKey]);
          queue.sort(stableSort);
        }
      });
    }
    var used = {};
    ordered.forEach(function (quest) { used[normalizeQuestTitle(quest.pageTitle || quest.title)] = true; });
    quests.filter(function (quest) { return !used[normalizeQuestTitle(quest.pageTitle || quest.title)]; })
      .sort(stableSort)
      .forEach(function (quest) { ordered.push(quest); });
    return { quests: ordered, edges: edges };
  }

  function findQuestForNpcEntry(entry, records) {
    var candidates = [entry && entry.pageTarget, entry && entry.title].filter(Boolean);
    for (var i = 0; i < candidates.length; i++) {
      var key = normalizeQuestTitle(candidates[i]);
      var found = (records || []).find(function (quest) {
        return normalizeQuestTitle(quest.pageTitle) === key || normalizeQuestTitle(quest.title) === key;
      });
      if (found) return found;
    }
    var bases = candidates.map(questTitleBase).filter(Boolean);
    for (var j = 0; j < bases.length; j++) {
      var matches = (records || []).filter(function (quest) {
        return questTitleBase(quest.pageTitle) === bases[j] || questTitleBase(quest.title) === bases[j];
      });
      if (matches.length) {
        var context = mapContextTitles();
        if (context.length > 1 || context.length === 1) {
          var preferred = matches.find(function (quest) {
            var title = normalizeTitle(quest.pageTitle);
            return context.some(function (ctx) { return title.indexOf(normalizeTitle(ctx)) >= 0; });
          });
          if (preferred) return preferred;
        }
        return matches[0];
      }
    }
    return null;
  }

  function fallbackNpcQuest(entry, pageTitle) {
    return {
      pageTitle: pageTitle || entry.pageTarget || entry.title,
      title: entry.title || pageTitle || entry.pageTarget || 'Задание',
      image: 'No_img.png', addon: '', category: 'Задание',
      giverRaw: '', giverTargets: [], location: '', place: '', reward: '',
      rewardItems: [], rewardMoney: [], rewardRaw: '', rewardSectionPresent: false,
      description: '', goal: entry.description || '',
      deadline: '', conditions: entry.description || '', cancel: '', fail: '',
      parentRaw: '', previousRaw: '', nextRaw: '', childRaw: '',
      npcEntryIcon: entry.icon || '',
      npcEntryDescription: entry.description || '',
      npcEntryRawTemplate: entry.rawTemplate || '',
      isNpcEntryFallback: true
    };
  }

  function uniqueQuestRecords(records) {
    var seen = {}, out = [];
    (records || []).forEach(function (quest) {
      var key = normalizeQuestTitle(quest && (quest.pageTitle || quest.title));
      if (!key || seen[key]) return;
      seen[key] = true;
      out.push(quest);
    });
    return out;
  }

  function buildProfileQuestData(npcName, profile, force) {
    var hint = npcPageHintFromMap(npcName);
    var cacheKey = normalizeTitle(npcName) + '|' + normalizeTitle(hint);
    if (!force && profileDataCache[cacheKey] && Date.now() - profileDataCache[cacheKey].savedAt < CONFIG.npcPageCacheTtl) {
      return Promise.resolve(profileDataCache[cacheKey].value);
    }
    if (profileDataPending[cacheKey]) {
      if (!force) return profileDataPending[cacheKey];
      // If the counter preload is still running, wait for it and then perform
      // a genuinely fresh read for the explicit quest-tab open.
      return profileDataPending[cacheKey].catch(function () { return null; }).then(function () {
        return buildProfileQuestData(npcName, profile, true);
      });
    }

    var task = Promise.all([loadDatabase(!!force), loadNpcPageData(npcName, !!force)]).then(function (results) {
      var categoryQuests = results[0] || [];
      var npcPage = results[1] || { issued: [], involved: [] };
      var requestedEntries = (npcPage.issued || []).concat(npcPage.involved || []);
      var missingTitles = requestedEntries.filter(function (entry) {
        return !findQuestForNpcEntry(entry, categoryQuests);
      }).map(function (entry) { return entry.pageTarget || entry.title; });

      return fetchQuestPagesByTitles(missingTitles).catch(function () { return []; }).then(function (extraPages) {
        var extraQuests = [], pageByTitle = {};
        extraPages.forEach(function (item) {
          var page = item.page;
          if (!page || page.missing) return;
          var key = normalizeQuestTitle(page.title);
          pageByTitle[key] = page.title;
          if (item.quest) extraQuests.push(item.quest);
        });
        var allQuests = categoryQuests.concat(extraQuests);

        function resolveEntries(entries) {
          return (entries || []).map(function (entry) {
            var found = findQuestForNpcEntry(entry, allQuests);
            if (found) {
              var linked = Object.assign({}, found);
              linked.npcEntryIcon = entry.icon || '';
              linked.npcEntryDescription = entry.description || '';
              linked.npcEntryRawTemplate = entry.rawTemplate || '';
              return linked;
            }
            var pageTitle = pageByTitle[normalizeQuestTitle(entry.pageTarget)] || pageByTitle[normalizeQuestTitle(entry.title)] || '';
            return fallbackNpcQuest(entry, pageTitle);
          });
        }

        var issuedFromNpcPage = resolveEntries(npcPage.issued);
        var issuedFromQuestCards = allQuests.filter(function (quest) {
          return quest.giverTargets.some(function (giver) {
            return !isCategoryTitle(giver) && matchesNpcGiver(giver, npcName);
          });
        });
        var issued = uniqueQuestRecords(issuedFromNpcPage.concat(issuedFromQuestCards));
        var issuedKeys = {};
        issued.forEach(function (quest) { issuedKeys[normalizeQuestTitle(quest.pageTitle || quest.title)] = true; });
        var involved = uniqueQuestRecords(resolveEntries(npcPage.involved)).filter(function (quest) {
          return !issuedKeys[normalizeQuestTitle(quest.pageTitle || quest.title)];
        });

        var issuedGraph = buildGraph(allQuests.concat(issued), npcName, issued);
        var involvedGraph = buildGraph(allQuests.concat(involved), npcName, involved);
        var uniqueCount = {};
        issued.concat(involved).forEach(function (quest) { uniqueCount[normalizeQuestTitle(quest.pageTitle || quest.title)] = true; });
        return {
          npcName: npcName,
          npcPageTitle: npcPage.pageTitle || '',
          issued: issuedGraph,
          involved: involvedGraph,
          count: Object.keys(uniqueCount).length
        };
      });
    }).then(function (value) {
      profileDataCache[cacheKey] = { savedAt: Date.now(), value: value };
      delete profileDataPending[cacheKey];
      return value;
    }).catch(function (error) {
      delete profileDataPending[cacheKey];
      throw error;
    });
    profileDataPending[cacheKey] = task;
    return task;
  }

  var itemCatalogCache = null;
  var itemCatalogPending = null;
  var rewardDiagnostics = [];
  var npcIconCache = {};
  var npcIconPending = {};
  var questCoverImageCache = {};

  function normalizeItemName(value) {
    return String(value || '').toLocaleLowerCase('ru')
      .replace(/[ё]/g, 'е')
      .replace(/[«»„“”\"'`]/g, '')
      .replace(/[\u00a0\s]+/g, ' ')
      .trim();
  }

  function parseItemDataModule(source) {
    var byName = {}, records = {}, re = /data\[['"]([^'"]+)['"]\]\s*=\s*\{/g, match;
    function unquote(value) {
      return String(value || '').replace(/\\n/g, ' ').replace(/\\'/g, "'").replace(/\\\"/g, '"').trim();
    }
    function stringField(block, key) {
      var rx = new RegExp("(?:^|[,\\n])\\s*" + key + "\\s*=\\s*([\"\'])(.*?)\\1", "s");
      var found = rx.exec(block);
      return found ? unquote(found[2]) : '';
    }
    function listField(block, key) {
      var rx = new RegExp('(?:^|\\n)\\s*' + key + '\\s*=\\s*\\{([\\s\\S]*?)\\}', 'm');
      var found = rx.exec(block);
      if (!found) return [];
      var values = [], itemRx = /['"]((?:\\.|[^'"\\])*)['"]/g, itemMatch;
      while ((itemMatch = itemRx.exec(found[1]))) values.push(unquote(itemMatch[1]));
      return values;
    }
    while ((match = re.exec(source))) {
      var start = re.lastIndex, depth = 1, quote = '', escaped = false, i = start;
      for (; i < source.length && depth; i++) {
        var ch = source[i];
        if (quote) {
          if (escaped) escaped = false;
          else if (ch === '\\') escaped = true;
          else if (ch === quote) quote = '';
          continue;
        }
        if (ch === "'" || ch === '"') { quote = ch; continue; }
        if (ch === '{') depth++;
        else if (ch === '}') depth--;
      }
      if (depth !== 0) break;
      var block = source.slice(start, i - 1), id = match[1];
      var record = {
        id: id,
        name: stringField(block, 'name'),
        icon_file: stringField(block, 'icon_file') || stringField(block, 'icon'),
        aliases: listField(block, 'aliases'),
        link: stringField(block, 'link'),
        category: stringField(block, 'category')
      };
      records[id] = record;
      var names = [record.name, record.link].concat(record.aliases || []);
      names.forEach(function (name) {
        var key = normalizeItemName(name);
        if (!key) return;
        if (!byName[key]) byName[key] = [];
        if (byName[key].indexOf(record) < 0) byName[key].push(record);
      });
      re.lastIndex = i;
    }
    return { byName: byName, byId: records, count: Object.keys(records).length };
  }

  function loadItemCatalog() {
    if (itemCatalogCache) return Promise.resolve(itemCatalogCache);
    if (itemCatalogPending) return itemCatalogPending;
    itemCatalogPending = apiGet({
      action: 'query', prop: 'revisions', titles: 'Module:Item/data',
      rvprop: 'content', rvslots: 'main', formatversion: 2
    }).then(function (response) {
      var pages = response && response.query && response.query.pages || [];
      if (!Array.isArray(pages)) pages = Object.keys(pages).map(function (key) { return pages[key]; });
      var page = pages.find(function (item) { return item && !item.missing; });
      var source = page && getPageContent(page);
      if (typeof source !== 'string' || !source) throw new Error('Не удалось прочитать Module:Item/data');
      itemCatalogCache = parseItemDataModule(source);
      itemCatalogPending = null;
      return itemCatalogCache;
    }).catch(function (error) {
      itemCatalogPending = null;
      throw error;
    });
    return itemCatalogPending;
  }

  function resolveRewardItems(quests, catalog) {
    rewardDiagnostics = [];
    (quests || []).forEach(function (quest) {
      quest.rewardItemsResolved = (quest.rewardItems || []).map(function (entry) {
        var key = normalizeItemName(entry.name), matches = catalog.byName[key] || [];
        if (matches.length === 1) {
          return { name: entry.name, quantity: entry.quantity, id: matches[0].id, icon: matches[0].icon_file || '' };
        }
        rewardDiagnostics.push({ quest: quest.title, item: entry.name, status: matches.length ? 'ambiguous' : 'not_found', candidates: matches.map(function (item) { return item.id; }) });
        return { name: entry.name, quantity: entry.quantity, id: '', icon: '', unresolved: true, ambiguous: matches.length > 1 };
      });
    });
  }

  function extractRenderedTemplateImage(html) {
    var parsed = new DOMParser().parseFromString(String(html || ''), 'text/html');
    var image = parsed.querySelector('img');
    if (image) {
      var source = image.getAttribute('src') || image.getAttribute('data-src') || image.getAttribute('data-original') || '';
      if (!source && image.getAttribute('srcset')) source = image.getAttribute('srcset').split(',')[0].trim().split(/\\s+/)[0];
      if (source) return source;
    }
    var styled = parsed.querySelector('[style*="background-image"]');
    if (styled) {
      var style = styled.getAttribute('style') || '', found = style.match(/url\\([\"']?([^\"')]+)[\"']?\\)/i);
      if (found) return found[1];
    }
    return '';
  }

  function resolveNpcTemplateIcon(quest, npcPageTitle) {
    var raw = String(quest.npcEntryRawTemplate || '').trim();
    if (!raw) return Promise.resolve('');
    if (npcIconCache[raw]) return Promise.resolve(npcIconCache[raw]);
    if (npcIconPending[raw]) return npcIconPending[raw];
    // If the parameter itself is a concrete file or URL, no template render is needed.
    var direct = String(quest.npcEntryIcon || '').trim();
    if (/^(?:https?:|\/|Файл:|File:|Image:|Изображение:)/i.test(direct) || /\.(?:png|jpe?g|webp|gif|svg)$/i.test(direct)) {
      npcIconCache[raw] = fileUrl(direct);
      return Promise.resolve(npcIconCache[raw]);
    }
    npcIconPending[raw] = apiGet({
      action: 'parse', text: raw, contentmodel: 'wikitext', title: npcPageTitle || 'Заглавная страница',
      prop: 'text', formatversion: 2
    }).then(function (response) {
      var html = response && response.parse && response.parse.text || '';
      var image = extractRenderedTemplateImage(html);
      if (image && !/^data:/i.test(image)) {
        if (/^\/\//.test(image)) image = window.location.protocol + image;
        else if (image.charAt(0) === '/') image = window.location.origin + image;
        else if (!/^https?:/i.test(image)) image = fileUrl(image);
      }
      npcIconCache[raw] = image || '';
      delete npcIconPending[raw];
      return npcIconCache[raw];
    }).catch(function () {
      delete npcIconPending[raw];
      npcIconCache[raw] = '';
      return '';
    });
    return npcIconPending[raw];
  }

  function questCoverSource(quest) {
    // previewImage is the dedicated large tile cover; image is only a legacy fallback.
    var preview = String(quest && quest.previewImage || '').trim();
    if (hasRealImage(preview)) return preview;
    var image = String(quest && quest.image || '').trim();
    return hasRealImage(image) ? image : '';
  }

  function resolveQuestCoverImages(quests) {
    var files = [], seen = {};
    (quests || []).forEach(function (quest) {
      var raw = questCoverSource(quest);
      if (!raw || /^(?:https?:|data:image:|\/)/i.test(raw) || !hasRealImage(raw)) return;
      var title = raw.replace(/^(?:Файл|File|Image|Изображение):/i, '').replace(/_/g, ' ').trim();
      var key = normalizeTitle(title);
      if (key && !seen[key]) { seen[key] = true; files.push({ key: key, title: title }); }
    });
    if (!files.length) return Promise.resolve(quests);
    // Always revalidate file metadata when the quest tab is opened. The filename
    // can remain the same while its contents are replaced, so a permanent in-memory
    // URL cache would keep showing the previous thumbnail revision.
    var request = apiGet({
      action: 'query', titles: files.map(function (file) { return 'File:' + file.title; }).join('|'),
      prop: 'imageinfo', iiprop: 'url|timestamp', iiurlwidth: 1200,
      maxage: 0, smaxage: 0, formatversion: 2
    }).then(function (response) {
      var pages = response && response.query && response.query.pages || [];
      if (!Array.isArray(pages)) pages = Object.keys(pages).map(function (key) { return pages[key]; });
      var refreshed = {};
      pages.forEach(function (page) {
        var info = page && page.imageinfo && page.imageinfo[0];
        if (!info) return;
        var key = normalizeTitle(String(page.title || '').replace(/^(?:Файл|File):/i, ''));
        var url = info.thumburl || info.url || '';
        if (!url) return;
        var stamp = info.timestamp ? new Date(info.timestamp).getTime() : Date.now();
        url += (url.indexOf('?') >= 0 ? '&' : '?') + 'xqv=' + encodeURIComponent(String(stamp));
        refreshed[key] = url;
      });
      files.forEach(function (file) {
        if (refreshed[file.key]) questCoverImageCache[file.key] = refreshed[file.key];
        else delete questCoverImageCache[file.key];
      });
    }).catch(function (error) {
      // Do not retain an old revision URL after a failed revalidation.
      files.forEach(function (file) { delete questCoverImageCache[file.key]; });
      if (window.console && console.warn) console.warn('[XRMPE QuestChain] Cover image metadata failed:', error);
    });
    return request.then(function () {
      (quests || []).forEach(function (quest) {
        var raw = questCoverSource(quest);
        if (!raw || /^(?:https?:|data:image:|\/)/i.test(raw) || !hasRealImage(raw)) {
          quest.coverUrl = raw && /^(?:https?:|data:image:|\/)/i.test(raw) ? raw : '';
          return;
        }
        var title = raw.replace(/^(?:Файл|File|Image|Изображение):/i, '').replace(/_/g, ' ').trim();
        if (questCoverImageCache[normalizeTitle(title)]) {
          quest.coverUrl = questCoverImageCache[normalizeTitle(title)];
        } else {
          var fallbackUrl = fileUrl(raw);
          quest.coverUrl = fallbackUrl + (fallbackUrl.indexOf('?') >= 0 ? '&' : '?') + 'xqfallback=' + Date.now();
        }
      });
      return quests;
    });
  }

  function prepareQuestVisualData(data) {
    var quests = [];
    [data.issued.quests, data.involved.quests].forEach(function (list) {
      (list || []).forEach(function (quest) { if (quests.indexOf(quest) < 0) quests.push(quest); });
    });
    var needsItemCatalog = quests.some(function (quest) { return Array.isArray(quest.rewardItems) && quest.rewardItems.length; });
    var tasks = [resolveQuestCoverImages(quests)];
    if (needsItemCatalog) {
      tasks.push(loadItemCatalog().then(function (catalog) { resolveRewardItems(quests, catalog); }).catch(function (error) {
        rewardDiagnostics.push({ status: 'catalog_error', message: String(error && error.message || error) });
        quests.forEach(function (quest) {
          quest.rewardItemsResolved = (quest.rewardItems || []).map(function (entry) {
            return { name: entry.name, quantity: entry.quantity, unresolved: true, icon: '' };
          });
        });
      }));
    } else {
      quests.forEach(function (quest) { quest.rewardItemsResolved = []; });
    }
    quests.forEach(function (quest) {
      if (quest.npcEntryRawTemplate) {
        tasks.push(resolveNpcTemplateIcon(quest, data.npcPageTitle).then(function (url) { quest.npcEntryIconUrl = url; }));
      }
    });
    return Promise.all(tasks).then(function () { return data; });
  }

  function wikiUrl(title) {
    if (window.mw && mw.util && mw.util.getUrl) return mw.util.getUrl(title);
    return '/wiki/' + encodeURIComponent(String(title || '').replace(/ /g, '_'));
  }

  function fileUrl(file) {
    var value = String(file || '').trim();
    if (!value) return '';
    if (/^(?:https?:|data:image\/|\/)/i.test(value)) return value;
    value = value.replace(/^(?:Файл|File|Image|Изображение):/i, '').replace(/ /g, '_');
    if (window.mw && mw.util && mw.util.getUrl) return mw.util.getUrl('Special:FilePath/' + value);
    return '/wiki/Special:FilePath/' + encodeURIComponent(value);
  }

  function make(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function addText(parent, label, value, extraClass) {
    if (!value) return null;
    var row = make('div', 'xq-detail-row' + (extraClass ? ' ' + extraClass : ''));
    row.appendChild(make('span', 'xq-detail-label', label));
    row.appendChild(make('span', 'xq-detail-value', value));
    parent.appendChild(row);
    return row;
  }

  function hasRealImage(value) {
    var file = String(value || '').trim().replace(/^(?:Файл|File|Image|Изображение):/i, '');
    if (!file) return false;
    return !/^(?:no[_\s-]?img|no[_\s-]?image|placeholder|заглушка)(?:\.[a-z0-9]+)?$/i.test(file);
  }

  function questGlyph(category) {
    var value = String(category || '').toLowerCase();
    if (/сюжет|основн|main/.test(value)) return '⌖';
    if (/побоч|side/.test(value)) return '◇';
    if (/сигнал|signal/.test(value)) return '⌁';
    if (/событи|event/.test(value)) return '⚑';
    return '◈';
  }

  function appendQuestIcon(parent, quest, cardMode) {
    var iconRef = String(quest && quest.npcEntryIcon || '').trim();
    var iconIsFile = /^(?:https?:|\/|Файл:|File:|Image:|Изображение:)/i.test(iconRef) || /\.(?:png|jpe?g|webp|gif|svg)$/i.test(iconRef);
    var imageUrl = quest && (quest.npcEntryIconUrl || (iconIsFile ? fileUrl(iconRef) : ''));
    if (imageUrl) {
      var img = make('img', cardMode ? 'xq-card-icon-image' : 'xq-tooltip-quest-icon');
      img.src = imageUrl;
      img.alt = '';
      img.loading = 'lazy';
      img.onerror = function () { img.remove(); };
      parent.appendChild(img);
      return;
    }
    var ns = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('class', cardMode ? 'xq-card-icon' : 'xq-tooltip-quest-icon-fallback');
    svg.setAttribute('viewBox', '0 0 32 32');
    svg.setAttribute('aria-hidden', 'true');
    ['M8 4.5h11l5 5V27H8z','M19 4.5v5h5','M12 14h8','M12 18h8','M12 22h5'].forEach(function (d) {
      var path = document.createElementNS(ns, 'path');
      path.setAttribute('d', d); path.setAttribute('fill', 'none'); path.setAttribute('stroke', 'currentColor');
      path.setAttribute('stroke-width', '1.45'); path.setAttribute('stroke-linecap', 'round'); path.setAttribute('stroke-linejoin', 'round');
      svg.appendChild(path);
    });
    parent.appendChild(svg);
  }

  var floatingTooltip = null;
  var tooltipOwner = null;
  function ensureFloatingTooltip() {
    if (floatingTooltip && floatingTooltip.isConnected) return floatingTooltip;
    floatingTooltip = make('div', 'xq-floating-tooltip');
    floatingTooltip.id = 'xrmpe-questchain-floating-tooltip';
    floatingTooltip.setAttribute('role', 'tooltip');
    floatingTooltip.setAttribute('aria-hidden', 'true');
    document.body.appendChild(floatingTooltip);
    return floatingTooltip;
  }

  function appendRewardBlock(parent, quest) {
    var items = quest.rewardItemsResolved || [];
    var money = quest.rewardMoney || [];
    if (!items.length && !money.length) return;
    var section = make('section', 'xq-tooltip-rewards');
    section.appendChild(make('div', 'xq-tooltip-section-title', 'НАГРАДА'));
    if (items.length) {
      var grid = make('div', 'xq-tooltip-reward-grid');
      items.forEach(function (item) {
        var cell = make('div', 'xq-tooltip-reward-item' + (item.unresolved ? ' is-unresolved' : ''));
        var imageWrap = make('span', 'xq-tooltip-reward-image-wrap');
        if (item.icon) {
          var image = make('img', 'xq-tooltip-reward-image');
          image.src = fileUrl(item.icon); image.alt = item.name; image.loading = 'lazy';
          image.onerror = function () { image.remove(); imageWrap.classList.add('is-empty'); };
          imageWrap.appendChild(image);
        } else {
          imageWrap.classList.add('is-empty');
          imageWrap.appendChild(make('span', 'xq-tooltip-reward-placeholder', '◇'));
        }
        cell.appendChild(imageWrap);
        cell.appendChild(make('span', 'xq-tooltip-reward-name', item.name));
        cell.appendChild(make('span', 'xq-tooltip-reward-quantity', '×' + String(item.quantity || 1)));
        grid.appendChild(cell);
      });
      section.appendChild(grid);
    }
    if (money.length) {
      var moneyWrap = make('div', 'xq-tooltip-money-list');
      money.forEach(function (entry) {
        var amount = Number(entry.amount);
        var formatted = isFinite(amount) ? amount.toLocaleString('ru-RU') : String(entry.amount);
        var row = make('div', 'xq-tooltip-money');
        row.appendChild(make('span', 'xq-tooltip-money-label', 'ДЕНЕЖНАЯ НАГРАДА'));
        row.appendChild(make('strong', 'xq-tooltip-money-value', formatted + ' ' + entry.currency));
        moneyWrap.appendChild(row);
      });
      section.appendChild(moneyWrap);
    }
    parent.appendChild(section);
  }

  function buildFloatingTooltip(quest) {
    var tip = ensureFloatingTooltip();
    tip.innerHTML = '';
    var head = make('div', 'xq-tooltip-head');
    var iconWrap = make('div', 'xq-tooltip-icon-wrap');
    appendQuestIcon(iconWrap, quest, false);
    head.appendChild(iconWrap);
    var headText = make('div', 'xq-tooltip-head-text');
    headText.appendChild(make('strong', 'xq-tooltip-title', quest.title || 'Задание'));
    var objective = quest.conditions || (quest.isNpcEntryFallback ? quest.npcEntryDescription : '');
    if (objective) {
      var objectiveLine = make('div', 'xq-tooltip-objective');
      objectiveLine.appendChild(make('span', 'xq-tooltip-objective-label', 'Цель:'));
      objectiveLine.appendChild(make('span', 'xq-tooltip-objective-text', objective));
      headText.appendChild(objectiveLine);
    }
    head.appendChild(headText);
    tip.appendChild(head);

    var description = quest.description || '';
    if (description && description !== objective) {
      var descriptionBlock = make('section', 'xq-tooltip-description-block');
      descriptionBlock.appendChild(make('div', 'xq-tooltip-section-title', 'ОПИСАНИЕ'));
      descriptionBlock.appendChild(make('div', 'xq-tooltip-description', description));
      tip.appendChild(descriptionBlock);
    }

    var hasRewards = (quest.rewardItemsResolved && quest.rewardItemsResolved.length) || (quest.rewardMoney && quest.rewardMoney.length);

    var mainInfo = make('section', 'xq-tooltip-info-section xq-tooltip-info-section--main');
    var mainDetails = make('div', 'xq-tooltip-details');
    addText(mainDetails, 'КАТЕГОРИЯ', quest.category);
    addText(mainDetails, 'ЛОКАЦИЯ', quest.location);
    addText(mainDetails, 'МЕСТО ДЕЙСТВИЯ', quest.place);
    addText(mainDetails, 'СРОК ВЫПОЛНЕНИЯ', quest.deadline);
    if (mainDetails.childNodes.length) {
      mainInfo.appendChild(make('div', 'xq-tooltip-section-title xq-tooltip-section-title--center', 'ОСНОВНАЯ ИНФОРМАЦИЯ'));
      mainInfo.appendChild(mainDetails);
      if (hasRewards || description) tip.appendChild(make('div', 'xq-tooltip-divider'));
      tip.appendChild(mainInfo);
    }

    var conditions = make('section', 'xq-tooltip-info-section xq-tooltip-info-section--conditions');
    var conditionDetails = make('div', 'xq-tooltip-details');
    addText(conditionDetails, 'УСЛОВИЯ ПОЛУЧЕНИЯ', quest.acquisition);
    addText(conditionDetails, 'УСЛОВИЯ ВЫПОЛНЕНИЯ', quest.conditions);
    addText(conditionDetails, 'УСЛОВИЯ ОТМЕНЫ', quest.cancel);
    addText(conditionDetails, 'УСЛОВИЯ ПРОВАЛА', quest.fail);
    if (conditionDetails.childNodes.length) {
      conditions.appendChild(make('div', 'xq-tooltip-section-title xq-tooltip-section-title--center', 'УСЛОВИЯ'));
      conditions.appendChild(conditionDetails);
      if (mainDetails.childNodes.length) tip.appendChild(make('div', 'xq-tooltip-divider xq-tooltip-divider--section'));
      else if (hasRewards || description) tip.appendChild(make('div', 'xq-tooltip-divider'));
      tip.appendChild(conditions);
    }

    /* Rewards follow both information sections, keeping the requested order:
       main information -> conditions -> reward. */
    if (hasRewards) {
      tip.appendChild(make('div', 'xq-tooltip-divider xq-tooltip-divider--section'));
      appendRewardBlock(tip, quest);
    } else if (quest.reward) {
      tip.appendChild(make('div', 'xq-tooltip-divider xq-tooltip-divider--section'));
      var rewardDetails = make('div', 'xq-tooltip-details');
      addText(rewardDetails, 'НАГРАДА', quest.reward, 'xq-detail-row--reward');
      var rewardSection = make('section', 'xq-tooltip-info-section xq-tooltip-info-section--reward');
      rewardSection.appendChild(make('div', 'xq-tooltip-section-title xq-tooltip-section-title--center', 'НАГРАДА'));
      rewardSection.appendChild(rewardDetails);
      tip.appendChild(rewardSection);
    }
    tip.setAttribute('aria-hidden', 'false');
    return tip;
  }

  function positionFloatingTooltip(tip, card) {
    var rect = card.getBoundingClientRect();
    var gap = 12, margin = 10;
    tip.style.left = '0px'; tip.style.top = '0px'; tip.classList.add('is-visible');
    var tipRect = tip.getBoundingClientRect();
    var width = tipRect.width, height = tipRect.height;
    var left = rect.right + gap;
    if (left + width > window.innerWidth - margin) left = rect.left - width - gap;
    left = Math.max(margin, Math.min(window.innerWidth - width - margin, left));
    var top = rect.top + Math.min(20, rect.height * .12);
    top = Math.max(margin, Math.min(window.innerHeight - height - margin, top));
    tip.style.left = Math.round(left) + 'px';
    tip.style.top = Math.round(top) + 'px';
  }

  function showQuestTooltip(quest, card) {
    tooltipOwner = card;
    var tip = buildFloatingTooltip(quest);
    positionFloatingTooltip(tip, card);
  }

  function hideQuestTooltip(card) {
    if (card && tooltipOwner && tooltipOwner !== card) return;
    tooltipOwner = null;
    if (floatingTooltip) {
      floatingTooltip.classList.remove('is-visible');
      floatingTooltip.setAttribute('aria-hidden', 'true');
    }
  }

  function cardNode(quest, number) {
    var key = normalizeQuestTitle(quest.pageTitle || quest.title);
    var coverSource = questCoverSource(quest);
    var link = make('a', 'xq-card' + (coverSource ? '' : ' is-placeholder'));
    link.href = wikiUrl(quest.pageTitle);
    link.target = '_blank';
    link.rel = 'noopener';
    link.dataset.xqKey = key;
    link.setAttribute('aria-label', 'Открыть задание «' + quest.title + '» на Wiki. Подробности доступны при наведении, фокусе или первом касании.');
    link.setAttribute('aria-describedby', 'xrmpe-questchain-floating-tooltip');

    if (coverSource) {
      var cover = make('img', 'xq-card-cover');
      cover.src = quest.coverUrl || fileUrl(coverSource); cover.alt = ''; cover.loading = 'lazy';
      cover.onerror = function () { link.classList.add('is-placeholder'); cover.remove(); };
      link.appendChild(cover);
    }
    link.appendChild(make('span', 'xq-card-shade'));
    if (!coverSource) {
      link.appendChild(make('span', 'xq-card-emblem', questGlyph(quest.category)));
    }
    var top = make('div', 'xq-card-top');
    appendQuestIcon(top, quest, true);
    top.appendChild(make('span', 'xq-card-number', String(number)));
    link.appendChild(top);

    var main = make('div', 'xq-card-main');
    var meta = make('span', 'xq-card-meta');
    meta.appendChild(make('span', 'xq-card-category', quest.category || 'Задание'));
    main.appendChild(meta);
    main.appendChild(make('strong', 'xq-card-title', quest.title));
    if (quest.location || quest.place) main.appendChild(make('span', 'xq-card-location', [quest.location, quest.place].filter(Boolean).join(' · ')));
    link.appendChild(main);
    return link;
  }

  function setGraphFocus(stage, nodes, key) {
    var connected = {};
    var paths = stage.querySelectorAll('.xq-edge');
    paths.forEach(function (path) {
      var from = path.getAttribute('data-from'), to = path.getAttribute('data-to');
      var active = from === key || to === key;
      path.classList.toggle('is-active', active);
      path.classList.toggle('is-muted', !active);
      if (active) { connected[from] = true; connected[to] = true; }
    });
    Object.keys(nodes).forEach(function (nodeKey) {
      var node = nodes[nodeKey];
      var related = nodeKey === key || !!connected[nodeKey];
      node.classList.toggle('is-related', related);
      node.classList.toggle('is-muted', !related);
    });
  }

  function clearGraphFocus(stage, nodes) {
    stage.querySelectorAll('.xq-edge').forEach(function (path) {
      path.classList.remove('is-active', 'is-muted');
    });
    Object.keys(nodes).forEach(function (key) {
      nodes[key].classList.remove('is-related', 'is-muted');
    });
  }

  function drawEdges(stage, nodes, edges) {
    var old = stage.querySelector('.xq-edge-layer');
    if (old) old.remove();
    var width = Math.max(stage.clientWidth, stage.scrollWidth);
    var height = Math.max(stage.clientHeight, stage.scrollHeight);
    if (!width || !height) return;

    var ns = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('class', 'xq-edge-layer');
    svg.setAttribute('viewBox', '0 0 ' + width + ' ' + height);
    svg.setAttribute('width', width);
    svg.setAttribute('height', height);
    svg.setAttribute('aria-hidden', 'true');

    var prefix = 'xq-arrow-' + (++edgeLayerSequence) + '-';
    var defs = document.createElementNS(ns, 'defs');
    [['sequence', '#8ebd72'], ['relation', '#c87973']].forEach(function (entry) {
      var marker = document.createElementNS(ns, 'marker');
      marker.setAttribute('id', prefix + entry[0]);
      marker.setAttribute('viewBox', '0 0 8 8');
      marker.setAttribute('refX', '6.3');
      marker.setAttribute('refY', '4');
      marker.setAttribute('markerWidth', '4.4');
      marker.setAttribute('markerHeight', '4.4');
      marker.setAttribute('orient', 'auto');
      var shape = document.createElementNS(ns, 'path');
      shape.setAttribute('d', 'M1 1 L6.2 4 L1 7');
      shape.setAttribute('fill', 'none');
      shape.setAttribute('stroke', entry[1]);
      shape.setAttribute('stroke-width', '1.25');
      shape.setAttribute('stroke-linecap', 'round');
      shape.setAttribute('stroke-linejoin', 'round');
      marker.appendChild(shape);
      defs.appendChild(marker);
    });
    svg.appendChild(defs);

    var stageRect = stage.getBoundingClientRect();
    edges.forEach(function (edge) {
      var source = nodes[edge.from], target = nodes[edge.to];
      if (!source || !target) return;
      var a = source.getBoundingClientRect(), b = target.getBoundingClientRect();
      var ax = a.left + a.width / 2 - stageRect.left;
      var ay = a.top + a.height / 2 - stageRect.top;
      var bx = b.left + b.width / 2 - stageRect.left;
      var by = b.top + b.height / 2 - stageRect.top;
      var dx = bx - ax, dy = by - ay;
      var horizontal = Math.abs(dx) > Math.abs(dy) * 1.15;
      var sx, sy, tx, ty, c, d;

      if (horizontal) {
        var directionX = dx >= 0 ? 1 : -1;
        sx = (directionX > 0 ? a.right : a.left) - stageRect.left;
        sy = ay;
        tx = (directionX > 0 ? b.left : b.right) - stageRect.left - directionX * 4;
        ty = by;
        c = Math.max(12, Math.min(42, Math.abs(tx - sx) * .48));
        d = 'M ' + sx + ' ' + sy + ' C ' + (sx + directionX * c) + ' ' + sy + ', ' + (tx - directionX * c) + ' ' + ty + ', ' + tx + ' ' + ty;
      } else {
        var directionY = dy >= 0 ? 1 : -1;
        sx = ax;
        sy = (directionY > 0 ? a.bottom : a.top) - stageRect.top;
        tx = bx;
        ty = (directionY > 0 ? b.top : b.bottom) - stageRect.top - directionY * 4;
        c = Math.max(12, Math.min(42, Math.abs(ty - sy) * .48));
        d = 'M ' + sx + ' ' + sy + ' C ' + sx + ' ' + (sy + directionY * c) + ', ' + tx + ' ' + (ty - directionY * c) + ', ' + tx + ' ' + ty;
      }

      var path = document.createElementNS(ns, 'path');
      path.setAttribute('d', d);
      path.setAttribute('class', 'xq-edge xq-edge--' + edge.type);
      path.setAttribute('marker-end', 'url(#' + prefix + edge.type + ')');
      path.setAttribute('data-from', edge.from);
      path.setAttribute('data-to', edge.to);
      path.setAttribute('stroke-linejoin', 'round');
      path.setAttribute('stroke-linecap', 'round');
      svg.appendChild(path);
    });
    stage.insertBefore(svg, stage.firstChild);
  }

  function renderGraphSection(view, label, graph, sectionKey) {
    var section = make('section', 'xq-role-section xq-role-section--' + sectionKey);
    var heading = make('div', 'xq-role-heading');
    heading.appendChild(make('h3', 'xq-role-title', label));
    heading.appendChild(make('span', 'xq-role-count', String(graph.quests.length)));
    section.appendChild(heading);

    if (!graph.quests.length) {
      section.appendChild(make('div', 'xq-empty', sectionKey === 'issued' ? 'Персонаж пока не выдаёт задания.' : 'Персонаж пока не фигурирует в других заданиях.'));
      view.appendChild(section);
      return;
    }

    var stage = make('div', 'xq-chain-stage');
    var list = make('div', 'xq-chain-list');
    var nodeElements = {};
    graph.quests.forEach(function (quest, index) {
      var key = normalizeQuestTitle(quest.pageTitle || quest.title);
      var wrap = make('div', 'xq-node-wrap');
      var node = cardNode(quest, index + 1);
      node.addEventListener('mouseenter', function () { setGraphFocus(stage, nodeElements, key); showQuestTooltip(quest, node); });
      node.addEventListener('mouseleave', function () { clearGraphFocus(stage, nodeElements); if (node.dataset.xqTouchPreview !== '1') hideQuestTooltip(node); });
      node.addEventListener('focus', function () { setGraphFocus(stage, nodeElements, key); showQuestTooltip(quest, node); });
      node.addEventListener('blur', function () { clearGraphFocus(stage, nodeElements); if (node.dataset.xqTouchPreview !== '1') hideQuestTooltip(node); });
      node.addEventListener('touchstart', function (event) {
        if (node.dataset.xqTouchPreview === '1') {
          node.dataset.xqTouchPreview = '';
          hideQuestTooltip(node);
          return;
        }
        event.preventDefault();
        document.querySelectorAll('.xq-card[data-xq-touch-preview="1"]').forEach(function (active) { active.dataset.xqTouchPreview = ''; });
        node.dataset.xqTouchPreview = '1';
        setGraphFocus(stage, nodeElements, key);
        showQuestTooltip(quest, node);
      }, { passive: false });
      wrap.appendChild(node);
      list.appendChild(wrap);
      nodeElements[key] = node;
    });
    stage.appendChild(list);
    section.appendChild(stage);
    view.appendChild(section);

    function redraw() { drawEdges(stage, nodeElements, graph.edges); }
    window.requestAnimationFrame(redraw);
    var observer = null;
    if (window.ResizeObserver) {
      observer = new ResizeObserver(function () { window.requestAnimationFrame(redraw); });
      observer.observe(stage);
      activeObservers.push(observer);
    }
    window.addEventListener('resize', redraw, { passive: true });
    var oldDispose = view.__xqDispose;
    view.__xqDispose = function () {
      if (oldDispose) oldDispose();
      hideQuestTooltip();
      try { if (observer) observer.disconnect(); } catch (error) {}
      window.removeEventListener('resize', redraw);
    };
  }

  function renderProfileSections(view, data) {
    view.innerHTML = '';
    renderGraphSection(view, 'ВЫДАЁТ', data.issued, 'issued');
    renderGraphSection(view, 'УЧАСТВУЕТ', data.involved, 'involved');
  }

  function showError(view, error) {
    view.innerHTML = '';
    var box = make('div', 'xq-error');
    box.appendChild(make('strong', '', 'Не удалось загрузить задания'));
    box.appendChild(make('span', '', String(error && error.message || error || 'Неизвестная ошибка')));
    var retry = make('button', 'xq-retry', 'ПОВТОРИТЬ ЗАГРУЗКУ');
    retry.type = 'button';
    retry.addEventListener('click', function () { handleQuestTab(view.closest('.xrmpe-trader2'), true); });
    box.appendChild(retry);
    view.appendChild(box);
  }

  function updateQuestCounter(profile, count) {
    if (!profile) return;
    var counter = profile.querySelector('.t2-nav-button[data-section="quests"] .t2-nav-count');
    var value = String(count);
    profile.setAttribute('data-xq-count-value', value);
    if (counter && counter.textContent !== value) counter.textContent = value;
  }

  function npcNameFromProfile(profile) {
    var node = profile && profile.querySelector('.t2-name');
    return String(node && node.textContent || '').replace(/[\s\u00a0]+/g, ' ').trim();
  }

  function prepareQuestView(panel) {
    var heading = null;
    Array.prototype.forEach.call(panel.children, function (child) {
      if (!heading && child.classList && child.classList.contains('t2-section-title--main')) heading = child;
    });
    if (!heading) heading = make('div', 't2-section-title t2-section-title--main', 'Задания и события');
    if (panel.__xqView && panel.__xqView.__xqDispose) panel.__xqView.__xqDispose();
    panel.innerHTML = '';
    panel.appendChild(heading);
    var view = make('div', 'xq-panel-content');
    panel.appendChild(view);
    panel.__xqView = view;
    return view;
  }

  function questTabIsOpen(profile) {
    if (!profile) return false;
    var panel = profile.querySelector('.t2-quest-panel');
    var button = profile.querySelector('.t2-nav-button[data-section="quests"]');
    return !!((panel && panel.classList.contains('is-visible')) || (button && button.classList.contains('is-active')));
  }

  function countProfileQuests(profile) {
    if (!profile || !profile.classList || !profile.classList.contains('xrmpe-trader2')) return;
    var npcName = npcNameFromProfile(profile);
    if (!npcName) return;
    var hint = npcPageHintFromMap(npcName);
    var identityKey = normalizeTitle(npcName) + '|' + normalizeTitle(hint);
    if (profile.getAttribute('data-xq-count-for') === identityKey) {
      updateQuestCounter(profile, profile.getAttribute('data-xq-count-value') || '0');
      return;
    }
    if (profile.getAttribute('data-xq-count-loading-for') === identityKey) return;

    profile.setAttribute('data-xq-count-loading-for', identityKey);
    updateQuestCounter(profile, '…');
    buildProfileQuestData(npcName, profile).then(function (data) {
      if ((normalizeTitle(npcNameFromProfile(profile)) + '|' + normalizeTitle(npcPageHintFromMap(npcNameFromProfile(profile)))) !== identityKey) return;
      updateQuestCounter(profile, data.count);
      profile.setAttribute('data-xq-count-for', identityKey);
      profile.removeAttribute('data-xq-count-loading-for');
      profile.removeAttribute('data-xq-count-error-for');
    }).catch(function (error) {
      if ((normalizeTitle(npcNameFromProfile(profile)) + '|' + normalizeTitle(npcPageHintFromMap(npcNameFromProfile(profile)))) !== identityKey) return;
      updateQuestCounter(profile, '—');
      profile.removeAttribute('data-xq-count-loading-for');
      profile.setAttribute('data-xq-count-error-for', identityKey);
      if (window.console && console.warn) console.warn('[XRMPE QuestChain] Counter preload failed:', error);
    });
  }

  function observeProfile(profile) {
    if (!profile) return;
    var questButton = profile.querySelector('.t2-nav-button[data-section="quests"]');
    if (questButton && questButton.getAttribute('data-xq-refresh-bound') !== '1') {
      questButton.setAttribute('data-xq-refresh-bound', '1');
      questButton.addEventListener('click', function () {
        profile.setAttribute('data-xq-refresh-requested', '1');
        window.setTimeout(function () {
          if (profile.getAttribute('data-xq-refresh-requested') === '1') {
            profile.removeAttribute('data-xq-refresh-requested');
            if (questTabIsOpen(profile)) handleQuestTab(profile, true);
          }
        }, 0);
      });
    }
    if (observedProfiles.has(profile)) {
      countProfileQuests(profile);
      return;
    }
    if (window.MutationObserver) {
      var lastIdentity = normalizeTitle(npcNameFromProfile(profile)) + '|' + normalizeTitle(npcPageHintFromMap(npcNameFromProfile(profile)));
      var observer = new MutationObserver(function () {
        var currentName = npcNameFromProfile(profile);
        var currentIdentity = normalizeTitle(currentName) + '|' + normalizeTitle(npcPageHintFromMap(currentName));
        if (currentName && currentIdentity !== lastIdentity) {
          lastIdentity = currentIdentity;
          profile.removeAttribute('data-xq-count-for');
          profile.removeAttribute('data-xq-count-loading-for');
          profile.removeAttribute('data-xq-count-error-for');
          profile.removeAttribute('data-xq-page-title');
          countProfileQuests(profile);
        }
        countProfileQuests(profile);
        var forceQuestRefresh = profile.getAttribute('data-xq-refresh-requested') === '1';
        if (forceQuestRefresh) profile.removeAttribute('data-xq-refresh-requested');
        if (questTabIsOpen(profile)) handleQuestTab(profile, forceQuestRefresh);
      });
      observer.observe(profile, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['class'] });
      observedProfiles.set(profile, observer);
    }
    countProfileQuests(profile);
    if (questTabIsOpen(profile)) handleQuestTab(profile, false);
  }

  function scanProfiles() {
    document.querySelectorAll('.xrmpe-trader2').forEach(observeProfile);
  }

  function installProfileObserver() {
    scanProfiles();
    if (!bodyObserver && window.MutationObserver && document.body) {
      bodyObserver = new MutationObserver(function () { scanProfiles(); });
      bodyObserver.observe(document.body, { childList: true, subtree: true });
    }
    if (window.mw && mw.hook) mw.hook('wikipage.content').add(scanProfiles);
  }

  function handleQuestTab(profile, force) {
    if (!profile || !profile.classList || !profile.classList.contains('xrmpe-trader2')) return;
    var panel = profile.querySelector('.t2-quest-panel');
    var npcName = npcNameFromProfile(profile);
    if (!panel || !npcName) return;
    var hint = npcPageHintFromMap(npcName);
    var identityKey = normalizeTitle(npcName) + '|' + normalizeTitle(hint);
    if (!force && panel.getAttribute('data-xq-loaded-for') === identityKey) return;

    var view = prepareQuestView(panel);
    panel.setAttribute('data-xq-loaded-for', identityKey);
    /* Keep the panel visually clean while data loads: no technical synchronization copy. */
    view.setAttribute('aria-busy', 'true');

    buildProfileQuestData(npcName, profile, !!force).then(function (data) {
      if ((normalizeTitle(npcNameFromProfile(profile)) + '|' + normalizeTitle(npcPageHintFromMap(npcNameFromProfile(profile)))) !== identityKey) return null;
      updateQuestCounter(profile, data.count);
      profile.setAttribute('data-xq-count-for', identityKey);
      profile.removeAttribute('data-xq-count-loading-for');
      profile.removeAttribute('data-xq-count-error-for');
      return prepareQuestVisualData(data);
    }).then(function (data) {
      if (!data) return;
      if ((normalizeTitle(npcNameFromProfile(profile)) + '|' + normalizeTitle(npcPageHintFromMap(npcNameFromProfile(profile)))) !== identityKey) return;
      view.removeAttribute('aria-busy');
      renderProfileSections(view, data);
    }).catch(function (error) {
      if ((normalizeTitle(npcNameFromProfile(profile)) + '|' + normalizeTitle(npcPageHintFromMap(npcNameFromProfile(profile)))) !== identityKey) return;
      view.removeAttribute('aria-busy');
      updateQuestCounter(profile, '—');
      profile.removeAttribute('data-xq-count-loading-for');
      profile.setAttribute('data-xq-count-error-for', identityKey);
      showError(view, error);
    });
  }

  document.addEventListener('touchstart', function (event) {
    var card = event.target && event.target.closest ? event.target.closest('.xq-card') : null;
    if (card) return;
    document.querySelectorAll('.xq-card[data-xq-touch-preview="1"]').forEach(function (active) { active.dataset.xqTouchPreview = ''; });
    hideQuestTooltip();
  }, { capture: true, passive: true });

  window.addEventListener('resize', function () {
    if (floatingTooltip && tooltipOwner && floatingTooltip.classList.contains('is-visible')) positionFloatingTooltip(floatingTooltip, tooltipOwner);
  }, { passive: true });
  window.addEventListener('scroll', function () {
    if (floatingTooltip && tooltipOwner && floatingTooltip.classList.contains('is-visible')) positionFloatingTooltip(floatingTooltip, tooltipOwner);
  }, true);

  document.addEventListener('click', function (event) {
    var button = event.target && event.target.closest ? event.target.closest('.xrmpe-trader2 .t2-nav-button[data-section="quests"]') : null;
    if (!button) return;
    var profile = button.closest('.xrmpe-trader2');
    // Capture + deferred check: works even if the popup is created after Common.js boot.
    window.setTimeout(function () { observeProfile(profile); if (questTabIsOpen(profile)) handleQuestTab(profile, false); }, 0);
  }, true);

  // Detect dynamically created/reused NPC profiles. Counts preload from both Wiki sources on profile open;
  // cards and connections are rendered only when «Задания» becomes active.
  installProfileObserver();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', installProfileObserver);

  // Public diagnostics / optional manual refresh, without starting a request on page load.
  window.XRMPEQuestChain = {
    version: '0.5.9',
    getDatabase: function () { return loadDatabase(false); },
    refresh: function (npcName) { return npcName ? buildProfileQuestData(npcName, null, true) : loadDatabase(true); },
    clearCache: function () { memoryData = null; profileDataCache = {}; npcPageCache = {}; itemCatalogCache = null; itemCatalogPending = null; npcIconCache = {}; npcIconPending = {}; questCoverImageCache = {}; rewardDiagnostics = []; try { window.localStorage.removeItem(CONFIG.cacheKey); } catch (error) {} },
    parseNpcPage: function (source, pageTitle) { return parseNpcQuestSections(source, pageTitle || ''); },
    parseRewardSection: function (source) { return parseQuestRewardSection(source, ''); },
    getRewardDiagnostics: function () { return rewardDiagnostics.slice(); }
  };
})(window, document);