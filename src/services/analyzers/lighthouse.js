async function runLighthouse(url) {
  let lighthouse;
  let chromeLauncher;
  try {
    lighthouse = require('lighthouse');
    chromeLauncher = require('chrome-launcher');
  } catch (e) {
    return { enabled: false, note: 'Install lighthouse and chrome-launcher to enable (npm i lighthouse chrome-launcher)', error: e?.message };
  }

  const chrome = await chromeLauncher.launch({ chromeFlags: ['--headless=new', '--no-sandbox'] }).catch((e) => ({ error: e }));
  if (!chrome || chrome.error) {
    return { enabled: false, note: 'Failed to launch Chrome. Ensure Chrome is installed and accessible.', error: chrome?.error?.message };
  }
  try {
    const options = { logLevel: 'error', output: 'json', port: chrome.port }; 
    const config = null; // default
    const runnerResult = await lighthouse(url, options, config);
    const categories = runnerResult.lhr.categories;
    const audits = runnerResult.lhr.audits;
    const result = {
      enabled: true,
      scores: {
        performance: categories.performance?.score,
        accessibility: categories.accessibility?.score,
        bestPractices: categories['best-practices']?.score,
        seo: categories.seo?.score,
        pwa: categories.pwa?.score,
      },
      keyAudits: {
        firstContentfulPaintMs: audits['first-contentful-paint']?.numericValue,
        speedIndexMs: audits['speed-index']?.numericValue,
        largestContentfulPaintMs: audits['largest-contentful-paint']?.numericValue,
        timeToInteractiveMs: audits['interactive']?.numericValue,
        totalBlockingTimeMs: audits['total-blocking-time']?.numericValue,
        cumulativeLayoutShift: audits['cumulative-layout-shift']?.numericValue,
      },
    };
    await chrome.kill();
    return result;
  } catch (e) {
    try { await chrome.kill(); } catch {}
    return { enabled: false, error: e?.message || String(e) };
  }
}

module.exports = { runLighthouse };
