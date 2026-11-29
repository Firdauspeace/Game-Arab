/* =========================================================
   Kiraan tanpa nama — berapa kali game dibuka, dipasang & dimain.
   TIADA nama pemain, skor peribadi atau data peranti yang dihantar:
   hanya "tambah 1" pada kaunter umum. Lihat hasil di statistik.html
   ========================================================= */
const Track = (() => {
  const API = 'https://abacus.jasoncameron.dev';
  // ruang nama kaunter game ini (ujian di komputer sendiri dikira berasingan)
  const DEV = !/^https?:$/.test(location.protocol) || /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  const NS = 'jomarab-k7q2m9' + (DEV ? '-dev' : '');
  const QKEY = 'jomArab.trackQ';           // giliran kiraan semasa tiada internet
  const today = () => {
    const d = new Date();
    return `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
  };
  const load = () => { try { return JSON.parse(localStorage.getItem(QKEY)) || []; } catch (e) { return []; } };
  const save = q => { try { localStorage.setItem(QKEY, JSON.stringify(q.slice(-200))); } catch (e) {} };
  let busy = false;

  async function flush() {
    if (busy || !navigator.onLine) return;
    busy = true;
    // baca semula giliran setiap kali — kiraan baru mungkin masuk semasa menghantar
    for (let q = load(); q.length; q = load()) {
      const key = q[0];
      try {
        const r = await fetch(`${API}/hit/${NS}/${encodeURIComponent(key)}`, { cache: 'no-store' });
        if (r.status === 429) break;             // terlalu laju — cuba lagi kemudian
      } catch (e) { break; }                     // tiada internet — simpan dulu
      const now = load(), i = now.indexOf(key);
      if (i >= 0) now.splice(i, 1);
      save(now);
      await new Promise(r => setTimeout(r, 450));
    }
    busy = false;
  }
  function hit(...keys) { const q = load(); q.push(...keys); save(q); flush(); }

  function device() {
    const w = Math.min(screen.width, screen.height);
    const touch = navigator.maxTouchPoints > 0 || matchMedia('(pointer:coarse)').matches;
    if (!touch) return 'pc';
    return w >= 600 ? 'tablet' : 'fon';
  }

  /* dipanggil sekali semasa game dibuka */
  function open() {
    try {
      if (!localStorage.getItem('jomArab.seen')) {
        localStorage.setItem('jomArab.seen', '1');
        hit('peranti-baru', 'peranti-' + device());
      }
      if (!sessionStorage.getItem('jomArab.open')) {
        sessionStorage.setItem('jomArab.open', '1');
        const app = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
        hit('buka', 'buka-' + today(), ...(app ? ['buka-app'] : []));
      }
    } catch (e) {}
  }
  window.addEventListener('online', flush);

  return { hit, open, flush, today };
})();
Track.open();
