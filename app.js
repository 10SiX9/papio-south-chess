/* Papio South Chess Club app */
{
const $ = s => document.querySelector(s);
const main = $('#main');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const LS = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
};
function rid(n, abc = 'abcdefghjkmnpqrstuvwxyz23456789') {
  const a = crypto.getRandomValues(new Uint8Array(n)); let s = '';
  for (const x of a) s += abc[x % abc.length];
  return s;
}
const CODE_ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const MAXP = 64;
const nk = s => String(s || '').trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'player';
const me = { name: LS.get('cc.name', ''), key: LS.get('cc.key', null) };
me.last = me.name; if (LS.get('cc.ver', '') !== nk(me.name)) me.name = '';
if (!me.key) { me.key = rid(14); LS.set('cc.key', me.key); }
const setName = n => { me.name = n.trim().slice(0, 24); me.last = me.name || me.last; LS.set('cc.name', me.name); LS.set('cc.ver', me.name ? nk(me.name) : ''); showWho(); };
const showWho = () => { $('#who').textContent = me.name ? 'Signed in as ' + me.name : ''; const c = document.getElementById('meCard'); if (c) c.innerHTML = meCardHTML(); };
showWho();
const hashStr = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); };
const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const dayNum = () => { const d = new Date(); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000); };
const ago = t => { const s = (Date.now() - t) / 1000; if (s < 90) return 'just now'; if (s < 3600) return Math.round(s / 60) + ' min ago'; if (s < 86400) return Math.round(s / 3600) + ' h ago'; return Math.round(s / 86400) + ' days ago'; };

/* ---------- piece sets ---------- */
const SETS = [
  { id: 'staunton', name: 'Staunton', where: 'England, 1849', about: 'Designed by Nathaniel Cooke, named after champion Howard Staunton and made by Jaques of London. It became the standard look for tournaments everywhere.' },
  { id: 'shatranj', name: 'Shatranj', where: 'Persia and the Arab world, about 800 to 1000', about: 'Early Islamic-era sets were abstract. Kings and queens were small thrones, the bishop had two tusks because it was an elephant, the knight a bump for a horse head, and the rook a V cut on top.' },
  { id: 'bauhaus', name: 'Bauhaus', where: 'Germany, 1923', about: 'Josef Hartwig at the Bauhaus art school shaped each piece by how it moves: the rook is a cube, the bishop an X for diagonals, the knight an L.' },
  { id: 'xiangqi', name: 'Chinese discs', where: 'China', about: 'Inspired by xiangqi, Chinese chess, played with flat wooden discs carved with characters. Red plays against black, so red is White here.' },
  { id: 'shogi', name: 'Japanese tiles', where: 'Japan', about: 'Inspired by shogi, Japanese chess, where pieces are pointed wooden tiles that face the opponent. The darker tiles are Black.' },
  { id: 'stone', name: 'Stone', where: 'Carved marble and slate', about: 'Heavy pieces cut from white marble and dark slate, like the stone sets in old castles and city parks.' },
  { id: 'wood', name: 'Wood', where: 'Club table classic', about: 'Boxwood and rosewood, the woods real tournament sets are carved from. You can see the grain.' },
  { id: 'gothic', name: 'Gothic', where: 'Medieval Europe, 1200s to 1400s', about: 'Shields painted with blackletter, the lettering monks used in hand-copied books: K king, Q queen, R rook, B bishop, N knight, P pawn.' },
  { id: 'paper', name: 'Newspaper', where: 'Chess columns, 1900s', about: 'Crisp black-and-white pieces like the chess puzzle diagrams printed in the daily paper.' },
  { id: 'letters', name: 'Learner letters', where: 'For learning', about: 'Each piece shows the letter used to write chess moves: K king, Q queen, R rook, B bishop, N knight, P pawn.' }
];
let PSET = LS.get('cc.pieces', 'staunton');
if (!SETS.some(s => s.id === PSET)) PSET = 'staunton';
const GLYPH = { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' };
const SHAPES = {
  shatranj: {
    p: '<path d="M34 80Q34 56 50 54Q66 56 66 80Z"/>',
    r: '<path d="M30 80V34H44L50 48L56 34H70V80Z"/>',
    n: '<path d="M30 80V46Q30 36 40 36H44L50 20L58 36H60Q70 36 70 46V80Z"/>',
    b: '<path d="M30 80V42L35 22L43 38H57L65 22L70 42V80Z"/>',
    q: '<path d="M32 80V50H40V36Q50 30 60 36V50H68V80Z"/>',
    k: '<path d="M27 80V46H37V28Q50 20 63 28V46H73V80Z"/><circle cx="50" cy="18" r="6"/>'
  },
  bauhaus: {
    p: '<rect x="38" y="54" width="24" height="26"/>',
    r: '<rect x="29" y="34" width="42" height="46"/>',
    n: '<rect x="29" y="56" width="42" height="24"/><rect x="29" y="28" width="21" height="28"/>',
    b: '<rect x="35" y="62" width="30" height="18"/><g transform="rotate(45 50 40)"><rect x="44" y="20" width="12" height="40"/><rect x="30" y="34" width="40" height="12"/></g>',
    q: '<rect x="32" y="56" width="36" height="24"/><circle cx="50" cy="40" r="15"/>',
    k: '<rect x="30" y="54" width="40" height="26"/><rect x="40" y="30" width="20" height="20" transform="rotate(45 50 40)"/>'
  }
};
const BASE = '<rect x="22" y="80" width="56" height="9" rx="3"/>';
const XQ = { w: { k: '帥', q: '后', r: '俥', b: '相', n: '傌', p: '兵' }, b: { k: '將', q: '后', r: '車', b: '象', n: '馬', p: '卒' } };
const SG = { w: { k: '王', q: '龍', r: '飛', b: '角', n: '桂', p: '歩' }, b: { k: '玉', q: '龍', r: '飛', b: '角', n: '桂', p: '歩' } };
// Shared gradients for the stone and wood sets, added once so every piece can use them.
(() => {
  const g = (id, stops, x2 = 1, y2 = 1, rep = '') => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}"${rep}>${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
  const d = document.createElement('div');
  d.setAttribute('aria-hidden', 'true');
  d.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
  d.innerHTML = `<svg width="0" height="0"><defs>
    ${g('pgStoneW', [[0, '#ffffff'], [.55, '#e4e6e9'], [1, '#b9bec6']])}
    ${g('pgStoneB', [[0, '#6f7782'], [.5, '#3d434c'], [1, '#1d2026']])}
    ${g('pgWoodW', [[0, '#f7e4bd'], [.45, '#ecd09a'], [.5, '#dcb77a'], [.55, '#ecd09a'], [1, '#f2dbaa']], .16, .05, ' spreadMethod="reflect"')}
    ${g('pgWoodB', [[0, '#8e4d2a'], [.45, '#6e3419'], [.5, '#552511'], [.55, '#6e3419'], [1, '#7d4021']], .16, .05, ' spreadMethod="reflect"')}
  </defs></svg>`;
  document.body.prepend(d);
})();
const GLYPH_SETS = {
  stone: { w: ['url(#pgStoneW)', '#4c525b', 3.2], b: ['url(#pgStoneB)', '#0d0f12', 3.2] },
  wood: { w: ['url(#pgWoodW)', '#5e3a17', 3], b: ['url(#pgWoodB)', '#1e0c04', 3] },
  paper: { w: ['#ffffff', '#000000', 4.6], b: ['#000000', '#000000', 1.5] }
};
function pieceHTML(t, c, set = PSET) {
  if (set === 'staunton') return `<span class="pc ${c}">${GLYPH[t]}︎</span>`;
  const W = c === 'w';
  let inner = '';
  if (GLYPH_SETS[set]) {
    const [fill, line, sw] = GLYPH_SETS[set][c];
    inner = `<text x="50" y="53" text-anchor="middle" dominant-baseline="central" font-size="86" font-family="'Noto Sans Symbols 2',serif" fill="${fill}" stroke="${line}" stroke-width="${sw}" stroke-linejoin="round" paint-order="stroke fill">${GLYPH[t]}︎</text>`;
  } else if (set === 'gothic') {
    const sh = 'M20 12H80V46Q80 76 50 91Q20 76 20 46Z';
    inner = `<path d="${sh}" fill="${W ? '#f1e8d4' : '#1b1a1f'}" stroke="${W ? '#3a2a1a' : '#b9a77d'}" stroke-width="4" stroke-linejoin="round"/><path d="M27 18H73V46Q73 70 50 83Q27 70 27 46Z" fill="none" stroke="${W ? '#8b1c24' : '#b9a77d'}" stroke-width="1.6"/><text x="50" y="47" text-anchor="middle" dominant-baseline="central" font-size="50" fill="${W ? '#8b1c24' : '#efe3c2'}" font-family="'UnifrakturMaguntia','Old English Text MT',serif">${(t === 'n' ? 'N' : t.toUpperCase())}</text>`;
  } else if (SHAPES[set]) {
    const sh = SHAPES[set][t] + (set === 'shatranj' ? BASE : '');
    const fill = W ? '#f8f6ef' : '#18234f', line = W ? '#121a3d' : '#e8ecf4';
    inner = `<g${set === 'bauhaus' ? ' transform="translate(50 82) scale(1.35) translate(-50 -82)"' : ''}><g fill="${line}" stroke="${line}" stroke-width="7" stroke-linejoin="round">${sh}</g><g fill="${fill}">${sh}</g></g>`;
  } else if (set === 'xiangqi') {
    const col = W ? '#b3202a' : '#141414';
    inner = `<circle cx="50" cy="50" r="43" fill="#f1d9a8" stroke="#6b4318" stroke-width="3"/><circle cx="50" cy="50" r="35" fill="none" stroke="${col}" stroke-width="2.5"/><text x="50" y="52" text-anchor="middle" dominant-baseline="central" font-size="42" font-weight="700" fill="${col}" font-family="'Noto Serif SC','Songti SC','SimSun',serif">${XQ[c][t]}</text>`;
  } else if (set === 'shogi') {
    const tile = W ? '#f3dba4' : '#7a4b22', edge = W ? '#6b4318' : '#2f1a07', txt = W ? '#141414' : '#fff3d6';
    inner = `<g${W ? '' : ' transform="rotate(180 50 50)"'}><path d="M50 7L77 19L85 92H15L23 19Z" fill="${tile}" stroke="${edge}" stroke-width="3" stroke-linejoin="round"/><text x="50" y="58" text-anchor="middle" dominant-baseline="central" font-size="40" font-weight="700" fill="${txt}" font-family="'Noto Serif JP','Hiragino Mincho ProN','Yu Mincho',serif">${SG[c][t]}</text></g>`;
  } else {
    inner = `<circle cx="50" cy="50" r="40" fill="${W ? '#fff' : '#18234f'}" stroke="${W ? '#121a3d' : '#e8ecf4'}" stroke-width="4"/><text x="50" y="52" text-anchor="middle" dominant-baseline="central" font-size="46" font-weight="800" fill="${W ? '#0b4ea2' : '#fff'}" font-family="Nunito,sans-serif">${t.toUpperCase()}</text>`;
  }
  return `<svg class="pc" viewBox="0 0 100 100" aria-hidden="true">${inner}</svg>`;
}
function openPieces() {
  const strip = (c, set) => `<div class="strip">${['k', 'q', 'r', 'b', 'n', 'p'].map(t => `<span>${pieceHTML(t, c, set)}</span>`).join('')}</div>`;
  const m = modal(`<h3>Choose your pieces</h3><p class="note" style="margin:0">Chess sets from history and around the world. Your choice is saved on this phone and does not change what your opponent sees.</p>
    <div class="sets">${SETS.map(s => `<button class="set" data-set="${s.id}" aria-pressed="${s.id === PSET}">${strip('w', s.id)}${strip('b', s.id)}<b>${esc(s.name)}</b><small>${esc(s.where)}</small><p>${esc(s.about)}</p></button>`).join('')}</div>
    <div class="row"><button class="pri" data-x>Done</button></div>`, true);
  m.querySelector('[data-x]').onclick = closeModal;
  m.querySelectorAll('[data-set]').forEach(b => b.onclick = () => {
    PSET = b.dataset.set; LS.set('cc.pieces', PSET);
    m.querySelectorAll('[data-set]').forEach(x => x.setAttribute('aria-pressed', x === b));
    redrawPieces();
  });
}
$('#bPieces').onclick = openPieces;
function redrawPieces() {
  if (G.active) drawAll();
  if (REV.active) drawReview();
  if (PZ.active) drawPuzzle();
  const hb = $('#heroBoard'); if (hb) hb.innerHTML = boardHTML(HERO, { last: lastMove(HERO) });
}

/* ---------- storage: Firebase on the website, Claude's shared db inside Claude, else this device ---------- */
function deepMerge(a, b) {
  const out = { ...a };
  for (const [k, v] of Object.entries(b)) {
    out[k] = v && typeof v === 'object' && !Array.isArray(v) && out[k] && typeof out[k] === 'object' && !Array.isArray(out[k]) ? deepMerge(out[k], v) : v;
  }
  return out;
}
function localDb() {
  const KEY = 'cc.db';
  let data = LS.get(KEY, {});
  const subs = new Set();
  const save = () => LS.set(KEY, data);
  const notify = () => queueMicrotask(() => subs.forEach(f => f()));
  const meta = { fromCache: false, hasPendingWrites: false };
  const snap = p => ({ id: p.split('/').pop(), exists: p in data, data: () => data[p], metadata: meta });
  const doc = p => ({
    id: p.split('/').pop(), path: p,
    get: async () => snap(p),
    set: async d => { data[p] = JSON.parse(JSON.stringify(d)); save(); notify(); },
    update: async d => { if (!(p in data)) throw { code: 'invalid_argument' }; data[p] = deepMerge(data[p], JSON.parse(JSON.stringify(d))); save(); notify(); },
    delete: async () => { delete data[p]; save(); notify(); },
    acquire: async () => ({ acquired: true }),
    onSnapshot(next) { const f = () => next(snap(p)); subs.add(f); queueMicrotask(f); return () => subs.delete(f); }
  });
  const query = (col, ord, lim) => {
    const run = () => {
      const depth = col.split('/').length + 1;
      let docs = Object.keys(data).filter(k => k.startsWith(col + '/') && k.split('/').length === depth).map(snap);
      if (ord) docs.sort((x, y) => { const a = x.data()[ord[0]] ?? 0, b = y.data()[ord[0]] ?? 0; return (a < b ? -1 : a > b ? 1 : 0) * (ord[1] === 'desc' ? -1 : 1); });
      if (lim) docs = docs.slice(0, lim);
      return { docs, size: docs.length, empty: !docs.length, metadata: meta };
    };
    return {
      orderBy: (f, d = 'asc') => query(col, [f, d], lim), limit: n => query(col, ord, n),
      get: async () => run(),
      onSnapshot(next) { const f = () => next(run()); subs.add(f); queueMicrotask(f); return () => subs.delete(f); }
    };
  };
  return { local: true, doc, collection: c => Object.assign(query(c), { path: c, doc: id => doc(c + '/' + (id || rid(10))) }) };
}
function loadScript(src) {
  return new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
}
async function firebaseDb(cfg) {
  const V = '10.12.2';
  await loadScript('firebase-app-compat.js');
  await loadScript('firebase-firestore-compat.js');
  firebase.initializeApp(cfg);
  const fs = firebase.firestore();
  const flat = (o, p = '', out = {}) => {
    for (const [k, v] of Object.entries(o)) {
      if (v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).length) flat(v, p + k + '.', out);
      else out[p + k] = v;
    }
    return out;
  };
  const md = s => ({ fromCache: s.metadata.fromCache, hasPendingWrites: s.metadata.hasPendingWrites });
  const ws = s => ({ id: s.id, exists: s.exists, data: () => s.data(), metadata: md(s) });
  const wq = s => { const docs = s.docs.map(ws); return { docs, size: docs.length, empty: !docs.length, metadata: md(s) }; };
  const doc = p => {
    const r = fs.doc(p);
    return {
      id: r.id, path: p,
      get: async () => ws(await r.get()),
      set: d => r.set(d), update: d => r.update(flat(d)), delete: () => r.delete(),
      acquire: async () => ({ acquired: true }),
      txn: fn => fs.runTransaction(async t => { const s = await t.get(r); const p = fn(s.exists ? s.data() : null); if (p) t.update(r, flat(p)); return p; }),
      onSnapshot: (n, e) => r.onSnapshot(s => n(ws(s)), e)
    };
  };
  const q = ref => ({
    orderBy: (f, d = 'asc') => q(ref.orderBy(f, d)), limit: n => q(ref.limit(n)),
    get: async () => wq(await ref.get()),
    onSnapshot: (n, e) => ref.onSnapshot(s => n(wq(s)), e)
  });
  return { doc, collection: c => Object.assign(q(fs.collection(c)), { path: c, doc: id => doc(c + '/' + id) }) };
}

let DB = null, ONLINE = false, CAN_WRITE = true, started = false, KIND = 'local';
const fallback = localDb();
async function connect() {
  if (window.FIREBASE_CONFIG) {
    try {
      DB = await firebaseDb(window.FIREBASE_CONFIG); ONLINE = true; KIND = 'firebase';
      $('#netnote').textContent = 'Games and tournaments are shared with everyone who has this link.';
      ready(); return;
    } catch (e) { DB = null; }
  }
  let db = null, user = null;
  try {
    if (window.claude && window.claude.use) [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user').catch(() => null)]);
  } catch (e) { db = null; }
  if (db) {
    if (DB === fallback) clubStop();
    DB = db; ONLINE = true; KIND = 'claude';
    try { const c = user ? await user.can('data.write') : null; if (c === false) CAN_WRITE = false; } catch (e) {}
    $('#netnote').textContent = CAN_WRITE ? 'Games and tournaments are shared with everyone who opens this page.' : 'You can watch here. Ask the organizer for edit access to play.';
    ready();
  } else if (!started) useFallback();
}
function useFallback() {
  if (DB) return;
  DB = fallback; ONLINE = false; KIND = 'local';
  $('#netnote').textContent = 'Saved on this device only.';
  ready();
}
function ready() { clubStart(); route(); }
setTimeout(() => { if (!DB) useFallback(); }, 5000);

/* ---------- UI helpers ---------- */
function viewPrivacy() {
  main.innerHTML = `<div class="wrap"><section style="max-width:46em"><a href="#home" class="note">Back home</a><h1 style="margin:6px 0 12px">Privacy and safety</h1>
  <p>Papio South Chess Club is a free, non-commercial chess app for our school chess club.</p>
  <h3 style="margin-top:18px">What we keep</h3>
  <ul><li>The name you play under. Please use your first name and last initial.</li><li>Your PIN, stored as a scrambled code (a hash), never as the number itself.</li><li>Your games, puzzle scores, ratings, badges, your grade if you pick one for team battles, and your avatar.</li></ul>
  <p>We never ask for an email, phone number, birthday, address, photo or location.</p>
  <h3 style="margin-top:18px">What we don't do</h3>
  <ul><li>No ads.</li><li>No tracking or analytics, and nothing is sold or shared.</li><li>No chat or messages. Players can only send built-in emoji reactions.</li><li>No sign-in with Google, Apple or social accounts.</li><li>Rude names are blocked. The club organizer can reset PINs, void games and remove online games.</li></ul>
  <h3 style="margin-top:18px">Where it's stored</h3>
  <p>Game data is stored in Google Firebase (Cloud Firestore). The site is hosted on GitHub Pages. Fonts and all app code are served from this site. Your piece style and sign-in are saved only on your own phone.</p>
  <h3 style="margin-top:18px">Removing data</h3>
  <p>Ask the club organizer to remove a name or its games.</p></section></div>`;
}
function toast(msg) {
  let t = $('#toast'); if (!t) { t = document.createElement('div'); t.id = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
  t.textContent = msg; clearTimeout(toast.t); toast.t = setTimeout(() => t.remove(), 3500);
}
function modal(html, wide) {
  closeModal();
  const m = document.createElement('div'); m.id = 'modal';
  m.innerHTML = `<div class="box${wide ? ' wide' : ''}" role="dialog" aria-modal="true">${html}</div>`;
  document.body.appendChild(m);
  m.addEventListener('click', e => { if (e.target === m) closeModal(); });
  setTimeout(() => (m.querySelector('input,button.pri,button') || m).focus(), 0);
  return m;
}
function closeModal() { $('#modal')?.remove(); }
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });
function ask(text, ok = 'Yes', cancel = 'Cancel') {
  return new Promise(res => {
    const m = modal(`<p style="margin:0;font-weight:800;font-size:18px">${esc(text)}</p><div class="row"><button class="pri" data-a="1">${esc(ok)}</button><button data-a="0">${esc(cancel)}</button></div>`);
    m.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { closeModal(); res(b.dataset.a === '1'); });
  });
}
function nameList() { return `<datalist id="clubNames">${Object.values(CLUB.players).map(p => `<option value="${esc(p.name)}">`).join('')}</datalist>`; }
/* ---------- name + PIN sign-in ---------- */
async function pinHash(k, pin) {
  const txt = 'pscc:' + k + ':' + pin;
  try { const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(txt)); return [...new Uint8Array(buf)].map(x => x.toString(16).padStart(2, '0')).join(''); }
  catch (e) { return 'f' + hashStr(txt); }
}
const PINRE = /^\d{6}$/;
const isAdmin = () => !!me.name && nk(me.name) === 'admin';
const pinTries = () => { const t = LS.get('cc.pintries', { n: 0, at: 0 }); return Date.now() - t.at > 60000 ? { n: 0, at: 0 } : t; };
// Ask for a name's PIN, or let them pick one if the name is new. Resolves to the name as saved, or null.
function pinCheck(name, opts = {}) {
  const k = nk(name);
  return new Promise(async res => {
    let rec = null;
    try { const s = await DB.doc('names/' + k).get(); rec = s.exists ? s.data() : null; } catch (e) { toast('Could not check that name. Try again.'); return res(null); }
    const isNew = !rec || !rec.pin, shown = rec ? rec.name : name.trim().slice(0, 24), wasReset = !!rec && !rec.pin;
    const m = modal(`<form><h3 style="margin-bottom:8px">${isNew ? esc(shown) + ' is a new name' : 'PIN for ' + esc(shown)}</h3>
      <p class="note" style="margin:0 0 12px">${isNew ? `${wasReset ? 'Your PIN was reset by the club admin. ' : ''}${nk(shown) === 'admin' ? 'This is the club organizer account. ' : ''}${esc(shown)}, pick a 6-digit PIN. You'll need it every time you play as ${esc(shown)}, so nobody else can use your name. Don't share it.` : `${opts.who ? esc(opts.who) + ', type' : 'Type'} the PIN for ${esc(shown)}.`}</p>
      <label for="pinA" style="font-weight:800;display:block;margin-bottom:6px">${isNew ? 'New PIN' : 'PIN'}</label>
      <input type="password" id="pinA" inputmode="numeric" pattern="[0-9]*" maxlength="6" autocomplete="${isNew ? 'new-password' : 'current-password'}">
      ${isNew ? '<label for="pinB" style="font-weight:800;display:block;margin:10px 0 6px">Type it again</label><input type="password" id="pinB" inputmode="numeric" pattern="[0-9]*" maxlength="6" autocomplete="new-password">' : '<p class="note" style="margin:8px 0 0">Forgot it? Ask the club organizer to reset your PIN.</p>'}
      <p class="warn" id="pinErr" style="display:none;margin:10px 0 0"></p>
      <div class="row" style="margin-top:12px"><button class="pri">${isNew ? 'Save my PIN' : 'OK'}</button><button type="button" data-x>Cancel</button></div></form>`);
    const err = t => { const e = m.querySelector('#pinErr'); e.textContent = t; e.style.display = ''; };
    m.querySelector('#pinA').focus();
    m.querySelector('[data-x]').onclick = () => { closeModal(); res(null); };
    m.querySelector('form').onsubmit = async e => {
      e.preventDefault();
      const a = m.querySelector('#pinA').value.trim();
      if (!PINRE.test(a)) return err('The PIN must be exactly 6 numbers.');
      if (isNew) {
        if (m.querySelector('#pinB').value.trim() !== a) return err("The two PINs don't match.");
        if (/^(\d)\1+$/.test(a) || '0123456789'.includes(a) || '9876543210'.includes(a)) return err('That PIN is too easy to guess. Try a different one.');
        try {
          const ref = DB.doc('names/' + k), again = await ref.get();
          if (again.exists && again.data().pin) { closeModal(); toast('Someone just took that name. Try again.'); return res(null); }
          if (again.exists) await ref.update({ pin: await pinHash(k, a), at: Date.now(), resetBy: null });
          else await ref.set({ name: shown, pin: await pinHash(k, a), at: Date.now() });
        } catch (x) { dbErr(x); return; }
        closeModal(); return res(shown);
      }
      const t = pinTries();
      if (t.n >= 5) return err('Too many wrong tries. Wait a minute and try again.');
      if ((await pinHash(k, a)) === rec.pin) { LS.set('cc.pintries', { n: 0, at: 0 }); closeModal(); return res(shown); }
      LS.set('cc.pintries', { n: t.n + 1, at: Date.now() });
      err(t.n + 1 >= 5 ? 'Wrong PIN. Too many tries, wait a minute.' : 'Wrong PIN. Try again.');
      m.querySelector('#pinA').value = '';
    };
  });
}
function askName(title = 'Sign in') {
  return new Promise(res => {
    const m = modal(`<form><h3 style="margin-bottom:8px">${esc(title)}</h3><label style="font-weight:800;display:block;margin-bottom:6px" for="nm">Your name</label><input type="text" id="nm" maxlength="24" list="clubNames" autocomplete="nickname" value="${esc(me.name || me.last || '')}">${nameList()}<p class="note" style="margin:6px 0 0">Use your first name and last initial, like Sam K. Use the same name every time so your rating and badges add up. Next you'll type your PIN, or pick one if you're new.</p><div class="row" style="margin-top:12px"><button class="pri">Next</button><button type="button" data-x>Cancel</button></div></form>`);
    m.querySelector('[data-x]').onclick = () => { closeModal(); res(null); };
    m.querySelector('form').onsubmit = async e => { e.preventDefault(); const v = m.querySelector('#nm').value.trim(); if (!v) return; if (isBad(v)) { toast('Please use a school-friendly name.'); return; } closeModal(); const got = await pinCheck(v); if (got) { setName(got); toast('Signed in as ' + got); } res(got ? me.name : null); };
  });
}
/* ---------- school-friendly names: block rude words in names and titles ---------- */
const BAD_IN = ['fuck', 'shit', 'bitch', 'cunt', 'nigg', 'fagg', 'faggot', 'whore', 'slut', 'pussy', 'penis', 'vagina', 'porn', 'nazi', 'hitler', 'kkk', 'retard', 'twat', 'wank', 'jizz', 'boob', 'asshole', 'bastard', 'dildo', 'molest', 'tranny'];
const BAD_WORD = ['ass', 'chink', 'cock', 'cocks', 'crap', 'cum', 'damn', 'dick', 'dicks', 'die', 'fag', 'gay', 'hell', 'hoe', 'homo', 'jap', 'kike', 'kill', 'nig', 'pedo', 'rape', 'sex', 'sexy', 'spic', 'tit', 'tits'];
function isBad(s) {
  const t = String(s || '').toLowerCase().replace(/[0@4]/g, m => ({ '0': 'o', '@': 'a', '4': 'a' })[m]).replace(/[1!|]/g, 'i').replace(/3/g, 'e').replace(/[5$]/g, 's').replace(/7/g, 't');
  const squashed = t.replace(/[^a-z]/g, '');
  if (BAD_IN.some(w => squashed.includes(w))) return true;
  return t.split(/[^a-z]+/).some(w => BAD_WORD.includes(w));
}
document.addEventListener('change', e => {
  const el = e.target;
  if (el.matches && el.matches('input[type=text], textarea') && el.id !== 'jc' && isBad(el.value)) { el.value = ''; toast('Please use a school-friendly name.'); }
}, true);
const signOut = () => { setName(''); toast('Signed out'); };
function meCardHTML() {
  return me.name ? `<div class="mecard"><span>Signed in as <b>${esc(me.name)}</b></span>${isAdmin() ? '<a class="sm admlink" href="#admin">Admin tools</a>' : ''}<button type="button" class="sm" data-signout>Sign out</button></div>`
    : `<div class="mecard"><span>Sign in with your name and PIN so your games count.</span><button type="button" class="sm wht" data-signin>Sign in</button></div>`;
}
document.addEventListener('click', e => { if (e.target.closest('[data-signin]')) askName(); else if (e.target.closest('[data-signout]')) signOut(); });
async function ensureName() { return me.name || await askName(); }
function dbErr(e) {
  const c = e && e.code;
  if (c === 'invalid_argument' && KIND === 'claude') { CAN_WRITE = false; toast('This account can only watch. Ask the organizer for edit access.'); }
  else if (c === 'quota_exceeded' || c === 'resource-exhausted') toast('Storage is full. Delete an old tournament to make room.');
  else if (c === 'permission-denied') toast('The club database is locked. Ask the organizer to check the Firebase rules.');
  else toast('Could not save. Check your connection and try again.');
}
const seg = (name, opts, cur) => `<div class="seg" data-seg="${name}">${opts.map(([v, l]) => `<button type="button" data-v="${esc(v)}" aria-pressed="${String(v) === String(cur)}">${esc(l)}</button>`).join('')}</div>`;
function bindSeg(root, name, cb) {
  root.querySelectorAll(`[data-seg="${name}"] [data-v]`).forEach(b => b.onclick = () => {
    root.querySelectorAll(`[data-seg="${name}"] [data-v]`).forEach(x => x.setAttribute('aria-pressed', x === b)); cb(b.dataset.v);
  });
}

