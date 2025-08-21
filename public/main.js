const form = document.getElementById('audit-form');
const statusEl = document.getElementById('status');
const resultsEl = document.getElementById('results');

function h(tag, attrs = {}, children = []) {
  const el = document.createElement(tag);
  Object.entries(attrs).forEach(([k, v]) => {
    if (k === 'class') el.className = v; else el.setAttribute(k, v);
  });
  (Array.isArray(children) ? children : [children]).forEach((child) => {
    if (child == null) return;
    if (typeof child === 'string') el.appendChild(document.createTextNode(child));
    else el.appendChild(child);
  });
  return el;
}

function renderIssues(issues) {
  if (!issues || issues.length === 0) return h('div', { class: 'ok' }, 'No issues found');
  return h('div', {}, issues.map((i) => h('div', { class: `issue ${i.severity}` }, `${i.severity.toUpperCase()}: ${i.message}`)));
}

function renderReport(report) {
  return h('div', { class: 'card' }, [
    h('h3', {}, [report.url, ' ', h('span', { class: 'tag' }, 'Page')]),
    h('div', { class: 'grid' }, [
      h('div', { class: 'card' }, [
        h('h4', {}, 'SEO'),
        renderIssues(report.seo.issues),
        h('div', {}, [h('strong', {}, 'Recommendations: '), report.seo.recommendations.join(' | ')])
      ]),
      h('div', { class: 'card' }, [
        h('h4', {}, 'Security Headers'),
        renderIssues(report.security.issues),
        h('div', {}, [h('strong', {}, 'Recommendations: '), report.security.recommendations.join(' | ')])
      ]),
      h('div', { class: 'card' }, [
        h('h4', {}, 'Performance (heuristics)'),
        renderIssues(report.performance.issues),
        h('div', {}, [h('strong', {}, 'Recommendations: '), report.performance.recommendations.join(' | ')])
      ]),
      h('div', { class: 'card' }, [
        h('h4', {}, 'Accessibility (basic)'),
        renderIssues(report.accessibility.issues),
        h('div', {}, [h('strong', {}, 'Recommendations: '), report.accessibility.recommendations.join(' | ')])
      ]),
    ])
  ]);
}

function renderResults(data) {
  resultsEl.innerHTML = '';
  const header = h('div', { class: 'card' }, [
    h('div', {}, [
      h('span', { class: 'tag' }, `Pages: ${data.summary.pagesScanned}`),
      h('span', { class: 'tag' }, `Avg TTFB: ${data.summary.averageResponseMs} ms`),
      h('span', { class: 'tag' }, `Bytes: ${Math.round((data.summary.totalBytes||0)/1024)} KB`),
    ]),
    data.errors?.length ? h('div', { class: 'issue info' }, `${data.errors.length} fetch errors`) : null
  ]);
  resultsEl.appendChild(header);
  data.reports.forEach((r) => resultsEl.appendChild(renderReport(r)));
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  resultsEl.innerHTML = '';
  statusEl.textContent = 'Starting audit...';
  const url = document.getElementById('url').value.trim();
  const maxPages = Number(document.getElementById('maxPages').value) || 5;

  try {
    const res = await fetch('/api/audit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url, maxPages }),
    });
    if (!res.ok) throw new Error(`Request failed: ${res.status}`);
    const data = await res.json();
    statusEl.textContent = 'Audit complete';
    renderResults(data);
  } catch (err) {
    console.error(err);
    statusEl.textContent = 'Audit failed: ' + (err?.message || String(err));
  }
});
