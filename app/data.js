// Japan in Figures — the data layer.
// Every figure below was checked against a named public source in November 2026
// and is shown on the site with that source and year. Figures are annual
// averages or year-end values exactly as the source publishes them; nothing
// here is estimated by this site. See the About page for the full source list.

export const META = {
  country: 'Japan',
  countryJa: '日本',
  updated: '28 November 2026',
  latestYear: 2024,
  siteName: 'Japan in Figures',
  tagline: 'Japan\u2019s official statistics, made readable.',
};

// Annual series. Each series: { id, label, unit, years, values, source, note }
export const SERIES = [
  {
    id: 'population',
    label: 'Total population',
    unit: 'million people',
    years: [2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024],
    values: [127.28, 127.16, 127.06, 126.91, 126.70, 126.30, 125.68, 125.00, 124.37, 123.75],
    source: 'United Nations, World Population Prospects 2024 revision (mid-year estimates)',
    note: 'Japan\u2019s population has fallen every year since its 2008 peak. The 2020 census counted 126.15 million; the 2025 census counted 123.05 million.',
    format: (v) => v.toFixed(2) + 'm',
  },
  {
    id: 'gdp-growth',
    label: 'Real GDP growth',
    unit: '% per year',
    years: [2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024],
    values: [1.8, 0.7, 1.6, 0.8, -0.3, -4.3, 3.6, 1.3, 0.7, -0.2],
    source: 'World Bank, World Development Indicators (NY.GDP.MKTP.KD.ZG)',
    note: 'Annual change in GDP at constant prices. The 2020 fall of 4.3% was the pandemic recession; growth has averaged about 0.5% a year since 2015.',
    format: (v) => (v > 0 ? '+' : '') + v.toFixed(1) + '%',
  },
  {
    id: 'unemployment',
    label: 'Unemployment rate',
    unit: '% of labour force',
    years: [2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024],
    values: [3.4, 3.1, 2.8, 2.5, 2.4, 2.8, 2.8, 2.6, 2.6, 2.5],
    source: 'Statistics Bureau of Japan, Labour Force Survey (annual averages)',
    note: 'Annual average of the monthly survey, not seasonally adjusted. Japan\u2019s rate has been among the lowest in the OECD for a decade.',
    format: (v) => v.toFixed(1) + '%',
  },
  {
    id: 'cpi-change',
    label: 'Consumer price inflation',
    unit: '% per year',
    years: [2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024],
    values: [0.8, -0.1, 0.5, 1.0, 0.5, 0.0, -0.2, 2.5, 3.3, 2.7],
    source: 'World Bank, World Development Indicators (FP.CPI.TOTL.ZG)',
    note: 'Year-on-year change in the consumer price index (annual average). Prices fell or barely moved from 2015 to 2021, then rose above 2% every year from 2022.',
    format: (v) => (v > 0 ? '+' : '') + v.toFixed(1) + '%',
  },
  {
    id: 'cpi-index',
    label: 'Consumer price index',
    unit: 'index, 2010 = 100',
    years: [2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024],
    values: [103.6, 103.5, 104.0, 105.0, 105.5, 105.5, 105.2, 107.8, 111.4, 114.4],
    source: 'World Bank, World Development Indicators (consumer price index, 2010 = 100)',
    note: 'The price level rose 10.4% between 2015 and 2024 — almost all of it after 2021.',
    format: (v) => v.toFixed(1),
  },
];

// Headline indicators shown on the home page, each with source and year.
export const HEADLINES = [
  { label: 'Population', value: '123.8m', change: '\u22120.50% on 2023', year: '2024', source: 'UN World Population Prospects 2024', href: '#/population' },
  { label: 'Nominal GDP', value: '$4.03tn', change: '4th largest economy', year: '2024', source: 'World Bank', href: '#/economy' },
  { label: 'GDP per person', value: '$32,487', change: '$52,364 at PPP', year: '2024', source: 'World Bank', href: '#/economy' },
  { label: 'Unemployment', value: '2.5%', change: '2.4% in 2019, the low', year: '2024', source: 'Statistics Bureau, Labour Force Survey', href: '#/labour' },
  { label: 'Inflation (CPI)', value: '2.7%', change: '3.3% in 2023', year: '2024', source: 'World Bank', href: '#/prices' },
  { label: 'Life expectancy', value: '84.0 yrs', change: '81.1 male · 87.1 female (2023)', year: '2024', source: 'World Bank / MHLW', href: '#/population' },
  { label: 'Fertility rate', value: '1.15', change: '1.20 in 2023', year: '2024', source: 'Ministry of Health, Labour and Welfare', href: '#/population' },
  { label: 'Government debt', value: '236.7%', change: 'of GDP — highest in the G7', year: '2024', source: 'IMF Global Debt Database', href: '#/economy' },
];

// Age structure, 2025 estimate (CIA World Factbook / Statistics Bureau).
export const AGE_STRUCTURE = [
  { group: 'Aged 0\u201314', share: 11.2, people: '13.8m' },
  { group: 'Aged 15\u201364', share: 58.8, people: '72.4m' },
  { group: 'Aged 65 and over', share: 30.0, people: '37.0m' },
];

// GDP by sector, 2022 (% of GDP). Source: FocusEconomics, from national accounts.
export const GDP_SECTORS = [
  { sector: 'Services', share: 71.4 },
  { sector: 'Manufacturing', share: 19.2 },
  { sector: 'Other industry', share: 8.4 },
  { sector: 'Agriculture, forestry & fishing', share: 1.0 },
];

