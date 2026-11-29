/* =========================================================
   Jom Arab! — logik permainan
   ========================================================= */
const $ = id => document.getElementById(id);
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
const catById = id => CATS.find(c => c.id === id);
const fmt = n => n.toLocaleString('ms-MY');

/* ---------------- simpanan (localStorage) ---------------- */
const DB_KEY = 'jomArab.v2';
const db = (() => {
  try { const d = JSON.parse(localStorage.getItem(DB_KEY)); if (d && Array.isArray(d.players)) return d; } catch (e) {}
  return { players: [], current: null, music: true, sfx: true };
})();
const persist = () => { try { localStorage.setItem(DB_KEY, JSON.stringify(db)); } catch (e) {} };
const me = () => db.players.find(p => p.id === db.current);
const lv = (p, catId, L) => (p.prog[catId] || {})[L];
const catStars = (p, cat) => Object.values(p.prog[cat.id] || {}).reduce((a, x) => a + x.s, 0);
const catDone = (p, cat) => Object.values(p.prog[cat.id] || {}).filter(x => x.s >= 1).length;
const totalScore = p => Object.values(p.prog).reduce((a, c) => a + Object.values(c).reduce((b, x) => b + x.sc, 0), 0);
const totalStars = p => CATS.reduce((a, c) => a + catStars(p, c), 0);
const isUnlocked = (p, catId, L) => L === 1 || (lv(p, catId, L - 1) || {}).s >= 1;
const nextLevel = (p, cat) => { for (let L = 1; L <= LEVELS_PER_CAT; L++) if (!((lv(p, cat.id, L) || {}).s >= 1)) return L; return LEVELS_PER_CAT; };

Sound.setMusic(db.music); Sound.setSfx(db.sfx);
/* Muzik mula terus bila game dibuka. Jika pelayar menyekat bunyi automatik,
   muzik akan mula pada sentuhan / ketukan kekunci yang pertama. */
Sound.autoStart();
const GESTURES = ['pointerdown', 'touchstart', 'touchend', 'mousedown', 'keydown', 'click'];
function firstGesture() {
  Sound.unlock();
  if (Sound.running) GESTURES.forEach(ev => document.removeEventListener(ev, firstGesture, true));
}
GESTURES.forEach(ev => document.addEventListener(ev, firstGesture, { capture: true, passive: true }));
document.addEventListener('visibilitychange', () => document.hidden ? Sound.pause() : Sound.resume());

