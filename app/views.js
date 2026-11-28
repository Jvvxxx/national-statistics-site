// Views for Japan in Figures — one render function per page.
// Each page is a hash route; main.js calls the matching function and puts
// the returned HTML into #view.

import { META, SERIES, HEADLINES, AGE_STRUCTURE, GDP_SECTORS, TRADE, LABOUR, PREFECTURES, TOURISM, SOURCES, RELEASES, seriesById, seriesCsv } from './data.js';
import { lineChart, barChart, donutChart, hbarChart, seriesTable } from './charts.js';

function kpiCards() {
  return '<div class="kpis">' + HEADLINES.map((k) => `
    <a class="kpi" href="${k.href}">
      <span class="kpi-label">${k.label} · ${k.year}</span>
      <span class="kpi-value">${k.value}</span>
      <span class="kpi-change">${k.change}</span>
      <span class="kpi-src">Source: ${k.source}</span>
    </a>`).join('') + '</div>';
}

function chartCard(series, chartHtml, opts = {}) {
  const latest = series.values[series.values.length - 1];
  const prev = series.values[series.values.length - 2];
  const delta = latest - prev;
  const deltaTxt = series.format(delta);
  return `<section class="card" aria-label="${series.label}">
    <p class="kicker">${opts.kicker || 'Indicator'}</p>
    <h2>${series.label}, ${series.years[0]}–${series.years[series.years.length - 1]}</h2>
    <p class="lede" style="font-size:16px">Latest: <strong>${series.format(latest)}</strong> in ${series.years[series.years.length - 1]}
    (${deltaTxt} on ${series.years[series.years.length - 2]}). ${series.note}</p>
    <div class="chart-block">${chartHtml}</div>
    ${seriesTable(series)}
  </section>`;
}

function pageHead(kicker, title, intro) {
  return `<div class="page-head"><p class="kicker">${kicker}</p><h1>${title}</h1><p>${intro}</p></div>`;
}

// ---------------- Home ----------------
export function viewHome() {
  const pop = seriesById('population');
  const gdp = seriesById('gdp-growth');
  const cpi = seriesById('cpi-change');
  const unemp = seriesById('unemployment');
  return `
  <section class="hero">
    <p class="kicker" style="color:#f2a5b1">Japan · 日本 · 2024 in review</p>
    <h1>Japan&rsquo;s statistics, made readable.</h1>
    <p>Population, the economy, jobs, prices and the regions — the figures people actually look up,
    each with its source and year, checked against the official releases.</p>
    <p class="hero-meta">Latest complete year: 2024 &nbsp;·&nbsp; 47 prefectures &nbsp;·&nbsp; 5 indicator series, 2015–2024 &nbsp;·&nbsp; Figures checked ${META.updated}</p>
  </section>
  ${kpiCards()}
  <div class="grid grid-2">
    <section class="card span-2">
      <p class="kicker">At a glance</p>
      <h2>One chart, four stories</h2>
      <p style="color:var(--ink-soft)">Pick an indicator. The same ten years, 2015–2024, tell four different stories:
      a population shrinking every year, an economy that barely grows, prices that woke up in 2022, and a jobless rate that barely moves.</p>
      <div class="chart-tabs" role="group" aria-label="Choose indicator">
        <button type="button" data-home-chart="population" aria-pressed="true">Population</button>
        <button type="button" data-home-chart="gdp-growth" aria-pressed="false">GDP growth</button>
        <button type="button" data-home-chart="cpi-change" aria-pressed="false">Inflation</button>
        <button type="button" data-home-chart="unemployment" aria-pressed="false">Unemployment</button>
      </div>
      <div id="home-chart" class="chart-block">${lineChart(pop, { color: '#1d3557' })}</div>
      <p class="src" id="home-chart-src">Source: ${pop.source}.</p>
    </section>
    <section class="card">
      <p class="kicker">The big picture</p>
      <h2>Three numbers that explain Japan</h2>
      <p><strong>123.8 million people</strong> — and falling by about half a million a year.
      <strong>30.0% are 65 or older</strong>, the highest share of any large country.
      <strong>1.15 children per woman</strong> in 2024, far below the 2.1 needed to hold the population steady.</p>
      <p>Those three facts drive almost everything else on this site: the labour shortage, the debt,
      the empty houses in the countryside. <a href="#/population">Read the population story →</a></p>
    </section>
    <section class="card">
      <p class="kicker">Record year</p>
      <h2>36.87 million visitors in 2024</h2>
      <p>Inbound tourism passed its pre-pandemic peak: <strong>${TOURISM.visitors}</strong> people visited Japan in 2024,
      and the travel surplus reached ¥5.90tn. <a href="#/economy">See the economy page →</a></p>
      <p class="src">Source: Japan National Tourism Organization, 2024.</p>
    </section>
  </div>
  <div class="grid grid-2" style="margin-top:18px">
    <section class="card">
      <p class="kicker">Start here</p>
      <h2>What are you looking for?</h2>
      <p><a href="#/economy"><strong>Economy</strong></a> — GDP, growth, trade, debt.<br>
      <a href="#/population"><strong>Population</strong></a> — the shrinking, ageing country.<br>
      <a href="#/labour"><strong>Labour</strong></a> — jobs, unemployment, participation.<br>
      <a href="#/prices"><strong>Prices</strong></a> — inflation and the price level.<br>
      <a href="#/regions"><strong>Regions</strong></a> — all 47 prefectures, ranked.<br>
      <a href="#/data"><strong>Data explorer</strong></a> — every series, as tables and CSV.</p>
    </section>
    <section class="card">
      <p class="kicker">How this site works</p>
      <h2>Every figure has a source</h2>
      <p>Nothing here is invented. Each number names the office that published it and the year it describes,
      and each chart opens into the table it was drawn from. Where two sources disagree — the UN and the
      Statistics Bureau count the population slightly differently — the note under the chart says so.</p>
      <p><a href="#/about">Sources, methods and release dates →</a></p>
    </section>
  </div>`;
}

