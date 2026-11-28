import * as THREE from '/vendor/three.module.min.js';

/**
 * Interactive 3D Living Forest & Ocean World for Meia Trilingual Kids App
 * - 1-finger drag to orbit camera around the 3D island/reef
 * - Animals actively fly, hop, roam, swim, or scuttle based on species category
 * - Tap any 3D animal to make it jump with sparkles and open its 3-language Encyclopedia card
 */
export function mountLivingWorld3D(container, { biome, creatures, getImage, onSelectCreature }) {
  const width = Math.max(300, container.clientWidth || 720);
  const height = Math.max(360, container.clientHeight || 460);

  const scene = new THREE.Scene();
  const isOcean = biome === 'ocean';

  // Atmosphere & Sky/Ocean Fog
  scene.background = new THREE.Color(isOcean ? 0x0ea5e9 : 0xbae6fd);
  scene.fog = new THREE.FogExp2(isOcean ? 0x0284c7 : 0xe0f2fe, isOcean ? 0.028 : 0.014);

  const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 120);
  let camYaw = 0.4;
  let camPitch = 0.48;
  let camDist = 17.5;
  let targetYaw = camYaw;
  let targetPitch = camPitch;

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  container.innerHTML = '';
  container.appendChild(renderer.domElement);

  // Lighting
  const hemiLight = new THREE.HemisphereLight(
    isOcean ? 0xbae6fd : 0xffffff,
    isOcean ? 0x0369a1 : 0x86efac,
    isOcean ? 1.15 : 1.05
  );
  scene.add(hemiLight);

  const dirLight = new THREE.DirectionalLight(isOcean ? 0xe0f2fe : 0xfff7ed, 1.35);
  dirLight.position.set(10, 18, 10);
  dirLight.castShadow = true;
  dirLight.shadow.mapSize.set(1024, 1024);
  dirLight.shadow.camera.near = 2;
  dirLight.shadow.camera.far = 45;
  const d = 14;
  dirLight.shadow.camera.left = -d;
  dirLight.shadow.camera.right = d;
  dirLight.shadow.camera.top = d;
  dirLight.shadow.camera.bottom = -d;
  scene.add(dirLight);

  // World Environment
  const animatedProps = [];
  const bubbles = [];

  if (!isOcean) {
    buildForestBiome(scene, animatedProps);
  } else {
    buildOceanBiome(scene, animatedProps, bubbles);
  }

  // Sparkle burst particles (for taps)
  const sparkles = [];
  const sparkleGeo = new THREE.OctahedronGeometry(0.18, 0);
  function spawnSparkles(pos, colorHex = 0xffd166) {
    for (let i = 0; i < 12; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? colorHex : 0xffffff, transparent: true, opacity: 1 });
      const mesh = new THREE.Mesh(sparkleGeo, mat);
      mesh.position.copy(pos);
      const ang = (Math.PI * 2 * i) / 12 + Math.random() * 0.3;
      const spd = 0.06 + Math.random() * 0.07;
      mesh.userData = {
        vx: Math.cos(ang) * spd,
        vy: 0.09 + Math.random() * 0.08,
        vz: Math.sin(ang) * spd,
        life: 1.0
      };
      scene.add(mesh);
      sparkles.push(mesh);
    }
  }

  // Create living 3D creature actors
  const actors = [];
  const pickTargets = [];

  creatures.forEach((entry, idx) => {
    const actor = createCreatureActor(entry, idx, creatures.length, isOcean, getImage);
    scene.add(actor.group);
    actors.push(actor);
    pickTargets.push(actor.hitMesh);
  });

  // Interaction (1-finger orbit + tap raycast)
  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2();
  let isDragging = false;
  let dragStartX = 0;
  let dragStartY = 0;
  let lastX = 0;
  let lastY = 0;
  let dragMoved = 0;
  let autoRotatePausedUntil = 0;

  const dom = renderer.domElement;
  dom.style.touchAction = 'none';
  dom.style.cursor = 'grab';

  function onPointerDown(e) {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    isDragging = true;
    dragStartX = lastX = e.clientX;
    dragStartY = lastY = e.clientY;
    dragMoved = 0;
    dom.style.cursor = 'grabbing';
    if (dom.setPointerCapture) {
      try { dom.setPointerCapture(e.pointerId); } catch {}
    }
  }

  function onPointerMove(e) {
    if (!isDragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    dragMoved += Math.hypot(dx, dy);
    targetYaw -= dx * 0.008;
    targetPitch = Math.max(0.18, Math.min(1.12, targetPitch + dy * 0.006));
    autoRotatePausedUntil = performance.now() + 4500;
  }

  function onPointerUp(e) {
    if (!isDragging) return;
    isDragging = false;
    dom.style.cursor = 'grab';
    if (dragMoved < 12) {
      // Treat as a tap! Raycast against animals
      const rect = dom.getBoundingClientRect();
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(pickTargets, false);
      if (hits.length > 0) {
        const actor = hits[0].object.userData.actor;
        if (actor) {
          actor.jumpBoost = 1.0;
          spawnSparkles(actor.group.position.clone().add(new THREE.Vector3(0, 1.0, 0)), isOcean ? 0x7dd3fc : 0xffd166);
          if (onSelectCreature) onSelectCreature(actor.entry);
        }
      }
    }
  }

  function onWheel(e) {
    e.preventDefault();
    camDist = Math.max(10.5, Math.min(25, camDist + e.deltaY * 0.012));
  }

  dom.addEventListener('pointerdown', onPointerDown);
  dom.addEventListener('pointermove', onPointerMove);
  dom.addEventListener('pointerup', onPointerUp);
  dom.addEventListener('pointercancel', onPointerUp);
  dom.addEventListener('wheel', onWheel, { passive: false });

  // Resize handling
  const ro = new ResizeObserver(() => {
    const nw = Math.max(280, container.clientWidth);
    const nh = Math.max(320, container.clientHeight);
    camera.aspect = nw / nh;
    camera.updateProjectionMatrix();
    renderer.setSize(nw, nh);
  });
  ro.observe(container);

  // Animation Loop
  let rafId = 0;
  let lastTime = performance.now();

  function animate(now) {
    rafId = requestAnimationFrame(animate);
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    const tSec = now * 0.001;

    // Gentle auto-orbit when idle
    if (!isDragging && now > autoRotatePausedUntil) {
      targetYaw += dt * 0.14;
    }
    camYaw += (targetYaw - camYaw) * Math.min(1, dt * 7);
    camPitch += (targetPitch - camPitch) * Math.min(1, dt * 7);

    camera.position.set(
      Math.sin(camYaw) * Math.cos(camPitch) * camDist,
      Math.sin(camPitch) * camDist + 1.4,
      Math.cos(camYaw) * Math.cos(camPitch) * camDist
    );
    camera.lookAt(0, isOcean ? 1.6 : 1.0, 0);

    // Animate environment props (trees, clouds, kelp, bubbles)
    for (const p of animatedProps) {
      if (p.kind === 'tree') {
        p.mesh.rotation.z = Math.sin(tSec * 1.4 + p.phase) * 0.035;
      } else if (p.kind === 'cloud') {
        p.angle += dt * p.speed;
        p.mesh.position.x = Math.cos(p.angle) * p.radius;
        p.mesh.position.z = Math.sin(p.angle) * p.radius;
      } else if (p.kind === 'kelp') {
        p.mesh.rotation.z = Math.sin(tSec * 1.8 + p.phase) * 0.14;
        p.mesh.rotation.x = Math.cos(tSec * 1.3 + p.phase) * 0.08;
      }
    }

    for (const b of bubbles) {
      b.position.y += b.userData.speed * dt;
      b.position.x += Math.sin(tSec * 2 + b.userData.phase) * 0.006;
      if (b.position.y > 9.5) {
        b.position.y = 0.2;
      }
    }

    // Animate living animals
    for (const a of actors) {
      updateCreatureActor(a, dt, tSec, camera);
    }

    // Update tap sparkles
    for (let i = sparkles.length - 1; i >= 0; i--) {
      const s = sparkles[i];
      s.position.x += s.userData.vx;
      s.position.y += s.userData.vy;
      s.position.z += s.userData.vz;
      s.userData.vy -= 0.004;
      s.userData.life -= dt * 1.6;
      s.rotation.x += 0.12;
      s.rotation.y += 0.15;
      s.material.opacity = Math.max(0, s.userData.life);
      if (s.userData.life <= 0) {
        scene.remove(s);
        s.material.dispose();
        sparkles.splice(i, 1);
      }
    }

    renderer.render(scene, camera);
  }

  rafId = requestAnimationFrame(animate);

  return {
    destroy() {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      dom.removeEventListener('pointerdown', onPointerDown);
      dom.removeEventListener('pointermove', onPointerMove);
      dom.removeEventListener('pointerup', onPointerUp);
      dom.removeEventListener('pointercancel', onPointerUp);
      dom.removeEventListener('wheel', onWheel);
      renderer.dispose();
    },
    zoom(delta) {
      camDist = Math.max(10.5, Math.min(25, camDist + delta));
    }
  };
}

