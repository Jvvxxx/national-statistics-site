// Japan in Figures — router and interactions.
// Hash routes: #/ (home), #/economy, #/population, #/labour, #/prices,
// #/regions, #/data, #/about. Everything runs from local files; no network.

import { SERIES, PREFECTURES, seriesById, seriesCsv } from './data.js';
import { ROUTES } from './views.js';
import { lineChart, barChart, seriesTable } from './charts.js';

const view = document.getElementById('view');

const TITLES = {
  home: 'Japan in Figures — Japan\u2019s statistics, made readable',
  economy: 'Economy — Japan in Figures',
  population: 'Population — Japan in Figures',
  labour: 'Labour — Japan in Figures',
  prices: 'Prices — Japan in Figures',
  regions: 'Regions — Japan in Figures',
  data: 'Data explorer — Japan in Figures',
  about: 'Sources & methods — Japan in Figures',
};

// Search index: pages, indicators and prefectures.
const SEARCH_INDEX = [
  { label: 'Home — Japan at a glance', kind: 'Page', href: '#/' },
  { label: 'Economy — GDP, trade, debt', kind: 'Page', href: '#/economy' },
  { label: 'Population — shrinking, ageing Japan', kind: 'Page', href: '#/population' },
  { label: 'Labour — jobs and unemployment', kind: 'Page', href: '#/labour' },
  { label: 'Prices — inflation and the price level', kind: 'Page', href: '#/prices' },
  { label: 'Regions — the 47 prefectures', kind: 'Page', href: '#/regions' },
  { label: 'Data explorer — every series as CSV', kind: 'Page', href: '#/data' },
  { label: 'Sources & methods', kind: 'Page', href: '#/about' },
  ...SERIES.map((s) => ({ label: `${s.label} (${s.years[0]}–${s.years[s.years.length - 1]})`, kind: 'Indicator', href: '#/data', indicator: s.id })),
  ...PREFECTURES.map((p) => ({ label: `${p.name} prefecture — ${p.pop2020.toFixed(2)}m people (2020 census)`, kind: 'Prefecture', href: '#/regions' })),
];