// ---------------- Economy ----------------
export function viewEconomy() {
  const gdp = seriesById('gdp-growth');
  const sectors = GDP_SECTORS.map((s) => ({ label: s.sector, share: s.share }));
  return `
  ${pageHead('Economy · 経済', 'The world&rsquo;s fourth-largest economy — barely growing',
    'Nominal GDP was $4.03 trillion in 2024 (World Bank), behind the United States, China and Germany. In real terms the economy shrank 0.2% in 2024 after growing 0.7% in 2023.')}
  <div class="grid grid-2">
    ${chartCard(gdp, barChart(gdp, { color: '#1d3557', negColor: '#bc002d' }), { kicker: 'Growth' })}
    <section class="card">
      <p class="kicker">Size</p>
      <h2>GDP in 2024</h2>
      <table>
        <tbody>
          <tr><th scope="row">Nominal GDP</th><td class="num"><strong>$4.03 trillion</strong></td></tr>
          <tr><th scope="row">GDP per person</th><td class="num"><strong>$32,487</strong></td></tr>
          <tr><th scope="row">GDP at PPP</th><td class="num">$6.49 trillion</td></tr>
          <tr><th scope="row">GDP per person at PPP</th><td class="num">$52,364</td></tr>
          <tr><th scope="row">Nominal GDP in yen</th><td class="num">¥609.29 trillion</td></tr>
          <tr><th scope="row">Real growth, 2024</th><td class="num"><span class="neg">−0.2%</span></td></tr>
          <tr><th scope="row">Real growth, 2023</th><td class="num">+0.7%</td></tr>
        </tbody>
      </table>
      <p class="src">Sources: World Bank (nominal GDP, per capita, PPP); Cabinet Office (GDP in yen); IMF (PPP). The dollar figure fell sharply from $5.05tn in 2020 — mostly the yen, not output: in yen, nominal GDP rose every year.</p>
      <p class="note">Why the dollar figure swings: Japan&rsquo;s GDP in yen grew steadily, but the yen fell from about ¥107 to the dollar in 2020 to about ¥151 in 2024. Measured in dollars the economy looks a fifth smaller; measured in yen it is bigger than ever.</p>
    </section>
    <section class="card">
      <p class="kicker">Structure · 2022</p>
      <h2>What the economy is made of</h2>
      <div class="donut-wrap">
        ${donutChart(sectors, { title: 'GDP by sector', centre: '71.4%', centreSub: 'services' })}
        <ul class="legend">
          ${sectors.map((s, i) => `<li><span class="swatch" style="background:${['#1d3557', '#bc002d', '#e07a5f', '#81b29a'][i]}"></span>${s.label}<span class="pct">${s.share}%</span></li>`).join('')}
        </ul>
      </div>
      <p class="src">Source: FocusEconomics, from Japan&rsquo;s national accounts, 2022. Services dominate; manufacturing is still about a fifth of the economy — unusually large for a rich country.</p>
    </section>
    <section class="card">
      <p class="kicker">Trade · 2024</p>
      <h2>Exports hit a record — and still a deficit</h2>
      <table>
        <tbody>
          <tr><th scope="row">Goods exports</th><td class="num"><strong>${TRADE.exportsYen} (${TRADE.exportsUsd})</strong></td></tr>
          <tr><th scope="row">Goods imports</th><td class="num"><strong>${TRADE.importsYen} (${TRADE.importsUsd})</strong></td></tr>
          <tr><th scope="row">Goods balance</th><td class="num"><span class="neg">${TRADE.balanceYen}</span></td></tr>
          <tr><th scope="row">Current-account surplus</th><td class="num"><strong>${TRADE.currentAccount}</strong> — record high</td></tr>
          <tr><th scope="row">Exports of goods &amp; services</th><td class="num">${TRADE.exportsGoodsServicesUsd} (${TRADE.exportsShareGdp} of GDP)</td></tr>
        </tbody>
      </table>
      <p class="src">Source: Ministry of Finance (customs basis, calendar 2024); World Bank (goods &amp; services). The goods deficit is more than covered by income from Japan&rsquo;s investments abroad — hence the record current-account surplus.</p>
    </section>
    <section class="card">
      <p class="kicker">What Japan sells</p>
      <h2>Top exports, 2024</h2>
      ${hbarChart(TRADE.topExportProducts.map((p) => ({ label: p.product, value: p.share, display: p.share + '%' })), { title: 'Top export products' })}
      <p class="src">Share of goods exports. Source: Ministry of Finance trade statistics, via World Bank / UN Comtrade.</p>
      <h3 style="margin-top:18px">Biggest customers</h3>
      ${hbarChart(TRADE.topExportMarkets.map((p) => ({ label: p.market, value: p.share, display: p.share + '%' })), { title: 'Top export markets' })}
      <p class="src">Share of goods exports. Source: Ministry of Finance / CIA World Factbook.</p>
    </section>
    <section class="card">
      <p class="kicker">Public finances</p>
      <h2>The debt: 236.7% of GDP</h2>
      <p>General government gross debt was <strong>236.7% of GDP in 2024</strong> (IMF Global Debt Database) —
      the highest of any advanced economy, and down from a 2020 peak of 258.4%. Almost all of it is
      denominated in yen and held at home, which is why it has not produced a fiscal crisis.</p>
      <p>Tourism is the bright spot: <strong>${TOURISM.visitors}</strong> inbound visitors in 2024, a record,
      with a travel surplus of ¥5.90tn. <span class="src">Source: Japan National Tourism Organization.</span></p>
    </section>
  </div>`;
}