/* ---------------- navigasi ---------------- */
let current = 'welcome';
function go(name) {
  current = name;
  document.querySelectorAll('.screen').forEach(s => s.classList.toggle('active', s.id === 's-' + name));
  document.querySelectorAll('.nav button').forEach(b => b.classList.toggle('on', b.dataset.go === name));
  $('app').classList.toggle('playing', name === 'game' || name === 'result' || name === 'levels');
  $('app').classList.toggle('intro', name === 'welcome');
  hideSheet();
  const views = { welcome:'welcome', levels:'levels', game:'game', result:'game' };
  World.setView(views[name] || 'home', state.cat ? CATS.indexOf(state.cat) : 0);
  ({ welcome: renderWelcome, home: renderHome, levels: renderLevels, kamus: renderKamus, skor: renderSkor, lencana: renderBadges })[name]?.();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
document.querySelectorAll('.nav button').forEach(b => b.onclick = () => { Sound.sfx('tap'); go(b.dataset.go); });

/* ---------------- toast & modal ---------------- */
function toast(msg) {
  const t = document.createElement('div');
  t.className = 'pill'; t.textContent = msg;
  Object.assign(t.style, { position:'fixed', top:'16px', left:'50%', transform:'translateX(-50%)', zIndex:60, animation:'itemIn .4s' });
  document.body.appendChild(t); setTimeout(() => t.remove(), 2200);
}
let onBackdrop = null;
function showModal(html, backdropFn = null) { onBackdrop = backdropFn; $('modal-box').innerHTML = html; $('modal').classList.add('show'); Sound.sfx('pop'); }
function hideModal() { $('modal').classList.remove('show'); }
$('modal').addEventListener('click', e => { if (e.target.id === 'modal') { hideModal(); const f = onBackdrop; onBackdrop = null; f && f(); } });

/* ---------------- pemain ---------------- */
let pickedAv = AVATARS[0];
function renderWelcome() {
  const list = [...db.players].sort((a, b) => (b.seen || 0) - (a.seen || 0));
  $('players-wrap').hidden = !list.length;
  $('new-title').textContent = list.length ? 'Pemain baru ✏️' : 'Siapa nama kamu? ✏️';
  $('players').innerHTML = list.map(p => `
    <button class="player-pick" data-id="${p.id}">
      <span class="pa">${p.avatar}</span>
      <span><b>${esc(p.name)}</b><small>🏆 ${fmt(totalScore(p))} · ⭐ ${totalStars(p)}</small></span>
      <span class="go">▶️</span>
    </button>`).join('');
  $('players').querySelectorAll('.player-pick').forEach(b => b.onclick = () => selectPlayer(b.dataset.id));
  $('avatars').innerHTML = AVATARS.map(a => `<button class="av ${a === pickedAv ? 'on' : ''}" role="radio" aria-checked="${a === pickedAv}" data-a="${a}">${a}</button>`).join('');
  $('avatars').querySelectorAll('.av').forEach(b => b.onclick = () => { pickedAv = b.dataset.a; Sound.sfx('pop'); renderWelcome(); });
}
function createPlayer() {
  const name = $('name').value.trim().replace(/\s+/g, ' ');
  if (!name) { $('name').focus(); $('name').animate([{ transform:'translateX(-8px)' }, { transform:'translateX(8px)' }, { transform:'none' }], { duration:300 }); toast('Tulis nama kamu dulu ya 😊'); return; }
  if (db.players.some(p => p.name.toLowerCase() === name.toLowerCase())) { toast('Nama ini sudah ada — pilih dari senarai 👆'); return; }
  const p = { id: Date.now().toString(36), name, avatar: pickedAv, prog: {}, games: 0, bestCombo: 0, last: null, seen: Date.now() };
  db.players.push(p); $('name').value = '';
  Track.hit('pemain-baru');
  selectPlayer(p.id);
}
function selectPlayer(id) {
  db.current = id; const p = me(); p.seen = Date.now(); persist();
  Sound.unlock(); Sound.sfx('good');
  go('home');
}
$('btn-create').onclick = createPlayer;
$('name').addEventListener('keydown', e => { if (e.key === 'Enter') createPlayer(); });
$('me-btn').onclick = () => { Sound.sfx('tap'); go('welcome'); };
$('btn-switch').onclick = () => { Sound.sfx('tap'); go('welcome'); };

/* ---------------- butang bunyi ---------------- */
function syncToggles() {
  $('tg-music').classList.toggle('off', !db.music);
  $('tg-sfx').classList.toggle('off', !db.sfx);
}
$('tg-music').onclick = () => { db.music = !db.music; persist(); Sound.unlock(); Sound.setMusic(db.music); syncToggles(); toast(db.music ? '🎵 Muzik hidup' : '🎵 Muzik senyap'); };
$('tg-sfx').onclick = () => { db.sfx = !db.sfx; persist(); Sound.setSfx(db.sfx); Sound.sfx('tap'); syncToggles(); toast(db.sfx ? '🔊 Bunyi hidup' : '🔇 Bunyi senyap'); };

/* ---------------- paparan peta ---------------- */
function renderHome() {
  const p = me(); if (!p) return go('welcome');
  syncToggles();
  $('me-av').textContent = p.avatar;
  $('me-name').textContent = p.name;
  $('me-score').textContent = fmt(totalScore(p));
  $('me-stars').textContent = totalStars(p);
  const hr = new Date().getHours();
  const time = hr < 12 ? ['صَبَاحُ الخَيْرِ', 'Selamat pagi'] : ['مَسَاءُ الخَيْرِ', 'Selamat petang'];
  $('greet').innerHTML = `<span class="ar" lang="ar">${time[0]}</span> ${esc(p.name)}! 👋`;

  const cat = catById(p.last) || CATS[0], L = nextLevel(p, cat);
  $('continue').innerHTML = `
    <div class="ce c-${cat.color}" style="background:var(--c)">${cat.icon ? `<span class="ar">${cat.icon}</span>` : cat.emoji}</div>
    <div style="flex:1;text-align:left"><h3>${p.last ? 'Sambung main' : 'Mula di sini!'}</h3><small>${cat.name} · Level ${L}</small></div>
    <span class="btn mint" style="font-size:16px;padding:8px 14px">Main ▶</span>`;
  $('continue').onclick = () => { Sound.sfx('tap'); state.cat = cat; levelIntro(L); };

  const done = CATS.reduce((a, c) => a + catDone(p, c), 0);
  $('home-prog').textContent = `${done}/${CATS.length * LEVELS_PER_CAT} level`;
  $('cats').innerHTML = CATS.map(c => {
    const d = catDone(p, c);
    return `<button class="cat c-${c.color}" data-id="${c.id}">
      ${d === LEVELS_PER_CAT ? '<span class="done">👑</span>' : ''}
      <div class="ce">${c.icon ? `<span class="ar">${c.icon}</span>` : c.emoji}</div>
      <div class="t">${c.name}</div>
      <div class="ta ar" lang="ar">${c.ar}</div>
      <div class="pbar"><i style="width:${d / LEVELS_PER_CAT * 100}%"></i></div>
      <div class="pc"><span>${d}/${LEVELS_PER_CAT}</span><span>⭐ ${catStars(p, c)}</span></div>
    </button>`;
  }).join('');
  $('cats').querySelectorAll('.cat').forEach(b => b.onclick = () => { Sound.sfx('pop'); state.cat = catById(b.dataset.id); go('levels'); });
}

/* ---------------- 15 level ---------------- */
$('lv-back').onclick = () => { Sound.sfx('tap'); go('home'); };
function renderLevels() {
  const p = me(), cat = state.cat;
  const t = $('lv-title');
  t.className = `lv-title c-${cat.color}`; t.style.background = 'var(--c)';
  t.innerHTML = `<b>${cat.emoji} ${cat.name}</b><span class="ar" lang="ar">${cat.ar}</span> · <span>⭐ ${catStars(p, cat)}/${LEVELS_PER_CAT * 3}</span>`;
  const cur = nextLevel(p, cat);
  const tiers = { 1:'🌱 Mudah · Level 1–5', 6:'🌿 Sederhana · Level 6–10', 11:'🔥 Mencabar · Level 11–15' };
  let html = '<svg aria-hidden="true"><path id="path-line" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" stroke-dasharray="2 18" opacity=".9"/></svg>';
  for (let L = 1; L <= LEVELS_PER_CAT; L++) {
    if (tiers[L]) html += `<div class="tier"><span>${tiers[L]}</span></div>`;
    const d = lv(p, cat.id, L), open = isUnlocked(p, cat.id, L), s = d ? d.s : 0;
    const x = 50 + Math.sin((L - 1) * 0.95) * 28;
    const boss = L === LEVELS_PER_CAT;
    html += `<div class="lv-row"><button class="lv c-${cat.color} ${open ? '' : 'locked'} ${boss ? 'boss' : ''} ${open && L === cur && !(s >= 1) ? 'current' : ''}"
      style="left:${x}%" data-l="${L}" aria-label="Level ${L}${open ? '' : ' (berkunci)'}">
      ${open ? (boss ? '👑' : L) : '🔒'}
      ${open && L === cur && !(s >= 1) ? `<span class="marker">${p.avatar}</span>` : ''}
      ${open ? `<span class="st">${[0, 1, 2].map(k => `<span class="${k < s ? '' : 'off'}">⭐</span>`).join('')}</span>` : ''}
    </button></div>`;
  }
  $('path').innerHTML = html;
  $('path').querySelectorAll('.lv').forEach(b => b.onclick = () => {
    const L = +b.dataset.l;
    if (!isUnlocked(p, cat.id, L)) { Sound.sfx('bad'); b.animate([{ transform:'translateX(-58%)' }, { transform:'translateX(-42%)' }, { transform:'translateX(-50%)' }], { duration:300 }); toast('🔒 Habiskan level sebelumnya dulu!'); return; }
    Sound.sfx('pop'); levelIntro(L);
  });
  requestAnimationFrame(drawPath);
  setTimeout(() => $('path').querySelector('.current')?.scrollIntoView({ behavior:'smooth', block:'center' }), 450);
}
function drawPath() {
  const box = $('path').getBoundingClientRect();
  const pts = [...$('path').querySelectorAll('.lv')].map(b => { const r = b.getBoundingClientRect(); return [r.left + r.width / 2 - box.left, r.top + r.height / 2 - box.top]; });
  if (!pts.length) return;
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], my = (y0 + y1) / 2;
    d += ` C${x0},${my} ${x1},${my} ${x1},${y1}`;
  }
  $('path-line').setAttribute('d', d);
}
window.addEventListener('resize', () => { if (current === 'levels') drawPath(); });