/* ---------- chess helpers, variants and clocks ---------- */
const FILES = 'abcdefgh';
const PNAME = { k: 'king', q: 'queen', r: 'rook', b: 'bishop', n: 'knight', p: 'pawn' };
const VAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
const VARIANTS = {
  standard: { name: 'Standard', about: 'Normal chess.' },
  chess960: { name: 'Chess960', about: 'The back row is shuffled, so openings you memorized do not help. Castling is off in this version.' },
  koth: { name: 'King of the Hill', about: 'Normal rules, plus you also win by walking your king to one of the 4 center squares.' },
  threecheck: { name: 'Three-Check', about: 'Normal rules, plus you also win by putting the other king in check 3 times.' },
  crazyhouse: { name: 'Crazyhouse', about: 'Pieces you capture join your side. On your turn you can drop one onto any empty square instead of moving. Tap a piece in your stash, then a square.' },
  atomic: { name: 'Atomic', about: 'Every capture is an explosion that wipes out all pieces next to it, except pawns. Blow up the enemy king to win. Kings can\'t capture.' },
  horde: { name: 'Horde', about: 'White is a horde of 36 pawns with no king. Black wins by capturing every white piece. White wins by checkmating Black.' }
};
const TCS = [['none', 'No clock'], ['3+2', '3 min + 2s'], ['5+0', '5 min'], ['10+0', '10 min'], ['15+10', '15 min + 10s'], ['30+0', '30 min']];
const parseTC = v => { if (!v || v === 'none') return null; const [m, i] = v.split('+').map(Number); return { m, i }; };
const tcLabel = tc => tc ? (tc.m + ' min' + (tc.i ? ' + ' + tc.i + 's' : '')) : 'No clock';
function rand960() {
  const r = Array(8).fill(null), rnd = n => Math.floor(Math.random() * n);
  r[2 * rnd(4)] = 'b'; r[2 * rnd(4) + 1] = 'b';
  const free = () => r.map((x, i) => x ? null : i).filter(i => i !== null);
  let f = free(); r[f[rnd(f.length)]] = 'q';
  f = free(); r[f[rnd(f.length)]] = 'n';
  f = free(); r[f[rnd(f.length)]] = 'n';
  f = free(); r[f[0]] = 'r'; r[f[1]] = 'k'; r[f[2]] = 'r';
  const back = r.join('');
  return `${back}/pppppppp/8/8/8/8/PPPPPPPP/${back.toUpperCase()} w - - 0 1`;
}
const VCH = new Set(['crazyhouse', 'atomic', 'horde', 'bughouse']);
const POCKETS = new Set(['crazyhouse', 'bughouse']);
const newChess = (start, variant) => VCH.has(variant) && window.VChess ? new window.VChess(variant, start || undefined) : start ? new Chess(start) : new Chess();
function fromMoves(moves, start, variant) { const c = newChess(start, variant); for (const m of moves || []) if (!c.move(m)) break; return c; }
function kingSq(ch, color) { for (const f of FILES) for (let r = 1; r <= 8; r++) { const p = ch.get(f + r); if (p && p.type === 'k' && p.color === color) return f + r; } }
function checksGiven(ch) { const c = { w: 0, b: 0 }; ch.history({ verbose: true }).forEach(m => { if (/[+#]/.test(m.san)) c[m.color]++; }); return c; }
const VEND = { atomic: 'blowing up the king', horde: 'wiping out the horde' };
function outcome(ch, variant) {
  if (ch.variant_end) { const v = ch.variant_end(); if (v) return v.winner ? { result: v.winner === 'w' ? '1-0' : '0-1', reason: variant === 'horde' && v.winner === 'b' ? 'horde wiped out' : variant === 'atomic' ? 'king exploded' : 'checkmate' } : { result: '1/2-1/2', reason: 'stalemate' }; }
  if (ch.in_checkmate()) return { result: ch.turn() === 'w' ? '0-1' : '1-0', reason: 'checkmate' };
  if (variant === 'koth') {
    const last = lastMove(ch);
    if (last && last.piece === 'k' && ['d4', 'e4', 'd5', 'e5'].includes(last.to)) return { result: last.color === 'w' ? '1-0' : '0-1', reason: 'king reached the hill' };
  }
  if (variant === 'threecheck') { const c = checksGiven(ch); if (c.w >= 3) return { result: '1-0', reason: 'third check' }; if (c.b >= 3) return { result: '0-1', reason: 'third check' }; }
  if (ch.in_stalemate()) return { result: '1/2-1/2', reason: 'stalemate' };
  if (ch.insufficient_material()) return { result: '1/2-1/2', reason: 'not enough pieces left to checkmate' };
  if (ch.in_threefold_repetition()) return { result: '1/2-1/2', reason: 'the same position three times' };
  if (ch.in_draw()) return { result: '1/2-1/2', reason: 'the 50-move rule' };
  return null;
}
function captured(ch) {
  const start = { p: 8, n: 2, b: 2, r: 2, q: 1 };
  const have = { w: { p: 0, n: 0, b: 0, r: 0, q: 0 }, b: { p: 0, n: 0, b: 0, r: 0, q: 0 } };
  for (const row of ch.board()) for (const p of row) if (p && p.type !== 'k') have[p.color][p.type]++;
  const lost = c => ['q', 'r', 'b', 'n', 'p'].flatMap(t => Array(Math.max(0, start[t] - have[c][t])).fill(t));
  const mat = c => Object.keys(start).reduce((s, t) => s + have[c][t] * VAL[t], 0);
  return { byW: lost('b'), byB: lost('w'), diff: mat('w') - mat('b') };
}
function boardHTML(ch, o = {}) {
  const { flip = false, sel = null, targets = [], last = null, hint = null } = o;
  const chk = ch.in_check() ? kingSq(ch, ch.turn()) : null;
  const tset = new Set(targets.map(m => m.to));
  let h = '';
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
    const rank = flip ? r + 1 : 8 - r, file = flip ? 7 - c : c, sq = FILES[file] + rank;
    const p = ch.get(sq), dark = (file + rank) % 2 === 1;
    const cls = ['sq', dark ? 'd' : 'l'];
    if (last && (last.from === sq || last.to === sq)) cls.push('last');
    if (sel === sq) cls.push('sel');
    if (chk === sq) cls.push('chk');
    if (hint && (hint.from === sq || hint.to === sq)) cls.push('hint');
    const label = sq + (p ? ', ' + (p.color === 'w' ? 'white ' : 'black ') + PNAME[p.type] : '') + (tset.has(sq) ? ', can move here' : '');
    h += `<button class="${cls.join(' ')}" data-sq="${sq}" aria-label="${label}">` +
      (c === 0 ? `<span class="cr">${rank}</span>` : '') + (r === 7 ? `<span class="cf">${FILES[file]}</span>` : '') +
      (p ? pieceHTML(p.type, p.color) : '') + (tset.has(sq) ? `<i class="${p ? 'cap' : 'dot'}"></i>` : '') + '</button>';
  }
  return h;
}
function lastMove(ch) { const h = ch.history({ verbose: true }); return h.length ? h[h.length - 1] : null; }
const RES_TEXT = { '1-0': 'White won', '0-1': 'Black won', '1/2-1/2': 'Draw' };
const fmtClock = ms => { ms = Math.max(0, ms); const s = Math.ceil(ms / 1000); if (s < 20 && ms > 0) return (ms / 1000).toFixed(1); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
function liveClock(S, ch, over) {
  if (!S || !S.tc) return null;
  let w = S.wt, b = S.bt;
  if (!over && ch.history().length >= 2 && S.lastAt) { const el = Date.now() - S.lastAt; if (ch.turn() === 'w') w -= el; else b -= el; }
  return { w: Math.max(0, w), b: Math.max(0, b) };
}
// clock fields after a move; n = number of moves before it, mover = side that moved
function clockAfterMove(S, n, mover) {
  if (!S.tc) return {};
  const now = Date.now(), out = {};
  if (n >= 2 && S.lastAt) { const k = mover === 'w' ? 'wt' : 'bt'; out[k] = Math.max(0, S[k] - (now - S.lastAt)) + S.tc.i * 1000; }
  if (n + 1 >= 2) out.lastAt = now;
  return out;
}
const clockInit = tc => tc ? { tc, wt: tc.m * 60000, bt: tc.m * 60000, lastAt: null } : { tc: null, wt: null, bt: null, lastAt: null };

/* ---------- computer opponent ---------- */
const LEVELS = ['Beginner', 'Easy', 'Medium', 'Hard'];
let worker = null, workerBad = false, wid = 0;
const waits = {};
function mainThreadEngine() { return window.ChessEngine ? Promise.resolve() : loadScript('engine.js'); }
function getWorker() {
  if (workerBad) return null;
  try {
    if (!worker) {
      worker = new Worker('engine.js');
      worker.onmessage = e => { const f = waits[e.data.id]; if (f) f(e.data); };
      worker.onerror = () => { workerBad = true; worker = null; for (const [id, f] of Object.entries(waits)) { delete waits[id]; f.fail && f.fail(); } };
    }
    return worker;
  } catch (e) { workerBad = true; return null; }
}
function engineMove(moves, level, start) {
  const viaMain = () => mainThreadEngine().then(() => new Promise(r => setTimeout(() => { try { r(window.ChessEngine.pick(moves, level, start)); } catch (e) { r(null); } }, 30)), () => null);
  const w = getWorker(); if (!w) return viaMain();
  return new Promise(res => {
    const id = ++wid;
    const f = d => { delete waits[id]; res(d.move); }; f.fail = () => viaMain().then(res);
    waits[id] = f; w.postMessage({ id, moves, level, start });
  });
}
function engineAnalyze(moves, start, onStep) {
  const viaMain = () => mainThreadEngine().then(() => new Promise(res => {
    const ch = newChess(start); let i = 0; const out = [];
    const step = () => {
      try { const r = window.ChessEngine.analyze([], ch.fen(), null)[0]; out.push(r); onStep(i, r); } catch (e) { return res(out); }
      if (i < moves.length && ch.move(moves[i])) { i++; setTimeout(step, 0); } else res(out);
    };
    step();
  }), () => []);
  const w = getWorker(); if (!w) return viaMain();
  return new Promise(res => {
    const id = ++wid, out = [];
    const f = d => { if (d.done) { delete waits[id]; res(out); } else { out[d.step] = d.r; onStep(d.step, d.r); } };
    f.fail = () => viaMain().then(res);
    waits[id] = f; w.postMessage({ id, kind: 'analyze', moves, start });
  });
}

/* ---------- club data: results log, ratings, badges, puzzles ---------- */
const CLUB = { results: [], tours: [], pz: [], players: {}, unsubs: [], onChange: null, loaded: false, names: {}, chal: [], rush: [], daily: [], seasons: [], potw: null, weekLead: null, teams: [] };
function clubStop() { CLUB.unsubs.forEach(u => { try { u(); } catch (e) {} }); CLUB.unsubs = []; }
function clubStart() {
  clubStop();
  const upd = () => { computeClub(); computeExtras(); applyBoard(); if (CLUB.onChange) CLUB.onChange(); };
  CLUB.unsubs.push(DB.collection('results').orderBy('at', 'desc').limit(1000).onSnapshot(s => { CLUB.results = s.docs.map(d => ({ id: d.id, ...d.data() })); CLUB.loaded = true; upd(); }, () => {}));
  CLUB.unsubs.push(DB.collection('tournaments').orderBy('createdAt', 'desc').limit(100).onSnapshot(s => { CLUB.tours = s.docs.map(d => ({ id: d.id, ...d.data() })).filter(t => Array.isArray(t.players)); upd(); }, () => {}));
  CLUB.unsubs.push(DB.collection('pz').orderBy('rating', 'desc').limit(300).onSnapshot(s => { CLUB.pz = s.docs.map(d => ({ id: d.id, ...d.data() })); upd(); }, () => {}));
  CLUB.unsubs.push(DB.collection('names').limit(500).onSnapshot(s => { const o = {}; s.docs.forEach(d => { const x = d.data(); o[d.id] = { name: x.name, team: x.team || null, av: x.av || null, reset: !x.pin }; }); CLUB.names = o; upd(); }, () => {}));
  CLUB.unsubs.push(DB.collection('challenges').orderBy('at', 'desc').limit(100).onSnapshot(s => { CLUB.chal = s.docs.map(d => ({ id: d.id, ...d.data() })); upd(); }, () => {}));
  CLUB.unsubs.push(DB.collection('rush').orderBy('best', 'desc').limit(200).onSnapshot(s => { CLUB.rush = s.docs.map(d => ({ id: d.id, ...d.data() })); upd(); }, () => {}));
  CLUB.unsubs.push(DB.collection('daily').orderBy('date', 'desc').limit(40).onSnapshot(s => { CLUB.daily = s.docs.map(d => ({ id: d.id, ...d.data() })); upd(); }, () => {}));
}
function computeClub() {
  const P = {};
  const get = (k, name) => P[k] || (P[k] = { k, name, r: 1200, n: 0, w: 0, d: 0, l: 0, hist: [], games: [], h2h: {}, streak: 0, bestStreak: 0, mates: 0, slays: 0, fast: 0, variants: 0, maxR: 1200, champs: 0, tours: 0 });
  const res = CLUB.results.filter(r => r.wk && r.bk && r.wk !== r.bk && RES_TEXT[r.result] && !r.void).sort((a, b) => a.at - b.at);
  for (const g of res) {
    const W = get(g.wk, g.w), B = get(g.bk, g.b);
    W.name = g.w || W.name; B.name = g.b || B.name;
    const sW = g.result === '1-0' ? 1 : g.result === '0-1' ? 0 : .5;
    const std = !g.variant || g.variant === 'standard';
    if (std) {
      const E = 1 / (1 + 10 ** ((B.r - W.r) / 400)), Kw = W.n < 20 ? 40 : 24, Kb = B.n < 20 ? 40 : 24;
      if (sW === 1 && B.r - W.r >= 200) W.slays++;
      if (sW === 0 && W.r - B.r >= 200) B.slays++;
      W.r += Kw * (sW - E); B.r += Kb * ((1 - sW) - (1 - E));
      W.n++; B.n++;
      W.maxR = Math.max(W.maxR, W.r); B.maxR = Math.max(B.maxR, B.r);
      W.hist.push({ at: g.at, r: Math.round(W.r) }); B.hist.push({ at: g.at, r: Math.round(B.r) });
    } else { W.variants++; B.variants++; }
    const rec = (X, Y, s) => {
      if (s === 1) { X.w++; X.streak++; X.bestStreak = Math.max(X.bestStreak, X.streak); } else if (s === 0) { X.l++; X.streak = 0; } else { X.d++; X.streak = 0; }
      const h = X.h2h[Y.k] || (X.h2h[Y.k] = { k: Y.k, w: 0, d: 0, l: 0 });
      if (s === 1) h.w++; else if (s === 0) h.l++; else h.d++;
      if (s === 1 && g.reason === 'checkmate') X.mates++;
      if (s === 1 && g.tc && g.tc.m <= 5) X.fast++;
      X.games.push(g);
    };
    rec(W, B, sW); rec(B, W, 1 - sW);
  }
  for (const t of CLUB.tours) {
    const ks = new Set(t.players.map(nk));
    if (Object.keys(t.results || {}).length) ks.forEach(k => { if (P[k]) P[k].tours++; });
    const ch = champion(t); if (ch != null) { const k = nk(t.players[ch]); if (P[k]) P[k].champs++; }
  }
  const PZ = {}; CLUB.pz.forEach(p => PZ[p.id] = p);
  for (const p of Object.values(P)) { p.r = Math.round(p.r); p.maxR = Math.round(p.maxR); p.pz = PZ[p.k] || null; }
  for (const z of CLUB.pz) if (!P[z.id]) P[z.id] = { k: z.id, name: z.name, r: 1200, n: 0, w: 0, d: 0, l: 0, hist: [], games: [], h2h: {}, streak: 0, bestStreak: 0, mates: 0, slays: 0, fast: 0, variants: 0, maxR: 1200, champs: 0, tours: 0, pz: z };
  CLUB.players = P;
}
const BADGES = [
  { id: 'first', name: 'First win', about: 'Win a game', test: p => p.w >= 1 },
  { id: 'ten', name: 'Ten wins', about: 'Win 10 games', test: p => p.w >= 10 },
  { id: 'regular', name: 'Club regular', about: 'Play 25 games', test: p => p.w + p.d + p.l >= 25 },
  { id: 'mate', name: 'Checkmate artist', about: 'Win 5 games by checkmate', test: p => p.mates >= 5 },
  { id: 'slayer', name: 'Giant slayer', about: 'Beat someone rated 200 or more above you', test: p => p.slays >= 1 },
  { id: 'streak', name: 'Hot streak', about: 'Win 5 games in a row', test: p => p.bestStreak >= 5 },
  { id: 'peace', name: 'Peacemaker', about: 'Draw 5 games', test: p => p.d >= 5 },
  { id: 'blitz', name: 'Speed demon', about: 'Win a game with 5 minutes or less on the clock', test: p => p.fast >= 1 },
  { id: 'explorer', name: 'Explorer', about: 'Play a game of any chess variant', test: p => p.variants >= 1 },
  { id: 'tour', name: 'Competitor', about: 'Play in a tournament', test: p => p.tours >= 1 },
  { id: 'champ', name: 'Champion', about: 'Win a tournament', test: p => p.champs >= 1 },
  { id: 'r1300', name: 'Rising star', about: 'Reach a 1300 club rating', test: p => p.maxR >= 1300 },
  { id: 'r1500', name: 'Club master', about: 'Reach a 1500 club rating', test: p => p.maxR >= 1500 },
  { id: 'pz10', name: 'Puzzle solver', about: 'Solve 10 puzzles', test: p => (p.pz?.solved || 0) >= 10 },
  { id: 'pz1500', name: 'Tactics wizard', about: 'Reach a 1500 puzzle rating', test: p => (p.pz?.best || 0) >= 1500 }
];
const BADGE_ICON = id => {
  const paths = { first: 'M50 18l9 20 22 2-17 15 5 22-19-11-19 11 5-22-17-15 22-2z', champ: 'M30 24h40v14a20 20 0 01-40 0zM44 58h12v12h10v8H34v-8h10z', mate: 'M42 20h16v10h10v12H58v30H42V42H32V30h10z' };
  const txt = { ten: '10', regular: '25', slayer: '⚔', streak: '5×', peace: '½', blitz: '⚡', explorer: '960', tour: 'T', r1300: '1300', r1500: '1500', pz10: '?!', pz1500: '!!' }[id];
  const inner = txt ? `<text x="50" y="52" text-anchor="middle" dominant-baseline="middle" fill="#fff" font-family="'Saira Condensed',Nunito,sans-serif" font-weight="800" font-size="${txt.length > 3 ? 26 : txt.length > 2 ? 32 : 40}">${txt}</text>` : `<path d="${paths[id] || paths.first}" fill="#fff"/>`;
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" fill="var(--royal)"/><circle cx="50" cy="50" r="40" fill="none" stroke="#c3c6cc" stroke-width="3"/>${inner}</svg>`;
};
const ratingOf = name => CLUB.players[nk(name)]?.r ?? 1200;
async function logResult(id, g) {
  // g: {w,b,result,reason,moves,start,variant,tc,source,tour,tourName}
  if (!g.w || !g.b || !RES_TEXT[g.result]) return;
  try { await DB.doc('results/' + id).set({ ...g, wk: nk(g.w), bk: nk(g.b), at: Date.now() }); } catch (e) { dbErr(e); }
}

/* ---------- tournament logic ---------- */
function rrRounds(n, double) {
  const idx = [...Array(n).keys()]; if (n % 2) idx.push(null);
  const m = idx.length, rounds = [];
  let arr = idx.slice();
  for (let r = 0; r < m - 1; r++) {
    const games = [], byes = [];
    for (let i = 0; i < m / 2; i++) {
      let a = arr[i], b = arr[m - 1 - i];
      if ((i === 0 && r % 2 === 1) || (i > 0 && i % 2 === 1)) [a, b] = [b, a];
      if (a === null || b === null) byes.push(a ?? b);
      else games.push({ k: `r${r}m${i}`, w: a, b });
    }
    rounds.push({ games, byes });
    arr = [arr[0], arr[m - 1], ...arr.slice(1, m - 1)];
  }
  if (double) {
    const base = rounds.length;
    rounds.slice(0, base).forEach((rd, r) => rounds.push({ games: rd.games.map((g, i) => ({ k: `r${base + r}m${i}`, w: g.b, b: g.w })), byes: rd.byes }));
  }
  return rounds;
}
function rrStage(idxs, prefix, double) {
  return rrRounds(idxs.length, double).map(rd => ({ games: rd.games.map(g => ({ k: prefix + g.k, w: idxs[g.w], b: idxs[g.b] })), byes: rd.byes.map(i => idxs[i]) }));
}
function groupsOf(t) {
  const n = t.players.length, nG = Math.max(1, Math.ceil(n / (t.gsize || 4)));
  return [...Array(nG)].map((_, g) => t.players.map((_, i) => i).filter(i => i % nG === g));
}
const GL = i => String.fromCharCode(65 + (i % 26)) + (i >= 26 ? Math.floor(i / 26) : '');
function standingsOf(t, idxs, games, byePts) {
  const P = {}; idxs.forEach(i => P[i] = { i, name: t.players[i], pts: 0, w: 0, d: 0, l: 0, gp: 0, sb: 0, bh: 0, opp: [] });
  for (const g of games) {
    const r = t.results?.[g.k]; if (!r || !P[g.w] || !P[g.b]) continue;
    const W = P[g.w], B = P[g.b]; W.gp++; B.gp++; W.opp.push(g.b); B.opp.push(g.w);
    if (r === '1-0') { W.pts += 1; W.w++; B.l++; } else if (r === '0-1') { B.pts += 1; B.w++; W.l++; } else { W.pts += .5; B.pts += .5; W.d++; B.d++; }
  }
  if (byePts) for (const [i, n] of Object.entries(byePts)) if (P[i]) P[i].pts += n;
  for (const g of games) {
    const r = t.results?.[g.k]; if (!r || !P[g.w] || !P[g.b]) continue;
    const W = P[g.w], B = P[g.b];
    if (r === '1-0') W.sb += B.pts; else if (r === '0-1') B.sb += W.pts; else { W.sb += B.pts / 2; B.sb += W.pts / 2; }
  }
  for (const p of Object.values(P)) p.bh = p.opp.reduce((s, o) => s + P[o].pts, 0);
  const tb = t.format === 'swiss' ? (a, b) => b.bh - a.bh || b.sb - a.sb : (a, b) => b.sb - a.sb;
  return Object.values(P).sort((a, b) => b.pts - a.pts || tb(a, b) || b.w - a.w || a.name.localeCompare(b.name));
}
function seedOrder(size) { let s = [0]; while (s.length < size) { const n = s.length * 2; s = s.flatMap(x => [x, n - 1 - x]); } return s; }
function koRounds(t, ent) {
  const n = ent.length; let size = 2; while (size < n) size *= 2;
  const order = seedOrder(size).map(i => i < n ? ent[i] : null);
  const rounds = []; let prev = null;
  for (let r = 0; r < Math.log2(size); r++) {
    const games = [], cnt = size / 2 ** (r + 1);
    for (let i = 0; i < cnt; i++) {
      const k = `kr${r}m${i}`;
      let a, b, wait = false;
      if (r === 0) { a = order[2 * i]; b = order[2 * i + 1]; }
      else { a = prev[2 * i].winner; b = prev[2 * i + 1].winner; wait = prev[2 * i].pending || prev[2 * i + 1].pending; }
      const g = { k, w: a, b, bye: false, pending: false, winner: undefined };
      if (r % 2 === 1 && a != null && b != null) { g.w = b; g.b = a; }
      if (wait) { g.pending = true; g.wait = true; }
      else if (a == null || b == null) { g.bye = true; g.winner = a ?? b; }
      else { const res = t.results?.[k]; if (res === '1-0') g.winner = g.w; else if (res === '0-1') g.winner = g.b; else g.pending = true; }
      games.push(g);
    }
    rounds.push({ games }); prev = games;
  }
  return rounds;
}
function groupStages(t) { return groupsOf(t).map((idxs, g) => ({ g, idxs, rounds: rrStage(idxs, `g${g}`, false) })); }
function koEntrants(t) {
  if (t.format === 'ko') return t.players.map((_, i) => i);
  if (t.format !== 'groups') return null;
  const st = groupStages(t);
  const all = st.flatMap(s => s.rounds.flatMap(r => r.games));
  if (all.some(g => !t.results?.[g.k])) return null;
  const adv = t.adv || 2, tiers = [];
  for (let a = 0; a < adv; a++) {
    const tier = st.map(s => standingsOf(t, s.idxs, s.rounds.flatMap(r => r.games))[a]).filter(Boolean).map(p => p.i);
    tiers.push(a % 2 ? tier.reverse() : tier);
  }
  return tiers.flat();
}
// Swiss
function swissGames(t) { return (t.rounds || []).flatMap((rd, r) => (rd.pairs || []).map((p, i) => ({ k: `s${r}m${i}`, w: p.w, b: p.b, r }))); }
function swissByes(t) { const b = {}; (t.rounds || []).forEach(rd => { if (rd.bye != null) b[rd.bye] = (b[rd.bye] || 0) + 1; }); return b; }
function swissTable(t) { return standingsOf(t, t.players.map((_, i) => i), swissGames(t), swissByes(t)); }
function swissRoundDone(t, r) { const rd = (t.rounds || [])[r]; return !!rd && (rd.pairs || []).every((_, i) => t.results?.[`s${r}m${i}`]); }
function swissPair(t) {
  const n = t.players.length, games = swissGames(t), byes = swissByes(t);
  const info = t.players.map((name, i) => ({ i, name, pts: byes[i] || 0, opp: new Set(), wc: 0, bc: 0, last: null }));
  for (const g of games) {
    const r = t.results?.[g.k];
    info[g.w].opp.add(g.b); info[g.b].opp.add(g.w); info[g.w].wc++; info[g.b].bc++; info[g.w].last = 'w'; info[g.b].last = 'b';
    if (r === '1-0') info[g.w].pts += 1; else if (r === '0-1') info[g.b].pts += 1; else if (r) { info[g.w].pts += .5; info[g.b].pts += .5; }
  }
  let list = info.slice().sort((a, b) => b.pts - a.pts || ratingOf(b.name) - ratingOf(a.name) || a.i - b.i);
  let bye = null;
  if (n % 2) { for (let j = list.length - 1; j >= 0; j--) if (!byes[list[j].i]) { bye = list[j].i; break; } if (bye == null) bye = list[list.length - 1].i; list = list.filter(p => p.i !== bye); }
  let tries = 0;
  const solve = (L, strict) => {
    if (!L.length) return [];
    if (++tries > 40000) return null;
    const a = L[0];
    for (let j = 1; j < L.length; j++) {
      const b = L[j]; if (strict && a.opp.has(b.i)) continue;
      const rest = L.filter((_, x) => x !== 0 && x !== j), sub = solve(rest, strict);
      if (sub) return [[a, b], ...sub];
    }
    return null;
  };
  let pairs = solve(list, true); if (!pairs) { tries = 0; pairs = solve(list, false); }
  return {
    pairs: pairs.map(([a, b]) => {
      const da = a.wc - a.bc, db = b.wc - b.bc;
      let aw = da < db ? true : da > db ? false : a.last !== b.last ? a.last !== 'w' : true;
      return aw ? { w: a.i, b: b.i } : { w: b.i, b: a.i };
    }), bye
  };
}
function allGames(t) {
  if (t.format === 'rr') return rrStage(t.players.map((_, i) => i), '', t.double).flatMap(r => r.games);
  if (t.format === 'swiss') return swissGames(t);
  let list = [];
  if (t.format === 'groups') list = groupStages(t).flatMap(s => s.rounds.flatMap(r => r.games));
  const ent = koEntrants(t);
  if (ent && ent.length > 1) list = list.concat(koRounds(t, ent).flatMap(r => r.games).filter(g => !g.bye && !g.wait));
  return list;
}
function champion(t) {
  if (t.format === 'rr') {
    const g = allGames(t); if (!g.length || g.some(x => !t.results?.[x.k])) return null;
    return standingsOf(t, t.players.map((_, i) => i), g)[0].i;
  }
  if (t.format === 'swiss') {
    const R = (t.rounds || []).length; if (!R || R < t.nrounds || !swissRoundDone(t, R - 1)) return null;
    return swissTable(t)[0].i;
  }
  const ent = koEntrants(t); if (!ent) return null;
  if (ent.length === 1) return ent[0];
  const r = koRounds(t, ent); const f = r[r.length - 1].games[0];
  return f && !f.pending ? f.winner : null;
}
const fmtPts = x => (Math.floor(x) || (x % 1 ? '' : '0')) + (x % 1 ? '½' : '');
const FMT = { swiss: 'Swiss', rr: 'Round robin', groups: 'Round robin groups + knockout', ko: 'Knockout' };

/* ---------- routing ---------- */
let unsubs = [];
const clearSubs = () => { unsubs.forEach(u => { try { u(); } catch (e) {} }); unsubs = []; };
function route() {
  if (!DB) return;
  started = true;
  clearSubs(); closeModal(); G.active = false; BG.active = false; FP.active = false; RUSH.active = false; RUSH.done = true; RUSH.run++; G.thinkId++; REV.active = false; REV.run++; PZ.active = false; CLUB.onChange = null;
  const h = location.hash.slice(1) || 'home';
  window.scrollTo(0, 0);
  const sec = { home: 'home', play: 'home', g: 'home', ladder: 'ladder', p: 'ladder', puzzle: 'puzzle', practice: 'puzzle', review: 'review', rv: 'review', new: 'new', t: 'new' }[h.split('-')[0]] || 'home';
  document.querySelectorAll('nav.sub a').forEach(a => a.setAttribute('aria-current', a.getAttribute('href') === '#' + sec ? 'page' : 'false'));
  if (h === 'play') return viewLocal();
  if (h === 'new') return viewNewTour();
  if (h === 'ladder') return viewLadder();
  if (h === 'puzzle') return viewPuzzle('daily');
  if (h === 'practice') return viewPuzzle('practice');
  if (h === 'rush') return viewRush();
  if (h === 'admin') return viewAdmin();
  if (h === 'privacy') return viewPrivacy();
  if (h === 'review') return viewReview(null);
  if (h.startsWith('rv-')) return viewReview(h.slice(3));
  if (h.startsWith('p-')) return viewProfile(h.slice(2));
  if (h.startsWith('g-')) return viewOnline(h.slice(2).toUpperCase());
  if (h.startsWith('bh-')) return viewBug(h.slice(3).toUpperCase());
  if (h === 'fp-here') return viewFPHere();
  if (h.startsWith('fp-')) return viewFP(h.slice(3).toUpperCase());
  if (h.startsWith('t-')) return viewTour(h.slice(2));
  return viewHome();
}
window.addEventListener('hashchange', route);
const go = h => { if (location.hash === '#' + h) route(); else location.hash = h; };

/* ---------- home ---------- */
const HERO = new Chess();
['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Nf6'].forEach(m => HERO.move(m));
function viewHome() {
  main.innerHTML = `
  <div class="hero"><div class="wrap">
    <div>
      <div class="crest"><img src="shield.png" alt="Papio South Titans shield"><h1>Papio South Chess Club</h1></div>
      <p>Play a friend on one phone, take on the computer, challenge someone on their own phone with a game code, solve the daily puzzle, or run a whole tournament.</p>
      <div id="meCard">${meCardHTML()}</div>
      <div class="btns">
        <button class="wht" id="bLocal">Play a friend here</button>
        <button class="wht" id="bAI">Play the computer</button>
        <button class="pri" id="bOnline">Online game</button>
        <button class="sil" id="bJoin">Join with a code</button>
      </div>
    </div>
    <div class="heroboard"><div class="board" aria-hidden="true" id="heroBoard"></div><button class="sm" id="bPieces2" style="background:rgba(255,255,255,.14);color:#fff;margin-top:10px">Change piece style</button></div>
  </div></div>
  <section style="padding-bottom:0"><div class="wrap">
    <h2>More ways to play</h2>
    <div class="modes">
      <button class="mode" data-mode="rush"><span class="mi">⏱️</span><b>Puzzle Rush</b><span>3 minutes, 3 strikes</span></button>
      <button class="mode" data-mode="chal"><span class="mi">⚔️</span><b>Challenge</b><span>Call out a friend</span></button>
      <button class="mode" data-mode="team"><span class="mi">🤝</span><b>2 vs 2</b><span>Team chess or Hand and Brain</span></button>
      <button class="mode" data-mode="bug"><span class="mi">🔄</span><b>Bughouse</b><span>4 phones, 2 boards</span></button>
      <button class="mode" data-mode="fp"><span class="mi">✚</span><b>4-player chess</b><span>Cross board, 4 armies</span></button>
      <button class="mode" data-mode="wild"><span class="mi">💥</span><b>Wild variants</b><span>Crazyhouse, Atomic, Horde and more</span></button>
    </div>
  </div></section>
  <section><div class="wrap homegrid">
    <div id="chalBox" style="grid-column:1/-1"></div>
    <div class="clubcards" id="clubCards" style="grid-column:1/-1"></div>
    <div>
      <div class="row" style="justify-content:space-between;margin-bottom:12px"><h2 style="margin:0">Club ladder</h2><a href="#ladder" class="go">Full ladder</a></div>
      <div id="miniLadder"><div class="empty">Loading…</div></div>
    </div>
    <a class="card pzcard" href="#puzzle"><span class="note">Puzzle of the day</span><b>${esc(new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' }))}</b><span id="pzToday">Solve today's puzzle and get on the daily board.</span><span class="go">Solve it</span></a>
  </div></section>
  <section style="padding-top:0"><div class="wrap">
    <div class="row" style="justify-content:space-between;margin-bottom:12px"><h2 style="margin:0">Tournaments</h2><button class="pri" id="bNewT">New tournament</button></div>
    <div class="list" id="tourList"><div class="empty">Loading…</div></div>
  </div></section>
  <section style="padding-top:0"><div class="wrap">
    <h2>Live games</h2><p class="note" style="margin:-6px 0 10px">Tap a live game to watch and cheer with emoji.</p>
    <div class="list" id="liveList">${ONLINE ? '<div class="empty">Loading…</div>' : '<div class="empty">Online games need the club website.</div>'}</div>
  </div></section>`;
  $('#heroBoard').innerHTML = boardHTML(HERO, { last: lastMove(HERO) });
  $('#bLocal').onclick = () => newLocalSetup();
  $('#bAI').onclick = () => newAISetup();
  $('#bOnline').onclick = () => newOnlineSetup();
  $('#bJoin').onclick = () => joinByCode();
  $('#bNewT').onclick = () => go('new');
  $('#bPieces2').onclick = openPieces;
  document.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => ({ rush: () => go('rush'), chal: () => challenge(), team: () => (ONLINE ? pickWhere(() => newOnlineSetup(), () => newLocalSetup()) : newLocalSetup()), bug: newBugSetup, fp: newFPSetup, wild: () => newLocalSetup() })[b.dataset.mode]());
  if (!CAN_WRITE) { $('#bNewT').disabled = true; $('#bOnline').disabled = true; }
  const drawClub = () => {
    const el = $('#miniLadder'); if (!el) return;
    const cb = $('#chalBox'); cb.innerHTML = ONLINE ? challengesHTML() : ''; bindChallenges(cb);
    $('#clubCards').innerHTML = clubCardsHTML();
    const top = Object.values(CLUB.players).filter(p => p.n > 0).sort((a, b) => b.r - a.r).slice(0, 5);
    el.innerHTML = top.length ? ladderTable(top, 'mini') : `<div class="empty">${CLUB.loaded ? 'No rated games yet. Play a game to get on the ladder.' : 'Loading…'}</div>`;
    const tl = $('#tourList'); if (!tl) return;
    tl.innerHTML = CLUB.tours.length ? CLUB.tours.slice(0, 20).map(t => {
      const all = allGames(t), done = all.filter(g => t.results?.[g.k]).length, ch = champion(t);
      return `<a class="item" href="#t-${esc(t.id)}"><div><b>${esc(t.name)}</b><div class="meta">${FMT[t.format] || ''} · ${t.players.length} players · ${ch != null ? 'Winner: ' + esc(t.players[ch]) : done + ' games played'}</div></div><span class="go">Open</span></a>`;
    }).join('') : `<div class="empty">${CLUB.loaded ? 'No tournaments yet. Tap New tournament to set one up.' : 'Loading…'}</div>`;
  };
  CLUB.onChange = drawClub; drawClub();
  watchList();
}
function pickWhere(online, here) {
  const m = modal(`<h3>Where are you playing?</h3><div class="row"><button class="pri" data-w="o">Each on our own phone</button><button data-w="h">All on this phone</button><button data-x>Cancel</button></div>`);
  m.querySelector('[data-x]').onclick = closeModal;
  m.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { closeModal(); (b.dataset.w === 'o' ? online : here)(); });
}

/* ---------- ladder and profiles ---------- */
function ladderTable(rows, mode) {
  return `<table class="${mode === 'mini' ? '' : 'stack'} ladder"><thead><tr><th>#</th><th>Player</th><th class="num">Rating</th>${mode === 'mini' ? '' : '<th class="num">Games</th><th class="num">Won</th><th class="num">Drew</th><th class="num">Lost</th>'}</tr></thead><tbody>${rows.map((p, i) => `<tr><td>${i + 1}</td><td><a href="#p-${esc(p.k)}">${avHTML(p.k)}<b>${esc(p.name)}</b></a></td><td class="num"><b>${p.r}</b></td>${mode === 'mini' ? '' : `<td class="num">${p.w + p.d + p.l}</td><td class="num">${p.w}</td><td class="num">${p.d}</td><td class="num">${p.l}</td>`}</tr>`).join('')}</tbody></table>`;
}
function viewLadder() {
  const st = { tab: 'rating' };
  main.innerHTML = `<div class="wrap"><section><h1 style="margin-bottom:6px">Club ladder</h1><p class="note" style="margin:0 0 14px">Everyone starts at 1200. Beat a stronger player and you gain more. Only standard chess games count toward the rating.</p><div class="tabs" role="group" id="lTabs"></div><div id="lBody"></div></section></div>`;
  const draw = () => {
    $('#lTabs').innerHTML = [['rating', 'Ratings'], ['month', 'This month'], ['teams', 'Teams'], ['seasons', 'Seasons'], ['puzzles', 'Puzzles'], ['rush', 'Rush'], ['daily', "Today's puzzle"]].map(([v, l]) => `<button data-t="${v}" aria-pressed="${st.tab === v}">${l}</button>`).join('');
    $('#lTabs').querySelectorAll('[data-t]').forEach(b => b.onclick = () => { st.tab = b.dataset.t; draw(); });
    const P = Object.values(CLUB.players);
    let html = '';
    if (st.tab === 'rating') {
      const rows = P.filter(p => p.n > 0).sort((a, b) => b.r - a.r);
      html = rows.length ? ladderTable(rows) : '<p class="empty">No rated games yet.</p>';
    } else if (st.tab === 'month') {
      const d = new Date(), start = new Date(d.getFullYear(), d.getMonth(), 1).getTime();
      const m = {};
      for (const g of CLUB.results) { if (g.at < start || !g.wk || !g.bk || g.void) continue; for (const [k, n, s] of [[g.wk, g.w, g.result === '1-0' ? 1 : g.result === '0-1' ? 0 : .5], [g.bk, g.b, g.result === '0-1' ? 1 : g.result === '1-0' ? 0 : .5]]) { const x = m[k] || (m[k] = { k, name: n, pts: 0, n: 0 }); x.pts += s; x.n++; } }
      const rows = Object.values(m).sort((a, b) => b.pts - a.pts || b.n - a.n);
      html = rows.length ? `<table class="ladder"><thead><tr><th>#</th><th>Player</th><th class="num">Games</th><th class="num">Points</th></tr></thead><tbody>${rows.map((p, i) => `<tr><td>${i + 1}</td><td><a href="#p-${esc(p.k)}"><b>${esc(p.name)}</b></a></td><td class="num">${p.n}</td><td class="num"><b>${fmtPts(p.pts)}</b></td></tr>`).join('')}</tbody></table><p class="note">A win is 1 point and a draw is ½, counted from the 1st of the month.</p>` : '<p class="empty">No games yet this month.</p>';
    } else if (st.tab === 'teams') {
      html = `<table class="ladder"><thead><tr><th>#</th><th>Team</th><th class="num">Players</th><th class="num">Points</th></tr></thead><tbody>${CLUB.teams.map((t, i) => `<tr><td>${i + 1}</td><td><b>${esc(t.name)}</b></td><td class="num">${t.members}</td><td class="num"><b>${t.pts}</b></td></tr>`).join('')}</tbody></table><p class="note">This month's team battle. Wins are 2 points, draws 1, and each daily puzzle solved is 1. Pick your grade on your profile page.</p>`;
    } else if (st.tab === 'seasons') {
      const pw = CLUB.potw;
      html = `${pw ? `<div class="card" style="margin-bottom:12px"><span class="note">Player of the Week</span><h3>${avOf(pw.k)} <a href="#p-${esc(pw.k)}">${esc(CLUB.players[pw.k]?.name || '')}</a></h3><p class="note" style="margin:4px 0 0">${fmtPts(pw.pts)} points from ${pw.n} games last week.</p></div>` : ''}
        ${CLUB.seasons.length ? `<table class="ladder"><thead><tr><th>Season</th><th>Champion</th><th class="num">Points</th></tr></thead><tbody>${CLUB.seasons.map(x => `<tr><td>${esc(monthName(x.m))}</td><td><a href="#p-${esc(x.k)}">${avHTML(x.k)}<b>${esc(CLUB.players[x.k]?.name || '')}</b></a></td><td class="num">${fmtPts(x.pts)}</td></tr>`).join('')}</tbody></table>` : '<p class="empty">The first season ends at the end of this month.</p>'}
        <p class="note">Each month is a season. Whoever scores the most points that month (win 1, draw ½, at least 2 games) is the season champion and keeps a trophy on their profile. Player of the Week works the same way, Monday to Sunday.</p>`;
    } else if (st.tab === 'rush') {
      html = rushTable() + '<p class="note"><a href="#rush">Play Puzzle Rush</a></p>';
    } else if (st.tab === 'puzzles') {
      const rows = CLUB.pz.filter(z => z.tried > 0).sort((a, b) => b.rating - a.rating);
      html = rows.length ? `<table class="ladder"><thead><tr><th>#</th><th>Player</th><th class="num">Puzzle rating</th><th class="num">Solved</th></tr></thead><tbody>${rows.map((z, i) => `<tr><td>${i + 1}</td><td><a href="#p-${esc(z.id)}"><b>${esc(z.name)}</b></a></td><td class="num"><b>${Math.round(z.rating)}</b></td><td class="num">${z.solved}</td></tr>`).join('')}</tbody></table>` : '<p class="empty">No puzzles solved yet. <a href="#practice">Start practicing</a>.</p>';
    } else {
      html = '<div id="dailyBoard"><p class="empty">Loading…</p></div>';
    }
    $('#lBody').innerHTML = html;
    if (st.tab === 'daily') DB.doc('daily/' + today()).get().then(s => { const el = $('#dailyBoard'); if (el) el.innerHTML = dailyBoardHTML(s.exists ? s.data() : null); }).catch(() => {});
  };
  CLUB.onChange = draw; draw();
}
function dailyBoardHTML(d) {
  const rows = Object.entries(d?.solvers || {}).map(([k, v]) => ({ k, ...v })).sort((a, b) => (a.miss || 0) - (b.miss || 0) || a.ms - b.ms);
  if (!rows.length) return '<p class="empty">Nobody has solved today\'s puzzle yet. <a href="#puzzle">Be the first</a>.</p>';
  return `<table class="ladder"><thead><tr><th>#</th><th>Player</th><th class="num">Time</th><th class="num">Wrong tries</th></tr></thead><tbody>${rows.map((r, i) => `<tr><td>${i + 1}</td><td><a href="#p-${esc(r.k)}"><b>${esc(r.name)}</b></a></td><td class="num">${(r.ms / 1000).toFixed(1)}s</td><td class="num">${r.miss || 0}</td></tr>`).join('')}</tbody></table>`;
}
function sparkline(hist) {
  if (hist.length < 2) return '';
  const W = 600, H = 140, rs = hist.map(h => h.r), lo = Math.min(...rs) - 20, hi = Math.max(...rs) + 20;
  const pts = hist.map((h, i) => `${(i / (hist.length - 1) * W).toFixed(1)},${(H - (h.r - lo) / (hi - lo) * H).toFixed(1)}`).join(' ');
  return `<svg class="spark" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="Rating over time, from ${rs[0]} to ${rs[rs.length - 1]}"><polyline points="${pts}" fill="none" stroke="var(--royal)" stroke-width="4" vector-effect="non-scaling-stroke"/></svg><div class="row note" style="justify-content:space-between"><span>Low ${Math.min(...rs)}</span><span>High ${Math.max(...rs)}</span></div>`;
}
function viewProfile(k) {
  main.innerHTML = `<div class="wrap"><section id="pv"><p>Loading…</p></section></div>`;
  const draw = () => {
    const el = $('#pv'); if (!el) return;
    const p = CLUB.players[k];
    if (!p) { el.innerHTML = CLUB.loaded ? '<h2>No games for this player yet</h2><a href="#ladder">Back to the ladder</a>' : '<p>Loading…</p>'; return; }
    const rank = Object.values(CLUB.players).filter(x => x.n > 0).sort((a, b) => b.r - a.r).findIndex(x => x.k === k) + 1;
    const earned = BADGES.filter(b => b.test(p));
    const h2h = Object.values(p.h2h).map(h => ({ ...h, name: CLUB.players[h.k]?.name || h.k })).sort((a, b) => (b.w + b.d + b.l) - (a.w + a.d + a.l));
    const recent = p.games.slice().sort((a, b) => b.at - a.at).slice(0, 12);
    el.innerHTML = `<a href="#ladder" class="note">Club ladder</a>
      <div class="profhead"><div><h1 style="margin:6px 0">${avHTML(k)}${esc(p.name)}</h1><p class="note" style="margin:0">${rank ? 'Ranked #' + rank + ' in the club' : 'Not rated yet'}${p.tours ? ' · ' + p.tours + ' tournament' + (p.tours > 1 ? 's' : '') : ''}${p.champs ? ' · ' + p.champs + ' title' + (p.champs > 1 ? 's' : '') : ''}${p.team ? ' · ' + esc(TEAMNAME[p.team] || '') : ''}${p.dayStreak ? ' · 🔥 ' + p.dayStreak + '-day streak' : ''}</p>${me.name && nk(me.name) !== k && ONLINE && CLUB.names[k] ? `<div class="row" style="margin-top:10px"><button class="pri sm" data-chal="${esc(p.name)}">Challenge ${esc(p.name)}</button><span class="note">${esc(rivalLine(k))}</span></div>` : ''}</div>
        <div class="bigstats"><div><b>${p.n ? p.r : '–'}</b><span>Rating</span></div><div><b>${p.w}-${p.d}-${p.l}</b><span>Won-drew-lost</span></div><div><b>${p.pz ? Math.round(p.pz.rating) : '–'}</b><span>Puzzle rating</span></div></div></div>
      ${trophiesHTML(p)}
      ${p.hist.length > 1 ? `<div class="card" style="margin:16px 0"><h3 style="margin-bottom:8px">Rating over time</h3>${sparkline(p.hist)}</div>` : ''}
      ${me.name && nk(me.name) === k ? customizeHTML(p) : ''}
      <h2 style="margin-top:24px">Badges <span class="note">${earned.length} of ${BADGES.length}</span></h2>
      <div class="badges">${BADGES.map(b => `<div class="badge${b.test(p) ? '' : ' off'}">${BADGE_ICON(b.id)}<b>${esc(b.name)}</b><span>${esc(b.about)}</span></div>`).join('')}</div>
      <h2 style="margin-top:24px">Head to head</h2>
      ${h2h.length ? `<table class="ladder"><thead><tr><th>Opponent</th><th class="num">Won</th><th class="num">Drew</th><th class="num">Lost</th></tr></thead><tbody>${h2h.map(h => `<tr><td><a href="#p-${esc(h.k)}"><b>${esc(h.name)}</b></a></td><td class="num">${h.w}</td><td class="num">${h.d}</td><td class="num">${h.l}</td></tr>`).join('')}</tbody></table>` : '<p class="empty">No games yet.</p>'}
      <h2 style="margin-top:24px">Recent games</h2>
      <div class="list">${recent.map(g => { const white = g.wk === k, opp = white ? g.b : g.w, s = g.result === '1/2-1/2' ? 'Drew' : (g.result === '1-0') === white ? 'Won' : 'Lost';
        return `<div class="item"><div><b>${s} vs ${esc(opp)}</b><div class="meta">${white ? 'White' : 'Black'} · ${esc(g.reason || '')}${g.variant && g.variant !== 'standard' ? ' · ' + esc(VARIANTS[g.variant]?.name) : ''}${g.tourName ? ' · ' + esc(g.tourName) : ''} · ${ago(g.at)}</div></div>${(g.moves || []).length && canReview(g) ? `<a class="go" href="#rv-${esc(g.id)}">Review</a>` : ''}</div>`; }).join('') || '<p class="empty">No games yet.</p>'}</div>`;
    bindChallenges(el); bindCustomize(el);
  };
  CLUB.onChange = draw; draw();
}

/* ---------- game state shared by local, computer and online ---------- */
const G = { active: false, mode: null, ch: null, sel: null, targets: [], flip: false, doc: null, id: null, writing: false, promo: null, thinking: false, thinkId: 0 };
const S = () => G.mode === 'local' ? G.local : G.doc;
/* team play: 2 vs 2 taking turns, and Hand and Brain */
const TEAMMODES = [['1v1', '1 vs 1'], ['duo', '2 vs 2, take turns'], ['hb', 'Hand and Brain']];
const TEAMABOUT = { duo: 'Two players on each side. Teammates take turns making moves, and no talking about plans!', hb: 'Two players on each side. The brain picks a piece type, like "knight", and the hand must move one of that type. You switch jobs every move.' };
const TEAM = () => (S() || {}).team || null;
const seatName = x => (x && x.n) || 'Open seat';
const teamNames = (t, c) => seatName(t.seats[c + '1']) + ' & ' + seatName(t.seats[c + '2']);
function teamTurn() {
  const t = TEAM(); if (!t) return null;
  const n = G.ch.history().length, c = G.ch.turn(), idx = Math.floor(n / 2) % 2;
  const P = [t.seats[c + '1'] || {}, t.seats[c + '2'] || {}];
  return t.mode === 'hb' ? { c, n, brain: P[idx], hand: P[1 - idx] } : { c, n, mover: P[idx] };
}
function hbPick() { const t = TEAM(), b = (S() || {}).brain; return t && t.mode === 'hb' && b && b.ply === G.ch.history().length ? b.t : null; }
function hbTypes() { const s = new Set(G.ch.moves({ verbose: true }).map(m => m.drop ? null : m.piece).filter(Boolean)); return ['p', 'n', 'b', 'r', 'q', 'k'].filter(t => s.has(t)); }
function setBrain(t) {
  const b = { ply: G.ch.history().length, t };
  if (G.mode === 'local') { G.local.brain = b; saveLocal(); drawAll(); } else pushGame({ brain: b, updatedAt: Date.now() });
}
function sidesFor() {
  if (G.mode === 'local') return G.local.ai ? [G.local.ai.side === 'w' ? 'b' : 'w'] : ['w', 'b'];
  const d = G.doc || {}, s = [];
  if (d.team) { for (const c of ['w', 'b']) if ([1, 2].some(i => d.team.seats[c + i]?.k === me.key)) s.push(c); return s; }
  if (d.wk === me.key) s.push('w'); if (d.bk === me.key) s.push('b');
  return s;
}
function isOver() { return G.mode === 'local' ? !!G.local.result : G.doc?.status === 'over'; }
function canMove() {
  if (isOver() || G.writing || G.thinking) return false;
  if (G.mode === 'online') { const d = G.doc; if (!d || !d.wk || !d.bk) return false; }
  if (!sidesFor().includes(G.ch.turn())) return false;
  const t = TEAM();
  if (t) { const tt = teamTurn(), who = t.mode === 'hb' ? tt.hand : tt.mover; if (G.mode === 'online' && who.k !== me.key) return false; if (t.mode === 'hb' && !hbPick()) return false; }
  return true;
}
function names() { const t = TEAM(); if (t) return { w: teamNames(t, 'w'), b: teamNames(t, 'b') }; return G.mode === 'local' ? { w: G.local.white, b: G.local.black } : { w: G.doc?.white || 'Waiting…', b: G.doc?.black || 'Waiting…' }; }
function gameShell(extraTop = '', reacts = false) {
  main.innerHTML = `<div class="wrap"><div class="game">
    <div><div class="pbar" id="pTop"></div><div class="board" id="board" role="grid" aria-label="Chess board"></div><div class="pbar" id="pBot"></div></div>
    <div class="panel">${extraTop}<div id="gBanner"></div>
      <div><p class="status" id="gStatus" aria-live="polite"></p><p class="note" id="gSub" style="margin:0"></p><p class="note" id="gVar" style="margin:4px 0 0"></p></div>
      <div class="row" id="gActs"></div>${reacts ? reactBar() : ''}
      <div><h3 style="margin-bottom:8px">Moves</h3><div class="moves" id="gMoves"></div></div>
    </div></div></div>`;
  $('#board').addEventListener('click', e => { const b = e.target.closest('[data-sq]'); if (b) onSquare(b.dataset.sq); });
  for (const id of ['#pTop', '#pBot']) $(id).addEventListener('click', e => { const b = e.target.closest('[data-drop]'); if (b) onDrop(b.dataset.drop, b.dataset.c); });
}
function onDrop(t, c) {
  if (!canMove()) return onSquare(null);
  if (c !== G.ch.turn()) return toast("You can only drop on your own turn.");
  if (G.sel === '@' + t) { G.sel = null; G.targets = []; }
  else { G.sel = '@' + t; G.targets = G.ch.moves({ square: '@' + t, verbose: true }); if (!G.targets.length) toast('No square to drop that piece on right now.'); }
  drawBoard(); drawBars();
}
function drawBoard() {
  const el = $('#board'); if (!el) return;
  el.innerHTML = boardHTML(G.ch, { flip: G.flip, sel: G.sel, targets: G.targets, last: lastMove(G.ch) });
  if (G.promo) {
    const c = G.ch.turn();
    const p = document.createElement('div'); p.className = 'promo';
    p.innerHTML = `<div role="dialog" aria-label="Choose a piece">${['q', 'r', 'b', 'n'].map(t => `<button data-p="${t}" aria-label="${PNAME[t]}">${pieceHTML(t, c)}</button>`).join('')}</div>`;
    p.addEventListener('click', e => { e.stopPropagation(); const b = e.target.closest('[data-p]'); const pr = G.promo; G.promo = null; if (b) doMove({ ...pr, promotion: b.dataset.p }); else drawBoard(); });
    el.appendChild(p); p.querySelector('button').focus();
  }
}
function drawBars() {
  const n = names(), cap = captured(G.ch), turn = G.ch.turn(), over = isOver();
  const bar = c => {
    const took = c === 'w' ? cap.byW : cap.byB, oc = c === 'w' ? 'b' : 'w', adv = c === 'w' ? cap.diff : -cap.diff;
    const clk = S()?.tc ? `<span class="clk" id="clk-${c}"></span>` : (!over && turn === c ? `<span class="turn">${G.thinking && G.local?.ai?.side === c ? 'Thinking…' : 'To move'}</span>` : '');
    const v = (S() || {}).variant;
    if (POCKETS.has(v) && G.ch.pocket) { const pk = G.ch.pocket(c) || {};
      return `<span class="sw ${c}"></span><span class="nm">${esc(n[c])}</span><span class="pocket">${['q', 'r', 'b', 'n', 'p'].filter(t => pk[t]).map(t => `<button type="button" class="pk${G.sel === '@' + t && turn === c ? ' on' : ''}" data-drop="${t}" data-c="${c}" aria-label="Drop a ${PNAME[t]} (${pk[t]} left)">${pieceHTML(t, c)}${pk[t] > 1 ? `<b>${pk[t]}</b>` : ''}</button>`).join('') || '<span class="note">Stash empty</span>'}</span>${clk}`; }
    if (v === 'horde') return `<span class="sw ${c}"></span><span class="nm">${esc(n[c])}</span>${clk}`;
    return `<span class="sw ${c}"></span><span class="nm">${esc(n[c])}</span><span class="cap">${took.map(t => `<span class="capi">${pieceHTML(t, oc)}</span>`).join('')}</span>${adv > 0 ? `<span class="adv">+${adv}</span>` : ''}${clk}`;
  };
  const bottom = G.flip ? 'b' : 'w';
  $('#pBot').innerHTML = bar(bottom); $('#pTop').innerHTML = bar(bottom === 'w' ? 'b' : 'w');
  tickClock();
}
function tickClock() {
  if (!G.active || !G.ch) return;
  const st = S(); if (!st || !st.tc) return;
  const over = isOver(), c = liveClock(st, G.ch, over); if (!c) return;
  for (const side of ['w', 'b']) {
    const el = $('#clk-' + side); if (!el) continue;
    el.textContent = fmtClock(c[side]);
    el.classList.toggle('on', !over && G.ch.turn() === side && G.ch.history().length >= 2);
    el.classList.toggle('low', c[side] < 20000);
  }
  if (!over && G.ch.history().length >= 2 && c[G.ch.turn()] <= 0) flagFall(G.ch.turn());
}
setInterval(tickClock, 200);
function flagFall(side) {
  if (G.flagging) return;
  const result = side === 'w' ? '0-1' : '1-0';
  const fields = { [side === 'w' ? 'wt' : 'bt']: 0 };
  if (G.mode === 'local') {
    Object.assign(G.local, fields, { result, reason: 'ran out of time' }); G.thinkId++; G.thinking = false;
    saveLocal(); drawAll(); localFinished();
  } else {
    if (!sidesFor().length) return;
    G.flagging = true;
    pushGame({ ...fields, status: 'over', result, reason: 'ran out of time', drawOffer: null, updatedAt: Date.now() }, { result, reason: 'ran out of time' }).then(() => { G.flagging = false; });
  }
}
function drawMoves() {
  const h = G.ch.history(); let s = '';
  for (let i = 0; i < h.length; i += 2) s += `<span class="n">${i / 2 + 1}.</span><span${i === h.length - 1 ? ' class="cur"' : ''}>${esc(h[i])}</span><span${i + 1 === h.length - 1 ? ' class="cur"' : ''}>${esc(h[i + 1] || '')}</span>`;
  const el = $('#gMoves'); el.innerHTML = s || '<span class="n" style="grid-column:1/-1">No moves yet</span>';
  el.scrollTop = el.scrollHeight;
}
function overText(result, reason, n) {
  if (result === '1/2-1/2') return { h: "It's a draw!", s: 'Draw by ' + reason + '.' };
  const win = result === '1-0' ? n.w : n.b;
  if (reason === 'checkmate') return { h: 'Checkmate! ' + win + ' wins!', s: '' };
  if (reason === 'king exploded') return { h: win + ' wins!', s: 'Won by blowing up the other king.' };
  if (reason === 'horde wiped out') return { h: win + ' wins!', s: 'Won by wiping out the whole horde.' };
  if (reason === 'king reached the hill' || reason === 'third check') return { h: win + ' wins!', s: 'Won by ' + (reason === 'third check' ? 'giving the third check.' : 'getting the king to the center.') };
  return { h: win + ' wins!', s: 'Won because the other player ' + (reason === 'resigned' ? 'resigned.' : reason + '.') };
}
function drawVar() {
  const el = $('#gVar'); if (!el) return;
  const st = S() || {}, v = st.variant || 'standard', parts = [];
  if (v !== 'standard') parts.push(VARIANTS[v].name + ': ' + VARIANTS[v].about);
  if (v === 'threecheck') { const c = checksGiven(G.ch); parts.push(`Checks given: White ${c.w}, Black ${c.b}.`); }
  if (st.tc) parts.push('Clock: ' + tcLabel(st.tc) + '. Clocks start after each side\'s first move.');
  el.textContent = parts.join(' ');
}
function drawAll() { if (!$('#board')) return; drawBoard(); drawBars(); drawMoves(); drawStatus(); drawVar(); }
function onSquare(sq) {
  if (G.promo) return;
  if (sq === null || !canMove()) {
    if (G.thinking) toast('The computer is thinking.');
    else if (!isOver() && G.mode === 'online' && !sidesFor().length) toast('You are watching this game.');
    else if (!isOver() && G.mode === 'online' && G.doc && (!G.doc.wk || !G.doc.bk)) toast('Waiting for the other player to join.');
    else if (!isOver() && TEAM() && TEAM().mode === 'hb' && !hbPick()) toast('Waiting for the brain to pick a piece type.');
    else if (!isOver() && TEAM()) { const tt = teamTurn(); toast("It's " + seatName(tt.hand || tt.mover) + "'s move."); }
    else if (!isOver() && G.mode === 'online') toast("It's the other player's turn.");
    return;
  }
  const p = G.ch.get(sq);
  const pick = hbPick();
  if (pick && p && p.color === G.ch.turn() && p.type !== pick && !(G.sel && G.targets.some(m => m.to === sq))) return toast('The brain picked ' + PNAME[pick] + '. Move a ' + PNAME[pick] + '.');
  if (G.sel) {
    const mv = G.targets.find(m => m.to === sq);
    if (mv && mv.drop) return doMove({ drop: true, piece: mv.piece, to: sq });
    if (mv) {
      if (mv.flags.includes('p')) { G.promo = { from: G.sel, to: sq }; G.sel = null; G.targets = []; drawBoard(); return; }
      return doMove({ from: G.sel, to: sq });
    }
  }
  const was = G.sel;
  if (p && p.color === G.ch.turn() && G.sel !== sq) { G.sel = sq; G.targets = G.ch.moves({ square: sq, verbose: true }); }
  else { G.sel = null; G.targets = []; }
  drawBoard(); if (was && was[0] === '@') drawBars();
}
function doMove(m) {
  const st = S(), n = G.ch.history().length, mover = G.ch.turn();
  if (st.tc) { const c = liveClock(st, G.ch, false); if (n >= 2 && c[mover] <= 0) { flagFall(mover); return; } }
  const res = G.ch.move(m);
  G.sel = null; G.targets = [];
  if (!res) { drawBoard(); return; }
  const out = outcome(G.ch, st.variant), clk = clockAfterMove(st, n, mover);
  if (G.mode === 'local') {
    Object.assign(G.local, clk);
    G.local.moves = G.ch.history();
    if (out) { G.local.result = out.result; G.local.reason = out.reason; }
    if (G.local.flipEach && !out) G.flip = G.ch.turn() === 'b';
    saveLocal(); drawAll();
    if (out) localFinished(); else maybeAI();
  } else {
    drawAll();
    const patch = { moves: G.ch.history(), fen: G.ch.fen(), updatedAt: Date.now(), drawOffer: null, ...clk };
    if (out) Object.assign(patch, { status: 'over', result: out.result, reason: out.reason });
    pushGame(patch, out);
  }
}

/* ---------- local and computer games ---------- */
function saveLocal() { LS.set('cc.local', G.local); }
const varOpts = ai => Object.entries(VARIANTS).filter(([k]) => !ai || k === 'standard' || k === 'chess960').map(([k, v]) => [k, v.name]);
const canReview = g => !VCH.has(g?.variant);
function setupExtras(ai) {
  return `<div><div style="font-weight:800;margin-bottom:6px">Clock</div>${seg('tc', TCS, LS.get('cc.tc', 'none'))}</div>
    <div><div style="font-weight:800;margin-bottom:6px">Game type</div>${seg('var', varOpts(ai), 'standard')}<p class="note" id="varNote" style="margin:6px 0 0">${VARIANTS.standard.about}</p></div>`;
}
function bindExtras(m, st) {
  st.tc = LS.get('cc.tc', 'none'); st.variant = 'standard';
  bindSeg(m, 'tc', v => { st.tc = v; LS.set('cc.tc', v); });
  bindSeg(m, 'var', v => { st.variant = v; m.querySelector('#varNote').textContent = VARIANTS[v].about; });
}
const startFor = v => v === 'chess960' ? rand960() : null;
function newLocalSetup(pre) {
  const st = {};
  const m = modal(`<form><h3 style="margin-bottom:12px">Play a friend on this phone</h3>
    <div class="field"><label for="lw">White</label><input type="text" id="lw" maxlength="24" list="clubNames" value="${esc(pre?.white || me.name || '')}" placeholder="Name"></div>
    <div class="field"><label for="lb">Black</label><input type="text" id="lb" maxlength="24" list="clubNames" value="${esc(pre?.black || '')}" placeholder="Name"></div>${nameList()}
    ${pre?.tour ? '' : `<div class="field"><div style="font-weight:800;margin-bottom:6px">Players</div>${seg('mode', TEAMMODES, '1v1')}<p class="note" id="modeNote" style="margin:6px 0 0"></p></div>
    <div id="teamF" style="display:none"><div class="field"><label for="lw2">White teammate</label><input type="text" id="lw2" maxlength="24" list="clubNames" placeholder="Name"></div><div class="field"><label for="lb2">Black teammate</label><input type="text" id="lb2" maxlength="24" list="clubNames" placeholder="Name"></div></div>`}
    ${pre?.tour ? '' : setupExtras(false)}
    <label style="display:flex;gap:8px;align-items:center;margin:12px 0"><input type="checkbox" id="lf" checked style="width:22px;height:22px"> Turn the board around after each move</label>
    ${pre?.tour ? '' : '<label id="lrWrap" style="display:flex;gap:8px;align-items:center;margin-bottom:12px"><input type="checkbox" id="lr" checked style="width:22px;height:22px"> Count for club ratings and badges</label>'}
    <div class="row"><button class="pri">Start game</button><button type="button" data-x>Cancel</button></div></form>`);
  st.mode = '1v1';
  if (!pre?.tour) { bindExtras(m, st); bindSeg(m, 'mode', v => { st.mode = v; $('#teamF').style.display = v === '1v1' ? 'none' : ''; $('#lrWrap').style.display = v === '1v1' ? 'flex' : 'none'; $('#modeNote').textContent = TEAMABOUT[v] || ''; }); }
  m.querySelector('[data-x]').onclick = closeModal;
  m.querySelector('form').onsubmit = e => {
    e.preventDefault();
    const w = $('#lw').value.trim(), b = $('#lb').value.trim();
    if (st.mode !== '1v1') {
      const w2 = $('#lw2').value.trim(), b2 = $('#lb2').value.trim(), variant = st.variant, tc = parseTC(st.tc);
      const team = { mode: st.mode, seats: { w1: { n: w || 'White 1' }, w2: { n: w2 || 'White 2' }, b1: { n: b || 'Black 1' }, b2: { n: b2 || 'Black 2' } } };
      G.local = { white: teamNames(team, 'w'), black: teamNames(team, 'b'), team, brain: null, moves: [], result: null, reason: null, flipEach: $('#lf').checked, tour: null, ai: null, rated: false, rid: rid(10), variant, start: startFor(variant), ...clockInit(tc) };
      saveLocal(); closeModal(); return go('play');
    }
    const rated = pre?.tour ? true : $('#lr').checked;
    if (rated && (!w || !b)) return toast('Type both names so the game counts for ratings.');
    if (rated && nk(w) === nk(b)) return toast('Use two different names.');
    const tc = pre?.tour ? pre.tc || null : parseTC(st.tc), variant = pre?.tour ? 'standard' : st.variant, flipEach = $('#lf').checked;
    closeModal();
    (async () => {
      let W = w, B = b;
      if (rated) {
        for (const [nm, side] of [[w, 'White'], [b, 'Black']]) {
          if (me.name && nk(nm) === nk(me.name)) continue;
          const got = await pinCheck(nm, { who: side });
          if (!got) return toast('Game not started. Each player needs their PIN for a rated game.');
          if (side === 'White') W = got; else B = got;
        }
      }
    G.local = { white: W || 'White', black: B || 'Black', moves: [], result: null, reason: null, flipEach, tour: pre?.tour || null, ai: null, rated, rid: rid(10), variant, start: startFor(variant), ...clockInit(tc) };
    saveLocal(); go('play');
    })();
  };
}
function newAISetup() {
  const st = { side: 'w', level: LS.get('cc.level', 1) };
  const m = modal(`<h3>Play the computer</h3>
    <div><div style="font-weight:800;margin-bottom:6px">How strong?</div><div class="lvls">${LEVELS.map((l, i) => `<button data-l="${i}" aria-pressed="${i === st.level}">${l}</button>`).join('')}</div></div>
    <div><div style="font-weight:800;margin-bottom:6px">You play</div>${seg('side', [['w', 'White'], ['b', 'Black'], ['r', 'Surprise me']], 'w')}</div>
    ${setupExtras(true)}
    <div class="row"><button class="pri" id="aiGo">Start</button><button data-x>Cancel</button></div>`);
  bindExtras(m, st);
  m.querySelector('[data-x]').onclick = closeModal;
  m.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { st.level = +b.dataset.l; m.querySelectorAll('[data-l]').forEach(x => x.setAttribute('aria-pressed', x === b)); });
  bindSeg(m, 'side', v => st.side = v);
  $('#aiGo').onclick = () => {
    const you = st.side === 'r' ? (Math.random() < .5 ? 'w' : 'b') : st.side;
    LS.set('cc.level', st.level);
    const comp = 'Computer (' + LEVELS[st.level] + ')', human = me.name || 'You';
    G.local = { white: you === 'w' ? human : comp, black: you === 'b' ? human : comp, moves: [], result: null, reason: null, flipEach: false, tour: null, ai: { side: you === 'w' ? 'b' : 'w', level: st.level }, variant: st.variant, start: startFor(st.variant), ...clockInit(parseTC(st.tc)) };
    saveLocal(); closeModal(); go('play');
  };
}
function maybeAI() {
  const L = G.local; if (!L.ai || L.result || G.ch.turn() !== L.ai.side || !G.active) return;
  G.thinking = true; drawBars(); drawStatus();
  const my = ++G.thinkId, t0 = Date.now(), moves = G.ch.history();
  engineMove(moves, L.ai.level, L.start).then(mv => {
    setTimeout(() => {
      if (my !== G.thinkId || !G.active || G.mode !== 'local') return;
      G.thinking = false;
      if (!mv) { toast('The computer could not move.'); drawAll(); return; }
      doMove(mv);
    }, Math.max(0, 450 - (Date.now() - t0)));
  });
}
function viewLocal() {
  G.local = LS.get('cc.local', null);
  if (!G.local) G.local = { white: me.name || 'White', black: 'Black', moves: [], result: null, flipEach: true };
  Object.assign(G, { active: true, mode: 'local', ch: fromMoves(G.local.moves, G.local.start, G.local.variant), sel: null, targets: [], promo: null, doc: null, thinking: false, flagging: false });
  G.flip = G.local.ai ? G.local.ai.side === 'w' : !!(G.local.flipEach && G.ch.turn() === 'b' && !G.local.result);
  gameShell(G.local.tour ? `<a class="note" href="#t-${esc(G.local.tour.id)}">Back to ${esc(G.local.tour.name || 'tournament')}</a>` : '');
  drawAll(); maybeAI();
}
function goReview(moves, start, w, b, variant) { REV.src = { moves, start, w, b, variant }; REV.fresh = true; go('review'); }
function drawStatus() {
  if (!$('#gStatus')) return;
  const n = names(), over = isOver(), acts = [];
  let st = '', sub = '';
  $('#gBanner').innerHTML = '';
  if (G.mode === 'local') {
    const L = G.local;
    if (over) {
      const o = overText(L.result, L.reason, n);
      $('#gBanner').innerHTML = `<div class="banner"><h3>${esc(o.h)}</h3>${o.s ? `<p style="margin:4px 0 0">${esc(o.s)}</p>` : ''}<div class="row">${canReview(S()) ? '<button id="bRev">Review the game</button>' : ''}<button id="bRe">Play again</button>${L.tour ? `<button id="bBack">Back to tournament</button>` : ''}</div></div>`;
    } else if (G.thinking) st = 'The computer is thinking…';
    else if (L.team) teamStatus(x => { st = x[0]; sub = x[1]; });
    else {
      st = (G.ch.in_check() ? 'Check! ' : '') + (L.ai ? 'Your turn' : n[G.ch.turn()] + "'s turn");
      sub = 'Tap a piece, then tap where it should go.';
    }
    acts.push(`<button id="bUndo" ${!G.ch.history().length || (over && (L.tour || L.rated)) || G.thinking ? 'disabled' : ''}>${L.ai ? 'Take back' : 'Undo'}</button>`, `<button id="bFlip">Turn board</button>`);
    if (!over && !L.ai) acts.push(`<button id="bDraw">Agree a draw</button>`);
    if (!over) acts.push(`<button id="bResign">Resign</button>`);
    acts.push(`<button id="bNew">New game</button>`);
  } else {
    const d = G.doc || {}, mine = sidesFor();
    if (over) {
      const o = overText(d.result, d.reason, n), koDraw = d.tour && d.tour.ko && d.result === '1/2-1/2';
      $('#gBanner').innerHTML = `<div class="banner"><h3>${esc(o.h)}</h3>${o.s ? `<p style="margin:4px 0 0">${esc(o.s)}</p>` : ''}${koDraw ? '<p style="margin:4px 0 0">Knockout games need a winner, so play again.</p>' : ''}<div class="row">${canReview(S()) ? '<button id="bRev">Review the game</button>' : ''}${d.rematch ? `<button id="bGoRe">Go to the ${koDraw ? 'replay' : 'rematch'}</button>` : mine.length && CAN_WRITE && (!d.tour || koDraw) ? `<button id="bRe">${koDraw ? 'Play again for the win' : 'Rematch'}</button>` : ''}${d.tour ? `<button id="bBack">Back to tournament</button>` : ''}</div></div>`;
    } else if (d.team && (!d.wk || !d.bk)) {
      st = 'Waiting for players'; sub = 'Each player opens this game on their own phone and joins a team. The game starts when all 4 seats are taken.';
    } else if (d.team) teamStatus(x => { st = x[0]; sub = x[1]; });
    else if (!d.wk || !d.bk) {
      st = 'Waiting for players';
      sub = d.tour ? 'Each player opens this game on their own phone and taps their name.' : 'Tell your friend the code above, or they can find this game on the home page.';
    } else {
      st = (G.ch.in_check() ? 'Check! ' : '') + (mine.includes(G.ch.turn()) ? 'Your turn' : n[G.ch.turn()] + "'s turn");
      sub = mine.length ? 'You are playing ' + (mine.length === 2 ? 'both sides' : mine[0] === 'w' ? 'White' : 'Black') + '.' : 'You are watching.';
      if (d.drawOffer && mine.length && !mine.includes(d.drawOffer)) $('#gBanner').innerHTML = `<div class="banner"><h3>${esc(n[d.drawOffer])} offers a draw</h3><div class="row"><button id="bAcc">Accept draw</button><button id="bDec">Keep playing</button></div></div>`;
      else if (d.drawOffer && mine.includes(d.drawOffer)) sub += ' You offered a draw.';
    }
    if (mine.length && !over && d.wk && d.bk) acts.push(`<button id="bDraw" ${d.drawOffer ? 'disabled' : ''}>Offer a draw</button>`, `<button id="bResign">Resign</button>`);
    acts.push(`<button id="bFlip">Turn board</button>`);
  }
  $('#gStatus').textContent = st; $('#gSub').textContent = sub;
  const t = TEAM(), tt = t && teamTurn();
  if (t && t.mode === 'hb' && !isOver() && (G.mode === 'local' || (G.doc.wk && G.doc.bk)) && !hbPick()) {
    const mineB = G.mode === 'local' || tt.brain.k === me.key;
    $('#gBanner').innerHTML += `<div class="card hbpick"><b>${esc(seatName(tt.brain))}, you're the brain.</b> ${mineB ? 'Pick a piece type:' : 'Waiting for them to pick.'}${mineB ? `<div class="row" style="margin-top:8px">${hbTypes().map(x => `<button class="hbt" data-hb="${x}">${pieceHTML(x, tt.c)}<span>${PNAME[x]}</span></button>`).join('')}</div>` : ''}</div>`;
    $('#gBanner').querySelectorAll('[data-hb]').forEach(b => b.onclick = () => setBrain(b.dataset.hb));
  }
  $('#gActs').innerHTML = acts.join('');
  bindActs();
}
function teamStatus(set) {
  const t = TEAM(), tt = teamTurn(), side = tt.c === 'w' ? 'White' : 'Black', chk = G.ch.in_check() ? 'Check! ' : '';
  const you = x => G.mode === 'online' && x.k === me.key;
  if (t.mode === 'duo') return set([chk + (you(tt.mover) ? 'Your move' : seatName(tt.mover) + "'s move") + ' for ' + side, 'Teammates take turns. Tap a piece, then where it should go.']);
  const pick = hbPick();
  if (!pick) return set([chk + side + ': the brain picks', seatName(tt.brain) + ' picks a piece type, then ' + seatName(tt.hand) + ' moves one.']);
  set([chk + (you(tt.hand) ? 'Your move' : seatName(tt.hand) + "'s move") + ': ' + PNAME[pick], seatName(tt.brain) + ' picked ' + PNAME[pick] + '. Move any ' + PNAME[pick] + ' you like.']);
}
function bindActs() {
  const on = (id, f) => { const b = $('#' + id); if (b) b.onclick = f; };
  on('bFlip', () => { G.flip = !G.flip; if (G.mode === 'local') { G.local.flipEach = false; saveLocal(); } drawAll(); });
  const st = S() || {};
  on('bRev', () => goReview(G.ch.history(), st.start || null, names().w, names().b, st.variant));
  if (G.mode === 'local') {
    const L = G.local;
    on('bRe', () => {
      const fresh = { moves: [], result: null, reason: null, saved: false, brain: null, rid: rid(10), start: startFor(L.variant), ...clockInit(L.tc) };
      if (L.ai) { G.local = { ...L, ...fresh, white: L.black, black: L.white, ai: { ...L.ai, side: L.ai.side === 'w' ? 'b' : 'w' } }; saveLocal(); route(); }
      else if (L.tour) newLocalSetup({ white: L.black, black: L.white, tour: L.result === '1/2-1/2' && L.tour.ko ? L.tour : null, tc: L.tc });
      else { G.local = { ...L, ...fresh, white: L.black, black: L.white, team: L.team ? { mode: L.team.mode, seats: { w1: L.team.seats.b1, w2: L.team.seats.b2, b1: L.team.seats.w1, b2: L.team.seats.w2 } } : null }; saveLocal(); route(); }
    });
    on('bBack', () => go('t-' + L.tour.id));
    on('bUndo', () => {
      G.thinkId++; G.thinking = false;
      G.ch.undo();
      if (L.ai && G.ch.turn() === L.ai.side && G.ch.history().length) G.ch.undo();
      L.moves = G.ch.history(); L.result = null; L.reason = null;
      if (L.flipEach) G.flip = G.ch.turn() === 'b';
      if (L.tc && L.moves.length >= 2) L.lastAt = Date.now();
      saveLocal(); drawAll(); maybeAI();
    });
    on('bNew', async () => {
      if (G.ch.history().length && !isOver() && !(await ask('Start a new game? This one will be lost.', 'New game'))) return;
      if (L.ai) newAISetup(); else newLocalSetup({ white: L.white, black: L.black });
    });
    on('bDraw', async () => { if (await ask('Do both players agree to a draw?', 'Yes, draw')) { L.result = '1/2-1/2'; L.reason = 'agreement'; saveLocal(); drawAll(); localFinished(); } });
    on('bResign', async () => {
      const t = L.ai ? (L.ai.side === 'w' ? 'b' : 'w') : G.ch.turn();
      if (await ask((L.ai ? 'Do you' : L[t === 'w' ? 'white' : 'black'] + ', do you') + ' want to resign?', 'Resign')) { G.thinkId++; G.thinking = false; L.result = t === 'w' ? '0-1' : '1-0'; L.reason = 'resigned'; saveLocal(); drawAll(); localFinished(); }
    });
  } else {
    const d = G.doc || {}, mine = sidesFor();
    on('bDraw', () => pushGame({ drawOffer: mine.length === 1 ? mine[0] : G.ch.turn(), updatedAt: Date.now() }));
    on('bAcc', () => pushGame({ status: 'over', result: '1/2-1/2', reason: 'agreement', drawOffer: null, updatedAt: Date.now() }, { result: '1/2-1/2', reason: 'agreement' }));
    on('bDec', () => pushGame({ drawOffer: null, updatedAt: Date.now() }));
    on('bResign', async () => {
      if (!(await ask('Do you really want to resign?', 'Resign'))) return;
      const side = mine.length === 1 ? mine[0] : G.ch.turn(), result = side === 'w' ? '0-1' : '1-0';
      pushGame({ status: 'over', result, reason: 'resigned', drawOffer: null, updatedAt: Date.now() }, { result, reason: 'resigned' });
    });
    on('bRe', () => rematch());
    on('bGoRe', () => go('g-' + d.rematch));
    on('bBack', () => go('t-' + d.tour.id));
  }
}
async function localFinished() {
  const L = G.local; if (!L.result || L.saved || L.ai || L.team) return;
  if (L.tour) {
    if (L.tour.ko && L.result === '1/2-1/2') { toast('Knockout games need a winner. Play again!'); return; }
    try {
      await DB.doc('tournaments/' + L.tour.id).update({ results: { [L.tour.k]: L.result }, updatedAt: Date.now() });
      await logResult(`t-${L.tour.id}-${L.tour.k}`, { w: L.white, b: L.black, result: L.result, reason: L.reason, moves: L.moves, start: L.start || null, variant: 'standard', tc: L.tc || null, source: 'tour', tour: L.tour.id, tourName: L.tour.name || '' });
      L.saved = true; saveLocal(); toast('Result saved to the tournament.');
    } catch (e) { dbErr(e); }
  } else if (L.rated) {
    await logResult('l-' + (L.rid || rid(10)), { w: L.white, b: L.black, result: L.result, reason: L.reason, moves: L.moves, start: L.start || null, variant: L.variant || 'standard', tc: L.tc || null, source: 'local', tour: null, tourName: '' });
    L.saved = true; saveLocal(); toast('Saved to the club ladder.');
  }
}

/* ---------- online games ---------- */
async function newCode() {
  for (let i = 0; i < 6; i++) { const c = rid(5, CODE_ABC); const s = await DB.doc('games/' + c).get(); if (!s.exists) return c; }
  return rid(7, CODE_ABC);
}
async function createGame(fields) {
  const id = await newCode(), now = Date.now();
  const variant = fields.variant || 'standard';
  const start = fields.start !== undefined ? fields.start : startFor(variant);
  const d = { white: '', black: '', wk: null, bk: null, moves: [], status: 'waiting', result: null, reason: null, drawOffer: null, tour: null, tourName: null, rematch: null, createdAt: now, updatedAt: now, variant, ...clockInit(fields.tc || null), ...fields, start };
  d.fen = newChess(start, variant).fen();
  if (d.wk && d.bk) d.status = 'playing';
  await DB.doc('games/' + id).set(d);
  return id;
}
async function newOnlineSetup() {
  if (!ONLINE) return toast('Online games need the club website.');
  const name = await ensureName(); if (!name) return;
  const st = { side: 'w' };
  const m = modal(`<h3>Start an online game</h3>
    <div><div style="font-weight:800;margin-bottom:6px">Players</div>${seg('mode', TEAMMODES, '1v1')}<p class="note" id="modeNote" style="margin:6px 0 0"></p></div>
    <div><div style="font-weight:800;margin-bottom:6px">Your color</div>${seg('side', [['w', 'White'], ['b', 'Black'], ['r', 'Surprise me']], 'w')}</div>
    ${setupExtras(false)}
    <div class="row"><button class="pri" id="onGo">Create game</button><button data-x>Cancel</button></div>`);
  st.mode = '1v1';
  bindExtras(m, st); bindSeg(m, 'side', v => st.side = v); bindSeg(m, 'mode', v => { st.mode = v; $('#modeNote').textContent = TEAMABOUT[v] || ''; });
  m.querySelector('[data-x]').onclick = closeModal;
  $('#onGo').onclick = async () => {
    const c = st.side === 'r' ? (Math.random() < .5 ? 'w' : 'b') : st.side;
    closeModal();
    if (st.mode !== '1v1') {
      const seats = { w1: null, w2: null, b1: null, b2: null }; seats[c + '1'] = { n: name, k: me.key };
      try { go('g-' + await createGame({ team: { mode: st.mode, seats }, variant: st.variant, tc: parseTC(st.tc) })); } catch (e) { dbErr(e); }
      return;
    }
    try { go('g-' + await createGame({ ...(c === 'w' ? { white: name, wk: me.key } : { black: name, bk: me.key }), variant: st.variant, tc: parseTC(st.tc) })); } catch (e) { dbErr(e); }
  };
}
function joinByCode() {
  if (!ONLINE) return toast('Online games need the club website.');
  const m = modal(`<form><label for="jc" style="font-weight:800;display:block;margin-bottom:8px">Game code</label><input type="text" id="jc" maxlength="7" autocapitalize="characters" autocomplete="off" style="text-transform:uppercase;letter-spacing:.15em;font-size:22px"><div class="row" style="margin-top:12px"><button class="pri">Join</button><button type="button" data-x>Cancel</button></div></form>`);
  m.querySelector('[data-x]').onclick = closeModal;
  m.querySelector('form').onsubmit = async e => {
    e.preventDefault(); const c = $('#jc').value.trim().toUpperCase().replace(/[^A-Z0-9]/g, ''); if (!c) return;
    closeModal();
    try { for (const [col, pre] of [['games', 'g-'], ['bug', 'bh-'], ['fp', 'fp-']]) if ((await DB.doc(col + '/' + c).get()).exists) return go(pre + c); } catch (x) {}
    go('g-' + c);
  };
}
function viewOnline(id) {
  if (!ONLINE) { main.innerHTML = `<div class="wrap"><section><h2>Online game</h2><p>Online games need the club website.</p><a href="#home">Back home</a></section></div>`; return; }
  Object.assign(G, { active: true, mode: 'online', id, ch: new Chess(), sel: null, targets: [], promo: null, doc: null, writing: false, flipSet: false, thinking: false, flagging: false });
  gameShell(`<div class="card"><div class="note">Game code</div><div class="code">${esc(id)}</div><div id="gJoin"></div></div>`, true);
  bindReacts('games/' + id);
  drawAll();
  $('#gStatus').textContent = 'Loading game…';
  let got = false;
  const tm = setTimeout(() => { if (!got) $('#gStatus').textContent = 'Still looking for this game. Check the code and your connection.'; }, 10000);
  unsubs.push(DB.doc('games/' + id).onSnapshot(s => {
    if (!G.active || G.id !== id) return;
    if (!s.exists) { if (!s.metadata.fromCache) { got = true; clearTimeout(tm); $('#gStatus').textContent = 'No game with code ' + id + '.'; $('#gSub').textContent = 'Check the code and try again.'; } return; }
    got = true; clearTimeout(tm);
    const d = s.data();
    if (G.writing && (d.moves || []).length < G.ch.history().length) return;
    const first = !G.doc;
    G.doc = d; showReact(d.react);
    const hist = G.ch.history(), mv = d.moves || [];
    if (first || hist.length !== mv.length || hist.some((x, i) => x !== mv[i])) { G.ch = fromMoves(mv, d.start, d.variant); G.sel = null; G.targets = []; G.promo = null; }
    if (!G.flipSet && sidesFor().length) { G.flip = sidesFor().length === 1 && sidesFor()[0] === 'b'; G.flipSet = true; }
    drawAll(); drawJoin();
  }, () => { clearTimeout(tm); $('#gStatus').textContent = 'Could not load this game.'; }));
}
function drawJoin() {
  const d = G.doc, el = $('#gJoin'); if (!d || !el) return;
  const mine = sidesFor(), btn = [];
  if (d.team) {
    if (d.status !== 'over' && CAN_WRITE && !mine.length) for (const c of ['w', 'b']) { const sk = [c + '1', c + '2'].find(x => !d.team.seats[x]); if (sk) btn.push(`<button class="pri" data-tseat="${sk}">Join ${c === 'w' ? 'White' : 'Black'} team</button>`); }
    if (d.status !== 'over' && CAN_WRITE && !mine.length && me.name) for (const sk of ['w1', 'w2', 'b1', 'b2']) if (d.team.seats[sk] && nk(d.team.seats[sk].n) === nk(me.name)) btn.push(`<button class="sm" data-tmove="${sk}">I'm ${esc(d.team.seats[sk].n)} on a new phone</button>`);
    const uniq = btn;
    el.innerHTML = `<p class="note" style="margin:6px 0">${TEAMMODES.find(x => x[0] === d.team.mode)[1]}. White: ${esc(teamNames(d.team, 'w'))}. Black: ${esc(teamNames(d.team, 'b'))}.</p>` + (uniq.length ? `<div class="row" style="margin-top:8px">${uniq.join('')}</div>` : '') + `<div class="row" style="margin-top:8px"><button class="sm" id="bCopy">Copy code</button></div>`;
    el.querySelectorAll('[data-tseat]').forEach(b => b.onclick = () => claimTeamSeat(b.dataset.tseat));
    el.querySelectorAll('[data-tmove]').forEach(b => b.onclick = () => moveSeat('games/' + G.id, b.dataset.tmove, true));
    $('#bCopy').onclick = async () => { try { await navigator.clipboard.writeText(G.id); toast('Code copied'); } catch (e) { toast('Code: ' + G.id); } };
    return;
  }
  if (d.status !== 'over' && CAN_WRITE) {
    for (const c of ['w', 'b']) {
      const nm = c === 'w' ? d.white : d.black, key = c === 'w' ? d.wk : d.bk;
      if (mine.includes(c)) continue;
      if (!key && nm && d.tour) btn.push(`<button class="pri" data-seat="${c}">I'm ${esc(nm)} (${c === 'w' ? 'White' : 'Black'})</button>`);
      else if (!key && !nm) btn.push(`<button class="pri" data-seat="${c}">Join as ${c === 'w' ? 'White' : 'Black'}</button>`);
      else if (key && !mine.length) btn.push(`<button class="sm" data-seat="${c}" data-take="1">I'm ${esc(nm)} on a new phone</button>`);
    }
  }
  el.innerHTML = (d.tourName ? `<p class="note" style="margin:6px 0">Tournament game: <a href="#t-${esc(d.tour.id)}">${esc(d.tourName)}</a></p>` : '') +
    (btn.length ? `<div class="row" style="margin-top:8px">${btn.join('')}</div>` : '') +
    `<div class="row" style="margin-top:8px"><button class="sm" id="bCopy">Copy code</button></div>`;
  el.querySelectorAll('[data-seat]').forEach(b => b.onclick = () => claimSeat(b.dataset.seat, !!b.dataset.take));
  $('#bCopy').onclick = async () => { try { await navigator.clipboard.writeText(G.id); toast('Code copied'); } catch (e) { toast('Code: ' + G.id); } };
}
async function claimTeamSeat(sk) {
  const nm = await ensureName(); if (!nm) return;
  const ref = DB.doc('games/' + G.id);
  try {
    const lease = await ref.acquire({ holder: me.key, ttlMs: 4000 });
    if (!lease.acquired) return toast('Someone else is joining. Try again in a moment.');
    const cur = (await ref.get()).data(), seats = { ...cur.team.seats };
    let k = seats[sk] ? ['w1', 'w2', 'b1', 'b2'].find(x => x[0] === sk[0] && !seats[x]) : sk;
    if (!k) return toast('That team is full.');
    seats[k] = { n: nm, k: me.key };
    const patch = { team: { mode: cur.team.mode, seats }, updatedAt: Date.now() };
    if (Object.values(seats).every(Boolean)) Object.assign(patch, { wk: 'T', bk: 'T', status: 'playing', white: teamNames({ seats }, 'w'), black: teamNames({ seats }, 'b') });
    await ref.update(patch);
    G.flip = k[0] === 'b'; G.flipSet = true;
  } catch (e) { dbErr(e); }
}
async function claimSeat(c, take) {
  const d = G.doc; let nm = c === 'w' ? d.white : d.black;
  if (take && !(await ask('Move ' + nm + "'s seat to this phone? The old phone will only be able to watch.", 'Move it here'))) return;
  if (!nm) { nm = await ensureName(); if (!nm) return; }
  else if (!me.name || nk(nm) !== nk(me.name)) { const got = await pinCheck(nm); if (!got) return; setName(got); }
  const ref = DB.doc('games/' + G.id);
  try {
    const lease = await ref.acquire({ holder: me.key, ttlMs: 4000 });
    if (!lease.acquired) return toast('Someone else is joining. Try again in a moment.');
    const cur = (await ref.get()).data(), k = c === 'w' ? 'wk' : 'bk';
    if (cur[k] && !take) return toast('That seat was just taken.');
    const patch = { [k]: me.key, [c === 'w' ? 'white' : 'black']: nm, updatedAt: Date.now() };
    const other = c === 'w' ? cur.bk : cur.wk;
    if (other && cur.status === 'waiting') patch.status = 'playing';
    await ref.update(patch);
    G.flip = c === 'b'; G.flipSet = true;
  } catch (e) { dbErr(e); }
}
async function pushGame(patch, out) {
  G.writing = true;
  try {
    await DB.doc('games/' + G.id).update(patch);
    if (out) {
      const d = { ...G.doc, ...patch };
      if (d.tour) await saveTourResult(d.tour, out.result);
      const tourKO = d.tour && d.tour.ko && out.result === '1/2-1/2';
      if (!tourKO && !d.team) await logResult(d.tour ? `t-${d.tour.id}-${d.tour.k}` : 'g-' + G.id, { w: d.white, b: d.black, result: out.result, reason: out.reason || patch.reason || '', moves: G.ch.history(), start: d.start || null, variant: d.variant || 'standard', tc: d.tc || null, source: d.tour ? 'tour' : 'online', tour: d.tour?.id || null, tourName: d.tourName || '' });
    }
  } catch (e) { dbErr(e); G.ch = fromMoves(G.doc?.moves || [], G.doc?.start, G.doc?.variant); }
  G.writing = false; drawAll();
}
async function saveTourResult(tour, result) {
  if (tour.ko && result === '1/2-1/2') return;
  await DB.doc('tournaments/' + tour.id).update({ results: { [tour.k]: result }, updatedAt: Date.now() });
  toast('Result saved to the tournament.');
}
async function rematch() {
  const d = G.doc, koDraw = d.tour && d.tour.ko && d.result === '1/2-1/2';
  try {
    const sw = d.team ? { team: { mode: d.team.mode, seats: { w1: d.team.seats.b1, w2: d.team.seats.b2, b1: d.team.seats.w1, b2: d.team.seats.w2 } } } : {};
    const id = await createGame({ ...sw, white: d.black, black: d.white, wk: d.bk, bk: d.wk, tour: koDraw ? d.tour : null, tourName: koDraw ? d.tourName : null, variant: d.variant || 'standard', tc: d.tc || null });
    await DB.doc('games/' + G.id).update({ rematch: id });
    if (koDraw) await DB.doc('tournaments/' + d.tour.id).update({ games: { [d.tour.k]: id } });
    go('g-' + id);
  } catch (e) { dbErr(e); }
}

/* ---------- game review ---------- */
const REV = { active: false, src: null, i: 0, an: [], run: 0, flip: false };
async function viewReview(id) {
  REV.active = true; REV.an = []; REV.i = 0; const my = ++REV.run;
  main.innerHTML = `<div class="wrap"><section id="rvv"><p>Loading game…</p></section></div>`;
  if (!id && !REV.fresh) REV.src = null; REV.fresh = false;
  if (id) {
    try { const s = await DB.doc('results/' + id).get(); if (!s.exists) { $('#rvv').innerHTML = '<h2>Game not found</h2><a href="#home">Back home</a>'; return; } const d = s.data(); REV.src = { moves: d.moves || [], start: d.start || null, w: d.w, b: d.b, variant: d.variant, result: d.result }; }
    catch (e) { $('#rvv').innerHTML = '<p>Could not load this game.</p>'; return; }
  }
  if (my !== REV.run) return;
  if (!REV.src || !REV.src.moves) {
    const list = () => { if (my !== REV.run || !$('#rvv')) return; const gs = CLUB.results.filter(g => (g.moves || []).length > 1 && canReview(g)).slice(0, 40);
      $('#rvv').innerHTML = `<h2>Game review</h2><p class="note" style="margin-top:0">Pick a game and the computer will go through every move, pointing out mistakes and better ideas.</p><div class="list">${gs.map(g => `<a class="item" href="#rv-${esc(g.id)}"><div><b>${esc(g.w)} vs ${esc(g.b)}</b><div class="meta">${esc(RES_TEXT[g.result] || g.result || '')} · ${g.moves.length} moves${g.tourName ? ' · ' + esc(g.tourName) : ''} · ${ago(g.at)}</div></div><span class="go">Review</span></a>`).join('') || '<p class="empty">No finished games yet. Play one and it will show up here.</p>'}</div>`; };
    list(); CLUB.onChange = list; return; }
  REV.flip = me.name && nk(REV.src.b) === nk(me.name);
  REV.i = REV.src.moves.length;
  main.innerHTML = `<div class="wrap"><div class="game">
    <div><div class="evalbar"><span id="evw"></span></div><div class="pbar"><span class="nm" id="rvTop"></span></div><div class="board" id="board" role="grid" aria-label="Chess board"></div><div class="pbar"><span class="nm" id="rvBot"></span></div>
      <div class="row navrow"><button id="rvF" aria-label="First move">|◀</button><button id="rvP" aria-label="Previous move">◀</button><button id="rvN" aria-label="Next move">▶</button><button id="rvL" aria-label="Last move">▶|</button><button id="rvFlip">Turn board</button></div></div>
    <div class="panel"><div><h2 style="margin-bottom:4px">Game review</h2><p class="note" id="rvProg" style="margin:0">The computer is checking every move…</p></div>
      <div class="card" id="rvNote" aria-live="polite"></div>
      <div id="rvSum"></div>
      <div><h3 style="margin-bottom:8px">Moves</h3><div class="moves" id="rvMoves"></div></div>
      <p class="note">Blunders lose a lot, mistakes lose some, and inaccuracies lose a little. The computer here is a club-level helper, not a grandmaster, so treat its ideas as hints.</p>
    </div></div></div>`;
  const step = d => { REV.i = Math.max(0, Math.min(REV.src.moves.length, REV.i + d)); drawReview(); };
  $('#rvF').onclick = () => { REV.i = 0; drawReview(); }; $('#rvL').onclick = () => { REV.i = REV.src.moves.length; drawReview(); };
  $('#rvP').onclick = () => step(-1); $('#rvN').onclick = () => step(1);
  $('#rvFlip').onclick = () => { REV.flip = !REV.flip; drawReview(); };
  $('#rvMoves').addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) { REV.i = +b.dataset.i; drawReview(); } });
  const kh = e => { if (!REV.active) return document.removeEventListener('keydown', kh); if (e.key === 'ArrowLeft') step(-1); if (e.key === 'ArrowRight') step(1); };
  document.addEventListener('keydown', kh);
  drawReview();
  engineAnalyze(REV.src.moves, REV.src.start, (i, r) => { if (my !== REV.run) return; REV.an[i] = r; const p = $('#rvProg'); if (p) p.textContent = `Checked ${Math.min(i, REV.src.moves.length)} of ${REV.src.moves.length} moves…`; if (i % 4 === 0 || i >= REV.src.moves.length) drawReview(); })
    .then(() => { if (my !== REV.run) return; const p = $('#rvProg'); if (p) p.textContent = 'Done. Tap any move to see what the computer thinks.'; drawReview(); });
}
function classify(i) {
  const a = REV.an[i], b = REV.an[i + 1]; if (!a || !b) return null;
  const ch = fromMoves(REV.src.moves.slice(0, i), REV.src.start), mover = ch.turn();
  const loss = mover === 'w' ? a.s - b.s : b.s - a.s;
  const played = REV.src.moves[i];
  if (a.best === played) return { k: 'best', loss: 0, a };
  if (loss >= 250) return { k: 'blunder', loss, a }; if (loss >= 120) return { k: 'mistake', loss, a }; if (loss >= 60) return { k: 'inacc', loss, a };
  return { k: 'good', loss, a };
}
const CLS = { best: ['Best move', ''], good: ['Good move', ''], inacc: ['Inaccuracy', '?!'], mistake: ['Mistake', '?'], blunder: ['Blunder', '??'] };
function drawReview() {
  if (!REV.active || !$('#board')) return;
  const src = REV.src, ch = fromMoves(src.moves.slice(0, REV.i), src.start), i = REV.i;
  const c = i > 0 ? classify(i - 1) : null;
  $('#board').innerHTML = boardHTML(ch, { flip: REV.flip, last: lastMove(ch), hint: c && ['inacc', 'mistake', 'blunder'].includes(c.k) ? null : null });
  $('#rvTop').textContent = REV.flip ? src.w : src.b; $('#rvBot').textContent = REV.flip ? src.b : src.w;
  const ev = REV.an[i]; const pct = ev ? 50 + Math.max(-48, Math.min(48, ev.s / 20)) : 50;
  $('#evw').style.width = pct + '%';
  let note = '';
  if (i === 0) note = '<b>Start position.</b> Step through with the arrows or tap a move.';
  else {
    const mv = src.moves[i - 1], num = Math.ceil(i / 2) + (i % 2 ? '.' : '…');
    if (!c) note = `<b>${num} ${esc(mv)}</b><br><span class="note">Waiting for the computer…</span>`;
    else {
      const bad = ['inacc', 'mistake', 'blunder'].includes(c.k);
      note = `<b>${num} ${esc(mv)}</b> <span class="tag ${c.k}">${CLS[c.k][0]}</span>${bad && c.a.best ? `<p style="margin:8px 0 0">Better was <b>${esc(c.a.best)}</b>.</p>` : ''}`;
      if (bad && c.a.from) { const prev = fromMoves(src.moves.slice(0, i - 1), src.start); note += `<button class="sm" id="rvShow" style="margin-top:8px">Show the better move</button>`; REV.showBest = { prev, from: c.a.from, to: c.a.to }; }
    }
  }
  if (ev && ev.s !== undefined) note += `<p class="note" style="margin:8px 0 0">Score: ${ev.s > 0 ? '+' : ''}${(ev.s / 100).toFixed(1)} (plus is good for White)</p>`;
  $('#rvNote').innerHTML = note;
  const sb = $('#rvShow'); if (sb) sb.onclick = () => { $('#board').innerHTML = boardHTML(REV.showBest.prev, { flip: REV.flip, hint: { from: REV.showBest.from, to: REV.showBest.to } }); };
  let h = '';
  for (let k = 0; k < src.moves.length; k += 2) {
    const cell = j => { if (j >= src.moves.length) return '<span></span>'; const cc = classify(j); return `<button class="mv${REV.i === j + 1 ? ' cur' : ''} ${cc ? cc.k : ''}" data-i="${j + 1}">${esc(src.moves[j])}${cc && CLS[cc.k][1] ? `<i>${CLS[cc.k][1]}</i>` : ''}</button>`; };
    h += `<span class="n">${k / 2 + 1}.</span>${cell(k)}${cell(k + 1)}`;
  }
  $('#rvMoves').innerHTML = h || '<span class="n" style="grid-column:1/-1">No moves</span>';
  const cur = $('#rvMoves .cur'); if (cur) cur.scrollIntoView({ block: 'nearest' });
  const cnt = { w: { inacc: 0, mistake: 0, blunder: 0 }, b: { inacc: 0, mistake: 0, blunder: 0 } };
  for (let j = 0; j < src.moves.length; j++) { const cc = classify(j); if (cc && cnt.w[cc.k] !== undefined) cnt[j % 2 === 0 ? 'w' : 'b'][cc.k]++; }
  if (src.start && newChess(src.start).turn() === 'b') { /* rare: game started with black */ }
  $('#rvSum').innerHTML = `<table class="ladder"><thead><tr><th></th><th class="num">Inaccuracies</th><th class="num">Mistakes</th><th class="num">Blunders</th></tr></thead><tbody>${['w', 'b'].map(s => `<tr><td><b>${esc(s === 'w' ? src.w : src.b)}</b></td><td class="num">${cnt[s].inacc}</td><td class="num">${cnt[s].mistake}</td><td class="num">${cnt[s].blunder}</td></tr>`).join('')}</tbody></table>`;
}