// Trade, calendar year 2024. Source: Ministry of Finance (customs-clearance basis).
export const TRADE = {
  year: 2024,
  exportsYen: '¥104.87tn',
  exportsUsd: '$707bn',
  importsYen: '¥108.77tn',
  importsUsd: '$743bn',
  balanceYen: '¥\u22123.89tn',
  currentAccount: '¥29.26tn',
  currentAccountNote: 'Record high — the largest current-account surplus since comparable records began in 1985.',
  exportsGoodsServicesUsd: '$921.0bn',
  exportsShareGdp: '22.0%',
  topExportProducts: [
    { product: 'Vehicles and parts', share: 21.7 },
    { product: 'Machinery and computers', share: 19.1 },
    { product: 'Electrical machinery & electronics', share: 18.5 },
  ],
  topExportMarkets: [
    { market: 'United States', share: 20.2 },
    { market: 'China', share: 17.6 },
    { market: 'South Korea', share: 6.5 },
  ],
  topImportOrigins: [
    { origin: 'China', share: 22.4 },
    { origin: 'United States', share: 10.1 },
    { origin: 'Australia', share: 8.6 },
    { origin: 'United Arab Emirates', share: 4.9 },
    { origin: 'Saudi Arabia', share: 4.6 },
  ],
};

// Labour market, latest year available.
export const LABOUR = {
  labourForce: '69.5m people',
  labourForceYear: 2025,
  participation: '63.5%',
  participationYear: 2025,
  participationNote: 'Share of the population aged 15 and over in the labour force.',
  youthUnemployment: '3.9%',
  youthYear: 2025,
  femaleParticipation: '55.9%',
  femaleYear: 2025,
  source: 'World Bank, World Development Indicators',
};

// Prefectures: 2020 census and 2025 census (preliminary), Statistics Bureau.
// Shizuoka's 2025 preliminary count was not published in the sources checked,
// so its 2025 cell is intentionally blank.
export const PREFECTURES = [
  { name: 'Tokyo', pop2020: 14.05, pop2025: 14.24, change: 1.35, density: 6471, area: 2194 },
  { name: 'Kanagawa', pop2020: 9.24, pop2025: 9.19, change: -0.47, density: 3805, area: 2417 },
  { name: 'Osaka', pop2020: 8.84, pop2025: 8.76, change: -0.89, density: 4597, area: 1905 },
  { name: 'Aichi', pop2020: 7.54, pop2025: 7.45, change: -1.25, density: 1440, area: 5173 },
  { name: 'Saitama', pop2020: 7.34, pop2025: 7.29, change: -0.78, density: 1919, area: 3798 },
  { name: 'Chiba', pop2020: 6.28, pop2025: 6.26, change: -0.43, density: 1214, area: 5156 },
  { name: 'Hyogo', pop2020: 5.47, pop2025: 5.32, change: -2.69, density: 633, area: 8401 },
  { name: 'Fukuoka', pop2020: 5.14, pop2025: 5.08, change: -1.12, density: 1018, area: 4987 },
  { name: 'Hokkaido', pop2020: 5.22, pop2025: 4.98, change: -4.68, density: 60, area: 83422 },
  { name: 'Shizuoka', pop2020: 3.63, pop2025: null, change: null, density: null, area: 7777 },
];

// Tourism, 2024 (Japan National Tourism Organization).
export const TOURISM = {
  visitors: '36.87m',
  year: 2024,
  note: 'Record high for inbound visitors; the travel surplus reached ¥5.90tn.',
};

// Sources cited across the site, in the order they first appear.
export const SOURCES = [
  { name: 'Statistics Bureau of Japan, Ministry of Internal Affairs and Communications', what: 'Population census, population estimates, Labour Force Survey', url: 'stat.go.jp' },
  { name: 'United Nations, World Population Prospects 2024 revision', what: 'Population, median age, urban share', url: 'population.un.org' },
  { name: 'World Bank, World Development Indicators', what: 'GDP, GDP per capita, CPI, labour force, life expectancy, fertility', url: 'data.worldbank.org' },
  { name: 'International Monetary Fund, World Economic Outlook / Global Debt Database', what: 'GDP (PPP), government debt', url: 'imf.org' },
  { name: 'Cabinet Office of Japan', what: 'National accounts (GDP in yen)', url: 'cao.go.jp' },
  { name: 'Ministry of Finance of Japan', what: 'Trade statistics, balance of payments', url: 'mof.go.jp' },
  { name: 'Ministry of Health, Labour and Welfare', what: 'Vital statistics: births, fertility, life expectancy', url: 'mhlw.go.jp' },
  { name: 'Japan National Tourism Organization', what: 'Inbound visitor arrivals', url: 'jnto.go.jp' },
];

// Release calendar: the next publication dates a visitor may want.
export const RELEASES = [
  { release: 'Labour Force Survey, monthly results', when: 'Last working day of each month', publisher: 'Statistics Bureau' },
  { release: 'Consumer Price Index, monthly', when: 'Around the 20th of each month', publisher: 'Statistics Bureau' },
  { release: 'GDP, first preliminary estimate (quarterly)', when: 'About 6 weeks after the quarter', publisher: 'Cabinet Office' },
  { release: 'Population Estimates (monthly)', when: 'Around the 20th of each month', publisher: 'Statistics Bureau' },
  { release: 'Trade Statistics (monthly, preliminary)', when: 'Around the 20th of the following month', publisher: 'Ministry of Finance' },
  { release: 'Vital Statistics (monthly report)', when: 'About 2 months after the month', publisher: 'Ministry of Health, Labour and Welfare' },
];

export function seriesById(id) {
  return SERIES.find((s) => s.id === id);
}

export function seriesCsv(series) {
  const lines = [`year,${series.label} (${series.unit})`];
  series.years.forEach((y, i) => lines.push(`${y},${series.values[i]}`));
  return lines.join('\n') + '\n';
}