// ---------------- Population ----------------
export function viewPopulation() {
  const pop = seriesById('population');
  const ageRows = AGE_STRUCTURE.map((a) => ({ label: a.group, value: a.share, display: a.share + '% · ' + a.people }));
  return `
  ${pageHead('Population · 人口', 'A country shrinking by half a million a year',
    'Japan had 123.8 million people in 2024 (UN mid-year estimate) — down from 127.3 million in 2015. The 2025 census counted 123.05 million, a fall of 3.1 million in five years.')}
  <div class="grid grid-2">
    ${chartCard(pop, lineChart(pop, { color: '#1d3557' }), { kicker: 'Population' })}
    <section class="card">
      <p class="kicker">Age structure · 2025 estimate</p>
      <h2>The oldest large country on Earth</h2>
      ${hbarChart(ageRows, { title: 'Age structure' })}
      <p style="margin-top:14px">Median age: <strong>49.4 years</strong> (2024, UN) — the highest of any country with more than 100 million people.
      Life expectancy is <strong>84.0 years</strong> (2024, World Bank): 81.1 for men and 87.1 for women (2023, MHLW).</p>
      <p class="src">Source: CIA World Factbook 2025 estimates; UN World Population Prospects 2024.</p>
    </section>
    <section class="card">
      <p class="kicker">Births &amp; fertility</p>
      <h2>1.15 children per woman</h2>
      <table>
        <tbody>
          <tr><th scope="row">Total fertility rate, 2024</th><td class="num"><strong>1.15</strong></td></tr>
          <tr><th scope="row">Total fertility rate, 2023</th><td class="num">1.20</td></tr>
          <tr><th scope="row">Replacement level</th><td class="num">2.1</td></tr>
          <tr><th scope="row">Birth rate, 2024</th><td class="num">5.7 per 1,000 people</td></tr>
          <tr><th scope="row">Death rate, 2024</th><td class="num">13.3 per 1,000 people</td></tr>
          <tr><th scope="row">Infant mortality, 2024</th><td class="num">1.8 per 1,000 live births</td></tr>
          <tr><th scope="row">Net migration, 2025</th><td class="num">+140,600 people</td></tr>
        </tbody>
      </table>
      <p class="src">Sources: Ministry of Health, Labour and Welfare (fertility); World Bank (birth, death and infant-mortality rates, 2024); UN (net migration, 2025).</p>
      <p class="note">Deaths outnumber births by roughly two to one. Net migration — about 140,000 people a year — slows the decline but does not stop it.</p>
    </section>
    <section class="card">
      <p class="kicker">Where people live</p>
      <h2>One in nine lives in Tokyo</h2>
      <p>Tokyo prefecture holds <strong>14.18 million people (2024)</strong>, 11.5% of the country. The top five
      prefectures — Tokyo, Kanagawa, Osaka, Aichi and Saitama — hold 37.9% of everyone in Japan.
      Between the 2020 and 2025 censuses only Tokyo and Okinawa grew; 45 of the 47 prefectures shrank.</p>
      <p><a href="#/regions">Rank all 47 prefectures →</a></p>
      <p class="src">Source: Statistics Bureau, Population Estimates (1 Oct 2024) and 2025 Population Census (preliminary).</p>
    </section>
  </div>`;
}

