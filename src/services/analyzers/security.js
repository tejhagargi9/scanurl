function has(headerMap, name) {
  return !!headerMap && Object.prototype.hasOwnProperty.call(headerMap, name);
}

function analyzeSecurityHeaders(url, headers) {
  const issues = [];

  if (!has(headers, 'content-security-policy')) {
    issues.push({ severity: 'high', message: 'Missing Content-Security-Policy (CSP) header' });
  }
  if (!has(headers, 'x-content-type-options')) {
    issues.push({ severity: 'medium', message: 'Missing X-Content-Type-Options: nosniff' });
  } else if ((headers['x-content-type-options'] || '').toString().toLowerCase() !== 'nosniff') {
    issues.push({ severity: 'low', message: 'X-Content-Type-Options should be "nosniff"' });
  }
  if (!has(headers, 'x-frame-options') && !has(headers, 'content-security-policy')) {
    issues.push({ severity: 'medium', message: 'Missing X-Frame-Options or CSP frame-ancestors' });
  }
  if (!has(headers, 'referrer-policy')) {
    issues.push({ severity: 'low', message: 'Missing Referrer-Policy header' });
  }
  if (!has(headers, 'strict-transport-security')) {
    issues.push({ severity: 'medium', message: 'Missing HSTS (Strict-Transport-Security) for HTTPS sites' });
  }
  if (!has(headers, 'permissions-policy')) {
    issues.push({ severity: 'low', message: 'Missing Permissions-Policy header' });
  }
  if ((headers['server'] || '').toString().length > 0) {
    issues.push({ severity: 'info', message: `Server header exposed: ${headers['server']}` });
  }

  const recommendations = [
    'Add a strong Content-Security-Policy with nonces/hashes; avoid unsafe-inline.',
    'Set X-Content-Type-Options to "nosniff".',
    'Set X-Frame-Options to "DENY" or use CSP frame-ancestors.',
    'Add Referrer-Policy (e.g., no-referrer-when-downgrade or strict-origin-when-cross-origin).',
    'Enable HSTS with includeSubDomains and preload where appropriate.',
    'Configure Permissions-Policy to limit powerful APIs.',
    'Avoid leaking server version via Server header.',
  ];

  return { url, issues, recommendations };
}

module.exports = { analyzeSecurityHeaders };
