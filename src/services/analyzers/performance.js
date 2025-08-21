const cheerio = require('cheerio');

function analyzePerformance(url, html, headers, timing, sizeBytes) {
  const $ = cheerio.load(html || '');
  const scripts = Array.from($('script')).map((el) => ({
    src: el.attribs?.src || '',
    async: 'async' in el.attribs,
    defer: 'defer' in el.attribs,
  }));
  const blockingScripts = scripts.filter((s) => s.src && !s.async && !s.defer).length;
  const images = Array.from($('img')).map((el) => ({
    src: el.attribs?.src || '',
    loading: el.attribs?.loading || '',
  }));
  const nonLazyImages = images.filter((i) => i.src && i.loading !== 'lazy').length;
  const hasViewport = $('meta[name="viewport"]').length > 0;

  const totalBytes = Number(sizeBytes || 0);
  const responseMs = Number(timing?.responseMs || 0);

  const issues = [];
  if (blockingScripts > 0) issues.push({ severity: 'medium', message: `${blockingScripts} render-blocking script tags` });
  if (nonLazyImages > 0) issues.push({ severity: 'low', message: `${nonLazyImages} images missing loading="lazy"` });
  if (!hasViewport) issues.push({ severity: 'low', message: 'Missing responsive viewport meta tag' });
  if (totalBytes > 1_000_000) issues.push({ severity: 'medium', message: `Large HTML response (${Math.round(totalBytes / 1024)} KB)` });
  if (responseMs > 1500) issues.push({ severity: 'low', message: `Slow TTFB (~${responseMs} ms)` });

  const recommendations = [];
  if (blockingScripts > 0) recommendations.push('Use async/defer for third-party scripts or move to end of body.');
  if (nonLazyImages > 0) recommendations.push('Add loading="lazy" to non-critical images.');
  if (!hasViewport) recommendations.push('Add <meta name="viewport" content="width=device-width, initial-scale=1">');
  if (totalBytes > 1_000_000) recommendations.push('Minify/compress HTML, consider server-side rendering or pagination.');
  if (responseMs > 1500) recommendations.push('Optimize server response time (caching, DB indexing, CDN).');

  return {
    url,
    responseMs,
    totalBytes,
    blockingScripts,
    nonLazyImages,
    issues,
    recommendations,
  };
}

module.exports = { analyzePerformance };