function levelIntro(L) {
  const cat = state.cat, cfg = levelConfig(cat, L), best = lv(me(), cat.id, L);
  showModal(`
    <div class="big">${cfg.boss ? '👑' : cat.emoji}</div>
    <h3>Level ${L}</h3>
    <div style="font-weight:800;color:var(--grape-d)">${cat.name} · ${cfg.tierName}</div>
    <div class="info-grid">
      <div><b>${cfg.questions}</b><small>Soalan</small></div>
      <div><b>${cfg.time ? cfg.time + ' saat' : 'Tiada'}</b><small>⏱ Masa</small></div>
      <div><b>${cfg.pool.length}</b><small>Perkataan</small></div>
      <div><b>${best ? fmt(best.sc) : '-'}</b><small>🏆 Rekod</small></div>
    </div>
    <p>🎯 Mod: <b>${cfg.modeName}</b>${cfg.boss ? '<br>Level terakhir! Jawab semua dengan pantas!' : ''}</p>
    <div class="row">
      <button class="btn white" id="m-cancel">Nanti</button>
      <button class="btn mint" id="m-go">Mula! 🚀</button>
    </div>`);
  $('m-cancel').onclick = () => { Sound.sfx('tap'); hideModal(); };
  $('m-go').onclick = () => { hideModal(); startLevel(L); };
}

