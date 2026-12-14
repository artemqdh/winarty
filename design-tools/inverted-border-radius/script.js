/* Winarty Inverted Border Radius Generator — 100% client-side */
(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };

  var stage = $('ibr-stage');
  var card = $('ibr-card');
  var radiusSlider = $('radius-slider');
  var sizeSlider = $('size-slider');
  var radiusVal = $('radius-val');
  var sizeVal = $('size-val');
  var cardColorInput = $('card-color');
  var pageColorInput = $('page-color');
  var cardColorHex = $('card-color-hex');
  var pageColorHex = $('page-color-hex');
  var cssOutput = $('css-output');
  var copyBtn = $('copy-css-btn');

  var CORNERS = ['tl', 'tr', 'bl', 'br'];
  var CORNER_POS = {
    tl: 'top left', tr: 'top right', bl: 'bottom left', br: 'bottom right'
  };
  var cornerEls = {};
  CORNERS.forEach(function (c) {
    cornerEls[c] = document.querySelector('.ibr-corner[data-corner="' + c + '"]');
  });

  var enabled = { tl: true, tr: true, bl: true, br: true };

  /* ---------- Helpers ---------- */

  function normHex(input) {
    var v = input.value.toLowerCase();
    return /^#[0-9a-f]{6}$/.test(v) ? v : '#000000';
  }

  /* ---------- Render ---------- */

  function render() {
    var radius = parseInt(radiusSlider.value, 10);
    var size = parseInt(sizeSlider.value, 10);
    var cardColor = normHex(cardColorInput);
    var pageColor = normHex(pageColorInput);

    radiusVal.textContent = radius + 'px';
    sizeVal.textContent = size + 'px';
    cardColorHex.textContent = cardColor;
    pageColorHex.textContent = pageColor;

    card.style.background = cardColor;
    stage.style.background = pageColor;

    CORNERS.forEach(function (c) {
      var el = cornerEls[c];
      if (enabled[c] && size > 0) {
        el.style.display = 'block';
        el.style.width = size + 'px';
        el.style.height = size + 'px';
        el.style.background =
          'radial-gradient(circle at ' + CORNER_POS[c] + ', ' +
          pageColor + ' 0, ' + pageColor + ' ' + radius + 'px, transparent ' + radius + 'px)';
      } else {
        el.style.display = 'none';
      }
    });

    renderOutput(radius, size, cardColor, pageColor);
  }

  function renderOutput(radius, size, cardColor, pageColor) {
    var active = CORNERS.filter(function (c) { return enabled[c]; });
    var lines = [];

    if (active.length === 0) {
      lines.push('/* No corners inverted — enable at least one corner. */');
    } else {
      lines.push('<!-- HTML -->');
      lines.push('<div class="inverted-box">');
      active.forEach(function (c) {
        lines.push('  <div class="corner corner-' + c + '"></div>');
      });
      lines.push('</div>');
      lines.push('');
      lines.push('/* CSS */');
      lines.push('.inverted-box {');
      lines.push('  position: relative;');
      lines.push('  background: ' + cardColor + ';');
      lines.push('}');
      lines.push('.inverted-box .corner {');
      lines.push('  position: absolute;');
      lines.push('  width: ' + size + 'px;');
      lines.push('  height: ' + size + 'px;');
      lines.push('}');
      active.forEach(function (c) {
        var pos = CORNER_POS[c];
        var cssCorner = c === 'tl' ? 'top: 0; left: 0;' :
                        c === 'tr' ? 'top: 0; right: 0;' :
                        c === 'bl' ? 'bottom: 0; left: 0;' : 'bottom: 0; right: 0;';
        lines.push('.corner-' + c + ' {');
        lines.push('  ' + cssCorner);
        lines.push('  background: radial-gradient(circle at ' + pos + ', ' +
          pageColor + ' 0, ' + pageColor + ' ' + radius + 'px, transparent ' + radius + 'px);');
        lines.push('}');
      });
    }

    cssOutput.textContent = lines.join('\n');
  }

  /* ---------- Constraint: radius <= size ---------- */

  function syncRadiusMax() {
    var size = parseInt(sizeSlider.value, 10);
    radiusSlider.max = size;
    if (parseInt(radiusSlider.value, 10) > size) {
      radiusSlider.value = size;
    }
  }

  /* ---------- Events ---------- */

  radiusSlider.addEventListener('input', function () {
    syncRadiusMax();
    render();
  });
  sizeSlider.addEventListener('input', function () {
    syncRadiusMax();
    render();
  });
  cardColorInput.addEventListener('input', render);
  pageColorInput.addEventListener('input', render);

  document.querySelectorAll('.corner-toggle').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var c = btn.dataset.corner;
      enabled[c] = !enabled[c];
      btn.classList.toggle('is-on', enabled[c]);
      btn.setAttribute('aria-pressed', String(enabled[c]));
      render();
    });
  });

  copyBtn.addEventListener('click', function () {
    var text = cssOutput.textContent;
    function done() {
      var orig = copyBtn.textContent;
      copyBtn.textContent = 'Copied!';
      setTimeout(function () { copyBtn.textContent = orig; }, 1500);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text); done(); });
    } else {
      fallbackCopy(text);
      done();
    }
  });

  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(ta);
  }

  /* ---------- Init ---------- */
  syncRadiusMax();
  render();
})();
