import * as THREE from '/vendor/three.module.min.js';

/**
 * Interactive 3D Living Forest & Ocean World with Articulated 3D Animals
 * - Every animal is a real, sculpted, shadow-casting 3D character (no flat 2D cards!)
 * - Birds flap 3D wings in the sky, land animals walk/hop with swinging legs & wagging tails,
 *   whales/dolphins/sharks/fish swim with moving tail fins, crabs/octopuses move on the reef!
 * - 1-finger drag to orbit 360°, tap any 3D animal to make it jump with sparkles & speak!
 */
export function mountLivingWorld3D(container, { biome, creatures, onSelectCreature }) {
  const width = Math.max(300, container.clientWidth || 720);
  const height = Math.max(360, container.clientHeight || 460);

  const scene = new THREE.Scene();
  const isOcean = biome === 'ocean';

  scene.background = new THREE.Color(isOcean ? 0x0ea5e9 : 0xbae6fd);
  scene.fog = new THREE.FogExp2(isOcean ? 0x0284c7 : 0xe0f2fe, isOcean ? 0.025 : 0.013);

  const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 130);
  let camYaw = 0.5;
  let camPitch = 0.44;
  let camDist = 16.5;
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
    isOcean ? 0xcffafe : 0xffffff,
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

  const animatedProps = [];
  const bubbles = [];

  if (!isOcean) {
    buildForestBiome(scene, animatedProps);
  } else {
    buildOceanBiome(scene, animatedProps, bubbles);
  }

  // Sparkle burst particles on tap
  const sparkles = [];
  const sparkleGeo = new THREE.OctahedronGeometry(0.18, 0);
  function spawnSparkles(pos, colorHex = 0xffd166) {
    for (let i = 0; i < 14; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? colorHex : 0xffffff, transparent: true, opacity: 1 });
      const mesh = new THREE.Mesh(sparkleGeo, mat);
      mesh.position.copy(pos);
      const ang = (Math.PI * 2 * i) / 14 + Math.random() * 0.25;
      const spd = 0.06 + Math.random() * 0.07;
      mesh.userData = {
        vx: Math.cos(ang) * spd,
        vy: 0.1 + Math.random() * 0.08,
        vz: Math.sin(ang) * spd,
        life: 1.0
      };
      scene.add(mesh);
      sparkles.push(mesh);
    }
  }

  // Build real 3D actors
  const actors = [];
  const pickTargets = [];

  creatures.forEach((entry, idx) => {
    const actor = createCreatureActor3D(entry, idx, creatures.length, isOcean);
    scene.add(actor.group);
    actors.push(actor);
    pickTargets.push(actor.hitMesh);
  });

  // Orbit & Tap Interaction
  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2();
  let isDragging = false;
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
    lastX = e.clientX;
    lastY = e.clientY;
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
    targetPitch = Math.max(0.16, Math.min(1.12, targetPitch + dy * 0.006));
    autoRotatePausedUntil = performance.now() + 4500;
  }

  function onPointerUp(e) {
    if (!isDragging) return;
    isDragging = false;
    dom.style.cursor = 'grab';
    if (dragMoved < 12) {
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
    camDist = Math.max(9.5, Math.min(25, camDist + e.deltaY * 0.012));
  }

  dom.addEventListener('pointerdown', onPointerDown);
  dom.addEventListener('pointermove', onPointerMove);
  dom.addEventListener('pointerup', onPointerUp);
  dom.addEventListener('pointercancel', onPointerUp);
  dom.addEventListener('wheel', onWheel, { passive: false });

  const ro = new ResizeObserver(() => {
    const nw = Math.max(280, container.clientWidth);
    const nh = Math.max(320, container.clientHeight);
    camera.aspect = nw / nh;
    camera.updateProjectionMatrix();
    renderer.setSize(nw, nh);
  });
  ro.observe(container);

  let rafId = 0;
  let lastTime = performance.now();

  function animate(now) {
    rafId = requestAnimationFrame(animate);
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    const tSec = now * 0.001;

    if (!isDragging && now > autoRotatePausedUntil) {
      targetYaw += dt * 0.13;
    }
    camYaw += (targetYaw - camYaw) * Math.min(1, dt * 7);
    camPitch += (targetPitch - camPitch) * Math.min(1, dt * 7);

    camera.position.set(
      Math.sin(camYaw) * Math.cos(camPitch) * camDist,
      Math.sin(camPitch) * camDist + 1.3,
      Math.cos(camYaw) * Math.cos(camPitch) * camDist
    );
    camera.lookAt(0, isOcean ? 1.5 : 0.9, 0);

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
      if (b.position.y > 9.5) b.position.y = 0.2;
    }

    for (const a of actors) {
      updateCreatureActor3D(a, dt, tSec);
    }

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
      camDist = Math.max(9.5, Math.min(25, camDist + delta));
    }
  };
}

