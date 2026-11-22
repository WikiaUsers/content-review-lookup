mw.hook('wikipage.content').add(function () {
  const $calculators = $('.modifier-calculator');
  const $allCalculators = $('#modifier-calculator').length
    ? $calculators.add('#modifier-calculator')
    : $calculators;

  $allCalculators.each(function () {
    initializeCalculator($(this));
  });
});

function safeHref(url) {
  if (!url || typeof url !== 'string') return null;
  const trimmed = url.trim();
  if (/^https?:\/\//i.test(trimmed) || (trimmed.startsWith('/') && !trimmed.startsWith('//'))) {
    return trimmed;
  }
  return null;
}

function initializeCalculator($el) {
  const pageTitle    = $el.data('title')          || null;
  const pageLink     = $el.data('link')           || null;
  const allowMods    = $el.data('allow-mods')     || null;
  const allowCats    = $el.data('allow-cats')     || null;
  const allowModsArr = allowMods ? allowMods.split(',').map(s => s.trim()) : null;
  const allowCatsArr = allowCats ? allowCats.split(',').map(s => s.trim()) : null;
  const fullCalcLink = $el.data('full-calc-link') || null;
  const pageDomain   = $el.data('domain')         || null;
  const pageKeyword  = $el.data('keyword')        || null;

  $.get(mw.util.wikiScript('api'), {
    action: 'expandtemplates',
    text: '{{#invoke:ModifierData|getData}}',
    prop: 'wikitext',
    format: 'json'
  }).done(function (response) {
    let DATA;
    try {
      const rawText = response && response.expandtemplates && response.expandtemplates.wikitext;
      DATA = JSON.parse(rawText);
      if (!DATA || typeof DATA !== 'object' || Array.isArray(DATA)) {
        throw new Error('Invalid modifier data root');
      }
    } catch (e) {
      $el.text('Error loading modifier data.').css('color', 'red');
      return;
    }

    if (pageDomain) {
      const allowedDomains = pageDomain.split(',').map(d => d.trim());
      const domainFiltered = {};
      Object.keys(DATA).forEach(k => {
        if (DATA[k] && allowedDomains.indexOf(DATA[k].tag) !== -1) {
          domainFiltered[k] = DATA[k];
        }
      });
      DATA = domainFiltered;
    }

    if (allowModsArr) {
      const filtered = {};
      allowModsArr.forEach(k => {
        if (Object.prototype.hasOwnProperty.call(DATA, k) && DATA[k]) {
          filtered[k] = DATA[k];
        }
      });
      DATA = filtered;
    }

    if (allowCatsArr) {
      const catFiltered = {};
      Object.keys(DATA).forEach(k => {
        const mod = DATA[k];
        if (
          mod &&
          Array.isArray(mod.categories) &&
          mod.categories.some(cat => cat && allowCatsArr.indexOf(cat.name) !== -1)
        ) {
          catFiltered[k] = mod;
        }
      });
      DATA = catFiltered;
    }

    if (pageKeyword) {
      const keywords = pageKeyword.split(',').map(k => k.trim().toLowerCase()).filter(Boolean);
      const kwFiltered = {};
      Object.keys(DATA).forEach(k => {
        const mod = DATA[k];
        const label = mod && typeof mod.label === 'string' ? mod.label.toLowerCase() : '';
        if (label && keywords.some(kw => label.includes(kw))) {
          kwFiltered[k] = mod;
        }
      });
      DATA = kwFiltered;
    }

    initCalculator($el, DATA, allowCatsArr, allowModsArr, pageTitle, fullCalcLink, pageDomain);
  }).fail(function () {
    $el.text('Failed to fetch modifier data.').css('color', 'red');
  });
}