// ---------------- Labour ----------------
export function viewLabour() {
  const unemp = seriesById('unemployment');
  return `
  ${pageHead('Labour · 労働', 'Jobs are plentiful — workers are not',
    'Unemployment was 2.5% in 2024, among the lowest in the OECD. The story of Japan\u2019s labour market is not joblessness but shortage: a shrinking workforce and the highest participation the country has ever recorded.')}
  <div class="grid grid-2">
    ${chartCard(unemp, lineChart(unemp, { color: '#2e7d5b' }), { kicker: 'Unemployment' })}
    <section class="card">
      <p class="kicker">The workforce · 2025</p>
      <h2>69.5 million people at work</h2>
      <table>
        <tbody>
          <tr><th scope="row">Labour force</th><td class="num"><strong>${LABOUR.labourForce}</strong></td></tr>
          <tr><th scope="row">Labour-force participation (15+)</th><td class="num"><strong>${LABOUR.participation}</strong></td></tr>
          <tr><th scope="row">Female participation (15+)</th><td class="num">${LABOUR.femaleParticipation}</td></tr>
          <tr><th scope="row">Youth unemployment (15–24)</th><td class="num">${LABOUR.youthUnemployment}</td></tr>
          <tr><th scope="row">Unemployment, 2024</th><td class="num">2.5%</td></tr>
        </tbody>
      </table>
      <p class="src">Source: ${LABOUR.source}, 2025. Participation counts everyone aged 15 and over who is working or looking for work.</p>
      <p class="note">Participation has risen for two decades as more women and older people work — the main reason unemployment stayed low even as the population shrank.</p>
    </section>
    <section class="card">
      <p class="kicker">Reading the chart</p>
      <h2>What 2.5% means</h2>
      <p>Japan&rsquo;s unemployment rate peaked at 5.4% in 2002 and has been below 3% since 2017. The 2020–21
      rise to 2.8% was the pandemic; by 2024 the rate was back to 2.5%, the same as in 2018 and 2025.</p>
      <p>For comparison: the United States was at about 4% and the euro area at about 6% over the same period.
      Japan&rsquo;s employers report shortages instead — in construction, care work, hospitality and logistics.</p>
      <p class="src">Source: Statistics Bureau, Labour Force Survey long-term series; OECD for the comparison.</p>
    </section>
    <section class="card">
      <p class="kicker">By age</p>
      <h2>Young workers do best</h2>
      <p>Youth unemployment (ages 15–24) was <strong>3.9% in 2025</strong> — low by world standards, though above the
      national rate, as it is almost everywhere. The rate for workers aged 25–34 was about 4.6% in 2022, and
      for those 65 and over under 2%.</p>
      <p class="src">Source: Statistics Bureau, Labour Force Survey; World Bank, 2025.</p>
    </section>
  </div>`;
}

