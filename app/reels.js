(() => {
  'use strict';
  const key = 'parts-board.reels.v1';
  const el = id => document.getElementById(id);
  const dialog = el('reel-dialog');
  const list = el('reel-list');
  const fileInput = el('reel-file');
  let ideas = [];
  let getEntries, openEntry;

  function normalize(row) {
    if (!row || typeof row !== 'object') return null;
    const item = {};
    for (const [field, max] of Object.entries({
      id: 200, componentId: 100, title: 500, sourceUrl: 4096, sourceText: 32000,
      behavior: 16000, plan: 16000, status: 100
    })) {
      const value = row[field] ?? '';
      if (typeof value !== 'string' || value.length > max) return null;
      item[field] = value.trim();
    }
    if (!item.id || !item.title || !window.partsWorkspace.validId(item.componentId) ||
        !Number.isSafeInteger(row.updatedAtMs) || row.updatedAtMs < 0) return null;
    item.updatedAtMs = row.updatedAtMs;
    return item;
  }

  function read() {
    const saved = JSON.parse(localStorage.getItem(key) ?? '[]');
    if (!Array.isArray(saved) || saved.some(row => !normalize(row))) throw Error('Invalid saved ideas');
    return saved.map(normalize);
  }

  function merge(data) {
    if (data?.schema !== 'reelshelf.patterns.v1' || data.library !== 'parts-board' ||
        !Array.isArray(data.patterns) || data.patterns.length > 2000) {
      throw Error('Choose a ReelShelf patterns v1 export for Parts Board with up to 2,000 ideas.');
    }
    const ids = new Set(getEntries().map(entry => entry.id));
    const previous = read();
    const records = new Map(previous.map(item => [item.id, item]));
    const changed = new Set();
    let skipped = 0;
    for (const row of data.patterns) {
      const idea = normalize(row);
      if (!idea || !ids.has(idea.componentId)) {
        skipped++;
        continue;
      }
      const old = records.get(idea.id);
      if (old && old.updatedAtMs >= idea.updatedAtMs) continue;
      records.set(idea.id, idea);
      changed.add(idea.id);
    }
    const next = [...records.values()].sort((a, b) => b.updatedAtMs - a.updatedAtMs);
    if (changed.size) localStorage.setItem(key, JSON.stringify(next));
    ideas = next;
    return changed.size + ' added or updated. ' + skipped + ' invalid or unmatched. ' +
      (data.patterns.length - skipped - changed.size) + ' duplicate or older.';
  }

  function add(parent, tag, text) {
    const node = document.createElement(tag);
    node.textContent = text;
    parent.append(node);
    return node;
  }

  function card(parent, item, entries) {
    const box = add(parent, 'article', '');
    box.className = 'reel-card';
    if (entries) {
      const entry = entries.get(item.componentId);
      if (entry) {
        const button = add(box, 'button', 'Open ' + entry.name);
        button.className = 'button compact';
        button.onclick = () => { dialog.close(); openEntry(entry.id); };
      } else add(box, 'small', 'Unavailable component ' + item.componentId);
    }
    add(box, 'small', item.status || 'Idea');
    add(box, 'h3', item.title);
    for (const [label, value] of [['Behavior', item.behavior], ['Plan', item.plan], ['Source', item.sourceText]]) {
      if (!value) continue;
      add(box, 'strong', label);
      add(box, 'p', value);
    }
    if (item.sourceUrl) {
      let url;
      try { url = new URL(item.sourceUrl); } catch { return; }
      if (url.protocol !== 'https:' || url.username || url.password) return;
      const link = add(box, 'a', 'View source on ' + url.hostname);
      link.href = url.href;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
    }
  }

  function appendIdeas(parent, id) {
    const linked = ideas.filter(item => item.componentId === id);
    if (!linked.length) return;
    const section = document.createElement('section');
    add(section, 'h3', 'Reel ideas (' + linked.length + ')');
    linked.forEach(item => card(section, item));
    parent.prepend(section);
  }

  function show(message) {
    list.replaceChildren();
    el('reel-message').textContent = message || (ideas.length ?
      'Saved locally in this browser. Keep your ReelShelf export for backup.' :
      'Use Library → Import ReelShelf JSON to add ideas from Android.');
    const entries = new Map(getEntries().map(entry => [entry.id, entry]));
    ideas.forEach(item => card(list, item, entries));
    dialog.showModal();
    dialog.scrollTop = 0;
  }

  function init(entries, open, refresh) {
    getEntries = entries;
    openEntry = open;
    const failure = 'Could not access local storage. Existing ideas were left unchanged.';
    try { ideas = read(); } catch { /* Report storage problems when the library opens. */ }
    el('view-reels').onclick = () => {
      el('library-menu').open = false;
      try { ideas = read(); } catch { show(failure); return; }
      show();
    };
    el('import-reels').onclick = () => {
      el('library-menu').open = false;
      fileInput.click();
    };
    fileInput.onchange = async () => {
      const file = fileInput.files[0];
      if (!file) return;
      fileInput.value = '';
      if (file.size > 5000000) return show('Choose a JSON file under 5 MB.');
      let data;
      try { data = JSON.parse(await file.text()); }
      catch { return show('Could not read this file as JSON.'); }
      let message;
      try { message = merge(data); }
      catch (error) { return show(error.message.startsWith('Choose a ReelShelf') ? error.message : failure); }
      refresh();
      show(message);
    };
  }
  window.partsReels = { init, appendIdeas };
})();
