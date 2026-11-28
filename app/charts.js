// Charts for Japan in Figures — hand-written SVG, no library.
// Every chart is drawn from the series in data.js and is followed on the page
// by a data table with the same figures, so the numbers are readable even
// without the picture.

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function niceTicks(min, max, count) {
  if (min === max) { min -= 1; max += 1; }
  const span = max - min;
  const step0 = span / count;
  const mag = Math.pow(10, Math.floor(Math.log10(step0)));
  const norm = step0 / mag;
  const step = (norm < 1.5 ? 1 : norm < 3.5 ? 2 : norm < 7.5 ? 5 : 10) * mag;
  const lo = Math.floor(min / step) * step;
  const hi = Math.ceil(max / step) * step;
  const ticks = [];
  for (let v = lo; v <= hi + step * 0.001; v += step) ticks.push(Math.round(v * 1000) / 1000);
  return ticks;
}

function fmtTick(v) {
  if (Math.abs(v) >= 1000) return String(Math.round(v));
  if (Number.isInteger(v)) return String(v);
  return v.toFixed(1);
}

// Line chart. opts: { title, unit, years, values, format, color, height }
export function lineChart(series, opts = {}) {
  const w = 760; const h = opts.height || 300;
  const padL = 56; const padR = 16; const padT = 18; const padB = 34;
  const iw = w - padL - padR; const ih = h - padT - padB;
  const vals = series.values;
  let min = Math.min(...vals); let max = Math.max(...vals);
  // A line chart of a time series does not need a zero baseline: pad the
  // observed range so the movement is visible (a bar chart keeps zero).
  const pad = (max - min) * 0.15 || 1;
  min -= pad; max += pad;
  const ticks = niceTicks(min, max, 4);
  min = Math.min(min, ticks[0]); max = Math.max(max, ticks[ticks.length - 1]);
  const x = (i) => padL + (iw * i) / (vals.length - 1);
  const y = (v) => padT + ih - ((v - min) / (max - min)) * ih;
  const color = opts.color || '#bc002d';
  const pts = vals.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
  const area = `${padL},${padT + ih} ` + pts + ` ${x(vals.length - 1).toFixed(1)},${padT + ih}`;
  let s = `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(opts.title || series.label)} chart" class="chart-svg">`;
  s += `<rect x="0" y="0" width="${w}" height="${h}" fill="none"/>`;
  for (const t of ticks) {
    s += `<line x1="${padL}" y1="${y(t)}" x2="${w - padR}" y2="${y(t)}" class="grid"/>`;
    s += `<text x="${padL - 8}" y="${y(t) + 4}" text-anchor="end" class="axis">${fmtTick(t)}</text>`;
  }
  s += `<line x1="${padL}" y1="${padT + ih}" x2="${w - padR}" y2="${padT + ih}" class="axisline"/>`;
  s += `<polygon points="${area}" fill="${color}" fill-opacity="0.08"/>`;
  s += `<polyline points="${pts}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>`;
  vals.forEach((v, i) => {
    s += `<circle cx="${x(i)}" cy="${y(v)}" r="4" fill="#fff" stroke="${color}" stroke-width="2"><title>${series.years[i]}: ${esc(series.format(v))}</title></circle>`;
  });
  series.years.forEach((yr, i) => {
    if (i % 1 === 0) s += `<text x="${x(i)}" y="${h - 10}" text-anchor="middle" class="axis">${yr}</text>`;
  });
  s += `<text x="${padL}" y="${h - 10}" text-anchor="start" class="axis"></text>`;
  s += '</svg>';
  return s;
}