// ---------------- Prices ----------------
export function viewPrices() {
  const cpi = seriesById('cpi-change');
  const idx = seriesById('cpi-index');
  return `
  ${pageHead('Prices · 物価', 'After decades of flat prices, inflation is back',
    'Consumer prices rose 2.7% in 2024 and 3.3% in 2023 — the fastest sustained inflation in Japan since the early 1990s, after years when prices barely moved at all.')}
  <div class="grid grid-2">
    <section class="card span-2">
      <p class="kicker">Inflation</p>
      <h2>Consumer price inflation, 2015–2024</h2>
      <p class="lede" style="font-size:16px">Latest: <strong>+2.7%</strong> in 2024 (after +3.3% in 2023). ${cpi.note}</p>
      <div class="chart-tabs" role="group" aria-label="Choose price measure">
        <button type="button" data-price-chart="cpi-change" aria-pressed="true">Annual change (%)</button>
        <button type="button" data-price-chart="cpi-index" aria-pressed="false">Price level (2010 = 100)</button>
      </div>
      <div id="price-chart" class="chart-block">${barChart(cpi, { color: '#1d3557', negColor: '#bc002d' })}</div>
      <p class="src" id="price-chart-src">Source: ${cpi.source}.</p>
      ${seriesTable(cpi)}
    </section>
    <section class="card">
      <p class="kicker">The price level</p>
      <h2>What ¥100 in 2015 buys now</h2>
      <p>The consumer price index (2010 = 100) stood at <strong>114.4 in 2024</strong>, up from 103.6 in 2015.
      In other words, something that cost ¥100 in 2015 cost about ¥110 in 2024 — and ¥103 of that rise came after 2021.</p>
      <table>
        <tbody>
          <tr><th scope="row">CPI, 2015</th><td class="num">103.6</td></tr>
          <tr><th scope="row">CPI, 2020</th><td class="num">105.5</td></tr>
          <tr><th scope="row">CPI, 2024</th><td class="num"><strong>114.4</strong></td></tr>
          <tr><th scope="row">Rise, 2015 → 2024</th><td class="num">+10.4%</td></tr>
          <tr><th scope="row">Rise, 2021 → 2024</th><td class="num">+8.7%</td></tr>
        </tbody>
      </table>
      <p class="src">Source: World Bank, consumer price index (2010 = 100).</p>
    </section>
    <section class="card">
      <p class="kicker">Why it matters</p>
      <h2>From deflation to 3%</h2>
      <p>For most of 2015–2021 Japan&rsquo;s problem was prices that would not rise: the Bank of Japan spent
      years trying to reach 2% inflation. Energy and food prices pushed it over 2% in 2022, and it has stayed
      there — 2.5% in 2022, 3.3% in 2023, 2.7% in 2024.</p>
      <p>Wages are now the question: if pay rises keep pace, 2% inflation is healthy; if not, households feel poorer.
      The Bank of Japan ended negative interest rates in 2024 — its first rate rise in 17 years.</p>
      <p class="src">Sources: World Bank; Bank of Japan.</p>
    </section>
  </div>`;
}

