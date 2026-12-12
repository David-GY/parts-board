(() => {
  'use strict';

  const defaults = { accent: '', surface: '', spacing: 100, speed: 100 };
  const limits = { spacing: [70, 150, 5], speed: [25, 200, 5] };
  const colors = { accent: '#5546e8', surface: '#ffffff' };
  const isColor = (value) => typeof value === 'string' && /^#[a-f0-9]{6}$/i.test(value);

  function normalize(value) {
    const result = { ...defaults };
    for (const key of Object.keys(colors)) {
      if (isColor(value?.[key])) result[key] = value[key].toLowerCase();
    }
    for (const [key, [min, max, step]] of Object.entries(limits)) {
      if (Number.isFinite(value?.[key])) {
        result[key] = Math.max(min, Math.min(max, Math.round(value[key] / step) * step));
      }
    }
    return result;
  }

  function textColor(hex) {
    const rgb = hex.slice(1).match(/../g).map((n) => parseInt(n, 16) / 255);
    const linear = rgb.map((n) => n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4);
    const luminance = 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
    return luminance > 0.179 ? '#12121e' : '#ffffff';
  }

  function stylesheet(value) {
    const { accent, surface, spacing, speed } = normalize(value);
    const properties = [
      '--spacing-scale:' + spacing / 100,
      '--pb-motion-rate:' + 100 / speed,
    ];
    if (accent) {
      properties.push('--accent:' + accent, '--on-accent:' + textColor(accent),
        '--accent-hover:color-mix(in srgb,var(--accent) 87%,var(--ink))');
    }
    if (surface) {
      const ink = textColor(surface);
      properties.push('--surface:' + surface, '--ink:' + ink,
        '--muted:color-mix(in srgb,var(--ink) 68%,var(--surface))',
        '--line:color-mix(in srgb,var(--ink) 19%,var(--surface))',
        '--wash:color-mix(in srgb,var(--ink) 7%,var(--surface))');
    }
    if (accent || surface) properties.push('--accent-soft:color-mix(in srgb,var(--accent) 15%,var(--surface))');
    return ':root{' + properties.join(';') + ';}';
  }

  window.partsTuning = { normalize, stylesheet, colors, limits };
})();
