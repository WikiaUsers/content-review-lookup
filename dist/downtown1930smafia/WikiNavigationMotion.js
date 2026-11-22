/* Animate wiki-local WDS menus using the community navigation's motion. */
(function () {
  'use strict';

  if (typeof ResizeObserver !== 'function' || typeof Element.prototype.animate !== 'function') {
    return;
  }

  const navigationSelector = '.fandom-community-header__local-navigation';
  const panelSelector = '.wds-dropdown__content, .wds-dropdown-level-nested__content';
  const extraPanelSelector = [
    '.wiki-tools .wds-dropdown > .wds-dropdown__content',
    '#p-cactions.wds-dropdown__content',
    '.wds-dropdown[class*="ActionDropdown_action-dropdown__"] > .wds-dropdown__content',
    '.wds-dropdown__content[class*="ViewFilter_view-filter-dropdown__"]',
    '.wds-dropdown__content.view-filter__dropdown'
  ].join(', ');
  const extraRowSelector = ':is(' + extraPanelSelector + ') ' +
    ':is(li > a, li > button, [role="option"], [role="menuitem"], .wiki-tool-in-dropdown > a, li[class*="ActionItem_action-item__"], section > .wds-checkbox, button)';
  const groupSelector = '.wds-tabs > .wds-dropdown';
  const rowSelector = ':is(' + panelSelector + ') > .wds-list > li > :is(a, .wds-dropdown__placeholder)';
  // Fandom global navigation/account panels are outside the wiki-menu scope.
  const excludedSelector = [
    '.global-navigation',
    '.global-top-navigation',
    '.mobile-global-navigation',
    '.navigation-panel--right',
    '[data-d1930-menu-motion="off"]'
  ].join(', ');
  const extensionClass = 'd1930-wds-menu';
  const menuStates = new Map();
  const genericRowSelector = [
    'li > a', 'li > button', 'a[href]', 'button',
    '[role="option"]', '[role="menuitem"]',
    '.wds-dropdown__placeholder', '.wds-checkbox', '.user-suggestions li'
  ].join(', ');
  const entranceEase = 'cubic-bezier(0.215, 0.61, 0.355, 1)';
  let refreshQueued = false;

  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const layers = new WeakMap();
  const animationOptions = {
    duration: 220,
    easing: 'cubic-bezier(0.18, 0.86, 0.3, 1)'
  };
  let active = null;
  let departing = null;

  function hideLayer(layer) {
    if (!layer) {
      return;
    }

    layer.surface.getAnimations().forEach(function (animation) {
      animation.cancel();
    });
    layer.surface.hidden = true;
  }

  function clearDeparting() {
    hideLayer(departing);
    departing = null;
  }

  function clearHighlight() {
    if (active) {
      active.row.classList.remove('d1930-wds-highlighted-row');
      hideLayer(active.layer);
      active = null;
    }
    clearDeparting();
  }

  const observer = new ResizeObserver(function (entries) {
    scheduleMenuRefresh();
    if (
      !active ||
      !entries.some(function (entry) { return entry.target === active.layer.panel; }) ||
      active.layer.panel.getClientRects().length
    ) {
      return;
    }

    const parentRow = active.layer.panel.previousElementSibling;
    if (parentRow && parentRow.matches(rowSelector) && parentRow.getClientRects().length) {
      highlightRow(parentRow);
    } else {
      clearHighlight();
    }
  });


  function isExcluded(panel) {
    return Boolean(panel.closest(excludedSelector));
  }

  function genericRows(panel) {
    const candidates = Array.from(panel.querySelectorAll(genericRowSelector)).filter(function (row) {
      return row.closest(panelSelector) === panel &&
        !row.closest('.d1930-nav-highlight-layer') &&
        !row.matches(':disabled, [disabled], [aria-disabled="true"]');
    });
    // A role-bearing option or suggestion row may contain its own anchor/button.
    return candidates.filter(function (row) {
      return !candidates.some(function (other) {
        return other !== row && other.contains(row);
      });
    });
  }

  function cancelEntrance(state) {
    state.animations.forEach(function (animation) { animation.cancel(); });
    state.animations.clear();
  }

  function preparePanel(panel) {
    if (isExcluded(panel) || panel.closest(navigationSelector) ||
        panel.matches(extraPanelSelector) || menuStates.has(panel)) {
      return;
    }
    panel.classList.add(extensionClass);
    menuStates.set(panel, { open: false, animations: new Map() });
    observer.observe(panel);
  }

  function isPanelOpen(panel) {
    if (!panel.isConnected || panel.closest('[hidden], [aria-hidden="true"]') ||
        !panel.getClientRects().length) {
      return false;
    }
    const style = getComputedStyle(panel);
    return style.display !== 'none' && style.visibility !== 'hidden' &&
      style.visibility !== 'collapse';
  }

  function playEntrance(panel, state) {
    if (motion.matches) {
      return;
    }
    // Snapshot only when the panel opens. Autocomplete updates do not replay rows.
    genericRows(panel).forEach(function (row, index) {
      if (row.matches(':focus-visible') || row.querySelector(':focus-visible')) {
        return;
      }
      const animation = row.animate([
        { opacity: 0, translate: '8px 0', filter: 'blur(3px)' },
        { opacity: 1, translate: 'none', filter: 'none' }
      ], {
        duration: 270,
        delay: Math.min(index, 5) * 28,
        easing: entranceEase,
        fill: 'backwards'
      });
      state.animations.set(row, animation);
      function finished() {
        if (state.animations.get(row) === animation) {
          state.animations.delete(row);
        }
      }
      animation.finished.then(finished, finished);
    });
  }

  function refreshMenus() {
    refreshQueued = false;
    document.querySelectorAll(panelSelector).forEach(preparePanel);
    menuStates.forEach(function (state, panel) {
      if (!panel.isConnected || isExcluded(panel)) {
        cancelEntrance(state);
        panel.classList.remove(extensionClass, 'd1930-wds-menu-open');
        observer.unobserve(panel);
        menuStates.delete(panel);
        if (active && active.layer.panel === panel) {
          clearHighlight();
        }
        return;
      }
      const open = isPanelOpen(panel);
      if (open !== state.open) {
        state.open = open;
        cancelEntrance(state);
        panel.classList.toggle('d1930-wds-menu-open', open);
        if (open) {
          playEntrance(panel, state);
        } else if (active && active.layer.panel === panel) {
          clearHighlight();
        }
      }
    });
    if (active && !active.row.isConnected) {
      clearHighlight();
    }
  }

  function scheduleMenuRefresh() {
    if (!refreshQueued) {
      refreshQueued = true;
      window.requestAnimationFrame(refreshMenus);
    }
  }

  function rootPanel(panel) {
    let root = panel;
    let parent = panel.parentElement && panel.parentElement.closest(panelSelector);
    while (parent && !isExcluded(parent)) {
      root = parent;
      parent = parent.parentElement && parent.parentElement.closest(panelSelector);
    }
    return root;
  }

  function createLayer(panel, navigation) {
    if (layers.has(panel)) {
      return layers.get(panel);
    }
    if (getComputedStyle(navigation).getPropertyValue('--d1930-nav-motion').trim() !== '1') {
      return null;
    }

    const clip = document.createElement('div');
    const surface = document.createElement('div');
    clip.className = 'd1930-nav-highlight-layer';
    clip.setAttribute('aria-hidden', 'true');
    surface.className = 'd1930-nav-highlight';
    surface.hidden = true;
    clip.append(surface);
    panel.append(clip);
    panel.classList.add('d1930-nav-motion-ready');

    const layer = { panel, clip, surface };
    layers.set(panel, layer);
    observer.observe(panel);
    return layer;
  }

  function rowBounds(row, clip) {
    const panelRect = clip.getBoundingClientRect();
    const rowRect = row.getBoundingClientRect();
    const edgeInset = 8;
    const rowInset = 2;
    const arrowGap = 6;
    let left = panelRect.left + edgeInset;
    let right = panelRect.right - edgeInset;

    const arrow = row.querySelector(':scope > svg.wds-dropdown-chevron');
    if (arrow && arrow.getClientRects().length) {
      const arrowRect = arrow.getBoundingClientRect();
      const enterOffset = parseFloat(getComputedStyle(row).translate) || 0;
      const arrowCenter = (arrowRect.left + arrowRect.right) / 2 - enterOffset;
      const panelCenter = (panelRect.left + panelRect.right) / 2;
      if (arrowCenter < panelCenter) {
        left = Math.max(left, arrowRect.right - enterOffset + arrowGap);
      } else {
        right = Math.min(right, arrowRect.left - enterOffset - arrowGap);
      }
    }

    return {
      left,
      top: rowRect.top + rowInset,
      width: Math.max(0, right - left),
      height: Math.max(0, rowRect.height - 2 * rowInset)
    };
  }

  function frame(bounds, origin) {
    const x = bounds.left - origin.left;
    const y = bounds.top - origin.top;
    return {
      transform: 'translate(' + x + 'px, ' + y + 'px)',
      width: bounds.width + 'px',
      height: bounds.height + 'px'
    };
  }

  function moveLayer(layer, start, end) {
    const surface = layer.surface;
    const origin = layer.clip.getBoundingClientRect();
    const to = frame(end, origin);
    surface.getAnimations().forEach(function (animation) {
      animation.cancel();
    });
    Object.assign(surface.style, to);
    surface.hidden = false;

    if (motion.matches) {
      return null;
    }
    const from = start ? frame(start, origin) : Object.assign({ opacity: 0 }, to);
    return surface.animate([from, Object.assign({ opacity: 1 }, to)], animationOptions);
  }

  function highlightRow(row) {
    if (!row || (active && row === active.row) || !row.getClientRects().length) {
      return;
    }

    const panel = row.closest(panelSelector);
    if (!panel || isExcluded(panel)) {
      return;
    }
    preparePanel(panel);
    const extraPanel = panel.matches(extraPanelSelector) ? panel : null;
    const header = row.closest(navigationSelector);
    const generic = menuStates.has(panel);
    const navigation = extraPanel || header || (generic ? panel : null);
    const group = extraPanel || (header ? row.closest(groupSelector) : rootPanel(panel));
    if (!navigation || !group || (header && !navigation.contains(group))) {
      return;
    }

    const next = createLayer(panel, navigation);
    if (!next) {
      return;
    }

    const previous = active ? active.layer : null;
    const start = active && active.group === group && previous.panel.getClientRects().length
      ? previous.surface.getBoundingClientRect()
      : null;
    const end = rowBounds(row, next.clip);

    clearDeparting();
    if (active) {
      active.row.classList.remove('d1930-wds-highlighted-row');
    }
    if (generic) {
      row.classList.add('d1930-wds-highlighted-row');
    }
    moveLayer(next, start, end);
    active = { row, group, layer: next };

    if (previous && previous !== next) {
      if (!start || motion.matches) {
        hideLayer(previous);
        return;
      }

      // Both panels clip the same moving rectangle during a flyout handoff.
      departing = previous;
      moveLayer(previous, start, end).finished.then(function () {
        if (departing === previous) {
          clearDeparting();
        }
      }, function () {
        // Moving again cancels the departing animation.
      });
    }
  }

  function highlightFromEvent(event) {
    if (event.target instanceof Element) {
      const panel = event.target.closest(panelSelector);
      if (panel) {
        preparePanel(panel);
      }
      const row = panel && menuStates.has(panel)
        ? genericRows(panel).find(function (candidate) { return candidate.contains(event.target); })
        : event.target.closest(rowSelector + ', ' + extraRowSelector);
      if (!row && active &&
          (active.layer.panel.matches(extraPanelSelector) || menuStates.has(active.layer.panel)) &&
          !active.layer.panel.contains(event.target)) {
        clearHighlight();
      }
      highlightRow(row);
    }
  }

  document.addEventListener('pointerover', function (event) {
    if (event.pointerType === 'mouse' || event.pointerType === 'pen') {
      highlightFromEvent(event);
    }
  });
  document.addEventListener('focusin', function (event) {
    highlightFromEvent(event);
    menuStates.forEach(function (state) {
      state.animations.forEach(function (animation, row) {
        if (row.contains(event.target) &&
            (row.matches(':focus-visible') || row.querySelector(':focus-visible'))) {
          animation.cancel();
          state.animations.delete(row);
        }
      });
    });
  });

  // CSS hover menus, click/tap menus, and keyboard menus keep their native triggers.
  ['pointerover', 'pointerout', 'focusin', 'focusout', 'click', 'keydown'].forEach(function (type) {
    document.addEventListener(type, scheduleMenuRefresh);
  });
  if (typeof MutationObserver === 'function') {
    new MutationObserver(function (records) {
      const relevant = records.some(function (record) {
        return !(record.target instanceof Element) ||
          !record.target.closest('.d1930-nav-highlight-layer');
      });
      if (relevant) {
        scheduleMenuRefresh();
      }
    }).observe(document.documentElement, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['class', 'style', 'hidden', 'aria-hidden', 'aria-expanded']
    });
  }
  if (motion.addEventListener) {
    motion.addEventListener('change', function () {
      if (motion.matches) {
        menuStates.forEach(cancelEntrance);
        clearHighlight();
      }
      scheduleMenuRefresh();
    });
  }
  refreshMenus();
})();