// ---------------- Regions ----------------
export function viewRegions() {
  const rows = PREFECTURES.map((p, i) => `
    <tr>
      <td>${i + 1}</td>
      <th scope="row">${p.name}</th>
      <td class="num">${p.pop2020.toFixed(2)}</td>
      <td class="num">${p.pop2025 === null ? '—' : p.pop2025.toFixed(2)}</td>
      <td class="num">${p.change === null ? '—' : `<span class="${p.change > 0 ? 'pos' : 'neg'}">${p.change > 0 ? '+' : ''}${p.change.toFixed(2)}%</span>`}</td>
      <td class="num">${p.density === null ? '—' : p.density.toLocaleString('en-US')}</td>
    </tr>`).join('');
  const top = PREFECTURES.slice(0, 9);
  return `
  ${pageHead('Regions · 地域', 'Ten prefectures hold three-fifths of Japan',
    'The ten largest prefectures hold about 58.6% of the country\u2019s 123.05 million people (2025 census). Tokyo alone has more people than 40 of the 47 prefectures combined.')}
  <div class="grid grid-2">
    <section class="card span-2">
      <p class="kicker">Population by prefecture · 2025 census (preliminary)</p>
      <h2>The ten largest prefectures</h2>
      ${hbarChart(top.map((p) => ({ label: p.name, value: p.pop2025 ?? p.pop2020, display: (p.pop2025 ?? p.pop2020).toFixed(2) + 'm' })), { title: 'Largest prefectures by population' })}
      <p class="src">2025 census (preliminary), millions. Source: Statistics Bureau, 2025 Population Census.</p>
    </section>
    <section class="card span-2">
      <p class="kicker">Table · census counts</p>
      <h2>Prefecture populations, 2020 and 2025</h2>
      <div class="explorer-controls">
        <div class="field">
          <label for="pref-filter">Filter prefectures</label>
          <input type="search" id="pref-filter" placeholder="Type a name, e.g. Hokkaido" autocomplete="off">
        </div>
      </div>
      <table class="sortable" id="pref-table">
        <thead><tr>
          <th scope="col" class="sortable" data-sort="0" data-type="num">#</th>
          <th scope="col" class="sortable" data-sort="1" data-type="text">Prefecture</th>
          <th scope="col" class="sortable num" data-sort="2" data-type="num">2020 census (m)</th>
          <th scope="col" class="sortable num" data-sort="3" data-type="num">2025 census (m)</th>
          <th scope="col" class="sortable num" data-sort="4" data-type="num">Change</th>
          <th scope="col" class="sortable num" data-sort="5" data-type="num">Density /km²</th>
        </tr></thead>
        <tbody>${rows}</tbody>
      </table>
      <p class="src">Sources: Statistics Bureau, 2020 Population Census and 2025 Population Census (preliminary counts, 1 October 2025). Density is people per km² of land (2025). Shizuoka&rsquo;s 2025 preliminary count was not in the sources checked, so the cell is blank rather than guessed.</p>
      <p class="note">Click any column heading to sort. The 2025 census was the first to show the five-year fall topping 3 million people — 2.5%, against 0.7% in the five years before.</p>
    </section>
    <section class="card">
      <p class="kicker">The countryside</p>
      <h2>45 prefectures shrank</h2>
      <p>Between the 2020 and 2025 censuses, only Tokyo (+1.35%) and Okinawa grew. Hokkaido lost 4.68% of its
      people in five years; Akita has the fastest rate of decline in the country. Rural Japan is ageing fastest
      and emptying first.</p>
      <p class="src">Source: Statistics Bureau, 2025 Population Census (preliminary).</p>
    </section>
    <section class="card">
      <p class="kicker">The capital region</p>
      <h2>37 million around Tokyo Bay</h2>
      <p>Tokyo, Kanagawa, Saitama and Chiba together hold about 37.0 million people — 30.1% of Japan.
      The four prefectures of the Tokyo metropolitan area are the only region still growing.</p>
      <p class="src">Source: Statistics Bureau, 2025 Population Census (preliminary).</p>
    </section>
  </div>`;
}

