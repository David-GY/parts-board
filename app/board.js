(() => {
  'use strict';

  const {
    categories, zoomSteps, read, persist, elements, normalizeEntry,
    makeBackup, fromBackup, documentFor, frameFor, download, copy, escape,
  } = window.partsWorkspace;
  const published = new Set(window.PARTS_CATALOG.entries.map(entry => entry.id));
  const publicBoard = 'https://david-gy.github.io/parts-board/';
  const icon = window.partsIcon;
  const byId = (id) => document.getElementById(id);
  const tiles = byId('tiles');
  const canvas = tiles.parentElement;
  const inspector = byId('inspector');
  const inspectorBody = byId('inspector-body');
  const editor = byId('editor');
  const search = byId('search');
  const tagFilter = byId('tag-filter');
  const sort = byId('sort');
  const sidebar = byId('sidebar');
  const narrowInspector = matchMedia('(max-width: 900px)');
  const fields = Object.fromEntries(['name', 'category', 'variantOf', 'description', 'tags', 'use', 'source'].map((key) => [key, byId('edit-' + key)]));
  const languageNames = { html: 'HTML', css: 'CSS', js: 'JavaScript' };
  const collectionLabels = {
    all: 'All elements', favorites: 'Favorites', edited: 'Edited elements', variants: 'Variants', motion: 'With motion',
    stage: 'Stage & Motion', upstream: 'Upstream elements',
  };
  const { state: initialState, readable } = read();

  let state = initialState;
  let collection = 'all';
  let selectedId = null;
  let inspectorTab = 'preview';
  let previewTheme = 'light';
  let draft = null;
  let savedDraft = null;
  let draftLanguage = 'html';
  let draftTimer;
  let noticeTimer;
  let draggingId = null;
  let returnFocus = null;
  let editorFocus = null;
  let tunedVariant = null;
  const comparisonRoot = byId('comparison');
  const comparisonToggle = byId('compare-toggle');
  const comparison = window.createPartsComparison({
    root: comparisonRoot,
    list: () => elements(state),
    state: () => state,
    persistSlots: (slots) => commit({ ...state, compareSlots: slots.map((slot) => ({ ...slot })) }),
    setOpen: setComparisonMode,
    notify,
    save: openTunedVariant,
  });

  function notify(message) {
    const notice = byId('notice');
    notice.textContent = message;
    notice.hidden = false;
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => { notice.hidden = true; }, 4200);
  }

  function commit(next, message) {
    state = next;
    if (!persist(state)) {
      notify('Browser storage is unavailable or full. Export a backup to keep your changes.');
    } else if (message) {
      notify(message);
    }
  }

  function filterResults(all) {
    const query = search.value.trim().toLowerCase();
    const tokens = query.split(/\s+/).filter(Boolean);
    const tag = tagFilter.value;
    const found = all.filter((entry) => {
      if (collection === 'favorites' && !state.favorites.includes(entry.id)) return false;
      if (collection === 'edited' && !Object.hasOwn(state.overrides, entry.id)) return false;
      if (collection === 'variants' && !entry.variantOf) return false;
      if (collection === 'motion' && !entry.tags.includes('motion')) return false;
      if (collection === 'stage' && !entry.tags.includes('stage-motion')) return false;
      if (collection === 'upstream' && !entry.upstream) return false;
      if (Object.hasOwn(categories, collection) && entry.category !== collection) return false;
      if (tag && !entry.tags.includes(tag)) return false;
      const haystack = [entry.name, entry.category, entry.description, entry.use, entry.variantOf?.replaceAll('-', ' '), ...entry.tags].join(' ').toLowerCase();
      return tokens.every((word) => haystack.includes(word));
    });
    if (sort.value === 'az') found.sort((a, b) => a.name.localeCompare(b.name));
    if (sort.value === 'edited') found.sort((a, b) => (b.editedAt || 0) - (a.editedAt || 0));
    return found;
  }

  function scopeName() {
    return collectionLabels[collection] || collection;
  }

  function setComparisonMode(open) {
    comparisonRoot.hidden = !open;
    canvas.hidden = open;
    document.querySelector('.board-bottom').hidden = open;
    document.querySelector('.workspace').classList.toggle('comparing', open);
    comparisonToggle.setAttribute('aria-pressed', String(open));
    comparisonToggle.setAttribute('aria-label', open ? 'Back to library' : 'Compare');
    comparisonToggle.querySelector('.hide-small').textContent = open ? 'Back to library' : 'Compare';
    byId('collection-title').textContent = open ? 'Whiteboard' : scopeName();
    byId('result-count').hidden = open;
    inspector.classList.remove('open');
    comparisonToggle.focus({ preventScroll: true });
  }

  function navItem(id, name, glyph, count) {
    return '<button type="button" class="nav-item" data-collection="' + escape(id) + '" aria-current="' +
      String(collection === id) + '">' + icon(glyph) + '<span>' + escape(name) +
      '</span><span class="nav-count">' + count + '</span></button>';
  }

  // Preserve the highlight's on-screen position when a toolbar is rebuilt.
  function moveSelection(selector) {
    const before = document.querySelector(selector);
    const rect = before?.getBoundingClientRect();
    if (!rect?.width || matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};
    const matrix = getComputedStyle(before, '::after').transform;
    const offset = matrix === 'none' ? new DOMMatrix() : new DOMMatrix(matrix);
    return () => {
      const after = document.querySelector(selector);
      const target = after?.getBoundingClientRect();
      if (!target?.width || before === after) return;
      const dx = rect.left + offset.e - target.left;
      const dy = rect.top + offset.f - target.top;
      const scale = rect.width * offset.a / target.width;
      if (!dx && !dy && scale === 1) return;
      after.animate([
        { transform: 'translate(' + dx + 'px,' + dy + 'px) scaleX(' + scale + ')' },
        { transform: 'none' }
      ], { pseudoElement: '::after', duration: 325, easing: 'cubic-bezier(.25,.1,.2,1)' });
    };
  }

  function renderNav(all) {
    const moveNav = moveSelection('.nav-item[aria-current="true"]');
    const favorites = new Set(state.favorites);
    byId('collections').innerHTML =
      navItem('all', 'All elements', 'grid', all.length) +
      navItem('variants', 'Variants', 'variants', all.filter((entry) => entry.variantOf).length) +
      navItem('motion', 'With motion', 'motion', all.filter((entry) => entry.tags.includes('motion')).length) +
      navItem('stage', 'Stage & Motion', 'play', all.filter(entry => entry.tags.includes('stage-motion')).length) +
      navItem('upstream', 'Upstream elements', 'archive', all.filter((entry) => entry.upstream).length) +
      navItem('favorites', 'Favorites', 'star', all.filter(({ id }) => favorites.has(id)).length) +
      navItem('edited', 'Edited elements', 'pencil', all.filter(({ id }) => Object.hasOwn(state.overrides, id)).length);
    byId('categories').innerHTML = Object.entries(categories).map(([name, item]) =>
      navItem(name, name, item.icon, all.filter((entry) => entry.category === name).length)).join('');
    moveNav();
  }

  function refreshTags(all) {
    const selectedTag = tagFilter.value;
    const tags = [...new Set(all.flatMap((entry) => entry.tags))].sort((a, b) => a.localeCompare(b));
    tagFilter.replaceChildren(new Option('All tags', ''), ...tags.map((tag) => new Option(tag, tag)));
    if (tags.includes(selectedTag)) tagFilter.value = selectedTag;
  }

  function categoryLabel(entry) {
    return '<span class="category-label"><span class="category-dot" style="--category-color:' +
      categories[entry.category].color + '"></span>' + escape(entry.category) + '</span>';
  }

  function canReorder() {
    return sort.value === 'board' && collection === 'all' && !search.value.trim() && !tagFilter.value;
  }

  function createTile(entry, favorites, reorder) {
    const article = document.createElement('article');
    article.className = 'tile';
    article.dataset.id = entry.id;
    const isFavorite = favorites.has(entry.id);
    article.innerHTML =
      '<div class="tile-preview"></div><div class="tile-info"><div class="tile-title"><span class="tile-name" title="' +
      escape(entry.name) + '">' + escape(entry.name) + '</span>' +
      (entry.variantOf ? '<span class="tile-variant">Variant</span>' : '') + '</div>' +
      categoryLabel(entry) + '</div><button class="tile-select" type="button" aria-label="Inspect ' + escape(entry.name) +
      '" aria-pressed="false"></button><button class="icon-button tile-star" type="button" aria-pressed="' + isFavorite +
      '" aria-label="Favorite ' + escape(entry.name) + '" title="Favorite ' + escape(entry.name) + '">' + icon('star') + '</button>' +
      (reorder ? '<span class="grip" draggable="true" title="Drag to reorder" aria-hidden="true">' + icon('grip') + '</span>' : '');
    article.firstElementChild.append(frameFor(entry, { tile: true }));
    return article;
  }

  function markSelection() {
    for (const tile of tiles.children) {
      const selected = tile.dataset.id === selectedId;
      tile.classList.toggle('selected', selected);
      tile.querySelector('.tile-select').setAttribute('aria-pressed', String(selected));
    }
  }

  function renderView() {
    tiles.classList.toggle('list', state.view === 'list');
    tiles.style.setProperty('--zoom', state.zoom / 100);
    const moveView = moveSelection('.segmented [aria-pressed="true"]');
    byId('board-view').setAttribute('aria-pressed', String(state.view === 'board'));
    byId('list-view').setAttribute('aria-pressed', String(state.view === 'list'));
    moveView();
    byId('zoom-reset').textContent = state.zoom + '%';
    byId('zoom-out').disabled = state.zoom === zoomSteps[0];
    byId('zoom-in').disabled = state.zoom === zoomSteps.at(-1);
    byId('board-hint-text').textContent = state.view === 'board' ? 'Board view' : 'List view';
  }

  function renderBoard({ keepScroll = false, restoreFocus = true } = {}) {
    const focused = document.activeElement;
    const focusTile = focused?.closest('.tile')?.dataset.id;
    const tileSelector = focused?.matches('.tile-star') ? '.tile-star' : '.tile-select';
    const focusCollection = focused?.dataset.collection;
    const all = elements(state);
    const stage = collection === 'stage';
    canvas.classList.toggle('stage', stage);
    byId('stage-sources').hidden = !stage;
    const source = ['designbookmark', 'brand-book'].includes(tagFilter.value) ? tagFilter.value : '';
    const moveSource = moveSelection('#stage-sources [aria-pressed="true"]');
    byId('stage-sources').querySelectorAll('button').forEach(button =>
      button.setAttribute('aria-pressed', String(button.dataset.source === source)));
    moveSource();
    renderNav(all);
    refreshTags(all);
    const results = filterResults(all);
    if (!results.some((entry) => entry.id === selectedId)) selectedId = results[0]?.id ?? null;

    const shown = results.length;
    const filtered = Boolean(search.value.trim() || tagFilter.value);
    byId('collection-title').textContent = comparisonRoot.hidden ? scopeName() : 'Whiteboard';
    byId('result-count').textContent = shown;
    byId('result-count').setAttribute('aria-label', shown + (shown === 1 ? ' element' : ' elements'));
    byId('filter-dot').hidden = !tagFilter.value && sort.value === 'board';
    const favorites = new Set(state.favorites);
    const reorder = canReorder();
    tiles.replaceChildren(...results.map((entry) => createTile(entry, favorites, reorder)));
    markSelection();
    renderView();

    byId('empty-board').hidden = shown > 0;
    byId('empty-title').textContent = filtered ? 'No matching elements' :
      { favorites: 'No favorites yet', edited: 'No edited elements yet', variants: 'No variants yet', motion: 'No animated elements yet' }[collection] || 'No elements here yet';
    byId('empty-message').textContent = filtered ? 'Try a different search or clear the filters.' :
      {
        favorites: 'Use the star on any element to save it here.',
        edited: 'Open an element and save an edit to see it here.',
        variants: 'Use Create variant in an element’s options to add a related design.',
        motion: 'Elements tagged motion appear here.',
        upstream: 'Elements with upstream source credits appear here.',
      }[collection] || 'Create an element or pick another category.';
    if (!keepScroll) canvas.scrollTop = 0;
    renderInspector();
    if (restoreFocus && focusTile) {
      tiles.querySelector('[data-id="' + CSS.escape(focusTile) + '"] ' + tileSelector)?.focus({ preventScroll: true });
    }
    if (restoreFocus && focusCollection) {
      sidebar.querySelector('[data-collection="' + CSS.escape(focusCollection) + '"]')?.focus({ preventScroll: true });
    }
  }

  function selectedEntry() {
    return elements(state).find((entry) => entry.id === selectedId);
  }

  function variantsFor(entry) {
    const baseId = entry.variantOf || entry.id;
    const entries = elements(state);
    const base = entries.find(({ id }) => id === baseId);
    return [...(base ? [base] : []), ...entries.filter((item) => item.variantOf === baseId)];
  }

  function inspectorButton(action, glyph, label, options = '') {
    return '<button class="icon-button ' + (action === 'close' ? 'inspect-close' : '') +
      '" type="button" data-action="' + action + '" aria-label="' + label + '" title="' + label + '" ' + options + '>' +
      icon(glyph) + '</button>';
  }

  function renderInspector() {
    const moveTab = moveSelection('.inspect-tabs [aria-pressed="true"]');
    const active = inspectorBody.contains(document.activeElement) ? document.activeElement : null;
    const activeControl = active?.dataset.action ? '[data-action="' + CSS.escape(active.dataset.action) + '"]' :
      active?.dataset.tab ? '[data-tab="' + CSS.escape(active.dataset.tab) + '"]' : null;
    const entry = selectedEntry();
    if (!entry) {
      inspectorBody.innerHTML = '<div class="inspect-empty"><h2>Element inspector</h2><p>Select an element to preview and edit it.</p></div>';
      inspector.classList.remove('open');
      return;
    }
    const isFavorite = state.favorites.includes(entry.id);
    const variants = variantsFor(entry);
    inspectorBody.innerHTML =
      '<div class="inspect-top"><div><span class="inspect-label">Element inspector</span><div class="inspect-identity">' +
      '<span class="inspect-icon">' + icon(categories[entry.category].icon) + '</span><div><h2>' + escape(entry.name) + '</h2>' +
      categoryLabel(entry) + '</div></div></div><div class="inspect-actions">' +
      inspectorButton('favorite', 'star', 'Favorite element', 'aria-pressed="' + isFavorite + '"') +
      '<details class="menu-popover"><summary class="icon-button" aria-label="Element options" title="Element options">' + icon('more') +
      '</summary><div class="menu-items">' +
      (published.has(entry.id) ? '<button type="button" data-action="share">' + icon('copy') + 'Copy public link</button>' : '') +
      '<button type="button" data-action="download">'  + icon('download') +
      'Download HTML</button><button type="button" data-action="duplicate">' + icon('copy') +
      'Duplicate</button><button type="button" data-action="create-variant">' + icon('variants') +
      'Create variant</button><button type="button" data-action="move-earlier">' + icon('chevron-right') +
      'Move earlier on board</button><button type="button" data-action="move-later">' + icon('chevron-right') +
      'Move later on board</button><button type="button" data-action="remove">' + icon('trash') +
      'Remove</button></div></details>' + inspectorButton('close', 'x', 'Close inspector') + '</div></div>' +
      '<div class="inspect-tabs" role="group" aria-label="Inspector view">' +
      ['preview', 'code', 'details'].map((tab) => '<button type="button" data-tab="' + tab + '" aria-pressed="' + (tab === inspectorTab) +
        '">' + tab[0].toUpperCase() + tab.slice(1) + '</button>').join('') + '</div>' +
      (variants.length > 1 ? '<div class="inspect-family"><label class="family-picker">Variants<select id="variant-picker">' +
        variants.map((part) => '<option value="' + escape(part.id) + '"' + (part.id === entry.id ? ' selected' : '') + '>' +
          escape(part.name + (part.variantOf ? '' : ' (base)')) + '</option>').join('') + '</select></label>' +
        '<button type="button" class="button compact" data-action="compare-family" aria-label="Compare this family" title="Compare this family">' +
          icon('compare') + '<span>Compare</span></button></div>' : '') +
      '<div class="inspect-content" id="inspect-content"></div>' +
      '<div class="inspect-footer"><button class="button" type="button" data-action="copy">' + icon('copy') +
      'Copy HTML</button><button class="button primary" type="button" data-action="edit">' + icon('pencil') +
      'Edit element</button></div>';

    moveTab();
    const content = byId('inspect-content');
    const section = (heading, detail) => '<section class="inspect-section"><h3>' + escape(heading) + '</h3>' + detail + '</section>';
    if (inspectorTab === 'preview') {
      content.innerHTML =
        '<div class="preview-heading"><strong>Live preview</strong><div class="preview-controls">' +
        inspectorButton('reset-preview', 'refresh', 'Reset preview') +
        inspectorButton('motion-pref', 'motion', 'Reduce preview motion', 'aria-pressed="' + Boolean(state.reduceMotion) + '"') +
        inspectorButton('theme', previewTheme === 'light' ? 'moon' : 'sun',
          previewTheme === 'light' ? 'Show dark preview' : 'Show light preview') + '</div></div><div class="inspect-preview ' +
        previewTheme + '" style="--preview-height:' + entry.height + 'px"></div>' +
        '<p class="inspect-description">' + escape(entry.description || 'Add a description in the editor.') + '</p>' +
        '<div class="tags">' + entry.tags.map((tag) => '<button type="button" class="tag" data-tag="' + escape(tag) + '">' +
          escape(tag) + '</button>').join('') + '</div>' +
        (entry.use ? section('When to use', '<p>' + escape(entry.use) + '</p>') : '');
      content.querySelector('.inspect-preview').append(frameFor(entry, { theme: previewTheme, reduceMotion: state.reduceMotion }));
    } else if (inspectorTab === 'code') {
      content.innerHTML = '<div class="preview-heading"><strong>Standalone HTML</strong>' +
        inspectorButton('download', 'download', 'Download HTML') + '</div><p class="inspect-description">Includes markup, styles, and behavior in one file.</p>' +
        '<pre class="code-block" tabindex="0"><code></code></pre>';
      content.querySelector('code').textContent = documentFor(entry);
    } else {
      const local = Object.hasOwn(state.overrides, entry.id);
      content.innerHTML = section('About this element', '<p>' + escape(entry.description || 'No description yet.') + '</p>') +
        (entry.use ? section('When to use', '<p>' + escape(entry.use) + '</p>') : '') +
        section('Source', '<p>' + escape(local ? 'Saved in this browser' : entry.author) + '</p>' +
          (local ? '<p>Export a library backup to keep these edits on another device.</p>' :
            '<code>components/' + escape(entry.id) + '/</code>')) +
        (entry.variantOf ? section('Base element', '<p>' + escape(variants.find(({ id }) => id === entry.variantOf)?.name || entry.variantOf) + '</p>') : '') +
        (entry.upstream ? section('Upstream', '<p><a href="' + escape(entry.upstream.url) +
          '" target="_blank" rel="noopener noreferrer">View original source</a></p>') : '') +
        section('Reuse', '<p>Copy the standalone HTML or use its markup, styles, and behavior in your project.</p>');
    }
    if (inspectorTab === 'details') window.partsReels.appendIdeas(content, entry.id);
    if (activeControl) inspectorBody.querySelector(activeControl)?.focus({ preventScroll: true });
  }

  function setCollection(id) {
    comparison.close();
    if (id === 'stage' || (collection === 'stage' && ['designbookmark', 'brand-book'].includes(tagFilter.value))) {
      tagFilter.value = '';
    }
    collection = id;
    sidebar.classList.remove('open');
    byId('toggle-nav').setAttribute('aria-expanded', 'false');
    renderBoard();
    if (matchMedia('(max-width: 600px)').matches) byId('board').focus({ preventScroll: true });
  }

  function toggleFavorite(id) {
    const present = state.favorites.includes(id);
    const favorites = present ? state.favorites.filter((favorite) => favorite !== id) : [...state.favorites, id];
    commit({ ...state, favorites }, present ? 'Removed from favorites.' : 'Added to favorites.');
    renderBoard({ keepScroll: true });
  }

  function setZoom(zoom) {
    if (!zoomSteps.includes(zoom) || zoom === state.zoom) return;
    commit({ ...state, zoom });
    renderView();
  }

  function makeId(name, excludeId = null) {
    const base = name.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '').slice(0, 75).replace(/-$/, '') || 'element';
    const taken = new Set([...elements(state).map(({ id }) => id), ...state.removed]);
    taken.delete(excludeId);
    let id = base;
    let suffix = 2;
    while (taken.has(id)) id = base + '-' + suffix++;
    return id;
  }

  function showElement(id, { keepFilters = false, keepTab = false } = {}) {
    comparison.close();
    selectedId = id;
    if (!keepFilters) {
      collection = 'all';
      search.value = '';
      tagFilter.value = '';
      sort.value = 'board';
    }
    if (!keepTab) inspectorTab = 'preview';
    inspector.classList.add('open');
    renderBoard({ keepScroll: true, restoreFocus: false });
    const tile = tiles.querySelector('[data-id="' + CSS.escape(id) + '"]');
    tile?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    if (narrowInspector.matches) inspectorBody.querySelector('[data-action="close"]')?.focus({ preventScroll: true });
    else tile?.querySelector('.tile-select').focus({ preventScroll: true });
  }

  function moveElement(id, target, insertAfter) {
    const order = elements(state).map((entry) => entry.id);
    if (!order.includes(id) || !order.includes(target) || id === target) return;
    order.splice(order.indexOf(id), 1);
    order.splice(order.indexOf(target) + (insertAfter ? 1 : 0), 0, id);
    commit({ ...state, order }, 'Board order updated.');
    renderBoard({ keepScroll: true });
  }

  async function useInspectorAction(action) {
    const entry = selectedEntry();
    if (!entry) return;
    if (action === 'favorite') toggleFavorite(entry.id);
    if (action === 'edit') openEditor(entry);
    if (action === 'create-variant') openEditor(entry, { asVariant: true });
    if (action === 'compare-family') {
      const family = variantsFor(entry);
      const other = family.find((part) => part.id !== entry.id);
      comparison.open([entry.id, other?.id]);
    }
    if (action === 'close') closeInspector();
    if (action === 'reset-preview') renderInspector();
    if (action === 'motion-pref') {
      commit({ ...state, reduceMotion: !state.reduceMotion });
      renderInspector();
    }
    if (action === 'theme') {
      previewTheme = previewTheme === 'light' ? 'dark' : 'light';
      renderInspector();
    }
    if (action === 'share' && published.has(entry.id)) {
      const url = publicBoard + '#component=' + entry.id;
      if (await copy(url)) notify('Public link copied. Local edits and notes stay private.');
      else window.prompt('Copy the public component link', url);
    }
    if (action === 'copy') {
      notify(await copy(documentFor(entry)) ? 'Standalone HTML copied.' : 'Clipboard unavailable. Open Code to select the HTML.');
    }
    if (action === 'download') {
      download(entry.id + '.html', documentFor(entry), 'text/html;charset=utf-8');
      notify('Standalone HTML downloaded.');
    }
    if (action === 'duplicate') {
      const name = entry.name.slice(0, 73) + ' copy';
      const id = makeId(name);
      const duplicate = { ...entry, id, name, editedAt: Date.now() };
      commit({ ...state, overrides: { ...state.overrides, [id]: duplicate } }, 'Element duplicated.');
      showElement(id);
    }
    if (action.startsWith('move-')) {
      const all = elements(state);
      const later = action === 'move-later';
      const target = all[all.findIndex(({ id }) => id === entry.id) + (later ? 1 : -1)];
      if (target) moveElement(entry.id, target.id, later);
      else notify(later ? 'This element is last on the board.' : 'This element is first on the board.');
    }
    if (action === 'remove') {
      const dialog = byId('remove-dialog');
      byId('remove-message').textContent = 'Remove ' + entry.name + ' from this workspace?';
      dialog.returnValue = '';
      dialog.addEventListener('close', () => {
        if (dialog.returnValue !== 'remove') return;
        const overrides = { ...state.overrides };
        delete overrides[entry.id];
        commit({
          ...state, overrides, removed: [...new Set([...state.removed, entry.id])],
          favorites: state.favorites.filter((id) => id !== entry.id),
          order: state.order.filter((id) => id !== entry.id),
        }, 'Element removed from the workspace.');
        renderBoard({ keepScroll: true });
      }, { once: true });
      dialog.showModal();
    }
  }

  function closeInspector() {
    inspector.classList.remove('open');
    if (returnFocus?.isConnected) returnFocus.focus({ preventScroll: true });
    else tiles.querySelector('.selected .tile-select')?.focus({ preventScroll: true });
  }

  function openTunedVariant(entry, tuning) {
    tunedVariant = { entry, tuning };
    const name = byId('tuned-name');
    name.value = entry.name.slice(0, 74) + ' tuned';
    byId('save-tuned').showModal();
    name.select();
  }

  byId('cancel-tuned').addEventListener('click', () => byId('save-tuned').close());
  byId('save-tuned').addEventListener('close', () => { tunedVariant = null; });
  byId('save-tuned-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const nameField = byId('tuned-name');
    const name = nameField.value.trim();
    if (!tunedVariant || !name) {
      nameField.focus();
      return;
    }
    const { entry, tuning } = tunedVariant;
    const id = makeId(name);
    const saved = normalizeEntry({
      ...entry, id, name, variantOf: entry.variantOf || entry.id,
      tuning, author: 'User-created', editedAt: Date.now(),
    });
    commit({ ...state, overrides: { ...state.overrides, [id]: saved } }, 'Saved ' + name + ' to Variants.');
    byId('save-tuned').close();
    renderBoard({ keepScroll: true });
    comparison.refreshChoices();
  });

  comparisonToggle.addEventListener('click', () => {
    if (comparisonRoot.hidden) {
      const choices = filterResults(elements(state));
      comparison.open(collection === 'stage' && choices.length ? [selectedId, choices.find(item => item.id !== selectedId)?.id || selectedId] : []);
    }
    else comparison.close();
  });

  function openEditor(entry = null, { asVariant = false } = {}) {
    editorFocus = document.activeElement;
    savedDraft = asVariant ? {
      ...entry, id: '', name: entry.name.slice(0, 72) + ' variant',
      variantOf: entry.variantOf || entry.id, author: 'User-created',
    } : entry ? { ...entry } : {
      id: '', name: '', category: 'Actions', description: '', tags: [], use: '',
      html: '<div class="sample">\n  <button class="my-element" type="button">Try it</button>\n</div>',
      css: '.my-element {\n  padding: 8px 14px;\n  border: 1px solid var(--line);\n  border-radius: var(--radius);\n  background: var(--surface);\n  color: var(--ink);\n}',
      js: '', author: 'User-created', height: 150,
    };
    draft = { ...savedDraft };
    draftLanguage = 'html';
    editor.returnValue = '';
    byId('editor-title').textContent = asVariant ? 'Create variant' : entry ? 'Edit ' + entry.name : 'New element';
    byId('editor-path').textContent = asVariant ? 'Based on ' + entry.name : entry ? entry.id : 'Add to your library';
    byId('editor-status').textContent = 'Changes save to this browser.';
    byId('reset-draft').hidden = !entry || asVariant;
    populateEditor();
    editor.showModal();
    fields.name.focus();
  }

  function populateEditor() {
    for (const key of ['name', 'category', 'description', 'use']) fields[key].value = draft[key];
    const entries = elements(state);
    const hasVariants = entries.some((entry) => entry.variantOf === draft.id);
    const bases = entries.filter((entry) => !entry.variantOf && entry.id !== draft.id)
      .sort((a, b) => a.name.localeCompare(b.name));
    fields.variantOf.disabled = hasVariants;
    fields.variantOf.replaceChildren(new Option(hasVariants ? 'Base element' : 'Standalone element', ''),
      ...bases.map((base) => new Option(base.name, base.id)));
    if (draft.variantOf && !bases.some((base) => base.id === draft.variantOf)) {
      fields.variantOf.add(new Option(draft.variantOf + ' (unavailable)', draft.variantOf));
    }
    fields.variantOf.value = draft.variantOf || '';
    fields.tags.value = draft.tags.join(', ');
    selectLanguage(draftLanguage);
    renderDraft();
  }

  function selectLanguage(value) {
    draftLanguage = value;
    const bar = byId('editor-tabs');
    const moveLanguage = moveSelection('.editor-tabs [aria-pressed="true"]');
    bar.innerHTML = Object.entries(languageNames).map(([language, label]) =>
      '<button type="button" data-language="' + language + '" aria-pressed="' + (language === value) + '">' + label + '</button>').join('');
    moveLanguage();
    fields.source.value = draft[value];
    fields.source.setAttribute('aria-label', languageNames[value] + ' source');
  }

  function renderDraft() {
    if (!draft) return;
    byId('draft-error').textContent = '';
    byId('draft-preview').replaceChildren(frameFor(
      { ...draft, name: draft.name || 'New element' }, { theme: previewTheme, reportErrors: true, reduceMotion: state.reduceMotion },
    ));
    byId('draft-preview').classList.toggle('dark', previewTheme === 'dark');
  }

  function updateDraft() {
    if (!draft) return;
    for (const key of ['name', 'category', 'description', 'use']) draft[key] = fields[key].value.trim();
    draft.variantOf = fields.variantOf.value || undefined;
    draft.tags = fields.tags.value.split(',').map((tag) => tag.trim()).filter(Boolean);
    draft[draftLanguage] = fields.source.value;
    clearTimeout(draftTimer);
    draftTimer = setTimeout(renderDraft, 260);
  }

  function resetFilters() {
    search.value = '';
    tagFilter.value = '';
    sort.value = 'board';
    byId('filter-menu').open = false;
    renderBoard();
  }

  byId('editor-form').addEventListener('input', updateDraft);
  window.addEventListener('message', (event) => {
    const frame = byId('draft-preview').firstElementChild;
    if (!frame || event.source !== frame.contentWindow || event.data?.type !== 'parts-preview-error' ||
        typeof event.data.message !== 'string') return;
    byId('draft-error').textContent = event.data.message.slice(0, 240);
  });
  byId('editor-form').addEventListener('submit', (event) => {
    event.preventDefault();
    updateDraft();
    if (!draft.name || !draft.html.trim()) {
      byId('editor-status').textContent = 'Enter a name and HTML before saving.';
      if (!draft.name) fields.name.focus();
      else {
        selectLanguage('html');
        fields.source.focus();
      }
      return;
    }
    const id = draft.id || makeId(draft.name);
    let entry;
    try {
      entry = normalizeEntry({ ...draft, id, editedAt: Date.now() });
    } catch {
      byId('editor-status').textContent = 'Check tag lengths and keep each source field under 200,000 characters.';
      return;
    }
    commit({ ...state, overrides: { ...state.overrides, [id]: entry } }, 'Element saved.');
    editor.close('saved');
    showElement(id);
  });
  editor.addEventListener('close', () => {
    clearTimeout(draftTimer);
    draft = null;
    byId('draft-preview').replaceChildren();
    if (editor.returnValue !== 'saved' && editorFocus?.isConnected) editorFocus.focus();
  });
  for (const id of ['close-editor', 'cancel-edit']) byId(id).addEventListener('click', () => editor.close('cancel'));
  byId('editor-tabs').addEventListener('click', (event) => {
    const tab = event.target.closest('[data-language]');
    if (!tab) return;
    updateDraft();
    selectLanguage(tab.dataset.language);
    byId('editor-tabs').querySelector('[aria-pressed="true"]').focus();
  });
  byId('reset-draft').addEventListener('click', () => {
    clearTimeout(draftTimer);
    draft = { ...savedDraft };
    populateEditor();
    byId('editor-status').textContent = 'Saved version restored in the editor.';
  });

  inspectorBody.addEventListener('click', (event) => {
    const clicked = event.target.closest('button');
    if (!clicked) return;
    if (clicked.dataset.tab) {
      inspectorTab = clicked.dataset.tab;
      renderInspector();
    }
    if (clicked.dataset.action) {
      const menu = clicked.closest('details');
      if (menu) menu.open = false;
      useInspectorAction(clicked.dataset.action);
    }
    if (clicked.dataset.tag) {
      tagFilter.value = tagFilter.value === clicked.dataset.tag ? '' : clicked.dataset.tag;
      renderBoard();
    }
  });
  inspectorBody.addEventListener('change', (event) => {
    if (event.target.id !== 'variant-picker') return;
    const id = event.target.value;
    const visible = filterResults(elements(state)).some((entry) => entry.id === id);
    showElement(id, { keepFilters: visible, keepTab: true });
    byId('variant-picker')?.focus({ preventScroll: true });
  });
  sidebar.addEventListener('click', (event) => {
    const collectionButton = event.target.closest('[data-collection]');
    if (collectionButton) setCollection(collectionButton.dataset.collection);
  });
  byId('toggle-nav').addEventListener('click', () => {
    const open = sidebar.classList.toggle('open');
    byId('toggle-nav').setAttribute('aria-expanded', String(open));
  });
  tiles.addEventListener('click', (event) => {
    const tile = event.target.closest('.tile');
    if (!tile) return;
    if (event.target.closest('.tile-star')) {
      toggleFavorite(tile.dataset.id);
      return;
    }
    const button = event.target.closest('.tile-select');
    if (button) {
      returnFocus = button;
      selectedId = tile.dataset.id;
      markSelection();
      const wasOpen = inspector.classList.contains('open');
      inspector.classList.add('open');
      renderInspector();
      if (narrowInspector.matches && !wasOpen) inspectorBody.querySelector('[data-action="close"]')?.focus();
    }
  });
  tiles.addEventListener('dragstart', (event) => {
    const grip = event.target.closest('.grip');
    if (!grip) return;
    const tile = grip.closest('.tile');
    draggingId = tile.dataset.id;
    event.dataTransfer.setData('text/plain', draggingId);
    event.dataTransfer.effectAllowed = 'move';
    tile.classList.add('dragging');
  });
  tiles.addEventListener('dragover', (event) => {
    const tile = event.target.closest('.tile');
    if (!draggingId || !tile || tile.dataset.id === draggingId) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
    for (const item of tiles.querySelectorAll('.drag-target')) item.classList.remove('drag-target');
    tile.classList.add('drag-target');
  });
  tiles.addEventListener('drop', (event) => {
    const tile = event.target.closest('.tile');
    if (!draggingId || !tile) return;
    event.preventDefault();
    const order = elements(state).map((entry) => entry.id);
    moveElement(draggingId, tile.dataset.id, order.indexOf(draggingId) < order.indexOf(tile.dataset.id));
    cleanDrag();
  });
  function cleanDrag() {
    draggingId = null;
    for (const tile of tiles.querySelectorAll('.dragging, .drag-target')) tile.classList.remove('dragging', 'drag-target');
  }
  tiles.addEventListener('dragend', cleanDrag);

  search.addEventListener('input', () => {
    if (!comparisonRoot.hidden) {
      comparison.close();
      search.focus({ preventScroll: true });
    }
    renderBoard();
  });
  byId('stage-sources').addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    tagFilter.value = button.dataset.source;
    renderBoard();
  });
  tagFilter.addEventListener('change', () => {
    byId('filter-menu').open = false;
    byId('filter-menu').querySelector('summary').focus();
    renderBoard();
  });
  sort.addEventListener('change', () => renderBoard());
  byId('reset-filters').addEventListener('click', () => {
    resetFilters();
    byId('filter-menu').querySelector('summary').focus();
  });
  byId('clear-search').addEventListener('click', () => {
    collection = 'all';
    resetFilters();
    byId('board').focus();
  });

  byId('new-element').addEventListener('click', () => openEditor());
  for (const [id, view] of [['board-view', 'board'], ['list-view', 'list']]) {
    byId(id).addEventListener('click', () => {
      commit({ ...state, view });
      canvas.scrollTop = 0;
      renderView();
    });
  }
  byId('zoom-out').addEventListener('click', () => setZoom(zoomSteps[zoomSteps.indexOf(state.zoom) - 1]));
  byId('zoom-in').addEventListener('click', () => setZoom(zoomSteps[zoomSteps.indexOf(state.zoom) + 1]));
  byId('zoom-reset').addEventListener('click', () => setZoom(100));

  byId('export-library').addEventListener('click', () => {
    byId('library-menu').open = false;
    download('parts-board-backup.json', makeBackup(state), 'application/json;charset=utf-8');
    notify('Library backup downloaded.');
  });
  window.partsReels.init(() => elements(state), (id) => {
    inspectorTab = 'details';
    showElement(id, { keepTab: true });
  }, () => {
    if (inspectorTab === 'details') renderInspector();
  });
  const importInput = byId('import-input');
  byId('import-library').addEventListener('click', () => {
    byId('library-menu').open = false;
    importInput.click();
  });
  importInput.addEventListener('change', async () => {
    const file = importInput.files[0];
    if (!file) return;
    importInput.value = '';
    try {
      if (file.size > 25_000_000) throw new Error('This backup exceeds the 25 MB import limit.');
      const imported = fromBackup(JSON.parse(await file.text()));
      const customized = Object.keys(state.overrides).length || state.removed.length || state.order.length || state.favorites.length || state.compareSlots.length;
      if (customized && !window.confirm('Replace your current workspace with this backup?')) return;
      comparison.close();
      commit(imported, 'Library backup imported.');
      collection = 'all';
      resetFilters();
    } catch (error) {
      notify(error instanceof SyntaxError ? 'This file is not valid JSON.' : error.message);
    }
  });

  document.addEventListener('click', (event) => {
    for (const menu of document.querySelectorAll('.menu-popover[open]')) {
      if (!menu.contains(event.target)) menu.open = false;
    }
  });
  document.addEventListener('keydown', (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k' && !document.querySelector('dialog[open]')) {
      event.preventDefault();
      search.focus();
      search.select();
    }
    if (event.key !== 'Escape' || document.querySelector('dialog[open]')) return;
    const menu = document.querySelector('.menu-popover[open]');
    if (menu) {
      menu.open = false;
      menu.querySelector('summary')?.focus();
    } else if (narrowInspector.matches && inspector.classList.contains('open')) {
      closeInspector();
    } else if (sidebar.classList.contains('open')) {
      sidebar.classList.remove('open');
      byId('toggle-nav').setAttribute('aria-expanded', 'false');
      byId('toggle-nav').focus();
    }
  });

  byId('search-key').textContent = /Mac|iPhone|iPad/i.test(navigator.platform) ? '⌘ K' : 'Ctrl K';
  fields.category.replaceChildren(...Object.keys(categories).map((category) => new Option(category, category)));
  function followLink() {
    if (location.hash === '#stage-motion') {
      search.value = '';
      tagFilter.value = '';
      setCollection('stage');
      return true;
    }
    const id = new URLSearchParams(location.hash.slice(1)).get('component');
    if (!id || !published.has(id) || !elements(state).some(entry => entry.id === id)) return false;
    showElement(id);
    return true;
  }
  window.paintPartsIcons();
  if (!followLink()) renderBoard();
  window.addEventListener('hashchange', followLink);
  if (!readable) notify('The saved workspace could not be read. The original library is available.');
})();
