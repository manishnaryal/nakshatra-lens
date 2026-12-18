// Small dependency-free SVG line chart for the planetary motion plot.
// It reads the config produced by motion-model.cjs: title, description, summary,
// height, rows [[x, y], ...] and spec {xLabel, yLabel, valueFormat, referenceLines}.
function mountMotionChart(container, initialConfig) {
  const NS = 'http://www.w3.org/2000/svg';
  const uid = 'pc-mc-' + Math.random().toString(36).slice(2, 9);
  const el = (tag, cls, text) => { const node = document.createElement(tag); if (cls) node.className = cls; if (text !== undefined) node.textContent = text; return node; };
  const svgEl = (tag, attrs, parent, text) => {
    const node = document.createElementNS(NS, tag);
    for (const [key, value] of Object.entries(attrs || {})) node.setAttribute(key, String(value));
    if (text !== undefined) node.textContent = text;
    if (parent) parent.appendChild(node);
    return node;
  };
  const figure = el('figure', 'pc-motion-chart');
  const title = el('div', 'pc-motion-title'); title.id = uid + '-title';
  const description = el('div', 'text-small text-muted'); description.id = uid + '-description';
  const plot = el('div', 'pc-motion-plot');
  const readout = el('div', 'text-small tabular-nums pc-motion-readout'); readout.setAttribute('aria-live', 'polite');
  const summary = el('p', 'pc-visually-hidden'); summary.id = uid + '-summary';
  figure.append(title, description, plot, readout, summary);
  container.replaceChildren(figure);
  let config = initialConfig;
  let active = null;
  let geometry = null;

  function niceStep(span, count) {
    const raw = span / Math.max(1, count) * .75, power = Math.pow(10, Math.floor(Math.log10(raw))), unit = raw / power;
    return [1, 2, 2.5, 5, 10].find(n => n >= unit) * power;
  }
  function ticks(min, max, count) {
    const step = niceStep(max - min, count), result = [];
    for (let v = Math.ceil(min / step) * step; v <= max + step * 1e-9; v += step) result.push(Math.abs(v) < step * 1e-9 ? 0 : v);
    return result;
  }
  function formatter() {
    try { return new Intl.NumberFormat('en-GB', config.spec?.valueFormat || {}); } catch { return new Intl.NumberFormat('en-GB'); }
  }
  function describePoint(row) {
    const day = row[0] === 0 ? 'Transit date' : (row[0] > 0 ? '+' : '−') + Math.abs(row[0]) + (Math.abs(row[0]) === 1 ? ' day' : ' days');
    const value = formatter().format(Math.abs(row[1]));
    return day + ' · ' + (row[1] > 0 ? '+' : row[1] < 0 ? '−' : '') + value + '°';
  }
  function setActive(index) {
    const rows = config.rows || [];
    if (!geometry || !rows.length) return;
    active = Math.max(0, Math.min(rows.length - 1, index));
    const row = rows[active], x = geometry.x(row[0]), y = geometry.y(row[1]);
    geometry.marker.setAttribute('cx', x); geometry.marker.setAttribute('cy', y);
    geometry.guide.setAttribute('x1', x); geometry.guide.setAttribute('x2', x);
    geometry.marker.setAttribute('data-motion', active > 0 && rows[active][1] < rows[active - 1][1] ? 'retrograde' : 'direct');
    geometry.hover.removeAttribute('visibility');
    readout.textContent = describePoint(row);
  }
  function clearActive() {
    active = null;
    if (geometry) geometry.hover.setAttribute('visibility', 'hidden');
    readout.textContent = '';
  }
  function render() {
    const rows = Array.isArray(config.rows) ? config.rows.filter(r => Array.isArray(r) && Number.isFinite(r[0]) && Number.isFinite(r[1])) : [];
    const spec = config.spec || {};
    title.textContent = config.title || '';
    description.textContent = config.description || '';
    summary.textContent = config.summary || '';
    const font = parseFloat(getComputedStyle(container).getPropertyValue('--font-size-base')) || 14;
    const width = Math.max(240, Math.round(plot.clientWidth || container.clientWidth || 480));
    const height = rows.length ? Math.max(180, Number(config.height) || 270) : Math.round(font * 6);
    const svg = svgEl('svg', { viewBox: `0 0 ${width} ${height}`, width, height, role: 'img', 'aria-labelledby': title.id, 'aria-describedby': description.id + ' ' + summary.id, class: 'pc-motion-svg' });
    geometry = null;
    if (!rows.length) {
      svgEl('rect', { x: .5, y: .5, width: width - 1, height: height - 1, rx: 8, class: 'pc-motion-frame' }, svg);
      svgEl('text', { x: width / 2, y: height / 2, 'text-anchor': 'middle', 'dominant-baseline': 'middle' }, svg, 'Select a planet to show its motion');
      plot.replaceChildren(svg);
      clearActive();
      return;
    }
    const xs = rows.map(r => r[0]), ys = rows.map(r => r[1]);
    let xMin = Math.min(...xs), xMax = Math.max(...xs), yMin = Math.min(...ys), yMax = Math.max(...ys);
    if (xMin === xMax) { xMin -= 1; xMax += 1; }
    if (yMax - yMin < 1e-6) { yMin -= 1; yMax += 1; }
    const pad = (yMax - yMin) * .08; yMin -= pad; yMax += pad;
    const top = Math.round(font * 1.6), bottom = Math.round(font * 3.4), right = Math.round(font);
    const innerH = Math.max(40, height - top - bottom);
    const yTicks = ticks(yMin, yMax, Math.max(3, Math.floor(innerH / 38)));
    const fmt = formatter();
    const tickText = v => (v < 0 ? '−' : '') + fmt.format(Math.abs(v));
    const labelWidth = Math.max(...yTicks.map(v => tickText(v).length)) * font * .56;
    const left = Math.round(font * 1.6 + labelWidth + 10);
    const innerW = Math.max(40, width - left - right);
    const xTicks = ticks(xMin, xMax, Math.max(3, Math.floor(innerW / 70)));
    const x = v => left + (v - xMin) / (xMax - xMin) * innerW;
    const y = v => top + (1 - (v - yMin) / (yMax - yMin)) * innerH;
    const grid = svgEl('g', { class: 'pc-motion-grid', 'aria-hidden': 'true' }, svg);
    for (const v of yTicks) {
      svgEl('line', { x1: left, x2: left + innerW, y1: y(v), y2: y(v), class: v === 0 ? 'pc-motion-zero' : '' }, grid);
      svgEl('text', { x: left - 8, y: y(v), 'text-anchor': 'end', 'dominant-baseline': 'middle' }, grid, tickText(v));
    }
    for (const v of xTicks) svgEl('text', { x: x(v), y: top + innerH + font * 1.3, 'text-anchor': 'middle' }, grid, v > 0 ? '+' + v : tickText(v));
    svgEl('text', { x: left + innerW / 2, y: height - font * .45, 'text-anchor': 'middle', class: 'pc-motion-axis-title' }, grid, spec.xLabel || '');
    svgEl('text', { x: 0, y: 0, transform: `translate(${font * .9} ${top + innerH / 2}) rotate(-90)`, 'text-anchor': 'middle', 'dominant-baseline': 'middle', class: 'pc-motion-axis-title' }, grid, spec.yLabel || '');
    for (const ref of spec.referenceLines || []) {
      if (ref.axis !== 'x' || !Number.isFinite(ref.value) || ref.value < xMin || ref.value > xMax) continue;
      svgEl('line', { x1: x(ref.value), x2: x(ref.value), y1: top, y2: top + innerH, class: 'pc-motion-reference' }, grid);
      const nearRight = x(ref.value) > left + innerW * .75;
      svgEl('text', { x: x(ref.value) + (nearRight ? -6 : 6), y: top - font * .45, 'text-anchor': nearRight ? 'end' : 'start' }, grid, ref.label || '');
    }
    // One polyline per run of direct (rising) or retrograde (falling) motion.
    const lines = svgEl('g', { 'aria-hidden': 'true' }, svg);
    let run = null;
    for (let i = 1; i < rows.length; i++) {
      const motion = rows[i][1] < rows[i - 1][1] ? 'retrograde' : 'direct';
      if (!run || run.motion !== motion) { run = { motion, points: [[x(rows[i - 1][0]), y(rows[i - 1][1])]] }; run.node = svgEl('polyline', { class: 'pc-motion-line', 'data-motion': motion }, lines); }
      run.points.push([x(rows[i][0]), y(rows[i][1])]);
      run.node.setAttribute('points', run.points.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' '));
    }
    const hover = svgEl('g', { visibility: 'hidden', 'aria-hidden': 'true' }, svg);
    const guide = svgEl('line', { y1: top, y2: top + innerH, class: 'pc-motion-guide' }, hover);
    const marker = svgEl('circle', { r: 4.5, class: 'pc-motion-marker' }, hover);
    svgEl('rect', { x: left, y: top, width: innerW, height: innerH, fill: 'transparent', class: 'pc-motion-hit' }, svg);
    svg.setAttribute('tabindex', '0');
    geometry = { x, y, hover, guide, marker };
    const nearest = event => {
      const box = svg.getBoundingClientRect(), px = (event.clientX - box.left) * width / box.width;
      const value = xMin + (px - left) / innerW * (xMax - xMin);
      let best = 0;
      rows.forEach((r, i) => { if (Math.abs(r[0] - value) < Math.abs(rows[best][0] - value)) best = i; });
      return best;
    };
    svg.addEventListener('pointermove', event => setActive(nearest(event)));
    svg.addEventListener('pointerleave', () => { if (document.activeElement !== svg) clearActive(); });
    svg.addEventListener('focus', () => setActive(active ?? rows.findIndex(r => r[0] === 0)));
    svg.addEventListener('blur', clearActive);
    svg.addEventListener('keydown', event => {
      const step = { ArrowLeft: -1, ArrowRight: 1, Home: -rows.length, End: rows.length }[event.key];
      if (step === undefined) return;
      event.preventDefault();
      setActive((active ?? rows.findIndex(r => r[0] === 0)) + step);
    });
    plot.replaceChildren(svg);
    if (active !== null && active < rows.length) setActive(active); else clearActive();
  }
  let lastWidth = 0;
  const observer = new ResizeObserver(entries => {
    const w = Math.round(entries[0].contentRect.width);
    if (w && w !== lastWidth) { lastWidth = w; render(); }
  });
  observer.observe(plot);
  render();
  return {
    get config() { return config; },
    set config(next) { config = next || {}; active = null; render(); },
    update(next) { this.config = next; },
    remove() { observer.disconnect(); container.replaceChildren(); }
  };
}
module.exports={mountMotionChart};