/* ---------------- permainan ---------------- */
const state = { cat:null, cfg:null, qs:[], i:0, score:0, hearts:3, combo:0, bestCombo:0, correct:0, timeBonus:0, comboBonus:0, tLeft:0, timer:null };

function startLevel(L) {
  const cat = state.cat, cfg = levelConfig(cat, L);
  let deck = [], prev = null;
  const draw = () => {
    if (!deck.length) deck = shuffle(cfg.pool);
    let it = deck.pop();
    if (it === prev && cfg.pool.length > 1) { deck.unshift(it); it = deck.pop(); }
    return (prev = it);
  };
  const qs = [];
  for (let k = 0; k < cfg.questions; k++) {
    const it = draw();
    const dir = cfg.dirs[Math.random() * cfg.dirs.length | 0];
    const src = cfg.pool.length >= cfg.options + 1 ? cfg.pool : cat.items;
    const others = shuffle(src.filter(x => x !== it && x.ms !== it.ms && x.ar !== it.ar)).slice(0, cfg.options - 1);
    qs.push({ it, dir, opts: shuffle([it, ...others]) });
  }
  Object.assign(state, { cfg, qs, i:0, score:0, hearts:3, combo:0, bestCombo:0, correct:0, timeBonus:0, comboBonus:0 });
  $('g-lvl').className = `pill lvl c-${cat.color}`; $('g-lvl').style.background = 'var(--c)';
  $('g-lvl').textContent = `${cat.emoji} Level ${L}`;
  $('g-score').textContent = '0';
  $('g-combo').hidden = true;
  Track.hit('main', 'main-' + Track.today(), 'topik-' + cat.id);
  go('game');
  renderQ();
}

const visual = (it, big) => {
  if (it.pic) return `<div class="${big ? 'q-pic' : 'pic'}">${it.pic}</div>`;
  if (it.sw) return `<div class="${big ? 'q-swatch' : 'swatch'}" style="background:${it.sw}"></div>`;
  if (it.num) return `<div class="${big ? 'q-num' : 'num'}">${it.num}</div>`;
  return '';
};
const arCls = (s, cat) => cat.id === 'huruf' ? 'huge' : s.replace(/[ً-ْ]/g, '').length > 8 ? 'long' : '';