function routeFromHash() {
  const hash = location.hash.replace(/^#\/?/, '').split('/')[0];
  return ROUTES[hash] ? hash : 'home';
}

function render() {
  const route = routeFromHash();
  view.innerHTML = ROUTES[route]();
  document.title = TITLES[route];
  document.querySelectorAll('.main-nav a').forEach((a) => {
    a.classList.toggle('active', a.dataset.route === route);
  });
  window.scrollTo(0, 0);
  wirePage(route);
}

function download(filename, text) {
  const blob = new Blob([text], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// Render the data-explorer chart + table for one series.
function renderExplorer(id) {
  const s = seriesById(id);
  const chartEl = document.getElementById('explorer-chart');
  const srcEl = document.getElementById('explorer-src');
  const tableEl = document.getElementById('explorer-table');
  if (!chartEl) return;
  chartEl.innerHTML = (s.id === 'gdp-growth' || s.id === 'cpi-change')
    ? barChart(s, { color: '#1d3557', negColor: '#bc002d' })
    : lineChart(s, { color: '#1d3557' });
  srcEl.textContent = 'Source: ' + s.source + '. ' + s.note;
  tableEl.innerHTML = seriesTable(s);
  const select = document.getElementById('indicator-select');
  if (select) select.value = id;
}

// Sort a table by column when a sortable heading is clicked.
function sortTable(table, col, type, dir) {
  const tbody = table.tBodies[0];
  const rows = [...tbody.rows];
  rows.sort((a, b) => {
    const ta = a.cells[col].textContent.trim().replace(/[—,%]/g, '');
    const tb = b.cells[col].textContent.trim().replace(/[—,%]/g, '');
    if (type === 'num') {
      const na = parseFloat(ta); const nb = parseFloat(tb);
      if (Number.isNaN(na) && Number.isNaN(nb)) return 0;
      if (Number.isNaN(na)) return 1;
      if (Number.isNaN(nb)) return -1;
      return (na - nb) * dir;
    }
    return ta.localeCompare(tb) * dir;
  });
  rows.forEach((r) => tbody.appendChild(r));
}

function wirePage(route) {
  // Home: indicator tabs.
  const homeChart = document.getElementById('home-chart');
  if (homeChart) {
    document.querySelectorAll('[data-home-chart]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const s = seriesById(btn.dataset.homeChart);
        document.querySelectorAll('[data-home-chart]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        homeChart.innerHTML = lineChart(s, { color: s.id === 'population' || s.id === 'unemployment' ? '#1d3557' : s.id === 'gdp-growth' ? '#2e7d5b' : '#bc002d' });
        document.getElementById('home-chart-src').textContent = 'Source: ' + s.source + '.';
      });
    });
  }

  // Prices: annual change vs price level.
  const priceChart = document.getElementById('price-chart');
  if (priceChart) {
    document.querySelectorAll('[data-price-chart]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const s = seriesById(btn.dataset.priceChart);
        document.querySelectorAll('[data-price-chart]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        priceChart.innerHTML = s.id === 'cpi-change'
          ? barChart(s, { color: '#1d3557', negColor: '#bc002d' })
          : lineChart(s, { color: '#1d3557' });
        document.getElementById('price-chart-src').textContent = 'Source: ' + s.source + '.';
      });
    });
  }

  // Data explorer.
  if (route === 'data') {
    renderExplorer('population');
    const select = document.getElementById('indicator-select');
    select.addEventListener('change', () => renderExplorer(select.value));
    document.getElementById('download-csv').addEventListener('click', () => {
      const s = seriesById(select.value);
      download(`japan-${s.id}.csv`, seriesCsv(s));
    });
    document.querySelectorAll('[data-indicator]').forEach((a) => {
      a.addEventListener('click', (ev) => {
        ev.preventDefault();
        renderExplorer(a.dataset.indicator);
        document.getElementById('explorer-chart').scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
    const filter = document.getElementById('indicator-filter');
    filter.addEventListener('input', () => {
      const q = filter.value.trim().toLowerCase();
      document.querySelectorAll('#indicator-list li').forEach((li) => {
        li.style.display = li.textContent.toLowerCase().includes(q) ? '' : 'none';
      });
    });
  }

  // Regions: sort + filter.
  const prefTable = document.getElementById('pref-table');
  if (prefTable) {
    prefTable.querySelectorAll('th.sortable').forEach((th) => {
      let dir = 1;
      th.addEventListener('click', () => {
        sortTable(prefTable, Number(th.dataset.sort), th.dataset.type, dir);
        dir = -dir;
      });
    });
    const filter = document.getElementById('pref-filter');
    filter.addEventListener('input', () => {
      const q = filter.value.trim().toLowerCase();
      prefTable.tBodies[0].querySelectorAll('tr').forEach((tr) => {
        tr.style.display = tr.textContent.toLowerCase().includes(q) ? '' : 'none';
      });
    });
  }
}

// Header search.
const searchInput = document.getElementById('site-search');
const searchResults = document.getElementById('search-results');
searchInput.addEventListener('input', () => {
  const q = searchInput.value.trim().toLowerCase();
  if (q.length < 2) { searchResults.classList.remove('open'); searchResults.innerHTML = ''; return; }
  const hits = SEARCH_INDEX.filter((e) => e.label.toLowerCase().includes(q)).slice(0, 8);
  if (!hits.length) {
    searchResults.innerHTML = '<a href="#/data">No match — try the data explorer</a>';
  } else {
    searchResults.innerHTML = hits.map((h) => `<a href="${h.href}" role="option" data-indicator="${h.indicator || ''}">${h.label}<span class="sr-kind">${h.kind}</span></a>`).join('');
  }
  searchResults.classList.add('open');
});
searchResults.addEventListener('click', (ev) => {
  const a = ev.target.closest('a');
  if (!a) return;
  searchResults.classList.remove('open');
  searchInput.value = '';
  if (a.dataset.indicator) {
    location.hash = '#/data';
    setTimeout(() => renderExplorer(a.dataset.indicator), 60);
  }
});
document.addEventListener('click', (ev) => {
  if (!ev.target.closest('.search-wrap')) searchResults.classList.remove('open');
});
searchInput.addEventListener('keydown', (ev) => {
  if (ev.key === 'Escape') { searchResults.classList.remove('open'); searchInput.blur(); }
});

window.addEventListener('hashchange', render);
render();