/* ---------- puzzles ---------- */
const PZ = { active: false, list: null, mode: 'daily', p: null, ch: null, step: 0, sel: null, targets: [], t0: 0, miss: 0, done: false, failed: false, flip: false, hint: null, last: null };
async function loadPuzzles() {
  if (PZ.list) return PZ.list;
  const r = await fetch('puzzles.json'); PZ.list = await r.json(); return PZ.list;
}
function dailyPuzzle(list) { const pool = list.filter(p => p.rating >= 900 && p.rating <= 1700); return pool[dayNum() % pool.length]; }
function practicePick(list) {
  const mine = CLUB.pz.find(z => z.id === nk(me.name)), r = mine ? mine.rating : 1000, seen = new Set(LS.get('cc.seen', []));
  let pool = list.filter(p => !seen.has(p.id) && Math.abs(p.rating - r) < 150);
  if (pool.length < 5) pool = list.filter(p => !seen.has(p.id) && Math.abs(p.rating - r) < 400);
  if (!pool.length) { LS.set('cc.seen', []); pool = list; }
  return pool[Math.floor(Math.random() * pool.length)];
}
const THEME_NAMES = { mateIn1: 'Mate in 1', mateIn2: 'Mate in 2', mateIn3: 'Mate in 3', fork: 'Fork', pin: 'Pin', skewer: 'Skewer', hangingPiece: 'Free piece', discoveredAttack: 'Discovered attack', backRankMate: 'Back rank mate', sacrifice: 'Sacrifice', promotion: 'Promotion', endgame: 'Endgame', short: 'Short', long: 'Long' };
async function viewPuzzle(mode) {
  PZ.active = true; PZ.mode = mode;
  main.innerHTML = `<div class="wrap"><section><p>Loading puzzles…</p></section></div>`;
  let list; try { list = await loadPuzzles(); } catch (e) { main.innerHTML = '<div class="wrap"><section><p>Could not load the puzzles.</p></section></div>'; return; }
  if (!PZ.active) return;
  startPuzzle(mode === 'daily' ? dailyPuzzle(list) : practicePick(list));
}
function startPuzzle(p) {
  Object.assign(PZ, { p, ch: new Chess(p.fen), step: 0, sel: null, targets: [], miss: 0, done: false, failed: false, hint: null });
  const first = p.moves[0];
  PZ.ch.move({ from: first.slice(0, 2), to: first.slice(2, 4), promotion: first[4] });
  PZ.step = 1; PZ.flip = PZ.ch.turn() === 'b'; PZ.t0 = Date.now();
  const daily = PZ.mode === 'daily';
  main.innerHTML = `<div class="wrap"><div class="game">
    <div><div class="pbar"><span class="nm">${daily ? 'Puzzle of the day' : 'Puzzle practice'}</span><span class="turn" id="pzTurn"></span></div><div class="board" id="board" role="grid" aria-label="Puzzle board"></div></div>
    <div class="panel">
      <div class="tabs" role="group"><button aria-pressed="${daily}" id="pzD">Daily puzzle</button><button aria-pressed="${!daily}" id="pzP">Practice</button></div>
      <div><p class="status" id="pzStatus" aria-live="polite"></p><p class="note" id="pzSub" style="margin:0"></p></div>
      <div class="row" id="pzActs"></div>
      <div id="pzMeta" class="note"></div>
      ${daily ? '<div><h3 style="margin-bottom:8px">Today\'s board</h3><div id="dailyBoard"><p class="empty">Loading…</p></div></div>' : '<div id="pzMine"></div>'}
      <p class="note">Puzzles from the free Lichess puzzle collection (CC0).</p>
    </div></div></div>`;
  $('#pzD').onclick = () => go('puzzle'); $('#pzP').onclick = () => { if (location.hash === '#practice') viewPuzzle('practice'); else go('practice'); };
  $('#board').addEventListener('click', e => { const b = e.target.closest('[data-sq]'); if (b) pzSquare(b.dataset.sq); });
  if (daily) {
    unsubs.push(DB.doc('daily/' + today()).onSnapshot(s => { const el = $('#dailyBoard'); if (el) el.innerHTML = dailyBoardHTML(s.exists ? s.data() : null); }, () => {}));
    const mine = LS.get('cc.daily', {}); if (mine.date === today() && mine.id === p.id) { PZ.done = true; PZ.already = true; }
  }
  drawPuzzle();
}
function drawPuzzle() {
  if (!PZ.active || !$('#board')) return;
  $('#board').innerHTML = boardHTML(PZ.ch, { flip: PZ.flip, sel: PZ.sel, targets: PZ.targets, last: lastMove(PZ.ch), hint: PZ.hint });
  const side = PZ.flip ? 'Black' : 'White', p = PZ.p;
  $('#pzTurn').textContent = side + ' to move';
  let st, sub = '';
  if (PZ.done) { st = PZ.already ? 'You already solved today\'s puzzle.' : 'Solved!'; sub = PZ.mode === 'daily' ? 'Come back tomorrow for a new one, or try practice puzzles.' : ''; }
  else if (PZ.failed) { st = 'Not this time'; sub = 'The answer is shown. Try another one.'; }
  else { st = 'Find the best move for ' + side; sub = PZ.miss ? `Not quite. Try again (${PZ.miss} wrong ${PZ.miss === 1 ? 'try' : 'tries'}).` : 'Tap a piece, then tap where it should go.'; }
  $('#pzStatus').textContent = st; $('#pzSub').textContent = sub;
  const acts = [];
  if (!PZ.done && !PZ.failed) acts.push('<button id="pzHint">Hint</button>');
  if (PZ.mode === 'practice' && !PZ.done && !PZ.failed) acts.push('<button id="pzGive">Show answer</button>');
  if (PZ.mode === 'practice' && (PZ.done || PZ.failed)) acts.push('<button class="pri" id="pzNext">Next puzzle</button>');
  if (PZ.mode === 'daily' && (PZ.done)) acts.push('<button class="pri" id="pzPrac">Practice more</button>');
  $('#pzActs').innerHTML = acts.join('');
  const on = (id, f) => { const b = $('#' + id); if (b) b.onclick = f; };
  on('pzHint', () => { const m = p.moves[PZ.step]; PZ.hint = { from: m.slice(0, 2), to: null }; PZ.usedHint = true; drawPuzzle(); });
  on('pzGive', () => pzFail());
  on('pzNext', () => viewPuzzle('practice'));
  on('pzPrac', () => go('practice'));
  const themes = (p.themes || []).map(t => THEME_NAMES[t]).filter(Boolean);
  $('#pzMeta').textContent = `Puzzle rating ${p.rating}${themes.length && (PZ.done || PZ.failed) ? ' · ' + themes.join(', ') : ''}`;
  const mineEl = $('#pzMine');
  if (mineEl) { const z = CLUB.pz.find(z => z.id === nk(me.name)); mineEl.innerHTML = me.name ? `<div class="card"><b>${esc(me.name)}</b><p class="note" style="margin:4px 0 0">Puzzle rating ${z ? Math.round(z.rating) : 1000} · ${z ? z.solved : 0} solved</p></div>` : '<p class="note"><button type="button" class="sm pri" data-signin>Sign in</button> to get a puzzle rating.</p>'; }
}
function pzSquare(sq) {
  if (PZ.done || PZ.failed || PZ.busy) return;
  const ch = PZ.ch, p = ch.get(sq);
  if (PZ.sel) {
    const mv = PZ.targets.find(m => m.to === sq);
    if (mv) { pzTry({ from: PZ.sel, to: sq, promotion: mv.flags.includes('p') ? 'q' : undefined }); return; }
  }
  if (p && p.color === ch.turn() && PZ.sel !== sq) { PZ.sel = sq; PZ.targets = ch.moves({ square: sq, verbose: true }); } else { PZ.sel = null; PZ.targets = []; }
  drawPuzzle();
}
function pzTry(m) {
  const want = PZ.p.moves[PZ.step], uci = m.from + m.to + (m.promotion || '');
  PZ.sel = null; PZ.targets = []; PZ.hint = null;
  const ok = uci === want || (want.length === 5 && uci.slice(0, 4) === want.slice(0, 4));
  if (!ok) {
    const test = new Chess(PZ.ch.fen()); const r = test.move(m);
    if (r && test.in_checkmate()) { PZ.ch.move(m); return pzSolved(); }
    PZ.miss++;
    if (PZ.mode === 'practice') return pzFail();
    drawPuzzle(); return;
  }
  PZ.ch.move({ from: want.slice(0, 2), to: want.slice(2, 4), promotion: want[4] });
  PZ.step++;
  if (PZ.step >= PZ.p.moves.length) return pzSolved();
  drawPuzzle(); PZ.busy = true;
  setTimeout(() => {
    const rep = PZ.p.moves[PZ.step]; PZ.ch.move({ from: rep.slice(0, 2), to: rep.slice(2, 4), promotion: rep[4] }); PZ.step++; PZ.busy = false; drawPuzzle();
  }, 450);
}
async function pzSolved() {
  PZ.done = true; drawPuzzle();
  const ms = Date.now() - PZ.t0;
  if (PZ.mode === 'daily') {
    LS.set('cc.daily', { date: today(), id: PZ.p.id });
    if (me.name || await askName("Sign in to get on today's board")) {
      const ref = DB.doc('daily/' + today()), entry = { name: me.name, ms, miss: PZ.miss + (PZ.usedHint ? 1 : 0) };
      try { const s = await ref.get(); if (s.exists) { if (!s.data().solvers?.[nk(me.name)]) await ref.update({ solvers: { [nk(me.name)]: entry } }); } else await ref.set({ date: today(), id: PZ.p.id, solvers: { [nk(me.name)]: entry } }); } catch (e) {}
    }
  }
  pzRate(true);
}
function pzFail() {
  PZ.failed = true;
  const ch = PZ.ch;
  for (let i = PZ.step; i < PZ.p.moves.length; i++) { const m = PZ.p.moves[i]; ch.move({ from: m.slice(0, 2), to: m.slice(2, 4), promotion: m[4] }); }
  drawPuzzle(); pzRate(false);
}
async function pzRate(won) {
  if (PZ.mode !== 'practice' || !me.name || PZ.rated === PZ.p.id) return;
  PZ.rated = PZ.p.id;
  const seen = LS.get('cc.seen', []); seen.push(PZ.p.id); LS.set('cc.seen', seen.slice(-800));
  const k = nk(me.name), ref = DB.doc('pz/' + k);
  try {
    const s = await ref.get(), z = s.exists ? s.data() : { name: me.name, rating: 1000, solved: 0, tried: 0, best: 1000 };
    const E = 1 / (1 + 10 ** ((PZ.p.rating - z.rating) / 400)), K = z.tried < 20 ? 40 : 20;
    const won2 = won && !PZ.usedHint;
    const nz = { name: me.name, rating: Math.round(z.rating + K * ((won2 ? 1 : 0) - E)), solved: z.solved + (won ? 1 : 0), tried: z.tried + 1 };
    nz.best = Math.max(z.best || 1000, nz.rating);
    await ref.set(nz);
    toast(`Puzzle rating ${nz.rating} (${nz.rating >= z.rating ? '+' : ''}${nz.rating - z.rating})`);
  } catch (e) { dbErr(e); }
  PZ.usedHint = false;
}