// --- Biome Builders ---
function buildForestBiome(scene, animatedProps) {
  // Island meadow disc
  const grassGeo = new THREE.CylinderGeometry(10.5, 9.6, 1.4, 48);
  const grassMat = new THREE.MeshStandardMaterial({ color: 0x7dd957, roughness: 0.85 });
  const grass = new THREE.Mesh(grassGeo, grassMat);
  grass.position.y = -0.7;
  grass.receiveShadow = true;
  scene.add(grass);

  // Earthy cliff underside
  const earthGeo = new THREE.CylinderGeometry(9.5, 4.2, 3.2, 32);
  const earthMat = new THREE.MeshStandardMaterial({ color: 0xb07d4f, roughness: 0.95 });
  const earth = new THREE.Mesh(earthGeo, earthMat);
  earth.position.y = -2.9;
  scene.add(earth);

  // Gentle grassy hills
  const hillMat = new THREE.MeshStandardMaterial({ color: 0x65c947, roughness: 0.85 });
  [
    [-4.8, -0.5, -4.4, 3.4, 1.3],
    [5.2, -0.5, -3.5, 3.1, 1.2],
    [0.5, -0.6, -6.2, 4.0, 1.5]
  ].forEach(([x, y, z, r, sy]) => {
    const hill = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), hillMat);
    hill.scale.set(1, sy / r, 1);
    hill.position.set(x, y, z);
    hill.receiveShadow = true;
    scene.add(hill);
  });

  // Sparkling Pond
  const pond = new THREE.Mesh(
    new THREE.CylinderGeometry(2.5, 2.5, 0.08, 32),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.15, metalness: 0.15 })
  );
  pond.position.set(3.4, 0.02, 2.8);
  pond.receiveShadow = true;
  scene.add(pond);

  // Stylized Cozy Trees around edge
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x8d5b34, roughness: 0.9 });
  const leafColors = [0x22c55e, 0x16a34a, 0x4ade80, 0x15803d];
  const treePositions = [
    [-7.5, -3.2], [-6.2, -6.0], [-2.5, -7.8], [2.4, -8.0],
    [6.6, -5.8], [8.2, -1.6], [7.8, 3.4], [-8.0, 2.6], [-5.4, 6.8]
  ];
  treePositions.forEach(([x, z], i) => {
    const tree = new THREE.Group();
    tree.position.set(x, 0, z);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 1.6, 10), trunkMat);
    trunk.position.y = 0.8;
    trunk.castShadow = true;
    tree.add(trunk);

    const lMat = new THREE.MeshStandardMaterial({ color: leafColors[i % leafColors.length], roughness: 0.75 });
    if (i % 2 === 0) {
      // Fluffy rounded canopy
      const c1 = new THREE.Mesh(new THREE.SphereGeometry(1.15, 16, 12), lMat);
      c1.position.y = 2.2;
      c1.castShadow = true;
      const c2 = new THREE.Mesh(new THREE.SphereGeometry(0.8, 14, 10), lMat);
      c2.position.set(0.65, 1.85, 0.35);
      tree.add(c1, c2);
    } else {
      // Layered pine cones
      const p1 = new THREE.Mesh(new THREE.ConeGeometry(1.3, 1.8, 12), lMat);
      p1.position.y = 2.1;
      p1.castShadow = true;
      const p2 = new THREE.Mesh(new THREE.ConeGeometry(0.95, 1.5, 12), lMat);
      p2.position.y = 3.1;
      p2.castShadow = true;
      tree.add(p1, p2);
    }
    scene.add(tree);
    animatedProps.push({ kind: 'tree', mesh: tree, phase: i * 1.1 });
  });

  // Colorful Flower Patches
  const flowerColors = [0xff6b8b, 0xffd166, 0xffffff, 0xc084fc];
  const flowerGeo = new THREE.SphereGeometry(0.18, 8, 8);
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2 + (i % 3) * 0.2;
    const r = 3.0 + (i % 5) * 1.4;
    const fl = new THREE.Mesh(
      flowerGeo,
      new THREE.MeshStandardMaterial({ color: flowerColors[i % flowerColors.length], roughness: 0.6 })
    );
    fl.position.set(Math.cos(a) * r, 0.14, Math.sin(a) * r);
    scene.add(fl);
  }

  // Fluffy Drifting Clouds
  const cloudMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 });
  for (let i = 0; i < 5; i++) {
    const cloud = new THREE.Group();
    const s1 = new THREE.Mesh(new THREE.SphereGeometry(1.0, 12, 10), cloudMat);
    const s2 = new THREE.Mesh(new THREE.SphereGeometry(0.75, 12, 10), cloudMat);
    s2.position.set(0.85, -0.15, 0.1);
    const s3 = new THREE.Mesh(new THREE.SphereGeometry(0.7, 12, 10), cloudMat);
    s3.position.set(-0.8, -0.2, -0.1);
    cloud.add(s1, s2, s3);
    const angle = (i / 5) * Math.PI * 2;
    const radius = 9.5 + (i % 2) * 3.5;
    cloud.position.set(Math.cos(angle) * radius, 7.2 + (i % 3) * 0.9, Math.sin(angle) * radius);
    scene.add(cloud);
    animatedProps.push({ kind: 'cloud', mesh: cloud, angle, radius, speed: 0.04 + (i % 3) * 0.015 });
  }
}

