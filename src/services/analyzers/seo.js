const cheerio = require('cheerio');

function analyzeSeo(url, html, headers) {
  const $ = cheerio.load(html || '');
  const title = $('title').first().text().trim();
  const metaDescription = $('meta[name="description"]').attr('content') || '';
  const canonical = $('link[rel="canonical"]').attr('href') || '';
  const h1Count = $('h1').length;
  const imgWithoutAlt = $('img').filter((_, el) => !($(el).attr('alt') || '').trim()).length;
  const hasRobotsHeader = !!headers?.['x-robots-tag'];
  const metaRobots = $('meta[name="robots"]').attr('content') || '';
  const hasOpenGraph = $('meta[property^="og:"]').length > 0;

  const issues = [];
  if (!title) issues.push({ severity: 'medium', message: 'Missing <title> tag' });
  if (title && (title.length < 10 || title.length > 70)) issues.push({ severity: 'low', message: 'Title length should be 10-70 characters' });
  if (!metaDescription) issues.push({ severity: 'medium', message: 'Missing meta description' });
  if (metaDescription && (metaDescription.length < 50 || metaDescription.length > 160)) issues.push({ severity: 'low', message: 'Meta description length should be 50-160 characters' });
  if (h1Count === 0) issues.push({ severity: 'low', message: 'No H1 on page' });
  if (h1Count > 1) issues.push({ severity: 'low', message: 'Multiple H1s on page' });
  if (imgWithoutAlt > 0) issues.push({ severity: 'low', message: `${imgWithoutAlt} images missing alt attribute` });
  if (!canonical) issues.push({ severity: 'low', message: 'Missing canonical link' });
  if (!hasOpenGraph) issues.push({ severity: 'low', message: 'Missing Open Graph meta tags' });
  if (hasRobotsHeader) issues.push({ severity: 'info', message: `X-Robots-Tag header: ${headers['x-robots-tag']}` });
  if (metaRobots) issues.push({ severity: 'info', message: `Robots meta: ${metaRobots}` });

  const recommendations = [];
  if (!title) recommendations.push('Add a descriptive <title> (10-70 chars) including primary keyword.');
  if (!metaDescription) recommendations.push('Add a compelling meta description (50-160 chars).');
  if (h1Count !== 1) recommendations.push('Ensure exactly one H1 summarizing page content.');
  if (!canonical) recommendations.push('Add a canonical URL to prevent duplicate content issues.');
  if (imgWithoutAlt > 0) recommendations.push('Provide meaningful alt text for images.');
  if (!hasOpenGraph) recommendations.push('Add Open Graph tags for better social sharing previews.');

  return {
    url,
    title,
    metaDescription,
    canonical,
    h1Count,
    issues,
    recommendations,
  };
}

module.exports = { analyzeSeo };