/* ---------- tournaments ---------- */
function viewNewTour() {
  if (!CAN_WRITE) { go('home'); return; }
  const st = { format: 'swiss', double: false, gsize: 4, adv: 2, nrounds: 0, tc: 'none', players: me.name ? [me.name] : [] };
  main.innerHTML = `<div class="wrap"><section style="max-width:820px">
    <a href="#home" class="note">Back home</a>
    <h1 style="margin:8px 0 20px">New tournament</h1>
    <form id="tf">
      <div class="field"><label for="tn">Tournament name</label><input type="text" id="tn" maxlength="40" placeholder="Titans Winter Cup"></div>
      <div class="field"><span class="lab">Type</span><div class="opt">
        <label><input type="radio" name="fmt" value="swiss" checked><b>Swiss</b><span>How school tournaments run. Everyone plays every round against someone with a similar score. Nobody is knocked out.</span></label>
        <label><input type="radio" name="fmt" value="groups"><b>Round robin + knockout</b><span>Small groups play everyone in their group. The top players go on to a knockout bracket.</span></label>
        <label><input type="radio" name="fmt" value="rr"><b>Round robin</b><span>Everyone plays everyone. Most points wins.</span></label>
        <label><input type="radio" name="fmt" value="ko"><b>Knockout</b><span>A bracket. Lose once and you're out.</span></label>
      </div></div>
      <div class="field" id="swOpts"><label for="nr" style="font-weight:800;display:block;margin-bottom:6px">Rounds</label><select id="nr" style="max-width:280px"></select></div>
      <div class="field two" id="grpOpts" style="display:none">
        <div><label for="gsz" style="font-weight:800;display:block;margin-bottom:6px">Players per group</label><select id="gsz">${[3, 4, 5, 6, 8].map(n => `<option value="${n}"${n === 4 ? ' selected' : ''}>${n}</option>`).join('')}</select></div>
        <div><label for="gadv" style="font-weight:800;display:block;margin-bottom:6px">Go through from each group</label><select id="gadv"><option value="1">Top 1</option><option value="2" selected>Top 2</option></select></div>
      </div>
      <div class="field" id="dblWrap" style="display:none"><label style="display:flex;gap:8px;align-items:center;font-weight:600"><input type="checkbox" id="dbl" style="width:22px;height:22px"> Play everyone twice (once as White, once as Black)</label></div>
      <div class="field"><span class="lab">Clock for tournament games</span>${seg('ttc', TCS, 'none')}</div>
      <div class="field"><label for="pn">Players (up to ${MAXP})</label>
        <div class="row" style="flex-wrap:nowrap"><input type="text" id="pn" maxlength="2000" list="clubNames" placeholder="Friend's name" enterkeyhint="done"><button type="button" class="pri" id="padd">Add</button></div>${nameList()}
        <p class="note" style="margin:6px 0 0">Tip: paste a list of names, one per line or separated by commas.</p>
        <div class="plist" id="plist"></div>
        <div class="row"><button type="button" class="sm" id="pshuf">Shuffle order</button><span class="note" id="pcount"></span></div>
        <div id="pwarn"></div>
        <div id="known" class="note" style="margin-top:8px"></div>
      </div>
      <div class="field"><label for="tpin">Organizer PIN (optional)</label><input type="password" id="tpin" maxlength="12" inputmode="numeric" autocomplete="off" placeholder="Stops others from changing results" style="max-width:280px"><p class="note" style="margin:6px 0 0">With a PIN, only people who know it can type in results, fix results, pair rounds, change players or delete the tournament. Games played in the app still record themselves.</p></div>
      <div class="row"><button class="pri" id="tcreate">Create tournament</button><a href="#home">Cancel</a></div>
    </form></section></div>`;
  const defRounds = n => Math.min(9, Math.max(3, Math.ceil(Math.log2(Math.max(2, n))) + 1));
  const drawRounds = () => { const n = st.players.length, d = defRounds(n), cur = st.nrounds || d; $('#nr').innerHTML = [3, 4, 5, 6, 7, 8, 9].map(r => `<option value="${r}"${r === cur ? ' selected' : ''}>${r} rounds${r === d ? ' (suggested)' : ''}</option>`).join(''); };
  const nGames = () => {
    const n = st.players.length; if (n < 2) return 0;
    if (st.format === 'rr') return n * (n - 1) / 2 * (st.double ? 2 : 1);
    if (st.format === 'ko') return n - 1;
    if (st.format === 'swiss') return Math.floor(n / 2) * (st.nrounds || defRounds(n));
    const gr = groupsOf({ players: st.players, gsize: st.gsize }), ent = Math.min(n, gr.length * st.adv);
    return gr.reduce((s, g) => s + g.length * (g.length - 1) / 2, 0) + Math.max(0, ent - 1);
  };
  const drawP = () => {
    $('#plist').innerHTML = st.players.map((p, i) => `<span class="chip">${esc(p)}<button type="button" data-rm="${i}" aria-label="Remove ${esc(p)}">×</button></span>`).join('') || '<span class="note">Add at least 2 players.</span>';
    const g = nGames();
    let extra = '';
    if (st.format === 'groups' && st.players.length > 1) { const gr = groupsOf({ players: st.players, gsize: st.gsize }); extra = ` · ${gr.length} group${gr.length > 1 ? 's' : ''}`; }
    $('#pcount').textContent = st.players.length + ' players' + extra + (g ? ' · ' + g + ' games' : '');
    $('#pwarn').innerHTML = st.format === 'rr' && st.players.length > 12 ? `<p class="warn">That's ${g} games, a lot for one round robin. Swiss keeps it shorter.</p>` : '';
    $('#plist').querySelectorAll('[data-rm]').forEach(b => b.onclick = () => { st.players.splice(+b.dataset.rm, 1); drawP(); drawKnown(); });
    if (!st.nrounds) drawRounds();
  };
  const add = raw => {
    const list = String(raw).split(/[\n,;]+/).map(v => v.trim().slice(0, 24)).filter(Boolean);
    for (const v of list) {
      if (st.players.some(p => nk(p) === nk(v))) { toast(v + ' is already in.'); continue; }
      if (st.players.length >= MAXP) { toast(MAXP + ' players is the most.'); break; }
      st.players.push(v);
    }
    drawP(); drawKnown();
  };
  const drawKnown = () => {
    const k = Object.values(CLUB.players).map(p => p.name).filter(n => !st.players.some(p => nk(p) === nk(n))).slice(0, 40);
    $('#known').innerHTML = k.length ? 'Quick add: ' + k.map((n, i) => `<button type="button" class="sm" data-k="${i}" style="margin:2px">${esc(n)}</button>`).join('') : '';
    $('#known').querySelectorAll('[data-k]').forEach(b => b.onclick = () => add(k[+b.dataset.k]));
  };
  $('#padd').onclick = () => { add($('#pn').value); $('#pn').value = ''; $('#pn').focus(); };
  $('#pn').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); $('#padd').click(); } });
  $('#pn').addEventListener('paste', e => { const t = (e.clipboardData || window.clipboardData)?.getData('text') || ''; if (/[\n,;]/.test(t)) { e.preventDefault(); add(t); } });
  $('#pshuf').onclick = () => { for (let i = st.players.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [st.players[i], st.players[j]] = [st.players[j], st.players[i]]; } drawP(); };
  document.querySelectorAll('[name=fmt]').forEach(r => r.onchange = () => { st.format = r.value; $('#dblWrap').style.display = st.format === 'rr' ? '' : 'none'; $('#grpOpts').style.display = st.format === 'groups' ? '' : 'none'; $('#swOpts').style.display = st.format === 'swiss' ? '' : 'none'; drawP(); });
  $('#dbl').onchange = e => { st.double = e.target.checked; drawP(); };
  $('#gsz').onchange = e => { st.gsize = +e.target.value; drawP(); };
  $('#gadv').onchange = e => { st.adv = +e.target.value; drawP(); };
  $('#nr').onchange = e => { st.nrounds = +e.target.value; drawP(); };
  bindSeg($('#tf'), 'ttc', v => st.tc = v);
  $('#tf').onsubmit = async e => {
    e.preventDefault();
    if ($('#pn').value.trim()) { add($('#pn').value); $('#pn').value = ''; }
    if (st.players.length < 2) return toast('Add at least 2 players.');
    if (st.format === 'groups' && st.players.length < 4) return toast('Round robin + knockout needs at least 4 players.');
    const name = $('#tn').value.trim() || 'Titans chess tournament';
    const pin = $('#tpin').value.trim();
    const id = rid(8), now = Date.now();
    const t = { name, format: st.format, double: st.format === 'rr' && st.double, gsize: st.gsize, adv: st.adv, nrounds: st.nrounds || defRounds(st.players.length), tc: parseTC(st.tc), players: st.players, results: {}, games: {}, rounds: [], pin: pin ? hashStr(id + ':' + pin) : null, createdAt: now, updatedAt: now, by: me.name || '' };
    if (t.format === 'swiss') t.rounds = [swissPair(t)];
    $('#tcreate').disabled = true;
    try { await DB.doc('tournaments/' + id).set(t); if (pin) unlock(id); go('t-' + id); }
    catch (err) { $('#tcreate').disabled = false; dbErr(err); }
  };
  CLUB.onChange = drawKnown;
  drawP(); drawKnown();
}
const unlocked = () => LS.get('cc.unlocked', {});
const unlock = id => { const u = unlocked(); u[id] = 1; LS.set('cc.unlocked', u); };
function needPin(t, id) {
  if (!t.pin || unlocked()[id] || isAdmin()) return Promise.resolve(true);
  return new Promise(res => {
    const m = modal(`<form><label for="pinI" style="font-weight:800;display:block;margin-bottom:8px">Organizer PIN</label><input type="password" id="pinI" maxlength="12" inputmode="numeric" autocomplete="off"><p class="note" style="margin:6px 0 0">Only the organizer can change this. Phones that enter the PIN remember it.</p><div class="row" style="margin-top:12px"><button class="pri">OK</button><button type="button" data-x>Cancel</button></div></form>`);
    m.querySelector('[data-x]').onclick = () => { closeModal(); res(false); };
    m.querySelector('form').onsubmit = e => {
      e.preventDefault();
      if (hashStr(id + ':' + $('#pinI').value.trim()) === t.pin) { unlock(id); closeModal(); res(true); }
      else toast('That PIN is not right.');
    };
  });
}