// ============================================================
// Articulated Low-Poly 3D Animal Model Builder (All 200 Species)
// ============================================================
const eyeMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.2 });
const whiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.65 });
const pinkMat = new THREE.MeshStandardMaterial({ color: 0xf9a8d4, roughness: 0.7 });
const beakMat = new THREE.MeshStandardMaterial({ color: 0xff9f1c, roughness: 0.5 });
const darkMat = new THREE.MeshStandardMaterial({ color: 0x2b2d42, roughness: 0.7 });

function makeMat(colorHex, roughness = 0.72) {
  return new THREE.MeshStandardMaterial({ color: new THREE.Color(colorHex), roughness });
}

function addCuteEyes(parent, xOffset, y, z, radius = 0.075) {
  const geo = new THREE.SphereGeometry(radius, 10, 10);
  const L = new THREE.Mesh(geo, eyeMat);
  L.position.set(-xOffset, y, z);
  const R = new THREE.Mesh(geo, eyeMat);
  R.position.set(xOffset, y, z);
  parent.add(L, R);
}

function buildSculpted3DAnimal(entry, isOcean) {
  const root = new THREE.Group();
  const baseId = entry.id.replace(/_(green|pink|purple|white|golden)(_\d+)?$/, '');
  const parts = { legs: [], wings: [], tail: null, head: null, fins: [], tentacles: [] };

  const primaryColor = entry.color || (isOcean ? '#38BDF8' : '#D97706');
  const mainMat = makeMat(primaryColor);

  // 1. BIRDS (Forest birds, owls, ducks, flamingos, eagles, peacocks, parrots, phoenix)
  if (entry.category === 'bird' || baseId === 'phoenix' || baseId === 'seagull' || baseId === 'pelican' || baseId === 'albatross' || baseId === 'puffin') {
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.48, 16, 14), mainMat);
    body.scale.set(0.92, 0.88, 1.15);
    body.position.y = 0.55;
    body.castShadow = true;
    root.add(body);

    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.36, 14, 12), whiteMat);
    belly.position.set(0, 0.48, 0.18);
    root.add(belly);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.34, 16, 14), mainMat);
    head.position.set(0, 0.96, 0.28);
    head.castShadow = true;
    root.add(head);
    parts.head = head;

    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.28, 8), beakMat);
    beak.rotation.x = Math.PI / 2;
    beak.position.set(0, 0.93, 0.64);
    root.add(beak);
    addCuteEyes(root, 0.14, 1.02, 0.56, 0.06);

    // Flapping 3D wings
    const wingGeo = new THREE.BoxGeometry(0.62, 0.08, 0.36);
    const leftWingPivot = new THREE.Group();
    leftWingPivot.position.set(-0.36, 0.64, 0.0);
    const lw = new THREE.Mesh(wingGeo, mainMat);
    lw.position.x = -0.26;
    lw.castShadow = true;
    leftWingPivot.add(lw);

    const rightWingPivot = new THREE.Group();
    rightWingPivot.position.set(0.36, 0.64, 0.0);
    const rw = new THREE.Mesh(wingGeo, mainMat);
    rw.position.x = 0.26;
    rw.castShadow = true;
    rightWingPivot.add(rw);

    root.add(leftWingPivot, rightWingPivot);
    parts.wings.push(leftWingPivot, rightWingPivot);

    // Tail feathers
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.5, 6), mainMat);
    tail.rotation.x = -Math.PI / 2.6;
    tail.position.set(0, 0.62, -0.58);
    root.add(tail);
    parts.tail = tail;

    // Legs (extra long for flamingo!)
    const legH = baseId === 'flamingo' ? 0.8 : 0.28;
    const legGeo = new THREE.CylinderGeometry(0.04, 0.04, legH, 8);
    [-0.14, 0.14].forEach((lx) => {
      const leg = new THREE.Mesh(legGeo, beakMat);
      leg.position.set(lx, legH * 0.5, 0);
      root.add(leg);
    });
    return { mesh: root, parts };
  }

  // 2. PENGUIN
  if (baseId === 'penguin' || baseId === 'emperor_penguin') {
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 0.55, 10, 16), darkMat);
    body.position.y = 0.72;
    body.castShadow = true;
    root.add(body);
    const belly = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 0.42, 8, 14), whiteMat);
    belly.position.set(0, 0.68, 0.18);
    root.add(belly);
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.24, 8), beakMat);
    beak.rotation.x = Math.PI / 2;
    beak.position.set(0, 1.08, 0.46);
    root.add(beak);
    addCuteEyes(root, 0.15, 1.15, 0.36, 0.06);
    [-0.44, 0.44].forEach((wx) => {
      const piv = new THREE.Group();
      piv.position.set(wx, 0.85, 0);
      const f = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.52, 0.24), darkMat);
      f.position.y = -0.2;
      piv.add(f);
      root.add(piv);
      parts.wings.push(piv);
    });
    [-0.16, 0.16].forEach((fx) => {
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.08, 0.28), beakMat);
      foot.position.set(fx, 0.06, 0.1);
      root.add(foot);
      parts.legs.push(foot);
    });
    return { mesh: root, parts };
  }

  // 3. SEA TURTLE / TORTOISE
  if (baseId === 'turtle' || baseId === 'land_turtle') {
    const shell = new THREE.Mesh(new THREE.SphereGeometry(0.58, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.6), makeMat('#1B7A70'));
    shell.scale.set(1.0, 0.72, 1.18);
    shell.position.y = 0.28;
    shell.castShadow = true;
    root.add(shell);
    const greenMat = makeMat('#52B788');
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 12), greenMat);
    head.position.set(0, 0.36, 0.72);
    root.add(head);
    addCuteEyes(root, 0.11, 0.42, 0.9, 0.05);
    [[-0.5, 0.32], [0.5, 0.32], [-0.45, -0.35], [0.45, -0.35]].forEach(([x, z]) => {
      const piv = new THREE.Group();
      piv.position.set(x, 0.24, z);
      const fl = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.1, 0.22), greenMat);
      fl.position.x = x < 0 ? -0.18 : 0.18;
      piv.add(fl);
      root.add(piv);
      parts.wings.push(piv);
    });
    return { mesh: root, parts };
  }

  // 4. SHARK / DOLPHIN / WHALE / ORCA / FISH
  if (entry.category === 'fish' || entry.category === 'marine') {
    const isWhale = ['blue_whale', 'humpback', 'beluga', 'narwhal', 'sperm_whale', 'orca'].includes(baseId);
    const isShark = ['shark', 'whale_shark', 'hammerhead'].includes(baseId);
    const isSeahorse = baseId === 'seahorse';

    if (isSeahorse) {
      const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.55, 8, 12), mainMat);
      body.position.y = 0.7;
      body.castShadow = true;
      root.add(body);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 12), mainMat);
      head.position.set(0, 1.12, 0.12);
      root.add(head);
      const snout = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.3, 8), mainMat);
      snout.rotation.x = Math.PI / 2;
      snout.position.set(0, 1.1, 0.36);
      root.add(snout);
      const curl = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.07, 8, 16, Math.PI * 1.4), mainMat);
      curl.position.set(0, 0.24, -0.08);
      root.add(curl);
      addCuteEyes(root, 0.12, 1.18, 0.26, 0.05);
      return { mesh: root, parts };
    }

    const scale = isWhale ? 1.45 : isShark ? 1.2 : 0.9;
    const bodyGeo = new THREE.SphereGeometry(0.45 * scale, 18, 14);
    const body = new THREE.Mesh(bodyGeo, mainMat);
    body.scale.set(0.82, 0.85, 1.65);
    body.position.y = 0.55;
    body.castShadow = true;
    root.add(body);

    // White belly for whale/shark/dolphin
    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.38 * scale, 14, 10), whiteMat);
    belly.scale.set(0.76, 0.55, 1.45);
    belly.position.set(0, 0.38, 0.05);
    root.add(belly);

    // Clownfish stripes
    if (baseId === 'clownfish') {
      const stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.16, 14), whiteMat);
      stripe.rotation.x = Math.PI / 2;
      stripe.position.set(0, 0.55, 0.05);
      root.add(stripe);
    }

    // Tall iconic dorsal fin (extra tall for shark/orca/dolphin)
    const finH = isShark || baseId === 'orca' ? 0.65 * scale : 0.38 * scale;
    const dorsal = new THREE.Mesh(new THREE.ConeGeometry(0.18 * scale, finH, 6), mainMat);
    dorsal.position.set(0, 0.55 + 0.35 * scale + finH * 0.3, -0.05);
    dorsal.rotation.x = -0.35;
    root.add(dorsal);

    // Animated Tail Fin
    const tailPivot = new THREE.Group();
    tailPivot.position.set(0, 0.55, -0.72 * scale);
    const tailFin = new THREE.Mesh(new THREE.ConeGeometry(0.32 * scale, 0.52 * scale, 6), mainMat);
    tailFin.rotation.x = Math.PI / 2;
    tailFin.scale.set(isWhale ? 1.5 : 0.4, 1, isWhale ? 0.35 : 1.3);
    tailFin.position.z = -0.22 * scale;
    tailPivot.add(tailFin);
    root.add(tailPivot);
    parts.tail = tailPivot;

    // Side Pectoral Fins
    [-1, 1].forEach((side) => {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.42 * scale, 0.08, 0.24 * scale), mainMat);
      fin.position.set(side * 0.42 * scale, 0.44, 0.14 * scale);
      fin.rotation.z = side * -0.3;
      root.add(fin);
      parts.fins.push(fin);
    });

    // Narwhal horn
    if (baseId === 'narwhal') {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.9, 8), makeMat('#FDE68A'));
      horn.rotation.x = Math.PI / 2;
      horn.position.set(0, 0.6, 1.35);
      root.add(horn);
    }

    addCuteEyes(root, 0.22 * scale, 0.62, 0.56 * scale, 0.065 * scale);
    return { mesh: root, parts };
  }

  // 5. OCTOPUS / JELLYFISH / CRAB / SHELL
  if (entry.category === 'shell') {
    const isOcto = ['octopus', 'squid', 'kraken', 'jellyfish'].includes(baseId);
    if (isOcto) {
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.46, 16, 14), mainMat);
      head.position.y = 0.72;
      head.castShadow = true;
      root.add(head);
      addCuteEyes(root, 0.18, 0.72, 0.4, 0.065);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const tent = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.45, 6, 8), mainMat);
        tent.position.set(Math.cos(a) * 0.36, 0.26, Math.sin(a) * 0.36);
        tent.rotation.z = -Math.cos(a) * 0.5;
        tent.rotation.x = Math.sin(a) * 0.5;
        root.add(tent);
        parts.tentacles.push(tent);
      }
      return { mesh: root, parts };
    }
    // Crab / Lobster / Starfish
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.48, 16, 12), mainMat);
    body.scale.set(1.25, 0.62, 0.95);
    body.position.y = 0.36;
    body.castShadow = true;
    root.add(body);
    addCuteEyes(root, 0.2, 0.64, 0.28, 0.07);
    // Claws
    [-0.55, 0.55].forEach((cx) => {
      const claw = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), mainMat);
      claw.scale.set(1.1, 0.8, 1.3);
      claw.position.set(cx, 0.52, 0.42);
      root.add(claw);
      parts.wings.push(claw);
    });
    return { mesh: root, parts };
  }

  // 6. BUGS (Butterfly, Bee, Ladybug, Ant, Snail)
  if (entry.category === 'bug') {
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.45, 8, 12), darkMat);
    body.rotation.x = Math.PI / 2;
    body.position.y = 0.42;
    body.castShadow = true;
    root.add(body);
    addCuteEyes(root, 0.1, 0.48, 0.36, 0.05);
    [-1, 1].forEach((side) => {
      const piv = new THREE.Group();
      piv.position.set(side * 0.16, 0.48, 0);
      const w1 = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 10), mainMat);
      w1.scale.set(1.1, 0.12, 0.85);
      w1.position.set(side * 0.32, 0, 0.08);
      piv.add(w1);
      root.add(piv);
      parts.wings.push(piv);
    });
    return { mesh: root, parts };
  }

  // 7. LAND MAMMALS, DINOS, REPTILES, UNICORN (Articulated 3D Quadrupeds!)
  const isPanda = baseId === 'panda';
  const isRabbit = baseId === 'rabbit';
  const isLion = baseId === 'lion';
  const isElephant = baseId === 'elephant';
  const isGiraffe = baseId === 'giraffe';
  const isUnicorn = baseId === 'unicorn';
  const isDino = entry.category === 'dino';

  const bodyMat = isPanda || isUnicorn || isRabbit ? whiteMat : mainMat;
  const scale = isElephant || isDino ? 1.25 : 1.0;

  // Body
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.42 * scale, 0.58 * scale, 10, 16), bodyMat);
  body.rotation.x = Math.PI / 2;
  body.position.set(0, 0.62 * scale, 0);
  body.castShadow = true;
  root.add(body);

  // Head (+ long neck for Giraffe / Dino)
  const headY = isGiraffe ? 1.85 : isDino ? 1.35 : 0.98 * scale;
  const headZ = isGiraffe ? 0.56 : 0.62 * scale;
  if (isGiraffe || isDino) {
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.26, isGiraffe ? 1.15 : 0.6, 12), bodyMat);
    neck.position.set(0, isGiraffe ? 1.28 : 1.02, 0.48);
    neck.rotation.x = 0.25;
    neck.castShadow = true;
    root.add(neck);
  }

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.38 * scale, 16, 14), bodyMat);
  head.position.set(0, headY, headZ);
  head.castShadow = true;
  root.add(head);
  parts.head = head;

  // Snout & Cute Nose
  const snout = new THREE.Mesh(new THREE.SphereGeometry(0.18 * scale, 12, 10), isPanda ? whiteMat : makeMat('#FDE68A'));
  snout.scale.set(1.15, 0.85, 0.9);
  snout.position.set(0, headY - 0.08 * scale, headZ + 0.34 * scale);
  root.add(snout);

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.075 * scale, 10, 10), isRabbit ? pinkMat : darkMat);
  nose.position.set(0, headY - 0.02 * scale, headZ + 0.48 * scale);
  root.add(nose);

  // Panda eye patches
  if (isPanda) {
    [-0.15, 0.15].forEach((ex) => {
      const patch = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), darkMat);
      patch.scale.set(1.1, 1.3, 0.5);
      patch.position.set(ex, headY + 0.07, headZ + 0.31);
      root.add(patch);
    });
  }
  addCuteEyes(root, 0.15 * scale, headY + 0.08 * scale, headZ + 0.33 * scale, 0.065 * scale);

  // Species-specific signature 3D traits!
  if (isRabbit) {
    // Tall adorable 3D bunny ears!
    [-0.15, 0.15].forEach((ex) => {
      const ear = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.42, 6, 10), whiteMat);
      ear.position.set(ex, headY + 0.52, headZ - 0.04);
      ear.rotation.z = ex < 0 ? 0.14 : -0.14;
      ear.castShadow = true;
      root.add(ear);
      const inner = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.3, 6, 8), pinkMat);
      inner.position.set(ex, headY + 0.5, headZ + 0.02);
      inner.rotation.z = ear.rotation.z;
      root.add(inner);
    });
  } else if (isElephant) {
    // Huge flapping ears + curved 3D trunk!
    [-0.55, 0.55].forEach((ex) => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 10), bodyMat);
      ear.scale.set(0.35, 1.0, 0.9);
      ear.position.set(ex, headY, headZ - 0.08);
      root.add(ear);
      parts.wings.push(ear);
    });
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.06, 0.72, 10), bodyMat);
    trunk.position.set(0, headY - 0.34, headZ + 0.56);
    trunk.rotation.x = -0.35;
    root.add(trunk);
  } else if (isLion) {
    // Fluffy 3D golden mane ring!
    const mane = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.18, 10, 16), makeMat('#D97706'));
    mane.position.set(0, headY, headZ - 0.05);
    mane.castShadow = true;
    root.add(mane);
  } else if (isUnicorn) {
    // Glowing golden horn + pink mane!
    const horn = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.46, 10), makeMat('#FFD166'));
    horn.position.set(0, headY + 0.48, headZ + 0.12);
    horn.rotation.x = 0.25;
    root.add(horn);
    const mane = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.38, 0.34), pinkMat);
    mane.position.set(0, headY + 0.12, headZ - 0.26);
    root.add(mane);
  } else {
    // Cute round or pointy ears (Bear, Panda, Cat, Dog, Tiger, Fox, etc.)
    const earMat = isPanda ? darkMat : bodyMat;
    const isPointy = ['cat', 'fox', 'wolf', 'tiger', 'dog'].includes(baseId);
    [-0.24 * scale, 0.24 * scale].forEach((ex) => {
      const ear = isPointy
        ? new THREE.Mesh(new THREE.ConeGeometry(0.13 * scale, 0.28 * scale, 8), earMat)
        : new THREE.Mesh(new THREE.SphereGeometry(0.15 * scale, 12, 10), earMat);
      ear.position.set(ex, headY + 0.32 * scale, headZ - 0.04);
      ear.castShadow = true;
      root.add(ear);
    });
  }

  // 4 Articulated Walking Legs!
  const legMat = isPanda ? darkMat : bodyMat;
  const legH = isGiraffe ? 0.85 : 0.45 * scale;
  const legGeo = new THREE.CapsuleGeometry(0.11 * scale, legH * 0.55, 6, 10);
  [[-0.24 * scale, 0.34 * scale], [0.24 * scale, 0.34 * scale], [-0.24 * scale, -0.32 * scale], [0.24 * scale, -0.32 * scale]].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(legGeo, legMat);
    leg.position.set(lx, legH * 0.45, lz);
    leg.castShadow = true;
    root.add(leg);
    parts.legs.push(leg);
  });

  // Cute Wagging 3D Tail!
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0.66 * scale, -0.58 * scale);
  const tail = isRabbit
    ? new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 10), whiteMat)
    : new THREE.Mesh(new THREE.CapsuleGeometry(0.08 * scale, 0.36 * scale, 6, 8), bodyMat);
  if (!isRabbit) {
    tail.rotation.x = -0.7;
    tail.position.set(0, 0.1, -0.18);
  }
  tailPivot.add(tail);
  root.add(tailPivot);
  parts.tail = tailPivot;

  return { mesh: root, parts };
}

