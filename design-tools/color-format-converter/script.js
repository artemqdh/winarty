(function () {
  'use strict';

  var isUpdating = false;

  var $ = function (id) { return document.getElementById(id); };
  var hexEl = $('cf-hex');
  var rEl = $('cf-r'), gEl = $('cf-g'), bEl = $('cf-b');
  var hEl = $('cf-h'), sEl = $('cf-s'), lEl = $('cf-l');
  var cEl = $('cf-c'), mEl = $('cf-m'), yEl = $('cf-y'), kEl = $('cf-k');
  var preview = $('cf-preview'), previewCode = $('cf-preview-code');
  var statusEl = $('cf-status');
  var lastStrings = { hex: '', rgb: '', hsl: '', cmyk: '' };

  /* ---------- helpers ---------- */
  function clamp255(v) { return Math.max(0, Math.min(255, Math.round(v))); }
  function clamp100(v) { return Math.max(0, Math.min(100, Math.round(v))); }
  function clamp360(v) { return ((v % 360) + 360) % 360; }
  function toHex2(n) { return clamp255(n).toString(16).padStart(2, '0').toUpperCase(); }

  function setStatus(msg, kind) {
    statusEl.textContent = msg || '';
    statusEl.className = 'tool-status' + (kind ? ' ' + kind : '');
  }

  /* ---------- parsers: each returns {r,g,b} or throws ---------- */
  function parseHex() {
    var h = hexEl.value.trim();
    if (!h) throw new Error('Enter a HEX value.');
    if (!h.startsWith('#')) h = '#' + h;
    if (!/^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/.test(h)) {
      throw new Error('Invalid HEX — use #RGB or #RRGGBB.');
    }
    h = h.slice(1).toUpperCase();
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16) };
  }

  function parseRgb() {
    var vals = [rEl.value, gEl.value, bEl.value].map(function (v) { return parseInt(v, 10); });
    if (vals.some(isNaN)) throw new Error('Enter RGB numbers between 0 and 255.');
    return { r: clamp255(vals[0]), g: clamp255(vals[1]), b: clamp255(vals[2]) };
  }

  function rgbToHsl(rgb) {
    var r = rgb.r / 255, g = rgb.g / 255, b = rgb.b / 255;
    var max = Math.max(r, g, b), min = Math.min(r, g, b);
    var h = 0, s = 0;
    var l = (max + min) / 2;
    if (max !== min) {
      var d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
        case r: h = (g - b) / d + (g < b ? 6 : 0); break;
        case g: h = (b - r) / d + 2; break;
        default: h = (r - g) / d + 4;
      }
      h /= 6;
    }
    return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
  }

  function parseHsl() {
    var h = parseFloat(hEl.value), s = parseFloat(sEl.value), l = parseFloat(lEl.value);
    if ([h, s, l].some(isNaN)) throw new Error('Enter HSL numbers (H 0-360, S/L 0-100).');
    return hslToRgb(clamp360(h), clamp100(s), clamp100(l));
  }

  function hslToRgb(h, s, l) {
    h /= 360; s /= 100; l /= 100;
    if (s === 0) {
      var v = Math.round(l * 255);
      return { r: v, g: v, b: v };
    }
    var q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    var p = 2 * l - q;
    function hue2rgb(t) {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    }
    return {
      r: Math.round(hue2rgb(h + 1 / 3) * 255),
      g: Math.round(hue2rgb(h) * 255),
      b: Math.round(hue2rgb(h - 1 / 3) * 255)
    };
  }

  function rgbToCmyk(rgb) {
    var r = rgb.r / 255, g = rgb.g / 255, b = rgb.b / 255;
    var k = 1 - Math.max(r, g, b);
    if (k === 1) return { c: 0, m: 0, y: 0, k: 100 };
    return {
      c: Math.round((1 - r - k) / (1 - k) * 100),
      m: Math.round((1 - g - k) / (1 - k) * 100),
      y: Math.round((1 - b - k) / (1 - k) * 100),
      k: Math.round(k * 100)
    };
  }

  function parseCmyk() {
    var vals = [cEl.value, mEl.value, yEl.value, kEl.value].map(function (v) { return parseFloat(v); });
    if (vals.some(isNaN)) throw new Error('Enter CMYK numbers between 0 and 100.');
    return cmykToRgb(vals.map(clamp100));
  }

  function cmykToRgb(vals) {
    var c = vals[0] / 100, m = vals[1] / 100, y = vals[2] / 100, k = vals[3] / 100;
    return {
      r: clamp255(255 * (1 - c) * (1 - k)),
      g: clamp255(255 * (1 - m) * (1 - k)),
      b: clamp255(255 * (1 - y) * (1 - k))
    };
  }

  /* ---------- render all fields from canonical RGB ---------- */
  function renderAll(rgb) {
    isUpdating = true;
    var hex = '#' + toHex2(rgb.r) + toHex2(rgb.g) + toHex2(rgb.b);
    var hsl = rgbToHsl(rgb);
    var cmyk = rgbToCmyk(rgb);

    hexEl.value = hex;
    rEl.value = rgb.r; gEl.value = rgb.g; bEl.value = rgb.b;
    hEl.value = hsl.h; sEl.value = hsl.s; lEl.value = hsl.l;
    cEl.value = cmyk.c; mEl.value = cmyk.m; yEl.value = cmyk.y; kEl.value = cmyk.k;

    lastStrings.hex = hex;
    lastStrings.rgb = 'rgb(' + rgb.r + ', ' + rgb.g + ', ' + rgb.b + ')';
    lastStrings.hsl = 'hsl(' + hsl.h + ', ' + hsl.s + '%, ' + hsl.l + '%)';
    lastStrings.cmyk = 'cmyk(' + cmyk.c + '%, ' + cmyk.m + '%, ' + cmyk.y + '%, ' + cmyk.k + '%)';

    preview.style.backgroundColor = hex;
    previewCode.textContent = hex;
    isUpdating = false;
  }

  function syncFrom(parser) {
    if (isUpdating) return;
    try {
      var rgb = parser();
      renderAll(rgb);
      setStatus('');
    } catch (err) {
      setStatus(err.message, 'is-error');
    }
  }

  hexEl.addEventListener('input', function () { syncFrom(parseHex); });
  rEl.addEventListener('input', function () { syncFrom(parseRgb); });
  gEl.addEventListener('input', function () { syncFrom(parseRgb); });
  bEl.addEventListener('input', function () { syncFrom(parseRgb); });
  hEl.addEventListener('input', function () { syncFrom(parseHsl); });
  sEl.addEventListener('input', function () { syncFrom(parseHsl); });
  lEl.addEventListener('input', function () { syncFrom(parseHsl); });
  cEl.addEventListener('input', function () { syncFrom(parseCmyk); });
  mEl.addEventListener('input', function () { syncFrom(parseCmyk); });
  yEl.addEventListener('input', function () { syncFrom(parseCmyk); });
  kEl.addEventListener('input', function () { syncFrom(parseCmyk); });

  /* ---------- presets for programmatic pages ---------- */
  if (window.CF_HEX || window.CF_RGB || window.CF_HSL || window.CF_CMYK) {
    try {
      var preset = null;
      if (window.CF_CMYK) {
        hexEl.value = '';
        var cv = window.CF_CMYK;
        cEl.value = cv[0]; mEl.value = cv[1]; yEl.value = cv[2]; kEl.value = cv[3];
        preset = parseCmyk();
      } else if (window.CF_HSL) {
        hexEl.value = '';
        hEl.value = window.CF_HSL[0]; sEl.value = window.CF_HSL[1]; lEl.value = window.CF_HSL[2];
        preset = parseHsl();
      } else if (window.CF_RGB) {
        hexEl.value = '';
        rEl.value = window.CF_RGB[0]; gEl.value = window.CF_RGB[1]; bEl.value = window.CF_RGB[2];
        preset = parseRgb();
      } else if (window.CF_HEX) {
        hexEl.value = window.CF_HEX;
        preset = parseHex();
      }
      if (preset) { renderAll(preset); setStatus(''); }
    } catch (e) { /* keep defaults */ }
  } else {
    try { renderAll(parseHex()); } catch (e) { /* keep defaults */ }
  }

  /* ---------- copy buttons ---------- */
  function copyText(text, btn) {
    var done = function () {
      var old = btn.textContent;
      btn.textContent = 'Copied!';
      setTimeout(function () { btn.textContent = old; }, 1500);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(function () { fallback(); });
    } else { fallback(); }
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); done(); } catch (e) { setStatus('Copy failed.', 'is-error'); }
      document.body.removeChild(ta);
    }
  }

  $('cf-copy-hex').addEventListener('click', function () { copyText(lastStrings.hex, $('cf-copy-hex')); });
  $('cf-copy-rgb').addEventListener('click', function () { copyText(lastStrings.rgb, $('cf-copy-rgb')); });
  $('cf-copy-hsl').addEventListener('click', function () { copyText(lastStrings.hsl, $('cf-copy-hsl')); });
  $('cf-copy-cmyk').addEventListener('click', function () { copyText(lastStrings.cmyk, $('cf-copy-cmyk')); });
})();
