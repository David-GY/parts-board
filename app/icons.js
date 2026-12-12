(() => {
  'use strict';
  const paths = {
    mark: '<rect x="3" y="3" width="7" height="7" rx="1.3"/><rect x="3" y="14" width="7" height="7" rx="1.3"/><rect x="14" y="14" width="7" height="7" rx="1.3"/><path d="M18 3v7M14.5 6.5h7"/>',
    search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    archive: '<rect x="3" y="4" width="18" height="5" rx="1"/><path d="M5 9v11h14V9M10 13h4"/>',
    'chevron-down': '<path d="m7 10 5 5 5-5"/>',
    'chevron-right': '<path d="m9 6 6 6-6 6"/>',
    layers: '<path d="m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5m-18 4 9 5 9-5"/>',
    grid: '<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><rect x="14" y="14" width="6" height="6" rx="1"/>',
    list: '<path d="M9 6h11M9 12h11M9 18h11M4 6h.1M4 12h.1M4 18h.1"/>',
    filter: '<path d="M4 7h16M7 12h10m-7 5h4"/>',
    folder: '<path d="M3.5 6.5a1.5 1.5 0 0 1 1.5-1.5h4l2 2h8a1.5 1.5 0 0 1 1.5 1.5v10a1 1 0 0 1-1 1h-15a1 1 0 0 1-1-1z"/>',
    star: '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2-5.5-2.9-5.5 2.9 1-6.2L3 9.6l6.2-.9L12 3Z"/>',
    pointer: '<path d="m5 3 14 10-7 1-3 6L5 3Z"/>',
    input: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M8 9v6m-1-6h2m-2 6h2m3-3h5"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5 5-2Z"/>',
    display: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8m-4-4v4"/>',
    bell: '<path d="M18 8a6 6 0 1 0-12 0c0 6-2 6-2 8h16c0-2-2-2-2-8m-8 12a2 2 0 0 0 4 0"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    code: '<path d="m8 7-5 5 5 5m8-10 5 5-5 5m-2-13-4 16"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
    pencil: '<path d="m13.5 6.5 4 4M4 20l4.5-1L19 8.5a2.8 2.8 0 0 0-4-4L4.5 15 4 20Z"/>',
    download: '<path d="M12 3v12m-4-4 4 4 4-4M4 16v4h16v-4"/>',
    upload: '<path d="M12 16V4m-4 4 4-4 4 4M4 16v4h16v-4"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    x: '<path d="m6 6 12 12M18 6 6 18"/>',
    more: '<path d="M5 12h.1m6.9 0h.1m6.9 0h.1" stroke-width="3"/>',
    grip: '<path d="M9 5h.1m5.9 0h.1M9 12h.1m5.9 0h.1M9 19h.1m5.9 0h.1" stroke-width="2.8"/>',
    board: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M8 4v16m0-11h13"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19m0-14-1.5 1.5m-11 11L5 19"/>',
    moon: '<path d="M20.5 15A9 9 0 0 1 9 3.5 9 9 0 1 0 20.5 15Z"/>',
    refresh: '<path d="M20 11A8 8 0 1 0 18 17m2-11v5h-5"/>',
    trash: '<path d="M4 6h16M9 6V4h6v2M6 6l1 14h10l1-14M10 10v6m4-6v6"/>',
    file: '<path d="M6 3h8l4 4v14H6V3Zm8 0v5h4M9 13h6m-6 4h6"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.1"/>',
    variants: '<rect x="3" y="5" width="11" height="11" rx="2"/><path d="M17 8h2a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-8a2 2 0 0 1-2-2"/>',
    motion: '<path d="M3 12h5l2-6 4 12 2-6h5"/>',
    compare: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M12 5v14m-6-7h3m6 0h3"/>',
    play: '<path d="M7 4.5 19 12 7 19.5v-15Z"/>',
  };
  window.partsIcon = (name) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + (paths[name] || paths.grid) + '</svg>';
  window.paintPartsIcons = (scope = document) => {
    scope.querySelectorAll('[data-icon]').forEach((item) => { item.innerHTML = window.partsIcon(item.dataset.icon); });
  };
})();
