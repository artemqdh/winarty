(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };
  var fields = ['sg-name', 'sg-title', 'sg-company', 'sg-email', 'sg-phone', 'sg-website', 'sg-linkedin', 'sg-twitter', 'sg-instagram', 'sg-avatar', 'sg-color', 'sg-template'];
  var status = $('sg-status');
  var preview = $('sg-preview');
  var codeEl = $('sg-code');

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function val(id) { return ($(id).value || '').trim(); }

  function link(url, label) {
    if (!url) return '';
    var href = url;
    if (!/^https?:\/\//i.test(href)) href = 'https://' + href;
    return '<a href="' + esc(href) + '" style="color:' + ACCENT + ';text-decoration:none;">' + esc(label || url) + '</a>';
  }

  var ACCENT = '#06b6d4';

  function contactParts(d) {
    var parts = [];
    if (d.email) parts.push('<a href="mailto:' + esc(d.email) + '" style="color:' + ACCENT + ';text-decoration:none;">' + esc(d.email) + '</a>');
    if (d.phone) parts.push(esc(d.phone));
    if (d.website) {
      var w = d.website.replace(/^https?:\/\//i, '');
      parts.push(link(d.website, w));
    }
    return parts;
  }

  function socialParts(d) {
    var parts = [];
    if (d.linkedin) parts.push(link(d.linkedin, 'LinkedIn'));
    if (d.twitter) parts.push(link(d.twitter, 'X / Twitter'));
    if (d.instagram) parts.push(link(d.instagram, 'Instagram'));
    return parts;
  }

  function nameLine(d) {
    return '<span style="font-size:15px;font-weight:700;color:#111827;">' + esc(d.name) + '</span>';
  }

  function roleLine(d) {
    var segs = [];
    if (d.title) segs.push(esc(d.title));
    if (d.company) segs.push(esc(d.company));
    if (!segs.length) return '';
    return '<span style="font-size:13px;color:#4b5563;">' + segs.join(' &nbsp;|&nbsp; ') + '</span>';
  }

  function buildClassic(d) {
    var avatar = d.avatar
      ? '<td style="padding-right:14px;vertical-align:middle;"><img src="' + esc(d.avatar) + '" width="56" height="56" alt="" style="display:block;border-radius:50%;border:2px solid ' + ACCENT + ';" /></td>'
      : '';
    var contacts = contactParts(d);
    var socials = socialParts(d);
    var contactRow = contacts.length
      ? '<div style="margin-top:4px;font-size:12px;color:#6b7280;">' + contacts.join(' &nbsp;&middot;&nbsp; ') + '</div>' : '';
    var socialRow = socials.length
      ? '<div style="margin-top:4px;font-size:12px;">' + socials.join(' &nbsp;&middot;&nbsp; ') + '</div>' : '';
    var bar = '<div style="width:3px;background:' + ACCENT + ';border-radius:2px;">&nbsp;</div>';
    return '<table role="presentation" cellpadding="0" cellspacing="0" style="border-collapse:collapse;"><tr>' +
      '<td style="vertical-align:middle;">' + bar + '</td>' +
      (avatar ? '<td style="width:8px;"></td>' + avatar : '') +
      '<td style="vertical-align:middle;' + (avatar ? 'padding-left:14px;' : 'padding-left:12px;') + '">' +
        '<div>' + nameLine(d) + '</div>' +
        '<div style="margin-top:2px;">' + roleLine(d) + '</div>' +
        contactRow + socialRow +
      '</td></tr></table>';
  }

  function buildModern(d) {
    var avatar = d.avatar
      ? '<div style="margin-bottom:10px;"><img src="' + esc(d.avatar) + '" width="72" height="72" alt="" style="display:block;border-radius:50%;border:3px solid ' + ACCENT + ';margin:0 auto;" /></div>'
      : '';
    var contacts = contactParts(d);
    var socials = socialParts(d);
    var contactRow = contacts.length
      ? '<div style="margin-top:6px;font-size:12px;color:#6b7280;text-align:center;">' + contacts.join(' &nbsp;&middot;&nbsp; ') + '</div>' : '';
    var socialRow = socials.length
      ? '<div style="margin-top:4px;font-size:12px;text-align:center;">' + socials.join(' &nbsp;&middot;&nbsp; ') + '</div>' : '';
    return '<div style="text-align:center;font-family:Arial,Helvetica,sans-serif;">' +
      avatar +
      '<div>' + nameLine(d) + '</div>' +
      '<div style="margin-top:2px;">' + roleLine(d) + '</div>' +
      contactRow + socialRow +
      '<div style="margin-top:8px;height:2px;width:60px;background:' + ACCENT + ';margin-left:auto;margin-right:auto;border-radius:1px;"></div>' +
      '</div>';
  }

  function buildMinimal(d) {
    var lines = [];
    lines.push('<div style="font-size:14px;font-weight:700;color:#111827;">' + esc(d.name) + '</div>');
    var role = [d.title, d.company].filter(Boolean).map(esc).join(' · ');
    if (role) lines.push('<div style="font-size:12px;color:#6b7280;margin-top:2px;">' + role + '</div>');
    var contacts = [];
    if (d.email) contacts.push('<a href="mailto:' + esc(d.email) + '" style="color:#374151;text-decoration:none;">' + esc(d.email) + '</a>');
    if (d.phone) contacts.push(esc(d.phone));
    if (d.website) { var w = d.website.replace(/^https?:\/\//i, ''); contacts.push(link(d.website, w)); }
    if (contacts.length) lines.push('<div style="font-size:12px;color:#6b7280;margin-top:4px;">' + contacts.join(' &nbsp;|&nbsp; ') + '</div>');
    var socials = socialParts(d);
    if (socials.length) lines.push('<div style="font-size:12px;margin-top:4px;">' + socials.join(' &nbsp;·&nbsp; ') + '</div>');
    return '<div style="font-family:Arial,Helvetica,sans-serif;line-height:1.5;">' + lines.join('') + '</div>';
  }

  function buildBold(d) {
    var contacts = contactParts(d);
    var socials = socialParts(d);
    var contactRow = contacts.length
      ? '<div style="margin-top:4px;font-size:12px;color:#6b7280;">' + contacts.join(' &nbsp;·&nbsp; ') + '</div>' : '';
    var socialRow = socials.length
      ? '<div style="margin-top:4px;font-size:12px;">' + socials.join(' &nbsp;·&nbsp; ') + '</div>' : '';
    var avatarCell = d.avatar
      ? '<td style="vertical-align:middle;padding-right:14px;"><img src="' + esc(d.avatar) + '" width="52" height="52" alt="" style="display:block;border-radius:8px;" /></td>' : '';
    return '<table role="presentation" cellpadding="0" cellspacing="0" style="border-collapse:collapse;"><tr>' +
      '<td style="width:6px;background:' + ACCENT + ';border-radius:3px 0 0 3px;">&nbsp;</td>' +
      avatarCell +
      '<td style="vertical-align:middle;padding:10px 14px;background:rgba(0,0,0,0.03);border-radius:0 8px 8px 0;">' +
        '<div>' + nameLine(d) + '</div>' +
        '<div style="margin-top:2px;">' + roleLine(d) + '</div>' +
        contactRow + socialRow +
      '</td></tr></table>';
  }

  function plainText(d) {
    var lines = [];
    if (d.name) lines.push(d.name);
    var role = [d.title, d.company].filter(Boolean).join(' | ');
    if (role) lines.push(role);
    var contacts = [d.email, d.phone, d.website].filter(Boolean);
    if (contacts.length) lines.push(contacts.join(' | '));
    var socials = [d.linkedin && 'LinkedIn: ' + d.linkedin, d.twitter && 'X: ' + d.twitter, d.instagram && 'Instagram: ' + d.instagram].filter(Boolean);
    if (socials.length) lines.push(socials.join(' | '));
    return lines.join('\n');
  }

  function data() {
    return {
      name: val('sg-name'), title: val('sg-title'), company: val('sg-company'),
      email: val('sg-email'), phone: val('sg-phone'), website: val('sg-website'),
      linkedin: val('sg-linkedin'), twitter: val('sg-twitter'), instagram: val('sg-instagram'),
      avatar: val('sg-avatar'), template: val('sg-template')
    };
  }

  function render() {
    ACCENT = /^#[0-9a-f]{6}$/i.test(val('sg-color')) ? val('sg-color') : '#06b6d4';
    var d = data();
    var html;
    if (d.template === 'modern') html = buildModern(d);
    else if (d.template === 'minimal') html = buildMinimal(d);
    else if (d.template === 'bold') html = buildBold(d);
    else html = buildClassic(d);
    preview.innerHTML = html || '<span style="color:#9ca3af;">Fill in your details to see the preview.</span>';
    codeEl.value = html;
    window._sigText = plainText(d);
  }

  function setStatus(msg, isErr) {
    status.textContent = msg || '';
    status.className = 'tool-status' + (isErr ? ' is-error' : '');
  }

  function copyText(text, okMsg) {
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); setStatus(okMsg); } catch (e) { setStatus('Copy failed — select the text manually.', true); }
      document.body.removeChild(ta);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { setStatus(okMsg); }, fallback);
    } else fallback();
  }

  $('sg-copy-html').addEventListener('click', function () {
    if (!codeEl.value) { setStatus('Nothing to copy yet — enter your details first.', true); return; }
    copyText(codeEl.value, 'HTML copied to clipboard.');
  });
  $('sg-copy-text').addEventListener('click', function () {
    if (!window._sigText) { setStatus('Nothing to copy yet — enter your details first.', true); return; }
    copyText(window._sigText, 'Plain text copied to clipboard.');
  });
  $('sg-download').addEventListener('click', function () {
    if (!codeEl.value) { setStatus('Nothing to download yet — enter your details first.', true); return; }
    var blob = new Blob([codeEl.value], { type: 'text/html' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'winarty-email-signature.html';
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    URL.revokeObjectURL(a.href);
    setStatus('Downloaded winarty-email-signature.html');
  });

  fields.forEach(function (id) {
    var el = $(id);
    if (el) el.addEventListener('input', render);
    if (el && el.tagName === 'SELECT') el.addEventListener('change', render);
  });
  render();
})();
