import * as THREE from './vendor/three/three.module.js';
import { OrbitControls } from './vendor/three/OrbitControls.js';
import { RoomEnvironment } from './vendor/three/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from './vendor/three/RectAreaLightUniformsLib.js';

const mountEl = document.querySelector('[data-three-mount]');
const fallbackEl = document.querySelector('[data-three-fallback]');

if (mountEl) {
  initEarthVasi3D(mountEl, fallbackEl);
}

function initEarthVasi3D(container, fallback) {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Probe software WebGL once and immediately release context
  const isSoftwareGl = (() => {
    try {
      const probe = document.createElement('canvas').getContext('webgl2');
      if (!probe) return true;
      const ext = probe.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
      const gpu = String(probe.getParameter(param) || '');
      probe.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    } catch {
      return true;
    }
  })();

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
      alpha: false
    });
  } catch {
    if (fallback) fallback.classList.remove('hidden');
    return;
  }

  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const width = Math.max(container.clientWidth || 640, 320);
  const height = Math.max(container.clientHeight || 520, 340);
  renderer.setSize(width, height);
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const BG_HEX = 0x07111a;
  scene.background = new THREE.Color(BG_HEX);
  scene.fog = new THREE.FogExp2(BG_HEX, 0.042);

  // Mandatory Studio Environment Reflections (RoomEnvironment)
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
  pmremGenerator.dispose();

  const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 80);
  camera.position.set(0.2, 1.35, 6.4);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enablePan = false;
  controls.enableZoom = false;
  controls.enableDamping = !isSoftwareGl;
  controls.dampingFactor = 0.06;
  controls.minPolarAngle = Math.PI * 0.24;
  controls.maxPolarAngle = Math.PI * 0.68;
  controls.target.set(0, 0.95, 0);

  // Warm / Cool 3-Point Studio Lighting Rig
  const hemiLight = new THREE.HemisphereLight(0x67e8f9, 0x0b1724, 0.85);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xfff1dc, 2.35);
  keyLight.position.set(4.5, 6.2, 4.8);
  keyLight.castShadow = !isSoftwareGl;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.left = -3.5;
  keyLight.shadow.camera.right = 3.5;
  keyLight.shadow.camera.top = 3.5;
  keyLight.shadow.camera.bottom = -3.5;
  keyLight.shadow.bias = -0.0005;
  keyLight.shadow.normalBias = 0.02;
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x2dd4bf, 1.65);
  rimLight.position.set(-4.8, 3.2, -3.6);
  scene.add(rimLight);

  if (!isSoftwareGl) {
    RectAreaLightUniformsLib.init();
    const rectLight = new THREE.RectAreaLight(0x5eead4, 2.2, 4.2, 2.4);
    rectLight.position.set(-2.6, 3.2, 3.4);
    rectLight.lookAt(0, 1.0, 0);
    scene.add(rectLight);
  }

  // Procedural Earth Texture (SRGBColorSpace + maxAnisotropy)
  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  const earthTex = createProceduralEarthTexture(maxAniso);
  const shadowTex = createContactShadowTexture();
  const gridTex = createPedestalGridTexture(maxAniso);

  // Materials (varied roughness & metalness across adjacent parts)
  const armorMat = new THREE.MeshPhysicalMaterial({
    color: 0xe2e8f0,
    metalness: 0.22,
    roughness: 0.28,
    clearcoat: 0.75,
    clearcoatRoughness: 0.16
  });

  const chassisMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    metalness: 0.88,
    roughness: 0.24
  });

  const trimMat = new THREE.MeshPhysicalMaterial({
    color: 0x14b8a6,
    metalness: 0.72,
    roughness: 0.18,
    emissive: 0x0f766e,
    emissiveIntensity: 0.55
  });

  const glowMat = new THREE.MeshStandardMaterial({
    color: 0x5eead4,
    emissive: 0x2dd4bf,
    emissiveIntensity: 1.85,
    roughness: 0.15,
    metalness: 0.1
  });

  const visorMat = new THREE.MeshPhysicalMaterial({
    color: 0x091622,
    metalness: 0.15,
    roughness: 0.08,
    clearcoat: 1.0,
    transmission: isSoftwareGl ? 0 : 0.45,
    transparent: true,
    opacity: isSoftwareGl ? 0.88 : 0.96,
    ior: 1.52
  });

  const earthMat = new THREE.MeshStandardMaterial({
    map: earthTex,
    roughness: 0.48,
    metalness: 0.12,
    emissive: 0x064e3b,
    emissiveIntensity: 0.28
  });

  const atmoMat = new THREE.MeshPhysicalMaterial({
    color: 0x5eead4,
    transparent: true,
    opacity: 0.18,
    roughness: 0.1,
    metalness: 0.0,
    depthWrite: false
  });

  // Ground pedestal + contact shadow (bottom-center grounded at y = 0)
  const stageGroup = new THREE.Group();
  scene.add(stageGroup);

  const groundDisc = new THREE.Mesh(
    new THREE.CircleGeometry(3.4, 64),
    new THREE.MeshStandardMaterial({
      color: 0x0b1622,
      map: gridTex,
      roughness: 0.65,
      metalness: 0.35
    })
  );
  groundDisc.rotation.x = -Math.PI / 2;
  groundDisc.position.y = 0;
  groundDisc.receiveShadow = !isSoftwareGl;
  stageGroup.add(groundDisc);

  const contactShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(3.1, 3.1),
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.55,
      depthWrite: false
    })
  );
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.025;
  stageGroup.add(contactShadow);

  // Pedestal Base (Part 1 - LatheGeometry)
  const basePoints = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(1.18, 0.0),
    new THREE.Vector2(1.12, 0.12),
    new THREE.Vector2(0.86, 0.22),
    new THREE.Vector2(0.76, 0.34),
    new THREE.Vector2(0.0, 0.34)
  ];
  const baseGeo = new THREE.LatheGeometry(basePoints, 48);
  const baseMesh = new THREE.Mesh(baseGeo, chassisMat);
  baseMesh.position.y = 0.03;
  baseMesh.castShadow = !isSoftwareGl;
  baseMesh.receiveShadow = !isSoftwareGl;
  stageGroup.add(baseMesh);

  const baseGlowRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.96, 0.022, 16, 72),
    glowMat
  );
  baseGlowRing.rotation.x = Math.PI / 2;
  baseGlowRing.position.y = 0.22;
  stageGroup.add(baseGlowRing);

  // Main Hero Composite Rig (pivoted at center above pedestal)
  const heroRig = new THREE.Group();
  heroRig.position.y = 1.28;
  stageGroup.add(heroRig);

  // Part 2: Earth Core Sphere + Atmosphere Shell
  const earthGroup = new THREE.Group();
  const earthMesh = new THREE.Mesh(new THREE.SphereGeometry(0.48, 48, 36), earthMat);
  earthMesh.castShadow = !isSoftwareGl;
  const atmoMesh = new THREE.Mesh(new THREE.SphereGeometry(0.525, 40, 28), atmoMat);
  atmoMesh.renderOrder = 2;
  earthGroup.add(earthMesh, atmoMesh);
  heroRig.add(earthGroup);

  // Part 3: Inner Gimbal Rings (beveled orbital hardware)
  const gimbalOuter = new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.035, 18, 72), trimMat);
  gimbalOuter.rotation.x = Math.PI * 0.36;
  gimbalOuter.castShadow = !isSoftwareGl;
  heroRig.add(gimbalOuter);

  const gimbalInner = new THREE.Mesh(new THREE.TorusGeometry(0.64, 0.024, 16, 64), chassisMat);
  gimbalInner.rotation.y = Math.PI * 0.25;
  gimbalInner.rotation.x = -Math.PI * 0.28;
  heroRig.add(gimbalInner);

  // Part 4: Cyber Companion Upper Chest / Shoulder Armor
  const chestGroup = new THREE.Group();
  chestGroup.position.set(0, -0.18, 0);
  const collarRing = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.42, 0.26, 28), chassisMat);
  collarRing.position.y = 0.56;
  const shoulderGeo = new THREE.ExtrudeGeometry(createShoulderShape(), {
    depth: 0.26,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.04,
    bevelSegments: 3
  });
  shoulderGeo.center();
  const leftPauldron = new THREE.Mesh(shoulderGeo, armorMat);
  leftPauldron.position.set(-0.56, 0.54, 0);
  leftPauldron.rotation.z = 0.28;
  leftPauldron.castShadow = !isSoftwareGl;

  const rightPauldron = new THREE.Mesh(shoulderGeo, armorMat);
  rightPauldron.position.set(0.56, 0.54, 0);
  rightPauldron.rotation.z = -0.28;
  rightPauldron.rotation.y = Math.PI;
  rightPauldron.castShadow = !isSoftwareGl;

  const chestStripL = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.025, 0.06), glowMat);
  chestStripL.position.set(-0.52, 0.57, 0.17);
  chestStripL.rotation.z = 0.28;
  const chestStripR = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.025, 0.06), glowMat);
  chestStripR.position.set(0.52, 0.57, 0.17);
  chestStripR.rotation.z = -0.28;

  chestGroup.add(collarRing, leftPauldron, rightPauldron, chestStripL, chestStripR);
  heroRig.add(chestGroup);

  // Part 5: Sculpted Companion Head, Visor, Eyes & Side Pods
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.92, 0);

  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.38, 36, 28), armorMat);
  cranium.scale.set(0.92, 1.08, 0.98);
  cranium.castShadow = !isSoftwareGl;

  const crest = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.24, 0.56), chassisMat);
  crest.position.set(0, 0.27, 0.04);
  crest.rotation.x = 0.14;

  const visor = new THREE.Mesh(
    new THREE.SphereGeometry(0.355, 32, 20, -Math.PI * 0.36, Math.PI * 0.72, Math.PI * 0.34, Math.PI * 0.32),
    visorMat
  );
  visor.rotation.y = Math.PI * 0.5;
  visor.position.set(0, 0.02, 0.04);

  const eyeGeo = new THREE.CapsuleGeometry(0.024, 0.052, 6, 12);
  const leftEye = new THREE.Mesh(eyeGeo, glowMat);
  leftEye.rotation.z = Math.PI / 2 - 0.12;
  leftEye.position.set(-0.12, 0.02, 0.35);

  const rightEye = new THREE.Mesh(eyeGeo, glowMat);
  rightEye.rotation.z = Math.PI / 2 + 0.12;
  rightEye.position.set(0.12, 0.02, 0.35);

  const podGeo = new THREE.CylinderGeometry(0.11, 0.11, 0.09, 24);
  const leftPod = new THREE.Mesh(podGeo, chassisMat);
  leftPod.rotation.z = Math.PI / 2;
  leftPod.position.set(-0.37, 0.01, 0);

  const rightPod = new THREE.Mesh(podGeo, chassisMat);
  rightPod.rotation.z = Math.PI / 2;
  rightPod.position.set(0.37, 0.01, 0);

  const podRingGeo = new THREE.TorusGeometry(0.085, 0.012, 12, 32);
  const leftPodRing = new THREE.Mesh(podRingGeo, glowMat);
  leftPodRing.rotation.y = Math.PI / 2;
  leftPodRing.position.set(-0.42, 0.01, 0);

  const rightPodRing = new THREE.Mesh(podRingGeo, glowMat);
  rightPodRing.rotation.y = Math.PI / 2;
  rightPodRing.position.set(0.42, 0.01, 0);

  headGroup.add(cranium, crest, visor, leftEye, rightEye, leftPod, rightPod, leftPodRing, rightPodRing);
  heroRig.add(headGroup);

  // Part 6: Signature Glowing Orbital Halo Ring (from EarthVasi Logo)
  const haloGroup = new THREE.Group();
  haloGroup.position.set(0, 0.72, -0.26);
  const haloRing = new THREE.Mesh(new THREE.TorusGeometry(1.16, 0.024, 18, 96), glowMat);
  const haloOuterTrack = new THREE.Mesh(new THREE.TorusGeometry(1.28, 0.012, 12, 96), trimMat);
  haloGroup.add(haloRing, haloOuterTrack);
  heroRig.add(haloGroup);

  // Part 7: 3 Platform Satellites (Web/PWA, Android, Windows PC)
  const satGroup = new THREE.Group();
  const satOrbitRadius = 1.48;
  const satGeo = new THREE.OctahedronGeometry(0.085, 0);
  const satRingGeo = new THREE.TorusGeometry(0.13, 0.012, 10, 28);
  const satellites = [0, 1, 2].map((idx) => {
    const node = new THREE.Group();
    const core = new THREE.Mesh(satGeo, trimMat);
    const ring = new THREE.Mesh(satRingGeo, glowMat);
    ring.rotation.x = Math.PI / 2;
    node.add(core, ring);
    satGroup.add(node);
    return { node, phase: (idx * Math.PI * 2) / 3, tilt: idx === 1 ? 0.32 : idx === 2 ? -0.28 : 0.08 };
  });
  heroRig.add(satGroup);

  // Part 8: Instanced Data Starfield (72 nodes with computeBoundingSphere)
  const STAR_COUNT = 72;
  const starMesh = new THREE.InstancedMesh(
    new THREE.OctahedronGeometry(0.032, 0),
    new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x5eead4, emissiveIntensity: 0.7, roughness: 0.3 }),
    STAR_COUNT
  );
  const _mat4 = new THREE.Matrix4();
  const _quat = new THREE.Quaternion();
  const _vec3 = new THREE.Vector3();
  const _scale = new THREE.Vector3();
  const _color = new THREE.Color();
  const palette = [0x5eead4, 0x38bdf8, 0xf59e0b, 0xe2e8f0];
  for (let i = 0; i < STAR_COUNT; i++) {
    const r = 2.0 + ((i * 37) % 100) / 55;
    const theta = (i * 2.39996);
    const y = ((i % 17) - 8) * 0.26 + 0.15;
    _vec3.set(Math.cos(theta) * r, y, Math.sin(theta) * r);
    const s = 0.75 + ((i % 5) * 0.15);
    _scale.set(s, s, s);
    _mat4.compose(_vec3, _quat, _scale);
    starMesh.setMatrixAt(i, _mat4);
    _color.setHex(palette[i % palette.length]);
    starMesh.setColorAt(i, _color);
  }
  starMesh.instanceMatrix.needsUpdate = true;
  if (starMesh.instanceColor) starMesh.instanceColor.needsUpdate = true;
  starMesh.computeBoundingSphere();
  heroRig.add(starMesh);

  // Pre-warm shaders on GPU devices
  if (!isSoftwareGl) {
    renderer.compile(scene, camera);
  }

  // Interactive & Scroll State
  let scrollProgress = 0;
  let targetExplode = 0;
  let currentExplode = 0;
  let autoSpin = !reducedMotion;
  let manualOrbitActive = false;
  let targetCamRadius = 6.2;
  let targetCamY = 1.38;
  let targetCamAngle = 0.08;
  let currentCamAngle = 0.08;

  const FINISH_THEMES = {
    pearl: { armor: 0xe2e8f0, chassis: 0x0f172a, trim: 0x14b8a6, glow: 0x2dd4bf },
    obsidian: { armor: 0x1e293b, chassis: 0x090d16, trim: 0xf59e0b, glow: 0xfbbf24 },
    emerald: { armor: 0xd1fae5, chassis: 0x064e3b, trim: 0x10b981, glow: 0x34d399 }
  };

  const VIEW_PRESETS = {
    hero: { radius: 6.2, y: 1.38, angle: 0.08, explode: 0.0 },
    orbit: { radius: 5.5, y: 2.05, angle: 0.75, explode: 0.25 },
    exploded: { radius: 6.5, y: 1.55, angle: -0.45, explode: 1.0 },
    core: { radius: 4.1, y: 1.18, angle: 0.22, explode: 0.55 }
  };

  const chapterEls = Array.from(document.querySelectorAll('[data-3d-chapter]'));
  const scrollWrap = document.querySelector('[data-3d-scroll-section]');
  const explodeSlider = document.querySelector('[data-3d-explode]');
  const explodeValEl = document.querySelector('[data-3d-explode-val]');
  const finishBtns = document.querySelectorAll('[data-3d-finish]');
  const presetBtns = document.querySelectorAll('[data-3d-preset]');
  const spinToggleBtn = document.querySelector('[data-3d-spin]');
  const dockEl = document.querySelector('[data-3d-dock]');
  const dockToggleBtn = document.querySelector('[data-3d-dock-toggle]');

  let activeChapter = 0;
  function setActiveChapter(idx) {
    activeChapter = idx;
    chapterEls.forEach((el, i) => {
      el.classList.toggle('is-active', i === idx);
    });
  }

  function syncFromScroll() {
    if (!scrollWrap) return;
    const rect = scrollWrap.getBoundingClientRect();
    const total = Math.max(rect.height - window.innerHeight * 0.65, 1);
    const raw = (-rect.top + window.innerHeight * 0.22) / total;
    scrollProgress = THREE.MathUtils.clamp(raw, 0, 1);
    const chapIdx = Math.min(3, Math.floor(scrollProgress * 3.99));
    setActiveChapter(chapIdx);

    if (!manualOrbitActive) {
      targetCamAngle = -0.35 + scrollProgress * 1.15;
      targetCamY = 1.25 + Math.sin(scrollProgress * Math.PI) * 0.55;
      if (explodeSlider && document.activeElement !== explodeSlider) {
        const autoExp = Math.sin(scrollProgress * Math.PI) * 0.72;
        targetExplode = autoExp;
        explodeSlider.value = String(Math.round(autoExp * 100));
        if (explodeValEl) explodeValEl.textContent = `${Math.round(autoExp * 100)}%`;
      }
    }
  }

  window.addEventListener('scroll', syncFromScroll, { passive: true });
  syncFromScroll();

  chapterEls.forEach((el, idx) => {
    el.addEventListener('click', () => {
      manualOrbitActive = false;
      setActiveChapter(idx);
      const presets = ['hero', 'core', 'orbit', 'exploded'];
      const p = VIEW_PRESETS[presets[idx] || 'hero'];
      targetCamRadius = p.radius;
      targetCamY = p.y;
      targetCamAngle = p.angle;
      targetExplode = p.explode;
      if (explodeSlider) explodeSlider.value = String(Math.round(p.explode * 100));
      if (explodeValEl) explodeValEl.textContent = `${Math.round(p.explode * 100)}%`;
    });
  });

  if (explodeSlider) {
    explodeSlider.addEventListener('input', () => {
      const val = Number(explodeSlider.value) / 100;
      targetExplode = THREE.MathUtils.clamp(val, 0, 1);
      if (explodeValEl) explodeValEl.textContent = `${Math.round(targetExplode * 100)}%`;
    });
  }

  finishBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-3d-finish');
      const theme = FINISH_THEMES[key];
      if (!theme) return;
      finishBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      armorMat.color.setHex(theme.armor);
      chassisMat.color.setHex(theme.chassis);
      trimMat.color.setHex(theme.trim);
      trimMat.emissive.setHex(theme.trim);
      glowMat.color.setHex(theme.glow);
      glowMat.emissive.setHex(theme.glow);
    });
  });

  presetBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-3d-preset');
      const p = VIEW_PRESETS[key];
      if (!p) return;
      manualOrbitActive = false;
      presetBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      targetCamRadius = p.radius;
      targetCamY = p.y;
      targetCamAngle = p.angle;
      targetExplode = p.explode;
      if (explodeSlider) explodeSlider.value = String(Math.round(p.explode * 100));
      if (explodeValEl) explodeValEl.textContent = `${Math.round(p.explode * 100)}%`;
    });
  });

  if (spinToggleBtn) {
    spinToggleBtn.setAttribute('aria-pressed', String(autoSpin));
    spinToggleBtn.addEventListener('click', () => {
      autoSpin = !autoSpin;
      spinToggleBtn.setAttribute('aria-pressed', String(autoSpin));
      spinToggleBtn.textContent = autoSpin ? 'Auto-Spin On' : 'Auto-Spin Off';
    });
  }

  if (dockToggleBtn && dockEl) {
    dockToggleBtn.addEventListener('click', () => {
      const collapsed = dockEl.classList.toggle('is-collapsed');
      dockToggleBtn.setAttribute('aria-expanded', String(!collapsed));
      dockToggleBtn.textContent = collapsed ? '▴ Show Controls' : '▾ Hide Controls';
    });
  }

  controls.addEventListener('start', () => {
    manualOrbitActive = true;
  });

  // Resize & WebGL context recovery
  function handleResize() {
    const w = Math.max(container.clientWidth || 640, 300);
    const h = Math.max(container.clientHeight || 480, 320);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }
  window.addEventListener('resize', handleResize);

  let contextLost = false;
  renderer.domElement.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    contextLost = true;
    if (fallback) fallback.classList.remove('hidden');
  });
  renderer.domElement.addEventListener('webglcontextrestored', () => {
    contextLost = false;
    if (fallback) fallback.classList.add('hidden');
    scheduleNext();
  });

  // Render Loop with Software WebGL afterDraw gating
  const clock = new THREE.Clock();
  let frameId = 0;

  function afterDraw(cb) {
    const gl = renderer.getContext();
    if (!gl || typeof gl.fenceSync !== 'function') {
      frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        frameId = window.setTimeout(cb, 80);
      }
    };
    frameId = window.setTimeout(poll, 5);
  }

  function scheduleNext() {
    if (contextLost) return;
    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = window.requestAnimationFrame(tick);
    }
  }

  function tick() {
    if (contextLost) return;
    const dt = Math.min(clock.getDelta(), 0.1);
    const elapsed = clock.getElapsedTime();

    currentExplode = THREE.MathUtils.damp(currentExplode, targetExplode, 6.0, dt);

    // Exploded view offsets & continuous orbital motion
    headGroup.position.y = 0.92 + currentExplode * 0.58;
    chestGroup.position.y = -0.18 + currentExplode * 0.12;
    leftPauldron.position.x = -0.56 - currentExplode * 0.28;
    rightPauldron.position.x = 0.56 + currentExplode * 0.28;
    haloGroup.position.z = -0.26 - currentExplode * 0.48;
    haloGroup.scale.setScalar(1 + currentExplode * 0.16);

    earthGroup.scale.setScalar(1 + currentExplode * 0.15);
    gimbalOuter.scale.setScalar(1 + currentExplode * 0.28);
    gimbalInner.scale.setScalar(1 + currentExplode * 0.2);

    const spinRate = autoSpin ? 0.38 : 0.0;
    earthMesh.rotation.y += dt * (0.28 + spinRate * 0.45);
    gimbalOuter.rotation.z += dt * (0.42 + spinRate * 0.35);
    gimbalInner.rotation.y -= dt * (0.52 + spinRate * 0.4);
    haloGroup.rotation.z = Math.sin(elapsed * 0.7) * 0.08 + scrollProgress * 0.6;
    headGroup.rotation.y = Math.sin(elapsed * 0.9) * 0.14 + (activeChapter - 1.5) * 0.12;

    if (!reducedMotion) {
      heroRig.position.y = 1.28 + Math.sin(elapsed * 1.45) * 0.045;
    }

    satellites.forEach((s, idx) => {
      const angle = elapsed * (0.65 + idx * 0.12) + s.phase;
      const r = satOrbitRadius + currentExplode * 0.45;
      s.node.position.set(
        Math.cos(angle) * r,
        Math.sin(angle * 1.3) * 0.35 + s.tilt * 0.6,
        Math.sin(angle) * r
      );
      s.node.rotation.y = -angle;
    });

    starMesh.rotation.y = elapsed * 0.05 + scrollProgress * 0.4;

    if (!manualOrbitActive) {
      const spinOffset = autoSpin ? elapsed * 0.18 : 0;
      const desiredAngle = targetCamAngle + spinOffset;
      currentCamAngle = THREE.MathUtils.damp(currentCamAngle, desiredAngle, 4.5, dt);
      camera.position.x = THREE.MathUtils.damp(
        camera.position.x,
        Math.sin(currentCamAngle) * targetCamRadius,
        4.5,
        dt
      );
      camera.position.z = THREE.MathUtils.damp(
        camera.position.z,
        Math.cos(currentCamAngle) * targetCamRadius,
        4.5,
        dt
      );
      camera.position.y = THREE.MathUtils.damp(camera.position.y, targetCamY, 4.5, dt);
    }

    controls.update();
    renderer.render(scene, camera);
    scheduleNext();
  }

  tick();

  window.addEventListener('pagehide', () => {
    window.cancelAnimationFrame(frameId);
    window.clearTimeout(frameId);
    renderer.dispose();
  });
}