let T = null;
function viewTour(id) {
  T = { id, t: null, tab: null };
  main.innerHTML = `<div class="wrap"><section id="tv"><p>Loading tournament…</p></section></div>`;
  let got = false;
  const tm = setTimeout(() => { if (!got) $('#tv').innerHTML = '<p>Still loading. Check your connection.</p><a href="#home">Back home</a>'; }, 10000);
  unsubs.push(DB.doc('tournaments/' + id).onSnapshot(s => {
    if (!s.exists) { if (!s.metadata.fromCache) { got = true; clearTimeout(tm); $('#tv').innerHTML = '<h2>Tournament not found</h2><a href="#home">Back home</a>'; } return; }
    got = true; clearTimeout(tm);
    T.t = s.data(); drawTour();
  }, () => { clearTimeout(tm); $('#tv').innerHTML = '<p>Could not load this tournament.</p><a href="#home">Back home</a>'; }));
}
function stdTable(t, rows, advN, swiss) {
  return `<table class="stack"><thead><tr><th>#</th><th>Player</th><th class="num">Played</th><th class="num">Won</th><th class="num">Drew</th><th class="num">Lost</th>${swiss ? '<th class="num">Tiebreak</th>' : ''}<th class="num">Points</th></tr></thead><tbody>${rows.map((p, i) => `<tr class="${i < advN ? 'adv' : ''}"><td>${i + 1}</td><td><a href="#p-${esc(nk(p.name))}"><b>${esc(p.name)}</b></a></td><td class="num">${p.gp}</td><td class="num">${p.w}</td><td class="num">${p.d}</td><td class="num">${p.l}</td>${swiss ? `<td class="num">${fmtPts(p.bh)}</td>` : ''}<td class="num"><b>${fmtPts(p.pts)}</b></td></tr>`).join('')}</tbody></table>`;
}
function bracketHTML(t, ent) {
  const rounds = koRounds(t, ent), R = rounds.length;
  const rname = r => r === R - 1 ? 'Final' : r === R - 2 ? 'Semifinals' : r === R - 3 ? 'Quarterfinals' : 'Round of ' + 2 ** (R - r);
  return `<div class="bracket">${rounds.map((rd, r) => `<div class="col"><h3>${rname(r)}</h3>${rd.games.map(g => matchCard(t, g, true)).join('')}</div>`).join('')}</div>`;
}
function drawTour() {
  const t = T.t, el = $('#tv'); if (!el || !t) return;
  const P = t.players, all = allGames(t), done = all.filter(g => t.results?.[g.k]).length, ch = champion(t);
  const tabs = t.format === 'rr' ? ['games', 'table', 'players'] : t.format === 'swiss' ? ['games', 'table', 'players'] : t.format === 'ko' ? ['bracket', 'players'] : ['groups', 'bracket', 'players'];
  const TN = { games: t.format === 'swiss' ? 'Rounds' : 'Games', table: 'Standings', players: 'Players', bracket: 'Knockout', groups: 'Groups' };
  if (!T.tab || !tabs.includes(T.tab)) T.tab = tabs[0];
  let head = `<a href="#home" class="note">Back home</a>
    <h1 style="margin:8px 0 6px">${esc(t.name)}</h1>
    <p class="note" style="margin:0 0 16px">${FMT[t.format]}${t.format === 'rr' && t.double ? ' (twice)' : ''}${t.format === 'swiss' ? ', ' + t.nrounds + ' rounds' : ''} · ${P.length} players · ${done} games played${t.tc ? ' · ' + tcLabel(t.tc) : ''}${t.pin ? ' · PIN protected' : ''}</p>`;
  if (ch != null) head += `<div class="champ"><img src="shield.png" alt="">Champion: ${esc(P[ch])}</div>`;
  head += `<div class="tabs" role="group">${tabs.map(x => `<button aria-pressed="${T.tab === x}" data-tab="${x}">${TN[x]}</button>`).join('')}</div>`;
  let body = '';
  if (T.tab === 'players') body = playersTab(t);
  else if (t.format === 'swiss') {
    if (T.tab === 'table') body = stdTable(t, swissTable(t), ch != null ? 1 : 0, true) + '<p class="note">A win is 1 point, a draw ½, and sitting out a round (a bye) is 1. Ties are split by the total score of the opponents you played.</p>';
    else {
      const R = (t.rounds || []).length, curDone = R && swissRoundDone(t, R - 1);
      let top = '';
      if (curDone && R < t.nrounds && CAN_WRITE) top = `<div class="card" style="margin-bottom:16px"><h3>Round ${R} is finished</h3><p class="note" style="margin:6px 0 10px">Pair the next round when everyone is ready.</p><button class="pri" id="tPair">Pair round ${R + 1}</button></div>`;
      body = top + (t.rounds || []).map((rd, r) => ({ rd, r })).reverse().map(({ rd, r }) => `<div class="round"><h3 style="margin-bottom:8px">Round ${r + 1}${r === R - 1 && !curDone ? ' <span class="pill live">Now playing</span>' : ''}</h3><div class="matches">${(rd.pairs || []).map((p, i) => matchCard(t, { k: `s${r}m${i}`, w: p.w, b: p.b }, false)).join('')}</div>${rd.bye != null ? `<p class="note" style="margin:6px 0 0">Bye (1 point): ${esc(P[rd.bye])}</p>` : ''}</div>`).join('');
    }
  } else if (t.format === 'rr') {
    const idxs = P.map((_, i) => i), rounds = rrStage(idxs, '', t.double);
    if (T.tab === 'table') body = stdTable(t, standingsOf(t, idxs, rounds.flatMap(r => r.games)), ch != null ? 1 : 0) + '<p class="note">A win is 1 point and a draw is ½. Ties are split by who beat the stronger players.</p>';
    else {
      const firstOpen = rounds.findIndex(rd => rd.games.some(g => !t.results?.[g.k]));
      body = rounds.map((rd, r) => `<div class="round"><h3 style="margin-bottom:8px">Round ${r + 1}${r === firstOpen ? ' <span class="pill live">Up next</span>' : ''}</h3><div class="matches">${rd.games.map(g => matchCard(t, g, false)).join('')}</div>${rd.byes.length ? `<p class="note" style="margin:6px 0 0">Sitting out: ${rd.byes.map(i => esc(P[i])).join(', ')}</p>` : ''}</div>`).join('');
    }
  } else if (T.tab === 'groups') {
    body = `<p class="note" style="margin-top:0">Top ${t.adv || 2} in each group (shaded) go through to the knockout.</p>` + groupStages(t).map(s => {
      const games = s.rounds.flatMap(r => r.games);
      return `<div class="group"><h2>Group ${GL(s.g)}</h2>${stdTable(t, standingsOf(t, s.idxs, games), t.adv || 2)}<div class="matches" style="margin-top:12px">${games.map(g => matchCard(t, g, false)).join('')}</div></div>`;
    }).join('');
  } else {
    const ent = koEntrants(t);
    if (!ent) {
      const left = all.filter(g => !t.results?.[g.k]).length;
      body = `<div class="card"><h3>The knockout starts after the group games</h3><p class="note" style="margin:6px 0 0">${left} group game${left === 1 ? '' : 's'} still to play. The bracket fills in by itself when they are done.</p></div>`;
    } else if (ent.length < 2) body = '<p>Not enough players for a knockout.</p>';
    else body = bracketHTML(t, ent);
  }
  const foot = CAN_WRITE ? `<div class="row" style="margin-top:28px"><button class="sm" id="tDel" style="color:var(--red)">Delete tournament</button></div>` : '';
  el.innerHTML = head + body + foot;
  el.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { T.tab = b.dataset.tab; drawTour(); });
  el.querySelectorAll('[data-act]').forEach(b => b.onclick = () => matchAction(b.dataset.act, b.dataset.k));
  const pr = $('#tPair'); if (pr) pr.onclick = async () => {
    if (!(await needPin(t, T.id))) return;
    const cur = (await DB.doc('tournaments/' + T.id).get()).data();
    if ((cur.rounds || []).length !== (t.rounds || []).length) return;
    try { await DB.doc('tournaments/' + T.id).update({ rounds: [...cur.rounds, swissPair(cur)], updatedAt: Date.now() }); } catch (e) { dbErr(e); }
  };
  const del = $('#tDel'); if (del) del.onclick = async () => {
    if (!(await needPin(t, T.id))) return;
    if (await ask('Delete "' + t.name + '" for everyone? This cannot be undone. Games already played stay on the club ladder.', 'Delete')) { try { await DB.doc('tournaments/' + T.id).delete(); go('home'); } catch (e) { dbErr(e); } }
  };
  bindPlayers();
}
function matchCard(t, g, ko) {
  const P = t.players, res = t.results?.[g.k], gid = t.games?.[g.k];
  const nm = i => i == null ? '' : esc(P[i]);
  if (ko && g.bye) return `<div class="match"><div class="pl win"><b>${nm(g.winner)}</b><span class="res pill">Bye</span></div></div>`;
  if (ko && g.wait) {
    const a = g.w != null ? `<b>${nm(g.w)}</b>` : '<span class="note">Winner of earlier game</span>', b = g.b != null ? `<b>${nm(g.b)}</b>` : '<span class="note">Winner of earlier game</span>';
    return `<div class="match"><div class="pl">${a}</div><div class="pl">${b}</div></div>`;
  }
  const wWin = res === '1-0', bWin = res === '0-1';
  let acts = '';
  if (!res && CAN_WRITE) acts = `<div class="acts"><button class="sm sil" data-act="here" data-k="${g.k}">Play here</button>${ONLINE ? `<button class="sm pri" data-act="online" data-k="${g.k}">${gid ? 'Open online game' : 'Play on 2 phones'}</button>` : ''}<button class="sm" data-act="enter" data-k="${g.k}">Enter result</button></div>`;
  else if (!res && gid && ONLINE) acts = `<div class="acts"><a class="pill live" href="#g-${esc(gid)}">Watch live</a></div>`;
  else if (res && CAN_WRITE) acts = `<div class="acts"><button class="sm" data-act="clear" data-k="${g.k}">Fix result</button>${CLUB.results.some(r => r.id === `t-${T.id}-${g.k}` && (r.moves || []).length) ? `<a class="note" href="#rv-t-${esc(T.id)}-${g.k}">Review</a>` : ''}</div>`;
  return `<div class="match">
    <div class="pl ${wWin ? 'win' : ''}"><span class="sw w"></span><b>${nm(g.w)}</b><span class="res">${res ? (wWin ? '1' : bWin ? '0' : '½') : ''}</span></div>
    <div class="pl ${bWin ? 'win' : ''}"><span class="sw b"></span><b>${nm(g.b)}</b><span class="res">${res ? (bWin ? '1' : wWin ? '0' : '½') : ''}</span></div>
    ${acts}</div>`;
}
async function matchAction(act, k) {
  const t = T.t, g = allGames(t).find(x => x.k === k); if (!g) return;
  const ko = k.startsWith('k'), W = t.players[g.w], B = t.players[g.b];
  const ref = DB.doc('tournaments/' + T.id), tour = { id: T.id, k, ko, name: t.name };
  try {
    if (act === 'here') {
      const cur = LS.get('cc.local', null);
      if (cur?.moves?.length && !cur?.result && !(await ask('Start this game? The unfinished game on this phone will be replaced.', 'Start'))) return;
      G.local = { white: W, black: B, moves: [], result: null, flipEach: true, tour, ai: null, variant: 'standard', start: null, ...clockInit(t.tc || null) };
      saveLocal(); go('play');
    } else if (act === 'online') {
      if (t.games?.[k]) { const s = await DB.doc('games/' + t.games[k]).get(); if (s.exists && s.data().status !== 'over') return go('g-' + t.games[k]); }
      const id = await createGame({ white: W, black: B, tour: { id: T.id, k, ko }, tourName: t.name, tc: t.tc || null });
      await ref.update({ games: { [k]: id }, updatedAt: Date.now() });
      go('g-' + id);
    } else if (act === 'enter') {
      if (!(await needPin(t, T.id))) return;
      const m = modal(`<h3>${esc(W)} vs ${esc(B)}</h3><p style="margin:0">Who won?</p><div class="list"><button class="pri" data-r="1-0">${esc(W)} won</button>${ko ? '' : `<button data-r="1/2-1/2">It was a draw</button>`}<button class="pri" data-r="0-1">${esc(B)} won</button></div><button data-x>Cancel</button>`);
      m.querySelector('[data-x]').onclick = closeModal;
      m.querySelectorAll('[data-r]').forEach(b => b.onclick = async () => {
        closeModal();
        try {
          await ref.update({ results: { [k]: b.dataset.r }, updatedAt: Date.now() });
          await logResult(`t-${T.id}-${k}`, { w: W, b: B, result: b.dataset.r, reason: 'played on a board', moves: [], start: null, variant: 'standard', tc: t.tc || null, source: 'tour', tour: T.id, tourName: t.name });
        } catch (e) { dbErr(e); }
      });
    } else if (act === 'clear') {
      if (!(await needPin(t, T.id))) return;
      if (ko && laterDepends(t, k)) return toast('Fix the later rounds first, starting from the final.');
      if (!ko && t.format === 'groups' && Object.keys(t.results || {}).some(x => x.startsWith('k'))) return toast('Clear the knockout results first.');
      if (t.format === 'swiss') { const r = +k.slice(1).split('m')[0]; if (r < (t.rounds || []).length - 1) { if (!(await ask('Later rounds are already paired. Changing this result will not re-pair them. Continue?', 'Continue'))) return; } }
      if (!(await ask('Clear this result so it can be played or entered again?', 'Clear it'))) return;
      const results = { ...t.results }; delete results[k];
      const games = { ...(t.games || {}) }; delete games[k];
      await ref.set({ ...t, results, games, updatedAt: Date.now() });
      try { await DB.doc(`results/t-${T.id}-${k}`).delete(); } catch (e) {}
    }
  } catch (e) { dbErr(e); }
}
function laterDepends(t, k) { const m = /^kr(\d+)m(\d+)$/.exec(k); return !!(m && t.results?.[`kr${+m[1] + 1}m${Math.floor(+m[2] / 2)}`]); }
function playersTab(t) {
  const begun = Object.keys(t.results || {}).length > 0 || Object.keys(t.games || {}).length > 0;
  return `<div class="plist">${t.players.map(p => `<a class="chip" style="padding-right:14px;text-decoration:none;color:inherit" href="#p-${esc(nk(p))}">${esc(p)}</a>`).join('')}</div>
    ${CAN_WRITE ? `<p class="note">${begun ? 'Players can be added or removed until the first game starts. You can still rename.' : 'You can still add or remove players because no games have started.'}</p>
    ${begun ? '' : `<div class="row" style="flex-wrap:nowrap;max-width:480px"><input type="text" id="tpn" maxlength="24" list="clubNames" placeholder="Add a player"><button class="pri" id="tpadd">Add</button></div>${nameList()}`}
    <div class="list" style="margin-top:12px;max-width:480px">${t.players.map((p, i) => `<div class="item"><b>${esc(p)}</b><span style="margin-left:auto" class="row"><button class="sm" data-ren="${i}">Rename</button>${begun ? '' : `<button class="sm" data-prm="${i}">Remove</button>`}</span></div>`).join('')}</div>` : ''}`;
}
function playersPatch(t, players) {
  const p = { players, updatedAt: Date.now() };
  if (t.format === 'swiss' && !Object.keys(t.results || {}).length) p.rounds = [swissPair({ ...t, players, rounds: [], results: {} })];
  return p;
}
function bindPlayers() {
  const t = T.t, ref = () => DB.doc('tournaments/' + T.id), add = $('#tpadd');
  if (add) {
    const doAdd = async () => {
      const v = $('#tpn').value.trim().slice(0, 24); if (!v) return;
      if (t.players.some(p => nk(p) === nk(v))) return toast(v + ' is already in.');
      if (t.players.length >= MAXP) return toast(MAXP + ' players is the most.');
      if (!(await needPin(t, T.id))) return;
      try { await ref().update(playersPatch(t, [...t.players, v])); } catch (e) { dbErr(e); }
    };
    add.onclick = doAdd; $('#tpn').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); doAdd(); } });
  }
  document.querySelectorAll('[data-prm]').forEach(b => b.onclick = async () => {
    if (t.players.length <= 2) return toast('A tournament needs at least 2 players.');
    if (!(await needPin(t, T.id))) return;
    try { await ref().update(playersPatch(t, t.players.filter((_, i) => i !== +b.dataset.prm))); } catch (e) { dbErr(e); }
  });
  document.querySelectorAll('[data-ren]').forEach(b => b.onclick = async () => {
    if (!(await needPin(t, T.id))) return;
    const i = +b.dataset.ren;
    const m = modal(`<form><label for="rn" style="font-weight:800;display:block;margin-bottom:8px">New name</label><input type="text" id="rn" maxlength="24" value="${esc(t.players[i])}"><div class="row" style="margin-top:12px"><button class="pri">Save</button><button type="button" data-x>Cancel</button></div></form>`);
    m.querySelector('[data-x]').onclick = closeModal;
    m.querySelector('form').onsubmit = async e => { e.preventDefault(); const v = $('#rn').value.trim().slice(0, 24); if (!v) return; closeModal(); const pl = t.players.slice(); pl[i] = v; try { await ref().update({ players: pl, updatedAt: Date.now() }); } catch (err) { dbErr(err); } };
  });
}