function renderQ() {
  const q = state.qs[state.i], it = q.it, cat = state.cat;
  $('bar').style.width = `${state.i / state.qs.length * 100}%`;
  renderHearts();
  const tag = `<span class="q-tag">Soalan ${state.i + 1} / ${state.qs.length}</span>`;
  const qc = $('qcard');
  qc.classList.remove('enter'); void qc.offsetWidth; qc.classList.add('enter');

  if (q.dir === 'ar2pic') {
    qc.innerHTML = `${tag}
      <div class="q-ask">${cat.kind === 'text' ? 'Apakah nama huruf / perkataan ini?' : 'Apakah maksud perkataan ini?'}</div>
      <div class="q-word ar ${arCls(it.ar, cat) === 'long' ? 'long' : ''}" lang="ar">${it.ar}</div>`;
  } else {
    qc.innerHTML = `${tag}<div class="q-ask">Pilih perkataan Arab yang betul!</div>
      ${cat.kind === 'text' ? `<div class="q-text">${esc(it.ms)}</div>` : `${visual(it, true)}<div class="q-label">${esc(it.ms)}</div>`}`;
  }

  const arOpts = q.dir === 'pic2ar';
  const A = $('answers');
  A.className = `answers ${q.opts.length === 3 ? 'three' : ''}`;
  A.innerHTML = q.opts.map((o, k) => {
    const inner = arOpts
      ? `<div class="lbl-ar ar ${arCls(o.ar, cat)}" lang="ar">${o.ar}</div>`
      : cat.kind === 'text' ? `<div class="lbl big">${esc(o.ms)}</div>` : `${visual(o)}<div class="lbl">${esc(o.ms)}</div>`;
    return `<button class="ans" data-k="${k}"><span class="key" aria-hidden="true">${k + 1}</span>${inner}</button>`;
  }).join('');
  A.querySelectorAll('.ans').forEach(b => b.onclick = () => answer(+b.dataset.k, b));
  startTimer();
}
function renderHearts(breakIdx) {
  $('hearts').innerHTML = [0, 1, 2].map(k => `<span class="${k < state.hearts ? '' : 'lost'} ${k === breakIdx ? 'breaking' : ''}">❤️</span>`).join('');
}

/* pemasa */
const CIRC = 125.66;
function startTimer() {
  stopTimer();
  const T = state.cfg.time, el = $('timer');
  el.classList.toggle('hide', !T); el.classList.remove('warn');
  if (!T) return;
  $('timer-n').textContent = T; $('timer-fg').style.strokeDashoffset = 0;
  runTimer(T, T);
}
/* berasaskan masa sebenar — tepat walaupun tab perlahan */
function runTimer(T, left) {
  stopTimer();
  const el = $('timer'), deadline = performance.now() + left * 1000;
  let lastSec = Math.ceil(left);
  state.tLeft = left;
  state.timer = setInterval(() => {
    state.tLeft = Math.max(0, (deadline - performance.now()) / 1000);
    $('timer-fg').style.strokeDashoffset = CIRC * (1 - state.tLeft / T);
    const sec = Math.ceil(state.tLeft);
    if (sec !== lastSec) { lastSec = sec; $('timer-n').textContent = sec; if (sec <= 5 && sec > 0) { el.classList.add('warn'); Sound.sfx('tick'); } }
    if (state.tLeft <= 0) { stopTimer(); answer(-1, null); }
  }, 100);
}
function stopTimer() { clearInterval(state.timer); state.timer = null; }

function answer(k, el) {
  stopTimer();
  const q = state.qs[state.i], ok = k >= 0 && q.opts[k] === q.it;
  const A = $('answers'); if (A.classList.contains('locked')) return;
  A.classList.add('locked');
  [...A.children].forEach((b, j) => { if (q.opts[j] === q.it) b.classList.add('correct'); else if (b !== el) b.classList.add('dim'); });
  const label = `<bdi class="ar" lang="ar">${q.it.ar}</bdi> = ${esc(q.it.ms)}`;

  if (ok) {
    state.correct++; state.combo++; state.bestCombo = Math.max(state.bestCombo, state.combo);
    const tb = state.cfg.time ? Math.ceil(state.tLeft) * 5 : 0;
    const cb = state.combo >= 2 ? (state.combo - 1) * 20 : 0;
    const pts = 100 + tb + cb;
    state.timeBonus += tb; state.comboBonus += cb;
    countUp($('g-score'), state.score, state.score + pts); state.score += pts;
    floatScore(el, `+${pts}`);
    Sound.sfx(state.combo >= 3 ? 'combo' : 'good');
    World.celebrate(state.combo >= 3 ? 70 : 40);
    if (!World.ready) confetti(14);
    const [ar, ms] = PRAISE[Math.random() * PRAISE.length | 0];
    showSheet(true, state.combo >= 3 ? '🔥' : '🎉', `${ms} <bdi class="ar" lang="ar">${ar}</bdi>`, `${label} · +${pts}`);
  } else {
    state.combo = 0; state.hearts--;
    if (el) el.classList.add('wrong');
    renderHearts(state.hearts);
    Sound.sfx('bad'); World.shake();
    showSheet(false, el ? '🙈' : '⏰', el ? 'Alamak, belum tepat!' : 'Masa tamat!', `Jawapan: ${label}`);
  }
  const cb = $('g-combo');
  cb.hidden = state.combo < 2; $('g-combo-n').textContent = state.combo;
  cb.classList.remove('bump'); void cb.offsetWidth; cb.classList.add('bump');
}