// ---------------- Data explorer ----------------
export function viewData() {
  const options = SERIES.map((s) => `<option value="${s.id}">${s.label} (${s.years[0]}–${s.years[s.years.length - 1]})</option>`).join('');
  const list = SERIES.map((s) => `<li><a href="#/data" data-indicator="${s.id}"><span class="il-label">${s.label}</span><br><span class="il-meta">${s.unit} · ${s.years[0]}–${s.years[s.years.length - 1]} · ${s.source}</span></a></li>`).join('');
  return `
  ${pageHead('Data explorer · データ', 'Every series on this site, as tables and files',
    'Five annual series, 2015–2024, drawn from the sources named with each one. Pick an indicator to chart it, read the table, or download the CSV.')}
  <div class="grid grid-2">
    <section class="card span-2">
      <div class="explorer-controls">
        <div class="field">
          <label for="indicator-select">Indicator</label>
          <select id="indicator-select">${options}</select>
        </div>
        <button type="button" class="btn btn-primary" id="download-csv">Download CSV</button>
      </div>
      <div id="explorer-chart" class="chart-block"></div>
      <p class="src" id="explorer-src"></p>
      <div id="explorer-table"></div>
    </section>
    <section class="card span-2">
      <p class="kicker">All indicators</p>
      <h2>Browse the series</h2>
      <div class="field" style="margin-bottom:12px">
        <label for="indicator-filter">Filter indicators</label>
        <input type="search" id="indicator-filter" placeholder="Type to filter, e.g. price" autocomplete="off">
      </div>
      <ul class="indicator-list" id="indicator-list">${list}</ul>
    </section>
  </div>`;
}

// ---------------- About / sources ----------------
export function viewAbout() {
  const srcRows = SOURCES.map((s) => `<tr><th scope="row">${s.name}</th><td>${s.what}</td><td>${s.url}</td></tr>`).join('');
  const relRows = RELEASES.map((r) => `<tr><th scope="row">${r.release}</th><td>${r.when}</td><td>${r.publisher}</td></tr>`).join('');
  return `
  ${pageHead('Sources & methods · 出典', 'Where every number comes from',
    'Japan in Figures is an independent guide. It republishes figures from the offices below, with the source and year on every chart and card. It is not affiliated with the Statistics Bureau of Japan or any government agency.')}
  <div class="grid grid-2">
    <section class="card span-2">
      <p class="kicker">Sources</p>
      <h2>The offices behind the figures</h2>
      <table>
        <thead><tr><th scope="col">Source</th><th scope="col">What it supplies</th><th scope="col">Site</th></tr></thead>
        <tbody>${srcRows}</tbody>
      </table>
      <p class="src">Figures were checked on 28 November 2026. Sources revise their data; where a figure has been revised since, the newer release is the right one.</p>
    </section>
    <section class="card">
      <p class="kicker">Methods</p>
      <h2>How the figures are handled</h2>
      <p><strong>Nothing is estimated here.</strong> Every value is published by the source named with it.
      Annual series use the source&rsquo;s annual average or mid-year estimate, as labelled.</p>
      <p><strong>Two population counts.</strong> The UN&rsquo;s World Population Prospects (mid-year estimates) and the
      Statistics Bureau&rsquo;s census and estimates differ slightly — the 2024 mid-year estimate is 123.75m (UN)
      against 123.80m (Statistics Bureau, 1 October). The site&rsquo;s population chart uses the UN series throughout
      so the years are comparable; the difference is under 0.1%.</p>
      <p><strong>Yen and dollars.</strong> GDP in dollars uses the year&rsquo;s average exchange rate, so the dollar
      figure moves with the yen. GDP in yen is the steadier guide to the size of the economy.</p>
      <p><strong>Blanks are blanks.</strong> Where a figure was not in the sources checked — Shizuoka&rsquo;s 2025
      preliminary census count — the cell is left empty rather than filled with a guess.</p>
    </section>
    <section class="card">
      <p class="kicker">Release calendar</p>
      <h2>When the next figures arrive</h2>
      <table>
        <thead><tr><th scope="col">Release</th><th scope="col">When</th><th scope="col">Publisher</th></tr></thead>
        <tbody>${relRows}</tbody>
      </table>
      <p class="src">Usual publication timing; exact dates are announced by each office.</p>
    </section>
    <section class="card span-2">
      <p class="kicker">About this site</p>
      <h2>A small, fast, offline site</h2>
      <p>Japan in Figures is a static site: a handful of files, no build step, no tracking, no network requests.
      The charts are drawn by hand in SVG from the data files, and every chart opens into the table it was drawn from.
      The data files are plain text, so anyone can check a figure against its source.</p>
      <p><a href="#/data">Open the data explorer →</a></p>
    </section>
  </div>`;
}

export const ROUTES = {
  home: viewHome,
  economy: viewEconomy,
  population: viewPopulation,
  labour: viewLabour,
  prices: viewPrices,
  regions: viewRegions,
  data: viewData,
  about: viewAbout,
};
