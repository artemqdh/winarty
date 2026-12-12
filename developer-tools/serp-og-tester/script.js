/* ===== SERP & OG Meta Tester — 100% client-side ===== */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);

  const inputTitle = $('input-title');
  const inputDesc = $('input-desc');
  const inputUrl = $('input-url');
  const inputImage = $('input-image');

  const serpUrl = $('serp-url');
  const serpTitle = $('serp-title');
  const serpDesc = $('serp-desc');
  const ogDomain = $('og-domain');
  const ogTitle = $('og-title');
  const ogDesc = $('og-desc');
  const ogImageBox = $('og-image');
  const ogImg = $('og-img');
  const ogPlaceholder = $('og-image-placeholder');

  const titleCounter = $('title-counter');
  const descCounter = $('desc-counter');

  const TITLE_LIMIT = 60;
  const DESC_LIMIT = 160;

  function truncate(text, limit) {
    if (!text) return '';
    return text.length > limit ? text.slice(0, limit - 3).trimEnd() + '...' : text;
  }

  // "https://winarty.com/blog/my-post" -> "winarty.com › blog › my-post"
  function breadcrumbUrl(raw) {
    if (!raw || !raw.trim()) return 'winarty.com';
    let u = raw.trim();
    u = u.replace(/^https?:\/\//i, '').replace(/^www\./i, '');
    u = u.split('?')[0].split('#')[0].replace(/\/+$/, '');
    const parts = u.split('/').filter(Boolean);
    if (parts.length <= 1) return parts[0] || 'winarty.com';
    const domain = parts[0];
    const rest = parts.slice(1);
    return domain + ' › ' + rest.join(' › ');
  }

  function domainOnly(raw) {
    if (!raw || !raw.trim()) return 'WINARTY.COM';
    let u = raw.trim().replace(/^https?:\/\//i, '').replace(/^www\./i, '');
    return (u.split('/')[0] || 'winarty.com').toUpperCase();
  }

  function updateCounter(el, len, limit) {
    el.textContent = `${len} / ${limit}`;
    el.classList.toggle('over', len > limit);
  }

  function update() {
    const title = inputTitle.value;
    const desc = inputDesc.value;
    const url = inputUrl.value;
    const img = inputImage.value.trim();

    // SERP
    serpUrl.textContent = breadcrumbUrl(url);
    serpTitle.textContent = title ? truncate(title, TITLE_LIMIT) : 'Your page title will appear here';
    serpDesc.textContent = desc ? truncate(desc, DESC_LIMIT) : 'Your meta description will appear here. Keep it under 160 characters for best results.';

    // OG
    ogDomain.textContent = domainOnly(url);
    ogTitle.textContent = title || 'Your page title will appear here';
    ogDesc.textContent = desc || 'Your meta description will appear here.';

    if (img) {
      ogImg.src = img;
      ogImg.style.display = 'block';
      ogPlaceholder.style.display = 'none';
      ogImg.onerror = () => {
        ogImg.style.display = 'none';
        ogPlaceholder.style.display = '';
        ogPlaceholder.textContent = 'Image failed to load';
      };
      ogImg.onload = () => {
        ogPlaceholder.style.display = 'none';
      };
    } else {
      ogImg.removeAttribute('src');
      ogImg.style.display = 'none';
      ogPlaceholder.style.display = '';
      ogPlaceholder.textContent = 'Image Preview';
    }

    // Counters
    updateCounter(titleCounter, title.length, TITLE_LIMIT);
    updateCounter(descCounter, desc.length, DESC_LIMIT);
  }

  [inputTitle, inputDesc, inputUrl, inputImage].forEach((el) => {
    el.addEventListener('input', update);
  });

  // Seed with a realistic example so previews aren't empty
  inputTitle.value = 'Free SEO Tools - Test Meta Tags | Winarty';
  inputDesc.value = 'Preview how your website looks on Google Search and social media. Test your SEO title, meta description, and Open Graph tags instantly.';
  inputUrl.value = 'https://winarty.com/developer-tools/serp-og-tester';
  update();
})();
