/* CERAMIC OF CAR — Lazy Three.js r169 Studio Box (Box3 Auto-Normalization + PBR Gloss/Satin) */
(function (global) {
  'use strict';
  const App = (global.CeramicApp = global.CeramicApp || {});
  const DEFAULT_GLB = 'https://cdn.jsdelivr.net/gh/mrdoob/three.js@r169/examples/models/gltf/ferrari.glb';
  const DRACO_PATH  = 'https://cdn.jsdelivr.net/npm/three@0.169.0/examples/jsm/libs/draco/gltf/';

  const eng = { ready: false, mats: [], anchors: {}, els: {}, vis: true, tabVis: true, raf: null };

  async function boot() {
    if (eng.ready) return;
    const wrap = document.getElementById('threeStageWrapper'), canvas = document.getElementById('threeCanvas');
    if (!wrap || !canvas) return;
    try {
      const [THREE, { OrbitControls }, { GLTFLoader }, { DRACOLoader }] = await Promise.all([
        import('three'),
        import('three/addons/controls/OrbitControls.js'),
        import('three/addons/loaders/GLTFLoader.js'),
        import('three/addons/loaders/DRACOLoader.js')
      ]);

      const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
      renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.08;
      renderer.outputColorSpace = THREE.SRGBColorSpace;

      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0x0b0c0f);
      scene.fog = new THREE.Fog(0x0b0c0f, 11, 22);

      // Studio LED IBL
      const pmrem = new THREE.PMREMGenerator(renderer), envScene = new THREE.Scene();
      envScene.background = new THREE.Color(0x090a0d);
      const ledMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(4.5, 4.8, 5.1) });
      [-2.8, -1.0, 1.0, 2.8].forEach(x => { const b = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.08, 12), ledMat); b.position.set(x, 4.7, 0); envScene.add(b); });
      scene.environment = pmrem.fromScene(envScene, 0.032).texture;
      pmrem.dispose();

      scene.add(new THREE.HemisphereLight(0xdde6ff, 0x161820, 0.6));
      const key = new THREE.DirectionalLight(0xffffff, 1.3); key.position.set(4.5, 7.5, -5); scene.add(key);

      const floor = new THREE.Mesh(new THREE.CircleGeometry(18, 64), new THREE.MeshStandardMaterial({ color: 0x14151a, roughness: 0.45, metalness: 0.18 }));
      floor.rotation.x = -Math.PI / 2; scene.add(floor);

      const camera = new THREE.PerspectiveCamera(38, 16 / 10, 0.1, 60);
      const presets = {
        threeQuarter: { pos: new THREE.Vector3(3.75, 1.48, -3.95), t: new THREE.Vector3(0, 0.52, -0.05) },
        front:        { pos: new THREE.Vector3(0.45, 0.92, -4.25), t: new THREE.Vector3(0, 0.45, -1.05) },
        profile:      { pos: new THREE.Vector3(4.95, 1.15, 0.12),  t: new THREE.Vector3(0, 0.52, 0) },
        top:          { pos: new THREE.Vector3(0.01, 5.45, -1.45), t: new THREE.Vector3(0, 0.22, 0) }
      };
      camera.position.copy(presets.threeQuarter.pos);

      const controls = new OrbitControls(camera, renderer.domElement);
      controls.target.copy(presets.threeQuarter.t);
      controls.enableDamping = true; controls.enablePan = false;
      controls.minDistance = 2.9; controls.maxDistance = 8.5; controls.maxPolarAngle = Math.PI / 2 - 0.04;

      const camGoal = { active: false, pos: new THREE.Vector3(), t: new THREE.Vector3() };
      controls.addEventListener('start', () => { camGoal.active = false; });

      const target = { color: new THREE.Color(App.state.paintColor), cc: 1, ccr: 0.03, r: 0.16, m: 0.85, env: 1.55 };
      const applyFinish = () => {
        const g = App.state.finish === 'gloss';
        target.color.set(App.state.paintColor);
        target.cc = g ? 1 : 0.15; target.ccr = g ? 0.03 : 0.44; target.r = g ? 0.16 : 0.46; target.m = g ? 0.85 : 0.55; target.env = g ? 1.55 : 0.92;
      };

      let carRoot = null;
      const loadGlb = (url, label) => {
        document.getElementById('threeLoader').classList.remove('hidden');
        document.getElementById('threeFallback').classList.add('hidden');
        const draco = new DRACOLoader(); draco.setDecoderPath(DRACO_PATH);
        const loader = new GLTFLoader(); loader.setDRACOLoader(draco);
        loader.load(url, gltf => {
          if (carRoot) scene.remove(carRoot);
          const root = gltf.scene;
          const box = new THREE.Box3().setFromObject(root), sz = box.getSize(new THREE.Vector3());
          const maxA = Math.max(sz.x, sz.y, sz.z); if (maxA > 0) root.scale.multiplyScalar(4.6 / maxA);
          const b2 = new THREE.Box3().setFromObject(root), c2 = b2.getCenter(new THREE.Vector3());
          root.position.set(-c2.x, -b2.min.y, -c2.z);
          const b3 = new THREE.Box3().setFromObject(root), s3 = b3.getSize(new THREE.Vector3());

          eng.anchors = {
            hood:       new THREE.Vector3(0, b3.min.y + s3.y * 0.62, b3.min.z + s3.z * 0.21),
            bumper:     new THREE.Vector3(0, b3.min.y + s3.y * 0.28, b3.min.z + 0.04),
            headlights: new THREE.Vector3(b3.max.x * 0.72, b3.min.y + s3.y * 0.48, b3.min.z + s3.z * 0.11),
            fenders:    new THREE.Vector3(b3.max.x * 0.94, b3.min.y + s3.y * 0.56, b3.min.z + s3.z * 0.24),
            sills:      new THREE.Vector3(b3.max.x * 0.96, b3.min.y + s3.y * 0.19, 0.05)
          };

          eng.mats = [];
          root.traverse(o => {
            if (!o.isMesh || !o.material) return;
            const n = `${o.name} ${o.material.name || ''}`;
            if (/body|paint|carpaint|chassis|exterior/i.test(n) && !/glass|wheel|tire|trim|interior/i.test(n)) {
              const p = new THREE.MeshPhysicalMaterial({ color: target.color.clone(), metalness: target.m, roughness: target.r, clearcoat: target.cc, clearcoatRoughness: target.ccr, envMapIntensity: target.env });
              o.material = p; eng.mats.push(p);
            }
          });
          carRoot = root; scene.add(root);
          document.getElementById('threeLoader').classList.add('hidden');
          if (label) { document.getElementById('stageStatusText').textContent = `Модель: ${label}`; document.getElementById('resetModelBtn').classList.remove('hidden'); }
          draco.dispose();
        }, xhr => {
          if (xhr.lengthComputable) document.getElementById('threeProgressBar').style.width = `${Math.round(xhr.loaded / xhr.total * 100)}%`;
        }, () => {
          document.getElementById('threeLoader').classList.add('hidden');
          document.getElementById('threeFallback').classList.remove('hidden');
          draco.dispose();
        });
      };

      // Hotspots
      const layer = document.getElementById('hotspotsLayer');
      App.PPF_ZONES.filter(z => z.hotspot).forEach(z => {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'hotspot-dot hit-expand'; b.innerHTML = '<span class="dot-core"></span>';
        b.setAttribute('aria-label', `Зона: ${z.name}`);
        b.addEventListener('click', () => {
          App.state.activeHotspotId = z.id;
          App.calc.toggleZone(z.id);
          document.getElementById('hotspotCard').classList.remove('hidden');
          syncHotspots();
        });
        layer.appendChild(b); eng.els[z.id] = b;
      });

      const syncHotspots = () => {
        Object.entries(eng.els).forEach(([id, el]) => el.classList.toggle('is-selected', App.state.selectedZones.has(id) || App.state.selectedZones.has('full_body')));
        const id = App.state.activeHotspotId;
        if (id) {
          const z = App.PPF_ZONES.find(x => x.id === id);
          document.getElementById('hotspotCardTitle').textContent = z.name;
          document.getElementById('hotspotCardPrice').textContent = `${App.calc.fmt(App.calc.zonePrice(id))}\u00A0₸`;
        }
      };

      document.getElementById('hotspotCardClose').addEventListener('click', () => document.getElementById('hotspotCard').classList.add('hidden'));
      document.getElementById('hotspotCardToggle').addEventListener('click', () => { if (App.state.activeHotspotId) App.calc.toggleZone(App.state.activeHotspotId); });
      document.querySelectorAll('.cam-btn').forEach(b => b.addEventListener('click', () => {
        const p = presets[b.dataset.camPreset]; if (!p) return;
        camGoal.pos.copy(p.pos); camGoal.t.copy(p.t); camGoal.active = true;
        document.querySelectorAll('.cam-btn').forEach(x => x.classList.toggle('is-active', x === b));
      }));
      const glbIn = document.getElementById('customGlbInput');
      document.getElementById('customGlbBtn').addEventListener('click', () => glbIn.click());
      document.getElementById('fallbackUploadBtn').addEventListener('click', () => glbIn.click());
      glbIn.addEventListener('change', e => { const f = e.target.files[0]; if (f) loadGlb(URL.createObjectURL(f), f.name); });
      document.getElementById('resetModelBtn').addEventListener('click', () => { loadGlb(DEFAULT_GLB); document.getElementById('resetModelBtn').classList.add('hidden'); });

      const resize = () => { const w = wrap.clientWidth || 640, h = wrap.clientHeight || 420; camera.aspect = w / h; camera.updateProjectionMatrix(); renderer.setSize(w, h, false); };
      resize(); new ResizeObserver(resize).observe(wrap);

      const proj = new THREE.Vector3();
      const loop = () => {
        if (!eng.vis || !eng.tabVis) { eng.raf = null; return; }
        eng.raf = requestAnimationFrame(loop);
        eng.mats.forEach(m => { m.color.lerp(target.color, 0.12); m.clearcoat += (target.cc - m.clearcoat) * 0.12; m.clearcoatRoughness += (target.ccr - m.clearcoatRoughness) * 0.12; m.roughness += (target.r - m.roughness) * 0.12; m.metalness += (target.m - m.metalness) * 0.12; });
        if (camGoal.active) { camera.position.lerp(camGoal.pos, 0.09); controls.target.lerp(camGoal.t, 0.09); if (camera.position.distanceTo(camGoal.pos) < 0.03) camGoal.active = false; }
        controls.update(); renderer.render(scene, camera);
        Object.entries(eng.anchors).forEach(([id, pos]) => {
          const el = eng.els[id]; if (!el) return;
          proj.copy(pos).project(camera);
          el.style.transform = `translate3d(${((proj.x * 0.5 + 0.5) * wrap.clientWidth).toFixed(1)}px,${((-proj.y * 0.5 + 0.5) * wrap.clientHeight).toFixed(1)}px,0)`;
        });
      };

      new IntersectionObserver(e => { eng.vis = e[0].isIntersecting; if (eng.vis && eng.tabVis && !eng.raf) loop(); }).observe(wrap);
      document.addEventListener('visibilitychange', () => { eng.tabVis = !document.hidden; if (eng.vis && eng.tabVis && !eng.raf) loop(); });

      App.threeStage = { applyFinish, syncHotspots };
      eng.ready = true; applyFinish(); syncHotspots(); loop(); loadGlb(DEFAULT_GLB);
    } catch (_) {
      document.getElementById('threeLoader').classList.add('hidden');
      document.getElementById('threeFallback').classList.remove('hidden');
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    const wrap = document.getElementById('threeStageWrapper');
    if (!wrap) return;
    const io = new IntersectionObserver(e => { if (e[0].isIntersecting) { io.disconnect(); boot(); } }, { rootMargin: '120px' });
    io.observe(wrap);
  });
})(window);