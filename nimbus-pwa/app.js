/* Nimbus · Download transactions PWA
   Vanilla JS, no build step. One shell, two platforms (iOS / Android).
   Source of truth: Hibrids handoff v3 + Figma file (prototype sections ⚡ iOS / ⚡ Android). */
(() => {
  'use strict';

  // ───────────────────────── Data ─────────────────────────
  const TODAY = new Date(2026, 11, 11);
  const OPENED = new Date(2022, 2, 14);
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const MONTHS_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const DOW = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

  const ACCOUNTS = {
    personal: {
      id: 'personal', name: 'Everyday Checking', last4: '4821', short: 'Checking 4821', type: 'Personal', balance: 6482.19,
      avgTicket: 84.14, monthlyIn: 3250, decSpent: 579.46,
      known: { '2026-5': 3604.10, '2026-6': 4011.88, '2026-7': 3377.45, '2026-8': 3912.40, '2026-9': 4286.15, '2026-10': 3748.92 },
      base: 3700, statement: { opening: 5120.44, closing: 7203.37, moneyIn: 6500.00, moneyOut: 4417.07, txns: 58, pages: 4, kb: 186 },
      summary: { label: 'December so far', amount: 579.46, delta: 'vs. $1,102.30 by Nov 11', good: true },
      days: [
        { label: 'Today', total: -102.77, rows: [
          ['Whole Foods Market', 'Groceries · 2:14 PM', -84.32, 'bag'],
          ['Uber', 'Rideshare', -18.45, 'car', 'pending'] ] },
        { label: 'Wed, Dec 10', total: 3238.01, rows: [
          ['Payroll · Acme Corp', 'Direct deposit', 3250.00, 'arrowDown'],
          ['Spotify', 'Subscription', -11.99, 'cloud'] ] },
        { label: 'Tue, Dec 9', total: -464.70, rows: [
          ['Delta Air Lines', 'Travel', -412.60, 'plane'],
          ['Chevron', 'Gas', -52.10, 'fuel'] ] },
        { label: 'Mon, Dec 8', total: -70.93, rows: [
          ['Blue Bottle Coffee', 'Coffee', -6.75, 'cup'],
          ['Target', 'Shopping', -64.18, 'bag'] ] },
      ],
    },
    business: {
      id: 'business', name: 'Lumen Studio LLC', last4: '7730', short: 'Lumen Studio LLC 7730', type: 'Business', balance: 24915.60,
      avgTicket: 412.30, monthlyIn: 28600, decSpent: 0,
      known: { '2026-5': 18240.10, '2026-6': 21904.55, '2026-7': 19377.80, '2026-8': 22615.40, '2026-9': 20982.75, '2026-10': 23140.60 },
      base: 20500, statement: { opening: 18402.11, closing: 24915.60, moneyIn: 29654.09, moneyOut: 23140.60, txns: 56, pages: 4, kb: 179 },
      summary: { label: 'December so far', amount: 0, delta: 'No posted transactions yet', good: null },
      days: [
        { label: 'Today', total: 7135.23, rows: [
          ['AWS', 'Cloud services', -1284.77, 'cloud', 'pending'],
          ['Stripe payout', 'Transfer in', 8420.00, 'arrowDown', 'pending'] ] },
        { label: 'Mon, Nov 30', total: -6225.00, rows: [
          ['Gusto Payroll', 'Payroll', -6150.00, 'people'],
          ['Figma', 'Software', -75.00, 'pen'] ] },
        { label: 'Fri, Nov 27', total: -1482.00, rows: [
          ['Coworking rent', 'Office', -1450.00, 'building'],
          ['Notion', 'Software', -32.00, 'doc'] ] },
        { label: 'Wed, Nov 25', total: -96.40, rows: [
          ['Blue Bottle Coffee', 'Client meeting', -38.40, 'cup'],
          ['Uber', 'Rideshare', -58.00, 'car'] ] },
      ],
    },
  };

  const PRESETS = [
    { id: 'this_month', title: 'This month', s: new Date(2026, 11, 1), e: TODAY },
    { id: 'last_month', title: 'Last month', s: new Date(2026, 10, 1), e: new Date(2026, 10, 30), statement: true },
    { id: 'last_3', title: 'Last 3 months', s: new Date(2026, 8, 1), e: new Date(2026, 10, 30) },
    { id: 'ytd', title: 'Year to date', s: new Date(2026, 0, 1), e: TODAY },
    { id: 'custom', title: 'Custom range' },
  ];

  // ───────────────────────── Utils ─────────────────────────
  const $ = (sel, el = document) => el.querySelector(sel);
  const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];
  const MINUS = '−';
  const money = (n, signed = false) => {
    const s = '$' + Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    if (!signed) return (n < 0 ? MINUS : '') + s;
    return (n < 0 ? MINUS : '+') + s;
  };
  const kfmt = (n) => '$' + (n >= 10000 ? Math.round(n / 1000) : (n / 1000).toFixed(1)) + 'k';
  const dm = (d) => `${MONTHS[d.getMonth()]} ${d.getDate()}`;
  const dmy = (d) => `${dm(d)}, ${d.getFullYear()}`;
  const sameDay = (a, b) => a && b && a.getTime() === b.getTime();
  const fmtRange = (s, e, sep = ' – ') => s.getFullYear() === e.getFullYear() ? `${dm(s)}${sep}${dmy(e)}` : `${dmy(s)}${sep}${dmy(e)}`;
  const mdy = (d) => d ? `${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getDate()).padStart(2, '0')}/${d.getFullYear()}` : '';
  const daysIn = (y, m) => new Date(y, m + 1, 0).getDate();
  const addMonths = (d, n) => new Date(d.getFullYear(), d.getMonth() + n, d.getDate());
  const dayDiff = (a, b) => Math.round((b - a) / 86400000);
  const monthsSpan = (s, e) => (e.getFullYear() - s.getFullYear()) * 12 + e.getMonth() - s.getMonth() + (e.getDate() >= daysIn(e.getFullYear(), e.getMonth()) ? 1 : 0) - (s.getDate() > 1 ? 1 : 0) + (s.getDate() > 1 && e.getDate() >= s.getDate() - 1 ? 1 : 0);
  const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function parseMDY(str) {
    const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(str.trim());
    if (!m) return null;
    const d = new Date(+m[3], +m[1] - 1, +m[2]);
    if (d.getMonth() !== +m[1] - 1 || d.getDate() !== +m[2]) return null;
    return d;
  }

  function monthSpend(acc, y, m) {
    if (y === 2026 && m === 11) return acc.decSpent;
    const k = `${y}-${m}`;
    if (acc.known[k] != null) return acc.known[k];
    const idx = y * 12 + m;
    return Math.round(acc.base * (1 + 0.09 * Math.sin(idx * 1.7) + 0.04 * Math.cos(idx * 0.6)) * 100) / 100;
  }

  function rangeStats(accId, s, e) {
    const acc = ACCOUNTS[accId];
    let spent = 0, moneyIn = 0;
    let y = s.getFullYear(), m = s.getMonth();
    while (y < e.getFullYear() || (y === e.getFullYear() && m <= e.getMonth())) {
      const isDec = y === 2026 && m === 11;
      const dim = isDec ? 11 : daysIn(y, m);
      const from = (y === s.getFullYear() && m === s.getMonth()) ? s.getDate() : 1;
      const to = Math.min(dim, (y === e.getFullYear() && m === e.getMonth()) ? e.getDate() : dim);
      const frac = Math.max(0, to - from + 1) / dim;
      spent += monthSpend(acc, y, m) * frac;
      if (isDec) moneyIn += (accId === 'personal' && from <= 10 && to >= 10) ? 3250 : 0;
      else moneyIn += acc.monthlyIn * (Math.max(0, to - from + 1) / daysIn(y, m));
      m++; if (m > 11) { m = 0; y++; }
    }
    spent = Math.round(spent * 100) / 100;
    moneyIn = Math.round(moneyIn * 100) / 100;
    const txns = Math.round(spent / acc.avgTicket);
    return { spent, moneyIn, txns, pages: Math.max(1, Math.ceil(txns / 16)), kb: Math.round(40 + txns * 2.62), months: dayDiff(s, e) / 30.44 };
  }

  function chartMonths(accId, s, e) {
    const out = [];
    const endY = e.getFullYear(), endM = e.getMonth();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(endY, endM - i, 1);
      const y = d.getFullYear(), m = d.getMonth();
      const mStart = new Date(y, m, 1), mEnd = new Date(y, m, daysIn(y, m));
      out.push({ label: MONTHS[m].toUpperCase(), long: `${MONTHS_LONG[m]} ${y}`, value: monthSpend(ACCOUNTS[accId], y, m), on: mEnd >= s && mStart <= e });
    }
    return out;
  }

  // ───────────────────────── Icons ─────────────────────────
  const P = {
    download: '<path d="M12 4v11"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/>',
    share: '<path d="M12 15V3.5"/><path d="m8 7.5 4-4 4 4"/><path d="M8 11H6.5A1.5 1.5 0 0 0 5 12.5v7A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5v-7a1.5 1.5 0 0 0-1.5-1.5H16"/>',
    shareA: '<circle cx="18" cy="5.5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="18.5" r="2.5"/><path d="m8.2 10.8 7.6-4.2M8.2 13.2l7.6 4.2"/>',
    folder: '<path d="M3 7.5A2.5 2.5 0 0 1 5.5 5H9l2 2h7.5A2.5 2.5 0 0 1 21 9.5v8a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5z"/>',
    doc: '<path d="M14 3H7.5A1.5 1.5 0 0 0 6 4.5v15A1.5 1.5 0 0 0 7.5 21h9a1.5 1.5 0 0 0 1.5-1.5V7z"/><path d="M14 3v4h4"/><path d="M9 12.5h6M9 16h4"/>',
    chevL: '<path d="m15 5-7 7 7 7"/>',
    chevR: '<path d="m9 5 7 7-7 7"/>',
    arrowL: '<path d="M20 12H4"/><path d="m10 6-6 6 6 6"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    home: '<path d="M4 10.5 12 4l8 6.5V19a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1z"/>',
    swap: '<path d="M4 8h15"/><path d="m15 4 4 4-4 4"/><path d="M20 16H5"/><path d="m9 12-4 4 4 4"/>',
    people: '<circle cx="9" cy="8" r="3.2"/><path d="M3.5 19c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5"/><circle cx="17" cy="9" r="2.6"/><path d="M16 14.2c2.6-.2 4.2 1.4 4.6 4.3"/>',
    person: '<circle cx="12" cy="8" r="3.6"/><path d="M5 20c.8-3.8 3.5-6 7-6s6.2 2.2 7 6"/>',
    bag: '<path d="M5.5 8h13l-1 12h-11z"/><path d="M9 10V7a3 3 0 0 1 6 0v3"/>',
    car: '<path d="M5 16v2.5M19 16v2.5"/><path d="M4 16v-4l2-5h12l2 5v4z"/><path d="M4 12h16"/>',
    arrowDown: '<path d="M12 5v14"/><path d="m6 13 6 6 6-6"/>',
    cloud: '<path d="M7 18h10a4 4 0 0 0 .6-7.95A5.5 5.5 0 0 0 7.2 9.1 4.5 4.5 0 0 0 7 18z"/>',
    plane: '<path d="M10.5 3.8a1.5 1.5 0 0 1 3 0V9l7 4v2l-7-2v4.5l2.5 2V21L12 20l-4 1v-1.5l2.5-2V13l-7 2v-2l7-4z"/>',
    fuel: '<path d="M5 20V5.5A1.5 1.5 0 0 1 6.5 4h6A1.5 1.5 0 0 1 14 5.5V20"/><path d="M3.5 20h12"/><path d="M5 10h9"/><path d="M14 8h1.5a1.5 1.5 0 0 1 1.5 1.5v6a1.5 1.5 0 0 0 3 0V8l-2.5-2.5"/>',
    cup: '<path d="M5 8h11v6a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5z"/><path d="M16 9.5h1.5a2.5 2.5 0 0 1 0 5H16"/>',
    pen: '<path d="m14.5 5.5 4 4"/><path d="M4 20l1-4.5L15.5 5a2 2 0 0 1 2.8 0l.7.7a2 2 0 0 1 0 2.8L8.5 19z"/>',
    building: '<path d="M5 20V5a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v15"/><path d="M15 9h3a1 1 0 0 1 1 1v10"/><path d="M3 20h18"/><path d="M8.5 8h3M8.5 11.5h3M8.5 15h3"/>',
    calendar: '<rect x="4" y="5" width="16" height="15" rx="2.5"/><path d="M4 10h16M8.5 3v4M15.5 3v4"/>',
    info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5"/><path d="M12 7.6v.2"/>',
    warn: '<path d="M10.3 4.6a2 2 0 0 1 3.4 0l7 12.2A2 2 0 0 1 19 19.8H5a2 2 0 0 1-1.7-3z"/><path d="M12 10v4"/><path d="M12 16.8v.2"/>',
    wifiOff: '<path d="M3 3l18 18"/><path d="M8.5 16.5a5 5 0 0 1 7 0"/><path d="M5 12.8a10 10 0 0 1 5.4-2.7M19 12.8a10 10 0 0 0-2.2-1.6"/><path d="M2 9.3a15 15 0 0 1 4.6-2.9M22 9.3A15 15 0 0 0 11 5.1"/><path d="M12 19.5v.2"/>',
    mail: '<rect x="3.5" y="5.5" width="17" height="13" rx="2.5"/><path d="m4.5 7 7.5 6 7.5-6"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V6.5A2.5 2.5 0 0 0 13.5 4h-7A2.5 2.5 0 0 0 4 6.5v7A2.5 2.5 0 0 0 6.5 16H8"/>',
    print: '<path d="M7 9V4h10v5"/><rect x="4" y="9" width="16" height="8" rx="2"/><path d="M7 14h10v6H7z"/>',
    chat: '<path d="M5 18.5V7a2.5 2.5 0 0 1 2.5-2.5h9A2.5 2.5 0 0 1 19 7v6.5a2.5 2.5 0 0 1-2.5 2.5H8z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6 6 6M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4"/>',
    moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
    grid: '<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>',
    drive: '<path d="M8.5 4h7l5 8.5-3.5 6h-11L2.5 12.5z"/><path d="M8.5 4 14 13.5M15.5 4 10 13.5M2.5 12.5h11"/>',
    message: '<path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 3.5V17A2.5 2.5 0 0 1 4 14.5z"/>',
    note: '<rect x="5" y="3.5" width="14" height="17" rx="2.5"/><path d="M8.5 8h7M8.5 12h7M8.5 16h4"/>',
    airdrop: '<circle cx="12" cy="12" r="2"/><path d="M8.2 15.8a5.4 5.4 0 1 1 7.6 0"/><path d="M5.4 18.6a9.4 9.4 0 1 1 13.2 0"/>',
    nearby: '<path d="M12 3 6 9l6 6 6-6z"/><path d="m6 15 6 6 6-6"/>',
    fingerprint: '<path d="M4.2 8.1A9 9 0 0 1 19.8 8.1"/><path d="M6.5 18.6v-6a5.5 5.5 0 0 1 11 0v2.9"/><path d="M10 21.4v-8.8a2 2 0 0 1 4 0v5.4"/>',
  };
  const ic = (name, size = 24, sw = 1.75) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[name]}</svg>`;

  const LOGO = (size = 96, id = 'lg') => `<svg class="logo" width="${size}" height="${size}" viewBox="0 0 96 96" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#A58BFF"/><stop offset=".55" stop-color="#7C5CFA"/><stop offset="1" stop-color="#4E33B5"/></linearGradient><radialGradient id="${id}g" cx=".3" cy=".25" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs><rect width="96" height="96" rx="24" fill="url(#${id})"/><rect width="96" height="96" rx="24" fill="url(#${id}g)"/><circle cx="48" cy="48" r="16" fill="#fff"/></svg>`;

  const FACE_GLYPH = `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <g class="fg-corners"><path d="M4 19v-8a7 7 0 0 1 7-7h8"/><path d="M45 4h8a7 7 0 0 1 7 7v8"/><path d="M60 45v8a7 7 0 0 1-7 7h-8"/><path d="M19 60h-8a7 7 0 0 1-7-7v-8"/></g>
    <g class="fg-face"><path d="M22 23v5"/><path d="M42 23v5"/><path d="M32 23v11h-3"/><path d="M22.5 43c5.5 5 13.5 5 19 0"/></g></svg>`;
  const FACE_CHECK = `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path class="fc" d="M18 33l9 9 19-20" style="stroke-dasharray:44;stroke-dashoffset:44"/></svg>`;

  // ───────────────────────── State ─────────────────────────
  const store = (() => { try { return window.localStorage; } catch { return null; } })();
  const saved = (() => { try { return JSON.parse(store?.getItem('nimbus-pwa') || '{}'); } catch { return {}; } })();
  const state = {
    os: null,
    theme: saved.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'),
    scenario: 'success',
    offline: false,
    account: 'personal',
    sheetAccount: 'personal',
    preset: 'last_month',
    custom: null,
    table: false,
    job: null,
    attempt: 1,
  };
  const persist = () => { try { store?.setItem('nimbus-pwa', JSON.stringify({ theme: state.theme, os: state.os })); } catch {} };
  const isIOS = () => state.os === 'ios';

  const root = document.getElementById('root');
  let appEl, sheetEl, stackEl, overlayEl, pageScroll;

  function announce(msg, assertive = false) {
    const el = document.getElementById(assertive ? 'sr-alert' : 'sr-live');
    el.textContent = '';
    setTimeout(() => { el.textContent = msg; }, 60);
  }
  function haptic(p) { if (state.os === 'android' && navigator.vibrate) { try { navigator.vibrate(p); } catch {} } }
  function anim(el, frames, opts) {
    if (!el) return Promise.resolve();
    if (reduceMotion()) {
      const last = frames[frames.length - 1];
      const keep = {};
      if (opts && opts.fill === 'forwards') Object.assign(keep, last);
      Object.assign(el.style, keep);
      return Promise.resolve();
    }
    const a = el.animate(frames, Object.assign({ fill: 'both' }, opts));
    return a.finished.catch(() => {});
  }
  const D = (ios, android) => (isIOS() ? ios : android);

  // ───────────────────────── Layout mode ─────────────────────────
  const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  function isFull() {
    const w = innerWidth, h = innerHeight;
    const coarse = matchMedia('(pointer: coarse)').matches;
    return standalone() || w <= 600 || (coarse && w <= 1024 && h > w);
  }
  function applyMode() {
    document.body.classList.toggle('full', isFull());
    const wrap = $('.device-wrap');
    if (!wrap || isFull()) return;
    // Fit the phone (plus its bezel) in the space above the demo bar, so they never overlap.
    const dw = isIOS() ? 393 : 412, dh = isIOS() ? 852 : 915, bezel = 26;
    const bar = $('.demo-bar');
    const barTop = bar ? bar.getBoundingClientRect().top : innerHeight - 70;
    const top = 24, gap = 24;
    const avail = Math.max(200, barTop - gap - top);
    const s = Math.min(avail / (dh + bezel), (innerWidth - 48) / (dw + bezel), 1);
    // Untransformed center of the wrap (the grid row can grow taller than the window on short screens).
    const base = wrap.offsetTop + wrap.offsetHeight / 2;
    const ty = top + avail / 2 - base;
    wrap.style.transform = `translateY(${ty.toFixed(1)}px) scale(${s.toFixed(3)})`;
  }
  addEventListener('resize', applyMode);

  function setThemeColor() {
    const c = !state.os ? '#F4F3F9' : (state.theme === 'dark' ? '#0B0B0D' : '#F4F3F9');
    $$('meta[name="theme-color"]').forEach((m) => m.setAttribute('content', c));
    document.body.classList.toggle('dark-stage', state.os && state.theme === 'dark');
  }

  // ───────────────────────── Navigation (history-backed) ─────────────────────────
  const nav = [];
  let overlayClose = null;
  const HIST = (() => { try { history.replaceState({ d: 0 }, ''); return true; } catch { return false; } })();
  function pushNav(undo) {
    nav.push(undo);
    if (HIST) { try { history.pushState({ d: nav.length }, ''); } catch {} }
  }
  function unwind(target) {
    if (target >= nav.length) return;
    const popped = nav.splice(target).reverse();
    popped.forEach((u, i) => u(i < popped.length - 1));
  }
  function back() {
    if (overlayClose) { overlayClose(); return; }
    if (!nav.length) return;
    if (HIST) history.back(); else unwind(nav.length - 1);
  }
  function closeAll() {
    if (!nav.length) return;
    if (HIST) history.go(-nav.length); else unwind(0);
  }
  addEventListener('popstate', (e) => {
    const target = (e.state && e.state.d) || 0;
    if (overlayClose) {
      overlayClose();
      if (HIST && target < nav.length) { try { history.pushState({ d: nav.length }, ''); } catch {} }
      return;
    }
    if (target < nav.length && target > 0 && topView() && topView().terminal) {
      // Generating, Ready, Error and Async have no back: the system back closes the sheet.
      history.go(-target);
      return;
    }
    unwind(target);
  });

  // ───────────────────────── Launcher ─────────────────────────
  function detectOS() {
    const ua = navigator.userAgent;
    if (/android/i.test(ua)) return 'android';
    if (/iphone|ipad|ipod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) return 'ios';
    return null;
  }

  function renderLauncher() {
    state.os = null;
    setThemeColor();
    document.body.classList.remove('full');
    const det = detectOS();
    root.innerHTML = `
      <main class="launcher" aria-labelledby="l-title">
        <div class="launcher-inner">
          <div class="brand"><span class="brand-dot"></span>nimbus</div>
          <span class="pill-tag">Hibrids · Design Challenge B</span>
          <h1 id="l-title">Your statement,<br><em>in three taps.</em></h1>
          <p class="lede">Interactive prototype of Download transactions. Pick a platform to launch the native experience.</p>
          <div class="os-grid" role="group" aria-label="Choose a platform">
            ${['ios', 'android'].map((os) => `
              <button class="os-card ${os}" data-os="${os}">
                ${det === os ? '<span class="detected">This device</span>' : ''}
                <span class="mini"><span class="phone"><i></i></span></span>
                <span><b>${os === 'ios' ? 'iOS' : 'Android'}</b>
                <small>${os === 'ios' ? 'iPhone 16 Pro · SF Pro · Face ID · native sheets' : 'Pixel 8 · Roboto · Fingerprint · Material 3'}</small></span>
              </button>`).join('')}
          </div>
          <p class="install-hint">${standalone() ? 'Running as an installed app.' : 'Tip: add it to your Home Screen to open it full screen, like a real app.'}</p>
          <div class="launcher-foot"><span><b>Doug Vargas</b> · Senior Product Designer</span><span>v1.0 · Dec 2026 · iOS · Android · Light / Dark</span></div>
        </div>
      </main>`;
    const cards = $$('.os-card', root);
    cards.forEach((c, i) => anim(c, [{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 500, delay: 120 + i * 70, easing: 'cubic-bezier(.23,1,.32,1)' }));
    anim($('.launcher h1', root), [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 600, easing: 'cubic-bezier(.23,1,.32,1)' });
    cards.forEach((c) => c.addEventListener('click', () => launch(c.dataset.os, c)));
  }

  // ───────────────────────── App shell ─────────────────────────
  async function launch(os, fromCard) {
    state.os = os;
    persist();
    try { const u = new URL(location.href); u.searchParams.set('os', os); history.replaceState({ d: 0 }, '', u); } catch {}
    const launcher = $('.launcher', root);
    const cardRect = fromCard ? fromCard.getBoundingClientRect() : null;
    renderShell();
    setThemeColor();
    const target = isFull() ? appEl : $('.device-wrap');
    if (launcher) {
      root.appendChild(launcher);
      anim(launcher, [{ opacity: 1 }, { opacity: 0 }], { duration: 380, delay: 120, easing: 'ease-out' }).then(() => launcher.remove());
    }
    if (cardRect && isFull()) {
      const r = appEl.getBoundingClientRect();
      const inset = `inset(${cardRect.top}px ${r.width - cardRect.right}px ${r.height - cardRect.bottom}px ${cardRect.left}px round 28px)`;
      anim(appEl, [{ clipPath: inset }, { clipPath: 'inset(0 0 0 0 round 0px)' }], { duration: 560, easing: 'cubic-bezier(.32,.72,0,1)' }).then(() => { appEl.getAnimations().forEach((a) => a.cancel()); });
    } else {
      anim(target, [{ opacity: 0, transform: `${target.style.transform || ''} translateY(30px) scale(.94)` }, { opacity: 1, transform: target.style.transform || 'none' }], { duration: 600, easing: 'cubic-bezier(.32,.72,0,1)' }).then(() => target.getAnimations().forEach((a) => a.cancel()));
    }
    await splash();
    introPage();
  }

  async function splash() {
    const sp = document.createElement('div');
    sp.className = 'splash';
    sp.innerHTML = isIOS() ? LOGO(96, 'spl') : `<svg class="logo" width="120" height="120" viewBox="0 0 96 96" aria-hidden="true"><circle cx="48" cy="48" r="20" fill="#fff"/></svg>`;
    appEl.appendChild(sp);
    const logo = $('.logo', sp);
    anim(logo, [{ transform: 'scale(.6)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: 450, easing: 'cubic-bezier(.34,1.56,.64,1)' });
    await wait(reduceMotion() ? 100 : 750);
    if (isIOS()) await anim(sp, [{ opacity: 1 }, { opacity: 0 }], { duration: 300, easing: 'ease-out' });
    else {
      anim(logo, [{ transform: 'scale(1)' }, { transform: 'scale(2.2)', opacity: 0 }], { duration: 400, easing: 'cubic-bezier(.3,0,.8,.15)' });
      await anim(sp, [{ opacity: 1 }, { opacity: 0 }], { duration: 400, delay: 80, easing: 'ease-out' });
    }
    sp.remove();
  }

  function introPage() {
    const items = [$('.large-title', appEl), ...$$('.content > *', appEl)].filter(Boolean);
    items.forEach((el, i) => anim(el, [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 520, delay: i * 55, easing: 'cubic-bezier(.23,1,.32,1)' }).then(() => el.getAnimations().forEach((a) => a.cancel())));
    anim($('.tabbar', appEl), [{ opacity: 0, transform: 'translateY(30px)' }, { opacity: 1, transform: 'none' }], { duration: 560, delay: 200, easing: 'cubic-bezier(.32,.72,0,1)' }).then(() => $('.tabbar', appEl).getAnimations().forEach((a) => a.cancel()));
  }

  function statusIcons() {
    if (isIOS()) {
      return `<svg width="18" height="12" viewBox="0 0 18 12" fill="currentColor" aria-hidden="true"><rect x="0" y="8" width="3" height="4" rx="1"/><rect x="5" y="5.5" width="3" height="6.5" rx="1"/><rect x="10" y="3" width="3" height="9" rx="1"/><rect x="15" y="0" width="3" height="12" rx="1"/></svg>
        <svg width="16" height="12" viewBox="0 0 16 12" fill="currentColor" aria-hidden="true"><path d="M8 2.6c2.2 0 4.2.8 5.7 2.2l1.1-1.1A9.6 9.6 0 0 0 8 1 9.6 9.6 0 0 0 1.2 3.7l1.1 1.1A8 8 0 0 1 8 2.6zm0 3.2c1.3 0 2.5.5 3.4 1.3l1.1-1.1A6.4 6.4 0 0 0 8 4.2c-1.7 0-3.3.7-4.5 1.8l1.1 1.1C5.5 6.3 6.7 5.8 8 5.8zM8 9a1.6 1.6 0 0 0-1.1.5L8 10.8l1.1-1.3A1.6 1.6 0 0 0 8 9z"/></svg>
        <svg width="27" height="13" viewBox="0 0 27 13" aria-hidden="true"><rect x=".5" y=".5" width="23" height="12" rx="3.8" fill="none" stroke="currentColor" opacity=".4"/><rect x="2" y="2" width="20" height="9" rx="2.5" fill="currentColor"/><path d="M25 4.5v4c.8-.3 1.4-1.1 1.4-2s-.6-1.7-1.4-2z" fill="currentColor" opacity=".45"/></svg>`;
    }
    return `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 20.5 1.5 8a15.6 15.6 0 0 1 21 0z"/></svg>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M2 22h20V2z"/></svg>
      <svg width="10" height="16" viewBox="0 0 10 18" fill="currentColor" aria-hidden="true"><rect x="0" y="2" width="10" height="16" rx="2"/><rect x="3" y="0" width="4" height="2" rx="1"/></svg>`;
  }

  function renderShell() {
    nav.length = 0;
    views.length = 0;
    root.innerHTML = `
      <div class="stage">
        <div class="device-wrap">
          <div class="device ${state.os}">
            <div class="app" data-os="${state.os}" data-theme="${state.theme}">
              <div class="page" aria-hidden="false">
                <div class="page-scroll">
                  <div class="aurora"></div>
                  <h1 class="large-title">Transactions</h1>
                  <div class="content" id="content"></div>
                </div>
                <header class="navbar"><span class="nb-title">Transactions</span>
                  <button class="nb-action" data-act="export" aria-label="Export transactions" title="Export transactions">${ic('download', 22)}</button></header>
              </div>
              <nav class="tabbar" aria-label="Tabs">
                <span class="tab-pill" style="transform:translateX(100%)"></span>
                ${[['home', 'Home'], ['swap', 'Transactions'], ['people', 'People'], ['person', 'Profile']].map(([i, l], k) => `<button class="tab ${k === 1 ? 'active' : ''}" data-tab="${k}" ${k === 1 ? 'aria-current="page"' : ''}>${ic(i, 22)}<span>${l}</span></button>`).join('')}
              </nav>
              <div class="scrim"></div>
              <section class="sheet" role="dialog" aria-modal="true" aria-label="Export transactions"><div class="grabber" aria-hidden="true"></div><div class="sheet-stack"></div></section>
              <div class="overlay"></div>
              <div class="statusbar" role="button" tabindex="-1" aria-label="Status bar. Tap to toggle offline mode"><span class="sb-time">9:41</span><span class="island"></span><span class="sb-icons">${statusIcons()}</span></div>
              <span class="offline-chip">${ic('wifiOff', 14, 2)} Offline</span>
              <div class="home-indicator"></div>
            </div>
          </div>
        </div>
        <div class="demo-bar" role="toolbar" aria-label="Prototype controls">
          <button data-demo="home">${ic('grid', 16)} Platforms</button>
          <button data-demo="ios" aria-pressed="${isIOS()}">iOS</button>
          <button data-demo="android" aria-pressed="${!isIOS()}">Android</button>
          <button data-demo="offline" aria-pressed="${state.offline}">${ic('wifiOff', 16)} Offline</button>
          <button data-demo="timeout" aria-pressed="${state.scenario === 'timeout'}">${ic('clock', 16)} Timeout</button>
          <button data-demo="theme" aria-label="Toggle dark mode">${ic(state.theme === 'dark' ? 'sun' : 'moon', 16)}</button>
        </div>
      </div>`;
    appEl = $('.app', root);
    sheetEl = $('.sheet', root);
    stackEl = $('.sheet-stack', root);
    overlayEl = $('.overlay', root);
    pageScroll = $('.page-scroll', root);
    appEl.classList.toggle('offline', state.offline);
    applyMode();
    renderPage();
    wireShell();
  }

  function renderPage() {
    const acc = ACCOUNTS[state.account];
    const other = ACCOUNTS[state.account === 'personal' ? 'business' : 'personal'];
    const tiles = [ACCOUNTS.personal, ACCOUNTS.business].map((a) => `
      <button class="acct-tile ${a.id === acc.id ? 'active' : ''}" data-acct="${a.id}" aria-pressed="${a.id === acc.id}" aria-label="${a.name} ending in ${a.last4.split('').join(' ')}, balance ${money(a.balance)}">
        <span class="t-name">${a.name}</span><span class="t-num">••${a.last4}</span><span class="t-bal">${money(a.balance)}</span></button>`).join('');
    const sm = acc.summary;
    const days = acc.days.map((d) => `
      <section class="card day" aria-label="${d.label}">
        <h2 class="day-head" role="heading" aria-level="2" style="margin:0;font-weight:400"><span>${d.label}</span><span>${money(d.total, true)}</span></h2>
        ${d.rows.map(([name, meta, amt, icon, status]) => `
          <div class="txn" role="listitem" aria-label="${status ? 'Pending, ' : ''}${name}, ${amt < 0 ? 'minus' : 'plus'} ${money(Math.abs(amt))}, ${meta}">
            <span class="ic">${ic(icon, 20)}</span>
            <span class="tx-main"><span class="tx-name">${esc(name)}</span><span class="tx-meta">${meta}${status ? '<span class="badge pending">Pending</span>' : ''}</span></span>
            <span class="tx-amt ${amt > 0 ? 'credit' : ''}">${money(amt, amt > 0)}</span>
          </div>`).join('')}
      </section>`).join('');
    $('#content', appEl).innerHTML = `
      <div class="tiles">${tiles}</div>
      <section class="card summary" id="summary">
        <div class="s-label">${sm.label}</div>
        <div class="s-amount">${money(sm.amount)}</div>
        <div class="s-delta ${sm.good ? '' : 'neutral'}">${sm.good ? ic('arrowDown', 16, 2) : ic('info', 16, 2)}${sm.delta}</div>
        <button class="export-pill" data-act="export">${ic('download', 20, 2)} Statements &amp; export</button>
      </section>
      ${days}`;
    void other;
  }

  function wireShell() {
    appEl.addEventListener('click', onClick);
    const keepFocus = (e) => { if (e.target.closest('[data-act="customDone"]') && document.activeElement && document.activeElement.matches('.date-field input')) e.preventDefault(); };
    appEl.addEventListener('pointerdown', keepFocus);
    appEl.addEventListener('mousedown', keepFocus);
    $('.scrim', appEl).addEventListener('click', () => { if (!sheetBusy) closeAll(); });
    $('.statusbar', appEl).addEventListener('click', () => { if (!isFull()) setOffline(!state.offline, true); });
    $$('.demo-bar button', root).forEach((b) => b.addEventListener('click', () => onDemo(b.dataset.demo)));
    let ticking = false;
    pageScroll.addEventListener('scroll', () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        const nb = $('.navbar', appEl);
        const y = pageScroll.scrollTop;
        nb.classList.toggle('scrolled', y > (isIOS() ? 44 : 4));
        const sum = $('#summary', appEl);
        if (sum) {
          const navBottom = nb.getBoundingClientRect().bottom;
          nb.classList.toggle('show-action', sum.getBoundingClientRect().bottom < navBottom + 8);
        }
        const lt = $('.large-title', appEl);
        if (lt && isIOS()) lt.style.transform = y < 0 ? `scale(${1 + Math.min(-y, 80) / 600})` : '';
      });
    }, { passive: true });
    wireSheetDrag();
  }

  function onDemo(k) {
    if (k === 'home') { goHome(); return; }
    if (k === 'ios' || k === 'android') { if (state.os !== k) switchOS(k); return; }
    if (k === 'offline') { setOffline(!state.offline, true); return; }
    if (k === 'timeout') { setScenario(state.scenario === 'timeout' ? 'success' : 'timeout'); return; }
    if (k === 'theme') { setTheme(state.theme === 'dark' ? 'light' : 'dark'); }
  }

  function syncDemoBar() {
    const set = (k, v) => { const b = $(`.demo-bar [data-demo="${k}"]`, root); if (b) b.setAttribute('aria-pressed', String(v)); };
    set('ios', isIOS()); set('android', !isIOS()); set('offline', state.offline); set('timeout', state.scenario === 'timeout');
    const t = $('.demo-bar [data-demo="theme"]', root);
    if (t) t.innerHTML = ic(state.theme === 'dark' ? 'sun' : 'moon', 16);
  }

  function setTheme(t) {
    state.theme = t; persist();
    appEl.dataset.theme = t;
    setThemeColor(); syncDemoBar();
    refreshTop();
  }
  function setScenario(s) {
    state.scenario = s; state.attempt = 1; syncDemoBar(); refreshTop();
    toast(s === 'timeout' ? 'Next PDF will time out (demo)' : 'Next PDF will succeed (demo)', { icon: s === 'timeout' ? 'clock' : 'check' });
  }
  function setOffline(v, notify) {
    state.offline = v;
    appEl.classList.toggle('offline', v);
    syncDemoBar();
    const rv = views.find((x) => x.name === 'review');
    if (rv) updateReviewOffline(rv);
    refreshSettings();
    if (notify) toast(v ? "You're offline" : "You're back online", { icon: v ? 'wifiOff' : 'check' });
    announce(v ? "You're offline" : "You're back online");
  }

  async function switchOS(os) {
    if (state.job) cancelJob();
    const wrap = isFull() ? appEl : $('.device-wrap');
    await anim(wrap, [{ opacity: 1, transform: wrap.style.transform || 'none' }, { opacity: 0, transform: `${wrap.style.transform || ''} scale(.96)` }], { duration: 220, easing: 'ease-in' });
    await launch(os, null);
  }
  function goHome() {
    if (state.job) cancelJob();
    try { const u = new URL(location.href); u.searchParams.delete('os'); history.replaceState({ d: 0 }, '', u); } catch {}
    nav.length = 0;
    renderLauncher();
  }

  // ───────────────────────── Click delegation ─────────────────────────
  function onClick(e) {
    const t = e.target.closest('[data-act],[data-acct],[data-tab],[data-preset],[data-pick],[data-day],[data-set]');
    if (!t || !appEl.contains(t)) return;
    if (t.dataset.acct) { switchAccount(t.dataset.acct); return; }
    if (t.dataset.tab) { onTab(+t.dataset.tab); return; }
    if (t.dataset.preset) { selectPreset(t.dataset.preset); return; }
    if (t.dataset.pick) { pickAccount(t.dataset.pick); return; }
    if (t.dataset.day) { pickDay(+t.dataset.day); return; }
    if (t.dataset.set) { onSetting(t.dataset.set, t.dataset.val); return; }
    const a = t.dataset.act;
    const fn = ACTIONS[a];
    if (fn) fn(t);
  }

  const ACTIONS = {
    export: () => { state.sheetAccount = state.account; openSheet('export'); },
    back: () => back(),
    cancel: () => closeAll(),
    changeAccount: () => pushView('account'),
    continue: () => onContinue(),
    toggleTable: () => { state.table = !state.table; const v = topView(); refreshView(v); animateBars(v.el); },
    changeDates: () => back(),
    generate: () => onGenerate(),
    cancelGen: () => confirmCancelGen(),
    sharePdf: () => sharePdf(),
    savePdf: () => { haptic(15); toast(D('PDF saved to Files', 'PDF saved to Downloads'), { icon: 'folder', action: D(null, 'Open') }); },
    done: () => { closeAll(); setTimeout(() => toast('PDF saved to Statements & documents', { icon: 'check' }), 260); },
    closeSheet: () => closeAll(),
    retry: () => { state.attempt++; replaceView('generating'); startJob(); },
    emailIt: () => confirmEmail(),
    support: () => toast('Opening chat with your PDF details', { icon: 'chat' }),
    customDone: () => customDone(),
    calPrev: () => moveMonth(-1),
    calNext: () => moveMonth(1),
    asyncDone: () => { closeAll(); schedulePush(); },
    getStatements: () => { state.preset = 'last_month'; const ex = views.find((v) => v.name === 'export'); if (ex) refreshView(ex); back(); },
    openFile: () => toast('Opening preview', { icon: 'doc' }),
  };

  function onTab(k) {
    if (k === 3) { openSheet('settings'); return; }
    if (k === 1) { pageScroll.scrollTo({ top: 0, behavior: reduceMotion() ? 'auto' : 'smooth' }); return; }
    const pill = $('.tab-pill', appEl);
    pill.style.transform = `translateX(${k * 100}%)`;
    setTimeout(() => { pill.style.transform = 'translateX(100%)'; }, 650);
    toast('Only Transactions is part of this prototype', { icon: 'info' });
  }

  function switchAccount(id) {
    if (id === state.account) return;
    state.account = id;
    const content = $('#content', appEl);
    const days = $$('.day, .summary', content);
    anim(content, [{ opacity: 1 }, { opacity: .4 }], { duration: 120, easing: 'ease-out' }).then(() => {
      renderPage();
      content.getAnimations().forEach((a) => a.cancel());
      $$('.summary, .day', content).forEach((el, i) => anim(el, [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 380, delay: i * 45, easing: 'cubic-bezier(.23,1,.32,1)' }).then(() => el.getAnimations().forEach((a) => a.cancel())));
    });
    void days;
    haptic(8);
  }

  // ───────────────────────── Sheet ─────────────────────────
  const views = [];
  let sheetBusy = false;
  const topView = () => views[views.length - 1];

  function sheetHeight() { return sheetEl.getBoundingClientRect().height || 800; }

  function openSheet(rootName) {
    if (appEl.classList.contains('sheet-open')) return;
    stackEl.innerHTML = '';
    views.length = 0;
    const v = makeView(rootName);
    stackEl.appendChild(v.el);
    views.push(v);
    sheetEl.style.transition = 'none';
    setDetent(rootName);
    void sheetEl.offsetHeight;
    sheetEl.style.transition = '';
    sheetEl.setAttribute('aria-label', v.title || 'Sheet');
    appEl.classList.add('sheet-open');
    $('.page', appEl).setAttribute('aria-hidden', 'true');
    $('.tabbar', appEl).setAttribute('aria-hidden', 'true');
    sheetEl.style.transform = 'translateY(0)';
    anim(sheetEl, [{ transform: 'translateY(100%)' }, { transform: 'translateY(0)' }], { duration: D(520, 450), easing: D('cubic-bezier(.32,.72,0,1)', 'cubic-bezier(.05,.7,.1,1)') })
      .then(() => sheetEl.getAnimations().forEach((a) => a.cancel()));
    staggerIn(v.el, 140);
    v.onEnter && v.onEnter();
    announce(`${v.title || ''}, sheet`);
    setTimeout(() => { const f = $('.vh-title', v.el); f && f.focus && f.focus({ preventScroll: true }); }, 450);
    pushNav((instant) => closeSheetInternal(instant));
  }

  async function closeSheetInternal() {
    if (!appEl.classList.contains('sheet-open')) return;
    const cur = new DOMMatrixReadOnly(getComputedStyle(sheetEl).transform).m42 || 0;
    sheetEl.getAnimations().forEach((a) => a.cancel());
    appEl.classList.remove('sheet-open', 'sheet-dragging');
    $('.page', appEl).style.transform = '';
    $('.page', appEl).setAttribute('aria-hidden', 'false');
    $('.tabbar', appEl).setAttribute('aria-hidden', 'false');
    sheetEl.style.visibility = 'visible';
    await anim(sheetEl, [{ transform: `translateY(${cur}px)` }, { transform: `translateY(${sheetHeight() + 40}px)` }], { duration: D(380, 260), easing: D('cubic-bezier(.32,.72,0,1)', 'cubic-bezier(.3,0,.8,.15)') });
    if (appEl.classList.contains('sheet-open')) return; // reopened meanwhile
    sheetEl.getAnimations().forEach((a) => a.cancel());
    sheetEl.style.transform = '';
    sheetEl.style.visibility = '';
    views.forEach((v) => v.onLeave && v.onLeave());
    stackEl.innerHTML = '';
    views.length = 0;
    const ex = $('.nb-action', appEl); (ex && $('.navbar', appEl).classList.contains('show-action') ? ex : $('.export-pill', appEl))?.focus({ preventScroll: true });
  }

  function wireSheetDrag() {
    let startY = 0, dy = 0, lastY = 0, lastT = 0, vel = 0, dragging = false, pid = null;
    const pageEl = $('.page', appEl);
    const onDown = (e) => {
      const h = e.target.closest('.grabber, .view-head');
      if (!h || e.target.closest('button, input, a')) return;
      if (!appEl.classList.contains('sheet-open') || sheetBusy) return;
      dragging = true; pid = e.pointerId; startY = lastY = e.clientY; lastT = performance.now(); dy = 0; vel = 0;
      sheetEl.getAnimations().forEach((a) => a.cancel());
      appEl.classList.add('sheet-dragging');
      try { sheetEl.setPointerCapture(pid); } catch {}
    };
    const onMove = (e) => {
      if (!dragging || e.pointerId !== pid) return;
      const raw = e.clientY - startY;
      dy = raw < 0 ? -Math.pow(-raw, .7) : raw;
      const now = performance.now();
      vel = (e.clientY - lastY) / Math.max(1, now - lastT);
      lastY = e.clientY; lastT = now;
      sheetEl.style.transform = `translateY(${dy}px)`;
      if (isIOS()) {
        const p = Math.max(0, Math.min(1, dy / sheetHeight()));
        pageEl.style.transform = `translateY(calc((var(--sb-h) - 6px) * ${1 - p})) scale(${.92 + .08 * p})`;
        pageEl.style.borderRadius = `${14 * (1 - p)}px`;
        $('.scrim', appEl).style.opacity = String(1 - p);
      }
    };
    const onUp = (e) => {
      if (!dragging || e.pointerId !== pid) return;
      dragging = false;
      appEl.classList.remove('sheet-dragging');
      pageEl.style.transform = ''; pageEl.style.borderRadius = '';
      $('.scrim', appEl).style.opacity = '';
      if (dy > 140 || vel > 0.6) { closeAll(); return; }
      anim(sheetEl, [{ transform: `translateY(${dy}px)` }, { transform: 'translateY(0)' }], { duration: 420, easing: 'cubic-bezier(.32,.72,0,1)' }).then(() => sheetEl.getAnimations().forEach((a) => a.cancel()));
      sheetEl.style.transform = 'translateY(0)';
    };
    sheetEl.addEventListener('pointerdown', onDown);
    sheetEl.addEventListener('pointermove', onMove);
    sheetEl.addEventListener('pointerup', onUp);
    sheetEl.addEventListener('pointercancel', onUp);
  }

  function staggerIn(el, delay = 0) {
    $$('[data-stagger] > *', el).forEach((c, i) => anim(c, [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: delay + i * 40, easing: 'cubic-bezier(.23,1,.32,1)' }).then(() => c.getAnimations().forEach((a) => a.cancel())));
  }

  // ───────────────────────── Views ─────────────────────────
  function head({ left, title, right }) {
    if (isIOS()) {
      // iOS 26: circular Liquid Glass buttons. Cancel = xmark, back = chevron, confirm = tinted checkmark.
      const gl = left === 'cancel' || left === 'close' ? `<button class="glass-btn" data-act="${left === 'cancel' ? 'cancel' : 'closeSheet'}" aria-label="${left === 'cancel' ? 'Cancel' : 'Close'}">${ic('x', 20, 2.2)}</button>`
        : left ? `<button class="glass-btn" data-act="back" aria-label="Back to ${left}">${ic('chevL', 22, 2.4)}</button>` : '';
      const gr = right ? `<button class="glass-btn prominent" data-act="${right.act}" aria-label="${right.label}" ${right.disabled ? 'disabled aria-disabled="true"' : ''}>${ic('check', 22, 2.6)}</button>` : '';
      return `<header class="view-head"><div class="vh-left">${gl}</div><div class="vh-title" tabindex="-1" role="heading" aria-level="2">${title || ''}</div><div class="vh-right">${gr}</div></header>`;
    }
    const l = left === 'cancel' ? (isIOS() ? `<button class="nav-btn" data-act="cancel">Cancel</button>` : '')
      : left === 'close' ? `<button class="nav-btn icon" data-act="${isIOS() ? 'closeSheet' : 'back'}" aria-label="Close">${ic('x', 22)}</button>`
      : left ? (isIOS() ? `<button class="nav-btn" data-act="back" aria-label="Back to ${left}">${ic('chevL', 22, 2.2)}<span>${left}</span></button>` : `<button class="nav-btn icon" data-act="back" aria-label="Back">${ic('arrowL', 24)}</button>`)
      : '';
    const r = right ? `<button class="nav-btn ${right.strong ? 'strong' : ''}" data-act="${right.act}" ${right.disabled ? 'disabled aria-disabled="true"' : ''}>${right.label}</button>` : '';
    return `<header class="view-head"><div class="vh-left">${l}</div><div class="vh-title" tabindex="-1" role="heading" aria-level="2">${title || ''}</div><div class="vh-right">${r}</div></header>`;
  }

  const VIEWS = {
    export: { title: 'Export transactions', render: renderExport },
    account: { title: 'Choose account', render: renderAccount },
    custom: { title: 'Custom range', render: renderCustom, onEnter: () => { setTimeout(() => wireDateInputs(), 0); } },
    review: { title: 'Review', render: renderReview, onEnter: () => animateBars(topView().el) },
    generating: { title: 'Creating your PDF', render: renderGenerating, terminal: true, centered: true },
    ready: { title: 'Your PDF is ready', render: renderReady, terminal: true, centered: true, onEnter: () => animateSuccess(topView().el) },
    error: { title: "We couldn't create your PDF", render: renderError, terminal: true, centered: true, onEnter: () => animateError(topView().el) },
    async: { title: "We're preparing your PDF", render: renderAsync, terminal: true, centered: true, onEnter: () => animateInfo(topView().el) },
    skeleton: { title: 'Preparing', render: renderSkeleton, terminal: true, centered: true },
    settings: { title: 'Prototype settings', render: renderSettings },
  };

  // iOS 26 detents: partial-height sheets float inset with concentric corners on glass;
  // full-height sheets attach to the screen edges and turn opaque.
  const FLOATING = new Set(['export', 'account', 'settings']);
  function setDetent(name) {
    const floating = isIOS() && FLOATING.has(name);
    sheetEl.classList.toggle('floating', floating);
    appEl.classList.toggle('sheet-large', !floating);
  }

  function makeView(name) {
    const def = VIEWS[name];
    const el = document.createElement('div');
    el.className = 'view' + (def.centered ? ' centered' : '');
    el.dataset.view = name;
    const v = { name, el, title: def.title, terminal: !!def.terminal, onEnter: def.onEnter ? () => def.onEnter() : null };
    el.innerHTML = def.render();
    el.addEventListener('scroll', onViewScroll, true);
    return v;
  }
  function onViewScroll(e) {
    if (!e.target.classList || !e.target.classList.contains('view-body')) return;
    e.target.closest('.view').classList.toggle('scrolled', e.target.scrollTop > 4);
  }
  function refreshView(v) {
    if (!v) return;
    const body = $('.view-body', v.el);
    const st = body ? body.scrollTop : 0;
    v.el.innerHTML = VIEWS[v.name].render();
    const nb = $('.view-body', v.el);
    if (nb) nb.scrollTop = st;
    if (v.name === 'custom') wireDateInputs();
  }
  function refreshTop() { const v = topView(); if (v && v.name !== 'generating') refreshView(v); }

  async function pushView(name) {
    if (sheetBusy) return;
    sheetBusy = true;
    const prev = topView();
    const v = makeView(name);
    stackEl.appendChild(v.el);
    views.push(v);
    pushNav((instant) => popViewInternal(instant));
    // The detent is set once when the sheet opens and stays put while navigating inside it,
    // like a NavigationStack in a sheet: a push is purely horizontal and never resizes the sheet
    // (resizing during the slide read as a diagonal bottom-to-top move).
    const wasFloating = sheetEl.classList.contains('floating');
    v.onEnter && v.onEnter();
    announce(v.title);
    if (reduceMotion()) {
      prev.el.style.visibility = 'hidden';
    } else if (isIOS()) {
      const glass = wasFloating && sheetEl.classList.contains('floating');
      await Promise.all([
        anim(v.el, [{ transform: 'translateX(100%)', opacity: glass ? 0 : 1 }, { transform: 'translateX(0)', opacity: 1 }], { duration: 480, easing: 'cubic-bezier(.32,.72,0,1)' }),
        anim(prev.el, [{ transform: 'translateX(0)', opacity: 1 }, { transform: 'translateX(-30%)', opacity: 0 }], { duration: 480, easing: 'cubic-bezier(.32,.72,0,1)' }),
      ]);
    } else {
      await Promise.all([
        // M3 shared axis X: outgoing fades out in the first 30%, incoming fades in after it, so they never overlap.
        anim(prev.el, [{ opacity: 1, transform: 'translateX(0)' }, { opacity: 0, transform: 'translateX(-9px)', offset: .3 }, { opacity: 0, transform: 'translateX(-30px)' }], { duration: 300, easing: 'cubic-bezier(.2,0,0,1)' }),
        anim(v.el, [{ opacity: 0, transform: 'translateX(30px)' }, { opacity: 0, transform: 'translateX(24px)', offset: .3 }, { opacity: 1, transform: 'translateX(0)' }], { duration: 300, easing: 'cubic-bezier(.2,0,0,1)' }),
      ]);
    }
    prev.el.style.visibility = 'hidden';
    prev.el.getAnimations().forEach((a) => a.cancel());
    v.el.getAnimations().forEach((a) => a.cancel());
    sheetEl.setAttribute('aria-label', v.title);
    setTimeout(() => $('.vh-title', v.el)?.focus({ preventScroll: true }), 30);
    sheetBusy = false;
  }

  async function popViewInternal(instant) {
    if (instant || views.length < 2) return;
    sheetBusy = true;
    const cur = views.pop();
    const prev = topView();
    prev.el.style.visibility = '';
    cur.onLeave && cur.onLeave();
    if (reduceMotion()) {
      // no motion
    } else if (isIOS()) {
      await Promise.all([
        anim(cur.el, [{ transform: 'translateX(0)', opacity: 1 }, { transform: 'translateX(100%)', opacity: 0 }], { duration: 420, easing: 'cubic-bezier(.32,.72,0,1)' }),
        anim(prev.el, [{ transform: 'translateX(-30%)', opacity: 0 }, { transform: 'translateX(0)', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.32,.72,0,1)' }),
      ]);
    } else {
      await Promise.all([
        anim(cur.el, [{ opacity: 1, transform: 'translateX(0)' }, { opacity: 0, transform: 'translateX(9px)', offset: .3 }, { opacity: 0, transform: 'translateX(30px)' }], { duration: 300, easing: 'cubic-bezier(.2,0,0,1)' }),
        anim(prev.el, [{ opacity: 0, transform: 'translateX(-30px)' }, { opacity: 0, offset: .3 }, { opacity: 1, transform: 'translateX(0)' }], { duration: 300, easing: 'cubic-bezier(.2,0,0,1)' }),
      ]);
    }
    cur.el.remove();
    prev.el.getAnimations().forEach((a) => a.cancel());
    sheetEl.setAttribute('aria-label', prev.title);
    if (prev.name === 'review') animateBars(prev.el);
    $('.vh-title', prev.el)?.focus({ preventScroll: true });
    sheetBusy = false;
  }

  async function replaceView(name) {
    const cur = topView();
    if (!cur) return;
    const v = makeView(name);
    stackEl.appendChild(v.el);
    views[views.length - 1] = v;
    cur.onLeave && cur.onLeave();
    sheetEl.setAttribute('aria-label', v.title);
    // Entry animations start before the first paint, so content never shows, hides and re-enters (no blink).
    v.onEnter && v.onEnter();
    anim(cur.el, [{ opacity: 1 }, { opacity: 0 }], { duration: 220, easing: 'ease-out' }).then(() => cur.el.remove());
    const fade = reduceMotion() ? null : v.el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: 'ease-out', fill: 'backwards' });
    if (fade) await fade.finished.catch(() => {});
    announce(v.title, name === 'error');
    setTimeout(() => $('.vh-title, h2', v.el)?.focus?.({ preventScroll: true }), 30);
  }

  // ── Export
  function presetRange(id) {
    if (id === 'custom') return state.custom ? { s: state.custom.s, e: state.custom.e } : null;
    const p = PRESETS.find((x) => x.id === id);
    return { s: p.s, e: p.e };
  }
  function renderExport() {
    const acc = ACCOUNTS[state.sheetAccount];
    const items = PRESETS.map((p) => {
      const on = state.preset === p.id;
      const sub = p.id === 'custom'
        ? (state.custom ? fmtRange(state.custom.s, state.custom.e) : 'Choose any dates, up to 24 months')
        : fmtRange(p.s, p.e);
      const lead = isIOS() ? '' : `<span class="radio" aria-hidden="true"></span>`;
      const trail = p.id === 'custom' && !on ? `<span class="chev">${ic('chevR', 18)}</span>` : (isIOS() ? `<span class="p-check">${ic('check', 22, 2.2)}</span>` : '');
      return `<button class="preset" role="radio" aria-checked="${on}" data-preset="${p.id}">${lead}
        <span class="p-main"><span class="p-title">${p.title}</span><span class="p-sub">${sub}${p.statement ? '<span class="badge official">Official statement</span>' : ''}</span></span>${trail}</button>`;
    }).join('');
    const r = presetRange(state.preset);
    const st = r && state.preset !== 'last_month' ? rangeStats(state.sheetAccount, r.s, r.e) : null;
    return `${head({ left: 'cancel', title: 'Export transactions' })}
      <div class="view-body">
        <div class="acct-line"><span>${acc.name} ••${acc.last4}</span><span aria-hidden="true">·</span><button class="link" data-act="changeAccount" aria-label="Change account, current ${acc.name} ending in ${acc.last4.split('').join(' ')}">Change</button></div>
        <div class="group-label" id="dr-label">Date range</div>
        <div class="presets" role="radiogroup" aria-labelledby="dr-label" data-stagger>${items}</div>
        <div class="live-summary ${st ? 'show' : ''}" aria-live="polite"><span>${st ? `${fmtRange(r.s, r.e)} · About ${st.txns.toLocaleString('en-US')} transactions` : ''}</span></div>
        <p class="footnote">Official statements cover full calendar months. Other ranges create a transaction history PDF. Pending transactions aren't included.</p>
      </div>
      <div class="view-foot"><button class="btn btn-primary" data-act="continue">Continue</button></div>`;
  }

  function selectPreset(id) {
    haptic(8);
    if (id === 'custom') {
      if (state.preset === 'custom' && state.custom) { pushView('custom'); return; }
      state.preset = 'custom';
      updateExportSelection();
      pushView('custom');
      return;
    }
    state.preset = id;
    updateExportSelection();
  }
  function updateExportSelection() {
    const v = views.find((x) => x.name === 'export');
    if (!v) return;
    $$('.preset', v.el).forEach((b) => b.setAttribute('aria-checked', String(b.dataset.preset === state.preset)));
    const r = presetRange(state.preset);
    const ls = $('.live-summary', v.el);
    const st = r && state.preset !== 'last_month' ? rangeStats(state.sheetAccount, r.s, r.e) : null;
    ls.classList.toggle('show', !!st);
    if (st) ls.firstElementChild.textContent = `${fmtRange(r.s, r.e)} · About ${st.txns.toLocaleString('en-US')} transactions`;
  }

  function onContinue() {
    if (state.preset === 'custom' && !state.custom) { pushView('custom'); return; }
    pushView('review');
  }

  // ── Choose account
  function renderAccount() {
    const row = (a) => `<button class="acct-row" role="radio" aria-checked="${state.sheetAccount === a.id}" data-pick="${a.id}">
      <span class="ic">${ic(a.id === 'personal' ? 'person' : 'building', 20)}</span>
      <span class="a-main"><span class="a-title">${a.name} ••${a.last4}</span><span class="a-sub">${a.id === 'business' ? 'Business Checking · ' : ''}${money(a.balance)}</span></span>
      ${isIOS() ? `<span class="p-check" style="color:var(--brand);opacity:${state.sheetAccount === a.id ? 1 : 0}">${ic('check', 22, 2.2)}</span>` : ''}</button>`;
    return `${head({ left: 'Export', title: 'Choose account' })}
      <div class="view-body" data-stagger>
        <div class="section-label">Personal</div>
        <div class="acct-list" role="radiogroup" aria-label="Personal">${row(ACCOUNTS.personal)}</div>
        <div class="section-label">Business</div>
        <div class="acct-list" role="radiogroup" aria-label="Business">${row(ACCOUNTS.business)}</div>
        <p class="footnote">Each PDF includes one account.</p>
      </div>`;
  }
  function pickAccount(id) {
    state.sheetAccount = id;
    haptic(8);
    refreshView(topView());
    const ex = views.find((x) => x.name === 'export');
    if (ex) refreshView(ex);
    setTimeout(() => back(), 220);
  }

  // ── Custom range
  let draft = null;
  function initDraft() {
    const c = state.custom;
    draft = { s: c ? c.s : null, e: c ? c.e : null, month: c ? new Date(c.e.getFullYear(), c.e.getMonth(), 1) : new Date(2026, 11, 1), focus: c ? 'end' : 'start', err: {}, dir: 0 };
  }
  function validateDraft() {
    const err = {};
    if (draft.s && draft.e) {
      if (draft.e < draft.s) err.e = 'End date must be on or after the start date.';
      else if (addMonths(draft.s, 24) < draft.e) err.e = 'Choose a range of 24 months or less.';
    }
    if (draft.s && draft.s > TODAY) err.s = "Date can't be after today (Dec 11, 2026).";
    if (draft.e && draft.e > TODAY) err.e = "Date can't be after today (Dec 11, 2026).";
    if (draft.s && draft.s < OPENED) err.s = 'Your history starts on Mar 14, 2022.';
    Object.assign(err, draft.fmt || {});
    draft.err = err;
    return !err.s && !err.e && draft.s && draft.e;
  }
  function renderCustom() {
    if (!draft) initDraft();
    const valid = validateDraft();
    const field = (k, label) => {
      const d = k === 's' ? draft.s : draft.e;
      const e = draft.err[k];
      return `<div class="date-field ${e ? 'error' : ''} ${draft.focus === (k === 's' ? 'start' : 'end') ? 'focus' : ''}" data-field="${k}">
        <label for="df-${k}">${label}</label>
        <div class="df"><input id="df-${k}" inputmode="numeric" autocomplete="off" enterkeyhint="next" placeholder="MM/DD/YYYY" maxlength="10" value="${draft.raw && draft.raw[k] != null ? draft.raw[k] : mdy(d)}" aria-invalid="${!!e}" ${e ? `aria-describedby="df-${k}-err"` : ''}>${ic('calendar', 18)}</div>
        ${e ? `<div class="err" id="df-${k}-err" role="alert">${ic('warn', 14, 2)}<span>${e}</span></div>` : `<div class="hint">MM/DD/YYYY</div>`}</div>`;
    };
    const y = draft.month.getFullYear(), m = draft.month.getMonth();
    const first = new Date(y, m, 1).getDay();
    const dim = daysIn(y, m);
    let cells = DOW.map((d) => `<span class="dow" aria-hidden="true">${d}</span>`).join('');
    for (let i = 0; i < first; i++) cells += '<span></span>';
    for (let d = 1; d <= dim; d++) {
      const date = new Date(y, m, d);
      const dis = date > TODAY || date < OPENED;
      const isS = sameDay(date, draft.s), isE = sameDay(date, draft.e);
      const inR = draft.s && draft.e && date > draft.s && date < draft.e;
      const cls = [isS ? 'start' : '', isE ? 'end' : '', inR ? 'in' : '', sameDay(date, TODAY) ? 'today' : '', isS && !draft.e ? 'end' : ''].join(' ');
      const label = `${date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}${sameDay(date, TODAY) ? ', today' : ''}${dis ? ', unavailable' : ''}${isS ? ', start date' : ''}${isE ? ', end date' : ''}`;
      cells += `<button class="cal-day ${cls}" data-day="${d}" ${dis ? 'disabled' : ''} aria-label="${label}" aria-pressed="${isS || isE}"><span>${d}</span></button>`;
    }
    const canPrev = new Date(y, m, 1) > OPENED;
    const canNext = new Date(y, m + 1, 1) <= TODAY;
    const sel = draft.s && draft.e && valid ? `${fmtRange(draft.s, draft.e)} · ${dayDiff(draft.s, draft.e) + 1 > 62 ? Math.round((dayDiff(draft.s, draft.e) + 1) / 30.44) + ' months' : (dayDiff(draft.s, draft.e) + 1) + ' days'}` : (draft.s ? 'Now select an end date' : 'Select a start date');
    const tooLong = draft.err.e && /24 months/.test(draft.err.e);
    return `${head(isIOS() ? { left: 'Export', title: 'Custom range', right: { label: 'Done', act: 'customDone', strong: true, disabled: !valid } } : { left: 'close', title: 'Select dates', right: { label: 'Save', act: 'customDone', disabled: !valid } })}
      <div class="view-body">
        <div class="date-fields">${field('s', 'Start date')}${field('e', 'End date')}</div>
        <div class="collapse ${tooLong ? 'open' : ''}"><div><div class="alert info">${ic('info', 18)}<span>Need more? Create one PDF per period, or find yearly statements in Statements &amp; documents.</span></div></div></div>
        <div class="card cal">
          ${isIOS() ? '' : `<div class="cal-sel"><small>Select dates</small><b aria-live="polite">${sel}</b></div>`}
          <div class="cal-nav"><span class="m" aria-live="polite">${MONTHS_LONG[m]} ${y}</span><span class="arrows">
            <button data-act="calPrev" aria-label="Previous month" ${canPrev ? '' : 'disabled'}>${ic('chevL', 20, 2)}</button>
            <button data-act="calNext" aria-label="Next month" ${canNext ? '' : 'disabled'}>${ic('chevR', 20, 2)}</button></span></div>
          <div class="cal-grid ${draft.dir < 0 ? 'slide-r' : draft.dir > 0 ? 'slide-l' : ''}">${cells}</div>
        </div>
        ${isIOS() ? `<p class="cal-help" aria-live="polite" style="color:var(--text);font-weight:500">${sel}</p>` : ''}
        <p class="cal-help">Up to 24 months. History available from Mar 14, 2022.</p>
      </div>`;
  }
  function rerenderCustom() { draft.dir = draft.dir || 0; const v = views.find((x) => x.name === 'custom'); if (v) refreshView(v); draft.dir = 0; }
  function moveMonth(n) { draft.month = new Date(draft.month.getFullYear(), draft.month.getMonth() + n, 1); draft.dir = n; draft.raw = null; rerenderCustom(); }
  function pickDay(d) {
    const date = new Date(draft.month.getFullYear(), draft.month.getMonth(), d);
    draft.raw = null; draft.fmt = null;
    if (!draft.s || draft.e || date < draft.s) { draft.s = date; draft.e = null; draft.focus = 'end'; }
    else { draft.e = date; draft.focus = 'end'; }
    haptic(6);
    rerenderCustom();
    validateDraft();
    announce(draft.e ? `Range selected, ${fmtRange(draft.s, draft.e)}` : `Start date ${dmy(draft.s)}. Select an end date.`);
  }
  function wireDateInputs() {
    const v = views.find((x) => x.name === 'custom');
    if (!v) return;
    $$('.date-field input', v.el).forEach((inp) => {
      const k = inp.closest('.date-field').dataset.field;
      inp.addEventListener('focus', () => { draft.focus = k === 's' ? 'start' : 'end'; $$('.date-field', v.el).forEach((f) => f.classList.toggle('focus', f.dataset.field === k)); });
      inp.addEventListener('input', () => {
        let digits = inp.value.replace(/\D/g, '').slice(0, 8);
        let out = digits;
        if (digits.length > 4) out = `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
        else if (digits.length > 2) out = `${digits.slice(0, 2)}/${digits.slice(2)}`;
        inp.value = out;
        draft.raw = Object.assign({}, draft.raw, { [k]: out });
        // Update Done / Save while typing, without re-rendering (keeps focus and caret).
        if (draft.fmt) delete draft.fmt[k];
        draft[k] = digits.length === 8 ? parseMDY(out) : null;
        syncCustomConfirm(v);
      });
      inp.addEventListener('blur', (e) => {
        // If focus is moving to the other date field, keep it there after the re-render.
        const to = e.relatedTarget && e.relatedTarget.closest ? e.relatedTarget.closest('.date-field') : null;
        commitInput(k, inp.value);
        const nv = views.find((x) => x.name === 'custom');
        const next = to && nv ? $(`#df-${to.dataset.field}`, nv.el) : null;
        if (next) next.focus({ preventScroll: true });
      });
      inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') inp.blur(); });
    });
  }
  function syncCustomConfirm(v) {
    const ok = !!validateDraft();
    const btn = $('[data-act="customDone"]', v.el);
    if (btn) { btn.disabled = !ok; if (ok) btn.removeAttribute('aria-disabled'); else btn.setAttribute('aria-disabled', 'true'); }
  }
  function commitInput(k, val) {
    draft.fmt = Object.assign({}, draft.fmt);
    delete draft.fmt[k];
    if (!val) { draft[k] = null; draft.raw = null; rerenderCustom(); return; }
    const d = parseMDY(val);
    if (!d) { draft.fmt[k] = 'Enter a date as MM/DD/YYYY.'; draft.raw = Object.assign({}, draft.raw, { [k]: val }); rerenderCustom(); return; }
    draft[k] = d;
    draft.raw = null;
    draft.month = new Date(d.getFullYear(), d.getMonth(), 1);
    rerenderCustom();
    if (draft.err[k]) announce(`Error: ${draft.err[k]}`, true);
  }
  function customDone() {
    if (!validateDraft()) { rerenderCustom(); return; }
    state.custom = { s: draft.s, e: draft.e };
    state.preset = 'custom';
    const ex = views.find((x) => x.name === 'export');
    if (ex) refreshView(ex);
    haptic(10);
    back();
  }

  // ── Review
  function currentSelection() {
    const r = presetRange(state.preset);
    const statement = state.preset === 'last_month';
    const acc = ACCOUNTS[state.sheetAccount];
    const st = rangeStats(acc.id, r.s, r.e);
    const rangeTo = fmtRange(r.s, r.e, ' to ');
    const file = statement ? `Nimbus Statement - ${acc.short} - Nov 2026.pdf` : `Nimbus Transactions - ${acc.short} - ${rangeTo}.pdf`;
    const pages = statement ? acc.statement.pages : st.pages;
    const kb = statement ? acc.statement.kb : st.kb;
    const big = !statement && dayDiff(r.s, r.e) > 366;
    return { r, statement, acc, st, file, pages, kb, empty: !statement && st.txns === 0, big };
  }

  function renderChart(sel) {
    const months = chartMonths(sel.acc.id, sel.r.s, sel.r.e);
    const max = Math.max(...months.map((m) => m.value), 1);
    const desc = months.map((m) => `${m.long} ${money(m.value)}`).join('. ');
    if (state.table) {
      return `<table class="data-table"><caption class="sr-only">Spending by month</caption><thead><tr><th scope="col">Month</th><th scope="col">Spent</th></tr></thead><tbody>
        ${months.map((m) => `<tr class="${m.on ? 'on' : ''}"><td>${m.long}</td><td>${money(m.value)}</td></tr>`).join('')}</tbody></table>`;
    }
    return `<div class="bars" role="img" aria-label="Spending by month, bar chart. ${desc}.">
      ${months.map((m) => `<div class="bar ${m.on ? 'on' : ''}"><span class="b-val">${m.value ? kfmt(m.value) : '$0'}</span><span class="b-col" style="height:${Math.max(6, (m.value / max) * 100).toFixed(1)}px"></span><span class="b-lbl">${m.label}</span></div>`).join('')}</div>`;
  }

  function renderReview() {
    const sel = currentSelection();
    const { r, statement, acc, st, file, pages, empty } = sel;
    const headHtml = head({ left: 'Export', title: 'Review' });
    const top = `<div class="review-head"><div><div class="rh-acct">${acc.name} ••${acc.last4}</div><div class="rh-range">${statement ? 'November 2026 statement' : fmtRange(r.s, r.e)}</div></div><button class="link" data-act="back">Change</button></div>`;
    if (empty) {
      return `${headHtml}<div class="view-body">${top}
        <div class="card empty" role="status"><div class="e-ic">${ic('calendar', 28)}</div><h3>No transactions in this range</h3>
        <p>${fmtRange(r.s, r.e)} has no posted transactions. You can still create a PDF that shows your balance, or pick different dates.</p></div>
        <div class="card kv" style="margin-top:8px"><div class="kv-row"><span class="k">Transactions</span><span class="v">0</span></div></div>
        </div>
        <div class="view-foot"><button class="btn btn-primary" data-act="changeDates">Change dates</button><button class="btn btn-secondary" data-act="generate" ${state.offline ? 'disabled' : ''}>Create PDF anyway</button></div>`;
    }
    const s = acc.statement;
    const chartLabel = statement ? 'Closing balance · Nov 30' : `Total spent · ${fmtRange(r.s, r.e).replace(/, \d{4}$/, '')}`;
    const total = statement ? s.closing : st.spent;
    const rows = statement
      ? [['Opening balance', money(s.opening), 'amount'], ['Money in', money(s.moneyIn, true), 'amount'], ['Money out', money(-s.moneyOut, true), 'amount'], ['Transactions', s.txns]]
      : [['Transactions', st.txns.toLocaleString('en-US')], ['Money in', money(st.moneyIn, true), 'amount'], ['Money out', money(-st.spent, true), 'amount']];
    return `${headHtml}
      <div class="view-body">${top}
        <section class="card chart-card" aria-label="Spending summary"><div class="cc-label">${chartLabel}</div><div class="cc-total">${money(total)}</div>${statement ? '<div class="cc-sub">Spending by month</div>' : ''}${renderChart(sel)}</section>
        <button class="link toggle-link" data-act="toggleTable" aria-pressed="${state.table}">${state.table ? 'Show as chart' : 'Show as table'}</button>
        <div class="card kv">${rows.map(([k, v, c]) => `<div class="kv-row"><span class="k">${k}</span><span class="v ${c || ''}">${v}</span></div>`).join('')}
          <div class="kv-row file"><span class="k">File</span><div class="v">${esc(file)}</div></div>
          <div class="kv-row"><span class="k">Format</span><span class="v">PDF · about ${pages} pages</span></div></div>
        ${!statement && acc.id === 'personal' && r.e >= TODAY ? `<div class="alert info">${ic('info', 18)}<span>1 pending transaction isn't included. It'll appear once it posts.</span></div>` : ''}
        ${!statement ? `<div class="alert info">${ic('doc', 18)}<span>This is a transaction history, not an official statement. Applying for a loan? Lenders usually ask for monthly statements.<br><button class="link" data-act="getStatements">Get statements</button></span></div>` : ''}
        <div class="collapse offline-alert ${state.offline ? 'open' : ''}"><div><div class="alert warning" role="status">${ic('wifiOff', 18)}<span>You're offline. Connect to Wi-Fi or cellular data to create your PDF.</span></div></div></div>
      </div>
      <div class="view-foot"><button class="btn btn-primary" data-act="generate" ${state.offline ? 'disabled aria-disabled="true"' : ''}>${statement ? 'Get statement' : 'Generate PDF'}</button>
        <p class="foot-note">${state.offline ? 'Unavailable while offline.' : "We'll ask you to confirm it's you."}</p></div>`;
  }
  function updateReviewOffline(v) {
    const al = $('.offline-alert', v.el);
    if (al) al.classList.toggle('open', state.offline);
    $$('.view-foot [data-act="generate"]', v.el).forEach((b) => { b.disabled = state.offline; b.setAttribute('aria-disabled', String(state.offline)); });
    const fn = $('.view-foot .foot-note', v.el);
    if (fn) fn.textContent = state.offline ? 'Unavailable while offline.' : "We'll ask you to confirm it's you.";
  }
  function animateBars(el) {
    $$('.b-col', el).forEach((b, i) => anim(b, [{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }], { duration: 600, delay: 120 + i * 55, easing: 'cubic-bezier(.34,1.3,.64,1)' }));
    $$('.b-val', el).forEach((b, i) => anim(b, [{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 300, delay: 380 + i * 55, easing: 'ease-out' }));
  }

  // ── Generate → biometric → generating / ready / async
  async function onGenerate() {
    if (state.offline) return;
    const ok = await biometric();
    if (!ok) { toast('Verification canceled. Your selection is saved.', { icon: 'info' }); return; }
    const sel = currentSelection();
    // Statements already exist: no generation, so a short skeleton bridges biometrics and the result.
    if (sel.statement) { await showResult('ready'); return; }
    if (sel.big) { replaceView('async'); return; }
    replaceView('generating');
    startJob();
  }

  function biometric() {
    return new Promise((resolve) => {
      overlayEl.innerHTML = '';
      let done = false;
      const finish = async (ok) => {
        if (done) return; done = true;
        overlayClose = null;
        await (ok ? (isIOS() ? iosSuccess() : androidSuccess()) : null);
        await hide();
        overlayEl.innerHTML = '';
        resolve(ok);
      };
      let hide;
      if (isIOS()) {
        overlayEl.innerHTML = `<div class="faceid" role="alert" aria-label="Face ID. Confirm it's you to create your PDF."><div class="glyph"><span class="g-face">${FACE_GLYPH}</span><span class="g-check" style="opacity:0">${FACE_CHECK}</span></div><span class="fid-label">Face ID</span></div>`;
        const hud = $('.faceid', overlayEl);
        $$('.glyph svg', hud).forEach((s) => { s.style.position = 'absolute'; s.style.inset = '0'; });
        anim(hud, [{ opacity: 0, transform: 'scale(.86)' }, { opacity: 1, transform: 'scale(1)' }], { duration: 280, easing: 'cubic-bezier(.23,1,.32,1)' });
        const corners = $('.fg-corners', hud);
        corners.style.transformOrigin = '32px 32px';
        const scan = reduceMotion() ? null : corners.animate([{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(.9)', opacity: .7 }, { transform: 'scale(1)', opacity: 1 }], { duration: 620, iterations: Infinity, easing: 'ease-in-out' });
        const face = $('.fg-face', hud);
        const blink = reduceMotion() ? null : face.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-3px)' }, { transform: 'translateX(3px)' }, { transform: 'translateX(0)' }], { duration: 900, iterations: Infinity, easing: 'ease-in-out' });
        var iosSuccess = async () => {
          scan && scan.cancel(); blink && blink.cancel();
          const g = $('.g-face', hud), c = $('.g-check', hud);
          anim(g, [{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(.7)' }], { duration: 200, easing: 'ease-in' });
          c.style.opacity = '1';
          await anim($('.fc', c), [{ strokeDashoffset: 44 }, { strokeDashoffset: 0 }], { duration: 320, delay: 120, easing: 'cubic-bezier(.65,0,.35,1)' });
          await wait(420);
        };
        hide = () => anim(hud, [{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(.92)' }], { duration: 220, easing: 'ease-in' });
        setTimeout(() => finish(true), reduceMotion() ? 300 : 1400);
        overlayClose = () => finish(false);
      } else {
        const acc = ACCOUNTS[state.sheetAccount];
        overlayEl.innerHTML = `<div class="ov-scrim"></div><div class="bio-sheet" role="dialog" aria-modal="true" aria-labelledby="bio-t">
          <h3 id="bio-t">Confirm it's you</h3><div class="bio-sub">Create PDF for ${acc.name} ••${acc.last4}</div>
          <button class="fp-btn" aria-label="Fingerprint sensor. Tap to confirm"><span class="ring"></span><span class="fp-ic">${ic('fingerprint', 44, 1.6)}</span></button>
          <div class="bio-hint" aria-live="polite">Touch the fingerprint sensor</div>
          <div class="bio-actions"><button class="use-pin">Use PIN</button><button class="bio-cancel">Cancel</button></div></div>`;
        const scrim = $('.ov-scrim', overlayEl), sh = $('.bio-sheet', overlayEl), fp = $('.fp-btn', overlayEl);
        anim(scrim, [{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: 'ease-out' });
        anim(sh, [{ transform: 'translateY(100%)' }, { transform: 'translateY(0)' }], { duration: 420, easing: 'cubic-bezier(.05,.7,.1,1)' });
        var androidSuccess = async () => {
          haptic([18, 40, 18]);
          fp.classList.add('ok');
          const icn = $('.fp-ic', fp);
          await anim(icn, [{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(.5)', opacity: 0 }], { duration: 160, easing: 'ease-in' });
          icn.innerHTML = `<svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" style="stroke-dasharray:24;stroke-dashoffset:24"/></svg>`;
          anim(icn, [{ transform: 'scale(.5)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.34,1.56,.64,1)' });
          anim($('path', icn), [{ strokeDashoffset: 24 }, { strokeDashoffset: 0 }], { duration: 300, delay: 80, easing: 'cubic-bezier(.65,0,.35,1)' });
          const h = $('.bio-hint', overlayEl); h.textContent = 'Fingerprint recognized'; h.classList.add('ok');
          await wait(650);
        };
        hide = () => Promise.all([
          anim(scrim, [{ opacity: 1 }, { opacity: 0 }], { duration: 220, easing: 'ease-in' }),
          anim(sh, [{ transform: 'translateY(0)' }, { transform: 'translateY(100%)' }], { duration: 240, easing: 'cubic-bezier(.3,0,.8,.15)' }),
        ]);
        fp.addEventListener('click', () => finish(true));
        $('.use-pin', overlayEl).addEventListener('click', () => finish(true));
        $('.bio-cancel', overlayEl).addEventListener('click', () => finish(false));
        scrim.addEventListener('click', () => finish(false));
        overlayClose = () => finish(false);
        setTimeout(() => !done && fp.focus({ preventScroll: true }), 400);
        setTimeout(() => { if (!done) { const h = $('.bio-hint', overlayEl); if (h) { anim(h, [{ transform: 'translateX(0)' }, { transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'translateX(0)' }], { duration: 300 }); } } }, 3500);
      }
    });
  }

  // ── Job (continues if the sheet is closed)
  function startJob() {
    cancelJob();
    const sel = currentSelection();
    const willFail = state.scenario === 'timeout' && state.attempt === 1;
    const steps = willFail ? [8, 27, 49, 49, 49, 49] : [8, 27, 49, 72, 91, 100];
    const job = { sel, pct: 0, status: 'running', timers: [] };
    state.job = job;
    steps.forEach((p, i) => job.timers.push(setTimeout(() => { job.pct = p; updateGen(); }, 250 + i * 520)));
    job.timers.push(setTimeout(() => {
      job.status = willFail ? 'failed' : 'done';
      const top = topView();
      const visible = appEl.classList.contains('sheet-open') && top && top.name === 'generating';
      if (visible) showResult(willFail ? 'error' : 'ready');
      else toast(willFail ? "We couldn't create your PDF" : 'Your PDF is ready', { icon: willFail ? 'warn' : 'check', action: 'View', onAction: () => openSheetAt(willFail ? 'error' : 'ready') });
      if (!willFail) haptic([20, 50, 20]); else haptic([60, 40, 60]);
    }, 250 + steps.length * 520 + (willFail ? 900 : 150)));
  }
  // Progress → skeleton → result: the skeleton covers the hand-off so the result never blinks in.
  async function showResult(name) {
    await replaceView('skeleton');
    await wait(reduceMotion() ? 150 : 650);
    if (!views.length || topView().name !== 'skeleton') return;
    replaceView(name);
  }
  function cancelJob() { if (state.job) { state.job.timers.forEach(clearTimeout); state.job = null; } }
  function openSheetAt(name) {
    if (appEl.classList.contains('sheet-open')) { replaceView(name); return; }
    openSheet(name);
  }
  function genStep(pct, sel) {
    if (pct < 30) return `Gathering ${sel.st.txns.toLocaleString('en-US')} transactions…`;
    if (pct < 75) return 'Building monthly summary…';
    if (pct < 100) return `Formatting ${sel.pages} pages…`;
    return 'Done';
  }
  function renderGenerating() {
    const sel = state.job ? state.job.sel : currentSelection();
    const pct = state.job ? state.job.pct : 0;
    return `${head({ title: '' })}
      <div class="view-body"><div class="result">
        <div class="doc-ic">${ic('doc', 32)}</div>
        <h2 tabindex="-1">Creating your PDF…</h2>
        <div class="progress" role="progressbar" aria-label="Creating your PDF" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><div class="pct">${pct}%</div><div class="track"><div class="fill" style="transform:scaleX(${pct / 100})"></div></div></div>
        <div class="gen-step" aria-live="polite">${genStep(pct, sel)}</div>
        <div class="gen-meta">${fmtRange(sel.r.s, sel.r.e)} · ${sel.st.txns.toLocaleString('en-US')} transactions</div>
        <p class="footnote" style="text-align:center;max-width:300px;margin:14px auto 0">This usually takes a few seconds. You can close this screen and we'll notify you when it's ready.</p>
      </div></div>
      <div class="view-foot"><button class="btn btn-secondary" data-act="cancelGen">Cancel</button></div>`;
  }
  function updateGen() {
    const v = views.find((x) => x.name === 'generating');
    if (!v || !state.job) return;
    const pct = state.job.pct;
    const pb = $('.progress', v.el); pb.setAttribute('aria-valuenow', pct);
    $('.pct', v.el).textContent = `${pct}%`;
    $('.fill', v.el).style.transform = `scaleX(${pct / 100})`;
    const step = $('.gen-step', v.el);
    const txt = genStep(pct, state.job.sel);
    if (step.textContent !== txt) {
      anim(step, [{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'ease-out' });
      step.textContent = txt;
    }
    anim($('.doc-ic', v.el), [{ transform: 'scale(1)' }, { transform: 'scale(1.06)' }, { transform: 'scale(1)' }], { duration: 400, easing: 'ease-in-out' });
  }

  function statusIcon(kind) {
    const glyph = kind === 'success' ? '<path class="draw" style="--len:30" d="m11 21 6.5 6.5L29 14"/>'
      : kind === 'error' ? '<path class="draw" style="--len:12" d="M20 11v10"/><path class="draw dot" style="--len:2" d="M20 28.5v.5"/>'
      : '<path class="draw" style="--len:48" d="M13 25.5h14l-1.6-2.4V18a5.4 5.4 0 0 0-10.8 0v5.1z"/><path class="draw" style="--len:8" d="M17.6 28.6a2.6 2.6 0 0 0 4.8 0"/>';
    return `<div class="status-ic ${kind}" aria-hidden="true"><span class="halo"></span><span class="core"><svg width="40" height="40" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">${glyph}</svg></span></div>`;
  }
  async function animateStatus(el, kind) {
    const si = $('.status-ic', el);
    if (!si) return;
    const core = $('.core', si), halo = $('.halo', si);
    const draws = $$('.draw', si);
    if (reduceMotion()) { draws.forEach((d) => (d.style.strokeDashoffset = 0)); return; }
    anim(core, [{ transform: 'scale(0)', opacity: 0 }, { transform: 'scale(1.12)', opacity: 1, offset: .6 }, { transform: 'scale(1)' }], { duration: 560, easing: 'cubic-bezier(.23,1,.32,1)' });
    anim(halo, [{ transform: 'scale(.6)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: 600, delay: 120, easing: 'cubic-bezier(.23,1,.32,1)' }).then(() => { if (kind !== 'error') halo.classList.add('loop'); });
    let d = 300;
    for (const p of draws) {
      const len = parseFloat(getComputedStyle(p).getPropertyValue('--len')) || 30;
      anim(p, [{ strokeDashoffset: len }, { strokeDashoffset: 0 }], { duration: 340, delay: d, easing: 'cubic-bezier(.65,0,.35,1)' });
      d += 200;
    }
    if (kind === 'error') setTimeout(() => anim(core, [{ transform: 'translateX(0)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(5px)' }, { transform: 'translateX(-3px)' }, { transform: 'translateX(0)' }], { duration: 420, easing: 'ease-in-out' }), 720);
    const items = $$('.result > :not(.status-ic), .view-foot > *', el);
    items.forEach((it, i) => anim(it, [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: 260 + i * 60, easing: 'cubic-bezier(.23,1,.32,1)' }).then(() => it.getAnimations().forEach((a) => a.cancel())));
  }
  const animateSuccess = (el) => animateStatus(el, 'success');
  const animateError = (el) => animateStatus(el, 'error');
  const animateInfo = (el) => animateStatus(el, 'info');

  function fileCard(sel, pending) {
    return `<button class="card file-card" data-act="openFile" aria-label="PDF, ${sel.statement ? 'Nimbus statement' : 'Nimbus transactions'}, ${sel.acc.name} ending ${sel.acc.last4.split('').join(' ')}, ${sel.statement ? 'November 2026' : fmtRange(sel.r.s, sel.r.e)}${pending ? ', preparing' : `, ${sel.pages} pages, ${sel.kb} kilobytes`}">
      <span class="f-ic">${ic('doc', 22)}</span><span style="flex:1;min-width:0"><span class="f-name" style="display:block">${esc(sel.file)}</span>
      <span class="f-range" style="display:block">${sel.statement ? 'Nov 1 – Nov 30, 2026' : fmtRange(sel.r.s, sel.r.e)}</span>
      ${pending ? '<span class="progress" style="display:block;margin:10px 0 0"><span class="track" style="display:block"><span class="indet" style="display:block"></span></span></span>' : `<span class="f-meta" style="display:block">${sel.pages} pages · ${sel.kb} KB</span>`}</span></button>`;
  }
  function renderSkeleton() {
    return `${head({ title: '' })}
      <div class="view-body" aria-busy="true" aria-label="Loading"><div class="result skel-wrap">
        <span class="skel skel-circle"></span>
        <span class="skel skel-line" style="width:62%;height:22px;margin-top:24px"></span>
        <span class="skel skel-line" style="width:78%;margin-top:14px"></span>
        <span class="skel skel-line" style="width:48%;margin-top:8px"></span>
        <span class="skel skel-card"></span>
      </div></div>
      <div class="view-foot"><span class="skel skel-btn"></span><span class="skel skel-btn" style="margin-top:10px;opacity:.6"></span></div>`;
  }
  function renderReady() {
    cancelJob();
    const sel = currentSelection();
    return `${head({ title: '' })}
      <div class="view-body"><div class="result">
        ${statusIcon('success')}
        <h2 tabindex="-1">Your PDF is ready</h2>
        <p>Saved to Statements &amp; documents for 30 days.</p>
        ${fileCard(sel)}
      </div></div>
      <div class="view-foot">
        <button class="btn btn-primary" data-act="sharePdf">${ic(D('share', 'shareA'), 20, 2)} Share PDF</button>
        <button class="btn btn-secondary" data-act="savePdf">${ic('folder', 20, 1.9)} ${D('Save to Files', 'Save to Downloads')}</button>
        <button class="btn btn-tertiary" data-act="done">Done</button>
        <p class="foot-note" style="margin-top:2px">Only share this file with people you trust. It includes your account details.</p>
      </div>`;
  }
  function renderError() {
    const sel = currentSelection();
    return `${head({ title: '' })}
      <div class="view-body"><div class="result">
        ${statusIcon('error')}
        <h2 tabindex="-1">This is taking longer than usual</h2>
        <p>We couldn't finish your PDF in time. Your selection is saved: ${sel.acc.name} ••${sel.acc.last4}, ${fmtRange(sel.r.s, sel.r.e)}.</p>
        <p class="footnote" style="text-align:center;font-family:var(--font-mono);font-size:11px;letter-spacing:.06em">REFERENCE: EXP-7F3K2</p>
      </div></div>
      <div class="view-foot">
        <button class="btn btn-primary" data-act="retry">Try again</button>
        <button class="btn btn-secondary" data-act="emailIt">${ic('mail', 20, 1.9)} Email it to me</button>
        <button class="btn btn-tertiary" data-act="support">Contact support</button>
      </div>`;
  }
  function renderAsync() {
    const sel = currentSelection();
    return `${head({ title: '' })}
      <div class="view-body"><div class="result">
        ${statusIcon('info')}
        <h2 tabindex="-1">We're preparing your PDF</h2>
        <p>Large date ranges take a few minutes. We'll send you a notification when it's ready. You'll also find it in Statements &amp; documents for 30 days.</p>
        ${fileCard(sel, true)}
      </div></div>
      <div class="view-foot"><button class="btn btn-primary" data-act="asyncDone">Done</button></div>`;
  }

  // ── Dialogs (iOS action sheet / M3 AlertDialog)
  function dialog({ title, message, actions }) {
    return new Promise((resolve) => {
      let done = false;
      if (isIOS()) {
        overlayEl.innerHTML = `<div class="ov-scrim"></div><div class="action-sheet" role="alertdialog" aria-modal="true" aria-label="${esc(title)}">
          <div class="as-group"><div class="as-head"><b>${title}</b>${message || ''}</div>
          ${actions.filter((a) => a.role !== 'cancel').map((a, i) => `<button data-i="${i}" class="${a.role === 'destructive' ? 'destructive' : ''} ${a.bold ? 'bold' : ''}">${a.label}</button>`).join('')}</div>
          <div class="as-group cancel"><button data-cancel>${(actions.find((a) => a.role === 'cancel') || { label: 'Cancel' }).label}</button></div></div>`;
      } else {
        overlayEl.innerHTML = `<div class="ov-scrim"></div><div class="m3-dialog" role="alertdialog" aria-modal="true" aria-labelledby="dlg-t"><h3 id="dlg-t">${title}</h3>${message ? `<p>${message}</p>` : ''}
          <div class="acts">${actions.slice().reverse().map((a) => `<button ${a.role === 'cancel' ? 'data-cancel' : `data-i="${actions.filter((x) => x.role !== 'cancel').indexOf(a)}"`}>${a.label}</button>`).join('')}</div></div>`;
      }
      const scrim = $('.ov-scrim', overlayEl), box = overlayEl.lastElementChild;
      anim(scrim, [{ opacity: 0 }, { opacity: 1 }], { duration: 250, easing: 'ease-out' });
      if (isIOS()) anim(box, [{ transform: 'translateY(110%)' }, { transform: 'translateY(0)' }], { duration: 420, easing: 'cubic-bezier(.32,.72,0,1)' });
      else anim(box, [{ opacity: 0, transform: 'translate(-50%,-50%) scale(.9)' }, { opacity: 1, transform: 'translate(-50%,-50%) scale(1)' }], { duration: 300, easing: 'cubic-bezier(.05,.7,.1,1)' });
      const close = async (val) => {
        if (done) return; done = true; overlayClose = null;
        await Promise.all([
          anim(scrim, [{ opacity: 1 }, { opacity: 0 }], { duration: 200 }),
          isIOS() ? anim(box, [{ transform: 'translateY(0)' }, { transform: 'translateY(110%)' }], { duration: 280, easing: 'cubic-bezier(.32,.72,0,1)' })
            : anim(box, [{ opacity: 1 }, { opacity: 0 }], { duration: 150 }),
        ]);
        overlayEl.innerHTML = '';
        resolve(val);
      };
      const real = actions.filter((a) => a.role !== 'cancel');
      $$('[data-i]', overlayEl).forEach((b) => b.addEventListener('click', () => close(real[+b.dataset.i].value)));
      $$('[data-cancel]', overlayEl).forEach((b) => b.addEventListener('click', () => close(null)));
      scrim.addEventListener('click', () => close(null));
      overlayClose = () => close(null);
      setTimeout(() => $('button', box)?.focus({ preventScroll: true }), 300);
    });
  }
  async function confirmCancelGen() {
    const v = await dialog({ title: 'Stop creating this PDF?', message: isIOS() ? 'Your selection stays saved.' : 'Your selection stays saved, so you can create it later.', actions: [{ label: 'Stop', role: 'destructive', value: 'stop' }, { label: 'Keep going', role: 'cancel' }] });
    if (v === 'stop') { cancelJob(); closeAll(); setTimeout(() => toast('PDF stopped. Your selection is saved.', { icon: 'info' }), 300); }
  }
  async function confirmEmail() {
    const v = await dialog({ title: 'Email your PDF?', message: "We'll send a secure, password-protected link to j•••@gmail.com. The link expires in 7 days.", actions: [{ label: 'Send email', value: 'send', bold: true }, { label: 'Cancel', role: 'cancel' }] });
    if (v === 'send') { haptic(15); closeAll(); setTimeout(() => toast('Email on its way', { icon: 'mail' }), 300); }
  }

  // ── Share
  function makePdf(sel) {
    const ascii = (s) => s.replace(/[–—−]/g, '-').replace(/[•]/g, '*').replace(/[^\x20-\x7E]/g, '').replace(/([()\\])/g, '\\$1');
    const lines = [
      ['F2', 20, 'Nimbus'],
      ['F1', 13, sel.statement ? 'Account statement' : 'Transaction history'],
      ['F1', 11, `${sel.acc.name} **${sel.acc.last4}`],
      ['F1', 11, sel.statement ? 'Nov 1 - Nov 30, 2026' : fmtRange(sel.r.s, sel.r.e)],
      ['F1', 11, ' '],
      ['F1', 11, sel.statement ? `Opening balance ${money(sel.acc.statement.opening)}` : `Transactions ${sel.st.txns}`],
      ['F1', 11, sel.statement ? `Closing balance ${money(sel.acc.statement.closing)}` : `Money in ${money(sel.st.moneyIn, true)}`],
      ['F1', 11, sel.statement ? ' ' : `Money out ${money(-sel.st.spent, true)}`],
      ['F1', 11, ' '],
      ['F1', 9, 'Sample document generated by the Nimbus prototype (Hibrids Design Challenge B). Not a real bank record.'],
    ];
    let y = 760;
    const content = lines.map(([f, s, t]) => { const out = `BT /${f} ${s} Tf 56 ${y} Td (${ascii(t)}) Tj ET`; y -= s + 12; return out; }).join('\n');
    const objs = [
      '<< /Type /Catalog /Pages 2 0 R >>',
      '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
      '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>',
      '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
      '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>',
      `<< /Length ${content.length} >>\nstream\n${content}\nendstream`,
    ];
    let pdf = '%PDF-1.4\n';
    const offs = [];
    objs.forEach((o, i) => { offs.push(pdf.length); pdf += `${i + 1} 0 obj\n${o}\nendobj\n`; });
    const xref = pdf.length;
    pdf += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n${offs.map((o) => String(o).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
    return new Blob([pdf], { type: 'application/pdf' });
  }
  async function sharePdf() {
    const sel = currentSelection();
    if (isFull() && navigator.canShare) {
      try {
        const file = new File([makePdf(sel)], sel.file, { type: 'application/pdf' });
        if (navigator.canShare({ files: [file] })) {
          await navigator.share({ files: [file], title: sel.file });
          toast('PDF shared', { icon: 'check' });
          return;
        }
      } catch (err) { if (err && err.name === 'AbortError') return; }
    }
    mockShare(sel);
  }
  function mockShare(sel) {
    const apps = isIOS()
      ? [['AirDrop', 'airdrop', '#1E90FF'], ['Messages', 'message', '#34C759'], ['Mail', 'mail', '#147EFB'], ['Notes', 'note', '#E6B800'], ['Files', 'folder', '#2F7DF6']]
      : [['Quick Share', 'nearby', '#1A73E8'], ['Email', 'mail', '#D93025'], ['Drive', 'drive', '#188038'], ['Messages', 'message', '#1A73E8'], ['Files', 'folder', '#5F6368']];
    overlayEl.innerHTML = `<div class="ov-scrim"></div><div class="share" role="dialog" aria-modal="true" aria-label="Share">
      <div class="grab"></div>
      <div class="share-head"><span class="f-ic">PDF</span><span><span class="sh-name" style="display:block">${esc(sel.file)}</span><span class="sh-meta" style="display:block">PDF Document · ${sel.kb} KB</span></span><button class="x" aria-label="Close">${ic('x', 16, 2.2)}</button></div>
      <div class="share-apps">${apps.map(([n, i, c]) => `<button class="share-app" data-app="${n}"><i style="background:${c}">${ic(i, 26, 1.8)}</i>${n}</button>`).join('')}</div>
      ${isIOS() ? `<div class="share-list"><button data-app="copy">Copy ${ic('copy', 20)}</button><button data-app="files">Save to Files ${ic('folder', 20)}</button><button data-app="print">Print ${ic('print', 20)}</button></div>` : ''}
    </div>`;
    const scrim = $('.ov-scrim', overlayEl), sh = $('.share', overlayEl);
    anim(scrim, [{ opacity: 0 }, { opacity: 1 }], { duration: 260 });
    anim(sh, [{ transform: 'translateY(100%)' }, { transform: 'translateY(0)' }], { duration: D(480, 420), easing: D('cubic-bezier(.32,.72,0,1)', 'cubic-bezier(.05,.7,.1,1)') });
    $$('.share-app', sh).forEach((b, i) => anim(b, [{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 360, delay: 120 + i * 35, easing: 'cubic-bezier(.23,1,.32,1)' }));
    let done = false;
    const close = async (msg) => {
      if (done) return; done = true; overlayClose = null;
      await Promise.all([anim(scrim, [{ opacity: 1 }, { opacity: 0 }], { duration: 220 }), anim(sh, [{ transform: 'translateY(0)' }, { transform: 'translateY(100%)' }], { duration: 300, easing: D('cubic-bezier(.32,.72,0,1)', 'cubic-bezier(.3,0,.8,.15)') })]);
      overlayEl.innerHTML = '';
      if (msg) toast(msg, { icon: 'check' });
    };
    $$('[data-app]', sh).forEach((b) => b.addEventListener('click', () => {
      const a = b.dataset.app;
      close(a === 'copy' ? 'PDF copied' : a === 'files' ? 'PDF saved to Files' : a === 'print' ? 'Sent to printer' : `Shared with ${a}`);
    }));
    $('.x', sh).addEventListener('click', () => close());
    scrim.addEventListener('click', () => close());
    overlayClose = () => close();
  }

  // ── Toast / snackbar / push
  let toastTimer = null;
  function toast(msg, { icon = 'check', action = null, onAction = null } = {}) {
    if (!appEl) return;
    $$('.toast', appEl).forEach((t) => t.remove());
    clearTimeout(toastTimer);
    const el = document.createElement('div');
    el.setAttribute('role', 'status');
    if (isIOS()) {
      el.className = 'toast';
      el.innerHTML = `<span class="t-ic">${ic(icon, 16, 2.2)}</span><span>${esc(msg)}</span>${action ? `<b style="margin-left:6px;color:#B9A8FF">${action}</b>` : ''}`;
      if (action) { el.style.cursor = 'pointer'; el.addEventListener('click', () => { hideT(); onAction && onAction(); }); }
    } else {
      el.className = 'toast snack';
      el.innerHTML = `<span>${esc(msg)}</span>${action ? `<button>${action}</button>` : ''}`;
      if (action) $('button', el).addEventListener('click', () => { hideT(); onAction && onAction(); });
    }
    appEl.appendChild(el);
    announce(msg);
    const top = isIOS() && appEl.classList.contains('sheet-open');
    if (top) el.classList.add('top');
    if (isIOS()) anim(el, [{ opacity: 0, transform: `translate(-50%, ${top ? -24 : 24}px) scale(.9)` }, { opacity: 1, transform: 'translate(-50%, 0) scale(1)' }], { duration: 480, easing: 'cubic-bezier(.34,1.4,.64,1)' });
    else anim(el, [{ opacity: 0, transform: 'translateY(20px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 300, easing: 'cubic-bezier(.05,.7,.1,1)' });
    const hideT = () => {
      clearTimeout(toastTimer);
      anim(el, isIOS() ? [{ opacity: 1, transform: 'translate(-50%, 0)' }, { opacity: 0, transform: 'translate(-50%, 16px) scale(.95)' }] : [{ opacity: 1 }, { opacity: 0 }], { duration: 220, easing: 'ease-in' }).then(() => el.remove());
    };
    toastTimer = setTimeout(hideT, action ? 4200 : 2600);
  }

  function schedulePush() {
    setTimeout(() => {
      if (!appEl || !state.os) return;
      const acc = ACCOUNTS[state.sheetAccount];
      const sel = currentSelection();
      const el = document.createElement('button');
      el.className = 'push';
      el.setAttribute('aria-label', `Notification from Nimbus. Your PDF is ready. ${acc.name} ending ${acc.last4}. Tap to view.`);
      el.innerHTML = `<span class="p-ic">${LOGO(38, 'pl')}</span><span class="p-body"><span class="p-top"><span>${isIOS() ? 'NIMBUS' : 'Nimbus · Documents'}</span><span>now</span></span><b>Your PDF is ready</b>${acc.name} ••${acc.last4} · ${fmtRange(sel.r.s, sel.r.e)}. Tap to view.</span>`;
      appEl.appendChild(el);
      haptic([20, 30, 20]);
      anim(el, [{ transform: 'translateY(-140%)' }, { transform: 'translateY(0)' }], { duration: 560, easing: 'cubic-bezier(.34,1.3,.64,1)' });
      const hide = () => anim(el, [{ transform: 'translateY(0)' }, { transform: 'translateY(-140%)' }], { duration: 280, easing: 'ease-in' }).then(() => el.remove());
      const t = setTimeout(hide, 5000);
      el.addEventListener('click', () => { clearTimeout(t); hide(); openSheetAt('ready'); });
    }, 2600);
  }

  // ── Settings (Profile tab)
  function renderSettings() {
    const seg = (key, opts, cur) => `<span class="seg" role="group">${opts.map(([v, l]) => `<button data-set="${key}" data-val="${v}" aria-pressed="${cur === v}">${l}</button>`).join('')}</span>`;
    return `${head(isIOS() ? { title: 'Prototype settings', right: { label: 'Done', act: 'closeSheet', strong: true } } : { left: 'close', title: 'Prototype settings' })}
      <div class="view-body" data-stagger>
        <div class="section-label">Platform</div>
        <div class="settings-group"><div class="set-row"><span>Operating system</span>${seg('os', [['ios', 'iOS'], ['android', 'Android']], state.os)}</div>
          <div class="set-row"><span>Appearance</span>${seg('theme', [['light', 'Light'], ['dark', 'Dark']], state.theme)}</div></div>
        <div class="section-label">Scenarios</div>
        <div class="settings-group">
          <div class="set-row"><span>Offline<small>Generate PDF is disabled with a reason</small></span><button class="switch" role="switch" aria-label="Offline" aria-checked="${state.offline}" data-set="offline"></button></div>
          <div class="set-row"><span>Next PDF<small>Timeout shows the error and recovery path</small></span>${seg('scenario', [['success', 'Success'], ['timeout', 'Timeout']], state.scenario)}</div>
        </div>
        <div class="section-label">Paths to try</div>
        <div class="settings-group">
          <div class="set-row"><span>Last month<small>Official statement, ready now</small></span></div>
          <div class="set-row"><span>Last 3 months<small>Review, ${isIOS() ? 'Face ID' : 'fingerprint'}, progress and Ready</small></span></div>
          <div class="set-row"><span>Custom range over 12 months<small>We'll notify you when it's ready</small></span></div>
          <div class="set-row"><span>Lumen Studio LLC · This month<small>No transactions in this range</small></span></div>
        </div>
        <div style="margin-top:18px"><button class="btn btn-secondary" data-set="home">${ic('grid', 18)} Back to platform picker</button></div>
      </div>`;
  }
  function refreshSettings() { const v = views.find((x) => x.name === 'settings'); if (v) refreshView(v); }
  function onSetting(k, val) {
    if (k === 'home') { closeAll(); setTimeout(goHome, 350); return; }
    if (k === 'os') { if (val !== state.os) { closeAll(); setTimeout(() => switchOS(val), 380); } return; }
    if (k === 'theme') { setTheme(val); return; }
    if (k === 'offline') { setOffline(!state.offline, false); return; }
    if (k === 'scenario') { state.scenario = val; state.attempt = 1; syncDemoBar(); refreshSettings(); }
  }

  // ───────────────────────── Init ─────────────────────────
  function init() {
    let os = null;
    try { os = new URL(location.href).searchParams.get('os'); } catch {}
    if (os === 'ios' || os === 'android') launch(os, null); else renderLauncher();
    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
      addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
    }
    matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', (e) => { if (!saved.theme && state.os) setTheme(e.matches ? 'dark' : 'light'); });
  }
  init();
})();