connect();
if (!window.claude && !window.FIREBASE_CONFIG) useFallback();

/* ---------- safe read-modify-write: Firebase transaction, else a short lease ---------- */
async function txn(ref, fn) {
  if (ref.txn) return ref.txn(fn);
  for (let i = 0; i < 12; i++) {
    const l = await ref.acquire({ holder: me.key, ttlMs: 1000 });
    if (l.acquired) { const s = await ref.get(); const p = fn(s.exists ? s.data() : null); if (p) await ref.update(p); return p; }
    await new Promise(r => setTimeout(r, 200 + Math.random() * 300));
  }
  throw { code: 'busy' };
}
async function freeCode(col) {
  for (let i = 0; i < 6; i++) { const c = rid(5, CODE_ABC); const s = await DB.doc(col + '/' + c).get(); if (!s.exists) return c; }
  return rid(7, CODE_ABC);
}

/* ---------- Bughouse: 4 players, 2 boards, captured pieces go to your partner ---------- */
const BSEATS = ['aw', 'ab', 'bw', 'bb'];
const BTEAM = { aw: 1, bb: 1, ab: 2, bw: 2 };
const BG = { active: false, id: null, d: null, A: null, B: null, sel: null, targets: [], flagging: false };
function bugReplay(d) {
  const A = newChess(null, 'bughouse'), B = newChess(null, 'bughouse'), bd = { a: A, b: B };
  for (const e of d.log || []) {
    const v = bd[e.b].move(e.m); if (!v) break;
    if (v.gift) bd[e.b === 'a' ? 'b' : 'a'].addPocket(v.color === 'w' ? 'b' : 'w', v.gift);
  }
  return bd;
}
const bugMySeat = d => BSEATS.find(s => d && d.seats[s] && d.seats[s].k === me.key) || null;
const bugTeamNames = (d, t) => BSEATS.filter(s => BTEAM[s] === t).map(s => seatName(d.seats[s])).join(' & ');
async function newBugSetup() {
  if (!ONLINE) return toast('Bughouse needs the club website so 4 phones can join.');
  const name = await ensureName(); if (!name) return;
  const st = { tc: '5+0', seat: 'aw' };
  const m = modal(`<h3>Start a Bughouse game</h3>
    <p class="note" style="margin:0">Two boards, two teams of two. Partners play opposite colors on different boards. When you capture a piece, it goes to your partner, who can drop it on their board. Checkmate on either board wins it for the team.</p>
    <div><div style="font-weight:800;margin-bottom:6px">Clock</div>${seg('tc', [['2+0', '2 min'], ['3+0', '3 min'], ['5+0', '5 min'], ['10+0', '10 min']], '5+0')}</div>
    <div><div style="font-weight:800;margin-bottom:6px">Your seat</div>${seg('seat', [['aw', 'Board A, White'], ['ab', 'Board A, Black'], ['bw', 'Board B, White'], ['bb', 'Board B, Black']], 'aw')}</div>
    <div class="row"><button class="pri" id="bgGo">Create game</button><button data-x>Cancel</button></div>`);
  bindSeg(m, 'tc', v => st.tc = v); bindSeg(m, 'seat', v => st.seat = v);
  m.querySelector('[data-x]').onclick = closeModal;
  $('#bgGo').onclick = async () => {
    closeModal();
    try {
      const id = await freeCode('bug'), now = Date.now(), tc = parseTC(st.tc), seats = { aw: null, ab: null, bw: null, bb: null };
      seats[st.seat] = { n: name, k: me.key };
      await DB.doc('bug/' + id).set({ kind: 'bug', seats, status: 'waiting', log: [], result: null, reason: null, tc, clk: { a: clockInit(tc), b: clockInit(tc) }, createdAt: now, updatedAt: now });
      go('bh-' + id);
    } catch (e) { dbErr(e); }
  };
}
function viewBug(id) {
  if (!ONLINE) { main.innerHTML = `<div class="wrap"><section><h2>Bughouse</h2><p>Bughouse needs the club website.</p><a href="#home">Back home</a></section></div>`; return; }
  Object.assign(BG, { active: true, id, d: null, A: null, B: null, sel: null, targets: [], flagging: false });
  main.innerHTML = `<div class="wrap"><div class="bug">
    <div class="bmain"><div class="pbar" id="bTop1"></div><div class="board" id="bBoard1" role="grid" aria-label="Your board"></div><div class="pbar" id="bBot1"></div></div>
    <div class="bside"><h3 id="bSideH" style="margin:0 0 4px">Partner's board</h3><div class="pbar sm" id="bTop2"></div><div class="board small" id="bBoard2" aria-label="Partner's board"></div><div class="pbar sm" id="bBot2"></div></div>
    <div class="panel"><div class="card"><div class="note">Bughouse code</div><div class="code">${esc(id)}</div><div id="bJoin"></div></div><div id="bBanner"></div>
      <div><p class="status" id="bStatus" aria-live="polite">Loading game…</p><p class="note" id="bSub" style="margin:0"></p></div><div class="row" id="bActs"></div>${reactBar()}</div>
  </div></div>`;
  $('#bBoard1').addEventListener('click', e => { const b = e.target.closest('[data-sq]'); if (b) bugSquare(b.dataset.sq); });
  for (const x of ['#bTop1', '#bBot1']) $(x).addEventListener('click', e => { const b = e.target.closest('[data-drop]'); if (b) bugDrop(b.dataset.drop, b.dataset.c); });
  bindReacts('bug/' + id);
  let got = false; const tm = setTimeout(() => { if (!got) $('#bStatus').textContent = 'Still looking for this game. Check the code and your connection.'; }, 10000);
  unsubs.push(DB.doc('bug/' + id).onSnapshot(s => {
    if (!BG.active || BG.id !== id) return;
    if (!s.exists) { if (!s.metadata.fromCache) { got = true; clearTimeout(tm); $('#bStatus').textContent = 'No Bughouse game with code ' + id + '.'; } return; }
    got = true; clearTimeout(tm);
    const d = s.data(), first = !BG.d, changed = first || (BG.d.log || []).length !== (d.log || []).length;
    BG.d = d;
    if (changed) { const bd = bugReplay(d); BG.A = bd.a; BG.B = bd.b; BG.sel = null; BG.targets = []; }
    showReact(d.react);
    drawBug();
  }, () => { clearTimeout(tm); $('#bStatus').textContent = 'Could not load this game.'; }));
}
function bugView() {
  const d = BG.d, seat = bugMySeat(d);
  const mb = seat ? seat[0] : 'a', mc = seat ? seat[1] : 'w', ob = mb === 'a' ? 'b' : 'a';
  return { seat, mb, mc, ob, oc: mc === 'w' ? 'b' : 'w' };
}
const bugBoard = b => b === 'a' ? BG.A : BG.B;
function bugLive(b) { const d = BG.d, ch = bugBoard(b); return liveClock({ tc: d.tc, ...d.clk[b] }, ch, d.status !== 'over') || { w: 0, b: 0 }; }
function bugBar(b, c, interactive, small) {
  const d = BG.d, ch = bugBoard(b), pk = ch.pocket(c) || {}, sel = interactive && BG.sel;
  const nm = seatName(d.seats[b + c]);
  return `<span class="sw ${c}"></span><span class="nm">${esc(nm)}</span><span class="pocket">${['q', 'r', 'b', 'n', 'p'].filter(t => pk[t]).map(t => interactive ? `<button type="button" class="pk${sel === '@' + t ? ' on' : ''}" data-drop="${t}" data-c="${c}" aria-label="Drop a ${PNAME[t]} (${pk[t]} left)">${pieceHTML(t, c)}${pk[t] > 1 ? `<b>${pk[t]}</b>` : ''}</button>` : `<span class="pk">${pieceHTML(t, c)}${pk[t] > 1 ? `<b>${pk[t]}</b>` : ''}</span>`).join('')}</span><span class="clk${small ? ' sm' : ''}" id="bclk-${b}${c}"></span>`;
}
function drawBug() {
  const d = BG.d; if (!d || !$('#bBoard1')) return;
  const v = bugView(), over = d.status === 'over', full = BSEATS.every(s => d.seats[s]);
  const A = bugBoard(v.mb), B = bugBoard(v.ob), flip1 = v.mc === 'b', flip2 = v.oc === 'b';
  $('#bBoard1').innerHTML = boardHTML(A, { flip: flip1, sel: BG.sel && BG.sel[0] !== '@' ? BG.sel : null, targets: BG.targets, last: lastMove(A) });
  $('#bBoard2').innerHTML = boardHTML(B, { flip: flip2, last: lastMove(B) });
  const mine = !!v.seat;
  $('#bBot1').innerHTML = bugBar(v.mb, v.mc, mine, false); $('#bTop1').innerHTML = bugBar(v.mb, v.oc, false, false);
  $('#bBot2').innerHTML = bugBar(v.ob, v.oc, false, true); $('#bTop2').innerHTML = bugBar(v.ob, v.mc, false, true);
  $('#bSideH').textContent = mine ? "Your partner's board" : 'Board ' + v.ob.toUpperCase();
  // join buttons
  const jb = []; if (!over && CAN_WRITE && !v.seat) for (const s of BSEATS) if (!d.seats[s]) jb.push(`<button class="pri sm" data-bseat="${s}">Board ${s[0].toUpperCase()}, ${s[1] === 'w' ? 'White' : 'Black'}</button>`); else if (me.name && nk(d.seats[s].n) === nk(me.name)) jb.push(`<button class="sm" data-bseat="${s}" data-move="1">I'm ${esc(d.seats[s].n)} on a new phone</button>`);
  $('#bJoin').innerHTML = `<p class="note" style="margin:6px 0">Team 1: ${esc(bugTeamNames(d, 1))}. Team 2: ${esc(bugTeamNames(d, 2))}.</p>` + (jb.length ? `<div class="row" style="margin-top:6px">${jb.join('')}</div>` : '');
  $('#bJoin').querySelectorAll('[data-bseat]').forEach(b => b.onclick = () => b.dataset.move ? moveSeat('bug/' + BG.id, b.dataset.bseat) : bugJoin(b.dataset.bseat));
  let st = '', sub = '';
  $('#bBanner').innerHTML = '';
  if (over) {
    const won = d.result === 1 || d.result === 2 ? bugTeamNames(d, d.result) : '';
    $('#bBanner').innerHTML = `<div class="banner"><h3>${won ? esc(won) + ' win!' : 'Game over'}</h3><p style="margin:4px 0 0">${esc(d.reason || '')}</p></div>`;
  } else if (!full) { st = 'Waiting for players'; sub = 'Share the code. The game starts when all 4 seats are taken.'; }
  else if (mine) { const t = A.turn() === v.mc; st = (A.in_check() && t ? 'Check! ' : '') + (t ? 'Your move' : 'Their move'); sub = 'Tap a piece in your stash to drop it. Pawns promote to a queen.'; }
  else { st = 'Watching Bughouse'; sub = 'Board A and board B are played at the same time.'; }
  $('#bStatus').textContent = st; $('#bSub').textContent = sub;
  $('#bActs').innerHTML = mine && !over && full ? '<button id="bgRes">Resign for my team</button>' : '';
  const r = $('#bgRes'); if (r) r.onclick = async () => { if (await ask('Resign? Your partner loses too.', 'Resign')) bugEnd(BTEAM[v.seat] === 1 ? 2 : 1, seatName(d.seats[v.seat]) + ' resigned.'); };
  bugTick();
}
function bugTick() {
  if (!BG.active || !BG.d || !BG.A) return;
  const d = BG.d, over = d.status === 'over', full = BSEATS.every(s => d.seats[s]);
  for (const b of ['a', 'b']) {
    const ch = bugBoard(b), c = bugLive(b), started = ch.history().length >= 2;
    for (const col of ['w', 'b']) {
      const el = $('#bclk-' + b + col); if (!el) continue;
      el.textContent = fmtClock(c[col]); el.classList.toggle('on', !over && started && ch.turn() === col); el.classList.toggle('low', c[col] < 20000);
      if (!over && full && started && ch.turn() === col && c[col] <= 0 && bugMySeat(d)) bugEnd(BTEAM[b + col] === 1 ? 2 : 1, seatName(d.seats[b + col]) + ' ran out of time.');
    }
  }
}
setInterval(bugTick, 250);
async function bugJoin(s) {
  const nm = await ensureName(); if (!nm) return;
  try {
    await txn(DB.doc('bug/' + BG.id), d => {
      if (!d || d.seats[s] || BSEATS.some(x => d.seats[x] && d.seats[x].k === me.key)) return null;
      const seats = { ...d.seats, [s]: { n: nm, k: me.key } };
      return { seats, status: BSEATS.every(x => seats[x]) ? 'playing' : 'waiting', updatedAt: Date.now() };
    });
  } catch (e) { e.code === 'busy' ? toast('Busy, try again.') : dbErr(e); }
}
// The signed-in player (already PIN-checked) moves their own seat to this phone.
async function moveSeat(path, s, team) {
  if (!me.name || !(await ask('Move your seat to this phone? The old phone will only be able to watch.', 'Move it here'))) return;
  try {
    await txn(DB.doc(path), d => {
      const seats = team ? d && d.team.seats : d && d.seats; if (!seats || !seats[s] || nk(seats[s].n) !== nk(me.name)) return null;
      const ns = { ...seats, [s]: { ...seats[s], k: me.key } };
      return team ? { team: { mode: d.team.mode, seats: ns }, updatedAt: Date.now() } : { seats: ns, updatedAt: Date.now() };
    });
  } catch (e) { dbErr(e); }
}
async function bugEnd(team, reason) {
  if (BG.flagging) return; BG.flagging = true;
  try { await txn(DB.doc('bug/' + BG.id), d => d && d.status !== 'over' ? { status: 'over', result: team, reason, updatedAt: Date.now() } : null); } catch (e) {}
  BG.flagging = false;
}
function bugCanMove() {
  const d = BG.d, v = bugView(); if (!d || !v.seat || d.status !== 'playing') return false;
  return bugBoard(v.mb).turn() === v.mc;
}
function bugSquare(sq) {
  if (!bugCanMove()) { const d = BG.d; if (d && d.status === 'playing' && bugMySeat(d)) toast("Wait for your opponent's move."); return; }
  const v = bugView(), ch = bugBoard(v.mb);
  if (BG.sel) { const mv = BG.targets.find(m => m.to === sq); if (mv) return bugMove(mv.drop ? { drop: true, piece: mv.piece, to: sq } : { from: mv.from, to: sq, promotion: mv.flags.includes('p') ? 'q' : undefined }); }
  const p = ch.get(sq);
  if (p && p.color === v.mc && BG.sel !== sq) { BG.sel = sq; BG.targets = ch.moves({ square: sq, verbose: true }); } else { BG.sel = null; BG.targets = []; }
  drawBug();
}
function bugDrop(t, c) {
  if (!bugCanMove()) return;
  if (BG.sel === '@' + t) { BG.sel = null; BG.targets = []; } else { BG.sel = '@' + t; BG.targets = bugBoard(bugView().mb).moves({ square: '@' + t, verbose: true }); }
  drawBug();
}
async function bugMove(m) {
  const v = bugView(), b = v.mb; BG.sel = null; BG.targets = [];
  const test = bugBoard(b), n = test.history().length, res = test.move(m);
  if (!res) { drawBug(); return; }
  test.undo(); drawBug();
  try {
    const out = await txn(DB.doc('bug/' + BG.id), d => {
      if (!d || d.status !== 'playing') return null;
      const bd = bugReplay(d), ch = bd[b];
      if (ch.turn() !== v.mc) return null;
      const n2 = ch.history().length, r = ch.move(m); if (!r) return null;
      const log = [...(d.log || []), { b, m: r.san }];
      const clk = { ...d.clk[b], ...clockAfterMove({ tc: d.tc, ...d.clk[b] }, n2, v.mc) };
      const patch = { log, clk: { ...d.clk, [b]: clk }, updatedAt: Date.now() };
      if (ch.in_checkmate()) Object.assign(patch, { status: 'over', result: BTEAM[v.seat], reason: 'Checkmate on board ' + b.toUpperCase() + '.' });
      return patch;
    });
    if (!out) toast('That move could not be played. The board changed.');
  } catch (e) { e.code === 'busy' ? toast('Busy, try that move again.') : dbErr(e); }
}

