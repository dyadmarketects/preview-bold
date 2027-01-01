/* KHDW · inner pages: one 3D model that spins out of the hero, travels down behind the cards and settles behind the statement */
/* 3D is fetched only after the page has painted, so phones see the hero (and its still picture) first */
let T, noWasm = false;
const painted = () => new Promise(r => { if (document.readyState === 'complete') return r(); addEventListener('load', r, { once: true }); setTimeout(r, 4000); });
const fl = document.querySelector('[data-model]'), layer = fl && fl.querySelector('.fl__gl');
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches, S = window.__SUB || { intro: 1 };
const mob = () => innerWidth < 861, base = new URL('./assets/', import.meta.url);
const cl = v => Math.max(0, Math.min(1, v)), ez = v => v * v * (3 - 2 * v), mix = (a, b, k) => a + (b - a) * k;
/* never leave the hero empty: a picture of the model stands in when 3D is blocked, fails or is slow (Edge security mode, graphics acceleration off, old PCs) */
let still = document.querySelector('.sh__m .m3still'), live = false, why = 'loading', stillSrc = '';
const fromStill = !!still; // the picture is already up: the 3D takes over in place instead of flying in again
/* the 3D waits for the picture to finish popping in, then fades in over it. The picture is a render of the model's first frame, so the swap is invisible */
let held = fromStill; if (still) { const an = still.getAnimations ? still.getAnimations().find(x => x.animationName === 'stillin') : null; if (an && an.playState !== 'finished') an.finished.then(() => { held = false; }, () => { held = false; }); else held = false; setTimeout(() => { held = false; }, 1600); }
const note = m => { why = m; document.documentElement.dataset.model3d = m; if (/[?&]check3d/.test(location.search)) { let b = document.getElementById('c3d'); if (!b) { b = document.createElement('div'); b.id = 'c3d'; b.style.cssText = 'position:fixed;left:12px;bottom:12px;z-index:999;max-width:90vw;padding:12px 16px;border-radius:12px;background:#243254;color:#fff;font:500 15px/1.4 sans-serif'; document.body.append(b); } b.textContent = '3D check: ' + m; } };
const showStill = () => {
  if (still) still.classList.add('solo'); if (still || live) return; const host = document.querySelector('.sh__m'), slug = location.pathname.replace(/index\.html$/, '').split('/').filter(Boolean).pop(); if (!host || !slug) return;
  still = new Image(); still.className = 'm3still solo'; still.alt = ''; still.src = stillSrc || new URL('./img/still/' + slug + '.webp', import.meta.url).href; host.append(still); // the phone or desktop picture the page already chose
};
const gpuOK = () => { try { const c = document.createElement('canvas'), g = c.getContext('webgl2', { failIfMajorPerformanceCaveat: true }) || c.getContext('webgl', { failIfMajorPerformanceCaveat: true }); if (!g) return false; const e = g.getExtension('WEBGL_debug_renderer_info'), r = e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : ''; const x = g.getExtension('WEBGL_lose_context'); x && x.loseContext(); return !/swiftshader|llvmpipe|lavapipe|softpipe|software|basic render|microsoft basic|warp/i.test(r); } catch (e) { return false; } };
const plain = async () => (await import('./vendor/meshopt-plain.js')).MeshoptDecoder;
const wait = !!(fl && 'wait' in fl.dataset); // the model lives below a photo hero: fetch it when it is getting close, land it when it is in view
const near = () => new Promise(r => { if (!wait) return r(); const o = new IntersectionObserver(e => { if (e[0].isIntersecting) { o.disconnect(); r(); } }, { rootMargin: '900px 0px' }); o.observe(fl); });
if (layer && window.__slow && !/[?&]soft3d/.test(location.search)) showStill(); // a slow connection gets the picture at once, not after the page finishes
if (layer) { painted().then(near).then(async () => { if (!/[?&]soft3d/.test(location.search) && !gpuOK()) { note('no graphics card for 3D here, showing a picture'); return showStill(); } if (window.__slow && !/[?&]soft3d/.test(location.search)) { note('slow connection or Data Saver, showing a picture'); return showStill(); } T = await import('./vendor/three-bundle.js'); noWasm = !T.MeshoptDecoder.supported; setTimeout(showStill, 3500); return start(); }).catch(e => { note('stopped: ' + (e && e.message || e)); showStill(); }); }

