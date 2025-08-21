const cheerio = require('cheerio');

async function runAxeAccessibility(url, html) {
  // Basic axe-like accessibility checks using cheerio
  // In a production environment, you'd use the actual axe-core library
  const $ = cheerio.load(html || '');
  
  const issues = [];
  const recommendations = [];
  
  // Check for proper heading structure
  const headings = $('h1, h2, h3, h4, h5, h6');
  let prevLevel = 0;
  headings.each((_, el) => {
    const level = parseInt(el.tagName.charAt(1));
    if (level > prevLevel + 1) {
      issues.push({ 
        severity: 'medium', 
        message: `Heading level skipped: h${prevLevel} → h${level}` 
      });
      recommendations.push('Maintain proper heading hierarchy (h1 → h2 → h3, etc.)');
    }
    prevLevel = level;
  });
  
  // Check for proper form labels
  const formInputs = $('input, select, textarea');
  formInputs.each((_, el) => {
    const id = $(el).attr('id');
    const name = $(el).attr('name');
    const ariaLabel = $(el).attr('aria-label');
    const ariaLabelledby = $(el).attr('aria-labelledby');
    
    if (!id && !name && !ariaLabel && !ariaLabelledby) {
      issues.push({ 
        severity: 'medium', 
        message: 'Form control without accessible label' 
      });
      recommendations.push('Add id, name, aria-label, or aria-labelledby to form controls');
    }
  });
  
  // Check for proper table structure
  const tables = $('table');
  tables.each((_, table) => {
    const hasCaption = $(table).find('caption').length > 0;
    const hasHeaders = $(table).find('th').length > 0;
    
    if (!hasCaption && !hasHeaders) {
      issues.push({ 
        severity: 'low', 
        message: 'Table missing caption or headers' 
      });
      recommendations.push('Add caption and/or headers to tables for accessibility');
    }
  });
  
  // Check for proper list structure
  const lists = $('ul, ol');
  lists.each((_, list) => {
    const listItems = $(list).find('li').length;
    if (listItems === 0) {
      issues.push({ 
        severity: 'low', 
        message: 'Empty list element' 
      });
      recommendations.push('Remove empty list elements or add list items');
    }
  });
  
  // Check for proper link text
  const links = $('a[href]');
  links.each((_, link) => {
    const text = $(link).text().trim();
    const href = $(link).attr('href');
    
    if (!text && href !== '#') {
      issues.push({ 
        severity: 'medium', 
        message: 'Link without descriptive text' 
      });
      recommendations.push('Provide descriptive text for all links');
    }
    
    if (text === 'Click here' || text === 'Read more') {
      issues.push({ 
        severity: 'low', 
        message: 'Generic link text: "' + text + '"' 
      });
      recommendations.push('Use descriptive link text instead of generic phrases');
    }
  });
  
  // Check for proper color contrast indicators
  const colorElements = $('[style*="color"], [style*="background"]');
  if (colorElements.length > 0) {
    issues.push({ 
      severity: 'info', 
      message: `${colorElements.length} elements with inline color styles` 
    });
    recommendations.push('Ensure sufficient color contrast (4.5:1 for normal text, 3:1 for large text)');
  }
  
  return {
    url,
    issues,
    recommendations,
    note: 'Basic accessibility checks using HTML analysis. For comprehensive testing, consider using axe-core or similar tools.'
  };
}

module.exports = { runAxeAccessibility };