/* ---------- emoji reactions for players and watchers ---------- */
const REACTS = ['👏', '🔥', '😮', '😂', '😬', '🧠'];
function reactBar() { return `<div class="reacts" role="group" aria-label="Send a reaction">${REACTS.map(e => `<button type="button" data-react="${e}" aria-label="React ${e}">${e}</button>`).join('')}</div><div id="rxLayer" aria-hidden="true"></div>`; }
let lastReactSent = 0, lastReactSeen = 0;
function bindReacts(path) {
  document.querySelectorAll('[data-react]').forEach(b => b.onclick = async () => {
    if (!CAN_WRITE) return toast('Only players with edit access can react here.');
    if (Date.now() - lastReactSent < 1500) return;
    lastReactSent = Date.now();
    try { await DB.doc(path).update({ react: { e: b.dataset.react, at: Date.now(), by: me.name || 'A fan', n: rid(4) } }); } catch (e) {}
  });
}
function showReact(r) {
  if (!r || !r.at || r.at <= lastReactSeen) return;
  const fresh = Date.now() - r.at < 8000; lastReactSeen = r.at; if (!fresh || !REACTS.includes(r.e)) return;
  const L = $('#rxLayer'); if (!L) return;
  const el = document.createElement('div'); el.className = 'rx'; el.style.left = (10 + Math.random() * 70) + '%';
  el.innerHTML = `<span>${r.e}</span><small>${esc(r.by)}</small>`;
  L.appendChild(el); setTimeout(() => el.remove(), 2600);
}


/* ---------- 4-player chess on the cross-shaped board ---------- */
const FPC = ['r', 'b', 'y', 'g'];
const FPNAME = { r: 'Red', b: 'Blue', y: 'Yellow', g: 'Green' };
const FPHEX = { r: '#d8343c', b: '#2a6fdb', y: '#e3b200', g: '#2e9e5b', x: '#9aa0ab' };
const FPOK = i => { const r = Math.floor(i / 14), c = i % 14; return i >= 0 && i < 196 && ((r >= 3 && r <= 10) || (c >= 3 && c <= 10)); };
const FPSQ = i => String.fromCharCode(97 + i % 14) + (Math.floor(i / 14) + 1);
const FPDIR = { r: [1, 0], y: [-1, 0], b: [0, 1], g: [0, -1] }; // [dRow, dCol] pawn direction
const FPTEAM = { r: 0, y: 0, b: 1, g: 1 };
class FP4 {
  constructor(mode) {
    this.mode = mode || 'ffa'; this.sq = Array(196).fill(null); this.turn = 'r'; this.out = {}; this.moved = new Set(); this.hist = []; this.why = {};
    const back = ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'];
    for (let j = 0; j < 8; j++) {
      this.sq[0 * 14 + 3 + j] = { c: 'r', t: back[j] }; this.sq[1 * 14 + 3 + j] = { c: 'r', t: 'p' };
      this.sq[13 * 14 + 3 + j] = { c: 'y', t: back[j] }; this.sq[12 * 14 + 3 + j] = { c: 'y', t: 'p' };
      this.sq[(3 + j) * 14 + 0] = { c: 'b', t: back[7 - j] }; this.sq[(3 + j) * 14 + 1] = { c: 'b', t: 'p' };
      this.sq[(3 + j) * 14 + 13] = { c: 'g', t: back[j] }; this.sq[(3 + j) * 14 + 12] = { c: 'g', t: 'p' };
    }
    this.startTurn();
  }
  alive(c) { return !this.out[c]; }
  foe(a, b) { return a !== b && (this.mode !== 'teams' || FPTEAM[a] !== FPTEAM[b]); }
  kingOf(c) { return this.sq.findIndex(p => p && p.c === c && p.t === 'k'); }
  attacks(from, to) { // does the live piece on `from` attack `to`?
    const p = this.sq[from]; if (!p || this.out[p.c]) return false;
    const fr = Math.floor(from / 14), fc = from % 14, tr = Math.floor(to / 14), tc = to % 14, dr = tr - fr, dc = tc - fc;
    if (p.t === 'p') { const [pr, pc] = FPDIR[p.c]; return pr ? dr === pr && Math.abs(dc) === 1 : dc === pc && Math.abs(dr) === 1; }
    if (p.t === 'n') return (Math.abs(dr) === 1 && Math.abs(dc) === 2) || (Math.abs(dr) === 2 && Math.abs(dc) === 1);
    if (p.t === 'k') return Math.max(Math.abs(dr), Math.abs(dc)) === 1;
    const straight = dr === 0 || dc === 0, diag = Math.abs(dr) === Math.abs(dc);
    if (!(dr || dc) || !((p.t === 'r' && straight) || (p.t === 'b' && diag) || (p.t === 'q' && (straight || diag)))) return false;
    const sr = Math.sign(dr), sc = Math.sign(dc); let r = fr + sr, c = fc + sc;
    while (r !== tr || c !== tc) { const i = r * 14 + c; if (!FPOK(i) || this.sq[i]) return false; r += sr; c += sc; }
    return FPOK(to);
  }
  attacked(i, c) { for (let j = 0; j < 196; j++) { const p = this.sq[j]; if (p && !this.out[p.c] && this.foe(p.c, c) && this.attacks(j, i)) return true; } return false; }
  inCheck(c) { const k = this.kingOf(c); return k >= 0 && this.attacked(k, c); }
  pseudo(from) {
    const p = this.sq[from], out = []; if (!p) return out;
    const fr = Math.floor(from / 14), fc = from % 14;
    const add = (r, c, opt = {}) => { const i = r * 14 + c; if (r < 0 || r > 13 || c < 0 || c > 13 || !FPOK(i)) return false; const q = this.sq[i]; if (q && (q.c === p.c || (!this.out[q.c] && !this.foe(p.c, q.c)))) return false; if (opt.quiet && q) return false; if (opt.cap && !q) return false; out.push(i); return !q; };
    if (p.t === 'p') {
      const [pr, pc] = FPDIR[p.c];
      if (add(fr + pr, fc + pc, { quiet: true }) && !this.moved.has(from) && ((pr && (fr === 1 || fr === 12)) || (pc && (fc === 1 || fc === 12)))) add(fr + 2 * pr, fc + 2 * pc, { quiet: true });
      if (pr) { add(fr + pr, fc - 1, { cap: true }); add(fr + pr, fc + 1, { cap: true }); } else { add(fr - 1, fc + pc, { cap: true }); add(fr + 1, fc + pc, { cap: true }); }
    } else if (p.t === 'n') { for (const [a, b] of [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]]) add(fr + a, fc + b); }
    else if (p.t === 'k') {
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (a || b) add(fr + a, fc + b);
      if (!this.moved.has(from) && !this.inCheck(p.c)) for (const [a, b] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { // castling
        let r = fr + a, c = fc + b, n = 1;
        while (r >= 0 && r < 14 && c >= 0 && c < 14 && FPOK(r * 14 + c) && !this.sq[r * 14 + c]) { r += a; c += b; n++; }
        const ri = r * 14 + c, rk = FPOK(ri) && this.sq[ri];
        if (n >= 3 && rk && rk.c === p.c && rk.t === 'r' && !this.moved.has(ri) && !this.attacked((fr + a) * 14 + fc + b, p.c)) out.push((fr + 2 * a) * 14 + fc + 2 * b);
      }
    } else {
      const dirs = p.t === 'r' ? [[1, 0], [-1, 0], [0, 1], [0, -1]] : p.t === 'b' ? [[1, 1], [1, -1], [-1, 1], [-1, -1]] : [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
      for (const [a, b] of dirs) { let r = fr + a, c = fc + b; while (add(r, c)) { r += a; c += b; } }
    }
    return out;
  }
  _apply(f, t) {
    const p = this.sq[f], cap = this.sq[t], undo = { f, t, p, cap, moved: new Set(this.moved), extra: null };
    const fr = Math.floor(f / 14), fc = f % 14, tr = Math.floor(t / 14), tc = t % 14;
    if (p.t === 'k' && Math.max(Math.abs(tr - fr), Math.abs(tc - fc)) === 2) { // castle: bring the rook beside the king
      const a = Math.sign(tr - fr), b = Math.sign(tc - fc); let r = tr + a, c = tc + b;
      while (!this.sq[r * 14 + c]) { r += a; c += b; }
      const ri = r * 14 + c, mid = (fr + a) * 14 + fc + b; undo.extra = { ri, mid, rook: this.sq[ri] }; this.sq[mid] = this.sq[ri]; this.sq[ri] = null; this.moved.add(mid);
    }
    this.sq[t] = p; this.sq[f] = null; this.moved.add(t); this.moved.add(f);
    if (p.t === 'p') { const [pr, pc] = FPDIR[p.c]; const row = pr ? (pr > 0 ? 7 : 6) : null, col = pc ? (pc > 0 ? 7 : 6) : null; if ((row !== null && tr === row) || (col !== null && tc === col)) { this.sq[t] = { c: p.c, t: 'q' }; undo.promo = true; } }
    return undo;
  }
  _undo(u) { this.sq[u.f] = u.p; this.sq[u.t] = u.cap; if (u.extra) { this.sq[u.extra.ri] = u.extra.rook; this.sq[u.extra.mid] = null; } this.moved = u.moved; }
  legal(from) {
    const p = this.sq[from]; if (!p || p.c !== this.turn || this.out[p.c]) return [];
    return this.pseudo(from).filter(t => { const u = this._apply(from, t); const ok = !this.inCheck(p.c); this._undo(u); return ok; });
  }
  hasMoves(c) { const save = this.turn; this.turn = c; let any = false; for (let i = 0; i < 196 && !any; i++) { const p = this.sq[i]; if (p && p.c === c && this.legal(i).length) any = true; } this.turn = save; return any; }
  eliminate(c, why) { if (this.out[c]) return; this.out[c] = true; this.why[c] = why; }
  live() { return FPC.filter(c => !this.out[c]); }
  over() {
    const L = this.live();
    if (this.mode === 'teams') { const lost = FPC.find(c => this.out[c]); return lost ? { winners: FPC.filter(c => FPTEAM[c] !== FPTEAM[lost]) } : null; }
    return L.length <= 1 ? { winners: L } : null;
  }
  startTurn() {
    for (let k = 0; k < 4; k++) {
      if (this.over()) return;
      if (this.out[this.turn]) { this.turn = FPC[(FPC.indexOf(this.turn) + 1) % 4]; continue; }
      if (this.kingOf(this.turn) < 0) { this.eliminate(this.turn, 'lost their king'); continue; }
      if (!this.hasMoves(this.turn)) { this.eliminate(this.turn, this.inCheck(this.turn) ? 'was checkmated' : 'was stalemated'); continue; }
      return;
    }
  }
  advance() { this.turn = FPC[(FPC.indexOf(this.turn) + 1) % 4]; this.startTurn(); }
  move(f, t) {
    if (this.over() || !this.legal(f).includes(t)) return null;
    const p = this.sq[f], cap = this.sq[t]; this._apply(f, t);
    if (cap && cap.t === 'k') this.eliminate(cap.c, 'lost their king');
    const e = { c: p.c, f, t, t2: p.t, cap: cap ? cap.c + cap.t : null }; this.hist.push(e); this.advance(); return e;
  }
  act(e) { // replay one log entry
    if (e.x) { if (e.c === this.turn || e.x === 'resign') { this.eliminate(e.c, e.x === 'resign' ? 'resigned' : 'was skipped for being away'); this.hist.push(e); if (this.turn === e.c || this.out[this.turn]) this.advance(); } return true; }
    return !!this.move(e.f, e.t);
  }
}
const fpReplay = (mode, log) => { const g = new FP4(mode); for (const e of log || []) if (!g.act(e)) break; return g; };
const FPGLYPH = { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' };
function fpBoardHTML(g, o = {}) {
  const view = o.view || 'r', k = FPC.indexOf(view), tset = new Set(o.targets || []), last = o.last;
  const chk = new Set(FPC.filter(c => !g.out[c] && g.inCheck(c)).map(c => g.kingOf(c)));
  let h = '';
  for (let dr = 13; dr >= 0; dr--) for (let dc = 0; dc < 14; dc++) {
    let r, c;
    if (k === 0) { r = dr; c = dc; } else if (k === 1) { c = dr; r = 13 - dc; } else if (k === 2) { r = 13 - dr; c = 13 - dc; } else { c = 13 - dr; r = dc; }
    const i = r * 14 + c;
    if (!FPOK(i)) { h += '<span class="x"></span>'; continue; }
    const p = g.sq[i], col = p ? (g.out[p.c] ? 'x' : p.c) : null;
    const cls = ['q4', (r + c) % 2 ? 'l' : 'd']; if (last && (last.f === i || last.t === i)) cls.push('last'); if (o.sel === i) cls.push('sel'); if (chk.has(i)) cls.push('chk');
    h += `<button class="${cls.join(' ')}" data-i="${i}" aria-label="${FPSQ(i)}${p ? ', ' + FPNAME[p.c] + ' ' + PNAME[p.t] : ''}${tset.has(i) ? ', can move here' : ''}">${p ? `<span class="g4" style="color:${FPHEX[col]}">${FPGLYPH[p.t]}</span>` : ''}${tset.has(i) ? `<i class="${p ? 'cap' : 'dot'}"></i>` : ''}</button>`;
  }
  return h;
}
const FP = { active: false, online: false, id: null, d: null, g: null, sel: null, targets: [], local: null };
const FPABOUT = { ffa: 'Every player for themselves. Get checkmated, stalemated or lose your king and you are out, and your pieces turn gray. Last king standing wins.', teams: 'Partners sit across from each other: Red and Yellow against Blue and Green. If either player on a team is knocked out, that team loses.' };
function newFPSetup() {
  const st = { mode: 'ffa', where: ONLINE ? 'online' : 'here' };
  const m = modal(`<form><h3>4-player chess</h3>
    <p class="note" style="margin:0 0 10px">Four armies on a cross-shaped board: Red, Blue, Yellow and Green take turns clockwise. Pawns turn into queens when they reach the middle row.</p>
    <div class="field"><div style="font-weight:800;margin-bottom:6px">Game</div>${seg('mode', [['ffa', 'Free-for-all'], ['teams', '2 vs 2 teams']], 'ffa')}<p class="note" id="fpNote" style="margin:6px 0 0">${FPABOUT.ffa}</p></div>
    <div class="field"><div style="font-weight:800;margin-bottom:6px">Where</div>${seg('where', [['online', 'Each on their own phone'], ['here', 'Pass this phone around']], st.where)}</div>
    <div id="fpNames" style="display:${st.where === 'here' ? '' : 'none'}">${FPC.map(c => `<div class="field"><label for="fpn-${c}">${FPNAME[c]}</label><input type="text" id="fpn-${c}" maxlength="24" list="clubNames" placeholder="${FPNAME[c]} player"></div>`).join('')}${nameList()}</div>
    <div class="row"><button class="pri">Start</button><button type="button" data-x>Cancel</button></div></form>`);
  bindSeg(m, 'mode', v => { st.mode = v; $('#fpNote').textContent = FPABOUT[v]; });
  bindSeg(m, 'where', v => { st.where = v; $('#fpNames').style.display = v === 'here' ? '' : 'none'; });
  m.querySelector('[data-x]').onclick = closeModal;
  m.querySelector('form').onsubmit = async e => {
    e.preventDefault();
    if (st.where === 'here') {
      const names = {}; FPC.forEach(c => names[c] = m.querySelector('#fpn-' + c).value.trim() || FPNAME[c]);
      LS.set('cc.fp', { mode: st.mode, names, log: [], turnBoard: true }); closeModal(); return go('fp-here');
    }
    if (!ONLINE) return toast('Online 4-player games need the club website.');
    closeModal();
    const name = await ensureName(); if (!name) return;
    try {
      const id = await freeCode('fp'), now = Date.now();
      await DB.doc('fp/' + id).set({ kind: 'fp', mode: st.mode, seats: { r: { n: name, k: me.key }, b: null, y: null, g: null }, status: 'waiting', log: [], result: null, createdAt: now, updatedAt: now, lastAt: now });
      go('fp-' + id);
    } catch (x) { dbErr(x); }
  };
}
function fpShell(code) {
  main.innerHTML = `<div class="wrap"><div class="game fp4">
    <div><div class="board4" id="fpBoard" role="grid" aria-label="4-player chess board"></div><div class="fpbars" id="fpBars"></div></div>
    <div class="panel">${code ? `<div class="card"><div class="note">4-player code</div><div class="code">${esc(code)}</div><div id="fpJoin"></div></div>` : ''}<div id="fpBanner"></div>
      <div><p class="status" id="fpStatus" aria-live="polite"></p><p class="note" id="fpSub" style="margin:0"></p></div><div class="row" id="fpActs"></div>${code ? reactBar() : ''}
      <div class="note">${FPABOUT[(FP.local || FP.d || {}).mode || 'ffa'] || ''} Pawns become queens on reaching the middle row (the 8th row from their side).</div></div>
  </div></div>`;
  $('#fpBoard').addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) fpTap(+b.dataset.i); });
}
function viewFPHere() {
  const L = LS.get('cc.fp', null);
  if (!L) { main.innerHTML = '<div class="wrap"><section><h2>No 4-player game here</h2><a href="#home">Back home</a></section></div>'; return; }
  Object.assign(FP, { active: true, online: false, id: null, d: null, local: L, g: fpReplay(L.mode, L.log), sel: null, targets: [] });
  fpShell(null); drawFP();
}
function viewFP(id) {
  if (!ONLINE) { main.innerHTML = `<div class="wrap"><section><h2>4-player chess</h2><p>Online 4-player games need the club website.</p><a href="#home">Back home</a></section></div>`; return; }
  Object.assign(FP, { active: true, online: true, id, d: null, local: null, g: new FP4('ffa'), sel: null, targets: [] });
  fpShell(id); $('#fpStatus').textContent = 'Loading game…'; bindReacts('fp/' + id);
  let got = false; const tm = setTimeout(() => { if (!got) $('#fpStatus').textContent = 'Still looking for this game. Check the code and your connection.'; }, 10000);
  unsubs.push(DB.doc('fp/' + id).onSnapshot(s => {
    if (!FP.active || FP.id !== id) return;
    if (!s.exists) { if (!s.metadata.fromCache) { got = true; clearTimeout(tm); $('#fpStatus').textContent = 'No 4-player game with code ' + id + '.'; } return; }
    got = true; clearTimeout(tm);
    const d = s.data(), changed = !FP.d || (FP.d.log || []).length !== (d.log || []).length || FP.d.mode !== d.mode;
    FP.d = d; if (changed) { FP.g = fpReplay(d.mode, d.log); FP.sel = null; FP.targets = []; }
    showReact(d.react); drawFP();
  }, () => { clearTimeout(tm); $('#fpStatus').textContent = 'Could not load this game.'; }));
}
const fpMine = () => FP.online ? FPC.filter(c => FP.d && FP.d.seats[c] && FP.d.seats[c].k === me.key) : FPC.slice();
const fpName = c => FP.online ? seatName(FP.d && FP.d.seats[c]) : FP.local.names[c];
function drawFP() {
  if (!$('#fpBoard')) return;
  const g = FP.g, mine = fpMine(), over = g.over(), full = !FP.online || FPC.every(c => FP.d.seats[c]);
  const view = FP.online ? (mine[0] || 'r') : (FP.local.turnBoard && !over ? g.turn : 'r');
  const last = g.hist.filter(e => !e.x).slice(-1)[0];
  $('#fpBoard').innerHTML = fpBoardHTML(g, { view, sel: FP.sel, targets: FP.targets, last });
  $('#fpBars').innerHTML = FPC.map(c => `<div class="fpbar${g.turn === c && !over ? ' on' : ''}${g.out[c] ? ' out' : ''}"><span class="sw4" style="background:${FPHEX[c]}"></span><b>${esc(fpName(c))}</b>${g.out[c] ? `<span class="note">${esc(g.why[c] || 'out')}</span>` : g.inCheck(c) ? '<span class="tag blunder">Check</span>' : ''}</div>`).join('');
  if (FP.online) {
    const jb = []; if (!over && CAN_WRITE && !mine.length) for (const c of FPC) if (!FP.d.seats[c]) jb.push(`<button class="pri sm" data-fseat="${c}">Play ${FPNAME[c]}</button>`); else if (me.name && nk(FP.d.seats[c].n) === nk(me.name)) jb.push(`<button class="sm" data-fseat="${c}" data-move="1">I'm ${esc(FP.d.seats[c].n)} on a new phone</button>`);
    $('#fpJoin').innerHTML = (FP.d.mode === 'teams' ? '<p class="note" style="margin:6px 0">Teams: Red and Yellow against Blue and Green.</p>' : '') + (jb.length ? `<div class="row" style="margin-top:6px">${jb.join('')}</div>` : '');
    $('#fpJoin').querySelectorAll('[data-fseat]').forEach(b => b.onclick = () => b.dataset.move ? moveSeat('fp/' + FP.id, b.dataset.fseat) : fpJoin(b.dataset.fseat));
  }
  let st = '', sub = '';
  $('#fpBanner').innerHTML = '';
  if (over) {
    const w = over.winners.map(fpName).join(' & ');
    $('#fpBanner').innerHTML = `<div class="banner"><h3>${w ? esc(w) + (over.winners.length > 1 ? ' win!' : ' wins!') : 'Game over'}</h3><div class="row">${FP.online ? '' : '<button id="fpAgain">Play again</button>'}</div></div>`;
  } else if (!full) { st = 'Waiting for players'; sub = 'Share the code. The game starts when all 4 colors are taken.'; }
  else { const t = g.turn; st = (g.inCheck(t) ? 'Check! ' : '') + (FP.online && mine.includes(t) ? 'Your move' : fpName(t) + "'s move") + ' (' + FPNAME[t] + ')'; sub = FP.online && !mine.length ? 'You are watching.' : 'Tap a piece, then where it should go.'; }
  $('#fpStatus').textContent = st; $('#fpSub').textContent = sub;
  const acts = [];
  if (!over && full && (FP.online ? mine.length : true)) acts.push(`<button id="fpRes">${FP.online ? 'Resign' : 'Resign for ' + esc(fpName(g.turn))}</button>`);
  if (FP.online && !over && full && mine.length && !mine.includes(g.turn) && Date.now() - (FP.d.lastAt || 0) > 120000) acts.push(`<button id="fpSkip">Skip ${esc(fpName(g.turn))} (away 2+ min)</button>`);
  if (!FP.online) acts.push(`<button id="fpTurn">${FP.local.turnBoard ? 'Keep board still' : 'Turn board each move'}</button>`, '<button id="fpNew">New game</button>');
  $('#fpActs').innerHTML = acts.join('');
  const on = (id, f) => { const b = $('#' + id); if (b) b.onclick = f; };
  on('fpRes', async () => { const c = FP.online ? mine[0] : g.turn; if (await ask(fpName(c) + ', do you want to resign?', 'Resign')) fpPush({ c, x: 'resign' }); });
  on('fpSkip', async () => { if (await ask('Knock ' + fpName(g.turn) + ' out for being away?', 'Skip them')) fpPush({ c: g.turn, x: 'skip' }); });
  on('fpTurn', () => { FP.local.turnBoard = !FP.local.turnBoard; LS.set('cc.fp', FP.local); drawFP(); });
  on('fpNew', () => newFPSetup());
  on('fpAgain', () => { FP.local.log = []; LS.set('cc.fp', FP.local); viewFPHere(); });
}
function fpTap(i) {
  const g = FP.g, mine = fpMine();
  if (g.over() || (FP.online && (!FPC.every(c => FP.d.seats[c]) || !mine.includes(g.turn)))) { if (FP.online && mine.length && !g.over()) toast("It's " + fpName(g.turn) + "'s move."); return; }
  if (FP.sel !== null && FP.targets.includes(i)) return fpPush({ c: g.turn, f: FP.sel, t: i });
  const p = g.sq[i];
  if (p && p.c === g.turn && FP.sel !== i) { FP.sel = i; FP.targets = g.legal(i); } else { FP.sel = null; FP.targets = []; }
  drawFP();
}
async function fpPush(e) {
  FP.sel = null; FP.targets = [];
  if (!FP.online) { const L = FP.local; const g = fpReplay(L.mode, L.log); if (!g.act(e)) return drawFP(); L.log.push(e); LS.set('cc.fp', L); FP.g = g; return drawFP(); }
  try {
    const out = await txn(DB.doc('fp/' + FP.id), d => {
      if (!d || d.status === 'over') return null;
      const g = fpReplay(d.mode, d.log); if (!g.act(e)) return null;
      const o = g.over(), patch = { log: [...(d.log || []), e], updatedAt: Date.now(), lastAt: Date.now() };
      if (o) Object.assign(patch, { status: 'over', result: { winners: o.winners } });
      return patch;
    });
    if (!out) toast('That move could not be played. The board changed.');
  } catch (x) { x.code === 'busy' ? toast('Busy, try again.') : dbErr(x); }
}
async function fpJoin(c) {
  const nm = await ensureName(); if (!nm) return;
  try {
    await txn(DB.doc('fp/' + FP.id), d => {
      if (!d || d.seats[c] || FPC.some(x => d.seats[x] && d.seats[x].k === me.key)) return null;
      const seats = { ...d.seats, [c]: { n: nm, k: me.key } };
      return { seats, status: FPC.every(x => seats[x]) ? 'playing' : 'waiting', updatedAt: Date.now(), lastAt: Date.now() };
    });
  } catch (x) { x.code === 'busy' ? toast('Busy, try again.') : dbErr(x); }
}


