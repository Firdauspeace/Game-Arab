/* =========================================================
   Dunia 3D (three.js): laut beralun, pulau-pulau topik,
   Jamal si unta, awan, huruf Arab terapung & konfeti 3D.
   ========================================================= */
const World = (() => {
  const noop = { setView(){}, celebrate(){}, shake(){}, fireworks(){}, jump(){}, ready:false };
  const canvas = document.getElementById('world');
  if (!window.THREE || !canvas) return noop;

  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias:true, alpha:true }); }
  catch (e) { return noop; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0xD6F2FF, 40, 120);
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 400);
  camera.position.set(0, 20, 50);

  scene.add(new THREE.HemisphereLight(0xffffff, 0x7fc8ff, 0.85));
  const sunLight = new THREE.DirectionalLight(0xfff1cc, 0.85);
  sunLight.position.set(25, 40, 20); scene.add(sunLight);

  const mat = (c, o = {}) => new THREE.MeshPhongMaterial(Object.assign({ color:c, flatShading:true, shininess:12 }, o));
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- laut ---------- */
  const oceanGeo = new THREE.PlaneGeometry(260, 260, 64, 64);
  oceanGeo.rotateX(-Math.PI / 2);
  const ocean = new THREE.Mesh(oceanGeo, mat(0x2BB8DE, { shininess:90, specular:0xd0f8ff, transparent:true, opacity:.96 }));
  ocean.position.y = -0.5; scene.add(ocean);
  const oPos = oceanGeo.attributes.position;
  const oBase = Float32Array.from(oPos.array);

  /* ---------- matahari ---------- */
  const sun = new THREE.Mesh(new THREE.SphereGeometry(6, 24, 16), new THREE.MeshBasicMaterial({ color:0xFFE066, fog:false }));
  sun.position.set(-45, 38, -110); scene.add(sun);
  const halo = new THREE.Mesh(new THREE.SphereGeometry(9, 24, 16), new THREE.MeshBasicMaterial({ color:0xFFF3B0, transparent:true, opacity:.35, fog:false }));
  halo.position.copy(sun.position); scene.add(halo);

  /* ---------- tekstur kanvas (emoji / huruf) ---------- */
  function badgeTexture(text, bg, fg, font) {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const g = c.getContext('2d');
    g.beginPath(); g.arc(64, 64, 58, 0, Math.PI * 2); g.fillStyle = bg; g.fill();
    g.lineWidth = 8; g.strokeStyle = 'rgba(255,255,255,.95)'; g.stroke();
    g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = font; g.fillText(text, 64, 70);
    const t = new THREE.CanvasTexture(c);
    t.anisotropy = 4; return t;
  }

  /* ---------- pulau ---------- */
  const COLORS = { grape:0x9B7BFF, peach:0xFF9F5A, pink:0xFF7EB6, mint:0x2EC4B6, coral:0xFF6B6B, leaf:0x7ED957, sky:0x5BC0EB, sun:0xFFD23F };
  function palm(h = 2.6) {
    const g = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.2, h, 6), mat(0xA0703C));
    trunk.position.y = h / 2; trunk.rotation.z = 0.15; g.add(trunk);
    for (let i = 0; i < 6; i++) {
      const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.35, 1.8, 4), mat(0x3FBF5F));
      leaf.position.set(0.2, h, 0);
      leaf.rotation.set(0, (i / 6) * Math.PI * 2, Math.PI / 2.4);
      leaf.geometry.translate(0, 0.9, 0);
      g.add(leaf);
    }
    return g;
  }
  function island(r, color) {
    const g = new THREE.Group();
    const sand = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.65, 1.6, 8), mat(0xF7D9A0));
    g.add(sand);
    const grass = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.82, r * 0.9, 0.45, 8), mat(0x6FD66B));
    grass.position.y = 0.95; g.add(grass);
    const p = palm(r * 1.05); p.position.set(-r * 0.4, 1.1, -r * 0.2); g.add(p);
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(r * 0.18), mat(0xB9C2D6));
    rock.position.set(r * 0.5, 1.2, r * 0.3); g.add(rock);
    if (color) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.2, 5), mat(0xffffff));
      pole.position.set(r * 0.35, 2.2, -r * 0.35); g.add(pole);
      const flag = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.55, 0.05), mat(color));
      flag.position.set(r * 0.35 + 0.45, 3.0, -r * 0.35); g.add(flag);
      g.userData.flag = flag;
    }
    return g;
  }

  const islands = [];
  const ringRX = 22, ringRZ = 13;
  (typeof CATS !== 'undefined' ? CATS : []).forEach((cat, i, arr) => {
    const a = (i / arr.length) * Math.PI * 2 + Math.PI / 2 + 0.25;
    const isl = island(2.6, COLORS[cat.color]);
    isl.position.set(Math.cos(a) * ringRX, 0, Math.sin(a) * ringRZ - 3);
    isl.rotation.y = Math.random() * Math.PI;
    const spr = new THREE.Sprite(new THREE.SpriteMaterial({
      map: badgeTexture(cat.emoji, '#fff', '#000', '64px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif'),
      depthWrite:false
    }));
    spr.scale.set(2.6, 2.6, 1); spr.position.y = 4.6;
    isl.add(spr);
    isl.userData = Object.assign(isl.userData, { phase: Math.random() * 6, sprite: spr });
    scene.add(isl); islands.push(isl);
  });

  /* ---------- pulau utama + Jamal ---------- */
  const home = island(5, null);
  home.position.set(0, 0, -3); scene.add(home);
  const p2 = palm(4); p2.position.set(3, 1.1, -2.5); home.add(p2);

  const camel = new THREE.Group();
  const tan = mat(0xE8B57A), light = mat(0xF6D3A3), dark = mat(0x2B2D42), white = mat(0xffffff), teal = mat(0x2EC4B6), pinkM = mat(0xFF8FA3);
  const add = (geo, m, x, y, z, sx = 1, sy = 1, sz = 1, parent = camel) => {
    const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); parent.add(o); return o;
  };
  add(new THREE.SphereGeometry(1, 12, 10), tan, 0, 2.2, 0, 1.5, 0.9, 0.85);
  add(new THREE.SphereGeometry(0.75, 12, 10), tan, -0.1, 3.0, 0, 1, 0.85, 0.8);
  const legs = [];
  [[0.85, 0.38], [0.85, -0.38], [-0.85, 0.38], [-0.85, -0.38]].forEach(([x, z]) => {
    legs.push(add(new THREE.CylinderGeometry(0.16, 0.12, 1.6, 6), tan, x, 0.95, z));
  });
  const neck = add(new THREE.CylinderGeometry(0.28, 0.38, 1.7, 8), tan, 1.45, 3.0, 0);
  neck.rotation.z = -0.55;
  const head = new THREE.Group(); head.position.set(2.0, 3.95, 0); camel.add(head);
  add(new THREE.SphereGeometry(0.58, 12, 10), tan, 0, 0, 0, 1.25, 0.95, 0.95, head);
  add(new THREE.SphereGeometry(0.4, 10, 8), light, 0.55, -0.18, 0, 1, 0.85, 1.1, head);
  add(new THREE.SphereGeometry(0.11, 8, 6), dark, 0.22, 0.2, 0.42, 1, 1.2, 1, head);
  add(new THREE.SphereGeometry(0.11, 8, 6), dark, 0.22, 0.2, -0.42, 1, 1.2, 1, head);
  add(new THREE.SphereGeometry(0.035, 6, 4), white, 0.29, 0.25, 0.5, 1, 1, 1, head);
  add(new THREE.SphereGeometry(0.035, 6, 4), white, 0.29, 0.25, -0.5, 1, 1, 1, head);
  add(new THREE.SphereGeometry(0.1, 8, 6), pinkM, 0.3, -0.05, 0.5, 1, 0.6, 0.6, head);
  add(new THREE.SphereGeometry(0.1, 8, 6), pinkM, 0.3, -0.05, -0.5, 1, 0.6, 0.6, head);
  const earL = add(new THREE.ConeGeometry(0.13, 0.35, 5), tan, -0.25, 0.5, 0.35, 1, 1, 1, head); earL.rotation.x = 0.5;
  const earR = add(new THREE.ConeGeometry(0.13, 0.35, 5), tan, -0.25, 0.5, -0.35, 1, 1, 1, head); earR.rotation.x = -0.5;
  add(new THREE.CylinderGeometry(0.42, 0.46, 0.28, 12), white, -0.05, 0.55, 0, 1, 1, 1, head);
  add(new THREE.CylinderGeometry(0.465, 0.465, 0.07, 12), teal, -0.05, 0.45, 0, 1, 1, 1, head);
  const tail = add(new THREE.CylinderGeometry(0.05, 0.08, 0.8, 5), tan, -1.55, 2.2, 0); tail.rotation.z = 0.5;
  camel.scale.setScalar(0.95);
  camel.position.set(-0.5, 1.15, 0.5);
  camel.rotation.y = -Math.PI / 2 + 0.75;
  home.add(camel);
  let camelVy = 0, camelY = 0;

  /* ---------- awan ---------- */
  const clouds = [];
  for (let i = 0; i < 9; i++) {
    const c = new THREE.Group();
    const n = 3 + (Math.random() * 3 | 0);
    for (let k = 0; k < n; k++) {
      const s = new THREE.Mesh(new THREE.IcosahedronGeometry(1.4 + Math.random(), 1), mat(0xffffff, { shininess:0 }));
      s.position.set(k * 1.6 - n * 0.8, Math.random() * 0.6, Math.random() * 0.8);
      c.add(s);
    }
    c.position.set(-70 + Math.random() * 140, 14 + Math.random() * 10, -60 + Math.random() * 50);
    c.userData.v = 0.6 + Math.random() * 0.8;
    scene.add(c); clouds.push(c);
  }

  /* ---------- huruf Arab terapung ---------- */
  const floaters = [];
  const LETTERS = 'ابتثجحخدذرزسشصضطظعغفقكلمنهوي'.split('');
  const FCOL = ['#FF6B6B','#9B7BFF','#2EC4B6','#FF9F5A','#FF7EB6','#5BC0EB','#7ED957','#FFB800'];
  function makeFloaters() {
    for (let i = 0; i < 18; i++) {
      const ch = LETTERS[(Math.random() * LETTERS.length) | 0];
      const s = new THREE.Sprite(new THREE.SpriteMaterial({
        map: badgeTexture(ch, FCOL[i % FCOL.length], '#fff', '800 66px "Baloo Bhaijaan 2", "Segoe UI", sans-serif'),
        transparent:true, depthWrite:false
      }));
      const sc = 1.6 + Math.random() * 1.4;
      s.scale.set(sc, sc, 1);
      s.position.set(-34 + Math.random() * 68, 6 + Math.random() * 14, -30 + Math.random() * 34);
      s.userData = { y: s.position.y, ph: Math.random() * 6, sp: 0.5 + Math.random() };
      scene.add(s); floaters.push(s);
    }
  }
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(makeFloaters);

  /* ---------- zarah konfeti 3D ---------- */
  const parts = [];
  const pGeo = [new THREE.BoxGeometry(0.28, 0.28, 0.08), new THREE.TetrahedronGeometry(0.22), new THREE.OctahedronGeometry(0.2)];
  const pMat = [0xFFD23F, 0xFF6B6B, 0x2EC4B6, 0x9B7BFF, 0xFF7EB6, 0x7ED957, 0x5BC0EB].map(c => new THREE.MeshBasicMaterial({ color:c }));
  function burstAt(origin, n, power = 1) {
    for (let i = 0; i < n; i++) {
      const m = new THREE.Mesh(pGeo[i % 3], pMat[i % pMat.length]);
      m.position.copy(origin);
      const dir = new THREE.Vector3(Math.random() - 0.5, Math.random() * 0.9 + 0.3, Math.random() - 0.5).normalize();
      m.userData = { v: dir.multiplyScalar((6 + Math.random() * 8) * power), r: new THREE.Vector3(Math.random() * 8, Math.random() * 8, Math.random() * 8), life: 1.6 + Math.random() };
      scene.add(m); parts.push(m);
    }
  }
  const fwd = new THREE.Vector3();
  function inFront(dist, dx = 0, dy = 0) {
    camera.getWorldDirection(fwd);
    const right = new THREE.Vector3().crossVectors(fwd, camera.up).normalize();
    return camera.position.clone().add(fwd.multiplyScalar(dist)).add(right.multiplyScalar(dx)).add(new THREE.Vector3(0, dy, 0));
  }

  /* ---------- kamera ---------- */
  let view = 'welcome', focus = 0, shakeT = 0, aspect = 1;
  const goalPos = new THREE.Vector3(), goalTgt = new THREE.Vector3(), curTgt = new THREE.Vector3(0, 0, -3);
  // fon potret ≈0.44, tablet potret ≈0.36, landskap 0.3
  function offFor(base) { return aspect >= 1 ? base - 0.14 : Math.max(base - 0.14, Math.min(base, base - (aspect - 0.5) * 0.32)); }
  function zoomK() { return aspect < 1 ? Math.min(1.9, 0.95 / aspect) : 1; }
  // viewOff: anjak pusat pemandangan ke atas skrin supaya pulau nampak di ruang kosong atas UI
  let viewOff = 0, goalOff = 0;
  function computeGoal(t) {
    const k = zoomK();
    if (view === 'welcome') {
      const a = t * 0.06;
      goalPos.set(Math.sin(a) * 30 * k, 8 * k, Math.cos(a) * 30 * k);
      goalTgt.set(0, 1, -3); goalOff = offFor(0.44);
    } else if (view === 'home') {
      goalPos.set(0, 11 * k, 34 * k);
      goalTgt.set(0, 0, -3); goalOff = offFor(0.44);
    } else if (view === 'levels') {
      const isl = islands[focus] || home;
      const p = isl.position;
      const out = new THREE.Vector3(p.x, 0, p.z + 3).normalize();
      goalPos.set(p.x + out.x * 8 * k, 6 * k, p.z + out.z * 8 * k + 5 * k);
      goalTgt.set(p.x, 2, p.z); goalOff = offFor(0.46);
    } else { // game / result
      goalPos.set(0, 6 * k, 26 * k);
      goalTgt.set(0, 8, -10); goalOff = 0;
    }
  }

  function resize() {
    const w = window.innerWidth, h = window.innerHeight;
    // skrin besar (PC/tablet) guna resolusi lebih rendah sikit supaya lancar
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, w * h > 1.2e6 ? 1.25 : 1.75));
    renderer.setSize(w, h, false);
    aspect = w / h; camera.aspect = aspect; camera.updateProjectionMatrix();
    const k = zoomK(); scene.fog.near = 40 * k; scene.fog.far = 130 * k;
  }
  window.addEventListener('resize', resize); resize();

  /* ---------- gelung animasi ---------- */
  const clock = new THREE.Clock();
  let t = 0;
  function frame() {
    requestAnimationFrame(frame);
    if (document.hidden) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    t += reduce ? dt * 0.2 : dt;

    // ombak
    const a = oPos.array;
    for (let i = 0; i < a.length; i += 3) {
      const x = oBase[i], z = oBase[i + 2];
      a[i + 1] = Math.sin(x * 0.18 + t * 1.3) * 0.35 + Math.cos(z * 0.22 + t * 0.9) * 0.3;
    }
    oPos.needsUpdate = true;

    islands.forEach((isl, i) => {
      const ph = isl.userData.phase;
      isl.position.y = Math.sin(t * 1.1 + ph) * 0.25;
      isl.userData.sprite.position.y = 4.6 + Math.sin(t * 2 + ph) * 0.25;
      const s = (view === 'levels' && i === focus) ? 3.4 : 2.6;
      isl.userData.sprite.scale.lerp(new THREE.Vector3(s, s, 1), 0.1);
      if (isl.userData.flag) isl.userData.flag.rotation.y = Math.sin(t * 4 + ph) * 0.35;
    });
    home.position.y = Math.sin(t * 0.8) * 0.2;

    // Jamal
    camelVy -= 30 * dt; camelY = Math.max(0, camelY + camelVy * dt);
    if (camelY === 0) camelVy = 0;
    camel.position.y = 1.15 + camelY + Math.abs(Math.sin(t * 2)) * 0.06;
    head.rotation.z = Math.sin(t * 1.6) * 0.12;
    head.rotation.y = Math.sin(t * 0.7) * 0.25;
    tail.rotation.x = Math.sin(t * 5) * 0.4;
    legs.forEach((l, i) => l.rotation.z = camelY > 0 ? (i < 2 ? -0.5 : 0.5) : 0);

    clouds.forEach(c => { c.position.x += c.userData.v * dt; if (c.position.x > 80) c.position.x = -80; });
    floaters.forEach(s => {
      const u = s.userData;
      s.position.y = u.y + Math.sin(t * u.sp + u.ph) * 0.8;
      s.material.rotation = Math.sin(t * u.sp * 0.7 + u.ph) * 0.25;
    });
    halo.scale.setScalar(1 + Math.sin(t * 1.5) * 0.06);

    for (let i = parts.length - 1; i >= 0; i--) {
      const m = parts[i], u = m.userData;
      u.v.y -= 14 * dt;
      m.position.addScaledVector(u.v, dt);
      m.rotation.x += u.r.x * dt; m.rotation.y += u.r.y * dt;
      u.life -= dt;
      if (u.life < 0.4) m.scale.setScalar(Math.max(0.01, u.life / 0.4));
      if (u.life <= 0) { scene.remove(m); parts.splice(i, 1); }
    }

    computeGoal(t);
    const f = r => 1 - Math.pow(1 - r, dt * 60); // lancar walaupun fps rendah
    camera.position.lerp(goalPos, f(view === 'welcome' ? 0.02 : 0.045));
    curTgt.lerp(goalTgt, f(0.06));
    camera.lookAt(curTgt);
    viewOff += (goalOff - viewOff) * f(0.06);
    camera.setViewOffset(innerWidth, innerHeight, 0, viewOff * innerHeight, innerWidth, innerHeight);
    if (shakeT > 0) {
      shakeT -= dt;
      camera.position.x += (Math.random() - 0.5) * shakeT * 2;
      camera.position.y += (Math.random() - 0.5) * shakeT * 2;
    }
    renderer.render(scene, camera);
  }
  frame();

  return {
    ready: true,
    setView(v, catIndex = 0) { view = v; focus = catIndex; },
    jump() { if (camelY === 0) camelVy = 11; },
    celebrate(n = 40) { burstAt(inFront(14, 0, -1), n, 0.9); this.jump(); },
    shake() { shakeT = 0.35; },
    fireworks(times = 4) {
      for (let i = 0; i < times; i++) setTimeout(() => burstAt(inFront(22, (Math.random() - 0.5) * 16, 4 + Math.random() * 5), 60, 1.2), i * 380);
      this.jump();
    }
  };
})();
