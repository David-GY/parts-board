(() => {
  'use strict';

  const tuningTools = window.partsTuning;
  const { frameFor, documentFor, download, escape } = window.partsWorkspace;
  const icon = window.partsIcon;
  const sides = ['Left', 'Right'];
  const canReplay = (entry) => /\bdata-parts-replay\b/.test(entry.html);
  const isDropdown = (entry) => entry.id === 'dropdown-menu' || entry.variantOf === 'dropdown-menu';
  const badge = (name) => '<span class="compare-kbd" aria-hidden="true">' + name + '</span>';

  function controlsFor(side, tuning) {
    const colors = Object.entries(tuningTools.colors).map(([key, fallback]) =>
      '<label class="swatch-label"><span>' + (key === 'accent' ? 'Accent' : 'Surface') + '</span>' +
      '<span class="swatch"><input type="color" aria-label="' + side + ' ' + key + '" data-tuning="' + key + '" value="' +
      (tuning[key] || fallback) + '"><output data-value="' + key + '">' + (tuning[key] || fallback).toUpperCase() + '</output></span></label>').join('');
    const ranges = Object.entries(tuningTools.limits).map(([key, [min, max, step]]) =>
      '<label class="range-label"><span>' + (key === 'spacing' ? 'Spacing' : 'Animation speed') +
      '<output data-value="' + key + '">' + percent(key, tuning[key]) + '</output></span>' +
      '<input type="range" data-tuning="' + key + '" aria-label="' + side + ' ' + (key === 'spacing' ? 'spacing' : 'animation speed') +
      '" value="' + tuning[key] + '" min="' + min + '" max="' + max + '" step="' + step + '" aria-valuetext="' +
      percent(key, tuning[key]) + '"></label>').join('');
    return '<div class="tuning-colors">' + colors + '</div>' + ranges;
  }

  function percent(key, value) {
    return key === 'spacing' ? value + '%' : value / 100 + '×';
  }

  function createComparison({ root, list, state, persistSlots, setOpen, notify, save }) {
    let slots = [];
    const selectLane = (index) => root.querySelector('[data-lane="' + index + '"]');
    const entryAt = (index) => list().find((entry) => entry.id === slots[index]?.id);
    const button = (action, glyph, label) => '<button type="button" class="button compact" data-task="' +
      action + '">' + icon(glyph) + '<span>' + label + '</span></button>';

    function fillSelect(lane, entry) {
      const selected = lane.querySelector('select');
      const options = list().slice().sort((a, b) => a.name.localeCompare(b.name));
      selected.replaceChildren(...options.map((item) => new Option(item.name, item.id)));
      selected.value = entry.id;
    }

    function createLane(entry, index) {
      const side = sides[index];
      const lane = document.createElement('article');
      lane.className = 'compare-lane';
      lane.dataset.lane = index;
      lane.setAttribute('aria-label', side + ' comparison');
      lane.innerHTML = '<header class="compare-lane-head">' + badge(index === 0 ? 'A' : 'B') +
        '<label><span>' + side + ' element</span><select aria-label="' + side + ' element"></select></label></header>' +
        '<div class="compare-preview"></div>' +
        '<div class="compare-playback">' + button('replay', canReplay(entry) ? 'play' : 'refresh', canReplay(entry) ? 'Replay' : 'Reset preview') +
        '<span>' + (entry.variantOf ? 'Variant' : 'Base element') + '</span></div>' +
        '<div class="tuning-panel"><div class="tuning-head"><h3>Appearance &amp; motion</h3><button type="button" data-task="restore" class="text-button">Reset settings</button></div>' +
        '<div class="tuning-controls">' + controlsFor(side, slots[index].tuning) + '</div>' +
        '<footer class="compare-lane-actions">' +
        button('download', 'download', 'Download HTML') + button('save', 'variants', 'Save as variant') + '</footer></div>';
      fillSelect(lane, entry);
      attachFrame(lane, entry, slots[index].tuning);
      return lane;
    }

    function message(frame, action, css) {
      frame?.contentWindow?.postMessage({ type: 'parts-preview-control', action, css }, '*');
    }

    function attachFrame(lane, entry, tuning) {
      const frame = frameFor(entry, { tuning, liveControls: true, reduceMotion: state().reduceMotion });
      frame.title = sides[Number(lane.dataset.lane)] + ' preview: ' + entry.name;
      const preview = lane.querySelector('.compare-preview');
      const ready = new Promise((resolve) => {
        frame.addEventListener('load', () => {
          const current = slots[Number(lane.dataset.lane)]?.tuning;
          if (current && frame.isConnected) message(frame, 'tune', tuningTools.stylesheet(current));
          resolve(frame);
        }, { once: true });
      });
      preview.replaceChildren(frame);
      return ready;
    }

    function reset(index) {
      const lane = selectLane(index);
      const entry = entryAt(index);
      return attachFrame(lane, entry, slots[index].tuning);
    }

    async function replay(indices) {
      const frames = await Promise.all(indices.map(reset));
      for (const frame of frames) {
        if (frame.isConnected) message(frame, 'play');
      }
    }

    function render() {
      root.innerHTML = '<div class="compare-intro"><div><h2>Compare variants</h2><p>Try the same interaction at different speeds and tune each preview independently.</p></div>' +
        '<div class="compare-actions">' + button('reset-all', 'refresh', 'Reset previews') +
        button('toggle-menus', 'compare', 'Toggle menus') +
        button('replay-all', 'play', 'Replay both') + '</div></div><div class="compare-grid"></div>';
      const grid = root.querySelector('.compare-grid');
      slots.forEach((_, index) => grid.append(createLane(entryAt(index), index)));
      measurePreviews();
    }

    function measurePreviews() {
      const entries = slots.map((_, index) => entryAt(index));
      root.style.setProperty('--comparison-height', Math.max(244, ...entries.map((entry) => entry.height)) + 'px');
      root.querySelector('[data-task="replay-all"]').disabled = !entries.some(canReplay);
      root.querySelector('[data-task="toggle-menus"]').hidden = !entries.every(isDropdown);
    }

    function open(pair = []) {
      const entries = list();
      if (!entries.length) {
        notify('Add an element to start a comparison.');
        return;
      }
      const dropdown = entries.find((entry) => entry.id === 'dropdown-menu');
      const staggered = entries.find((entry) => entry.id === 'staggered-menu');
      const fallback = [dropdown || entries[0], staggered || entries[1] || entries[0]];
      const saved = state().compareSlots;
      slots = [0, 1].map((index) => {
        const entry = entries.find((item) => item.id === (pair[index] || saved[index]?.id)) || fallback[index];
        const tuning = tuningTools.normalize(saved[index]?.id === entry.id ? saved[index].tuning : entry.tuning);
        return { id: entry.id, tuning };
      });
      persistSlots(slots);
      setOpen(true);
      render();
    }

    function close() {
      if (root.hidden) return;
      persistSlots(slots);
      setOpen(false);
      root.replaceChildren();
    }

    function refreshChoices() {
      if (root.hidden) return;
      slots.forEach((_, index) => {
        const entry = entryAt(index);
        if (entry) fillSelect(selectLane(index), entry);
      });
    }

    root.addEventListener('click', (event) => {
      const control = event.target.closest('[data-task]');
      if (!control) return;
      const task = control.dataset.task;
      if (task === 'toggle-menus') {
        root.querySelectorAll('.compare-preview iframe').forEach((frame) => message(frame, 'play'));
        return;
      }
      if (task === 'replay-all' || task === 'reset-all') {
        if (task === 'replay-all') replay([0, 1]);
        else slots.forEach((_, index) => reset(index));
        return;
      }
      const lane = control.closest('[data-lane]');
      const index = Number(lane.dataset.lane);
      const entry = entryAt(index);
      if (!entry) return;
      if (task === 'replay') replay([index]);
      if (task === 'restore') {
        slots[index].tuning = tuningTools.normalize(entry.tuning);
        lane.querySelector('.tuning-controls').innerHTML = controlsFor(sides[index], slots[index].tuning);
        message(lane.querySelector('iframe'), 'tune', tuningTools.stylesheet(slots[index].tuning));
        persistSlots(slots);
      }
      if (task === 'download') {
        download(entry.id + '-tuned.html', documentFor(entry, { tuning: slots[index].tuning }), 'text/html;charset=utf-8');
        notify('Tuned HTML downloaded.');
      }
      if (task === 'save') save(entry, { ...slots[index].tuning });
    });

    root.addEventListener('input', (event) => {
      const key = event.target.dataset.tuning;
      if (!key) return;
      const lane = event.target.closest('[data-lane]');
      const index = Number(lane.dataset.lane);
      const value = key in tuningTools.colors ? event.target.value : Number(event.target.value);
      slots[index].tuning = tuningTools.normalize({ ...slots[index].tuning, [key]: value });
      const output = lane.querySelector('[data-value="' + key + '"]');
      output.value = typeof value === 'string' ? value.toUpperCase() : percent(key, value);
      if (typeof value === 'number') event.target.setAttribute('aria-valuetext', percent(key, value));
      message(lane.querySelector('iframe'), 'tune', tuningTools.stylesheet(slots[index].tuning));
    });

    root.addEventListener('change', (event) => {
      if (event.target.dataset.tuning) {
        persistSlots(slots);
        return;
      }
      if (!event.target.matches('.compare-lane select')) return;
      const entry = list().find((item) => item.id === event.target.value);
      if (!entry) return;
      const lane = event.target.closest('[data-lane]');
      const index = Number(lane.dataset.lane);
      slots[index] = { id: entry.id, tuning: tuningTools.normalize(entry.tuning) };
      const replacement = createLane(entry, index);
      lane.replaceWith(replacement);
      replacement.querySelector('select').focus();
      measurePreviews();
      persistSlots(slots);
    });

    return { open, close, refreshChoices };
  }

  window.createPartsComparison = createComparison;
})();