async function start() {
  let dead = false;
  let R; try { R = new T.WebGLRenderer({ alpha: true, antialias: (devicePixelRatio || 1) < 1.5, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: !/[?&]soft3d/.test(location.search) }); } catch (e) { note('this browser has 3D graphics (WebGL) turned off or slow, showing a picture'); showStill(); return; }
  R.domElement.addEventListener('webglcontextlost', () => { if (dead) return; live = false; note('the graphics card dropped the page, showing a picture'); showStill(); });
  R.domElement.addEventListener('webglcontextrestored', () => { live = true; note('3D running'); if (still) { still.remove(); still = null; } });
  const kind = fl.dataset.model, build = fl.dataset.build || 'plain', tilt = (fl.dataset.tilt || '.16,-.45,.08').split(',').map(Number), big = +(fl.dataset.size || 1);
  R.setPixelRatio(Math.min(devicePixelRatio || 1, mob() ? 1.5 : 1.25));
  R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.06; R.localClippingEnabled = true;
  R.domElement.setAttribute('aria-hidden', 'true'); layer.append(R.domElement);
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(24, 1, .1, 60); cam.position.z = 10;
  scene.environment = new T.PMREMGenerator(R).fromScene(new T.RoomEnvironment(), .04).texture;
  const key = new T.DirectionalLight(0xfff3e2, 2.1); key.position.set(3, 5, 6); scene.add(key);
  const rim = new T.PointLight(0xffc94a, 30, 22); rim.position.set(-3, 1.5, 3); scene.add(rim);
  if (kind === 'floss') { R.toneMapping = T.NeutralToneMapping; R.toneMappingExposure = .82; rim.color.set(0xffffff); rim.intensity = 10; key.intensity = 1.5; }
  const L = new T.GLTFLoader(); L.setMeshoptDecoder(noWasm ? await plain() : T.MeshoptDecoder);
  const file = new URL(kind + '.glb?v=' + ({ crown: 6, inlay: 1, filling: 1, partial: 1 }[kind] || 3), base).href;
  let g; try { g = await L.loadAsync(file); } catch (e) { L.setMeshoptDecoder(await plain()); g = await L.loadAsync(file); }
  const box = new T.Box3().setFromObject(g.scene), sz = box.getSize(new T.Vector3()), c = box.getCenter(new T.Vector3());
  g.scene.position.sub(c);
  if (kind === 'floss') g.scene.position.x -= .0606 * Math.max(sz.x, sz.y, sz.z); // centre on the canister, not canister plus dangling string
  const unit = new T.Group(); unit.add(g.scene); unit.scale.setScalar(1 / Math.max(sz.x, sz.y, sz.z));
  const enamel = (o = {}) => new T.MeshPhysicalMaterial({ color: 0xf8f4ec, roughness: .22, clearcoat: 1, clearcoatRoughness: .1, envMapIntensity: 1.1, ...o });
  const paint = (root, fn) => root.traverse(o => { if (o.isMesh) o.material = fn(o.material); });
  const china = kind === 'inlay' || kind === 'filling';
  if (kind === 'crown' || china) { R.toneMapping = T.NeutralToneMapping; R.toneMappingExposure = .8; rim.color.set(0xfff4e0); rim.intensity = 9; key.color.set(0xffffff); key.intensity = 1.5; key.position.set(4, 5, 4); }
  const clips = [], parts = {};
  const isTooth = kind === 'tooth';
  if (isTooth) paint(unit, m => enamel({ map: m.map || null }));
  else if (kind === 'crown') { // two real pieces: a hollow porcelain crown and the prepared tooth it slides over
    paint(unit, m => new T.MeshPhysicalMaterial({ map: m.map || null, normalMap: m.normalMap || null, color: m.map ? 0xffffff : m.color, roughness: m.roughness, metalness: 0, clearcoat: m.name !== 'tooth' ? 1 : .55, clearcoatRoughness: m.name !== 'tooth' ? .06 : .22, envMapIntensity: .82, side: T.DoubleSide }));
    const cap = new T.Group(), par = g.scene, pontic = g.scene.getObjectByName('pontic'); pontic.removeFromParent(); ['crown', 'inner'].forEach(n => { const o = g.scene.getObjectByName(n); if (o) cap.add(o); }); par.add(cap); parts.cap = cap;
    if (build === 'span') { // a three-unit bridge from the same pieces: two crowns over prepared teeth, one closed crown filling the gap
      const crown = g.scene.getObjectByName('crown'), inner = g.scene.getObjectByName('inner'), tooth = g.scene.getObjectByName('tooth'), glaze = []; crown.traverse(o => { if (o.isMesh) glaze.push(o.material); });
      const own = glaze[0].clone(); own.map = null; own.normalMap = null; own.color.set(0xf4f5f5);
      cap.clear(); tooth.removeFromParent();
      [[-.376, .5, 1, 1, 1], [0, 3.5, .97, .95, .97], [.385, 2.1, 1.05, 1, 1.04]].forEach(([x, r, a, b, c], i) => {
        const u = new T.Group(); u.position.set(x, i === 1 ? .045 : 0, 0); u.scale.set(a, b, c); const q = new T.Group(); q.rotation.y = r; q.add(crown.clone()); u.add(q); cap.add(u);
        if (i === 1) { q.clear(); q.add(pontic.clone()); }
        else { q.add(inner.clone()); const p = new T.Group(); p.position.x = x; p.scale.set(a, 1, c); p.rotation.y = i ? .35 : -.3; p.add(tooth.clone()); par.add(p); }
      });
      [-.19, .191].forEach(x => { const m = new T.Mesh(new T.SphereGeometry(1, 32, 20), own); m.scale.set(.04, .066, .072); m.position.set(x, .83, 0); cap.add(m); });
      unit.scale.multiplyScalar(1 / 1.24); parts.span = true;
    }
  } else if (china) { // healthy teeth with real cavities, and the pieces that seat into them
    paint(unit, m => new T.MeshPhysicalMaterial({ map: m.map || null, normalMap: m.normalMap || null, color: m.map ? 0xffffff : m.color, roughness: m.roughness, metalness: 0, clearcoat: { prep: 0, bone: .1, gum: .9 }[m.name] ?? 1, clearcoatRoughness: m.name === 'gum' ? .2 : .08, envMapIntensity: .82, side: T.DoubleSide }));
    const get = n => g.scene.getObjectByName(n), group = (...n) => { const q = new T.Group(); n.forEach(k => q.add(get(k))); g.scene.add(q); return q; };
    if (kind === 'inlay') { parts.drop = [[group('inlay', 'inlayb'), .15, 0, .70, 0], [group('onlay', 'onlayb'), .19, -.0137, .80, 1]]; }
    else { const top = group('body', 'cavity', 'filling', 'fillingb'); top.position.y = -.243; const f = new T.Group(); f.add(get('filling'), get('fillingb')); top.add(f); parts.drop = [[f, .3, 0, .72, 0]]; g.scene.position.y += .12; }
  } else if (kind === 'partial') { // a partial denture floating over the lower arch: on scroll it settles onto the gums and teeth below
    paint(unit, m => { m.envMapIntensity = 1.1; m.side = T.DoubleSide; return m; });
    const q = new T.Group(), pd = g.scene.getObjectByName('partial'); q.add(pd); g.scene.add(q); parts.drop = [[q, .09, -.355, .6, 0]];
  } else paint(unit, m => { m.envMapIntensity = 1.2; if (m.map) m.map.anisotropy = R.capabilities.getMaxAnisotropy(); m.side = T.DoubleSide; return m; });
  const rig = new T.Group(); scene.add(rig);
  const piece = (planes, mat, grow) => { // a clipped, slightly larger copy of the tooth
    const p = unit.clone(true), h = new T.Group(); p.scale.multiplyScalar(grow); h.add(p);
    const w = planes.map(q => new T.Plane());
    paint(p, () => { const m = enamel(mat); m.side = T.DoubleSide; m.clippingPlanes = w; return m; });
    clips.push({ h, l: planes.map(q => new T.Plane(new T.Vector3(q[0], q[1], q[2]), q[3])), w }); rig.add(h); return h;
  };
  const cream = () => paint(unit, m => enamel({ color: 0xeadcbd, roughness: .34 }));
  if (build === 'cap') { cream(); parts.lid = piece([[0, 1, 0, -.02]], { color: 0xffffff }, 1.05); }
  if (build === 'onlay') { cream(); parts.lid = piece([[0, 1, 0, -.24], [1, 0, .4, .12]], { color: 0xffffff }, 1.045); }
  if (build === 'fill') { cream(); parts.lid = piece([[0, 1, 0, -.3], [1, 0, 0, .13], [-1, 0, 0, .15], [0, 0, 1, .16], [0, 0, -1, .16]], { color: 0xffffff }, 1.035); }
  if (build === 'bridge') {
    const a = unit.clone(true), b = unit.clone(true); rig.add(a, b); parts.mid = unit; parts.sides = [a, b];
    unit.scale.multiplyScalar(.62); a.scale.copy(unit.scale); b.scale.copy(unit.scale); a.position.x = -.47; b.position.x = .47;
    paint(a, m => enamel({ map: m.map })); paint(b, m => enamel({ map: m.map }));
    const bar = new T.Mesh(new T.CapsuleGeometry(.035, .8, 6, 16), new T.MeshStandardMaterial({ color: 0xd8dde2, metalness: 1, roughness: .22 })); bar.rotation.z = Math.PI / 2; bar.position.set(0, .08, -.05); rig.add(bar);
  }
  if (build === 'pills') {
    parts.orbit = new T.Group(); rig.add(parts.orbit); const n = 7;
    for (let i = 0; i < n; i++) {
      const p = new T.Group(), mk = (col, y) => { const m = new T.Mesh(new T.CapsuleGeometry(.045, .07, 8, 20), enamel({ color: col })); m.position.y = y; return m; };
      p.add(mk(i % 2 ? 0xef4748 : 0x2acad0, .04), mk(0xffffff, -.04)); const a = i / n * Math.PI * 2;
      p.position.set(Math.cos(a) * .66, Math.sin(i * 2.1) * .3, Math.sin(a) * .66); p.rotation.set(i, i * 1.7, i * .6); parts.orbit.add(p);
    }
  }
  if (build === 'laser') {
    const pts = []; for (let i = 0; i <= 220; i++) { const u = i / 220, a = u * Math.PI * 5.4; pts.push(new T.Vector3(Math.cos(a) * .6, -.5 + u, Math.sin(a) * .6)); }
    const cv = new T.CatmullRomCurve3(pts); parts.beam = [[.007, 0xffffff, 1], [.024, 0xef4748, .42]].map(([r, col, o]) => { const m = new T.Mesh(new T.TubeGeometry(cv, 600, r, 8), new T.MeshBasicMaterial({ color: col, transparent: true, opacity: o, toneMapped: false, depthWrite: o === 1 })); rig.add(m); return m; });
  }
  if (build === 'duo') { // the floss keeps the brush company
    try { const f = await L.loadAsync(new URL('toothbrush.glb?v=3', base).href), b2 = new T.Box3().setFromObject(f.scene), s2 = b2.getSize(new T.Vector3()); f.scene.position.sub(b2.getCenter(new T.Vector3())); const u2 = new T.Group(); u2.add(f.scene); u2.scale.setScalar(1.12 / s2.y); u2.position.set(.56, .06, -.3); u2.rotation.z = -.2; parts.brush = u2; rig.add(u2); } catch (e) {}
  }
  const spin = kind === 'floss' ? floss(unit) : null;
  rig.add(unit);
  const A = document.querySelector('.sh__m') || document.querySelector('.sh__art'), B = document.querySelector('.say__a');
  const born = { t: 0 }; let seen = 0; let W = 0, H = 0, sx = 0, sy = 0, mx = 0, my = 0; const t0 = performance.now();
  addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }, { passive: true });
  let on = true; new IntersectionObserver(e => { on = e[0].isIntersecting; }).observe(fl);
  layer.classList.add('ready');
  /* the entrance starts when the model is really on screen, however long it took to download */
  const arrive = () => { if (RM || fromStill) { if (!born.t) born.t = performance.now() - 2300; return 1; } const n = window.__now ? window.__now() : performance.now(); if (!born.t) { if (wait && A.getBoundingClientRect().top > innerHeight * .62) return 0; born.t = n + 60; } return cl((n - born.t) / 2300); };
  const back = v => 1 + 2.2 * (v - 1) ** 3 + 1.2 * (v - 1) ** 2, out = v => 1 - (1 - v) ** 4;
  /* face front, turn to show the roll, pause, come back round */
  const turn = t => { const u = (t % 10) / 10, n = Math.floor(t / 10); return (n + (u < .34 ? 0 : u < .5 ? .5 * ez((u - .34) / .16) : u < .78 ? .5 : .5 + .5 * ez((u - .78) / .22))) * Math.PI * 2; };
  const draw = () => {
    const w = layer.clientWidth, h = layer.clientHeight, lay = layer.getBoundingClientRect();
    if (w !== W || h !== H) { W = w; H = h; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
    const now = window.__now ? window.__now() : performance.now(), t = RM ? 0 : (fromStill ? (!seen && !held && (seen = now), seen ? now - seen : 0) : now - t0) / 1000, a = A.getBoundingClientRect(), b = B ? B.getBoundingClientRect() : a;
    const ay = a.top + a.height / 2 + scrollY, by = b.top + b.height / 2 + scrollY;
    const s0 = Math.max(0, ay - innerHeight * .5), s1 = Math.max(s0 + 1, by - innerHeight * .5), k = B ? ez(cl((scrollY - s0) / (s1 - s0))) : 0;
    const px = mix(a.left + a.width / 2, b.left + b.width / 2, k) - lay.left, py = mix(a.top + a.height / 2, b.top + b.height / 2, k) - lay.top;
    const size = mix(a.width * .8 * big, b.width * .94, k), vh = 2 * cam.position.z * Math.tan(cam.fov * Math.PI / 360), I = arrive();
    if (!fromStill || seen) { sx += (mx - sx) * .06; sy += (my - sy) * .06; } // the first frame matches the picture exactly
    rig.position.set((px - W / 2) / H * vh, -(py - H / 2) / H * vh + Math.sin(t * 1.1) * .045 - (1 - out(I)) * size / H * vh * .95 + Math.sin(I * Math.PI) * .12, (1 - out(I)) * -2.5);
    rig.position.x += Math.sin((1 - out(I)) * Math.PI) * size / H * vh * .34;
    rig.scale.setScalar(Math.max(.0001, size / H * vh * (.12 + .88 * back(I))));
    const sway = kind === 'sleep-mask' || kind === 'denture' || kind === 'partial' || kind === 'floss' || kind === 'implant-cutaway' || parts.span || kind === 'inlay' ? Math.sin(t * .55) * .55 : t * .32;
    rig.rotation.set(tilt[0] + sy * .35, tilt[1] + sway + k * Math.PI * (kind === 'sleep-mask' ? 2 : 2) + sx * .6 + (wait && !RM ? Math.min(0, innerHeight * .5 - (a.top + a.height / 2)) / innerHeight * 1.5 : 0) - (1 - out(I)) * Math.PI * 3.5, tilt[2] + Math.sin(t * .7) * .05 + (1 - out(I)) * .7);
    if (spin) { rig.rotation.y = tilt[1] * .5 + Math.sin(t * .6) * .16 + sx * .6 - (1 - out(I)) * Math.PI * 2; unit.rotation.y = turn(Math.max(0, (now - born.t) / 1000 - 1.2)) + k * Math.PI * 2; spin.rotation.z = -t * .9; if (parts.brush) parts.brush.rotation.y = -.4 + Math.sin(t * .5) * .5; }
    const p = cl(.12 + I * .3 + k * 1.1);
    if (parts.lid) parts.lid.position.y = (build === 'cap' ? .43 : .2) * (1 - ez(cl(k * 1.7)));
    if (parts.cap) { const u = ez(cl((k - .7) / .29)), c = Math.sin(u * Math.PI); parts.cap.position.y = mix(.03 + Math.sin(t * 1.3) * .012, -.243, u); parts.cap.rotation.y = parts.span ? 0 : (1 - u) * -.9 + Math.sin(t * .5) * .12 * (1 - u); parts.cap.rotation.z = parts.span ? Math.sin(t * .9) * .025 * (1 - u) : c * .05; unit.position.y = u * (parts.span ? .097 : .12); }
    if (parts.drop) parts.drop.forEach(([q, hi, lo, at, i]) => { const u = ez(cl((k - at) / .19)); q.position.y = mix(hi + Math.sin(t * 1.2 + i * 1.6) * .012, lo, u); q.rotation.z = Math.sin(t * .8 + i) * .03 * (1 - u); });
    if (parts.mid) parts.mid.position.y = .36 * (1 - ez(cl(k * 1.7)));
    if (build === 'lift') unit.position.y = Math.sin(t * .9) * .05;
    if (parts.orbit) parts.orbit.rotation.y = t * .5 + k * 3;
    if (parts.beam) parts.beam.forEach(m => { m.geometry.setDrawRange(0, Math.floor(600 * p) * 48); m.rotation.y = -t * .5; });
    rig.updateMatrixWorld(true);
    clips.forEach(q => q.l.forEach((pl, i) => q.w[i].copy(pl).applyMatrix4(q.h.matrixWorld)));
    const gone = !B || wait ? 0 : cl((innerHeight * .42 - (b.top + b.height / 2)) / (innerHeight * .3));
    R.domElement.style.opacity = (cl(I * 5) * (fromStill && !RM ? (seen ? ez(cl((now - seen) / 350)) : 0) : 1) * mix(1, wait || parts.cap || parts.drop ? 1 : .62, k) * (1 - gone) * (mob() ? 1 - .72 * Math.sin(k * Math.PI) ** .7 : 1)).toFixed(3);
    R.render(scene, cam);
  };
  window.__draw = draw;
  /* compile the shaders off the main thread where the browser can (KHR_parallel_shader_compile), so the first frame does not lock the page */
  const tc = performance.now(); try { if (R.compileAsync) await R.compileAsync(scene, cam); } catch (e) {} window.__t3d = { compile: Math.round(performance.now() - tc) };
  /* once it has landed, look at the actual pixels: if nothing is there, the picture takes over */
  let checked = false;
  const verify = () => {
    if (checked || cl((performance.now() - born.t) / 2300) < 1 || !born.t && !RM || (wait ? A.getBoundingClientRect().top < 0 || A.getBoundingClientRect().bottom > innerHeight : scrollY > innerHeight * .25)) return; checked = true;
    const c = document.createElement('canvas'); c.width = 64; c.height = 40; const x = c.getContext('2d'); x.drawImage(R.domElement, 0, 0, 64, 40);
    const d = x.getImageData(0, 0, 64, 40).data; let n = 0; for (let q = 3; q < d.length; q += 4) if (d[q] > 40) n++;
    if (n < 4) { live = false; note('3D ran but drew nothing, showing a picture'); showStill(); } else note('3D running and visible' + (noWasm ? ' (security mode)' : ''));
  };
  /* watchdog: if frames come slower than ~12 a second for a second or two, stop the 3D for good and show the picture */
  let last = 0, n = 0, sum = 0, worst = 0; document.addEventListener('visibilitychange', () => { last = 0; });
  const bail = m => { dead = true; live = false; window.__t3d && (window.__t3d.bail = n); try { R.setAnimationLoop(null); R.dispose(); R.forceContextLoss(); } catch (e) {} R.domElement.remove(); note(m); showStill(); };
  const loop = ts => { if (dead) return; if (!window.__hold) requestAnimationFrame(loop); if (on && !document.hidden) { if (last && ts - last < 4000) { const d = ts - last; n++; sum += d; worst = Math.max(worst, d); if (n > 2 && d > 700 || n >= 15 && sum / n > 85) return bail('3D too slow on this computer, showing a picture'); if (n >= 15) { n = 0; sum = 0; worst = 0; } } last = ts; draw(); if (!live && !checked) live = true; if (live && still && (RM || !fromStill || seen && (window.__now ? window.__now() : performance.now()) - seen > 400)) { const o = still; still = null; stillSrc = o.currentSrc || o.src; o.classList.add('bye'); setTimeout(() => o.remove(), 500); } if (!RM || !checked) verify(); } else last = 0; }; requestAnimationFrame(loop);
}