/* ---------- club extras: teams, seasons, player of the week, streaks, unlockables ---------- */
const TEAMS = [['9', 'Freshmen'], ['10', 'Sophomores'], ['11', 'Juniors'], ['12', 'Seniors']];
const TEAMNAME = Object.fromEntries(TEAMS);
const dayKey = t => { const d = new Date(t); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const monthKey = t => dayKey(t).slice(0, 7);
const monthName = k => new Date(+k.slice(0, 4), +k.slice(5, 7) - 1, 1).toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
const weekStart = t => { const d = new Date(t); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return d.getTime(); };
const ptsOf = (g, white) => g.result === '1/2-1/2' ? .5 : (g.result === '1-0') === white ? 1 : 0;
function computeExtras() {
  const P = CLUB.players, now = Date.now(), thisMonth = monthKey(now), thisWeek = weekStart(now);
  const get = (k, name) => P[k] || (P[k] = { k, name, r: 1200, n: 0, w: 0, d: 0, l: 0, hist: [], games: [], h2h: {}, streak: 0, bestStreak: 0, mates: 0, slays: 0, fast: 0, variants: 0, maxR: 1200, champs: 0, tours: 0, pz: null });
  for (const [k, v] of Object.entries(CLUB.names)) { const p = get(k, v.name); p.team = v.team || null; p.av = v.av || null; }
  for (const p of Object.values(P)) { p.days = new Set(); p.seasons = []; p.potw = 0; p.rush = 0; }
  const res = CLUB.results.filter(r => r.wk && r.bk && r.wk !== r.bk && RES_TEXT[r.result] && !r.void);
  const months = {}, weeks = {};
  for (const g of res) {
    const mk = monthKey(g.at), wk = weekStart(g.at);
    for (const [k, n, white] of [[g.wk, g.w, true], [g.bk, g.b, false]]) {
      const p = get(k, n), s = ptsOf(g, white); p.days.add(dayKey(g.at));
      const M = months[mk] || (months[mk] = {}); const m = M[k] || (M[k] = { k, pts: 0, n: 0, w: 0 }); m.pts += s; m.n++; if (s === 1) m.w++;
      const W = weeks[wk] || (weeks[wk] = {}); const w = W[k] || (W[k] = { k, pts: 0, n: 0, w: 0 }); w.pts += s; w.n++; if (s === 1) w.w++;
    }
  }
  for (const dd of CLUB.daily) for (const k of Object.keys(dd.solvers || {})) { const p = P[k]; if (p) p.days.add(dd.date || dd.id); }
  for (const z of CLUB.rush) { const p = get(z.id, z.name); p.rush = z.best || 0; }
  const best = M => Object.values(M).filter(x => x.n >= 2).sort((a, b) => b.pts - a.pts || b.w - a.w || a.k.localeCompare(b.k))[0];
  CLUB.seasons = Object.keys(months).filter(m => m < thisMonth).sort().reverse().map(m => { const b = best(months[m]); if (b && P[b.k]) P[b.k].seasons.push(m); return b ? { m, k: b.k, pts: b.pts } : null; }).filter(Boolean);
  const pastWeeks = Object.keys(weeks).map(Number).filter(w => w < thisWeek).sort((a, b) => b - a);
  CLUB.potw = null;
  for (const w of pastWeeks) { const b = best(weeks[w]); if (b && P[b.k]) { P[b.k].potw++; if (!CLUB.potw) CLUB.potw = { k: b.k, pts: b.pts, n: b.n, week: w }; } }
  CLUB.weekLead = weeks[thisWeek] ? Object.values(weeks[thisWeek]).sort((a, b) => b.pts - a.pts || b.w - a.w)[0] : null;
  // day streaks
  const today = dayKey(now), yest = dayKey(now - 86400000);
  for (const p of Object.values(P)) {
    let s = 0, bestS = 0, run = 0, prev = null;
    for (const d of [...p.days].sort()) { const t = new Date(d + 'T12:00').getTime(); run = prev !== null && Math.round((t - prev) / 86400000) === 1 ? run + 1 : 1; prev = t; bestS = Math.max(bestS, run); }
    if (p.days.has(today) || p.days.has(yest)) { let t = new Date((p.days.has(today) ? today : yest) + 'T12:00').getTime(); while (p.days.has(dayKey(t))) { s++; t -= 86400000; } }
    p.dayStreak = s; p.bestDayStreak = bestS;
  }
  // team battle for this month: win 2, draw 1, solving the daily puzzle 1
  const T = {}; TEAMS.forEach(([id, name]) => T[id] = { id, name, pts: 0, members: 0 });
  for (const p of Object.values(P)) if (p.team && T[p.team]) T[p.team].members++;
  for (const g of res) { if (monthKey(g.at) !== thisMonth) continue; for (const [k, white] of [[g.wk, true], [g.bk, false]]) { const p = P[k]; if (p && p.team && T[p.team]) T[p.team].pts += ptsOf(g, white) * 2; } }
  for (const dd of CLUB.daily) { if (String(dd.date || dd.id).slice(0, 7) !== thisMonth) continue; for (const k of Object.keys(dd.solvers || {})) { const p = P[k]; if (p && p.team && T[p.team]) T[p.team].pts += 1; } }
  CLUB.teams = Object.values(T).sort((a, b) => b.pts - a.pts);
}
const BOARDS = [
  { id: 'titan', name: 'Titan Blue', l: '#e8ecf3', d: '#7d9cd3', about: 'Everyone has this one', test: () => true },
  { id: 'green', name: 'Tournament Green', l: '#eeeed2', d: '#769656', about: 'Play 5 games', test: p => p.w + p.d + p.l >= 5 },
  { id: 'walnut', name: 'Walnut', l: '#f0d9b5', d: '#b58863', about: 'Win 3 games', test: p => p.w >= 3 },
  { id: 'ice', name: 'Ice', l: '#eef8ff', d: '#8fc1e3', about: 'Play or solve 3 days in a row', test: p => p.bestDayStreak >= 3 },
  { id: 'ember', name: 'Ember', l: '#ffe6cf', d: '#dc6b34', about: 'Win 3 games in a row', test: p => p.bestStreak >= 3 },
  { id: 'midnight', name: 'Midnight', l: '#99a3c4', d: '#2b3566', about: 'Play or solve 7 days in a row', test: p => p.bestDayStreak >= 7 },
  { id: 'neon', name: 'Neon', l: '#e9ffe9', d: '#b44bff', about: 'Score 15 in Puzzle Rush', test: p => p.rush >= 15 },
  { id: 'gold', name: 'Champion Gold', l: '#fff3c4', d: '#cf9d1f', about: 'Win a tournament, a season or Player of the Week', test: p => p.champs > 0 || p.seasons.length > 0 || p.potw > 0 }
];
const AVATARS = [
  { e: '🐺', about: 'Free', test: () => true }, { e: '🦅', about: 'Free', test: () => true }, { e: '🦁', about: 'Free', test: () => true }, { e: '🐻', about: 'Free', test: () => true },
  { e: '🦈', about: 'Win 5 games', test: p => p.w >= 5 }, { e: '🐉', about: 'Win 5 in a row', test: p => p.bestStreak >= 5 },
  { e: '🧠', about: 'Solve 25 puzzles', test: p => (p.pz?.solved || 0) >= 25 }, { e: '⚡', about: 'Score 20 in Puzzle Rush', test: p => p.rush >= 20 },
  { e: '🔥', about: '5-day streak', test: p => p.bestDayStreak >= 5 }, { e: '🚀', about: 'Reach a 1300 rating', test: p => p.maxR >= 1300 },
  { e: '🤖', about: 'Play 50 games', test: p => p.w + p.d + p.l >= 50 }, { e: '👑', about: 'Win a tournament or a season', test: p => p.champs > 0 || p.seasons.length > 0 }
];
const avOf = k => { const p = CLUB.players[k]; return p && p.av && AVATARS.some(a => a.e === p.av) ? p.av : ''; };
const avHTML = k => { const a = avOf(k); return a ? `<span class="av" aria-hidden="true">${a}</span>` : ''; };
function applyBoard() {
  const id = LS.get('cc.board', 'titan'), p = me.name ? CLUB.players[nk(me.name)] : null;
  const b = BOARDS.find(x => x.id === id && (x.id === 'titan' || (p && x.test(p)))) || BOARDS[0];
  document.documentElement.style.setProperty('--lsq', b.l); document.documentElement.style.setProperty('--dsq', b.d);
}
async function saveMine(patch) {
  if (!me.name) return askName();
  try { const ref = DB.doc('names/' + nk(me.name)); const s = await ref.get(); if (!s.exists) return toast('Sign in again first.'); await ref.update(patch); } catch (e) { dbErr(e); }
}
function customizeHTML(p) {
  return `<h2 style="margin-top:24px">Your stuff</h2>
    <div class="card" style="display:grid;gap:14px">
      <div><b>Team</b><p class="note" style="margin:2px 0 8px">Pick your grade. Wins and daily puzzles earn points for your team in the monthly team battle.</p>${seg('team', TEAMS, p.team || '')}</div>
      <div><b>Avatar</b><p class="note" style="margin:2px 0 8px">Unlock more by playing.</p><div class="avs">${AVATARS.map(a => { const ok = a.test(p); return `<button type="button" class="avb${p.av === a.e ? ' on' : ''}" data-av="${a.e}" ${ok ? '' : 'disabled'} aria-label="${ok ? 'Avatar' : 'Locked: ' + esc(a.about)}"><span>${a.e}</span>${ok ? '' : `<small>${esc(a.about)}</small>`}</button>`; }).join('')}</div></div>
      <div><b>Board colors</b><p class="note" style="margin:2px 0 8px">Only changes the board on this phone.</p><div class="boards">${BOARDS.map(b => { const ok = b.test(p); return `<button type="button" class="bdb${LS.get('cc.board', 'titan') === b.id ? ' on' : ''}" data-bd="${b.id}" ${ok ? '' : 'disabled'}><span class="sw2" style="background:linear-gradient(135deg,${b.l} 50%,${b.d} 50%)"></span><b>${esc(b.name)}</b>${ok ? '' : `<small>${esc(b.about)}</small>`}</button>`; }).join('')}</div></div>
    </div>`;
}
function bindCustomize(root) {
  bindSeg(root, 'team', v => saveMine({ team: v }));
  root.querySelectorAll('[data-av]').forEach(b => b.onclick = () => saveMine({ av: b.dataset.av }));
  root.querySelectorAll('[data-bd]').forEach(b => b.onclick = () => { LS.set('cc.board', b.dataset.bd); applyBoard(); root.querySelectorAll('[data-bd]').forEach(x => x.classList.toggle('on', x === b)); });
}
function trophiesHTML(p) {
  const t = [...p.seasons.map(m => `<div class="trophy">🏆<b>${esc(monthName(m))} champion</b></div>`), ...(p.potw ? [`<div class="trophy">⭐<b>Player of the Week${p.potw > 1 ? ' ×' + p.potw : ''}</b></div>`] : []), ...(p.champs ? [`<div class="trophy">🥇<b>${p.champs} tournament title${p.champs > 1 ? 's' : ''}</b></div>`] : [])];
  return t.length ? `<div class="trophies">${t.join('')}</div>` : '';
}

/* ---------- challenges and rivals ---------- */
function rivalLine(k) {
  const mk = me.name && nk(me.name), p = mk && CLUB.players[mk], h = p && p.h2h[k];
  if (!h || !(h.w + h.d + h.l)) return 'First meeting!';
  return h.w > h.l ? `You lead ${h.w}–${h.l}${h.d ? ' (' + h.d + ' drawn)' : ''}` : h.l > h.w ? `They lead ${h.l}–${h.w}${h.d ? ' (' + h.d + ' drawn)' : ''}` : `Tied ${h.w}–${h.l}${h.d ? ' (' + h.d + ' drawn)' : ''}`;
}
function topRival(k) {
  const p = CLUB.players[k]; if (!p) return null;
  const h = Object.values(p.h2h).sort((a, b) => (b.w + b.d + b.l) - (a.w + a.d + a.l))[0];
  return h && (h.w + h.d + h.l) >= 2 ? h : null;
}
async function challenge(toName) {
  if (!ONLINE) return toast('Challenges need the club website.');
  const name = await ensureName(); if (!name) return;
  if (!toName) {
    toName = await new Promise(res => {
      const m = modal(`<form><h3 style="margin-bottom:8px">Challenge a friend</h3><label for="chN" style="font-weight:800;display:block;margin-bottom:6px">Their name</label><input type="text" id="chN" maxlength="24" list="clubNames">${nameList()}<div class="row" style="margin-top:12px"><button class="pri">Next</button><button type="button" data-x>Cancel</button></div></form>`);
      m.querySelector('[data-x]').onclick = () => { closeModal(); res(null); };
      m.querySelector('form').onsubmit = e => { e.preventDefault(); const v = $('#chN').value.trim(); if (v) { closeModal(); res(v); } };
    });
    if (!toName) return;
  }
  const tk = nk(toName);
  if (tk === nk(name)) return toast("You can't challenge yourself.");
  if (!CLUB.names[tk]) return toast(toName + " hasn't signed in yet. Ask them to sign in once first.");
  const st = { tc: '10+0', variant: 'standard' };
  const m = modal(`<h3>Challenge ${esc(CLUB.names[tk].name)}</h3><p class="note" style="margin:0">${esc(rivalLine(tk))}</p>
    <div><div style="font-weight:800;margin-bottom:6px">Clock</div>${seg('tc', TCS, '10+0')}</div>
    <div><div style="font-weight:800;margin-bottom:6px">Game type</div>${seg('var', varOpts(false), 'standard')}</div>
    <div class="row"><button class="pri" id="chGo">Send challenge</button><button data-x>Cancel</button></div>`);
  bindSeg(m, 'tc', v => st.tc = v); bindSeg(m, 'var', v => st.variant = v);
  m.querySelector('[data-x]').onclick = closeModal;
  $('#chGo').onclick = async () => {
    closeModal();
    try { await DB.collection('challenges').doc(rid(10)).set({ from: name, fk: nk(name), fromKey: me.key, to: CLUB.names[tk].name, tk, tc: parseTC(st.tc), variant: st.variant, at: Date.now(), status: 'open', game: null }); toast('Challenge sent to ' + CLUB.names[tk].name + '. It shows on their home page.'); }
    catch (e) { dbErr(e); }
  };
}
async function answerChallenge(id, yes) {
  const c = CLUB.chal.find(x => x.id === id); if (!c) return;
  const ref = DB.doc('challenges/' + id);
  if (!yes) { try { await ref.update({ status: 'declined' }); } catch (e) { dbErr(e); } return; }
  try {
    const white = Math.random() < .5;
    const gid = await createGame(white ? { white: c.from, wk: c.fromKey, black: me.name, bk: me.key, variant: c.variant, tc: c.tc } : { white: me.name, wk: me.key, black: c.from, bk: c.fromKey, variant: c.variant, tc: c.tc });
    await ref.update({ status: 'accepted', game: gid });
    go('g-' + gid);
  } catch (e) { dbErr(e); }
}
function challengesHTML() {
  if (!me.name) return '';
  const k = nk(me.name), recent = Date.now() - 3 * 86400000;
  const inc = CLUB.chal.filter(c => c.tk === k && c.status === 'open' && c.at > recent);
  const out = CLUB.chal.filter(c => c.fk === k && c.at > recent && c.status !== 'cancelled').slice(0, 5);
  const rv = topRival(k);
  return `<div class="card chal"><div class="row" style="justify-content:space-between"><h3>Challenges</h3><button class="sm pri" data-chal>Challenge someone</button></div>
    ${inc.map(c => `<div class="item"><div><b>${esc(c.from)} challenged you</b><div class="meta">${esc(tcLabel(c.tc))}${c.variant !== 'standard' ? ' · ' + esc(VARIANTS[c.variant]?.name || '') : ''} · ${esc(rivalLine(c.fk))}</div></div><div class="row" style="flex-wrap:nowrap"><button class="sm pri" data-acc="${esc(c.id)}">Play</button><button class="sm" data-dec="${esc(c.id)}">No</button></div></div>`).join('')}
    ${out.map(c => `<div class="item"><div><b>You challenged ${esc(c.to)}</b><div class="meta">${c.status === 'open' ? 'Waiting for them' : c.status === 'accepted' ? 'Accepted!' : 'They said not now'}</div></div>${c.status === 'accepted' && c.game ? `<a class="go" href="#g-${esc(c.game)}">Play</a>` : ''}</div>`).join('')}
    ${!inc.length && !out.length ? '<p class="note" style="margin:6px 0 0">No challenges right now.</p>' : ''}
    ${rv ? `<p class="note" style="margin:8px 0 0">Your top rival: <a href="#p-${esc(rv.k)}">${esc(CLUB.players[rv.k]?.name || rv.k)}</a>. ${esc(rivalLine(rv.k))}.</p>` : ''}</div>`;
}
function bindChallenges(root) {
  root.querySelectorAll('[data-chal]').forEach(b => b.onclick = () => challenge(b.dataset.chal || null));
  root.querySelectorAll('[data-acc]').forEach(b => b.onclick = () => answerChallenge(b.dataset.acc, true));
  root.querySelectorAll('[data-dec]').forEach(b => b.onclick = () => answerChallenge(b.dataset.dec, false));
}
function clubCardsHTML() {
  const potw = CLUB.potw, lead = CLUB.weekLead, P = CLUB.players;
  const pw = potw ? `<a class="card potw" href="#p-${esc(potw.k)}"><span class="note">Player of the Week</span><b>${avOf(potw.k)} ${esc(P[potw.k]?.name || '')}</b><span>${fmtPts(potw.pts)} points from ${potw.n} games last week</span>${lead ? `<span class="note">Leading this week: ${esc(P[lead.k]?.name || '')}, ${fmtPts(lead.pts)} pts</span>` : ''}</a>`
    : `<div class="card potw"><span class="note">Player of the Week</span><b>${lead ? esc(P[lead.k]?.name || '') + ' leads' : 'Up for grabs'}</b><span>${lead ? fmtPts(lead.pts) + ' points so far this week.' : 'Win games this week to take the title.'}</span></div>`;
  const t = CLUB.teams || [], max = Math.max(1, ...t.map(x => x.pts));
  const tb = `<div class="card"><div class="row" style="justify-content:space-between"><h3>Team battle</h3><span class="note">${esc(monthName(monthKey(Date.now())))}</span></div>
    <div class="tbars">${t.map(x => `<div class="tbar"><span>${esc(x.name)}</span><div><i style="width:${Math.round(x.pts / max * 100)}%"></i></div><b>${x.pts}</b></div>`).join('')}</div>
    <p class="note" style="margin:6px 0 0">Wins are 2 points, draws 1, and each daily puzzle solved is 1. Pick your grade on your profile.</p></div>`;
  return pw + tb;
}

/* ---------- Puzzle Rush: 3 minutes, 3 strikes ---------- */
const RUSH = { active: false, run: 0, list: null, ch: null, p: null, step: 0, score: 0, strikes: 0, end: 0, sel: null, targets: [], i: 0, busy: false, done: false, used: new Set() };
async function viewRush() {
  RUSH.active = true; RUSH.done = true;
  main.innerHTML = `<div class="wrap"><div class="game">
    <div><div class="pbar"><span class="nm" id="rTurn">Puzzle Rush</span><span class="clk" id="rClock">3:00</span></div><div class="board" id="board" role="grid" aria-label="Chess board"></div></div>
    <div class="panel"><div><h2 style="margin-bottom:4px">Puzzle Rush</h2><p class="note" style="margin:0">Solve as many puzzles as you can in 3 minutes. They get harder as you go. Three wrong moves and you're out.</p></div>
      <div class="card rushbox"><div><b id="rScore">0</b><span>Solved</span></div><div><b id="rStrikes">○○○</b><span>Strikes</span></div></div>
      <div class="row" id="rActs"><button class="pri" id="rGo">Start</button></div>
      <div><h3 style="margin-bottom:8px">Rush high scores</h3><div id="rBoard"></div></div></div></div></div>`;
  $('#board').addEventListener('click', e => { const b = e.target.closest('[data-sq]'); if (b) rushTap(b.dataset.sq); });
  $('#rGo').onclick = rushStart;
  $('#board').innerHTML = boardHTML(new Chess(), {});
  const draw = () => { const el = $('#rBoard'); if (el) el.innerHTML = rushTable(); };
  CLUB.onChange = draw; draw();
  RUSH.list = await loadPuzzles().catch(() => null);
}
function rushTable() {
  const rows = CLUB.rush.filter(z => z.best > 0).sort((a, b) => b.best - a.best).slice(0, 20);
  return rows.length ? `<table class="ladder"><thead><tr><th>#</th><th>Player</th><th class="num">Best</th></tr></thead><tbody>${rows.map((z, i) => `<tr><td>${i + 1}</td><td><a href="#p-${esc(z.id)}">${avHTML(z.id)}<b>${esc(z.name)}</b></a></td><td class="num"><b>${z.best}</b></td></tr>`).join('')}</tbody></table>` : '<p class="empty">No scores yet. Be the first!</p>';
}
function rushStart() {
  if (!RUSH.list) return toast('Puzzles are still loading. Try again in a moment.');
  Object.assign(RUSH, { run: RUSH.run + 1, score: 0, strikes: 0, end: Date.now() + 180000, done: false, i: 0, used: new Set() });
  $('#rActs').innerHTML = '<button id="rStop">Stop</button>'; $('#rStop').onclick = () => rushOver('Stopped');
  rushNext();
}
function rushNext() {
  const target = 500 + RUSH.i * 55, pool = RUSH.list.filter(p => Math.abs(p.rating - target) < 80 && !RUSH.used.has(p.id));
  const p = pool[Math.floor(Math.random() * pool.length)] || RUSH.list[Math.floor(Math.random() * RUSH.list.length)];
  RUSH.used.add(p.id); RUSH.i++;
  Object.assign(RUSH, { p, ch: new Chess(p.fen), step: 0, sel: null, targets: [], busy: true });
  rushDraw();
  const my = RUSH.run;
  setTimeout(() => { if (my !== RUSH.run || RUSH.done) return; const m = p.moves[0]; RUSH.ch.move({ from: m.slice(0, 2), to: m.slice(2, 4), promotion: m[4] }); RUSH.step = 1; RUSH.busy = false; rushDraw(); }, 350);
}
function rushDraw() {
  if (!$('#board') || !RUSH.ch) return;
  const flip = RUSH.p && new Chess(RUSH.p.fen).turn() === 'w';
  $('#board').innerHTML = boardHTML(RUSH.ch, { flip, sel: RUSH.sel, targets: RUSH.targets, last: lastMove(RUSH.ch) });
  $('#rScore').textContent = RUSH.score; $('#rStrikes').textContent = '✕'.repeat(RUSH.strikes) + '○'.repeat(3 - RUSH.strikes);
  $('#rTurn').textContent = RUSH.done ? 'Puzzle Rush' : (RUSH.ch.turn() === 'w' ? 'White' : 'Black') + ' to move';
}
function rushTap(sq) {
  if (RUSH.done || RUSH.busy) return;
  const ch = RUSH.ch;
  if (RUSH.sel) {
    const mv = RUSH.targets.find(m => m.to === sq);
    if (mv) {
      const want = RUSH.p.moves[RUSH.step], uci = mv.from + mv.to;
      RUSH.sel = null; RUSH.targets = [];
      const test = new Chess(ch.fen()); test.move({ from: mv.from, to: mv.to, promotion: want[4] || 'q' });
      if (uci === want.slice(0, 4) || test.in_checkmate()) {
        ch.move({ from: mv.from, to: mv.to, promotion: want[4] || 'q' }); RUSH.step++;
        if (RUSH.step >= RUSH.p.moves.length || test.in_checkmate()) { RUSH.score++; rushDraw(); RUSH.busy = true; const my = RUSH.run; setTimeout(() => { if (my === RUSH.run && !RUSH.done) rushNext(); }, 300); return; }
        RUSH.busy = true; rushDraw();
        const my = RUSH.run;
        setTimeout(() => { if (my !== RUSH.run || RUSH.done) return; const r = RUSH.p.moves[RUSH.step]; ch.move({ from: r.slice(0, 2), to: r.slice(2, 4), promotion: r[4] }); RUSH.step++; RUSH.busy = false; rushDraw(); }, 350);
        return;
      }
      RUSH.strikes++; toast('Not that one!');
      if (RUSH.strikes >= 3) return rushOver('Three strikes');
      return rushNext();
    }
  }
  const p = ch.get(sq);
  if (p && p.color === ch.turn() && RUSH.sel !== sq) { RUSH.sel = sq; RUSH.targets = ch.moves({ square: sq, verbose: true }); } else { RUSH.sel = null; RUSH.targets = []; }
  rushDraw();
}
setInterval(() => {
  if (!RUSH.active || RUSH.done) return;
  const left = RUSH.end - Date.now(), el = $('#rClock');
  if (el) { el.textContent = fmtClock(left); el.classList.toggle('on', true); el.classList.toggle('low', left < 20000); }
  if (left <= 0) rushOver("Time's up");
}, 200);
async function rushOver(why) {
  if (RUSH.done) return; RUSH.done = true; RUSH.run++;
  const s = RUSH.score; rushDraw();
  $('#rActs').innerHTML = `<div class="banner" style="width:100%"><h3>${esc(why)}! You solved ${s}.</h3><div class="row"><button class="wht" id="rGo">Go again</button></div></div>`;
  $('#rGo').onclick = rushStart;
  if (!me.name) { if (s > 0 && !(await askName('Sign in to save your score'))) return; }
  try {
    const k = nk(me.name), ref = DB.doc('rush/' + k), cur = await ref.get(), z = cur.exists ? cur.data() : null;
    if (!z) await ref.set({ name: me.name, best: s, runs: 1, at: Date.now() });
    else await ref.update({ name: me.name, best: Math.max(z.best || 0, s), runs: (z.runs || 0) + 1, at: Date.now() });
    if (!z || s > (z.best || 0)) toast('New personal best: ' + s + '!');
  } catch (e) {}
}

/* ---------- live games to watch ---------- */
function watchList() {
  if (!ONLINE) return;
  const rows = { games: [], bug: [], fp: [] };
  const draw = () => {
    const el = $('#liveList'); if (!el) return;
    const now = Date.now();
    const all = [
      ...rows.games.map(g => ({ h: '#g-' + g.id, t: (g.white || '?') + ' vs ' + (g.black || '?'), m: [g.team ? TEAMMODES.find(x => x[0] === g.team.mode)?.[1] : '', g.variant && g.variant !== 'standard' ? VARIANTS[g.variant]?.name : '', g.tc ? tcLabel(g.tc) : ''].filter(Boolean).join(' · '), g })),
      ...rows.bug.map(g => ({ h: '#bh-' + g.id, t: 'Bughouse: ' + bugTeamNames(g, 1) + ' vs ' + bugTeamNames(g, 2), m: tcLabel(g.tc), g })),
      ...rows.fp.map(g => ({ h: '#fp-' + g.id, t: '4-player: ' + FPC.map(c => seatName(g.seats[c])).join(', '), m: g.mode === 'teams' ? '2 vs 2 teams' : 'Free-for-all', g }))
    ].filter(x => now - x.g.updatedAt < (x.g.status === 'over' ? 1 : 3) * 86400000).sort((a, b) => b.g.updatedAt - a.g.updatedAt).slice(0, 20);
    el.innerHTML = all.length ? all.map(x => { const g = x.g, live = g.status === 'playing', waiting = g.status === 'waiting';
      return `<a class="item" href="${x.h}"><div><b>${esc(x.t)}</b><div class="meta">Code ${esc(g.id)}${x.m ? ' · ' + esc(x.m) : ''} ${g.status === 'over' ? `<span class="pill">${esc(RES_TEXT[g.result] || 'Over')}</span>` : waiting ? '<span class="pill live">Needs players</span>' : '<span class="pill live">Live</span>'}</div></div><span class="go">${live ? 'Watch' : waiting ? 'Join' : 'View'}</span></a>`; }).join('')
      : '<div class="empty">No games right now. Start one and share the code.</div>';
  };
  for (const col of ['games', 'bug', 'fp']) unsubs.push(DB.collection(col).orderBy('updatedAt', 'desc').limit(20).onSnapshot(s => { rows[col] = s.docs.map(d => ({ id: d.id, ...d.data() })); draw(); }, () => {}));
}


/* ---------- admin tools (signed in as Admin with its PIN) ---------- */
function viewAdmin() {
  if (!isAdmin()) { main.innerHTML = `<div class="wrap"><section><h1>Admin tools</h1><p>Sign in as <b>Admin</b> with the admin PIN to use these.</p><button class="pri" data-signin>Sign in</button></section></div>`; return; }
  main.innerHTML = `<div class="wrap"><section><h1 style="margin-bottom:6px">Admin tools</h1><p class="note" style="margin:0 0 14px">Only the Admin account sees this page. As Admin you can also open and delete any tournament without its organizer PIN.</p>
    <div class="tabs" id="aTabs"></div><div id="aBody"></div></section></div>`;
  const st = { tab: 'players', games: { games: [], bug: [], fp: [] } };
  const draw = () => {
    const el = $('#aBody'); if (!el) return;
    $('#aTabs').innerHTML = [['players', 'Players and PINs'], ['results', 'Ladder games'], ['games', 'Online games']].map(([v, l]) => `<button data-t="${v}" aria-pressed="${st.tab === v}">${l}</button>`).join('');
    $('#aTabs').querySelectorAll('[data-t]').forEach(b => b.onclick = () => { st.tab = b.dataset.t; draw(); });
    if (st.tab === 'players') {
      const rows = Object.entries(CLUB.names).filter(([k]) => k !== 'admin').sort((a, b) => a[1].name.localeCompare(b[1].name));
      el.innerHTML = rows.length ? `<div class="list">${rows.map(([k, v]) => `<div class="item"><div><b>${esc(v.name)}</b><div class="meta">${v.team ? esc(TEAMNAME[v.team] || '') + ' · ' : ''}${v.reset ? 'PIN reset, waiting for a new one' : 'Has a PIN'}</div></div><button class="sm" data-reset="${esc(k)}" ${v.reset ? 'disabled' : ''}>Reset PIN</button></div>`).join('')}</div><p class="note">Resetting lets that player pick a new PIN the next time they sign in. Their games, rating and badges stay.</p>` : '<p class="empty">No players have signed up yet.</p>';
      el.querySelectorAll('[data-reset]').forEach(b => b.onclick = async () => {
        const k = b.dataset.reset, n = CLUB.names[k]?.name || k;
        if (!(await ask(`Reset ${n}'s PIN? They'll pick a new one next time they sign in.`, 'Reset PIN'))) return;
        try { await DB.doc('names/' + k).update({ pin: null, resetBy: 'Admin', resetAt: Date.now() }); toast(n + "'s PIN was reset."); } catch (e) { dbErr(e); }
      });
    } else if (st.tab === 'results') {
      const rows = CLUB.results.slice(0, 60);
      el.innerHTML = rows.length ? `<div class="list">${rows.map(g => `<div class="item"><div><b>${esc(g.w)} vs ${esc(g.b)}</b><div class="meta">${esc(RES_TEXT[g.result] || g.result)}${g.reason ? ' · ' + esc(g.reason) : ''}${g.tourName ? ' · ' + esc(g.tourName) : ''} · ${ago(g.at)}${g.void ? ' · <b>Removed from the ladder</b>' : ''}</div></div><button class="sm" data-void="${esc(g.id)}" data-v="${g.void ? '' : '1'}">${g.void ? 'Put back' : 'Remove'}</button></div>`).join('')}</div><p class="note">Removing a game takes it out of ratings, badges, seasons and the team battle. You can put it back.</p>` : '<p class="empty">No games yet.</p>';
      el.querySelectorAll('[data-void]').forEach(b => b.onclick = async () => { try { await DB.doc('results/' + b.dataset.void).update({ void: !!b.dataset.v }); } catch (e) { dbErr(e); } });
    } else {
      const all = [...st.games.games.map(g => ({ col: 'games', t: (g.white || '?') + ' vs ' + (g.black || '?'), g })), ...st.games.bug.map(g => ({ col: 'bug', t: 'Bughouse ' + g.id, g })), ...st.games.fp.map(g => ({ col: 'fp', t: '4-player ' + g.id, g }))].sort((a, b) => b.g.updatedAt - a.g.updatedAt);
      el.innerHTML = all.length ? `<div class="list">${all.map(x => `<div class="item"><div><b>${esc(x.t)}</b><div class="meta">Code ${esc(x.g.id)} · ${esc(x.g.status || '')} · ${ago(x.g.updatedAt)}</div></div><button class="sm" data-del="${x.col}/${esc(x.g.id)}">Delete</button></div>`).join('')}</div><p class="note">Deleting an online game removes it from the live list. Finished results stay on the ladder unless you remove them under Ladder games.</p>` : '<p class="empty">No online games.</p>';
      el.querySelectorAll('[data-del]').forEach(b => b.onclick = async () => { if (await ask('Delete this game?', 'Delete')) { try { await DB.doc(b.dataset.del).delete(); } catch (e) { dbErr(e); } } });
    }
  };
  for (const col of ['games', 'bug', 'fp']) unsubs.push(DB.collection(col).orderBy('updatedAt', 'desc').limit(40).onSnapshot(s => { st.games[col] = s.docs.map(d => ({ id: d.id, ...d.data() })); draw(); }, () => {}));
  CLUB.onChange = draw; draw();
}

window.__pscc = { FP4, get FP() { return FP; }, get RUSH() { return RUSH; }, get BG() { return BG; }, get G() { return G; }, get PZ() { return PZ; }, saveLocal, doMove, isOver };
}
