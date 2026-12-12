(() => {
  'use strict';

  const { entries: defaults, tokens, runtimes = {}, notices = {} } = window.PARTS_CATALOG;
  const tuningTools = window.partsTuning;
  const existing = new Map(defaults.map((entry) => [entry.id, entry]));
  const categories = {
    Actions: { icon: 'pointer', color: '#7763e8' },
    Inputs: { icon: 'input', color: '#4185d0' },
    Navigation: { icon: 'compass', color: '#965bc5' },
    Display: { icon: 'display', color: '#3b9a79' },
    Feedback: { icon: 'bell', color: '#c77b32' },
  };
  const storageKey = 'parts-board.workspace.v1';
  const firstCatalogIds = [
    'accordion', 'avatar', 'badge', 'breadcrumbs', 'button', 'card', 'checkbox',
    'data-table', 'dialog', 'dropdown-menu', 'empty-state', 'icon-button',
    'inline-alert', 'metric', 'pagination', 'progress', 'radio-group',
    'segmented-control', 'select-menu', 'skeleton', 'tabs', 'text-input', 'toast',
    'toggle', 'tooltip',
  ];
  const blankWorkspace = () => ({
    overrides: {},
    removed: [],
    favorites: [],
    order: [],
    view: 'board',
    zoom: 100,
    reduceMotion: false,
    compareSlots: [],
  });

  function text(value, limit) {
    return typeof value === 'string' && value.length <= limit ? value : null;
  }

  function validId(id) {
    return typeof id === 'string' && id.length <= 100 && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id);
  }

  function normalizeEntry(entry) {
    if (!entry || !validId(entry.id) || !Object.hasOwn(categories, entry.category) ||
        (entry.variantOf != null && (!validId(entry.variantOf) || entry.variantOf === entry.id)) ||
        (entry.runtime != null && (!Object.hasOwn(runtimes, entry.runtime) || entry.upstream?.notice !== entry.runtime)) ||
        (entry.upstream != null && (!Object.hasOwn(notices, entry.upstream.notice) ||
          !text(entry.upstream.url, 500) || !/^https:\/\/\S+$/.test(entry.upstream.url))) ||
        !text(entry.name, 80)?.trim() || !text(entry.html, 200000)?.trim() ||
        text(entry.css, 200000) === null || text(entry.js, 200000) === null ||
        text(entry.description, 240) === null || text(entry.use, 420) === null ||
        text(entry.author, 80) === null || !Array.isArray(entry.tags) || entry.tags.length > 20 ||
        !entry.tags.every((tag) => text(tag, 40)?.trim()) ||
        !Number.isInteger(entry.height) || entry.height < 96 || entry.height > 500) {
      throw new Error('One or more elements have invalid source or metadata.');
    }
    return {
      id: entry.id,
      name: entry.name.trim(),
      description: entry.description.trim(),
      category: entry.category,
      tags: [...new Set(entry.tags.map((tag) => tag.trim().toLowerCase()))],
      html: entry.html,
      css: entry.css,
      js: entry.js,
      height: entry.height,
      use: entry.use.trim(),
      author: entry.author,
      editedAt: Number.isFinite(entry.editedAt) ? entry.editedAt : 0,
      ...(entry.variantOf ? { variantOf: entry.variantOf } : {}),
      ...(entry.tuning ? { tuning: tuningTools.normalize(entry.tuning) } : {}),
      ...(entry.runtime ? { runtime: entry.runtime } : {}),
      ...(entry.upstream ? { upstream: { notice: entry.upstream.notice, url: entry.upstream.url } } : {}),
    };
  }

  const ids = (list) => Array.isArray(list) ? [...new Set(list.filter(validId))] : [];
  const getCompareSlots = (list) => Array.isArray(list) ? list.slice(0, 2)
    .filter((slot) => validId(slot?.id))
    .map((slot) => ({ id: slot.id, tuning: tuningTools.normalize(slot.tuning) })) : [];
  const zoomSteps = [70, 80, 90, 100, 110, 125, 150];
  const preferences = (value) => ({
    favorites: ids(value.favorites),
    order: ids(value.order),
    view: value.view === 'list' ? 'list' : 'board',
    zoom: zoomSteps.includes(value.zoom) ? value.zoom : 100,
    reduceMotion: value.reduceMotion === true,
    compareSlots: getCompareSlots(value.compareSlots),
  });

  function read() {
    try {
      const data = JSON.parse(localStorage.getItem(storageKey));
      if (!data || typeof data !== 'object') return { state: blankWorkspace(), readable: true };
      const overrides = Object.fromEntries(Object.values(data.overrides ?? {}).map(normalizeEntry).map((entry) => [entry.id, entry]));
      return { state: { overrides, removed: ids(data.removed), ...preferences(data) }, readable: true };
    } catch {
      return { state: blankWorkspace(), readable: false };
    }
  }

  function persist(state) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(state));
      return true;
    } catch {
      return false;
    }
  }

  function elements(state) {
    const removed = new Set(state.removed);
    const entries = new Map([...existing, ...Object.entries(state.overrides)]);
    const order = [...new Set([...state.order, ...entries.keys()])];
    return order.filter((id) => entries.has(id) && !removed.has(id)).map((id) => entries.get(id));
  }

  function makeBackup(state) {
    return JSON.stringify({
      format: 'parts-board',
      version: 2,
      catalogIds: [...existing.keys()],
      elements: elements(state),
      ...preferences(state),
    }, null, 2) + '\n';
  }

  function fromBackup(data) {
    if (!data || data.format !== 'parts-board' || ![1, 2].includes(data.version) ||
        !Array.isArray(data.elements) || data.elements.length > 2000) {
      throw new Error('Choose a Parts Board backup in version 1 or 2 format.');
    }
    if (data.version === 2 && (!Array.isArray(data.catalogIds) || !data.catalogIds.every(validId))) {
      throw new Error('The backup is missing its catalog IDs.');
    }
    const baseline = data.version === 1 ? firstCatalogIds : data.catalogIds;
    const entries = data.elements.map(normalizeEntry);
    const imported = new Set(entries.map((entry) => entry.id));
    if (imported.size !== entries.length) throw new Error('This backup repeats an element ID.');
    const overrides = {};
    for (const entry of entries) {
      const original = existing.get(entry.id);
      if (!original || entry.editedAt || entry.author !== original.author) {
        Object.defineProperty(overrides, entry.id, { value: entry, enumerable: true, writable: true, configurable: true });
      }
    }
    return {
      overrides,
      removed: baseline.filter((id) => existing.has(id) && !imported.has(id)),
      ...preferences(data),
    };
  }

  const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const escape = (value) => String(value).replace(/[&<>"']/g, (character) => entities[character]);
  const protect = (source, tag) => source.replace(new RegExp('</' + tag, 'gi'), '<\\/' + tag);

  const previewControls = '<script>(function(){window.addEventListener("message",function(event){' +
    'if(event.source!==parent||event.data?.type!=="parts-preview-control")return;' +
    'if(event.data.action==="tune"&&typeof event.data.css==="string"){document.getElementById("parts-tuning").textContent=event.data.css;}' +
    'if(event.data.action==="play"){const root=document.documentElement;root.dataset.partsReplaying="";' +
    'try{const trigger=document.querySelector("[data-parts-replay]");if(trigger){trigger.getBoundingClientRect();trigger.click();}}' +
    'finally{delete root.dataset.partsReplaying;}}' +
    '});})();</script>\n';

  function documentFor(entry, { theme = 'light', tile = false, preview = false, reportErrors = false, reduceMotion = false,
    tuning = entry.tuning, liveControls = false } = {}) {
    const tileScale = entry.height >= 180 ? 0.73 : entry.height > 125 ? 0.83 : 1;
    const head = preview ?
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; script-src \'unsafe-inline\'; img-src data:; base-uri \'none\'; form-action \'none\'">\n' : '';
    const diagnostics = reportErrors ?
      '<script>window.addEventListener("error",function(event){if(event.message) parent.postMessage({type:"parts-preview-error",message:event.message},"*");});</script>\n' : '';
    const previewAttributes = tile ? ' data-preview="tile" style="--tile-scale:' + tileScale + '"' : '';
    const appearance = tuning || liveControls
      ? '<style id="parts-tuning">' + tuningTools.stylesheet(tuning) + '</style>\n' : '';
    const credits = entry.upstream
      ? '<!--\nSource: ' + entry.upstream.url.replaceAll('-->', '--&gt;') + '\n\n' + notices[entry.upstream.notice] + '\n-->\n' : '';
    const runtime = entry.runtime ? '\n<script>\n' + protect(runtimes[entry.runtime], 'script') + '\n</script>' : '';
    return '<!doctype html>\n' + credits + '<html lang="en" data-theme="' + theme + '"' +
      (reduceMotion ? ' data-motion="reduced"' : '') + previewAttributes + '>\n<head>\n' +
      '<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
      head + diagnostics + '<title>' + escape(entry.name) + '</title>\n<style>\n' + tokens.trim() + '\n\n' +
      protect(entry.css, 'style') + '\n</style>\n' + appearance + (liveControls ? previewControls : '') +
      '</head>\n<body>\n<main class="specimen">\n' +
      entry.html + '\n</main>' + runtime +
      (entry.js.trim() ? '\n<script>\n' + protect(entry.js, 'script') + '\n</script>' : '') + '\n</body>\n</html>\n';
  }

  function frameFor(entry, { tile = false, theme = 'light', reportErrors = false, reduceMotion = false,
    tuning = entry.tuning, liveControls = false } = {}) {
    const frame = document.createElement('iframe');
    frame.title = entry.name + ' preview';
    frame.setAttribute('sandbox', 'allow-scripts');
    frame.referrerPolicy = 'no-referrer';
    frame.srcdoc = documentFor(entry, { tile, theme, preview: true, reportErrors, reduceMotion, tuning, liveControls });
    if (tile) {
      frame.loading = 'lazy';
      frame.tabIndex = -1;
      frame.setAttribute('aria-hidden', 'true');
    }
    return frame;
  }

  function download(filename, content, type) {
    const url = URL.createObjectURL(new Blob([content], { type }));
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }

  async function copy(content) {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(content);
        return true;
      } catch {
        // Local files and some browsers expose the API with clipboard access disabled.
      }
    }
    const field = document.createElement('textarea');
    const focused = document.activeElement;
    field.value = content;
    field.style.cssText = 'position:fixed;left:-1000px;top:0';
    document.body.append(field);
    field.select();
    try {
      return document.execCommand('copy');
    } catch {
      return false;
    } finally {
      field.remove();
      focused?.focus();
    }
  }

  window.partsWorkspace = { categories, zoomSteps, read, persist, elements, normalizeEntry, validId, makeBackup, fromBackup, documentFor, frameFor, download, copy, escape };
})();