function buildOceanBiome(scene, animatedProps, bubbles) {
  // Golden sandy seabed
  const sandGeo = new THREE.CylinderGeometry(11.2, 10.2, 1.4, 48);
  const sandMat = new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.9 });
  const sand = new THREE.Mesh(sandGeo, sandMat);
  sand.position.y = -0.7;
  sand.receiveShadow = true;
  scene.add(sand);

  // Shimmering water surface ceiling far above
  const surf = new THREE.Mesh(
    new THREE.CircleGeometry(18, 32),
    new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.28, side: THREE.DoubleSide })
  );
  surf.rotation.x = Math.PI / 2;
  surf.position.y = 9.2;
  scene.add(surf);

  // Swaying Seaweed / Kelp
  const kelpMat = new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.7 });
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const r = 6.2 + (i % 3) * 1.4;
    const kelp = new THREE.Group();
    kelp.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
    const blade = new THREE.Mesh(new THREE.ConeGeometry(0.32, 2.6 + (i % 3) * 0.8, 8), kelpMat);
    blade.position.y = 1.3;
    kelp.add(blade);
    scene.add(kelp);
    animatedProps.push({ kind: 'kelp', mesh: kelp, phase: i * 0.7 });
  }

  // Colorful Coral Reefs
  const coralColors = [0xfb7185, 0xf97316, 0xc084fc, 0xf472b6, 0x2dd4bf];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + 0.3;
    const r = 4.2 + (i % 4) * 1.5;
    const coral = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.65 + (i % 3) * 0.25, 0),
      new THREE.MeshStandardMaterial({ color: coralColors[i % coralColors.length], roughness: 0.65 })
    );
    coral.position.set(Math.cos(a) * r, 0.35, Math.sin(a) * r);
    coral.castShadow = true;
    scene.add(coral);
  }

  // Rising Air Bubbles
  const bubbleGeo = new THREE.SphereGeometry(0.16, 10, 10);
  const bubbleMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.55,
    roughness: 0.1
  });
  for (let i = 0; i < 42; i++) {
    const b = new THREE.Mesh(bubbleGeo, bubbleMat);
    const a = Math.random() * Math.PI * 2;
    const r = Math.random() * 8.5;
    b.position.set(Math.cos(a) * r, Math.random() * 9, Math.sin(a) * r);
    const sc = 0.5 + Math.random() * 1.1;
    b.scale.setScalar(sc);
    b.userData = { speed: 0.7 + Math.random() * 0.9, phase: Math.random() * Math.PI * 2 };
    scene.add(b);
    bubbles.push(b);
  }
}

