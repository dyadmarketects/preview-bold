/* KHDW · inner pages: one 3D model that spins out of the hero, travels down behind the cards and settles behind the statement */
import * as T from './vendor/three-bundle.js';
const fl = document.querySelector('[data-model]'), layer = fl && fl.querySelector('.fl__gl');
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches, S = window.__SUB || { intro: 1 };
const mob = () => innerWidth < 861, base = new URL('./assets/', import.meta.url);
const cl = v => Math.max(0, Math.min(1, v)), ez = v => v * v * (3 - 2 * v), mix = (a, b, k) => a + (b - a) * k;
if (layer) start();

async function start() {
  let R; try { R = new T.WebGLRenderer({ alpha: true, antialias: true }); } catch (e) { return; }
  const kind = fl.dataset.model, build = fl.dataset.build || 'plain', tilt = (fl.dataset.tilt || '.16,-.45,.08').split(',').map(Number), big = +(fl.dataset.size || 1);
  R.setPixelRatio(Math.min(devicePixelRatio || 1, mob() ? 1.5 : 1.6));
  R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.06; R.localClippingEnabled = true;
  R.domElement.setAttribute('aria-hidden', 'true'); layer.append(R.domElement);
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(24, 1, .1, 60); cam.position.z = 10;
  scene.environment = new T.PMREMGenerator(R).fromScene(new T.RoomEnvironment(), .04).texture;
  const key = new T.DirectionalLight(0xfff3e2, 2.1); key.position.set(3, 5, 6); scene.add(key);
  const rim = new T.PointLight(0xffc94a, 30, 22); rim.position.set(-3, 1.5, 3); scene.add(rim);
  const L = new T.GLTFLoader(); L.setMeshoptDecoder(T.MeshoptDecoder);
  let g; try { g = await L.loadAsync(new URL(kind + '.glb', base).href); } catch (e) { return; }
  const box = new T.Box3().setFromObject(g.scene), sz = box.getSize(new T.Vector3()), c = box.getCenter(new T.Vector3());
  g.scene.position.sub(c);
  const unit = new T.Group(); unit.add(g.scene); unit.scale.setScalar(1 / Math.max(sz.x, sz.y, sz.z));
  const enamel = (o = {}) => new T.MeshPhysicalMaterial({ color: 0xf8f4ec, roughness: .22, clearcoat: 1, clearcoatRoughness: .1, envMapIntensity: 1.1, ...o });
  const paint = (root, fn) => root.traverse(o => { if (o.isMesh) o.material = fn(o.material); });
  const isTooth = kind === 'tooth';
  if (isTooth) paint(unit, m => enamel({ map: m.map || null }));
  else paint(unit, m => { m.envMapIntensity = 1.25; m.side = T.DoubleSide; if (kind === 'floss') { m.roughness = .42; m.metalness = 0; m.color.setRGB(1.5, 1.75, 1.7); m.transparent = false; m.opacity = 1; m.depthWrite = true; if (m.transmission) m.transmission = 0; } return m; });
  const rig = new T.Group(); scene.add(rig);
  const clips = [], parts = {};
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
    try { const f = await L.loadAsync(new URL('toothbrush.glb', base).href), b2 = new T.Box3().setFromObject(f.scene), s2 = b2.getSize(new T.Vector3()); f.scene.position.sub(b2.getCenter(new T.Vector3())); const u2 = new T.Group(); u2.add(f.scene); u2.scale.setScalar(1.18 / s2.y); u2.position.set(.5, .05, -.12); u2.rotation.z = -.16; unit.scale.multiplyScalar(.8); unit.position.x = -.16; rig.add(u2); } catch (e) {}
  }
  rig.add(unit);
  const A = document.querySelector('.sh__m') || document.querySelector('.sh__art'), B = document.querySelector('.say__a');
  let W = 0, H = 0, sx = 0, sy = 0, mx = 0, my = 0; const t0 = performance.now();
  addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }, { passive: true });
  let on = true; new IntersectionObserver(e => { on = e[0].isIntersecting; }).observe(fl);
  layer.classList.add('ready');
  const draw = () => {
    const w = layer.clientWidth, h = layer.clientHeight, lay = layer.getBoundingClientRect();
    if (w !== W || h !== H) { W = w; H = h; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
    const t = RM ? 0 : (performance.now() - t0) / 1000, a = A.getBoundingClientRect(), b = B ? B.getBoundingClientRect() : a;
    const ay = a.top + a.height / 2 + scrollY, by = b.top + b.height / 2 + scrollY;
    const s0 = Math.max(0, ay - innerHeight * .5), s1 = Math.max(s0 + 1, by - innerHeight * .5), k = ez(cl((scrollY - s0) / (s1 - s0)));
    const px = mix(a.left + a.width / 2, b.left + b.width / 2, k) - lay.left, py = mix(a.top + a.height / 2, b.top + b.height / 2, k) - lay.top;
    const size = mix(a.width * .8 * big, b.width * .94, k), vh = 2 * cam.position.z * Math.tan(cam.fov * Math.PI / 360), I = S.intro;
    sx += (mx - sx) * .06; sy += (my - sy) * .06;
    rig.position.set((px - W / 2) / H * vh, -(py - H / 2) / H * vh + Math.sin(t * 1.1) * .045, 0);
    rig.scale.setScalar(Math.max(.0001, size / H * vh * (.15 + .85 * I)));
    const sway = kind === 'sleep-mask' || kind === 'denture' || kind === 'floss' || kind === 'implant-cutaway' ? Math.sin(t * .55) * .55 : t * .32;
    rig.rotation.set(tilt[0] + sy * .35, tilt[1] + sway + k * Math.PI * (kind === 'sleep-mask' ? 2 : 2) + sx * .6 - (1 - I) * 5, tilt[2] + Math.sin(t * .7) * .05);
    const p = cl(.12 + I * .3 + k * 1.1);
    if (parts.lid) parts.lid.position.y = (build === 'cap' ? .43 : .2) * (1 - ez(cl(k * 1.7)));
    if (parts.mid) parts.mid.position.y = .36 * (1 - ez(cl(k * 1.7)));
    if (build === 'lift') unit.position.y = Math.sin(t * .9) * .05;
    if (parts.orbit) parts.orbit.rotation.y = t * .5 + k * 3;
    if (parts.beam) parts.beam.forEach(m => { m.geometry.setDrawRange(0, Math.floor(600 * p) * 48); m.rotation.y = -t * .5; });
    rig.updateMatrixWorld(true);
    clips.forEach(q => q.l.forEach((pl, i) => q.w[i].copy(pl).applyMatrix4(q.h.matrixWorld)));
    const gone = cl((innerHeight * .42 - (b.top + b.height / 2)) / (innerHeight * .3));
    R.domElement.style.opacity = (cl(I * 3) * mix(1, .62, k) * (1 - gone) * (mob() ? 1 - .72 * Math.sin(k * Math.PI) ** .7 : 1)).toFixed(3);
    R.render(scene, cam);
  };
  window.__draw = draw;
  const loop = () => { if (!window.__hold) requestAnimationFrame(loop); if (on && !document.hidden) draw(); }; loop();
}