function showSheet(good, ico, title, sub) {
  const s = $('sheet');
  s.className = `sheet show ${good ? 'good' : 'bad'}`;
  $('sh-ico').textContent = ico; $('sh-title').innerHTML = title; $('sh-sub').innerHTML = sub;
  const last = state.i + 1 >= state.qs.length || state.hearts <= 0;
  const b = $('sh-btn'); b.className = `btn ${good ? 'mint' : 'coral'}`;
  b.textContent = last ? 'Keputusan 🏁' : 'Teruskan ➜';
  setTimeout(() => b.focus({ preventScroll:true }), 50);
}
function hideSheet() { $('sheet').className = 'sheet'; }
$('sh-btn').onclick = () => {
  hideSheet(); Sound.sfx('tap');
  state.i++;
  if (state.i >= state.qs.length || state.hearts <= 0) return finish();
  renderQ();
};
$('quit').onclick = () => {
  stopTimer();
  const stay = () => { if (!$('answers').classList.contains('locked') && state.cfg.time) resumeTimer(); };
  showModal(`<div class="big">🐪</div><h3>Nak berhenti?</h3><p>Markah level ini tidak akan disimpan.</p>
    <div class="row"><button class="btn coral" id="m-quit">Keluar</button><button class="btn mint" id="m-stay">Sambung</button></div>`, stay);
  $('m-quit').onclick = () => { hideModal(); if ('speechSynthesis' in window) speechSynthesis.cancel(); Sound.duck(false); go('levels'); };
  $('m-stay').onclick = () => { hideModal(); stay(); };
};
function resumeTimer() { runTimer(state.cfg.time, state.tLeft); }

function finish() {
  stopTimer();
  const p = me(), cat = state.cat, L = state.cfg.L, n = state.qs.length;
  const failed = state.hearts <= 0, acc = state.correct / n;
  const stars = failed ? 0 : acc === 1 ? 3 : acc >= 0.75 ? 2 : 1;
  const prev = lv(p, cat.id, L);
  const newBest = !failed && (!prev || state.score > prev.sc);
  p.prog[cat.id] = p.prog[cat.id] || {};
  if (!failed) p.prog[cat.id][L] = { s: Math.max(prev ? prev.s : 0, stars), sc: Math.max(prev ? prev.sc : 0, state.score) };
  p.games = (p.games || 0) + 1; p.bestCombo = Math.max(p.bestCombo || 0, state.bestCombo); p.last = cat.id;
  persist();
  Track.hit(failed ? 'kalah' : 'menang');
  $('bar').style.width = '100%';

  const allDone = catDone(p, cat) === LEVELS_PER_CAT && L === LEVELS_PER_CAT && !failed;
  const t = failed ? ['💪', 'حَاوِلْ مَرَّةً أُخْرَى', 'Jom cuba lagi!']
          : allDone ? ['👑', 'مَا شَاءَ اللّٰه!', `Pulau ${cat.name} tamat!`]
          : stars === 3 ? ['🏆', 'مُمْتَاز!', 'Cemerlang!']
          : stars === 2 ? ['🥈', 'أَحْسَنْتَ!', 'Hebat!'] : ['🌟', 'جَيِّد!', 'Bagus, teruskan!'];
  const canNext = !failed && L < LEVELS_PER_CAT;
  $('result').innerHTML = `
    <div class="trophy">${t[0]}</div>
    <div class="ar-praise ar" lang="ar">${t[1]}</div>
    <h2>${t[2]}</h2>
    <div style="font-weight:800;color:var(--ink-soft)">${cat.emoji} ${cat.name} · Level ${L}</div>
    <div class="big-stars">${[0, 1, 2].map(k => `<span class="${k < stars ? '' : 'off'}">⭐</span>`).join('')}</div>
    ${newBest && prev ? '<div class="newbest">🎉 Rekod baru!</div>' : ''}
    <div class="score-big" id="r-score">0</div><div style="font-weight:800;color:var(--ink-soft)">markah</div>
    <div class="breakdown">
      <div><b>${state.correct}/${n}</b><small>✅ Betul</small></div>
      <div><b>+${state.timeBonus}</b><small>⏱ Bonus masa</small></div>
      <div><b>x${state.bestCombo}</b><small>🔥 Combo</small></div>
    </div>
    ${failed ? '<p style="font-weight:700;color:var(--coral-d);margin:0 0 14px">Nyawa habis! Cuba lagi untuk buka level seterusnya.</p>' : ''}
    <div class="actions">
      ${canNext ? `<button class="btn mint" id="r-next">Level ${L + 1} ➜</button>` : ''}
      <button class="btn ${canNext ? 'white' : 'mint'}" id="r-retry">🔁 Main Lagi</button>
      <button class="btn white" id="r-map">🗺️ Senarai Level</button>
    </div>`;
  go('result');
  countUp($('r-score'), 0, state.score, 1200);
  if (canNext) $('r-next').onclick = () => { Sound.sfx('tap'); levelIntro(L + 1); };
  $('r-retry').onclick = () => { Sound.sfx('tap'); startLevel(L); };
  $('r-map').onclick = () => { Sound.sfx('tap'); go('levels'); };

  if (failed) { Sound.sfx('lose'); World.shake(); return; }
  Sound.sfx('win');
  for (let k = 0; k < stars; k++) setTimeout(() => Sound.sfx('star'), 300 + k * 300);
  if (stars >= 2 || allDone) { World.fireworks(allDone ? 8 : 4); confetti(allDone ? 120 : 60); }
  else World.celebrate(40);
}