// --- Living 3D Creature Actor ---
function createCreatureActor(entry, idx, total, isOcean, getImage) {
  const group = new THREE.Group();

  // Determine activity mode based on category
  let activity = 'roam'; // 'fly' | 'flutter' | 'roam' | 'swim' | 'scuttle'
  if (isOcean) {
    activity = entry.category === 'shell' ? 'scuttle' : 'swim';
  } else {
    if (entry.category === 'bird' || entry.id === 'phoenix') activity = 'fly';
    else if (entry.category === 'bug') activity = 'flutter';
    else activity = 'roam';
  }

  // Create high-craft rounded badge canvas texture with the creature's actual Gemini illustration / SVG
  const texCanvas = document.createElement('canvas');
  texCanvas.width = 256;
  texCanvas.height = 256;
  const tctx = texCanvas.getContext('2d');
  const texture = new THREE.CanvasTexture(texCanvas);
  texture.colorSpace = THREE.SRGBColorSpace;

  function paintCard(img) {
    tctx.clearRect(0, 0, 256, 256);
    // Warm white rounded card medal with subtle border
    tctx.save();
    tctx.beginPath();
    tctx.arc(128, 128, 118, 0, Math.PI * 2);
    tctx.fillStyle = '#FFFFFF';
    tctx.fill();
    tctx.lineWidth = 10;
    tctx.strokeStyle = entry.rarity === 3 ? '#FFD166' : (isOcean ? '#7DD3FC' : '#AEE882');
    tctx.stroke();
    tctx.clip();
    if (img) {
      tctx.drawImage(img, 18, 18, 220, 220);
    }
    tctx.restore();
    texture.needsUpdate = true;
  }

  paintCard(null);
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => paintCard(img);
  img.src = getImage(entry);

  const size = entry.rarity === 3 ? 2.15 : 1.75;
  const cardGeo = new THREE.PlaneGeometry(size, size);
  const cardMat = new THREE.MeshBasicMaterial({ map: texture, transparent: true, side: THREE.DoubleSide });
  const cardMesh = new THREE.Mesh(cardGeo, cardMat);
  cardMesh.position.y = size * 0.55;
  group.add(cardMesh);

  // Soft ground shadow (for land & floor creatures)
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(size * 0.36, 16),
    new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: isOcean ? 0.16 : 0.22 })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.04;
  group.add(shadow);

  // Initial position spread nicely around island/reef
  const angle = (idx / Math.max(1, total)) * Math.PI * 2 + Math.random() * 0.5;
  const radius = 2.0 + (idx % 4) * 1.45 + Math.random() * 0.8;
  const baseY =
    activity === 'fly' ? 4.4 + (idx % 3) * 0.9 :
    activity === 'flutter' ? 1.5 + (idx % 2) * 0.6 :
    activity === 'swim' ? 2.2 + (idx % 4) * 1.15 :
    0.05;

  group.position.set(Math.cos(angle) * radius, baseY, Math.sin(angle) * radius);

  const actor = {
    entry,
    group,
    cardMesh,
    hitMesh: cardMesh,
    shadow,
    activity,
    baseY,
    orbitAngle: angle,
    orbitRadius: radius,
    orbitSpeed: (0.28 + Math.random() * 0.25) * (idx % 2 === 0 ? 1 : -1),
    phase: Math.random() * Math.PI * 2,
    targetX: group.position.x,
    targetZ: group.position.z,
    pauseTimer: Math.random() * 2.0,
    jumpBoost: 0
  };
  cardMesh.userData.actor = actor;
  return actor;
}