/* see-through mint plastic with a real spool of floss turning inside it */
function floss(unit) {
  const src = []; unit.traverse(o => { if (o.isMesh) src.push(o); });
  src[0].geometry.computeBoundingBox(); const bb = src[0].geometry.boundingBox, bc = bb.getCenter(new T.Vector3()), bw = (bb.max.y - bb.min.y);
  const shell = side => m0 => {
    const m = new T.MeshPhysicalMaterial({ map: m0.map, normalMap: m0.normalMap, roughnessMap: m0.roughnessMap, roughness: .55, metalness: 0, clearcoat: 1, clearcoatRoughness: .07, envMapIntensity: .8, transparent: true, side, depthWrite: side === T.FrontSide });
    m.onBeforeCompile = sh => {
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO; varying vec3 vN0;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvO = position; vN0 = normal;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vO; varying vec3 vN0;').replace('#include <map_fragment>', `#include <map_fragment>
        float gr = smoothstep(.02, .12, diffuseColor.g - diffuseColor.r);
        float rear = smoothstep(.0, -.3, vN0.z) * (1. - smoothstep(.3, .34, abs(vO.x - (${bc.x.toFixed(5)})) / ${bw.toFixed(5)}));
        float pl = max(gr, rear);
        vec3 mint = vec3(.13, .66, .50) * mix(.86, 1.12, dot(diffuseColor.rgb, vec3(.333)));
        diffuseColor.rgb = mix(diffuseColor.rgb, mint, pl * .8);
        diffuseColor.a = mix(1., ${side === T.FrontSide ? '.6' : '.75'}, pl);`);
    };
    return m;
  };
  src.forEach(o => { const m0 = o.material, b = o.clone(); b.material = shell(T.BackSide)(m0); b.renderOrder = 1; o.material = shell(T.FrontSide)(m0); o.renderOrder = 3; o.parent.add(b); });
  const cv = document.createElement('canvas'); cv.width = 8; cv.height = 1024; const cx = cv.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, 8, 1024); for (let y = 0; y < 1024; y += 16) { const g = cx.createLinearGradient(0, y, 0, y + 16); g.addColorStop(0, '#7fb8a8'); g.addColorStop(.3, '#fff'); g.addColorStop(.75, '#fff'); g.addColorStop(1, '#7fb8a8'); cx.fillStyle = g; cx.fillRect(0, y, 8, 16); }
  const thread = new T.CanvasTexture(cv); thread.colorSpace = T.SRGBColorSpace; thread.anisotropy = 8;
  const roll = new T.Group(), white = new T.MeshStandardMaterial({ color: 0xffffff, map: thread, roughness: .7, envMapIntensity: .9 }), core = new T.MeshStandardMaterial({ color: 0x13a2a8, roughness: .4 });
  const rad = .235, dep = .1, pts = [[.06, -dep / 2]];
  for (let i = 0; i <= 13; i++) { const x = .075 + (rad - .075) * i / 13; pts.push([x, -dep / 2 - .006 * (i % 2)]); }
  for (let i = 0; i <= 16; i++) pts.push([rad + .006 * (i % 2), -dep / 2 + dep * i / 16]);
  for (let i = 13; i >= 0; i--) { const x = .075 + (rad - .075) * i / 13; pts.push([x, dep / 2 + .006 * (i % 2)]); }
  pts.push([.06, dep / 2]);
  const wound = new T.Mesh(new T.LatheGeometry(pts.map(p => new T.Vector2(p[0], p[1])), 72), white); wound.rotation.x = Math.PI / 2;
  const hub = new T.Mesh(new T.CylinderGeometry(.062, .062, dep + .03, 40), core); hub.rotation.x = Math.PI / 2;
  const spoke = new T.Mesh(new T.CylinderGeometry(.011, .011, .1, 10), new T.MeshStandardMaterial({ color: 0xffffff })); spoke.position.z = -dep / 2 - .018;
  roll.add(wound, hub, spoke);
  const hold = new T.Group(); hold.position.set(0, -.13, 0); hold.add(roll);
  const inv = 1 / unit.scale.y; hold.scale.setScalar(inv); hold.position.multiplyScalar(inv); unit.add(hold);
  return roll;
}