function createProceduralEarthTexture(anisotropy) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#092638');
  grad.addColorStop(0.5, '#0c4a6e');
  grad.addColorStop(1, '#082334');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);

  // Subtle coordinate grid
  ctx.strokeStyle = 'rgba(94, 234, 212, 0.16)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= 512; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 256);
    ctx.stroke();
  }
  for (let y = 0; y <= 256; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }

  // Stylized landmass clusters (Americas, Eurasia/India, Africa, Australia)
  ctx.fillStyle = '#2dd4bf';
  const blobs = [
    [118, 72, 34, 28], [136, 108, 22, 18], [150, 148, 20, 34],
    [258, 66, 48, 26], [312, 76, 56, 30], [344, 114, 26, 22],
    [262, 128, 28, 36], [392, 168, 24, 16], [202, 52, 18, 12]
  ];
  blobs.forEach(([x, y, rx, ry]) => {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0.2, 0, Math.PI * 2);
    ctx.fill();
  });

  // Warm golden highlights
  ctx.fillStyle = 'rgba(245, 158, 11, 0.65)';
  [[342, 112, 10, 10], [122, 76, 12, 8], [270, 124, 9, 10], [310, 82, 14, 7]].forEach(([x, y, rx, ry]) => {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  return tex;
}

function createPedestalGridTexture(anisotropy) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#07111a';
  ctx.fillRect(0, 0, 512, 512);

  ctx.strokeStyle = 'rgba(45, 212, 191, 0.16)';
  ctx.lineWidth = 1.5;
  [70, 130, 190, 245].forEach((r) => {
    ctx.beginPath();
    ctx.arc(256, 256, r, 0, Math.PI * 2);
    ctx.stroke();
  });

  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    ctx.beginPath();
    ctx.moveTo(256 + Math.cos(a) * 65, 256 + Math.sin(a) * 65);
    ctx.lineTo(256 + Math.cos(a) * 245, 256 + Math.sin(a) * 245);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  return tex;
}

function createContactShadowTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(128, 128, 12, 128, 128, 124);
  g.addColorStop(0, 'rgba(0, 0, 0, 0.85)');
  g.addColorStop(0.55, 'rgba(0, 0, 0, 0.35)');
  g.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}

function createShoulderShape() {
  const s = new THREE.Shape();
  s.moveTo(-0.18, -0.08);
  s.quadraticCurveTo(-0.22, 0.1, 0.0, 0.14);
  s.quadraticCurveTo(0.22, 0.14, 0.24, -0.04);
  s.quadraticCurveTo(0.05, -0.1, -0.18, -0.08);
  return s;
}