function updateCreatureActor(a, dt, tSec, camera) {
  // Always face the camera gently like Paper Mario / Animal Crossing billboards
  a.cardMesh.lookAt(camera.position);

  // Tap jump celebration decay
  let extraJump = 0;
  if (a.jumpBoost > 0) {
    a.jumpBoost = Math.max(0, a.jumpBoost - dt * 1.8);
    extraJump = Math.sin(a.jumpBoost * Math.PI) * 1.8;
    a.cardMesh.rotation.z += a.jumpBoost * 0.4;
  }

  if (a.activity === 'fly' || a.activity === 'swim') {
    a.orbitAngle += dt * a.orbitSpeed;
    const rx = Math.cos(a.orbitAngle) * a.orbitRadius;
    const rz = Math.sin(a.orbitAngle) * a.orbitRadius;
    a.group.position.x = rx;
    a.group.position.z = rz;
    const bob = Math.sin(tSec * (a.activity === 'fly' ? 3.2 : 2.0) + a.phase) * 0.35;
    a.group.position.y = a.baseY + bob + extraJump;
    a.shadow.position.y = -a.group.position.y + 0.04;
    a.shadow.scale.setScalar(Math.max(0.35, 1 - a.group.position.y * 0.09));
  } else if (a.activity === 'flutter') {
    a.orbitAngle += dt * a.orbitSpeed * 1.6;
    a.group.position.x = Math.cos(a.orbitAngle) * a.orbitRadius + Math.sin(tSec * 3 + a.phase) * 0.4;
    a.group.position.z = Math.sin(a.orbitAngle) * a.orbitRadius + Math.cos(tSec * 2.5 + a.phase) * 0.4;
    a.group.position.y = a.baseY + Math.sin(tSec * 5 + a.phase) * 0.3 + extraJump;
    a.shadow.position.y = -a.group.position.y + 0.04;
  } else {
    // 'roam' (Forest animals) or 'scuttle' (Ocean floor crabs/octopuses)
    if (a.pauseTimer > 0) {
      a.pauseTimer -= dt;
      a.group.position.y = a.baseY + Math.abs(Math.sin(tSec * 2.2 + a.phase)) * 0.08 + extraJump;
    } else {
      const dx = a.targetX - a.group.position.x;
      const dz = a.targetZ - a.group.position.z;
      const dist = Math.hypot(dx, dz);
      if (dist < 0.25) {
        // Pick a new destination inside the island/reef
        const newA = Math.random() * Math.PI * 2;
        const newR = 1.2 + Math.random() * 5.6;
        a.targetX = Math.cos(newA) * newR;
        a.targetZ = Math.sin(newA) * newR;
        a.pauseTimer = 1.2 + Math.random() * 2.5;
      } else {
        const speed = a.activity === 'scuttle' ? 1.05 : 1.45;
        a.group.position.x += (dx / dist) * speed * dt;
        a.group.position.z += (dz / dist) * speed * dt;
        // Cute playful hop while walking!
        const hop = Math.abs(Math.sin(tSec * 7.5 + a.phase)) * (a.activity === 'scuttle' ? 0.14 : 0.32);
        a.group.position.y = a.baseY + hop + extraJump;
      }
    }
    a.shadow.position.y = -a.group.position.y + 0.04;
  }
}