// --- Actor Wrapper & Animation ---
function createCreatureActor3D(entry, idx, total, isOcean) {
  const group = new THREE.Group();

  let activity = 'roam';
  if (isOcean) {
    activity = entry.category === 'shell' ? 'scuttle' : 'swim';
  } else {
    if (entry.category === 'bird' || entry.id === 'phoenix') activity = 'fly';
    else if (entry.category === 'bug') activity = 'flutter';
    else activity = 'roam';
  }

  const { mesh, parts } = buildSculpted3DAnimal(entry, isOcean);
  const rarityScale = entry.rarity === 3 ? 1.15 : 0.98;
  mesh.scale.setScalar(rarityScale);
  group.add(mesh);

  // Invisible generous hit-sphere so 2.5yo toddlers can easily tap any 3D animal!
  const hitMesh = new THREE.Mesh(
    new THREE.SphereGeometry(1.15, 8, 8),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitMesh.position.y = 0.85;
  group.add(hitMesh);

  const angle = (idx / Math.max(1, total)) * Math.PI * 2 + Math.random() * 0.5;
  const radius = 2.1 + (idx % 4) * 1.45 + Math.random() * 0.7;
  const baseY =
    activity === 'fly' ? 4.3 + (idx % 3) * 0.9 :
    activity === 'flutter' ? 1.4 + (idx % 2) * 0.5 :
    activity === 'swim' ? 2.1 + (idx % 4) * 1.1 :
    0.02;

  group.position.set(Math.cos(angle) * radius, baseY, Math.sin(angle) * radius);

  const actor = {
    entry,
    group,
    mesh,
    parts,
    hitMesh,
    activity,
    baseY,
    orbitAngle: angle,
    orbitRadius: radius,
    orbitSpeed: (0.28 + Math.random() * 0.24) * (idx % 2 === 0 ? 1 : -1),
    phase: Math.random() * Math.PI * 2,
    targetX: group.position.x,
    targetZ: group.position.z,
    pauseTimer: Math.random() * 1.8,
    jumpBoost: 0
  };
  hitMesh.userData.actor = actor;
  return actor;
}

function updateCreatureActor3D(a, dt, tSec) {
  let extraJump = 0;
  if (a.jumpBoost > 0) {
    a.jumpBoost = Math.max(0, a.jumpBoost - dt * 1.7);
    extraJump = Math.sin(a.jumpBoost * Math.PI) * 2.0;
    a.mesh.rotation.y = (1 - a.jumpBoost) * Math.PI * 2;
  } else {
    a.mesh.rotation.y = 0;
  }

  // Animate 3D wings, tails, tentacles
  if (a.parts.wings.length === 2) {
    const flapSpeed = a.activity === 'fly' || a.activity === 'flutter' ? 11 : 4;
    const flapAmp = a.activity === 'fly' || a.activity === 'flutter' ? 0.65 : 0.25;
    const wAng = Math.sin(tSec * flapSpeed + a.phase) * flapAmp;
    a.parts.wings[0].rotation.z = wAng;
    a.parts.wings[1].rotation.z = -wAng;
  }
  if (a.parts.tail) {
    const tailSpeed = a.activity === 'swim' ? 7 : 5;
    a.parts.tail.rotation.y = Math.sin(tSec * tailSpeed + a.phase) * 0.35;
  }
  if (a.parts.tentacles.length > 0) {
    a.parts.tentacles.forEach((tent, i) => {
      tent.rotation.y = Math.sin(tSec * 3.5 + a.phase + i) * 0.25;
    });
  }

  let isMoving = false;
  if (a.activity === 'fly' || a.activity === 'swim') {
    isMoving = true;
    const prevX = a.group.position.x;
    const prevZ = a.group.position.z;
    a.orbitAngle += dt * a.orbitSpeed;
    const nx = Math.cos(a.orbitAngle) * a.orbitRadius;
    const nz = Math.sin(a.orbitAngle) * a.orbitRadius;
    a.group.position.x = nx;
    a.group.position.z = nz;
    a.group.rotation.y = Math.atan2(nx - prevX, nz - prevZ);
    a.group.position.y = a.baseY + Math.sin(tSec * 2.8 + a.phase) * 0.35 + extraJump;
  } else if (a.activity === 'flutter') {
    isMoving = true;
    const prevX = a.group.position.x;
    const prevZ = a.group.position.z;
    a.orbitAngle += dt * a.orbitSpeed * 1.5;
    const nx = Math.cos(a.orbitAngle) * a.orbitRadius + Math.sin(tSec * 3 + a.phase) * 0.35;
    const nz = Math.sin(a.orbitAngle) * a.orbitRadius + Math.cos(tSec * 2.5 + a.phase) * 0.35;
    a.group.position.x = nx;
    a.group.position.z = nz;
    a.group.rotation.y = Math.atan2(nx - prevX, nz - prevZ);
    a.group.position.y = a.baseY + Math.sin(tSec * 5 + a.phase) * 0.28 + extraJump;
  } else {
    if (a.pauseTimer > 0) {
      a.pauseTimer -= dt;
      a.group.position.y = a.baseY + extraJump;
    } else {
      const dx = a.targetX - a.group.position.x;
      const dz = a.targetZ - a.group.position.z;
      const dist = Math.hypot(dx, dz);
      if (dist < 0.25) {
        const newA = Math.random() * Math.PI * 2;
        const newR = 1.2 + Math.random() * 5.6;
        a.targetX = Math.cos(newA) * newR;
        a.targetZ = Math.sin(newA) * newR;
        a.pauseTimer = 1.1 + Math.random() * 2.2;
      } else {
        isMoving = true;
        const speed = a.activity === 'scuttle' ? 1.1 : 1.5;
        a.group.position.x += (dx / dist) * speed * dt;
        a.group.position.z += (dz / dist) * speed * dt;
        // Face walking direction smoothly!
        const targetRot = Math.atan2(dx, dz);
        a.group.rotation.y = targetRot;
        const hop = Math.abs(Math.sin(tSec * 7.5 + a.phase)) * (a.activity === 'scuttle' ? 0.1 : 0.26);
        a.group.position.y = a.baseY + hop + extraJump;
      }
    }
  }

  // Swing walking legs when moving!
  if (a.parts.legs.length >= 2) {
    const swing = isMoving ? Math.sin(tSec * 9 + a.phase) * 0.45 : 0;
    a.parts.legs.forEach((leg, i) => {
      leg.rotation.x = i % 2 === 0 ? swing : -swing;
    });
  }
}

// ============================================================
// Forest & Ocean 3D Biome Environments
// ============================================================
function buildForestBiome(scene, animatedProps) {
  const grass = new THREE.Mesh(
    new THREE.CylinderGeometry(10.5, 9.6, 1.4, 48),
    new THREE.MeshStandardMaterial({ color: 0x7dd957, roughness: 0.85 })
  );
  grass.position.y = -0.7;
  grass.receiveShadow = true;
  scene.add(grass);

  const earth = new THREE.Mesh(
    new THREE.CylinderGeometry(9.5, 4.2, 3.2, 32),
    new THREE.MeshStandardMaterial({ color: 0xb07d4f, roughness: 0.95 })
  );
  earth.position.y = -2.9;
  scene.add(earth);

  const hillMat = new THREE.MeshStandardMaterial({ color: 0x65c947, roughness: 0.85 });
  [[-4.8, -0.5, -4.4, 3.4, 1.3], [5.2, -0.5, -3.5, 3.1, 1.2], [0.5, -0.6, -6.2, 4.0, 1.5]].forEach(([x, y, z, r, sy]) => {
    const hill = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), hillMat);
    hill.scale.set(1, sy / r, 1);
    hill.position.set(x, y, z);
    hill.receiveShadow = true;
    scene.add(hill);
  });

  const pond = new THREE.Mesh(
    new THREE.CylinderGeometry(2.5, 2.5, 0.08, 32),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.15, metalness: 0.15 })
  );
  pond.position.set(3.4, 0.02, 2.8);
  pond.receiveShadow = true;
  scene.add(pond);

  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x8d5b34, roughness: 0.9 });
  const leafColors = [0x22c55e, 0x16a34a, 0x4ade80, 0x15803d];
  [[-7.5, -3.2], [-6.2, -6.0], [-2.5, -7.8], [2.4, -8.0], [6.6, -5.8], [8.2, -1.6], [7.8, 3.4], [-8.0, 2.6], [-5.4, 6.8]].forEach(([x, z], i) => {
    const tree = new THREE.Group();
    tree.position.set(x, 0, z);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 1.6, 10), trunkMat);
    trunk.position.y = 0.8;
    trunk.castShadow = true;
    tree.add(trunk);

    const lMat = new THREE.MeshStandardMaterial({ color: leafColors[i % leafColors.length], roughness: 0.75 });
    if (i % 2 === 0) {
      const c1 = new THREE.Mesh(new THREE.SphereGeometry(1.15, 16, 12), lMat);
      c1.position.y = 2.2;
      c1.castShadow = true;
      const c2 = new THREE.Mesh(new THREE.SphereGeometry(0.8, 14, 10), lMat);
      c2.position.set(0.65, 1.85, 0.35);
      tree.add(c1, c2);
    } else {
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

  const flowerColors = [0xff6b8b, 0xffd166, 0xffffff, 0xc084fc];
  const flowerGeo = new THREE.SphereGeometry(0.18, 8, 8);
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2 + (i % 3) * 0.2;
    const r = 3.0 + (i % 5) * 1.4;
    const fl = new THREE.Mesh(flowerGeo, new THREE.MeshStandardMaterial({ color: flowerColors[i % flowerColors.length], roughness: 0.6 }));
    fl.position.set(Math.cos(a) * r, 0.14, Math.sin(a) * r);
    scene.add(fl);
  }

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
  const sand = new THREE.Mesh(
    new THREE.CylinderGeometry(11.2, 10.2, 1.4, 48),
    new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.9 })
  );
  sand.position.y = -0.7;
  sand.receiveShadow = true;
  scene.add(sand);

  const surf = new THREE.Mesh(
    new THREE.CircleGeometry(18, 32),
    new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.28, side: THREE.DoubleSide })
  );
  surf.rotation.x = Math.PI / 2;
  surf.position.y = 9.2;
  scene.add(surf);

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

  const bubbleGeo = new THREE.SphereGeometry(0.16, 10, 10);
  const bubbleMat = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.55, roughness: 0.1 });
  for (let i = 0; i < 42; i++) {
    const b = new THREE.Mesh(bubbleGeo, bubbleMat);
    const a = Math.random() * Math.PI * 2;
    const r = Math.random() * 8.5;
    b.position.set(Math.cos(a) * r, Math.random() * 9, Math.sin(a) * r);
    b.scale.setScalar(0.5 + Math.random() * 1.1);
    b.userData = { speed: 0.7 + Math.random() * 0.9, phase: Math.random() * Math.PI * 2 };
    scene.add(b);
    bubbles.push(b);
  }
}