/* ---------------- kesan visual ---------------- */
function countUp(el, from, to, ms = 500) {
  const t0 = performance.now();
  const step = now => {
    const k = Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - k, 3);
    el.textContent = fmt(Math.round(from + (to - from) * e));
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
function floatScore(el, text) {
  if (!el) return;
  const r = el.getBoundingClientRect(), f = document.createElement('div');
  f.className = 'float-score'; f.textContent = text;
  f.style.left = (r.left + r.width / 2) + 'px'; f.style.top = (r.top + 10) + 'px';
  document.body.appendChild(f); setTimeout(() => f.remove(), 1000);
}
function confetti(n) {
  const colors = ['#FFD23F', '#FF6B6B', '#2EC4B6', '#9B7BFF', '#FF7EB6', '#7ED957'];
  for (let i = 0; i < n; i++) {
    const c = document.createElement('div'); c.className = 'confetti';
    c.style.left = Math.random() * 100 + 'vw'; c.style.background = colors[i % colors.length];
    c.style.animationDuration = (1.6 + Math.random() * 1.6) + 's'; c.style.animationDelay = (Math.random() * 0.4) + 's';
    document.body.appendChild(c); setTimeout(() => c.remove(), 3800);
  }
}

/* ---------------- kamus ---------------- */
let kamusCat = CATS[0].id;
function renderKamus() {
  $('tabs').innerHTML = CATS.map(c => `<button class="tab ${c.id === kamusCat ? 'on' : ''}" data-id="${c.id}">${c.emoji} ${c.name}</button>`).join('');
  $('tabs').querySelectorAll('.tab').forEach(b => b.onclick = () => { kamusCat = b.dataset.id; Sound.sfx('tap'); renderKamus(); });
  const cat = catById(kamusCat);
  $('words').innerHTML = cat.items.map((it, k) => `
    <button class="word" data-k="${k}">
      ${visual(it)}
      <div class="w-ar ar ${arCls(it.ar, cat) === 'long' ? 'long' : ''}" lang="ar">${it.ar}</div>
      ${it.say ? `<div class="w-say ar" lang="ar">${it.say}</div>` : ''}
      <div class="w-ms">${esc(it.ms)}</div>
    </button>`).join('');
  $('words').querySelectorAll('.word').forEach(b => b.onclick = () => {
    Sound.sfx('pop');
    b.animate([{ transform:'scale(1)' }, { transform:'scale(1.08) rotate(-2deg)' }, { transform:'scale(1)' }], { duration:350, easing:'ease-out' });
  });
}

/* ---------------- papan skor ---------------- */
function renderSkor() {
  const p = me(); if (!p) return go('welcome');
  const done = CATS.reduce((a, c) => a + catDone(p, c), 0);
  $('mystats').innerHTML = `
    <div><b>${fmt(totalScore(p))}</b><small>🏆 Skor</small></div>
    <div><b>${totalStars(p)}</b><small>⭐ Bintang</small></div>
    <div><b>${done}</b><small>✅ Level</small></div>`;
  const list = [...db.players].sort((a, b) => totalScore(b) - totalScore(a));
  $('skor-n').textContent = `${list.length} pemain`;
  const medal = ['🥇', '🥈', '🥉'];
  $('board').innerHTML = list.map((x, i) => `
    <div class="card rank ${x.id === p.id ? 'me-row' : ''}">
      <div class="pos">${medal[i] || i + 1}</div>
      <div class="pa">${x.avatar}</div>
      <div class="nm"><b>${esc(x.name)}</b><small>⭐ ${totalStars(x)} · ${CATS.reduce((a, c) => a + catDone(x, c), 0)} level</small></div>
      <div class="sc">${fmt(totalScore(x))}</div>
    </div>`).join('');
}

/* ---------------- lencana ---------------- */
function renderBadges() {
  const p = me(); if (!p) return go('welcome');
  const ts = totalStars(p), sc = totalScore(p);
  const bg = { grape:'#EEE8FF', peach:'#FFEBDC', pink:'#FFE4F1', mint:'#DFF7F4', coral:'#FFE6E6', leaf:'#E7F9DC', sky:'#DDF2FC', sun:'#FFF3C4' };
  const list = [
    ['🌱', 'Langkah Pertama', 'Main 1 level', p.games >= 1, '#E7F9DC'],
    ['🔥', 'Combo Panas', 'Combo x5', p.bestCombo >= 5, '#FFEBDC'],
    ['⚡', 'Kilat', 'Combo x10', p.bestCombo >= 10, '#FFF3C4'],
    ['⭐', 'Bintang Kecil', '30 bintang', ts >= 30, '#FFF3C4'],
    ['🌟', 'Bintang Besar', '150 bintang', ts >= 150, '#FFF3C4'],
    ['🏆', 'Pemburu Skor', '10,000 markah', sc >= 10000, '#EEE8FF'],
    ['💎', 'Juara Skor', '50,000 markah', sc >= 50000, '#DDF2FC'],
    ...CATS.map(c => [c.emoji, `Wira ${c.name}`, `Tamat 15 level`, catDone(p, c) === LEVELS_PER_CAT, bg[c.color]]),
    ['👑', 'Sultan Arab', 'Tamat semua pulau', CATS.every(c => catDone(p, c) === LEVELS_PER_CAT), '#FFF3C4']
  ];
  $('bdg-count').textContent = `${list.filter(b => b[3]).length}/${list.length} dibuka`;
  $('badges').innerHTML = list.map(([e, t, d, on, b]) => `
    <div class="bdg ${on ? 'on' : 'off'}"><div class="medal" style="--bg:${b}">${e}</div><b>${t}</b><small>${d}</small></div>`).join('');
}

/* ---------------- mula ---------------- */
if (me()) go('home'); else go('welcome');

/* ---------------- simpan dalam telefon ----------------
   Kemajuan setiap pemain disimpan dalam telefon masing-masing (localStorage).
   Minta pelayar jangan padam data ini, dan pasang service worker supaya
   game boleh dibuka tanpa internet & dipasang ke skrin utama. */
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
let installEvt = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; $('btn-install').hidden = false; });
$('btn-install').onclick = async () => {
  if (!installEvt) return;
  installEvt.prompt();
  await installEvt.userChoice.catch(() => {});
  installEvt = null; $('btn-install').hidden = true;
};
window.addEventListener('appinstalled', () => { Track.hit('pasang'); $('btn-install').hidden = true; toast('📲 Jom Arab! dipasang di telefon'); });

/* ---------------- papan kekunci (PC) ----------------
   1–4 / A–D pilih jawapan · Enter teruskan · Esc keluar / tutup */
document.addEventListener('keydown', e => {
  if (e.target.matches && e.target.matches('input, textarea')) return;
  if ($('modal').classList.contains('show')) {
    if (e.key === 'Escape') { hideModal(); const f = onBackdrop; onBackdrop = null; f && f(); }
    else if (e.key === 'Enter') { const bs = $('modal-box').querySelectorAll('.btn'); if (bs.length) { e.preventDefault(); bs[bs.length - 1].click(); } }
    return;
  }
  if (current !== 'game') return;
  if ($('sheet').classList.contains('show')) {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); $('sh-btn').click(); }
    return;
  }
  if (e.key === 'Escape') { $('quit').click(); return; }
  if (e.key.length !== 1) return;
  const n = '1234'.includes(e.key) ? +e.key - 1 : 'abcd'.indexOf(e.key.toLowerCase());
  const b = $('answers').children[n];
  if (b && !$('answers').classList.contains('locked')) b.click();
});
