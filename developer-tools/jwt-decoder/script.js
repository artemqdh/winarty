/* ===== JWT Decoder & Expiry Checker — 100% client-side ===== */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const jwtInput = $('jwt-input');
  const decodeBtn = $('decode-btn');
  const sampleBtn = $('sample-btn');
  const clearBtn = $('clear-btn');
  const errorBanner = $('error-banner');
  const resultsSection = $('results-section');
  const statusBanner = $('jwt-status');
  const statusTitle = $('status-title');
  const statusDetail = $('status-detail');
  const headerPre = $('header-json');
  const payloadPre = $('payload-json');
  const copyHeaderBtn = $('copy-header');
  const copyPayloadBtn = $('copy-payload');
  const claimsGrid = $('claims-grid');

  function showError(message) {
    errorBanner.innerHTML = '';
    const title = document.createElement('span');
    title.className = 'error-title';
    title.textContent = 'Error';
    const detail = document.createElement('span');
    detail.textContent = message;
    errorBanner.appendChild(title);
    errorBanner.appendChild(detail);
    errorBanner.classList.add('is-visible');
  }

  function hideError() {
    errorBanner.classList.remove('is-visible');
    errorBanner.innerHTML = '';
  }

  /* ---------- Base64URL helpers ---------- */

  function base64UrlDecode(part) {
    let s = part.replace(/-/g, '+').replace(/_/g, '/');
    while (s.length % 4) s += '=';
    let binary;
    try {
      binary = atob(s);
    } catch (e) {
      throw new Error('Invalid Base64URL encoding in token segment.');
    }
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    return new TextDecoder('utf-8').decode(bytes);
  }

  function base64UrlEncode(str) {
    const bytes = new TextEncoder().encode(str);
    let binary = '';
    bytes.forEach((b) => { binary += String.fromCharCode(b); });
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  /* ---------- Token decoding ---------- */

  function decodeToken(token) {
    const parts = token.split('.');
    if (parts.length !== 3) {
      throw new Error('Invalid JWT: expected 3 dot-separated parts (header.payload.signature), found ' + parts.length + '.');
    }
    let header, payload;
    try {
      header = JSON.parse(base64UrlDecode(parts[0]));
    } catch (e) {
      throw new Error('Could not decode header — it is not valid Base64URL-encoded JSON.');
    }
    try {
      payload = JSON.parse(base64UrlDecode(parts[1]));
    } catch (e) {
      throw new Error('Could not decode payload — it is not valid Base64URL-encoded JSON.');
    }
    return { header: header, payload: payload };
  }

  /* ---------- Time helpers ---------- */

  function humanizeDiff(ms) {
    const totalSec = Math.floor(Math.abs(ms) / 1000);
    if (totalSec < 60) return totalSec + ' second' + (totalSec === 1 ? '' : 's');
    const totalMin = Math.floor(totalSec / 60);
    if (totalMin < 60) return totalMin + ' minute' + (totalMin === 1 ? '' : 's');
    const totalHr = Math.floor(totalMin / 60);
    if (totalHr < 24) return totalHr + ' hour' + (totalHr === 1 ? '' : 's');
    const totalDay = Math.floor(totalHr / 24);
    if (totalDay < 30) return totalDay + ' day' + (totalDay === 1 ? '' : 's');
    const totalMo = Math.floor(totalDay / 30);
    if (totalMo < 12) return totalMo + ' month' + (totalMo === 1 ? '' : 's');
    const totalYr = Math.floor(totalMo / 12);
    return totalYr + ' year' + (totalYr === 1 ? '' : 's');
  }

  function formatTimestamp(sec) {
    if (typeof sec !== 'number' || isNaN(sec)) return null;
    return new Date(sec * 1000).toLocaleString();
  }

  /* ---------- Status banner ---------- */

  function computeStatus(payload) {
    const now = Date.now();
    const hasExp = typeof payload.exp === 'number';
    const expMs = hasExp ? payload.exp * 1000 : null;
    const nbfMs = typeof payload.nbf === 'number' ? payload.nbf * 1000 : null;

    if (!hasExp) {
      return {
        level: 'warning',
        title: 'No expiry claim',
        detail: 'This token has no "exp" claim, so it does not expire on its own. Treat it with caution.'
      };
    }
    if (now >= expMs) {
      return {
        level: 'expired',
        title: 'Token expired',
        detail: 'Expired ' + humanizeDiff(expMs - now) + ' ago (' + new Date(expMs).toLocaleString() + ').'
      };
    }
    if (nbfMs !== null && now < nbfMs) {
      return {
        level: 'warning',
        title: 'Not valid yet',
        detail: 'This token becomes valid in ' + humanizeDiff(nbfMs - now) + ' (' + new Date(nbfMs).toLocaleString() + ').'
      };
    }
    return {
      level: 'ok',
      title: 'Token is valid',
      detail: 'Expires ' + new Date(expMs).toLocaleString() + ' — ' + humanizeDiff(expMs - now) + ' remaining.'
    };
  }

  function renderStatus(payload) {
    const s = computeStatus(payload);
    statusTitle.textContent = s.title;
    statusDetail.textContent = s.detail;
    statusBanner.className = 'jwt-status is-visible is-' + s.level;
  }

  /* ---------- Claims overview ---------- */

  const CLAIM_DEFS = [
    ['iss', 'Issuer (iss)'],
    ['sub', 'Subject (sub)'],
    ['aud', 'Audience (aud)'],
    ['iat', 'Issued At (iat)'],
    ['nbf', 'Not Before (nbf)'],
    ['exp', 'Expires (exp)']
  ];
  const DATE_CLAIMS = { iat: true, nbf: true, exp: true };

  function renderClaims(payload) {
    claimsGrid.innerHTML = '';
    CLAIM_DEFS.forEach(function (def) {
      const key = def[0], label = def[1];
      const box = document.createElement('div');
      box.className = 'claim-box';

      const lab = document.createElement('span');
      lab.className = 'claim-label';
      lab.textContent = label;

      const val = document.createElement('span');
      val.className = 'claim-value';

      const sub = document.createElement('span');
      sub.className = 'claim-sub';

      const raw = payload[key];
      if (raw === undefined || raw === null) {
        val.textContent = '—';
        sub.textContent = 'not present';
      } else if (DATE_CLAIMS[key] && typeof raw === 'number') {
        val.textContent = new Date(raw * 1000).toLocaleString();
        const diff = raw * 1000 - Date.now();
        sub.textContent = diff >= 0 ? 'in ' + humanizeDiff(diff) : humanizeDiff(diff) + ' ago';
      } else if (key === 'aud' && Array.isArray(raw)) {
        val.textContent = raw.join(', ');
      } else {
        val.textContent = String(raw);
      }

      box.appendChild(lab);
      box.appendChild(val);
      box.appendChild(sub);
      claimsGrid.appendChild(box);
    });
  }

  /* ---------- Copy helper ---------- */

  function copyText(text, btn) {
    const done = () => {
      const original = btn.textContent;
      btn.textContent = 'Copied!';
      setTimeout(() => { btn.textContent = original; }, 1500);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, () => fallbackCopy(text, done));
    } else {
      fallbackCopy(text, done);
    }
  }

  function fallbackCopy(text, done) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (e) { /* give up */ }
    document.body.removeChild(ta);
    done();
  }

  /* ---------- Actions ---------- */

  decodeBtn.addEventListener('click', function () {
    const token = jwtInput.value.trim();
    if (!token) {
      showError('Please paste a JWT token first.');
      return;
    }
    try {
      const decoded = decodeToken(token);
      hideError();
      headerPre.textContent = JSON.stringify(decoded.header, null, 2);
      payloadPre.textContent = JSON.stringify(decoded.payload, null, 2);
      renderStatus(decoded.payload);
      renderClaims(decoded.payload);
      resultsSection.hidden = false;
    } catch (err) {
      resultsSection.hidden = true;
      showError(err.message);
    }
  });

  sampleBtn.addEventListener('click', function () {
    const now = Math.floor(Date.now() / 1000);
    const header = { alg: 'HS256', typ: 'JWT' };
    const payload = {
      iss: 'https://winarty.com',
      sub: 'user_12345',
      name: 'Sample User',
      aud: 'winarty-api',
      iat: now - 3600,
      nbf: now - 3600,
      exp: now + 7 * 24 * 3600,
      role: 'admin',
      scope: 'read write'
    };
    jwtInput.value =
      base64UrlEncode(JSON.stringify(header)) + '.' +
      base64UrlEncode(JSON.stringify(payload)) + '.' +
      base64UrlEncode('sample-signature-not-verified');
    decodeBtn.click();
  });

  clearBtn.addEventListener('click', function () {
    jwtInput.value = '';
    resultsSection.hidden = true;
    hideError();
  });

  copyHeaderBtn.addEventListener('click', function () {
    copyText(headerPre.textContent, this);
  });

  copyPayloadBtn.addEventListener('click', function () {
    copyText(payloadPre.textContent, this);
  });
})();