function initCalculator($el, DATA, allowCatsArr, allowModsArr, pageTitle, fullCalcLink, pageDomain) {
  const dom = {};

  let customSign = '+';
  let customType = 'additive';
  let customEditIndex = -1;

  const state = {
    loadedModifiers: [],
    perModState: {},
    activeModIndex: 0,
    multiSelectMode: false,
    customs: [],
    customSignFilter: 'all',
    customTypeFilter: 'all',
    activeDomain: pageDomain || 'all',
    filters: {
      effect: 'all',
      type: 'all',
      range: 'all',
      show: 'all',
      text: '',
      cats: [],
      subcats: []
    }
  };

  const modKeys = Object.keys(DATA);
  const highlightDomain = state.activeDomain.indexOf(',') !== -1 ? 'all' : state.activeDomain;

  const getDefaultBaseValue = (key) => {
    const d = DATA[key];
    return (d && typeof d.baseValue === 'number') ? d.baseValue : 100;
  };

  const computeAvailableFilters = (key) => {
    const result = {
      type: new Set(['all']),
      effect: new Set(['all']),
      range: new Set(['all'])
    };
    if (!key || !DATA[key]) return result;
    const data = DATA[key];

    data.categories.forEach(cat => {
      if (!categoryMatchesAllowed(cat.name)) return;

      (cat.mods || []).forEach(m => {
        if (isAffine(m)) result.type.add('affine');
        else if (isBase(m.label)) result.type.add('base');
        else if (isMultiplicative(m.label)) result.type.add('multiplicative');
        else result.type.add('additive');
        if (m.good === true) result.effect.add('good');
        else if (m.good === false) result.effect.add('bad');
      });
      if ((cat.mods || []).length > 0) result.range.add('normal');

      if (cat.type === 'scaler') {
        result.range.add('scaler');
        result.type.add(getScalerEffectType(cat));
        const ig = cat.inputGood !== undefined ? cat.inputGood : 'dynamic';
        result.effect.add(ig === true ? 'good' : ig === false ? 'bad' : 'dynamic');
      }

      if (cat.type === 'user_input') {
        result.range.add('randomized');
        const inputs = cat.user_inputs || (cat.user_input ? [cat.user_input] : []);
        inputs.forEach(input => {
          result.type.add(getScalerEffectType(input));
          const ig = input.inputGood !== undefined ? input.inputGood : (cat.inputGood !== undefined ? cat.inputGood : 'dynamic');
          result.effect.add(ig === true ? 'good' : ig === false ? 'bad' : 'dynamic');
        });
      }

      (cat.subcategories || []).forEach(sub => {
        if (sub.type === 'scaler') {
          result.range.add('scaler');
          result.type.add(getScalerEffectType(sub));
          const sig = sub.inputGood !== undefined ? sub.inputGood : 'dynamic';
          result.effect.add(sig === true ? 'good' : sig === false ? 'bad' : 'dynamic');
        } else if (sub.type === 'user_input') {
          result.range.add('randomized');
          const inputs = sub.user_inputs || (sub.user_input ? [sub.user_input] : []);
          inputs.forEach(input => {
            result.type.add(getScalerEffectType(input));
            const ig = input.inputGood !== undefined ? input.inputGood : (sub.inputGood !== undefined ? sub.inputGood : 'dynamic');
            result.effect.add(ig === true ? 'good' : ig === false ? 'bad' : 'dynamic');
          });
          (sub.mods || []).forEach(m => {
            if (isAffine(m)) result.type.add('affine');
            else if (isBase(m.label)) result.type.add('base');
            else if (isMultiplicative(m.label)) result.type.add('multiplicative');
            else result.type.add('additive');
            if (m.good === true) result.effect.add('good');
            else if (m.good === false) result.effect.add('bad');
          });
          if ((sub.mods || []).length > 0) result.range.add('normal');
        } else if (sub.mods && sub.mods.length > 0) {
          result.range.add('normal');
          (sub.mods || []).forEach(m => {
            if (isAffine(m)) result.type.add('affine');
            else if (isBase(m.label)) result.type.add('base');
            else if (isMultiplicative(m.label)) result.type.add('multiplicative');
            else result.type.add('additive');
            if (m.good === true) result.effect.add('good');
            else if (m.good === false) result.effect.add('bad');
          });
        }
      });
    });

    return result;
  };

  const updateTypeFilterAvailability = () => {
    const available = computeAvailableFilters(activeKey());

    dom.$typeBtns.each(function () {
      const filterVal = $(this).data('filter');
      $(this).toggle(available.type.has(filterVal));
    });

    if (!available.type.has(state.filters.type)) {
      state.filters.type = 'all';
      dom.$typeBtns.removeClass('mc-filter-active');
      dom.$typeBtns.filter('[data-filter="all"]').addClass('mc-filter-active');
    }

    dom.$effectBtns.each(function () {
      const filterVal = $(this).data('filter');
      $(this).toggle(available.effect.has(filterVal));
    });

    if (!available.effect.has(state.filters.effect)) {
      state.filters.effect = 'all';
      dom.$effectBtns.removeClass('mc-filter-active');
      dom.$effectBtns.filter('[data-filter="all"]').addClass('mc-filter-active');
    }

    dom.$rangeBtns.each(function () {
      const filterVal = $(this).data('filter');
      $(this).toggle(available.range.has(filterVal));
    });

    if (!available.range.has(state.filters.range)) {
      state.filters.range = 'all';
      dom.$rangeBtns.removeClass('mc-filter-active');
      dom.$rangeBtns.filter('[data-filter="all"]').addClass('mc-filter-active');
    }
  };

  const categoryMatchesAllowed = (catName) => {
    if (!allowCatsArr) return true;
    return allowCatsArr.indexOf(catName) !== -1;
  };

  const countCatMods = (cat) => {
    let n = (cat.mods || []).length;
    (cat.subcategories || []).forEach(sub => {
      n += (sub.mods || []).length;
    });
    return n;
  };

  const collectSubcategories = (data, parentCats) => {
    const subs = [];
    const limitParents = parentCats && parentCats.length > 0;
    (data.categories || []).forEach(cat => {
      if (!categoryMatchesAllowed(cat.name)) return;
      if (limitParents && parentCats.indexOf(cat.name) === -1) return;
      (cat.subcategories || []).forEach(sub => {
        subs.push({ name: sub.name, parent: cat.name });
      });
    });
    return subs;
  };

  const forEachModInCat = (cat, ci, fn) => {
    if (cat.type === 'scaler') return;
    if (cat.type === 'user_input') return;
    (cat.mods || []).forEach((m, mi) => fn(m, `mc_${ci}_d_${mi}`, null));
    (cat.subcategories || []).forEach((sub, si) => {
      (sub.mods || []).forEach((m, mi) => fn(m, `mc_${ci}_s_${si}_${mi}`, sub.name));
    });
  };

  const isMultiplicative = (label) => /^\d+(\.\d+)?x$/.test((label || '').trim());
  const isBase            = (label) => /^[+-]?\d+(\.\d+)?$/.test((label || '').trim());
  const isAffine          = (mod) => !!(mod && mod.affine && typeof mod.affine.slope === 'number');

  const getModEffectType = (mod) => {
    if (mod.type === 'base') return 'base';
    let type = isMultiplicative(mod.label) ? 'multiplicative' : 'additive';
    if (mod.inverted) {
      type = type === 'additive' ? 'multiplicative' : 'additive';
    }
    return type;
  };

  const initModState = (key) => {
    if (!state.perModState[key]) {
      state.perModState[key] = {
        checked: {},
        scalerVals: {},
        userInputVals: {},
        activeAffineId: null,
        currentRP: 2,
        filterCats: [],
        filterSubcats: []
      };
    }
    return state.perModState[key];
  };

  const getModState = (key) => state.perModState[key] || initModState(key);
  const activeKey    = () => state.loadedModifiers[state.activeModIndex] || null;
  const activeState  = () => {
    const k = activeKey();
    return k ? getModState(k) : null;
  };

  const userInputToSv = (cat, rawVal) => {
    const v = parseFloat(rawVal);
    if (isNaN(v)) return 0;
    const tRaw = (cat.effectType || 'additive').toLowerCase();
    let result;
    if (tRaw === 'base') result = v;
    else if (tRaw === 'multiplicative') result = v - 1;
    else result = v / 100;

    if (cat.negative) result = -Math.abs(result);
    return result;
  };

  const scalerValue = (cat, val) => {
    if (cat.segments) {
      let seg = null;
      for (let i = 0; i < cat.segments.length; i++) {
        const s = cat.segments[i];
        if (val >= s.from && val <= s.to) {
          seg = s;
          break;
        }
      }
      if (!seg) seg = cat.segments[cat.segments.length - 1];
      const range = seg.to - seg.from;
      if (range === 0) return seg.vMin;
      return seg.vMin + (seg.vMax - seg.vMin) * ((val - seg.from) / range);
    }
    const { scaleMin, scaleMax, vMin, vMax } = cat;
    if (scaleMax === scaleMin) return vMin;
    return vMin + (vMax - vMin) * ((val - scaleMin) / (scaleMax - scaleMin));
  };

  const scalerInverse = (cat, targetSv) => {
    if (cat.segments) {
      for (let i = 0; i < cat.segments.length; i++) {
        const seg = cat.segments[i];
        const minV = Math.min(seg.vMin, seg.vMax);
        const maxV = Math.max(seg.vMin, seg.vMax);
        if (targetSv >= minV && targetSv <= maxV) {
          if (seg.vMax === seg.vMin) return seg.from;
          const raw = seg.from + (targetSv - seg.vMin) * (seg.to - seg.from) / (seg.vMax - seg.vMin);
          return clampScalerValue(cat, raw);
        }
      }
      const firstSeg = cat.segments[0];
      const lastSeg = cat.segments[cat.segments.length - 1];
      const minSv = Math.min(firstSeg.vMin, firstSeg.vMax);
      const maxSv = Math.max(lastSeg.vMin, lastSeg.vMax);
      if (targetSv <= minSv) return firstSeg.from;
      return lastSeg.to;
    } else {
      const { scaleMin, scaleMax, vMin, vMax } = cat;
      if (vMax === vMin) return scaleMin;
      const raw = scaleMin + (targetSv - vMin) * (scaleMax - scaleMin) / (vMax - vMin);
      return clampScalerValue(cat, raw);
    }
  };

  const parseScalerDisplayInput = (str) => {
    if (!str) return NaN;
    str = str.trim();
    const lower = str.toLowerCase();
    if (lower.endsWith('x')) {
      const m = parseFloat(str.slice(0, -1));
      if (isNaN(m)) return NaN;
      return m - 1;
    }
    if (lower.endsWith('base')) {
      const v = parseFloat(str.slice(0, -4));
      return isNaN(v) ? NaN : v;
    }
    if (lower.endsWith('%')) {
      const p = parseFloat(str.slice(0, -1));
      if (isNaN(p)) return NaN;
      return p / 100;
    }
    return parseFloat(str);
  };

  const scalerDisplay = (cat, val) => {
    const v = scalerValue(cat, val);
    const t = getScalerEffectType(cat);
    if (t === 'multiplicative') {
      const m = Math.round((1 + v) * 100) / 100;
      return `${m}x`;
    }
    const pct = Math.round(v * 1000) / 10;
    const unit = cat.unit !== undefined ? cat.unit : '%';
    return `${v >= 0 ? '+' : ''}${pct}${unit}`;
  };

  const scalerEffectLabel = (cat, sv) => {
    const t = getScalerEffectType(cat);
    if (t === 'base') return `${sv >= 0 ? '+' : ''}${sv} base`;
    if (t === 'multiplicative') {
      const m = Math.round((1 + sv) * 100) / 100;
      return `${m}x`;
    }
    const unit = cat.unit !== undefined ? cat.unit : '%';
    const spct = Math.round(sv * 1000) / 10;
    return `${sv >= 0 ? '+' : ''}${spct}${unit}`;
  };

  const formatScalerActiveName = (cat, val, sv) => {
    const unit = cat.unit !== undefined ? cat.unit : '';
    return `${cat.name}: ${val}${unit} → ${scalerEffectLabel(cat, sv)}`;
  };

  const getScalerEffectType = (cat) => {
    let t = (cat.effectType || 'additive').toLowerCase();
    if (t !== 'base' && cat.inverted) {
      t = t === 'additive' ? 'multiplicative' : 'additive';
    }
    return (t === 'base' || t === 'multiplicative' || t === 'additive') ? t : 'additive';
  };

  const scalerMatchesTypeFilter = (cat) => {
    if (state.filters.type === 'all') return true;
    return getScalerEffectType(cat) === state.filters.type;
  };

  const scalerBoundClass = (cat, which) => {
    const ig = cat.inputGood !== undefined ? cat.inputGood : 'dynamic';
    if (ig === false) return which === 'min' ? 'mc-neu' : 'mc-neg';
    if (ig === true) return which === 'max' ? 'mc-pos' : 'mc-neu';
    return which === 'min' ? 'mc-neg' : 'mc-pos';
  };

  const scalerEffectClass = (sv) => sv > 0 ? 'mc-pos' : sv < 0 ? 'mc-neg' : 'mc-neu';

  const scalerDecimalPlaces = (cat) => {
    const stepStr = String(cat.step != null ? cat.step : 0.01);
    return stepStr.indexOf('.') >= 0 ? stepStr.split('.')[1].length : 0;
  };

  const formatScalerInputValue = (cat, val) => {
    const places = scalerDecimalPlaces(cat);
    return places > 0 ? parseFloat(Number(val).toFixed(places)) : val;
  };

  const clampScalerValue = (cat, val) => {
    val = parseFloat(val);
    if (isNaN(val)) val = cat.scaleMin;
    val = formatScalerInputValue(cat, val);
    return Math.min(cat.scaleMax, Math.max(cat.scaleMin, val));
  };

  const setScalerValue = (ci, val, active) => {
    const key = activeKey();
    if (!key) return;
    const data = DATA[key];
    if (!data || !data.categories[ci] || data.categories[ci].type !== 'scaler') return;
    const cat = data.categories[ci];
    if (!categoryMatchesAllowed(cat.name)) return;
    const st = getModState(key);
    val = clampScalerValue(cat, val);
    if (active === false) {
      delete st.scalerVals[ci];
    } else {
      st.scalerVals[ci] = val;
    }
    dom.$sections.find(`#mc-scaler-${ci}`).val(val);
    const $num = dom.$sections.find(`#mc-scaler-val-${ci}`);
    if ($num[0] !== document.activeElement) $num.val(formatScalerInputValue(cat, val));
    const sv = scalerValue(cat, val);
    const effType = getScalerEffectType(cat);
    const derivedVal = effType === 'multiplicative'
      ? (Math.round((1 + sv) * 1000) / 1000)
      : (Math.round(sv * 1000) / 10);
    dom.$sections.find(`#mc-scaler-display-${ci}`).val(active === false ? '—' : scalerDisplay(cat, val));
    const $derived = dom.$sections.find(`#mc-scaler-derived-${ci}`);
    if ($derived[0] !== document.activeElement) $derived.val(active === false ? '' : derivedVal);
    applyScalerColors(ci, val, sv, active === false);
    renderSelectedList();
    recalc();
  };

  const commitScalerNum = (ci) => {
    const key = activeKey();
    if (!key) return;
    const data = DATA[key];
    if (!data || !data.categories[ci] || data.categories[ci].type !== 'scaler') return;
    const cat = data.categories[ci];
    if (!categoryMatchesAllowed(cat.name)) return;
    const raw = (dom.$sections.find(`#mc-scaler-val-${ci}`).val() || '').trim();
    if (raw === '' || raw === '-' || raw === '.' || raw === '-.') {
      setScalerValue(ci, cat.scaleMin, false);
      return;
    }
    setScalerValue(ci, parseFloat(raw), true);
  };

  const applyScalerColors = (ci, val, sv, inactive) => {
    const key = activeKey();
    if (!key) return;
    const inputCls = inactive ? 'mc-neu' : scalerEffectClass(sv);
    const effectCls = inactive ? 'mc-neu' : scalerEffectClass(sv);
    dom.$sections.find(`#mc-scaler-val-${ci}`).removeClass('mc-pos mc-neg mc-neu').addClass(inputCls);
    dom.$sections.find(`#mc-scaler-derived-${ci}`).removeClass('mc-pos mc-neg mc-neu').addClass(effectCls);
    dom.$sections.find(`#mc-scaler-derived-unit-${ci}`).removeClass('mc-pos mc-neg mc-neu').addClass(effectCls);
    dom.$sections.find(`#mc-scaler-display-${ci}`).removeClass('mc-pos mc-neg mc-neu').addClass(effectCls);
    dom.$sections.find(`#mc-scaler-unit-${ci}`).removeClass('mc-pos mc-neg mc-neu').addClass(inactive ? 'mc-neu' : inputCls);
  };

  const setScalerSubValue = (ci, si, val, active) => {
    const key = activeKey();
    if (!key) return;
    const data = DATA[key];
    if (!data || !data.categories[ci]) return;
    const cat = si !== undefined
      ? (data.categories[ci].subcategories || [])[parseInt(si)]
      : data.categories[ci];
    if (!cat || cat.type !== 'scaler') return;
    if (!categoryMatchesAllowed(cat.name)) return;
    const st = getModState(key);
    val = clampScalerValue(cat, val);
    const storeKey = si !== undefined ? `${ci}_${si}` : `${ci}`;
    if (active === false) {
      delete st.scalerVals[storeKey];
    } else {
      st.scalerVals[storeKey] = val;
    }
    const idSuffix = si !== undefined ? `${ci}_${si}` : `${ci}`;
    dom.$sections.find(`#mc-scaler-${idSuffix}`).val(val);
    const $num = dom.$sections.find(`#mc-scaler-val-${idSuffix}`);
    if ($num[0] !== document.activeElement) $num.val(formatScalerInputValue(cat, val));
    const sv = scalerValue(cat, val);
    const effType = getScalerEffectType(cat);
    const derivedVal = effType === 'multiplicative'
      ? (Math.round((1 + sv) * 1000) / 1000)
      : (Math.round(sv * 1000) / 10);
    dom.$sections.find(`#mc-scaler-display-${idSuffix}`).val(active === false ? '—' : scalerDisplay(cat, val));
    const $derived = dom.$sections.find(`#mc-scaler-derived-${idSuffix}`);
    if ($derived[0] !== document.activeElement) $derived.val(active === false ? '' : derivedVal);
    applyScalerColorsSub(ci, si, val, sv, active === false);
    renderSelectedList();
    recalc();
  };

  const commitScalerSubNum = (ci, si) => {
    const key = activeKey();
    if (!key) return;
    const data = DATA[key];
    if (!data || !data.categories[ci]) return;
    const cat = si !== undefined
      ? (data.categories[ci].subcategories || [])[parseInt(si)]
      : data.categories[ci];
    if (!cat || cat.type !== 'scaler') return;
    if (!categoryMatchesAllowed(cat.name)) return;
    const idSuffix = si !== undefined ? `${ci}_${si}` : `${ci}`;
    const raw = (dom.$sections.find(`#mc-scaler-val-${idSuffix}`).val() || '').trim();
    if (raw === '' || raw === '-' || raw === '.' || raw === '-.') {
      setScalerSubValue(ci, si, cat.scaleMin, false);
      return;
    }
    setScalerSubValue(ci, si, parseFloat(raw), true);
  };

  const applyScalerColorsSub = (ci, si, val, sv, inactive) => {
    const key = activeKey();
    if (!key) return;
    const inputCls = inactive ? 'mc-neu' : scalerEffectClass(sv);
    const effectCls = inactive ? 'mc-neu' : scalerEffectClass(sv);
    const idSuffix = si !== undefined ? `${ci}_${si}` : `${ci}`;
    dom.$sections.find(`#mc-scaler-val-${idSuffix}`).removeClass('mc-pos mc-neg mc-neu').addClass(inputCls);
    dom.$sections.find(`#mc-scaler-derived-${idSuffix}`).removeClass('mc-pos mc-neg mc-neu').addClass(effectCls);
    dom.$sections.find(`#mc-scaler-derived-unit-${idSuffix}`).removeClass('mc-pos mc-neg mc-neu').addClass(effectCls);
    dom.$sections.find(`#mc-scaler-display-${idSuffix}`).removeClass('mc-pos mc-neg mc-neu').addClass(effectCls);
    dom.$sections.find(`#mc-scaler-unit-${idSuffix}`).removeClass('mc-pos mc-neg mc-neu').addClass(inactive ? 'mc-neu' : inputCls);
  };

  const handleDisplayInputBlurSub = (input, ci, si) => {
    const $input = $(input);
    const key = activeKey();
    if (!key) return;
    const data = DATA[key];
    if (!data || !data.categories[ci]) return;
    const cat = si !== undefined
      ? (data.categories[ci].subcategories || [])[parseInt(si)]
      : data.categories[ci];
    if (!cat || cat.type !== 'scaler') return;

    const storeKey = si !== undefined ? `${ci}_${si}` : `${ci}`;
    const fallbackVal = () => {
      const curVal = getModState(key).scalerVals[storeKey];
      const dispVal = curVal !== undefined ? curVal : (cat.scaleMin || 0);
      $input.val(scalerDisplay(cat, dispVal));
    };

    const rawStr = $input.val().trim();
    if (!rawStr) {
      fallbackVal();
      return;
    }

    const parsedSv = parseScalerDisplayInput(rawStr);
    if (isNaN(parsedSv)) {
      fallbackVal();
      return;
    }

    const raw = scalerInverse(cat, parsedSv);
    setScalerSubValue(ci, si, raw, true);
  };

  const getVisibleModIds = () => {
    const ids = [];
    dom.$sections.find('.mc-mod-item:visible').each(function () {
      const id = $(this).find('input[type=checkbox]').attr('id');
      if (id) ids.push(id);
    });
    return ids;
  };

  const getVisibleModIdsInCategory = (ci) => {
    const ids = [];
    dom.$sections.find(`#mc-cat-check-${ci}`).closest('.mc-section')
      .find('.mc-mod-item:visible').each(function () {
        const id = $(this).find('input[type=checkbox]').attr('id');
        if (id) ids.push(id);
      });
    return ids;
  };

  const getVisibleModIdsInSubcategory = (ci, si) => {
    const ids = [];
    dom.$sections.find(`#mc-subcat-check-${ci}_${si}`).closest('.mc-subsection')
      .find('.mc-mod-item:visible').each(function () {
        const id = $(this).find('input[type=checkbox]').attr('id');
        if (id) ids.push(id);
      });
    return ids;
  };

  const switchMainTab = (tab) => {
    dom.$tabs.removeClass('mc-tab-active');
    dom.$tabs.filter(`[data-tab="${tab}"]`).addClass('mc-tab-active');

    $el.find('#mc-toggle-filters').toggle(tab === 'toggle');
    dom.$sections.toggle(tab === 'toggle');

    if (tab === 'toggle') {
      renderSelectedList();
    } else {
      dom.$selectedList.hide();
    }

    dom.$panelCustom.toggle(tab === 'custom');
    dom.$panelFormula.toggle(tab === 'formula');
    if (tab === 'formula') renderFormulaPanel();
  };

  const renderFormulaPanel = () => {
    const key = activeKey();
    const data = key ? DATA[key] : null;
    if (!data || !data.formula) return;
    const f = data.formula;
    dom.$formulaInputs.empty();
    (f.inputs || []).forEach(inp => {
      const $row = $('<div class="mc-row">');
      $('<span class="mc-label">').text(inp.label).appendTo($row);
      $(`<input class="mc-base-input" type="number" id="mc-finp-${mw.html.escape(inp.id)}">`)
        .val(inp.default || 0)
        .on('input', calcFormula)
        .appendTo($row);
      $row.appendTo(dom.$formulaInputs);
    });
    calcFormula();
  };

  const evalSimpleExpr = (expr, ctx) => {
    if (typeof expr !== 'string' || !expr.trim()) return NaN;
    const tokens = [];
    let i = 0;
    const s = expr.trim();

    while (i < s.length) {
      const ch = s[i];
      if (/\s/.test(ch)) {
        i++;
        continue;
      }
      if ('+-*/()'.indexOf(ch) !== -1) {
        tokens.push({ type: 'op', value: ch });
        i++;
        continue;
      }
      if (/[0-9.]/.test(ch)) {
        let numStr = '';
        let hasDot = false;
        while (i < s.length && /[0-9.]/.test(s[i])) {
          if (s[i] === '.') {
            if (hasDot) return NaN;
            hasDot = true;
          }
          numStr += s[i++];
        }
        const n = parseFloat(numStr);
        if (!Number.isFinite(n)) return NaN;
        tokens.push({ type: 'num', value: n });
        continue;
      }
      if (/[a-zA-Z_]/.test(ch)) {
        let idStr = '';
        while (i < s.length && /[a-zA-Z0-9_]/.test(s[i])) {
          idStr += s[i++];
        }
        const val = Object.prototype.hasOwnProperty.call(ctx, idStr) ? parseFloat(ctx[idStr]) : NaN;
        if (!Number.isFinite(val)) return NaN;
        tokens.push({ type: 'num', value: val });
        continue;
      }
      return NaN;
    }

    let pos = 0;
    const peek = () => tokens[pos];
    const consume = () => tokens[pos++];

    const parseExpr = () => {
      let left = parseTerm();
      while (peek() && peek().type === 'op' && (peek().value === '+' || peek().value === '-')) {
        const op = consume().value;
        const right = parseTerm();
        left = op === '+' ? left + right : left - right;
      }
      return left;
    };

    const parseTerm = () => {
      let left = parseFactor();
      while (peek() && peek().type === 'op' && (peek().value === '*' || peek().value === '/')) {
        const op = consume().value;
        const right = parseFactor();
        if (op === '/') {
          if (right === 0) return NaN;
          left = left / right;
        } else {
          left = left * right;
        }
      }
      return left;
    };

    const parseFactor = () => {
      const tok = peek();
      if (!tok) return NaN;
      if (tok.type === 'op' && (tok.value === '+' || tok.value === '-')) {
        consume();
        const val = parseFactor();
        return tok.value === '-' ? -val : val;
      }
      if (tok.type === 'op' && tok.value === '(') {
        consume();
        const val = parseExpr();
        if (!peek() || peek().type !== 'op' || peek().value !== ')') return NaN;
        consume();
        return val;
      }
      if (tok.type === 'num') {
        consume();
        return tok.value;
      }
      return NaN;
    };

    const out = parseExpr();
    if (pos !== tokens.length || !Number.isFinite(out)) return NaN;
    return out;
  };

  const calcFormula = () => {
    const key = activeKey();
    const data = key ? DATA[key] : null;
    if (!data || !data.formula) return;
    const f = data.formula;
    const base = parseFloat(dom.$base.val()) || 0;
    const basePctVal = parseFloat(dom.$basePct.val());
    const basePct = isNaN(basePctVal) ? 1 : (basePctVal / 100);
    const totals = getTotals();
    const ctx = {
      base,
      basePct,
      sumPct: totals.pct,
      sumBase: totals.base,
      sumMul: totals.mul,
      modifiers: totals.pct,
      transformedBase: totals.transformedBase
    };
    (f.inputs || []).forEach(inp => {
      const el = document.getElementById(`mc-finp-${inp.id}`);
      const val = el ? parseFloat(el.value) : 0;
      ctx[inp.id] = Number.isFinite(val) ? val : 0;
    });
    const result = evalSimpleExpr(f.expression, ctx);
    dom.$formulaResult.text(isNaN(result) ? 'Error' : formatNumber(result));
    dom.$formulaExpr.text(`${f.label}: ${f.expression}`);
  };

  const switchModTab = (idx) => {
    state.activeModIndex = idx;
    renderLoadedChips();
    const key = activeKey();
    const d = key ? DATA[key] : null;
    if (d && d.formula) {
      dom.$formulaTab.show();
    } else {
      dom.$formulaTab.hide();
      if (dom.$panelFormula.is(':visible')) switchMainTab('toggle');
    }
    dom.$rpSelector.toggle(key === 'manpowerincrease');
    if (key) {
      const rp = getModState(key).currentRP;
      dom.$rpBtns.removeClass('mc-filter-active');
      dom.$rpBtns.filter(`[data-rp="${rp}"]`).addClass('mc-filter-active');
    }
    renderCategoryFilter();
    renderSubcategoryFilter();
    renderSections();
    renderSelectedList();
    recalc();
  };

  const renderLoadedChips = () => {
    dom.$loadedChips.empty();
    if (!state.loadedModifiers.length) {
      dom.$loadedChips.hide();
      return;
    }
    dom.$loadedChips.show();

    state.loadedModifiers.forEach((key, idx) => {
      const d = DATA[key];
      const isActive = idx === state.activeModIndex;
      const $chip = $('<span>')
        .addClass('mc-selected-tag' + (isActive ? ' mc-pos' : ''))
        .css({ cursor: 'pointer', fontSize: '12px' })
        .html(
          `<span class="mc-chip-label">${mw.html.escape(d.label)}</span>` +
          ` <span class="mc-selected-rm mc-chip-rm" data-idx="${idx}" title="Remove">×</span>`
        )
        .on('click', function (e) {
          if ($(e.target).hasClass('mc-chip-rm')) return;
          switchModTab(idx);
        });
      dom.$loadedChips.append($chip);
    });

    $('<button type="button" class="mc-browse-btn" style="margin-left:8px; border-color:#f44336; color:#f44336;">Clear all</button>')
      .on('click', () => {
        state.loadedModifiers = [];
        state.perModState = {};
        state.activeModIndex = 0;
        fullClearUI();
      })
      .appendTo(dom.$loadedChips);
  };

  $el.on('click', '.mc-chip-rm', function (e) {
    e.stopPropagation();
    const idx = parseInt($(this).data('idx'), 10);
    removeModifier(idx);
  });

  const loadModifier = (key) => {
    if (!DATA[key]) return;

    const oldKey = activeKey();
    const oldDefault = oldKey ? getDefaultBaseValue(oldKey) : null;
    const savedBase = dom.$base.val();

    if (!state.multiSelectMode) {
      if (state.loadedModifiers.length > 0) {
        if (state.loadedModifiers[0] === key && state.loadedModifiers.length === 1) {
          return;
        }
        state.loadedModifiers = [];
        state.perModState = {};
        state.activeModIndex = 0;
      }
    } else {
      const pos = state.loadedModifiers.indexOf(key);
      if (pos !== -1) {
        removeModifier(pos);
        return;
      }
    }
    initModState(key);
    state.loadedModifiers.push(key);
    state.activeModIndex = state.loadedModifiers.length - 1;
    const st = getModState(key);
    st.checked = {};
    st.scalerVals = {};
    st.userInputVals = {};
    st.activeAffineId = null;
    st.currentRP = 2;
    st.filterCats = [];
    st.filterSubcats = [];
    setModSearchLabel(key);
    renderLoadedChips();
    renderCategoryFilter();
    renderSubcategoryFilter();
    renderSections();
    const hasCustomBase = typeof DATA[key].baseValue === 'number';
    const newDefault = getDefaultBaseValue(key);
    if (hasCustomBase || savedBase === '' || (oldDefault !== null && Math.abs(parseFloat(savedBase) - oldDefault) < 0.001)) {
      dom.$base.val(newDefault);
    } else {
      dom.$base.val(savedBase);
    }
    if (key === 'manpowerincrease') dom.$rpSelector.show();
    else if (!state.loadedModifiers.some(k => k === 'manpowerincrease')) dom.$rpSelector.hide();
    dom.$rpBtns.removeClass('mc-filter-active');
    dom.$rpBtns.filter('[data-rp="2"]').addClass('mc-filter-active');
    recalc();
  };

  const removeModifier = (idx) => {
    if (!Number.isInteger(idx) || idx < 0 || idx >= state.loadedModifiers.length) return;
    const key = state.loadedModifiers[idx];
    state.loadedModifiers.splice(idx, 1);
    delete state.perModState[key];
    if (!state.loadedModifiers.length) {
      state.activeModIndex = 0;
      fullClearUI();
      return;
    }
    state.activeModIndex = Math.min(state.activeModIndex, state.loadedModifiers.length - 1);
    if (!state.loadedModifiers.some(k => k === 'manpowerincrease')) dom.$rpSelector.hide();
    renderLoadedChips();
    renderCategoryFilter();
    renderSubcategoryFilter();
    renderSections();
    recalc();
  };

  const fullClearUI = () => {
    state.loadedModifiers = [];
    state.perModState = {};
    state.activeModIndex = 0;
    dom.$modSearch.val('');
    dom.$modSearch.parent().find('.mod-tooltip-icon').remove();
    dom.$filterCats.empty();
    dom.$filterSubcats.empty();
    dom.$sections.empty();
    dom.$selectedList.hide().empty();
    dom.$formulaTab.hide();
    dom.$rpSelector.hide();
    dom.$loadedChips.hide().empty();
    if (dom.$panelFormula.is(':visible')) switchMainTab('toggle');
    dom.$base.val(100);

    updateGlobalCheckbox();
    updateSelectMeta();

    recalc();
  };

  const setModSearchLabel = (key) => {
    const d = DATA[key];
    dom.$modSearch.parent().find('.mod-tooltip-icon').remove();
    dom.$modSearch.val(d.label);
    if (d.tooltip) {
      const $icon = $('<span class="info-icon mod-tooltip-icon" style="margin-left:8px;"></span>')
        .attr('title', d.tooltip);
      dom.$modSearch.after($icon);
    }
    if (d.formula) dom.$formulaTab.show();
    else {
      dom.$formulaTab.hide();
      if (dom.$panelFormula.is(':visible')) switchMainTab('toggle');
    }
  };

  const handleDomainClick = function () {
    dom.$domainBtns.removeClass('mc-filter-active');
    $(this).addClass('mc-filter-active');
    state.activeDomain = $(this).data('domain');
    const q = dom.$modSearch.val().trim();
    if (q) dom.$modSearch.trigger('input');
    if (dom.$browsePanel.is(':visible')) populateBrowsePanel();
  };

  const handleModSearch = function () {
    const q = $(this).val().toLowerCase().trim();
    dom.$modSuggestions.empty().hide();
    if (!q) {
      if (!state.loadedModifiers.length) fullClearUI();
      return;
    }
    const allowedDomains = state.activeDomain === 'all'
      ? null
      : state.activeDomain.split(',').map(d => d.trim());
    let hits = modKeys.filter(k => {
      return DATA[k].label.toLowerCase().includes(q) &&
        (!allowedDomains || allowedDomains.indexOf(DATA[k].tag) !== -1);
    });

    hits = hits.filter(k => !state.loadedModifiers.includes(k));

    if (!hits.length) return;
    hits.sort((a, b) => {
      const aL = DATA[a].label.toLowerCase();
      const bL = DATA[b].label.toLowerCase();
      if (aL.startsWith(q) !== bL.startsWith(q)) return aL.startsWith(q) ? -1 : 1;
      const aW = aL.split(/\s+/).some(w => w.startsWith(q));
      const bW = bL.split(/\s+/).some(w => w.startsWith(q));
      if (aW !== bW) return aW ? -1 : 1;
      return aL.localeCompare(bL);
    });
    hits = hits.slice(0, 25);
    hits.forEach(k => {
      const $row = $('<div>').addClass('mc-suggestion-row');
      if (state.multiSelectMode) {
        const isLoaded = state.loadedModifiers.indexOf(k) !== -1;
        $('<input type="checkbox">')
          .css({ width: '14px', height: '14px', cursor: 'pointer', flexShrink: 0 })
          .prop('checked', isLoaded)
          .on('change', function (e) {
            e.stopPropagation();
            loadModifier(k);
            $(this).prop('checked', state.loadedModifiers.indexOf(k) !== -1);
          })
          .appendTo($row);
      }
      $('<span>').text(DATA[k].label).appendTo($row);
      if (DATA[k].tag) {
        $row.append(' ');
        $(`<span class="mc-mod-tag mc-tag-${mw.html.escape(DATA[k].tag)}">`).text(DATA[k].tag).appendTo($row);
      }
      if (!state.multiSelectMode) {
        $row.on('click', () => {
          dom.$modSuggestions.hide().empty();
          loadModifier(k);
        });
      } else {
        $row.on('click', function (e) {
          if (e.target.tagName === 'INPUT' && e.target.type === 'checkbox') return;
          loadModifier(k);
          $(this).find('input[type=checkbox]').prop('checked', state.loadedModifiers.indexOf(k) !== -1);
        });
      }
      $row.appendTo(dom.$modSuggestions);
    });
    dom.$modSuggestions.show();
  };

  $(document).on('click.mc-calculator', function (e) {
    if (!$(e.target).closest('#mc-mod-search, #mc-mod-suggestions').length) {
      dom.$modSuggestions.hide();
    }
  });

  const populateBrowsePanel = () => {
    dom.$browsePanel.empty();
    const allowedDomains = state.activeDomain === 'all'
      ? null
      : state.activeDomain.split(',').map(d => d.trim());
    const groups = {};
    let totalCount = 0;
    modKeys.forEach(k => {
      const tag = DATA[k].tag || 'other';
      if (allowedDomains && allowedDomains.indexOf(tag) === -1) return;
      if (!groups[tag]) groups[tag] = [];
      groups[tag].push({ key: k, label: DATA[k].label });
      totalCount++;
    });
    $('<div class="mc-browse-total">')
      .text(`${totalCount} modifier${totalCount !== 1 ? 's' : ''} available`)
      .appendTo(dom.$browsePanel);
    const domainOrder = ['government', 'diplomacy', 'economy', 'technology', 'military'];
    domainOrder.forEach(tag => {
      if (!groups[tag] || !groups[tag].length) return;
      groups[tag].sort((a, b) => a.label.toLowerCase().localeCompare(b.label.toLowerCase()));
      const $group = $(`<div class="mc-browse-group" data-domain="${tag}">`);
      $(`<div class="mc-browse-group-title">${mw.html.escape(tag.charAt(0).toUpperCase() + tag.slice(1))} <span class="mc-browse-count">(${groups[tag].length})</span></div>`).appendTo($group);
      const $grid = $('<div class="mc-browse-group-items">');
      groups[tag].forEach(item => {
        const isLoaded = state.loadedModifiers.indexOf(item.key) !== -1;
        const $item = $('<div class="mc-browse-item">')
          .css({ position: 'relative' })
          .text(item.label)
          .data('key', item.key);
        if (state.multiSelectMode && isLoaded) $item.css({ color: '#4caf50', fontWeight: 'bold' });
        $grid.append($item);
      });
      $grid.appendTo($group);
      $group.appendTo(dom.$browsePanel);
    });
    if (!dom.$browsePanel.children().length) {
      dom.$browsePanel.html('<div style="padding:10px;color:#888;">No modifiers match the current filter.</div>');
    }
  };

  $el.on('click', '#mc-browse-btn', function (e) {
    e.stopPropagation();
    if (dom.$browsePanel.is(':visible')) {
      dom.$browsePanel.hide();
      return;
    }
    populateBrowsePanel();
    dom.$browsePanel.show();
  });

  $el.on('click', '.mc-browse-item', function () {
    const key = $(this).data('key');
    dom.$browsePanel.hide();
    loadModifier(key);
  });

  $(document).on('click.mc-calculator', function (e) {
    if (!$(e.target).closest('#mc-browse-btn, #mc-browse-panel').length) {
      dom.$browsePanel.hide();
    }
  });

  const renderCategoryFilter = () => {
    dom.$filterCats.empty();
    const key = activeKey();
    if (!key || !DATA[key]) return;
    $('<button class="mc-filter-btn mc-filter-active" data-cat="all">All</button>').appendTo(dom.$filterCats);
    (DATA[key].categories || []).forEach(cat => {
      if (!categoryMatchesAllowed(cat.name)) return;
      $(`<button class="mc-filter-btn" data-cat="${mw.html.escape(cat.name)}">${mw.html.escape(cat.name)}</button>`).appendTo(dom.$filterCats);
    });
  };

  const renderSubcategoryFilter = () => {
    dom.$filterSubcats.empty();
    const key = activeKey();
    if (!key || !DATA[key]) return;
    const data = DATA[key];
    const st = getModState(key);
    const parentCats = st.filterCats.length ? st.filterCats : null;
    const visibleSubs = collectSubcategories(data, parentCats);
    $('<button class="mc-filter-btn mc-filter-active" data-subcat="all">All</button>').appendTo(dom.$filterSubcats);
    visibleSubs.forEach(sub => {
      $(`<button class="mc-filter-btn" data-subcat="${mw.html.escape(sub.name)}">${mw.html.escape(sub.name)}</button>`).appendTo(dom.$filterSubcats);
    });
    if (st.filterSubcats.length) {
      const visibleNames = visibleSubs.map(s => s.name);
      st.filterSubcats = st.filterSubcats.filter(s => visibleNames.indexOf(s) !== -1);
      dom.$filterSubcats.find('.mc-filter-btn').removeClass('mc-filter-active');
      if (st.filterSubcats.length) {
        st.filterSubcats.forEach(s => {
          dom.$filterSubcats.find('.mc-filter-btn').filter(function () {
            return $(this).attr('data-subcat') === s;
          }).addClass('mc-filter-active');
        });
      } else {
        dom.$filterSubcats.find('.mc-filter-btn[data-subcat="all"]').addClass('mc-filter-active');
      }
    }
  };

  $el.on('click', '#mc-filter-cats .mc-filter-btn', function () {
    const key = activeKey();
    if (!key) return;
    const st = getModState(key);
    const cat = $(this).data('cat');
    if (cat === 'all') {
      st.filterCats = [];
      dom.$filterCats.find('.mc-filter-btn').removeClass('mc-filter-active');
      dom.$filterCats.find('.mc-filter-btn[data-cat="all"]').addClass('mc-filter-active');
    } else {
      dom.$filterCats.find('.mc-filter-btn[data-cat="all"]').removeClass('mc-filter-active');
      $(this).toggleClass('mc-filter-active');
      st.filterCats = [];
      dom.$filterCats.find('.mc-filter-btn.mc-filter-active').each(function () {
        st.filterCats.push($(this).data('cat'));
      });
      if (!st.filterCats.length) {
        dom.$filterCats.find('.mc-filter-btn[data-cat="all"]').addClass('mc-filter-active');
      }
    }
    st.filterSubcats = [];
    renderSubcategoryFilter();
    applyFilters();
  });

  $el.on('click', '#mc-filter-subcats .mc-filter-btn', function () {
    const key = activeKey();
    if (!key) return;
    const st = getModState(key);
    const subcat = $(this).attr('data-subcat');
    if (subcat === 'all') {
      st.filterSubcats = [];
      dom.$filterSubcats.find('.mc-filter-btn').removeClass('mc-filter-active');
      dom.$filterSubcats.find('.mc-filter-btn[data-subcat="all"]').addClass('mc-filter-active');
    } else {
      dom.$filterSubcats.find('.mc-filter-btn[data-subcat="all"]').removeClass('mc-filter-active');
      $(this).toggleClass('mc-filter-active');
      st.filterSubcats = [];
      dom.$filterSubcats.find('.mc-filter-btn.mc-filter-active').each(function () {
        const val = $(this).attr('data-subcat');
        if (val && val !== 'all') st.filterSubcats.push(val);
      });
      if (!st.filterSubcats.length) {
        dom.$filterSubcats.find('.mc-filter-btn[data-subcat="all"]').addClass('mc-filter-active');
      }
    }
    applyFilters();
  });

  const bindFilterGroup = (groupSelector, filterKey) => {
    $el.find(groupSelector).on('click', '.mc-filter-btn', function () {
      $el.find(`${groupSelector} .mc-filter-btn`).removeClass('mc-filter-active');
      $(this).addClass('mc-filter-active');
      state.filters[filterKey] = $(this).data('filter');
      applyFilters();
    });
  };

  const handleSelectAll = function () {
    const val = this.checked;
    const key = activeKey();
    if (!key) return;
    const st = getModState(key);
    getVisibleModIds().forEach(id => {
      st.checked[id] = val;
      $(`#${id}`).prop('checked', val);
      const $item = $(`#${id}`).closest('.mc-mod-item');
      $item.find('.mc-mod-val').css('font-weight', val ? 'bold' : 'normal');
    });
    const data = DATA[key];
    data.categories.forEach((cat, ci) => {
      if (cat.type === 'scaler' || cat.type === 'user_input') return;
      if (!categoryMatchesAllowed(cat.name)) return;
      updateCatCheckbox(ci);
      (cat.subcategories || []).forEach((sub, si) => updateSubcatCheckbox(ci, si));
    });
    updateGlobalCheckbox();
    applyFilters();
    recalc();
  };

  const getAllModIds = () => {
    const key = activeKey();
    if (!key) return [];
    const data = DATA[key];
    const ids = [];
    data.categories.forEach((cat, ci) => {
      if (!categoryMatchesAllowed(cat.name)) return;
      forEachModInCat(cat, ci, (m, id) => ids.push(id));
    });
    return ids;
  };

  const getCatModIds = (ci) => {
    const key = activeKey();
    if (!key) return [];
    const data = DATA[key];
    const ids = [];
    if (!data || !data.categories[ci]) return ids;
    const cat = data.categories[ci];
    if (!categoryMatchesAllowed(cat.name)) return ids;
    forEachModInCat(cat, ci, (m, id) => ids.push(id));
    return ids;
  };

  const getSubcatModIds = (ci, si) => {
    const key = activeKey();
    if (!key) return [];
    const data = DATA[key];
    const ids = [];
    if (!data || !data.categories[ci]) return ids;
    const sub = (data.categories[ci].subcategories || [])[si];
    if (!sub) return ids;
    (sub.mods || []).forEach((m, mi) => ids.push(`mc_${ci}_s_${si}_${mi}`));
    return ids;
  };

  const updateGlobalCheckbox = () => {
    const key = activeKey();
    if (!key) {
      $('.mc-global-select').addClass('mc-disabled');
      dom.$selectAllCheckbox.prop('checked', false).prop('disabled', true);
      return;
    }
    $('.mc-global-select').removeClass('mc-disabled');
    dom.$selectAllCheckbox.prop('disabled', false);

    const visIds = getVisibleModIds();
    const st = activeState();
    dom.$selectAllCheckbox.prop('checked', visIds.length > 0 && visIds.every(id => st && !!st.checked[id]));
  };

  const updateCatCheckbox = (ci) => {
    const ids = getVisibleModIdsInCategory(ci);
    const st = activeState();
    dom.$sections.find(`#mc-cat-check-${ci}`).prop('checked', ids.length > 0 && ids.every(id => st && !!st.checked[id]));
  };

  const updateSubcatCheckbox = (ci, si) => {
    const ids = getVisibleModIdsInSubcategory(ci, si);
    const st = activeState();
    dom.$sections.find(`#mc-subcat-check-${ci}_${si}`).prop('checked', ids.length > 0 && ids.every(id => st && !!st.checked[id]));
  };

  const updateSelectMeta = () => {
    let catN = 0, subN = 0, modN = 0;
    if (!activeKey()) {
      dom.$metaCats.text('0 categories');
      dom.$metaSubs.text('0 subcategories');
      dom.$metaMods.text('0 modifiers');
      return;
    }
    dom.$sections.find('.mc-section:visible').each(function () {
      if ($(this).data('scaler') || $(this).data('type') === 'user_input') {
        catN++;
        modN++;
        return;
      }
      catN++;
      subN += $(this).find('.mc-subsection:visible').length;
      modN += $(this).find('.mc-mod-item:visible').length;
    });
    dom.$metaCats.text(`${catN} categor${catN === 1 ? 'y' : 'ies'}`);
    dom.$metaSubs.text(`${subN} subcategor${subN === 1 ? 'y' : 'ies'}`);
    dom.$metaMods.text(`${modN} modifier${modN === 1 ? '' : 's'}`);
  };

  const clearUserInputStoreKey = (st, storeKey) => {
    delete st.userInputVals[storeKey];
    const $input = dom.$sections.find(`#mc-user-input-${storeKey}`);
    if ($input.length) {
      $input.val('').removeClass('mc-pos mc-neg mc-neu').addClass('mc-neu');
    }
    dom.$sections.find(`#mc-user-input-unit-${storeKey}`).removeClass('mc-pos mc-neg mc-neu').addClass('mc-neu');
    dom.$sections.find(`#mc-user-input-derived-${storeKey}`).val('').removeClass('mc-pos mc-neg mc-neu').addClass('mc-neu');
    dom.$sections.find(`#mc-user-input-derived-unit-${storeKey}`).removeClass('mc-pos mc-neg mc-neu').addClass('mc-neu');
  };

  const clearCategory = (ci) => {
    const key = activeKey();
    if (!key) return;
    const data = DATA[key];
    if (!data || !data.categories[ci]) return;
    const cat = data.categories[ci];
    if (!categoryMatchesAllowed(cat.name)) return;
    const st = getModState(key);

    if (cat.type === 'scaler') {
      setScalerValue(ci, cat.scaleMin, false);
      applyFilters();
      recalc();
      return;
    }

    if (cat.type === 'user_input') {
      const inputs = cat.user_inputs || (cat.user_input ? [cat.user_input] : []);
      inputs.forEach((input, idx) => {
        const storeKey = inputs.length > 1 ? `${ci}_${idx}` : `${ci}`;
        clearUserInputStoreKey(st, storeKey);
      });
      (cat.subcategories || []).forEach((sub, si) => {
        if (sub.type !== 'user_input') return;
        const subInputs = sub.user_inputs || (sub.user_input ? [sub.user_input] : []);
        subInputs.forEach((input, idx) => {
          const storeKey = subInputs.length > 1 ? `${ci}_${si}_${idx}` : `${ci}_${si}`;
          clearUserInputStoreKey(st, storeKey);
        });
      });
      renderSelectedList();
      recalc();
      return;
    }

    (cat.subcategories || []).forEach((sub, si) => {
      if (sub.type === 'scaler') {
        delete st.scalerVals[`${ci}_${si}`];
        setScalerSubValue(ci, si, sub.scaleMin || 0, false);
      } else if (sub.type === 'user_input') {
        const inputs = sub.user_inputs || (sub.user_input ? [sub.user_input] : []);
        inputs.forEach((input, idx) => {
          const storeKey = inputs.length > 1 ? `${ci}_${si}_${idx}` : `${ci}_${si}`;
          clearUserInputStoreKey(st, storeKey);
        });
      }
    });

    getCatModIds(ci).forEach(id => {
      st.checked[id] = false;
      $(`#${id}`).prop('checked', false);
      $(`#${id}`).closest('.mc-mod-item').find('.mc-mod-val').css('font-weight', 'normal');
    });
    updateCatCheckbox(ci);
    (cat.subcategories || []).forEach((sub, si) => updateSubcatCheckbox(ci, si));
    updateGlobalCheckbox();
    renderSelectedList();
    applyFilters();
    recalc();
  };

  const clearSubcategory = (ci, si) => {
    const key = activeKey();
    if (!key) return;
    const data = DATA[key];
    if (!data || !data.categories[ci]) return;
    const sub = (data.categories[ci].subcategories || [])[si];
    if (!sub) return;
    const st = getModState(key);

    if (sub.type === 'scaler') {
      delete st.scalerVals[`${ci}_${si}`];
      setScalerSubValue(ci, si, sub.scaleMin || 0, false);
    } else if (sub.type === 'user_input') {
      const inputs = sub.user_inputs || (sub.user_input ? [sub.user_input] : []);
      inputs.forEach((input, idx) => {
        const storeKey = inputs.length > 1 ? `${ci}_${si}_${idx}` : `${ci}_${si}`;
        clearUserInputStoreKey(st, storeKey);
      });
    } else {
      getSubcatModIds(ci, si).forEach(id => {
        st.checked[id] = false;
        $(`#${id}`).prop('checked', false);
        $(`#${id}`).closest('.mc-mod-item').find('.mc-mod-val').css('font-weight', 'normal');
      });
    }
    updateSubcatCheckbox(ci, si);
    updateCatCheckbox(ci);
    updateGlobalCheckbox();
    renderSelectedList();
    applyFilters();
    recalc();
  };

  const buildSelectedTagHtml = (label, value, cls, rmHtml) => {
    return `<span class="mc-selected-tag ${mw.html.escape(cls)}">${mw.html.escape(label)} <b>${mw.html.escape(value)}</b> ${rmHtml}</span>`;
  };

  const buildUserInputTags = (st, inputs, prefix, groupCounterRef) => {
    const tags = [];
    inputs.forEach((input, idx) => {
      const storeKey = inputs.length > 1 ? `${prefix}_${idx}` : `${prefix}`;
      const val = st.userInputVals[storeKey];
      if (val !== undefined) {
        groupCounterRef.count++;
        const sv = userInputToSv(input, val);
        const label = input.label || 'Value';
        tags.push(
          buildSelectedTagHtml(
            `${label}:`,
            scalerEffectLabel(input, sv),
            scalerEffectClass(sv),
            `<span class="mc-selected-rm-scaler" data-storekey="${mw.html.escape(storeKey)}">×</span>`
          )
        );
      }
    });
    return tags;
  };

  const renderSelectedList = () => {
    const key = activeKey();
    const data = key ? DATA[key] : null;
    if (!data) {
      dom.$selectedList.hide().empty();
      return;
    }
    const st = getModState(key);
    let total = 0;
    const groupsHtml = [];
    const curBase = parseFloat(dom.$base.val()) || 0;

    data.categories.forEach((cat, ci) => {
      if (!categoryMatchesAllowed(cat.name)) return;
      const groupParts = [];
      const counter = { count: 0 };

      if (cat.type === 'scaler') {
        const sval = st.scalerVals[ci];
        if (sval !== undefined) {
          const sv = scalerValue(cat, sval);
          counter.count++;
          groupParts.push(
            `<div class="mc-selected-tags">` +
            buildSelectedTagHtml(
              `${cat.name}:`,
              `${sval}${cat.unit !== undefined ? cat.unit : ''} → ${scalerEffectLabel(cat, sv)}`,
              scalerEffectClass(sv),
              `<span class="mc-selected-rm-scaler" data-ci="${ci}">×</span>`
            ) +
            `</div>`
          );
        }
      } else if (cat.type === 'user_input') {
        const inputs = cat.user_inputs || (cat.user_input ? [cat.user_input] : []);
        const tags = buildUserInputTags(st, inputs, `${ci}`, counter);
        if (tags.length) {
          groupParts.push(`<div class="mc-selected-tags">${tags.join('')}</div>`);
        }
        (cat.subcategories || []).forEach((sub, si) => {
          if (sub.type !== 'user_input') return;
          const subInputs = sub.user_inputs || (sub.user_input ? [sub.user_input] : []);
          const subTags = buildUserInputTags(st, subInputs, `${ci}_${si}`, counter);
          if (subTags.length) {
            groupParts.push(
              `<div class="mc-selected-subgroup">` +
              `<div class="mc-selected-subhead">` +
              `<span class="mc-selected-subtitle">${mw.html.escape(sub.name)}</span>` +
              `<span class="mc-selected-count">${subTags.length}</span>` +
              `<button type="button" class="mc-clear-sub" data-ci="${ci}" data-si="${si}">Clear</button>` +
              `</div>` +
              `<div class="mc-selected-tags">${subTags.join('')}</div>` +
              `</div>`
            );
          }
        });
      } else {
        const directTags = [];
        (cat.mods || []).forEach((m, mi) => {
          const id = `mc_${ci}_d_${mi}`;
          if (!st.checked[id]) return;
          counter.count++;
          const goodCls = m.good === true ? 'mc-pos' : m.good === false ? 'mc-neg' : 'mc-neu';
          let label = m.label || m.n;
          if (isAffine(m)) {
            const rp = st.currentRP;
            const effectiveSlope = m.affine.slope * (2 / rp);
            const transformed = (curBase - 166.6667) * effectiveSlope + 166.6667;
            const transformedStr = Math.round(transformed * 100) / 100;
            const rpVal = m.rp || (m.affine.slope * 2);
            label = `${m.n} (Base ${transformedStr} / ${Math.round(effectiveSlope * 100) / 100}x RP ${rpVal}%)`;
          }
          directTags.push(buildSelectedTagHtml(
            m.n, label, goodCls, `<span class="mc-selected-rm" data-id="${id}">×</span>`
          ));
        });
        if (directTags.length) {
          groupParts.push(`<div class="mc-selected-tags">${directTags.join('')}</div>`);
        }

        (cat.subcategories || []).forEach((sub, si) => {
          if (sub.type === 'scaler') {
            const storeKey = `${ci}_${si}`;
            const sval = st.scalerVals[storeKey];
            if (sval !== undefined) {
              const sv = scalerValue(sub, sval);
              counter.count++;
              const tagHtml = buildSelectedTagHtml(
                `${sub.name}:`,
                `${sval}${sub.unit !== undefined ? sub.unit : ''} → ${scalerEffectLabel(sub, sv)}`,
                scalerEffectClass(sv),
                `<span class="mc-selected-rm-scaler" data-ci="${ci}" data-si="${si}">×</span>`
              );
              groupParts.push(
                `<div class="mc-selected-subgroup">` +
                `<div class="mc-selected-subhead">` +
                `<span class="mc-selected-subtitle">${mw.html.escape(sub.name)}</span>` +
                `<span class="mc-selected-count">1</span>` +
                `<button type="button" class="mc-clear-sub" data-ci="${ci}" data-si="${si}">Clear</button>` +
                `</div>` +
                `<div class="mc-selected-tags">${tagHtml}</div>` +
                `</div>`
              );
            }
            return;
          }

          if (sub.type === 'user_input') {
            const inputs = sub.user_inputs || (sub.user_input ? [sub.user_input] : []);
            const tags = buildUserInputTags(st, inputs, `${ci}_${si}`, counter);
            if (tags.length) {
              groupParts.push(
                `<div class="mc-selected-subgroup">` +
                `<div class="mc-selected-subhead">` +
                `<span class="mc-selected-subtitle">${mw.html.escape(sub.name)}</span>` +
                `<span class="mc-selected-count">${tags.length}</span>` +
                `<button type="button" class="mc-clear-sub" data-ci="${ci}" data-si="${si}">Clear</button>` +
                `</div>` +
                `<div class="mc-selected-tags">${tags.join('')}</div>` +
                `</div>`
              );
            }
            return;
          }

          const subTags = [];
          (sub.mods || []).forEach((m, mi) => {
            const id = `mc_${ci}_s_${si}_${mi}`;
            if (!st.checked[id]) return;
            counter.count++;
            const goodCls = m.good === true ? 'mc-pos' : m.good === false ? 'mc-neg' : 'mc-neu';
            let label = m.label || m.n;
            if (isAffine(m)) {
              const rp = st.currentRP;
              const effectiveSlope = m.affine.slope * (2 / rp);
              const transformed = (curBase - 166.6667) * effectiveSlope + 166.6667;
              const transformedStr = Math.round(transformed * 100) / 100;
              const rpVal = m.rp || (m.affine.slope * 2);
              label = `${m.n} (Base ${transformedStr} / ${Math.round(effectiveSlope * 100) / 100}x RP ${rpVal}%)`;
            }
            subTags.push(buildSelectedTagHtml(
              m.n, label, goodCls, `<span class="mc-selected-rm" data-id="${id}">×</span>`
            ));
          });
          if (!subTags.length) return;
          groupParts.push(
            `<div class="mc-selected-subgroup">` +
            `<div class="mc-selected-subhead">` +
            `<span class="mc-selected-subtitle">${mw.html.escape(sub.name)}</span>` +
            `<span class="mc-selected-count">${subTags.length}</span>` +
            `<button type="button" class="mc-clear-sub" data-ci="${ci}" data-si="${si}">Clear</button>` +
            `</div>` +
            `<div class="mc-selected-tags">${subTags.join('')}</div>` +
            `</div>`
          );
        });
      }

      if (!counter.count) return;
      total += counter.count;
      groupsHtml.push(
        `<div class="mc-selected-group">` +
        `<div class="mc-selected-group-head">` +
        `<span class="mc-selected-grouptitle">${mw.html.escape(cat.name)}</span>` +
        `<span class="mc-selected-count">${counter.count}</span>` +
        `<button type="button" class="mc-clear-cat" data-ci="${ci}">Clear</button>` +
        `</div>` +
        groupParts.join('') +
        `</div>`
      );
    });

    if (!total) {
      dom.$selectedList.hide().empty();
      return;
    }
    dom.$selectedList.html(
      `<div class="mc-selected-header">` +
      `<span class="mc-selected-heading">Selected modifiers <span class="mc-selected-total">(${total})</span></span>` +
      `<button type="button" class="mc-clear-all" id="mc-clear-all">Clear all</button>` +
      `</div>` +
      `<div class="mc-selected-title-divider"></div>` +
      groupsHtml.join('')
    ).show();
  };

  const filterTextMatches = (str) => !state.filters.text || (str || '').toLowerCase().includes(state.filters.text);

  const modItemVisible = ($item, ignoreText) => {
    const key = activeKey();
    if (!key) return false;
    const st = getModState(key);
    const id = $item.find('input[type=checkbox]').attr('id');
    const name = $item.find('.mc-mod-name').text().toLowerCase();
    const label = $item.find('.mc-mod-val').text().trim();
    const mul = isMultiplicative(label);
    const base = isBase(label);
    const affine = $item.data('affine') === true;
    const isGood = $item.data('good');
    const sel = !!st.checked[id];

    const textOk = ignoreText || !state.filters.text || name.includes(state.filters.text);
    const effectOk = state.filters.effect === 'all' ||
      (state.filters.effect === 'good' && isGood === true) ||
      (state.filters.effect === 'bad' && isGood === false);

    let typeOk = true;
    const inverted = $item.data('inverted') === true;
    let actualMul = mul;
    if (inverted) {
      if (mul) actualMul = false;
      else if (!base && !affine) actualMul = true;
    }
    if (state.filters.type === 'additive') typeOk = !actualMul && !base && !affine;
    else if (state.filters.type === 'multiplicative') typeOk = actualMul;
    else if (state.filters.type === 'base') typeOk = base;
    else if (state.filters.type === 'affine') typeOk = affine;

    const rangeOk = state.filters.range === 'all' || state.filters.range === 'normal';
    const showOk = state.filters.show === 'all' ||
      (state.filters.show === 'selected' && sel) ||
      (state.filters.show === 'unselected' && !sel);

    return textOk && effectOk && typeOk && rangeOk && showOk;
  };

  const applyFilters = () => {
    const key = activeKey();
    const st = key ? getModState(key) : null;
    const fCats = st ? st.filterCats : [];
    const fSubcats = st ? st.filterSubcats : [];
    const rangeFilter = state.filters.range;

    dom.$sections.find('.mc-section').each(function () {
      const $section = $(this);
      const catName = $section.data('cat');
      const catVisible = !fCats.length || fCats.indexOf(catName) !== -1;

      if (!catVisible) {
        $section.hide();
        return;
      }

      if ($section.data('scaler')) {
        if (rangeFilter === 'normal' || rangeFilter === 'randomized' || fSubcats.length > 0) {
          $section.hide();
          return;
        }
        const ci = $section.find('.mc-scaler-input').data('ci');
        const cat = key && DATA[key] && DATA[key].categories[ci];
        if (!cat || !scalerMatchesTypeFilter(cat)) {
          $section.hide();
          return;
        }
        const ig = $section.data('input-good');
        const scalerEffOk = state.filters.effect === 'all' ||
          (state.filters.effect === 'dynamic' && ig === 'dynamic') ||
          (state.filters.effect === 'good' && ig === true) ||
          (state.filters.effect === 'bad' && ig === false);
        const textOk2 = !state.filters.text || (catName || '').toLowerCase().includes(state.filters.text);
        $section.toggle(scalerEffOk && textOk2);
        return;
      }

      if ($section.data('type') === 'user_input') {
        if (rangeFilter === 'normal' || rangeFilter === 'scaler') {
          $section.hide();
          return;
        }
        const typeOk = state.filters.type === 'all' || state.filters.type === 'additive';
        if (!typeOk) {
          $section.hide();
          return;
        }

        if (fSubcats.length > 0) {
          const matchingSubs = $section.find('.mc-subsection').filter(function () {
            return fSubcats.indexOf($(this).data('subcat')) !== -1;
          });
          if (!matchingSubs.length) {
            $section.hide();
            return;
          }
        }

        let anyVisible = false;
        $section.find('.mc-subsection').each(function () {
          const $sub = $(this);
          const subName = $sub.data('subcat');
          const subVisible = !fSubcats.length || fSubcats.indexOf(subName) !== -1;
          if (!subVisible) {
            $sub.hide();
            return;
          }
          let subAny = false;
          $sub.find('.mc-scaler-row').each(function () {
            const rowIg = $(this).data('input-good');
            const rowEffectOk = state.filters.effect === 'all' ||
              (state.filters.effect === 'dynamic' && rowIg === 'dynamic') ||
              (state.filters.effect === 'good' && rowIg === true) ||
              (state.filters.effect === 'bad' && rowIg === false);
            const rowTextOk = !state.filters.text || (subName || '').toLowerCase().includes(state.filters.text) ||
              $(this).find('.mc-scaler-bound').text().toLowerCase().includes(state.filters.text);
            const vis = rowEffectOk && rowTextOk;
            $(this).toggle(vis);
            if (vis) subAny = true;
          });
          $sub.toggle(subAny);
          if (subAny) anyVisible = true;
        });

        if (!fSubcats.length) {
          $section.find('> .mc-scaler-row').each(function () {
            const rowIg = $(this).data('input-good');
            const rowEffectOk = state.filters.effect === 'all' ||
              (state.filters.effect === 'dynamic' && rowIg === 'dynamic') ||
              (state.filters.effect === 'good' && rowIg === true) ||
              (state.filters.effect === 'bad' && rowIg === false);
            const rowTextOk = !state.filters.text || (catName || '').toLowerCase().includes(state.filters.text) ||
              $(this).find('.mc-scaler-bound').text().toLowerCase().includes(state.filters.text);
            const vis = rowEffectOk && rowTextOk;
            $(this).toggle(vis);
            if (vis) anyVisible = true;
          });
        }

        $section.toggle(anyVisible);
        return;
      }

      if (rangeFilter === 'scaler' || rangeFilter === 'randomized') {
        $section.hide();
        return;
      }

      const hasSubcats = $section.find('.mc-subsection').length > 0;
      if (fSubcats.length > 0 && !hasSubcats) {
        $section.hide();
        return;
      }

      let anyVisible = false;
      const catTextOk = filterTextMatches(catName);

      $section.children('.mc-mod-list').find('.mc-mod-item').each(function () {
        const showDirect = !fSubcats.length || !hasSubcats;
        const visible = showDirect && modItemVisible($(this), catTextOk);
        $(this).toggle(visible);
        if (visible) anyVisible = true;
      });

      $section.find('.mc-subsection').each(function () {
        const $sub = $(this);
        const subName = $sub.data('subcat');
        const subVisible = !fSubcats.length || fSubcats.indexOf(subName) !== -1;
        if (!subVisible) {
          $sub.hide();
          return;
        }

        if ($sub.data('scaler')) {
          const ci = $sub.find('.mc-scaler-input').data('ci');
          const si = $sub.find('.mc-scaler-input').data('si');
          const subCat = key && DATA[key] && DATA[key].categories[ci] && (DATA[key].categories[ci].subcategories || [])[si];
          if (rangeFilter === 'normal' || rangeFilter === 'randomized' || !subCat || !scalerMatchesTypeFilter(subCat)) {
            $sub.hide();
            return;
          }
          const ig = subCat.inputGood !== undefined ? subCat.inputGood : 'dynamic';
          const scalerEffOk = state.filters.effect === 'all' ||
            (state.filters.effect === 'dynamic' && ig === 'dynamic') ||
            (state.filters.effect === 'good' && ig === true) ||
            (state.filters.effect === 'bad' && ig === false);
          const textOk = !state.filters.text || (subName || '').toLowerCase().includes(state.filters.text);
          const vis = scalerEffOk && textOk;
          $sub.toggle(vis);
          if (vis) anyVisible = true;
          return;
        }

        if ($sub.data('type') === 'user_input') {
          if (rangeFilter === 'normal' || rangeFilter === 'scaler') {
            $sub.hide();
            return;
          }
          const typeOk = state.filters.type === 'all' || state.filters.type === 'additive';
          if (!typeOk) {
            $sub.hide();
            return;
          }

          let subAnyVisible = false;
          $sub.find('.mc-scaler-row').each(function () {
            const rowIg = $(this).data('input-good');
            const rowEffectOk = state.filters.effect === 'all' ||
              (state.filters.effect === 'dynamic' && rowIg === 'dynamic') ||
              (state.filters.effect === 'good' && rowIg === true) ||
              (state.filters.effect === 'bad' && rowIg === false);
            const rowTextOk = !state.filters.text || (subName || '').toLowerCase().includes(state.filters.text) ||
              $(this).find('.mc-scaler-bound').text().toLowerCase().includes(state.filters.text);
            const vis = rowEffectOk && rowTextOk;
            $(this).toggle(vis);
            if (vis) subAnyVisible = true;
          });
          $sub.toggle(subAnyVisible);
          if (subAnyVisible) anyVisible = true;
          return;
        }

        const subTextOk = filterTextMatches(subName);
        let subAny = false;
        $sub.find('.mc-mod-item').each(function () {
          const visible = modItemVisible($(this), catTextOk || subTextOk);
          $(this).toggle(visible);
          if (visible) subAny = true;
        });
        $sub.toggle(subAny);
        if (subAny) anyVisible = true;
      });

      $section.toggle(anyVisible);
    });

    renderSelectedList();
    updateGlobalCheckbox();
    updateSelectMeta();

    if (key && DATA[key]) {
      DATA[key].categories.forEach((cat, ci) => {
        if (cat.type === 'scaler' || cat.type === 'user_input') return;
        updateCatCheckbox(ci);
        (cat.subcategories || []).forEach((sub, si) => updateSubcatCheckbox(ci, si));
      });
    }
  };

  const renderUserInputRowHtml = (input, storeKey, curVal, isSet, rowInputGood, attrsHtml, includeResetBtn) => {
    const unitLbl = input.unit !== undefined ? input.unit : '';
    const sv = userInputToSv(input, curVal);
    const effectCls = scalerEffectClass(sv);
    const label = input.label || 'Value';

    const isNeutral = !isSet || Number(curVal) === 0;
    const isBad = input.inputGood === false || input.inputGood === 'false' || input.sign === '-';
    const forcedCls = isNeutral
      ? 'mc-neu'
      : (isBad ? 'mc-neg' : (input.inputGood === true || input.inputGood === 'true' ? 'mc-pos' : effectCls));

    let rowHtml = `<div class="mc-scaler-row" style="margin-left:0;" data-input-good="${mw.html.escape(String(rowInputGood))}">`;
    rowHtml += `<span class="mc-scaler-bound">${mw.html.escape(label)}:</span>`;

    if (input.sign) {
      const signCls = input.sign === '+' ? 'mc-pos' : 'mc-neg';
      rowHtml += `<span class="mc-scaler-unit ${signCls}" style="margin-right: -4px;">${mw.html.escape(input.sign)}</span>`;
    }

    if (input.inverted) {
      const baseType = (input.effectType || 'additive').toLowerCase();
      const rawUnit = baseType === 'additive' ? (unitLbl || '%') : 'x';
      const derivedUnit = baseType === 'additive' ? 'x' : (unitLbl || '%');
      const isNegative = input.negative === true || input.sign === '-';
      const derivedVal = baseType === 'additive'
        ? (isNegative ? Math.round((1 - curVal / 100) * 1000) / 1000 : Math.round((1 + curVal / 100) * 1000) / 1000)
        : Math.round((curVal - 1) * 1000) / 10;

      rowHtml += `<input type="number" class="mc-scaler-num mc-user-input-val ${forcedCls}" id="mc-user-input-${storeKey}" ${attrsHtml} value="${Number(curVal)}" step="${Number(input.step) || 'any'}" min="${input.min != null ? Number(input.min) : ''}" max="${input.max != null ? Number(input.max) : ''}">`;
      rowHtml += `<span class="mc-scaler-unit ${forcedCls}" id="mc-user-input-unit-${storeKey}">${mw.html.escape(rawUnit)}</span>`;
      rowHtml += `<span class="mc-scaler-unit mc-neu" style="margin:0 4px;">→</span>`;
      rowHtml += `<input type="number" class="mc-scaler-num mc-user-input-derived ${forcedCls}" id="mc-user-input-derived-${storeKey}" data-storekey="${mw.html.escape(storeKey)}" data-basetype="${mw.html.escape(baseType)}" data-negative="${isNegative}" value="${Number(derivedVal)}" step="any" tabindex="-1">`;
      rowHtml += `<span class="mc-scaler-unit ${forcedCls}" id="mc-user-input-derived-unit-${storeKey}">${mw.html.escape(derivedUnit)}</span>`;
    } else {
      rowHtml += `<input type="number" class="mc-scaler-num mc-user-input-val ${forcedCls}" id="mc-user-input-${storeKey}" ${attrsHtml} value="${Number(curVal)}" step="${Number(input.step) || 'any'}" min="${input.min != null ? Number(input.min) : ''}" max="${input.max != null ? Number(input.max) : ''}">`;
      if (unitLbl) rowHtml += `<span class="mc-scaler-unit ${forcedCls}" id="mc-user-input-unit-${storeKey}">${mw.html.escape(unitLbl)}</span>`;
    }

    if (includeResetBtn) {
      rowHtml += `<button type="button" class="mc-filter-btn mc-scaler-reset" title="Reset modifier" style="margin-left:6px;padding:2px 7px;">↺</button>`;
    }
    rowHtml += `</div>`;
    return rowHtml;
  };

  const renderSubScalerHtml = (sub, ci, si, st) => {
    const storeKey = `${ci}_${si}`;
    const curVal = st.scalerVals[storeKey];
    const dispVal = curVal !== undefined ? curVal : (sub.scaleMin || 0);
    const dispStr = curVal !== undefined ? scalerDisplay(sub, dispVal) : '—';
    const unitLbl = sub.unit !== undefined ? sub.unit : '';
    const initEffectCls = curVal !== undefined ? scalerEffectClass(scalerValue(sub, dispVal)) : 'mc-neu';
    const igood = sub.inputGood !== undefined ? sub.inputGood : 'dynamic';
    const unitCls = curVal !== undefined ? initEffectCls : 'mc-neu';
    const safeSubUrl = safeHref(sub.link);
    let subTitleHtml = safeSubUrl
      ? `<span class="mc-subsection-title"><a href="${mw.html.escape(safeSubUrl)}" target="_blank" rel="noopener noreferrer" style="color:#86abe5;text-decoration:none;">${mw.html.escape(sub.name)}</a></span>`
      : `<span class="mc-subsection-title">${mw.html.escape(sub.name)}</span>`;
    if (sub.tooltip) subTitleHtml += ` <span class="info-icon" title="${mw.html.escape(sub.tooltip)}"></span>`;

    const subEffType = getScalerEffectType(sub);
    const subDerivedInit = curVal !== undefined
      ? (subEffType === 'multiplicative' ? Math.round((1 + scalerValue(sub, curVal)) * 1000) / 1000 : Math.round(scalerValue(sub, curVal) * 1000) / 10)
      : '';

    let html = `<div class="mc-subsection" data-subcat="${mw.html.escape(sub.name)}" data-scaler="1" data-input-good="${mw.html.escape(String(igood))}">`;
    html += `<div class="mc-subsection-header">`;
    html += subTitleHtml + (subEffType === 'base' ? `<input type="text" class="mc-scaler-live ${mw.html.escape(initEffectCls)}" id="mc-scaler-display-${ci}_${si}" value="${mw.html.escape(dispStr)}" size="4">` : '');
    html += `</div>`;
    html += `<div class="mc-scaler-row" style="margin-left:0;">`;
    html += `<span class="mc-scaler-bound ${mw.html.escape(scalerBoundClass(sub, 'min'))}">${Number(sub.scaleMin)}${mw.html.escape(unitLbl)}</span>`;
    html += `<input type="range" class="mc-scaler-input" id="mc-scaler-${ci}_${si}" data-ci="${ci}" data-si="${si}" min="${Number(sub.scaleMin)}" max="${Number(sub.scaleMax)}" step="${Number(sub.step || 0.01)}" value="${Number(dispVal)}">`;
    html += `<span class="mc-scaler-bound ${mw.html.escape(scalerBoundClass(sub, 'max'))}">${Number(sub.scaleMax)}${mw.html.escape(unitLbl)}</span>`;
    html += `<input type="number" class="mc-scaler-num ${initEffectCls}" id="mc-scaler-val-${ci}_${si}" data-ci="${ci}" data-si="${si}" inputmode="decimal" min="${Number(sub.scaleMin)}" max="${Number(sub.scaleMax)}" step="${Number(sub.step || 0.01)}" value="${Number(dispVal)}">`;
    if (unitLbl) html += `<span class="mc-scaler-unit ${mw.html.escape(unitCls)}" id="mc-scaler-unit-${ci}_${si}">${mw.html.escape(unitLbl)}</span>`;
    if (subEffType === 'multiplicative' || subEffType === 'additive') {
      const subDerivedUnit = subEffType === 'multiplicative' ? 'x' : '%';
      html += `<span class="mc-scaler-unit mc-neu" style="margin:0 4px;">→</span>`;
      html += `<input type="number" class="mc-scaler-num mc-scaler-derived ${initEffectCls}" id="mc-scaler-derived-${ci}_${si}" data-ci="${ci}" data-si="${si}" inputmode="decimal" placeholder="—" value="${subDerivedInit}" step="any">`;
      html += `<span class="mc-scaler-unit ${unitCls}" id="mc-scaler-derived-unit-${ci}_${si}">${subDerivedUnit}</span>`;
    }
    html += `<button type="button" class="mc-filter-btn mc-scaler-reset" data-ci="${ci}" data-si="${si}" title="Reset modifier" style="margin-left:6px;padding:2px 7px;">↺</button>`;
    html += `</div>`;
    html += `</div>`;
    return html;
  };

  const renderSubUserInputHtml = (sub, ci, si, st) => {
    const inputs = sub.user_inputs || (sub.user_input ? [sub.user_input] : []);
    const safeSubUrl = safeHref(sub.link);
    let subTitleHtml = safeSubUrl
      ? `<span class="mc-subsection-title"><a href="${mw.html.escape(safeSubUrl)}" target="_blank" rel="noopener noreferrer" style="color:#86abe5;text-decoration:none;">${mw.html.escape(sub.name)}</a></span>`
      : `<span class="mc-subsection-title">${mw.html.escape(sub.name)}</span>`;
    if (sub.tooltip) subTitleHtml += ` <span class="info-icon" title="${mw.html.escape(sub.tooltip)}"></span>`;

    let html = `<div class="mc-subsection" data-subcat="${mw.html.escape(sub.name)}" data-type="user_input" data-input-good="${sub.inputGood !== undefined ? mw.html.escape(String(sub.inputGood)) : 'dynamic'}">`;
    html += `<div class="mc-subsection-header">${subTitleHtml}</div>`;

    inputs.forEach((input, idx) => {
      const storeKey = inputs.length > 1 ? `${ci}_${si}_${idx}` : `${ci}_${si}`;
      const isSet = st.userInputVals[storeKey] !== undefined;
      const curVal = isSet ? st.userInputVals[storeKey] : (input.default || 0);
      const rowInputGood = input.inputGood !== undefined ? input.inputGood : (sub.inputGood !== undefined ? sub.inputGood : 'dynamic');
      const attrs = `data-ci="${ci}" data-si="${si}" ${inputs.length > 1 ? `data-idx="${idx}"` : ''}`;
      html += renderUserInputRowHtml(input, storeKey, curVal, isSet, rowInputGood, attrs, true);
    });

    html += `</div>`;
    return html;
  };

  const renderSections = () => {
    const key = activeKey();
    const data = key ? DATA[key] : null;
    if (!data) {
      dom.$sections.empty();
      return;
    }
    const st = getModState(key);
    let out = '';

    data.categories.forEach((cat, ci) => {
      if (!categoryMatchesAllowed(cat.name)) return;

      if (cat.type === 'scaler') {
        const curVal = st.scalerVals[ci];
        const dispVal = curVal !== undefined ? curVal : cat.scaleMin;
        const dispStr = curVal !== undefined ? scalerDisplay(cat, dispVal) : '—';
        const unitLbl = cat.unit !== undefined ? cat.unit : '';
        const initEffectCls = curVal !== undefined ? scalerEffectClass(scalerValue(cat, dispVal)) : 'mc-neu';
        const igood = cat.inputGood !== undefined ? cat.inputGood : 'dynamic';
        const unitCls = curVal !== undefined ? initEffectCls : 'mc-neu';
        const safeCatUrl = safeHref(cat.link);
        let scalerTitle = safeCatUrl
          ? `<span class="mc-section-title"><a href="${mw.html.escape(safeCatUrl)}" target="_blank" rel="noopener noreferrer" style="color:#86abe5;text-decoration:none;">${mw.html.escape(cat.name)}</a></span>`
          : `<span class="mc-section-title">${mw.html.escape(cat.name)}</span>`;
        if (cat.tooltip) scalerTitle += ` <span class="info-icon" title="${mw.html.escape(cat.tooltip)}"></span>`;

        const effType = getScalerEffectType(cat);
        const derivedInitVal = curVal !== undefined
          ? (effType === 'multiplicative' ? Math.round((1 + scalerValue(cat, curVal)) * 1000) / 1000 : Math.round(scalerValue(cat, curVal) * 1000) / 10)
          : '';

        out += `<div class="mc-section mc-scaler-section" data-cat="${mw.html.escape(cat.name)}" data-scaler="1" data-input-good="${mw.html.escape(String(igood))}">`;
        out += `<div class="mc-section-header">${scalerTitle}${effType === 'base' ? `<input type="text" class="mc-scaler-live ${mw.html.escape(initEffectCls)}" id="mc-scaler-display-${ci}" value="${mw.html.escape(dispStr)}" size="4">` : ''}</div>`;
        out += `<div class="mc-scaler-row">`;
        out += `<span class="mc-scaler-bound ${mw.html.escape(scalerBoundClass(cat, 'min'))}">${Number(cat.scaleMin)}${mw.html.escape(unitLbl)}</span>`;
        out += `<input type="range" class="mc-scaler-input" id="mc-scaler-${ci}" data-ci="${ci}" min="${Number(cat.scaleMin)}" max="${Number(cat.scaleMax)}" step="${Number(cat.step || 0.01)}" value="${Number(dispVal)}">`;
        out += `<span class="mc-scaler-bound ${mw.html.escape(scalerBoundClass(cat, 'max'))}">${Number(cat.scaleMax)}${mw.html.escape(unitLbl)}</span>`;
        out += `<input type="number" class="mc-scaler-num ${initEffectCls}" id="mc-scaler-val-${ci}" data-ci="${ci}" inputmode="decimal" min="${Number(cat.scaleMin)}" max="${Number(cat.scaleMax)}" step="${Number(cat.step || 0.01)}" value="${Number(dispVal)}">`;
        if (unitLbl) out += `<span class="mc-scaler-unit ${mw.html.escape(unitCls)}" id="mc-scaler-unit-${ci}">${mw.html.escape(unitLbl)}</span>`;

        if (effType === 'multiplicative' || effType === 'additive') {
          const derivedUnit = effType === 'multiplicative' ? 'x' : '%';
          out += `<span class="mc-scaler-unit mc-neu" style="margin:0 4px;">→</span>`;
          out += `<input type="number" class="mc-scaler-num mc-scaler-derived ${initEffectCls}" id="mc-scaler-derived-${ci}" data-ci="${ci}" inputmode="decimal" placeholder="—" value="${derivedInitVal}" step="any">`;
          out += `<span class="mc-scaler-unit ${unitCls}" id="mc-scaler-derived-unit-${ci}">${derivedUnit}</span>`;
        }
        out += `<button type="button" class="mc-filter-btn mc-scaler-reset" data-ci="${ci}" title="Reset modifier" style="margin-left:6px;padding:2px 7px;">↺</button>`;
        out += `</div>`;
        out += `</div>`;
        return;
      }

      if (cat.type === 'user_input') {
        const inputs = cat.user_inputs || (cat.user_input ? [cat.user_input] : []);
        const safeCatUrl = safeHref(cat.link);
        let catTitleHtml = safeCatUrl
          ? `<span class="mc-section-title"><a href="${mw.html.escape(safeCatUrl)}" target="_blank" rel="noopener noreferrer" style="color:#86abe5;text-decoration:none;">${mw.html.escape(cat.name)}</a></span>`
          : `<span class="mc-section-title">${mw.html.escape(cat.name)}</span>`;
        if (cat.tooltip) catTitleHtml += ` <span class="info-icon" title="${mw.html.escape(cat.tooltip)}"></span>`;

        out += `<div class="mc-section mc-user-input-section" data-cat="${mw.html.escape(cat.name)}" data-type="user_input" data-input-good="${cat.inputGood !== undefined ? mw.html.escape(String(cat.inputGood)) : 'dynamic'}">`;
        out += `<div class="mc-section-header">${catTitleHtml}</div>`;

        inputs.forEach((input, idx) => {
          const storeKey = inputs.length > 1 ? `${ci}_${idx}` : `${ci}`;
          const isSet = st.userInputVals[storeKey] !== undefined;
          const curInputVal = isSet ? st.userInputVals[storeKey] : (input.default || 0);
          const rowInputGood = input.inputGood !== undefined ? input.inputGood : (cat.inputGood !== undefined ? cat.inputGood : 'dynamic');
          const attrs = `data-ci="${ci}" ${inputs.length > 1 ? `data-idx="${idx}"` : ''}`;
          out += renderUserInputRowHtml(input, storeKey, curInputVal, isSet, rowInputGood, attrs, true);
        });

        (cat.subcategories || []).forEach((sub, si) => {
          if (sub.type === 'scaler') out += renderSubScalerHtml(sub, ci, si, st);
          if (sub.type === 'user_input') out += renderSubUserInputHtml(sub, ci, si, st);
        });

        out += `</div>`;
        return;
      }

      const subcats = cat.subcategories || [];
      const modCount = countCatMods(cat);
      if (modCount === 0 && !subcats.length) return;

      const countBadge = subcats.length
        ? `<span class="mc-section-count mc-section-count-dual" title="${Number(subcats.length)} subcategories, ${modCount} modifiers">${Number(subcats.length)} · ${Number(modCount)}</span>`
        : `<span class="mc-section-count">${Number(modCount)}</span>`;

      const safeCatModUrl = safeHref(cat.link);
      let catTitleHtml = safeCatModUrl
        ? `<span class="mc-section-title"><a href="${mw.html.escape(safeCatModUrl)}" target="_blank" rel="noopener noreferrer" style="color:#86abe5;text-decoration:none;">${mw.html.escape(cat.name)}</a></span>`
        : `<span class="mc-section-title">${mw.html.escape(cat.name)}</span>`;
      if (cat.tooltip) catTitleHtml += ` <span class="info-icon" title="${mw.html.escape(cat.tooltip)}"></span>`;

      out += `<div class="mc-section" data-cat="${mw.html.escape(cat.name)}">`;
      out += `<div class="mc-section-header">`;
      out += `<label class="mc-cat-check-label"><input type="checkbox" class="mc-cat-check" id="mc-cat-check-${ci}" data-ci="${ci}"></label>`;
      out += catTitleHtml + countBadge;
      out += `</div>`;

      if (cat.mods && cat.mods.length) {
        out += `<div class="mc-mod-list">`;
        cat.mods.forEach((m, mi) => {
          const id = `mc_${ci}_d_${mi}`;
          const goodAttr = m.good !== undefined ? `data-good="${Boolean(m.good)}"` : '';
          const affineAttr = isAffine(m) ? ' data-affine="true"' : '';
          const valCls = m.good === true ? 'mc-pos' : m.good === false ? 'mc-neg' : 'mc-neu';
          const tooltipHtml = m.tooltip ? ` title="${mw.html.escape(m.tooltip)}"` : '';
          const displayVal = m.label || m.n;
          out += `<label class="mc-mod-item" ${goodAttr} ${affineAttr} ${tooltipHtml} data-inverted="${Boolean(m.inverted)}">`;
          out += `<input type="checkbox" id="${id}" ${st.checked[id] ? 'checked' : ''} data-affine="${isAffine(m) ? 'true' : 'false'}">`;
          out += `<span class="mc-mod-name">${mw.html.escape(m.n)}</span>`;
          out += `<span class="mc-mod-val ${valCls}">${mw.html.escape(displayVal)}</span>`;
          out += `</label>`;
        });
        out += `</div>`;
      }

      subcats.forEach((sub, si) => {
        if (sub.type === 'scaler') {
          out += renderSubScalerHtml(sub, ci, si, st);
          return;
        }

        if (sub.type === 'user_input') {
          out += renderSubUserInputHtml(sub, ci, si, st);
          return;
        }

        const subCount = (sub.mods || []).length;
        const safeSubModUrl = safeHref(sub.link);
        let subTitleHtml = safeSubModUrl
          ? `<span class="mc-subsection-title"><a href="${mw.html.escape(safeSubModUrl)}" target="_blank" rel="noopener noreferrer" style="color:#86abe5;text-decoration:none;">${mw.html.escape(sub.name)}</a></span>`
          : `<span class="mc-subsection-title">${mw.html.escape(sub.name)}</span>`;
        if (sub.tooltip) subTitleHtml += ` <span class="info-icon" title="${mw.html.escape(sub.tooltip)}"></span>`;

        out += `<div class="mc-subsection" data-subcat="${mw.html.escape(sub.name)}">`;
        out += `<div class="mc-subsection-header">`;
        out += `<label class="mc-cat-check-label"><input type="checkbox" class="mc-subcat-check" id="mc-subcat-check-${ci}_${si}" data-ci="${ci}" data-si="${si}"></label>`;
        out += subTitleHtml + `<span class="mc-section-count">${Number(subCount)}</span>`;
        out += `</div>`;
        out += `<div class="mc-mod-list">`;
        (sub.mods || []).forEach((m, mi) => {
          const id = `mc_${ci}_s_${si}_${mi}`;
          const goodAttr = m.good !== undefined ? `data-good="${Boolean(m.good)}"` : '';
          const affineAttr = isAffine(m) ? ' data-affine="true"' : '';
          const valCls = m.good === true ? 'mc-pos' : m.good === false ? 'mc-neg' : 'mc-neu';
          const tooltipHtml = m.tooltip ? ` title="${mw.html.escape(m.tooltip)}"` : '';
          const displayVal = m.label || m.n;
          out += `<label class="mc-mod-item" ${goodAttr} ${affineAttr} ${tooltipHtml} data-inverted="${Boolean(m.inverted)}">`;
          out += `<input type="checkbox" id="${id}" ${st.checked[id] ? 'checked' : ''} data-affine="${isAffine(m) ? 'true' : 'false'}">`;
          out += `<span class="mc-mod-name">${mw.html.escape(m.n)}</span>`;
          out += `<span class="mc-mod-val ${valCls}">${mw.html.escape(displayVal)}</span>`;
          out += `</label>`;
        });
        out += `</div></div>`;
      });

      out += `</div>`;
    });

    dom.$sections.html(out);

    data.categories.forEach((cat, ci) => {
      if (cat.type === 'scaler' || cat.type === 'user_input') return;
      if (!categoryMatchesAllowed(cat.name)) return;
      updateCatCheckbox(ci);
      (cat.subcategories || []).forEach((sub, si) => updateSubcatCheckbox(ci, si));
    });
    updateGlobalCheckbox();

    dom.$sections.off('input', '.mc-scaler-input').on('input', '.mc-scaler-input', function () {
      const ci = parseInt($(this).data('ci'), 10);
      const si = $(this).data('si');
      const key2 = activeKey();
      if (!key2 || !DATA[key2] || !DATA[key2].categories[ci]) return;
      const cat2 = si !== undefined
        ? (DATA[key2].categories[ci].subcategories || [])[parseInt(si, 10)]
        : DATA[key2].categories[ci];
      if (!cat2 || cat2.type !== 'scaler') return;
      setScalerSubValue(ci, si, parseFloat($(this).val()), true);
    });

    dom.$sections.off('focus', '.mc-scaler-num').on('focus', '.mc-scaler-num', function () {
      this.select();
    });

    dom.$sections.off('blur', '.mc-scaler-num').on('blur', '.mc-scaler-num:not(.mc-user-input-derived):not(.mc-scaler-derived)', function () {
      const ci = parseInt($(this).data('ci'), 10);
      const si = $(this).data('si');
      commitScalerSubNum(ci, si);
    });

    dom.$sections.off('keydown', '.mc-scaler-num').on('keydown', '.mc-scaler-num:not(.mc-user-input-derived):not(.mc-scaler-derived)', function (e) {
      if (e.key === 'Enter') {
        e.preventDefault();
        const ci = parseInt($(this).data('ci'), 10);
        const si = $(this).data('si');
        commitScalerSubNum(ci, si);
        this.blur();
      }
    });

    const commitScalerDerived = (el) => {
      const $elInput = $(el);
      const ci = parseInt($elInput.data('ci'), 10);
      const si = $elInput.data('si');
      const key2 = activeKey();
      if (!key2 || !DATA[key2] || !DATA[key2].categories[ci]) return;
      const cat2 = si !== undefined
        ? (DATA[key2].categories[ci].subcategories || [])[parseInt(si, 10)]
        : DATA[key2].categories[ci];
      if (!cat2 || cat2.type !== 'scaler') return;

      const rawStr = ($elInput.val() || '').trim();
      if (rawStr === '' || rawStr === '-' || rawStr === '.' || rawStr === '-.') {
        setScalerSubValue(ci, si, cat2.scaleMin, false);
        return;
      }
      const num = parseFloat(rawStr);
      if (isNaN(num)) {
        setScalerSubValue(ci, si, cat2.scaleMin, false);
        return;
      }
      const effType = getScalerEffectType(cat2);
      const targetSv = effType === 'multiplicative' ? (num - 1) : (num / 100);
      const rawInputVal = scalerInverse(cat2, targetSv);
      setScalerSubValue(ci, si, rawInputVal, true);

      const finalSv = scalerValue(cat2, rawInputVal);
      const snappedDerived = effType === 'multiplicative'
        ? (Math.round((1 + finalSv) * 1000) / 1000)
        : (Math.round(finalSv * 1000) / 10);
      $elInput.val(snappedDerived);
    };

    dom.$sections.off('blur', '.mc-scaler-derived').on('blur', '.mc-scaler-derived', function () {
      commitScalerDerived(this);
    });

    dom.$sections.off('keydown', '.mc-scaler-derived').on('keydown', '.mc-scaler-derived', function (e) {
      if (e.key === 'Enter') {
        e.preventDefault();
        commitScalerDerived(this);
        this.blur();
      }
    });

    dom.$sections.off('click', '.mc-scaler-reset').on('click', '.mc-scaler-reset', function () {
      const $row = $(this).closest('.mc-scaler-row');
      const $userInput = $row.find('.mc-user-input-val');
      if ($userInput.length) {
        $userInput.val(0).trigger('input');
        const storeKey = $userInput.attr('id').replace('mc-user-input-', '');
        const $derived = dom.$sections.find(`#mc-user-input-derived-${storeKey}`);
        if ($derived.length) {
          const baseType = $derived.data('basetype');
          $derived.val(baseType === 'additive' ? 1 : 0);
        }
        return;
      }

      const ci = parseInt($(this).data('ci'), 10);
      const si = $(this).data('si');
      const key2 = activeKey();
      if (!key2 || !DATA[key2] || !DATA[key2].categories[ci]) return;
      const cat2 = si !== undefined
        ? (DATA[key2].categories[ci].subcategories || [])[parseInt(si, 10)]
        : DATA[key2].categories[ci];
      if (!cat2 || cat2.type !== 'scaler') return;
      setScalerSubValue(ci, si, cat2.scaleMin, false);
      dom.$sections.find(`#mc-scaler-derived-${si !== undefined ? `${ci}_${si}` : `${ci}`}`).val('');
    });

    dom.$sections.off('input', '.mc-user-input-val').on('input', '.mc-user-input-val', function () {
      const key2 = activeKey();
      if (!key2) return;
      const data2 = DATA[key2];
      if (!data2) return;

      const $input = $(this);
      const storeKey = $input.attr('id').replace('mc-user-input-', '');
      const ci = parseInt($input.data('ci'), 10);
      const si = $input.data('si') !== undefined ? parseInt($input.data('si'), 10) : undefined;
      const idx = $input.data('idx') !== undefined ? parseInt($input.data('idx'), 10) : undefined;

      const st2 = getModState(key2);
      const raw = $input.val().trim();
      const minAttr = $input.attr('min');
      const maxAttr = $input.attr('max');
      const min = minAttr !== undefined ? parseFloat(minAttr) : NaN;
      const max = maxAttr !== undefined ? parseFloat(maxAttr) : NaN;
      let num = parseFloat(raw);
      if (!isNaN(num)) {
        if (!isNaN(min) && num < min) {
          num = min;
          $input.val(min);
        }
        if (!isNaN(max) && num > max) {
          num = max;
          $input.val(max);
        }
      } else {
        num = NaN;
      }

      if (raw === '' || isNaN(num)) {
        delete st2.userInputVals[storeKey];
        $(this).removeClass('mc-pos mc-neg mc-neu').addClass('mc-neu');
        dom.$sections.find(`#mc-user-input-unit-${storeKey}`).removeClass('mc-pos mc-neg mc-neu').addClass('mc-neu');
        const $derived = dom.$sections.find(`#mc-user-input-derived-${storeKey}`);
        if ($derived[0] !== document.activeElement) $derived.val('');
        $derived.removeClass('mc-pos mc-neg mc-neu').addClass('mc-neu');
        dom.$sections.find(`#mc-user-input-derived-unit-${storeKey}`).removeClass('mc-pos mc-neg mc-neu').addClass('mc-neu');
      } else {
        if (num === 0) delete st2.userInputVals[storeKey];
        else st2.userInputVals[storeKey] = num;

        let cat2, inputObj;
        if (si !== undefined) {
          cat2 = data2 && data2.categories[ci] && (data2.categories[ci].subcategories || [])[si];
        } else {
          cat2 = data2 && data2.categories[ci];
        }
        if (cat2) {
          const inputs = cat2.user_inputs || (cat2.user_input ? [cat2.user_input] : []);
          inputObj = idx !== undefined ? inputs[idx] : inputs[0];
        }

        if (cat2 && inputObj) {
          const sv = userInputToSv(inputObj, num);
          const isBad = inputObj.inputGood === false || inputObj.inputGood === 'false' || inputObj.sign === '-';
          const forcedCls = num === 0
            ? 'mc-neu'
            : (isBad ? 'mc-neg' : (inputObj.inputGood === true || inputObj.inputGood === 'true' ? 'mc-pos' : scalerEffectClass(sv)));

          $(this).removeClass('mc-pos mc-neg mc-neu').addClass(forcedCls);
          dom.$sections.find(`#mc-user-input-unit-${storeKey}`).removeClass('mc-pos mc-neg mc-neu').addClass(forcedCls);
          if (inputObj.inverted) {
            const baseType = (inputObj.effectType || 'additive').toLowerCase();
            const isNegative = inputObj.negative === true || inputObj.sign === '-';
            const derivedVal = baseType === 'additive'
              ? (isNegative ? Math.round((1 - num / 100) * 1000) / 1000 : Math.round((1 + num / 100) * 1000) / 1000)
              : Math.round((num - 1) * 1000) / 10;
            const $derived = dom.$sections.find(`#mc-user-input-derived-${storeKey}`);
            if ($derived[0] !== document.activeElement) $derived.val(derivedVal);
            $derived.removeClass('mc-pos mc-neg mc-neu').addClass(forcedCls);
            dom.$sections.find(`#mc-user-input-derived-unit-${storeKey}`).removeClass('mc-pos mc-neg mc-neu').addClass(forcedCls);
          }
        } else {
          const cls = num === 0 ? 'mc-neu' : scalerEffectClass(userInputToSv({ effectType: 'additive' }, num));
          $(this).removeClass('mc-pos mc-neg mc-neu').addClass(cls);
          dom.$sections.find(`#mc-user-input-unit-${storeKey}`).removeClass('mc-pos mc-neg mc-neu').addClass(cls);
        }
      }
      renderSelectedList();
      recalc();
    });

    dom.$sections.off('input', '.mc-user-input-derived').on('input', '.mc-user-input-derived', function () {
      const storeKey = $(this).data('storekey');
      const baseType = $(this).data('basetype');
      const isNegative = $(this).data('negative') === true;
      const derivedRaw = parseFloat($(this).val());
      if (isNaN(derivedRaw)) return;

      let rawVal;
      if (baseType === 'additive') {
        rawVal = isNegative
          ? Math.round((1 - derivedRaw) * 10000) / 100
          : Math.round((derivedRaw - 1) * 10000) / 100;
      } else {
        rawVal = Math.round((1 + derivedRaw / 100) * 10000) / 10000;
      }

      const $primary = dom.$sections.find(`#mc-user-input-${storeKey}`);
      if ($primary.length) {
        $primary.val(rawVal).trigger('input');
      }
    });

    dom.$sections.off('focus', '.mc-scaler-live').on('focus', '.mc-scaler-live', function () {
      this.select();
    });

    dom.$sections.off('blur', '.mc-scaler-live').on('blur', '.mc-scaler-live', function () {
      const id = $(this).attr('id').replace('mc-scaler-display-', '');
      const parts = id.split('_');
      const ci = parseInt(parts[0], 10);
      const si = parts.length > 1 ? parts[1] : undefined;
      handleDisplayInputBlurSub(this, ci, si);
    });

    dom.$sections.off('keydown', '.mc-scaler-live').on('keydown', '.mc-scaler-live', function (e) {
      if (e.key === 'Enter') {
        e.preventDefault();
        const id = $(this).attr('id').replace('mc-scaler-display-', '');
        const parts = id.split('_');
        const ci = parseInt(parts[0], 10);
        const si = parts.length > 1 ? parts[1] : undefined;
        handleDisplayInputBlurSub(this, ci, si);
        this.blur();
      }
    });

    dom.$sections.off('change', '.mc-mod-item input[type=checkbox][data-affine="true"]')
      .on('change', '.mc-mod-item input[type=checkbox][data-affine="true"]', function () {
        const $cb = $(this);
        const id = $cb.attr('id');
        const st2 = activeState();
        if (!st2) return;
        if ($cb.prop('checked')) {
          dom.$sections.find('.mc-mod-item input[type=checkbox][data-affine="true"]').not(this).each(function () {
            if (this.checked) {
              this.checked = false;
              st2.checked[this.id] = false;
            }
          });
          st2.activeAffineId = id;
        } else if (st2.activeAffineId === id) {
          st2.activeAffineId = null;
        }
        st2.checked[id] = $cb.prop('checked');
        const parts = id.split('_');
        const ci = parseInt(parts[1], 10);
        updateCatCheckbox(ci);
        if (parts[2] === 's') updateSubcatCheckbox(ci, parseInt(parts[3], 10));
        updateGlobalCheckbox();
        applyFilters();
        recalc();
      });

    dom.$sections.off('change', '.mc-mod-item input[type=checkbox]:not([data-affine="true"])')
      .on('change', '.mc-mod-item input[type=checkbox]:not([data-affine="true"])', function () {
        const st2 = activeState();
        if (!st2) return;
        st2.checked[this.id] = this.checked;
        const parts = this.id.split('_');
        const ci = parseInt(parts[1], 10);
        if (parts[2] === 's') updateSubcatCheckbox(ci, parseInt(parts[3], 10));
        updateCatCheckbox(ci);
        updateGlobalCheckbox();
        applyFilters();
        recalc();
      });

    dom.$sections.off('change', '.mc-mod-item input[type=checkbox]')
      .on('change', '.mc-mod-item input[type=checkbox]', function () {
        const $item = $(this).closest('.mc-mod-item');
        const $val = $item.find('.mc-mod-val');
        $val.css('font-weight', $(this).is(':checked') ? 'bold' : 'normal');
      });

    updateTypeFilterAvailability();
    applyFilters();
    updateSelectMeta();
  };

  const accumulateSubEffects = (cat, ci, st, totals) => {
    (cat.subcategories || []).forEach((sub, si) => {
      if (sub.type === 'scaler') {
        const storeKey = `${ci}_${si}`;
        const val = st.scalerVals[storeKey];
        if (val !== undefined) {
          const sv = scalerValue(sub, val);
          const t = getScalerEffectType(sub);
          if (t === 'base') totals.base += sv;
          else if (t === 'multiplicative') totals.mul *= (1 + sv);
          else totals.pct += sv;
        }
      } else if (sub.type === 'user_input') {
        const inputs = sub.user_inputs || (sub.user_input ? [sub.user_input] : []);
        inputs.forEach((input, idx) => {
          const storeKey = inputs.length > 1 ? `${ci}_${si}_${idx}` : `${ci}_${si}`;
          const val = st.userInputVals[storeKey];
          if (val !== undefined) {
            const sv = userInputToSv(input, val);
            const t = getScalerEffectType(input);
            if (t === 'base') totals.base += sv;
            else if (t === 'multiplicative') totals.mul *= (1 + sv);
            else totals.pct += sv;
          }
        });
      }
    });
  };

  const getTotals = () => {
    const base = parseFloat(dom.$base.val()) || 0;
    const totals = { transformedBase: base, pct: 0, base: 0, mul: 1 };

    state.loadedModifiers.forEach(key => {
      const data = DATA[key];
      if (!data) return;
      const st = getModState(key);

      if (st.activeAffineId) {
        const parts = st.activeAffineId.split('_');
        const ci = parseInt(parts[1], 10);
        const cat = data.categories[ci];
        if (cat) {
          let lawMod;
          if (parts[2] === 'd') {
            lawMod = cat.mods[parseInt(parts[3], 10)];
          } else if (parts[2] === 's') {
            const sub = (cat.subcategories || [])[parseInt(parts[3], 10)];
            if (sub) lawMod = (sub.mods || [])[parseInt(parts[4], 10)];
          }
          if (lawMod && isAffine(lawMod)) {
            const effectiveSlope = lawMod.affine.slope * (2 / st.currentRP);
            totals.transformedBase = (base - 166.6667) * effectiveSlope + 166.6667;
          }
        }
      }

      data.categories.forEach((cat, ci) => {
        if (!categoryMatchesAllowed(cat.name)) return;

        if (cat.type === 'scaler') {
          const val = st.scalerVals[ci];
          if (val !== undefined) {
            const sv = scalerValue(cat, val);
            const t = getScalerEffectType(cat);
            if (t === 'base') totals.base += sv;
            else if (t === 'multiplicative') totals.mul *= (1 + sv);
            else totals.pct += sv;
          }
          return;
        }

        if (cat.type === 'user_input') {
          const inputs = cat.user_inputs || (cat.user_input ? [cat.user_input] : []);
          inputs.forEach((input, idx) => {
            const storeKey = inputs.length > 1 ? `${ci}_${idx}` : `${ci}`;
            const val = st.userInputVals[storeKey];
            if (val !== undefined) {
              const sv = userInputToSv(input, val);
              const t = getScalerEffectType(input);
              if (t === 'base') totals.base += sv;
              else if (t === 'multiplicative') totals.mul *= (1 + sv);
              else totals.pct += sv;
            }
          });
          accumulateSubEffects(cat, ci, st, totals);
          return;
        }

        accumulateSubEffects(cat, ci, st, totals);

        forEachModInCat(cat, ci, (m, id) => {
          if (!st.checked[id] || isAffine(m)) return;
          const eType = getModEffectType(m);
          if (eType === 'base') totals.base += m.v;
          else if (eType === 'multiplicative') totals.mul *= (1 + m.v);
          else totals.pct += m.v;
        });
      });
    });

    state.customs.forEach(c => {
      if (c.isBase) totals.base += c.v;
      else if (c.isMul) totals.mul *= (1 + c.v);
      else totals.pct += c.v;
    });

    return totals;
  };

  const formatNumber = (num) => {
    if (!isFinite(num)) return '∞';
    const parts = num.toFixed(2).split('.');
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return parts.join('.');
  };

  const recalc = () => {
    const base = parseFloat(dom.$base.val()) || 0;
    const basePctVal = parseFloat(dom.$basePct.val());
    const basePct = isNaN(basePctVal) ? 1 : (basePctVal / 100);

    const totals = getTotals();
    const { transformedBase, pct: totalPct, base: totalBase, mul: totalMul } = totals;
    const effBase = transformedBase + totalBase;
    const result = effBase * (basePct + totalPct) * totalMul;

    const activeNames = [];
    state.loadedModifiers.forEach(key => {
      const data = DATA[key];
      if (!data) return;
      const st = getModState(key);

      data.categories.forEach((cat, ci) => {
        if (!categoryMatchesAllowed(cat.name)) return;

        if (cat.type === 'scaler') {
          const val = st.scalerVals[ci];
          if (val !== undefined) {
            const sv = scalerValue(cat, val);
            activeNames.push(`${formatScalerActiveName(cat, val, sv)} [${data.label}]`);
          }
        }
        if (cat.type === 'user_input') {
          const inputs = cat.user_inputs || (cat.user_input ? [cat.user_input] : []);
          inputs.forEach((input, idx) => {
            const storeKey = inputs.length > 1 ? `${ci}_${idx}` : `${ci}`;
            const val = st.userInputVals[storeKey];
            if (val !== undefined) {
              const sv = userInputToSv(input, val);
              const label = input.label || 'Value';
              activeNames.push(`${label}: ${scalerEffectLabel(input, sv)} [${data.label}]`);
            }
          });
        }

        (cat.subcategories || []).forEach((sub, si) => {
          if (sub.type === 'scaler') {
            const storeKey = `${ci}_${si}`;
            const val = st.scalerVals[storeKey];
            if (val !== undefined) {
              const sv = scalerValue(sub, val);
              activeNames.push(`${sub.name}: ${val}${sub.unit || ''} → ${scalerEffectLabel(sub, sv)} [${data.label}]`);
            }
          } else if (sub.type === 'user_input') {
            const inputs = sub.user_inputs || (sub.user_input ? [sub.user_input] : []);
            inputs.forEach((input, idx) => {
              const storeKey = inputs.length > 1 ? `${ci}_${si}_${idx}` : `${ci}_${si}`;
              const val = st.userInputVals[storeKey];
              if (val !== undefined) {
                const sv = userInputToSv(input, val);
                const label = input.label || 'Value';
                activeNames.push(`${label}: ${scalerEffectLabel(input, sv)} [${data.label}]`);
              }
            });
          }
        });

        forEachModInCat(cat, ci, (m, id) => {
          if (!st.checked[id] || isAffine(m)) return;
          activeNames.push((m.label || m.n) + ` [${data.label}]`);
        });
      });
    });

    const toggleActiveCount = activeNames.length;
    if (dom.$tabToggleBadge) {
      if (toggleActiveCount > 0) dom.$tabToggleBadge.text(toggleActiveCount).show();
      else dom.$tabToggleBadge.hide();
    }

    state.customs.forEach(c => activeNames.push(c.label + ' [Custom Modifier]'));

    const customActiveCount = state.customs.length;
    if (dom.$tabCustomBadge) {
      if (customActiveCount > 0) dom.$tabCustomBadge.text(customActiveCount).show();
      else dom.$tabCustomBadge.hide();
    }

    dom.$rBase.text(formatNumber(base));
    dom.$rMods.text(activeNames.length ? activeNames.join(', ') : 'none');
    dom.$rResult.text(formatNumber(result));
    const basePctDisplay = isNaN(basePctVal) ? 1 : (basePctVal / 100);
    const basePart = totals.base !== 0
      ? `(${formatNumber(totals.transformedBase)} + ${formatNumber(totals.base)})`
      : formatNumber(totals.transformedBase);
    dom.$rFormula.text(`${basePart} × (${((basePctDisplay + totals.pct) * 100).toFixed(1)}%) × ${totals.mul.toFixed(2)}x = ${formatNumber(result)}`);

    if (dom.$panelFormula.is(':visible')) calcFormula();
  };

  const renderCustomTags = () => {
    dom.$customTags.empty();
    if (!state.customs.length) return;

    state.customs.forEach((c, idx) => {
      let effectiveSign = c.sign;
      if (c.type === 'multiplicative') {
        effectiveSign = c.rawVal >= 1 ? '+' : '-';
      }
      if (state.customSignFilter !== 'all' && effectiveSign !== state.customSignFilter) return;
      if (state.customTypeFilter !== 'all' && c.type !== state.customTypeFilter) return;

      const $tag = $('<span>')
        .addClass('mc-selected-tag')
        .css({ cursor: 'pointer', fontSize: '12px', display: 'inline-flex', alignItems: 'center' })
        .html(
          `<span class="mc-chip-label">${mw.html.escape(c.label)}</span>` +
          ` <span class="mc-custom-rm" data-cidx="${idx}" title="Remove" style="margin-left: 6px; font-weight: bold;">×</span>`
        )
        .on('click', function (e) {
          if ($(e.target).hasClass('mc-custom-rm')) return;

          customEditIndex = idx;
          customSign = c.sign || '+';
          customType = c.type || 'additive';
          dom.$customName.val(c.name);
          dom.$customVal.val(c.rawVal);
          dom.$warning.hide();

          $el.find('#mc-c-sign-btns .mc-filter-btn').removeClass('mc-filter-active');
          $el.find(`#mc-c-sign-btns .mc-filter-btn[data-sign="${customSign}"]`).addClass('mc-filter-active');
          $el.find('#mc-c-type-btns .mc-filter-btn').removeClass('mc-filter-active');
          $el.find(`#mc-c-type-btns .mc-filter-btn[data-type="${customType}"]`).addClass('mc-filter-active');

          $el.find('#mc-c-sign-btns').toggle(customType !== 'multiplicative');
          $el.find('#mc-add-btn').text('Update');
          $el.find('#mc-cancel-edit-btn').show();
        });
      dom.$customTags.append($tag);
    });
  };

  const clearCustomInputs = () => {
    dom.$customName.val('');
    dom.$customVal.val('');
    dom.$warning.hide();
    customEditIndex = -1;
    dom.$customName.attr('placeholder', 'Modifier name');
    dom.$customVal.attr('placeholder', 'Value');
    $el.find('#mc-add-btn').text('Add');
    $el.find('#mc-cancel-edit-btn').hide();
  };

  const resetCustomUI = () => {
    clearCustomInputs();
    $el.find('#mc-clear-custom-btn').data('confirming', false).text('Clear All');
    customSign = '+';
    customType = 'additive';

    $el.find('#mc-c-sign-btns .mc-filter-btn').removeClass('mc-filter-active');
    $el.find('#mc-c-sign-btns .mc-filter-btn[data-sign="+"]').addClass('mc-filter-active');
    $el.find('#mc-c-type-btns .mc-filter-btn').removeClass('mc-filter-active');
    $el.find('#mc-c-type-btns .mc-filter-btn[data-type="additive"]').addClass('mc-filter-active');

    $el.find('#mc-c-sign-btns').show();
  };

  (function buildUI() {
    const headerHtml = pageTitle
      ? `<div class="mc-page-header"><span class="mc-page-title">${mw.html.escape(pageTitle)} Calculator</span>` +
        (fullCalcLink ? `<span class="mc-page-link">For all modifiers, visit the <a href="${mw.html.escape(fullCalcLink)}">Modifier Calculator</a>.</span>` : '') +
        `</div>`
      : '';

    const availableTags = {};
    modKeys.forEach(k => { const t = DATA[k].tag; if (t) availableTags[t] = true; });
    const tagOrder = ['government', 'diplomacy', 'economy', 'technology', 'military'];
    const buttons = ['<button type="button" id="mc-browse-btn" class="mc-browse-btn">Browse</button>'];
    buttons.push(`<button class="mc-domain-btn${highlightDomain === 'all' ? ' mc-filter-active' : ''}" data-domain="all">All</button>`);
    tagOrder.forEach(tag => {
      if (availableTags[tag]) {
        buttons.push(`<button class="mc-domain-btn mc-domain-${tag}${highlightDomain === tag ? ' mc-filter-active' : ''}" data-domain="${tag}">${mw.html.escape(tag.charAt(0).toUpperCase() + tag.slice(1))}</button>`);
      }
    });
    const domainHtml = `<div class="mc-domain-btns" id="mc-domain-filter">${buttons.join('')}</div>`;

    const html = `
      <div id="mc-wrap">
        ${headerHtml}
        <div class="mc-row">
          <span class="mc-label">Modifier</span>
          <div style="position:relative;flex:1;">
            ${domainHtml}
            <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;">
              <label class="mc-global-select-label" id="mc-multiselect-label" style="font-size:12px;color:#888;cursor:pointer;">
                <input type="checkbox" id="mc-multiselect-toggle" style="width:13px;height:13px;cursor:pointer;"> Multi-select mode
              </label>
            </div>
            <input class="mc-select-search" id="mc-mod-search" type="search" placeholder="Search modifier type e.g. Infantry Attack..." autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false">
            <div id="mc-mod-suggestions"></div>
            <div id="mc-browse-panel"></div>
          </div>
        </div>
        <div id="mc-loaded-chips" style="display:none;flex-wrap:wrap;gap:6px;align-items:center;margin-bottom:10px;"></div>

        <div class="mc-row">
          <span class="mc-label">Base value <span class="info-icon" title="This is your Base value. All modifiers are applied to this number unless a modifier explicitly changes the Base itself.\n\nExample: If Base Research is 15 and you gain +6 Base from Education Spending, the Base becomes 21.\nAll further modifiers now apply to 21 instead of 15.\n\nThere is a select amount of Base modifiers:\n- Base Political Power Gain: 1.8\n- Base Research Gain: 15\n- Base Stability: 50\n- War Exhaustion Gain: -0.025\n- Corruption Gain: -0.25\n- Base Population Growth: 2\n- Project Capacity: 2\n- Political Leader Cap: 7\n- Develop City Cap: 8\n- Diplomatic Actions: 2\n- Stability Hit on Offensive Wars: 0\n- Base Unrest Reduction: 1.2\n- Base Political Leader XP Gain: 15\n- Political Power Cap: 1000"></span></span>
          <input class="mc-base-input" type="number" id="mc-base" value="100" min="0" step="any">
        </div>
        <div class="mc-row">
          <span class="mc-label">Base percentage (%) <span class="info-icon" title="This shows the total modifier effect applied to your Base value.\n\nSome modifiers are added together first (additive stacking), then converted into a single multiplier.\nOthers apply separately as multipliers (multiplicative stacking).\n\nFinal formula:\n(Current Base value + Base modifiers) × (additive modifiers) × multiplicative modifiers = New Base value"></span></span>
          <input class="mc-base-input" type="number" id="mc-base-pct" value="100" min="0">
        </div>

        <div id="mc-current-rp-selector" style="display:none; margin-bottom:1rem;">
          <div class="mc-filter-group">
            <span class="mc-filter-group-label">Current Law RP</span>
            <div class="mc-filter-btns" id="mc-current-rp-btns">
              <button class="mc-filter-btn" data-rp="1">Disarmed 1%</button>
              <button class="mc-filter-btn mc-filter-active" data-rp="2">Volunteer 2%</button>
              <button class="mc-filter-btn" data-rp="5">Limited 5%</button>
              <button class="mc-filter-btn" data-rp="10">Extensive 10%</button>
              <button class="mc-filter-btn" data-rp="25">Required 25%</button>
            </div>
          </div>
        </div>

        <div class="mc-result-card">
          <div class="mc-result-row"><span>Base value</span><span id="mc-r-base">0</span></div>
          <div class="mc-result-row"><span>Active modifiers</span><span id="mc-r-mods" style="text-align:right;max-width:65%">none</span></div>
          <div class="mc-result-divider"></div>
          <div class="mc-result-row mc-result-total"><span>Result</span><span class="mc-result-big" id="mc-r-result">0.00</span></div>
          <div class="mc-formula" id="mc-r-formula">0 × (none) = 0.00</div>
        </div>

        <div class="mc-tabs" id="mc-main-tabs">
          <div class="mc-tab mc-tab-active" data-tab="toggle">Toggle modifiers <span id="mc-tab-toggle-badge" style="display:none;margin-left:5px;padding:1px 6px;font-size:11px;font-weight:bold;background:#800000;color:#fff;"></span></div>
          <div class="mc-tab" data-tab="custom">Custom input modifiers <span id="mc-tab-custom-badge" style="display:none;margin-left:5px;padding:1px 6px;font-size:11px;font-weight:bold;background:#800000;color:#fff;"></span></div>
          <div class="mc-tab" id="mc-formula-tab" data-tab="formula" style="display:none">Formula</div>
        </div>

        <div id="mc-panel-toggle">
          <div id="mc-toggle-filters">
            <input class="mc-filter-input" id="mc-filter" type="text" placeholder="Search modifiers, categories, or subcategories...">
            <div class="mc-filter-group"><span class="mc-filter-group-label">Effect</span><div class="mc-filter-btns" id="mc-filter-effect"><button class="mc-filter-btn mc-filter-active" data-filter="all">All</button><button class="mc-filter-btn mc-filter-good" data-filter="good">Good</button><button class="mc-filter-btn mc-filter-bad" data-filter="bad">Bad</button><button class="mc-filter-btn mc-filter-dynamic" data-filter="dynamic">Dynamic</button></div></div>
            <div class="mc-filter-group"><span class="mc-filter-group-label">Type</span><div class="mc-filter-btns" id="mc-filter-type"><button class="mc-filter-btn mc-filter-active" data-filter="all">All</button><button class="mc-filter-btn" data-filter="additive">Additive</button><button class="mc-filter-btn" data-filter="multiplicative">Multiplicative</button><button class="mc-filter-btn" data-filter="base">Base</button><button class="mc-filter-btn" data-filter="affine">Affine</button></div></div>
            <div class="mc-filter-group"><span class="mc-filter-group-label">Range</span><div class="mc-filter-btns" id="mc-filter-range"><button class="mc-filter-btn mc-filter-active" data-filter="all">All</button><button class="mc-filter-btn" data-filter="normal">Normal</button><button class="mc-filter-btn" data-filter="scaler">Scaler</button><button class="mc-filter-btn" data-filter="randomized">Randomized</button></div></div>
            <div class="mc-filter-group"><span class="mc-filter-group-label">Category</span><div class="mc-filter-btns" id="mc-filter-cats"></div></div>
            <div class="mc-filter-group"><span class="mc-filter-group-label">Subcategory</span><div class="mc-filter-btns" id="mc-filter-subcats"></div></div>
            <div class="mc-filter-group"><span class="mc-filter-group-label">Show</span><div class="mc-filter-btns" id="mc-filter-selected"><button class="mc-filter-btn mc-filter-active" data-filter="all">All</button><button class="mc-filter-btn" data-filter="selected">Selected</button><button class="mc-filter-btn" data-filter="unselected">Unselected</button></div></div>
            <div class="mc-global-select"><label class="mc-global-select-label"><input type="checkbox" id="mc-select-all"> Select all modifiers</label><div class="mc-select-meta" id="mc-select-meta"><span class="mc-meta-pill" id="mc-meta-cats">0 categories</span><span class="mc-meta-pill" id="mc-meta-subs">0 subcategories</span><span class="mc-meta-pill" id="mc-meta-mods">0 modifiers</span></div></div>
            <div id="mc-selected-list" style="margin-top:8px;"></div>
          </div>
          <div id="mc-sections"></div>
        </div>

        <div id="mc-panel-custom" style="display:none">
          <div class="mc-section-title">Add / Edit custom modifier</div>
          <div class="mc-custom-row" style="flex-direction: column; align-items: stretch; gap: 8px;">
            <div id="mc-c-warning" style="color: #f44336; font-size: 12px; display: none; font-weight: bold;"></div>
            <input class="mc-custom-input" id="mc-c-name" placeholder="Modifier name" type="text">

            <div style="display: flex; gap: 8px; align-items: center; flex-wrap: wrap;">
              <div id="mc-c-sign-btns" style="display: flex; gap: 4px;">
                <button class="mc-filter-btn mc-filter-active" data-sign="+" type="button">+</button>
                <button class="mc-filter-btn" data-sign="-" type="button">-</button>
              </div>

              <input class="mc-custom-input" id="mc-c-val" placeholder="Value" type="text" inputmode="decimal" style="flex: 1; min-width: 80px;">

              <div id="mc-c-type-btns" style="display: flex; gap: 4px;">
                <button class="mc-filter-btn mc-filter-active" data-type="additive" type="button">%</button>
                <button class="mc-filter-btn" data-type="multiplicative" type="button">x</button>
                <button class="mc-filter-btn" data-type="base" type="button">Base</button>
              </div>
            </div>

            <div style="display: flex; gap: 8px;">
              <button class="mc-add-btn" id="mc-add-btn" style="flex: 1;">Add</button>
              <button class="mc-add-btn" id="mc-cancel-edit-btn" style="display:none; border-color:#f44336; color:#f44336;">Cancel</button>
              <button class="mc-add-btn" id="mc-clear-custom-btn" style="border-color:#f44336;color:#f44336;">Clear All</button>
            </div>
          </div>

          <div class="mc-filter-group" style="margin-top: 16px; width: 100%; display: flex; align-items: center; gap: 12px;">
            <span class="mc-filter-group-label" style="white-space: nowrap; width: auto; min-width: max-content; margin: 0;">Filter Custom Modifiers</span>
            <div style="display: flex; align-items: center; gap: 8px; flex-wrap: nowrap;">
              <div class="mc-filter-btns" id="mc-custom-sign-filter-btns" style="display: flex; gap: 3px; margin: 0; flex-shrink: 0;">
                <button class="mc-filter-btn mc-filter-active" data-csign="all" type="button">All</button>
                <button class="mc-filter-btn" data-csign="+" type="button">+</button>
                <button class="mc-filter-btn" data-csign="-" type="button">-</button>
              </div>
              <div style="color: #666; font-weight: bold; font-size: 14px; user-select: none; display: flex; align-items: center; height: 32px; flex-shrink: 0; padding: 0 2px;">|</div>
              <div class="mc-filter-btns" id="mc-custom-type-filter-btns" style="display: flex; gap: 3px; margin: 0; flex-shrink: 0; flex-wrap: nowrap;">
                <button class="mc-filter-btn mc-filter-active" data-ctype="all" type="button">All</button>
                <button class="mc-filter-btn" data-ctype="additive" type="button">%</button>
                <button class="mc-filter-btn" data-ctype="multiplicative" type="button">x</button>
                <button class="mc-filter-btn" data-ctype="base" type="button">Base</button>
              </div>
            </div>
          </div>

          <div id="mc-custom-tags" style="display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px;"></div>
        </div>

        <div id="mc-panel-formula" style="display:none">
          <div id="mc-formula-inputs"></div>
          <div class="mc-result-card" style="margin-top:1rem">
            <div class="mc-result-row mc-result-total"><span>Formula Result</span><span class="mc-result-big" id="mc-formula-result">—</span></div>
            <div class="mc-formula" id="mc-formula-expr"></div>
          </div>
        </div>
      </div>`;

    $el.html(html);

    dom.$wrap               = $el.find('#mc-wrap');
    dom.$modSearch          = $el.find('#mc-mod-search');
    dom.$modSuggestions     = $el.find('#mc-mod-suggestions');
    dom.$browsePanel        = $el.find('#mc-browse-panel');
    dom.$loadedChips        = $el.find('#mc-loaded-chips');
    dom.$base               = $el.find('#mc-base');
    dom.$basePct            = $el.find('#mc-base-pct');
    dom.$rpSelector         = $el.find('#mc-current-rp-selector');
    dom.$rpBtns             = $el.find('#mc-current-rp-btns .mc-filter-btn');
    dom.$rBase              = $el.find('#mc-r-base');
    dom.$rMods              = $el.find('#mc-r-mods');
    dom.$rResult            = $el.find('#mc-r-result');
    dom.$rFormula           = $el.find('#mc-r-formula');
    dom.$tabs               = $el.find('#mc-main-tabs .mc-tab');
    dom.$tabToggleBadge     = $el.find('#mc-tab-toggle-badge');
    dom.$tabCustomBadge     = $el.find('#mc-tab-custom-badge');
    dom.$panelToggle        = $el.find('#mc-panel-toggle');
    dom.$panelCustom        = $el.find('#mc-panel-custom');
    dom.$panelFormula       = $el.find('#mc-panel-formula');
    dom.$formulaTab         = $el.find('#mc-formula-tab');
    dom.$filter             = $el.find('#mc-filter');
    dom.$filterCats         = $el.find('#mc-filter-cats');
    dom.$filterSubcats      = $el.find('#mc-filter-subcats');
    dom.$sections           = $el.find('#mc-sections');
    dom.$selectedList       = $el.find('#mc-selected-list');
    dom.$selectAllCheckbox  = $el.find('#mc-select-all');
    dom.$metaCats           = $el.find('#mc-meta-cats');
    dom.$metaSubs           = $el.find('#mc-meta-subs');
    dom.$metaMods           = $el.find('#mc-meta-mods');
    dom.$formulaInputs      = $el.find('#mc-formula-inputs');
    dom.$formulaResult      = $el.find('#mc-formula-result');
    dom.$formulaExpr        = $el.find('#mc-formula-expr');
    dom.$customName         = $el.find('#mc-c-name');
    dom.$customVal          = $el.find('#mc-c-val');
    dom.$customTags         = $el.find('#mc-custom-tags');
    dom.$warning            = $el.find('#mc-c-warning');
    dom.$customSignFilterBtns = $el.find('#mc-custom-sign-filter-btns .mc-filter-btn');
    dom.$customTypeFilterBtns = $el.find('#mc-custom-type-filter-btns .mc-filter-btn');
    dom.$domainBtns         = $el.find('#mc-domain-filter .mc-domain-btn');
    dom.$typeBtns           = $el.find('#mc-filter-type .mc-filter-btn');
    dom.$effectBtns         = $el.find('#mc-filter-effect .mc-filter-btn');
    dom.$rangeBtns          = $el.find('#mc-filter-range .mc-filter-btn');
  })();

  (function bindEvents() {
    $el.find('#mc-multiselect-toggle').on('change', function () {
      state.multiSelectMode = this.checked;
      const q = dom.$modSearch.val().trim();
      if (q) dom.$modSearch.trigger('input');
      if (dom.$browsePanel.is(':visible')) populateBrowsePanel();
    });

    dom.$domainBtns.on('click', handleDomainClick);
    dom.$modSearch.on('input', handleModSearch);

    bindFilterGroup('#mc-filter-effect', 'effect');
    bindFilterGroup('#mc-filter-type', 'type');
    bindFilterGroup('#mc-filter-range', 'range');
    bindFilterGroup('#mc-filter-selected', 'show');

    dom.$filter.on('input', function () {
      state.filters.text = $(this).val().toLowerCase();
      applyFilters();
    });

    dom.$selectAllCheckbox.on('change', handleSelectAll);

    $el.on('change', '.mc-cat-check', function () {
      const key = activeKey();
      if (!key) return;
      const st = getModState(key);
      const ci = parseInt($(this).data('ci'), 10);
      const val = this.checked;
      getVisibleModIdsInCategory(ci).forEach(id => {
        st.checked[id] = val;
        $(`#${id}`).prop('checked', val);
        const $item = $(`#${id}`).closest('.mc-mod-item');
        $item.find('.mc-mod-val').css('font-weight', val ? 'bold' : 'normal');
      });
      updateCatCheckbox(ci);
      const data = DATA[key];
      (data.categories[ci].subcategories || []).forEach((sub, si) => updateSubcatCheckbox(ci, si));
      updateGlobalCheckbox();
      applyFilters();
      recalc();
    });

    $el.on('change', '.mc-subcat-check', function () {
      const key = activeKey();
      if (!key) return;
      const st = getModState(key);
      const ci = parseInt($(this).data('ci'), 10);
      const si = parseInt($(this).data('si'), 10);
      const val = this.checked;
      getVisibleModIdsInSubcategory(ci, si).forEach(id => {
        st.checked[id] = val;
        $(`#${id}`).prop('checked', val);
        const $item = $(`#${id}`).closest('.mc-mod-item');
        $item.find('.mc-mod-val').css('font-weight', val ? 'bold' : 'normal');
      });
      updateSubcatCheckbox(ci, si);
      updateCatCheckbox(ci);
      updateGlobalCheckbox();
      applyFilters();
      recalc();
    });

    $el.on('click', '#mc-clear-all', function () {
      const key = activeKey();
      if (!key) return;
      const data = DATA[key];
      const st = getModState(key);
      getAllModIds().forEach(id => {
        st.checked[id] = false;
        $(`#${id}`).prop('checked', false);
        const $item = $(`#${id}`).closest('.mc-mod-item');
        $item.find('.mc-mod-val').css('font-weight', 'normal');
      });
      st.scalerVals = {};
      st.userInputVals = {};
      st.activeAffineId = null;
      dom.$sections.find('.mc-scaler-input').each(function () {
        const ci = $(this).data('ci');
        const si = $(this).data('si');
        const cat = data && data.categories[ci];
        if (!cat || !categoryMatchesAllowed(cat.name)) return;
        if (si !== undefined) {
          const sub = (cat.subcategories || [])[si];
          if (sub && sub.type === 'scaler') setScalerSubValue(ci, si, sub.scaleMin || 0, false);
        } else if (cat.type === 'scaler') {
          setScalerValue(ci, cat.scaleMin, false);
        }
      });
      dom.$sections.find('.mc-user-input-val').each(function () {
        const ci = parseInt($(this).data('ci'), 10);
        const si = $(this).data('si') !== undefined ? parseInt($(this).data('si'), 10) : undefined;
        const idx = $(this).data('idx') !== undefined ? parseInt($(this).data('idx'), 10) : undefined;
        const cat = data && data.categories[ci];
        if (!cat) return;
        let storeKey;
        if (si !== undefined) {
          const sub = (cat.subcategories || [])[si];
          if (sub && sub.type === 'user_input') {
            const inputs = sub.user_inputs || (sub.user_input ? [sub.user_input] : []);
            storeKey = inputs.length > 1 ? `${ci}_${si}_${idx}` : `${ci}_${si}`;
          }
        } else {
          const inputs = cat.user_inputs || (cat.user_input ? [cat.user_input] : []);
          storeKey = inputs.length > 1 ? `${ci}_${idx}` : `${ci}`;
        }
        if (storeKey) clearUserInputStoreKey(st, storeKey);
      });
      if (data) {
        data.categories.forEach((cat, ci) => {
          if (!categoryMatchesAllowed(cat.name)) return;
          $(`#mc-cat-check-${ci}`).prop('checked', false);
          (cat.subcategories || []).forEach((sub, si) => {
            $(`#mc-subcat-check-${ci}_${si}`).prop('checked', false);
          });
        });
      }
      dom.$selectAllCheckbox.prop('checked', false);
      applyFilters();
      recalc();
    });

    $el.on('click', '.mc-clear-cat', function () {
      clearCategory(parseInt($(this).data('ci'), 10));
    });

    $el.on('click', '.mc-clear-sub', function () {
      clearSubcategory(parseInt($(this).data('ci'), 10), parseInt($(this).data('si'), 10));
    });

    $el.on('click', '.mc-selected-rm', function () {
      const key = activeKey();
      if (!key) return;
      const st = getModState(key);
      const id = $(this).data('id');
      st.checked[id] = false;
      $(`#${id}`).prop('checked', false);
      $(`#${id}`).closest('.mc-mod-item').find('.mc-mod-val').css('font-weight', 'normal');
      const parts = id.split('_');
      const ci = parseInt(parts[1], 10);
      if (parts[2] === 's') updateSubcatCheckbox(ci, parseInt(parts[3], 10));
      updateCatCheckbox(ci);
      updateGlobalCheckbox();
      applyFilters();
      recalc();
    });

    $el.on('click', '.mc-selected-rm-scaler', function () {
      const key = activeKey();
      if (!key) return;
      const st = getModState(key);
      const storeKey = $(this).data('storekey');
      if (storeKey) {
        clearUserInputStoreKey(st, storeKey);
      } else {
        const ci = parseInt($(this).data('ci'), 10);
        const si = $(this).data('si') !== undefined ? parseInt($(this).data('si'), 10) : undefined;
        const cat = DATA[key] && DATA[key].categories[ci];
        if (!cat) return;
        if (si !== undefined) {
          const sub = (cat.subcategories || [])[si];
          if (sub && sub.type === 'scaler') {
            setScalerSubValue(ci, si, sub.scaleMin || 0, false);
          }
        } else if (cat.type === 'scaler') {
          setScalerValue(ci, cat.scaleMin || 0, false);
        }
      }
      applyFilters();
      recalc();
    });

    dom.$tabs.on('click', function () {
      const tab = $(this).data('tab');
      if (tab) switchMainTab(tab);
    });

    $el.find('#mc-c-sign-btns .mc-filter-btn').on('click', function () {
      $el.find('#mc-c-sign-btns .mc-filter-btn').removeClass('mc-filter-active');
      $(this).addClass('mc-filter-active');
      customSign = $(this).data('sign');
    });

    $el.find('#mc-c-type-btns .mc-filter-btn').on('click', function () {
      $el.find('#mc-c-type-btns .mc-filter-btn').removeClass('mc-filter-active');
      $(this).addClass('mc-filter-active');
      customType = $(this).data('type');

      $el.find('#mc-c-sign-btns').toggle(customType !== 'multiplicative');
    });

    $el.find('#mc-cancel-edit-btn').on('click', function () {
      resetCustomUI();
    });

    dom.$customSignFilterBtns.on('click', function () {
      dom.$customSignFilterBtns.removeClass('mc-filter-active');
      $(this).addClass('mc-filter-active');
      state.customSignFilter = $(this).data('csign');
      renderCustomTags();
    });

    dom.$customTypeFilterBtns.on('click', function () {
      dom.$customTypeFilterBtns.removeClass('mc-filter-active');
      $(this).addClass('mc-filter-active');
      state.customTypeFilter = $(this).data('ctype');
      renderCustomTags();
    });

    dom.$customVal.on('input', function () {
      let cleaned = this.value.replace(/[^0-9.]/g, '');
      const firstDot = cleaned.indexOf('.');
      if (firstDot !== -1) {
        cleaned = cleaned.slice(0, firstDot + 1) + cleaned.slice(firstDot + 1).replace(/\./g, '');
      }
      this.value = cleaned;
      dom.$warning.hide();
    });

    dom.$customName.on('input', function () {
      dom.$warning.hide();
    });

    $el.find('#mc-add-btn').on('click', function () {
      const name = dom.$customName.val().trim().slice(0, 120);
      const rawValStr = String(dom.$customVal.val()).trim();
      const rawVal = parseFloat(rawValStr);

      if (!name) {
        dom.$warning.text('Modifier name is required.').show();
        return;
      }
      if (rawValStr === '' || !Number.isFinite(rawVal)) {
        dom.$warning.text('A valid numeric value is required.').show();
        return;
      }
      dom.$warning.hide();

      let v, isBaseFlag = false, isMulFlag = false, label;
      const sign = customSign === '-' ? -1 : 1;
      if (customType === 'base') {
        v = sign * rawVal;
        isBaseFlag = true;
        label = `${name} (${customSign}${rawVal} base)`;
      } else if (customType === 'multiplicative') {
        v = rawVal - 1;
        isMulFlag = true;
        label = `${name} (${rawVal}x)`;
      } else {
        v = sign * rawVal / 100;
        label = `${name} (${customSign}${rawVal}%)`;
      }

      const custom = {
        v,
        isBase: isBaseFlag,
        isMul: isMulFlag,
        label,
        name,
        rawVal,
        sign: customSign,
        type: customType
      };

      if (customEditIndex >= 0 && customEditIndex < state.customs.length) {
        state.customs[customEditIndex] = custom;
      } else {
        state.customs.push(custom);
      }

      clearCustomInputs();
      renderCustomTags();
      recalc();
    });

    $el.on('click', '.mc-custom-rm', function (e) {
      e.stopPropagation();
      const idx = parseInt($(this).data('cidx'), 10);
      if (!Number.isInteger(idx) || idx < 0 || idx >= state.customs.length) return;
      state.customs.splice(idx, 1);
      if (customEditIndex === idx) resetCustomUI();
      else if (customEditIndex > idx) customEditIndex--;
      renderCustomTags();
      recalc();
    });

    let clearCustomConfirmTimer = null;
    $el.find('#mc-clear-custom-btn').on('click', function () {
      const $btn = $(this);
      if (!state.customs.length) return;

      if (!$btn.data('confirming')) {
        $btn.data('confirming', true).text('Confirm?');
        clearCustomConfirmTimer = setTimeout(() => {
          $btn.data('confirming', false).text('Clear All');
        }, 3000);
        return;
      }

      clearTimeout(clearCustomConfirmTimer);
      $btn.data('confirming', false).text('Clear All');
      state.customs = [];
      resetCustomUI();
      renderCustomTags();
      recalc();
    });

    dom.$base.on('input', recalc);
    dom.$basePct.on('input', recalc);
  })();

  dom.$rpBtns.on('click', function () {
    const key = activeKey();
    if (!key) return;
    const rp = parseInt($(this).data('rp'), 10);
    getModState(key).currentRP = rp;
    dom.$rpBtns.removeClass('mc-filter-active');
    $(this).addClass('mc-filter-active');
    renderSelectedList();
    recalc();
  });

  fullClearUI();
  updateSelectMeta();
}