const cheerio = require('cheerio');

function analyzeAccessibilityBasic(url, html) {
  const $ = cheerio.load(html || '');
  const imagesMissingAlt = $('img').filter((_, el) => !($(el).attr('alt') || '').trim()).length;
  const buttonsWithoutType = $('button').filter((_, el) => !($(el).attr('type') || '').trim()).length;
  const formInputsWithoutLabels = $('input, select, textarea').filter((_, el) => {
    const id = $(el).attr('id');
    if (!id) return true;
    return $(`label[for="${id}"]`).length === 0;
  }).length;
  const hasLang = $('html[lang]').length > 0;
  const hasDocumentTitle = $('title').length > 0;

  const issues = [];
  if (imagesMissingAlt > 0) issues.push({ severity: 'medium', message: `${imagesMissingAlt} images missing alt text` });
  if (buttonsWithoutType > 0) issues.push({ severity: 'low', message: `${buttonsWithoutType} buttons missing type attribute` });
  if (formInputsWithoutLabels > 0) issues.push({ severity: 'medium', message: `${formInputsWithoutLabels} form controls without associated labels` });
  if (!hasLang) issues.push({ severity: 'low', message: 'Missing lang attribute on <html>' });
  if (!hasDocumentTitle) issues.push({ severity: 'low', message: 'Missing <title> element' });

  const recommendations = [];
  if (imagesMissingAlt > 0) recommendations.push('Provide descriptive alt text for images or mark decorative images as empty alt (alt="").');
  if (buttonsWithoutType > 0) recommendations.push('Add type="button" or type="submit" to buttons.');
  if (formInputsWithoutLabels > 0) recommendations.push('Associate labels with form controls using for="id" or aria-label.');
  if (!hasLang) recommendations.push('Add a lang attribute to the <html> element (e.g., en).');
  if (!hasDocumentTitle) recommendations.push('Add a descriptive <title> to the document.');

  return {
    url,
    issues,
    recommendations,
  };
}

module.exports = { analyzeAccessibilityBasic };