// Bar chart (vertical bars, supports negative values with a zero line).
export function barChart(series, opts = {}) {
  const w = 760; const h = opts.height || 300;
  const padL = 56; const padR = 16; const padT = 18; const padB = 34;
  const iw = w - padL - padR; const ih = h - padT - padB;
  const vals = series.values;
  let min = Math.min(0, ...vals); let max = Math.max(0, ...vals);
  const pad = (max - min) * 0.1 || 1;
  min -= pad; max += pad;
  const ticks = niceTicks(min, max, 4);
  min = Math.min(min, ticks[0]); max = Math.max(max, ticks[ticks.length - 1]);
  const y = (v) => padT + ih - ((v - min) / (max - min)) * ih;
  const slot = iw / vals.length;
  const bw = Math.min(46, slot * 0.62);
  const color = opts.color || '#1d3557';
  const neg = opts.negColor || '#bc002d';
  let s = `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(opts.title || series.label)} chart" class="chart-svg">`;
  for (const t of ticks) {
    s += `<line x1="${padL}" y1="${y(t)}" x2="${w - padR}" y2="${y(t)}" class="grid"/>`;
    s += `<text x="${padL - 8}" y="${y(t) + 4}" text-anchor="end" class="axis">${fmtTick(t)}</text>`;
  }
  s += `<line x1="${padL}" y1="${y(0)}" x2="${w - padR}" y2="${y(0)}" class="axisline"/>`;
  vals.forEach((v, i) => {
    const bx = padL + slot * i + (slot - bw) / 2;
    const top = Math.min(y(v), y(0)); const bh = Math.abs(y(v) - y(0));
    const c = v < 0 ? neg : color;
    s += `<rect x="${bx.toFixed(1)}" y="${top.toFixed(1)}" width="${bw.toFixed(1)}" height="${Math.max(bh, 1.5).toFixed(1)}" rx="2" fill="${c}"><title>${series.years[i]}: ${esc(series.format(v))}</title></rect>`;
    // Tall bars carry a white label inside; short bars get a dark label
    // outside the bar so it never sits half on the bar and half off it.
    if (bh > 22) {
      s += `<text x="${(bx + bw / 2).toFixed(1)}" y="${(v >= 0 ? top + 15 : top + bh - 6).toFixed(1)}" text-anchor="middle" class="barlabel" fill="#fff">${esc(series.format(v))}</text>`;
    } else if (v >= 0) {
      s += `<text x="${(bx + bw / 2).toFixed(1)}" y="${(top - 6).toFixed(1)}" text-anchor="middle" class="barlabel" fill="#1a2332">${esc(series.format(v))}</text>`;
    } else {
      s += `<text x="${(bx + bw / 2).toFixed(1)}" y="${(top + bh + 14).toFixed(1)}" text-anchor="middle" class="barlabel" fill="#1a2332">${esc(series.format(v))}</text>`;
    }
    s += `<text x="${(padL + slot * i + slot / 2).toFixed(1)}" y="${h - 10}" text-anchor="middle" class="axis">${series.years[i]}</text>`;
  });
  s += '</svg>';
  return s;
}

// Donut chart: parts = [{label, share}], colors cycle through the palette.
export function donutChart(parts, opts = {}) {
  const size = opts.size || 240;
  const cx = size / 2; const cy = size / 2; const r = size / 2 - 14; const sw = 34;
  const palette = ['#1d3557', '#bc002d', '#e07a5f', '#81b29a', '#457b9d', '#f2cc8f'];
  const total = parts.reduce((a, p) => a + p.share, 0);
  const circ = 2 * Math.PI * r;
  let off = 0;
  let s = `<svg viewBox="0 0 ${size} ${size}" role="img" aria-label="${esc(opts.title || 'shares')} chart" class="donut-svg">`;
  parts.forEach((p, i) => {
    const frac = p.share / total;
    const len = frac * circ;
    s += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${palette[i % palette.length]}" stroke-width="${sw}" stroke-dasharray="${Math.max(len - 1.5, 0.5).toFixed(1)} ${Math.max(circ - len + 1.5, 0.5).toFixed(1)}" stroke-dashoffset="${(-off).toFixed(1)}" transform="rotate(-90 ${cx} ${cy})"><title>${esc(p.label)}: ${p.share}%</title></circle>`;
    off += len;
  });
  s += `<text x="${cx}" y="${cy - 4}" text-anchor="middle" class="donut-big">${esc(opts.centre || '')}</text>`;
  s += `<text x="${cx}" y="${cy + 18}" text-anchor="middle" class="donut-small">${esc(opts.centreSub || '')}</text>`;
  s += '</svg>';
  return s;
}

// Horizontal bars for ranked lists: rows = [{label, value, display}]
export function hbarChart(rows, opts = {}) {
  const max = Math.max(...rows.map((r) => r.value));
  const color = opts.color || '#1d3557';
  let s = '<div class="hbars" role="img" aria-label="' + esc(opts.title || 'ranked bars') + '">';
  rows.forEach((r, i) => {
    const pct = (r.value / max) * 100;
    s += `<div class="hbar-row"><span class="hbar-rank">${i + 1}</span><span class="hbar-label">${esc(r.label)}</span><span class="hbar-track"><span class="hbar-fill" style="width:${pct.toFixed(1)}%;background:${i === 0 ? '#bc002d' : color}"></span></span><span class="hbar-value">${esc(r.display)}</span></div>`;
  });
  s += '</div>';
  return s;
}

// A plain data table for a series (same figures as the chart above it).
export function seriesTable(series, opts = {}) {
  const rows = series.years.map((y, i) => `<tr><th scope="row">${y}</th><td>${esc(series.format(series.values[i]))}</td></tr>`).join('');
  return `<details class="datatable"><summary>See the data table (${series.years[0]}–${series.years[series.years.length - 1]})</summary><table><thead><tr><th scope="col">Year</th><th scope="col">${esc(series.label)} (${esc(series.unit)})</th></tr></thead><tbody>${rows}</tbody></table><p class="src">Source: ${esc(series.source)}.</p></details>`;
}
