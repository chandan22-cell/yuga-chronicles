import * as THREE from "https://esm.sh/three@0.170.0";
import { EffectComposer } from "https://esm.sh/three@0.170.0/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "https://esm.sh/three@0.170.0/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "https://esm.sh/three@0.170.0/examples/jsm/postprocessing/UnrealBloomPass.js";
import { Sky } from "https://esm.sh/three@0.170.0/examples/jsm/objects/Sky.js";
import { YUGAS, createInitialState, switchYugaState, castAstraState, getChronicleObjectives } from "./gameState.js";
import { DHARMA_CHAPTERS, applyDharmaChoice } from "./dharmaStories.js";
import { yugaAudio } from "./audio.js";

function terrainHeight(x, z) {
  const riverDist = Math.abs(z + 36);
  const plazaDist = Math.hypot(x + 8, z + 6);
  const flatMask = Math.min(1, Math.max(0, (riverDist - 9) / 10)) * Math.min(1, Math.max(0, (plazaDist - 18) / 14));
  const h = Math.sin(x * 0.045) * Math.cos(z * 0.045) * 2.4 + Math.sin(x * 0.11 + z * 0.08) * 0.65;
  return h * flatMask;
}

function makeCanvasTexture(size, drawFn, repeat = 1) {
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");
  drawFn(ctx, size);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createWarriorMesh(tunicHex, capeHex, isBoss = false, isHero = false) {
  const g = new THREE.Group();
  const scale = isBoss ? 1.85 : 1.05;

  const legGeo = new THREE.CapsuleGeometry(0.13, 0.44, 4, 8);
  const legMat = new THREE.MeshStandardMaterial({ color: 0x352c26, roughness: 0.75 });
  const legL = new THREE.Mesh(legGeo, legMat);
  legL.position.set(-0.16, 0.36, 0);
  const legR = new THREE.Mesh(legGeo, legMat);
  legR.position.set(0.16, 0.36, 0);
  g.add(legL, legR);

  const torsoGroup = new THREE.Group();
  torsoGroup.position.y = 0.78;
  g.add(torsoGroup);

  const torso = new THREE.Mesh(
    new THREE.CylinderGeometry(0.29, 0.24, 0.84, 12),
    new THREE.MeshStandardMaterial({ color: tunicHex, roughness: 0.45, metalness: 0.18 })
  );
  torso.position.y = 0.28;
  torso.castShadow = true;
  torsoGroup.add(torso);

  const sash = new THREE.Mesh(
    new THREE.BoxGeometry(0.6, 0.18, 0.38),
    new THREE.MeshStandardMaterial({ color: capeHex, roughness: 0.4, metalness: 0.25 })
  );
  sash.position.y = -0.02;
  torsoGroup.add(sash);

  const cape = new THREE.Mesh(
    new THREE.PlaneGeometry(0.62, 1.05, 4, 6),
    new THREE.MeshStandardMaterial({ color: capeHex, side: THREE.DoubleSide, roughness: 0.55 })
  );
  cape.position.set(0, 0.05, -0.26);
  cape.rotation.x = 0.22;
  torsoGroup.add(cape);

  const armGeo = new THREE.CapsuleGeometry(0.09, 0.42, 4, 8);
  const armMat = new THREE.MeshStandardMaterial({ color: isBoss ? 0x7c3345 : 0xe0b088, roughness: 0.55 });
  const armL = new THREE.Group();
  armL.position.set(-0.34, 0.58, 0);
  const armLMesh = new THREE.Mesh(armGeo, armMat);
  armLMesh.position.y = -0.22;
  armL.add(armLMesh);

  const armR = new THREE.Group();
  armR.position.set(0.34, 0.58, 0);
  const armRMesh = new THREE.Mesh(armGeo, armMat);
  armRMesh.position.y = -0.22;
  armR.add(armRMesh);

  const bow = new THREE.Mesh(
    new THREE.TorusGeometry(0.52, 0.036, 8, 20, Math.PI * 1.18),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.55, roughness: 0.25 })
  );
  bow.position.set(0.05, -0.25, 0.28);
  bow.rotation.y = Math.PI / 2;
  bow.rotation.z = -0.35;
  armR.add(bow);
  torsoGroup.add(armL, armR);

  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.23, 14, 14),
    new THREE.MeshStandardMaterial({ color: isBoss ? 0x7c3345 : 0xe0b088, roughness: 0.55 })
  );
  head.position.y = 0.92;
  head.castShadow = true;
  torsoGroup.add(head);

  const crown = new THREE.Mesh(
    new THREE.ConeGeometry(isBoss ? 0.25 : 0.19, isBoss ? 0.44 : 0.36, 8),
    new THREE.MeshStandardMaterial({ color: isBoss ? 0xdc2626 : 0xfacc15, metalness: 0.6, roughness: 0.28 })
  );
  crown.position.y = isBoss ? 1.24 : 1.2;
  torsoGroup.add(crown);

  let halo = null;
  if (isHero || isBoss) {
    halo = new THREE.Mesh(
      new THREE.TorusGeometry(isBoss ? 0.72 : 0.48, 0.025, 8, 32),
      new THREE.MeshBasicMaterial({ color: isBoss ? 0xff2a2a : 0xfde047, transparent: true, opacity: isBoss ? 0.7 : 0.45 })
    );
    halo.position.set(0, 0.9, -0.24);
    torsoGroup.add(halo);
  }

  g.scale.setScalar(scale);
  g.userData = { legL, legR, torsoGroup, cape, armL, armR, halo, walkPhase: 0, actionTimer: 0 };
  return g;
}

function createRathaMesh(bannerColorHex) {
  const ratha = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(2.15, 0.95, 2.75),
    new THREE.MeshStandardMaterial({ color: 0xd49b35, metalness: 0.4, roughness: 0.38 })
  );
  body.position.y = 1.1;
  body.castShadow = true;
  ratha.add(body);

  const canopy = new THREE.Mesh(
    new THREE.ConeGeometry(1.6, 1.15, 4),
    new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.55 })
  );
  canopy.position.y = 2.95;
  canopy.rotation.y = Math.PI / 4;
  ratha.add(canopy);

  for (const [px, pz] of [[-0.85, -1.05], [0.85, -1.05], [-0.85, 1.05], [0.85, 1.05]]) {
    const pillar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.06, 1.45, 8),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.5, roughness: 0.28 })
    );
    pillar.position.set(px, 2.05, pz);
    ratha.add(pillar);
  }

  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.04, 0.04, 2.5, 8),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.55, roughness: 0.28 })
  );
  pole.position.set(0, 4.15, -0.7);
  ratha.add(pole);

  const banner = new THREE.Mesh(
    new THREE.PlaneGeometry(1.1, 0.68, 8, 2),
    new THREE.MeshStandardMaterial({ color: bannerColorHex, side: THREE.DoubleSide, roughness: 0.5 })
  );
  banner.position.set(0.55, 5.0, -0.7);
  ratha.add(banner);

  const wheels = [];
  for (const wx of [-1.2, 1.2]) {
    const wheel = new THREE.Mesh(
      new THREE.TorusGeometry(0.68, 0.09, 8, 20),
      new THREE.MeshStandardMaterial({ color: 0xa16e1b, metalness: 0.45, roughness: 0.35 })
    );
    wheel.rotation.y = Math.PI / 2;
    wheel.position.set(wx, 0.68, 0);
    for (let s = 0; s < 4; s++) {
      const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.32, 6), new THREE.MeshStandardMaterial({ color: 0x7c522d }));
      spoke.rotation.z = (s * Math.PI) / 4;
      wheel.add(spoke);
    }
    wheels.push(wheel);
    ratha.add(wheel);
  }

  const horses = [];
  for (const hx of [-0.62, 0.62]) {
    const horse = new THREE.Group();
    const hMat = new THREE.MeshStandardMaterial({ color: 0xf8f4ec, roughness: 0.5 });
    const hBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.3, 0.95, 4, 8), hMat);
    hBody.rotation.x = Math.PI / 2;
    hBody.position.y = 1.08;
    const hNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 0.68, 8), hMat);
    hNeck.position.set(0, 1.5, 0.55);
    hNeck.rotation.x = 0.45;
    const hHead = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.24, 0.45), hMat);
    hHead.position.set(0, 1.75, 0.84);
    const hLegs = [];
    for (const [lx, lz] of [[-0.16, 0.42], [0.16, 0.42], [-0.16, -0.42], [0.16, -0.42]]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.82, 6), hMat);
      leg.position.set(lx, 0.48, lz);
      horse.add(leg);
      hLegs.push(leg);
    }
    horse.add(hBody, hNeck, hHead);
    horse.position.set(hx, 0, 2.4);
    horse.userData = { hLegs };
    horses.push(horse);
    ratha.add(horse);
  }

  ratha.userData = { wheels, banner, horses, gallopPhase: 0 };
  return ratha;
}

export function mountYugaWorld(container, hudRefs) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.74;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(58, window.innerWidth / window.innerHeight, 0.1, 480);

  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 0.16, 0.3, 0.95);
  composer.addPass(bloom);

  const sky = new Sky();
  sky.scale.setScalar(420);
  scene.add(sky);
  const pmrem = new THREE.PMREMGenerator(renderer);

  const hemiLight = new THREE.HemisphereLight(0xfff5e4, 0x3b4d38, 1.15);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xfff3d6, 2.1);
  sunLight.position.set(45, 65, 45);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.near = 5;
  sunLight.shadow.camera.far = 190;
  sunLight.shadow.camera.left = -70;
  sunLight.shadow.camera.right = 70;
  sunLight.shadow.camera.top = 70;
  sunLight.shadow.camera.bottom = -70;
  scene.add(sunLight);

  const groundTex = makeCanvasTexture(256, (ctx, s) => {
    ctx.fillStyle = "#e6eee0";
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 900; i++) {
      ctx.fillStyle = i % 2 === 0 ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.08)";
      ctx.fillRect(Math.random() * s, Math.random() * s, 5, 5);
    }
  }, 28);

  const groundGeo = new THREE.PlaneGeometry(240, 240, 64, 64);
  groundGeo.rotateX(-Math.PI / 2);
  const posAttr = groundGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) posAttr.setY(i, terrainHeight(posAttr.getX(i), posAttr.getZ(i)));
  groundGeo.computeVertexNormals();
  const groundMat = new THREE.MeshStandardMaterial({ map: groundTex, roughness: 0.86 });
  const ground = new THREE.Mesh(groundGeo, groundMat);
  ground.receiveShadow = true;
  scene.add(ground);

  const riverGeo = new THREE.PlaneGeometry(240, 14, 48, 8);
  riverGeo.rotateX(-Math.PI / 2);
  const river = new THREE.Mesh(riverGeo, new THREE.MeshStandardMaterial({ color: 0x1e88a8, roughness: 0.12, metalness: 0.68 }));
  river.position.set(0, 0.08, -36);
  scene.add(river);

  const lotuses = [];
  for (let i = 0; i < 16; i++) {
    const lotus = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.25, 6), new THREE.MeshStandardMaterial({ color: 0xf472b6, emissive: 0x831843, emissiveIntensity: 0.35 }));
    lotus.position.set(-40 + i * 5.2, 0.16, -36 + Math.sin(i * 1.7) * 4);
    lotus.rotation.x = Math.PI;
    scene.add(lotus);
    lotuses.push(lotus);
  }

  const stoneMat = new THREE.MeshStandardMaterial({ color: 0xdcc7a3, roughness: 0.72 });
  const mandapa = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(15, 0.9, 15), stoneMat);
  base.position.y = 0.45;
  base.receiveShadow = true;
  mandapa.add(base);
  const roof1 = new THREE.Mesh(new THREE.ConeGeometry(11.5, 3.2, 4), new THREE.MeshStandardMaterial({ color: 0xc9a370, roughness: 0.6 }));
  roof1.position.y = 6.8;
  roof1.rotation.y = Math.PI / 4;
  const roof2 = new THREE.Mesh(new THREE.ConeGeometry(6.8, 3.2, 4), new THREE.MeshStandardMaterial({ color: 0xd4a364, roughness: 0.55 }));
  roof2.position.y = 9.4;
  roof2.rotation.y = Math.PI / 4;
  const kalasha = new THREE.Mesh(new THREE.SphereGeometry(0.45, 10, 10), new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.7, roughness: 0.2 }));
  kalasha.position.y = 11.2;
  mandapa.add(roof1, roof2, kalasha);
  for (const [px, pz] of [[-5.6, -5.6], [5.6, -5.6], [-5.6, 5.6], [5.6, 5.6], [0, -5.6], [0, 5.6]]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.5, 4.8, 10), stoneMat);
    col.position.set(px, 3.3, pz);
    col.castShadow = true;
    mandapa.add(col);
  }
  const diyaLight = new THREE.PointLight(0xffaa33, 2.0, 22);
  diyaLight.position.set(0, 2.4, 9.5);
  mandapa.add(diyaLight);
  mandapa.position.set(-20, 0, -14);
  scene.add(mandapa);

  for (let i = 0; i < 20; i++) {
    const angle = (i / 20) * Math.PI * 2;
    const dist = 94 + (i % 3) * 14;
    const h = 25 + (i % 4) * 10;
    const r = 18 + (i % 3) * 6;
    const peak = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7), new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? 0x3b4d47 : 0x4b5952, roughness: 0.92 }));
    peak.position.set(Math.cos(angle) * dist, h / 2 - 2, Math.sin(angle) * dist);
    scene.add(peak);
  }

  const trees = [];
  for (let i = 0; i < 28; i++) {
    const ang = (i * 2.39996) % (Math.PI * 2);
    const rad = 26 + ((i * 7) % 45);
    const tx = Math.cos(ang) * rad;
    const tz = Math.sin(ang) * rad;
    if (Math.abs(tz + 36) < 11) continue;
    const tree = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.42, 3.2, 6), new THREE.MeshStandardMaterial({ color: 0x5c4028, roughness: 0.85 }));
    trunk.position.y = 1.6;
    const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(2.0, 1), new THREE.MeshStandardMaterial({ color: 0x346b30, roughness: 0.8 }));
    crown.position.y = 4.0;
    tree.add(trunk, crown);
    tree.position.set(tx, terrainHeight(tx, tz), tz);
    scene.add(tree);
    trees.push(tree);
  }

  let state = createInitialState("treta");
  let chapterIdx = { treta: 0, dvapara: 0 };
  let playerMesh = null;
  let companionMesh = null;
  let rathaMesh = null;
  let bossMesh = null;
  let bossTelegraphRing = null;
  let enemies = [];
  let projectiles = [];
  let enemyProjectiles = [];
  let particles = [];
  let shockwaves = [];

  const keys = {};
  let yaw = 0;
  let pitch = 0.28;
  let dragging = false;
  let bossAttackTimer = 2.4;
  let bossTelegraphTimer = 0;
  let screenShake = 0;

  function showToast(msg) {
    if (!hudRefs.toast) return;
    hudRefs.toast.textContent = msg;
    hudRefs.toast.classList.add("visible");
    clearTimeout(hudRefs._toastTimer);
    hudRefs._toastTimer = setTimeout(() => hudRefs.toast.classList.remove("visible"), 3800);
  }

  function openDharmaChapter() {
    const list = DHARMA_CHAPTERS[state.yugaId];
    const idx = chapterIdx[state.yugaId] % list.length;
    const ch = list[idx];

    hudRefs.dharmaChapterTitle.textContent = ch.title;
    hudRefs.dharmaSpeaker.textContent = `Council with ${ch.speaker}`;
    hudRefs.dharmaText.textContent = ch.dilemma;
    hudRefs.dharmaWisdom.style.display = "none";
    hudRefs.dharmaChoices.innerHTML = "";

    ch.choices.forEach((choice) => {
      const btn = document.createElement("button");
      btn.className = "choice-btn";
      btn.textContent = choice.label;
      btn.addEventListener("click", () => {
        state = applyDharmaChoice(state, choice);
        state.talkedToCompanion = true;
        chapterIdx[state.yugaId] = (idx + 1) % list.length;
        hudRefs.dharmaWisdom.textContent = choice.wisdom;
        hudRefs.dharmaWisdom.style.display = "block";
        Array.from(hudRefs.dharmaChoices.children).forEach((b) => (b.disabled = true));
        yugaAudio.playShankha();
        syncHud();
      });
      hudRefs.dharmaChoices.appendChild(btn);
    });

    hudRefs.dharmaModal.classList.add("open");
  }

  hudRefs.dharmaBtn.addEventListener("click", openDharmaChapter);
  hudRefs.dharmaCloseBtn.addEventListener("click", () => hudRefs.dharmaModal.classList.remove("open"));

  function spawnShockwave(pos, colorHex, maxScale = 8) {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.6, 1.0, 28),
      new THREE.MeshBasicMaterial({ color: colorHex, side: THREE.DoubleSide, transparent: true, opacity: 0.9 })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(pos.x, terrainHeight(pos.x, pos.z) + 0.2, pos.z);
    ring.userData = { life: 0.45, maxScale };
    scene.add(ring);
    shockwaves.push(ring);
  }

  function spawnParticles(pos, colorHex, count = 14) {
    for (let i = 0; i < count; i++) {
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.16, 6, 6), new THREE.MeshBasicMaterial({ color: colorHex }));
      p.position.copy(pos);
      p.userData = { vel: new THREE.Vector3((Math.random() - 0.5) * 10, Math.random() * 7 + 2, (Math.random() - 0.5) * 10), life: 0.65 };
      scene.add(p);
      particles.push(p);
    }
  }

  function buildWorldForYuga() {
    [playerMesh, companionMesh, rathaMesh, bossMesh, bossTelegraphRing].forEach((m) => m && scene.remove(m));
    enemies.forEach((e) => scene.remove(e.mesh));
    projectiles.forEach((p) => scene.remove(p.mesh));
    enemyProjectiles.forEach((p) => scene.remove(p.mesh));
    enemies = [];
    projectiles = [];
    enemyProjectiles = [];

    const yuga = YUGAS[state.yugaId];
    scene.fog = new THREE.FogExp2(yuga.fogHex, 0.0055);
    groundMat.color.setHex(state.yugaId === "treta" ? 0x45733c : 0x6e563e);

    const skyUniforms = sky.material.uniforms;
    skyUniforms["turbidity"].value = state.yugaId === "treta" ? 5.5 : 8.5;
    skyUniforms["rayleigh"].value = state.yugaId === "treta" ? 1.4 : 2.2;
    const sunVec = new THREE.Vector3(0.55, state.yugaId === "treta" ? 0.65 : 0.42, 0.55).normalize();
    skyUniforms["sunPosition"].value.copy(sunVec);
    sunLight.position.copy(sunVec).multiplyScalar(85);
    scene.environment = pmrem.fromScene(sky).texture;

    playerMesh = createWarriorMesh(yuga.heroTunic, yuga.heroCape, false, true);
    playerMesh.position.set(0, terrainHeight(0, 12), 12);
    scene.add(playerMesh);

    companionMesh = createWarriorMesh(0xc93b3b, 0xf3c64f, false, false);
    companionMesh.position.set(-7.5, terrainHeight(-7.5, -2), -2);
    scene.add(companionMesh);

    rathaMesh = createRathaMesh(yuga.bannerColor);
    rathaMesh.position.set(7.2, terrainHeight(7.2, 6), 6);
    scene.add(rathaMesh);

    const scoutSpots = [[-14, -22], [14, -20], [0, -28]];
    scoutSpots.forEach(([sx, sz], idx) => {
      const m = createWarriorMesh(0x7f1d1d, 0x3a322c, false, false);
      m.position.set(sx, terrainHeight(sx, sz), sz);
      scene.add(m);
      enemies.push({ id: idx, mesh: m, hp: 70, maxHp: 70 });
    });

    bossMesh = createWarriorMesh(0x4c101d, 0xff4d4d, true, false);
    bossMesh.position.set(0, terrainHeight(0, -56), -56);
    scene.add(bossMesh);

    bossTelegraphRing = new THREE.Mesh(
      new THREE.RingGeometry(3.2, 4.0, 32),
      new THREE.MeshBasicMaterial({ color: 0xff3b3b, side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
    );
    bossTelegraphRing.rotation.x = -Math.PI / 2;
    bossTelegraphRing.position.set(0, terrainHeight(0, -56) + 0.2, -56);
    bossTelegraphRing.visible = false;
    scene.add(bossTelegraphRing);

    yugaAudio.playShankha();
    showToast(`${yuga.title} — Press [C] for Dharma Story or [F] near ${yuga.companion}`);
    syncHud();
  }

  function syncHud() {
    const yuga = YUGAS[state.yugaId];
    hudRefs.heroTitle.textContent = `${yuga.hero} · ${yuga.title}`;
    hudRefs.hpVal.textContent = `${Math.ceil(state.hp)}/${state.maxHp}`;
    hudRefs.hpBar.style.width = `${(state.hp / state.maxHp) * 100}%`;
    hudRefs.tapasVal.textContent = `${Math.floor(state.tapas)}/${state.maxTapas}`;
    hudRefs.tapasBar.style.width = `${(state.tapas / state.maxTapas) * 100}%`;
    hudRefs.dharmaVal.textContent = `${state.dharma}/100`;
    hudRefs.dharmaBar.style.width = `${state.dharma}%`;
    hudRefs.defeatedVal.textContent = `Defeated: ${state.defeated}`;

    const objs = getChronicleObjectives(state);
    hudRefs.objectivesList.innerHTML = objs
      .map((o) => `<li class="${o.done ? "done" : ""}">${o.done ? "✔" : "○"} ${o.label}</li>`)
      .join("");

    const showBossBar = !state.bossDefeated && (state.bossAwakened || playerMesh.position.distanceTo(bossMesh.position) < 46);
    hudRefs.bossWrap.style.display = showBossBar ? "block" : "none";
    if (showBossBar) {
      hudRefs.bossName.textContent = yuga.bossName;
      hudRefs.bossHpBar.style.width = `${Math.max(0, (state.bossHp / state.bossMaxHp) * 100)}%`;
      hudRefs.bossHpText.textContent = `${Math.max(0, Math.ceil(state.bossHp))}/${state.bossMaxHp}`;
    }
  }

  function fireArrow(dirVec, colorHex = 0xffe066, damage = 25, radius = 0.22) {
    playerMesh.userData.actionTimer = 0.28;
    const bolt = new THREE.Mesh(new THREE.SphereGeometry(radius, 8, 8), new THREE.MeshBasicMaterial({ color: colorHex }));
    bolt.position.copy(playerMesh.position).add(new THREE.Vector3(0, 1.45, 0));
    scene.add(bolt);
    projectiles.push({ mesh: bolt, vel: dirVec.clone().multiplyScalar(46), damage, life: 1.8 });
  }

  function handleCast(astraId) {
    const res = castAstraState(state, astraId);
    if (!res.ok) {
      showToast("Not enough Tapas!");
      return;
    }
    state = res.state;
    yugaAudio.playAstra(astraId);
    playerMesh.userData.actionTimer = 0.45;
    if (astraId === "varunastra") {
      spawnParticles(playerMesh.position.clone().add(new THREE.Vector3(0, 1.2, 0)), 0x38bdf8, 20);
      spawnShockwave(playerMesh.position, 0x38bdf8, 5.5);
      showToast("Varunastra: +30 Prana restored!");
    } else {
      const forward = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw)).normalize();
      const color = astraId === "brahmastra" ? 0xfef08a : 0xff6b35;
      if (astraId === "brahmastra") screenShake = 0.45;
      fireArrow(forward, color, res.astra.damage, astraId === "brahmastra" ? 0.6 : 0.36);
      showToast(`${res.astra.label} unleashed!`);
    }
    syncHud();
  }

  function damageEnemy(target, dmg, isBoss) {
    if (isBoss) {
      if (state.bossDefeated) return;
      state.bossHp = Math.max(0, state.bossHp - dmg);
      yugaAudio.playHit(true);
      screenShake = 0.25;
      spawnParticles(bossMesh.position.clone().add(new THREE.Vector3(0, 2.2, 0)), 0xff4d4d, 18);
      spawnShockwave(bossMesh.position, 0xff4d4d, 7);
      if (state.bossHp <= 0) {
        state.bossDefeated = true;
        state.defeated += 1;
        state.dharma = Math.min(100, state.dharma + 25);
        bossMesh.visible = false;
        bossTelegraphRing.visible = false;
        screenShake = 0.55;
        spawnShockwave(bossMesh.position, 0xfde047, 15);
        yugaAudio.playShankha();
        showToast(`Victory! ${YUGAS[state.yugaId].bossName} defeated! (+25 Dharma)`);
      }
    } else {
      target.hp -= dmg;
      yugaAudio.playHit(false);
      spawnParticles(target.mesh.position.clone().add(new THREE.Vector3(0, 1.2, 0)), 0xfbbf24, 12);
      if (target.hp <= 0) {
        scene.remove(target.mesh);
        enemies = enemies.filter((e) => e !== target);
        state.defeated += 1;
        state.scoutsDefeated += 1;
        state.dharma = Math.min(100, state.dharma + 10);
        spawnShockwave(target.mesh.position, 0xfbbf24, 4.5);
        if (state.scoutsDefeated >= state.scoutsTotal && !state.bossAwakened) {
          state.bossAwakened = true;
          yugaAudio.playShankha();
          showToast(`${YUGAS[state.yugaId].bossName} awakens across the river!`);
        }
      }
    }
    syncHud();
  }

  window.addEventListener("keydown", (e) => {
    const k = e.key.toLowerCase();
    keys[k] = true;
    if (k === "c") openDharmaChapter();
    if (k === "1") handleCast("agneyastra");
    if (k === "2") handleCast("varunastra");
    if (k === "3") handleCast("brahmastra");
    if (k === "f") {
      if (playerMesh.position.distanceTo(companionMesh.position) < 10) {
        openDharmaChapter();
      } else {
        showToast(`Move closer to ${YUGAS[state.yugaId].companion} [F] or press [C] for Dharma Story.`);
      }
    }
    if (k === "e") {
      if (state.inChariot) {
        state.inChariot = false;
        const dx = rathaMesh.position.x - 2.6;
        const dz = rathaMesh.position.z;
        playerMesh.position.set(dx, terrainHeight(dx, dz), dz);
        yugaAudio.playChariotMount();
      } else if (playerMesh.position.distanceTo(rathaMesh.position) < 8) {
        state.inChariot = true;
        state.rodeChariot = true;
        yugaAudio.playChariotMount();
        showToast(`Mounted ${YUGAS[state.yugaId].chariotName}!`);
        syncHud();
      }
    }
  });
  window.addEventListener("keyup", (e) => (keys[e.key.toLowerCase()] = false));

  renderer.domElement.addEventListener("contextmenu", (e) => e.preventDefault());
  renderer.domElement.addEventListener("mousedown", (e) => {
    if (hudRefs.dharmaModal.classList.contains("open")) return;
    if (e.button === 2) dragging = true;
    else if (e.button === 0) {
      const forward = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw)).normalize();
      yugaAudio.playBowTwang();
      fireArrow(forward, 0xffe066, 26, 0.22);
    }
  });
  window.addEventListener("mouseup", () => (dragging = false));
  window.addEventListener("mousemove", (e) => {
    if (!dragging) return;
    yaw -= e.movementX * 0.0055;
    pitch = Math.max(0.08, Math.min(0.85, pitch + e.movementY * 0.004));
  });

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    composer.setSize(window.innerWidth, window.innerHeight);
  });

  hudRefs.switchBtn.addEventListener("click", () => {
    state = switchYugaState(state);
    buildWorldForYuga();
  });

  if (hudRefs.muteBtn) {
    hudRefs.muteBtn.addEventListener("click", () => {
      const muted = yugaAudio.toggleMute();
      hudRefs.muteBtn.textContent = muted ? "🔇 Muted" : "🔊 SFX";
    });
  }

  function drawMinimap() {
    const ctx = hudRefs.minimapCtx;
    const w = hudRefs.minimap.width;
    const h = hudRefs.minimap.height;
    ctx.fillStyle = "#0b111a";
    ctx.fillRect(0, 0, w, h);
    const toMini = (wx, wz) => [w / 2 + wx * 1.15, h / 2 + wz * 1.15];

    const [, ry] = toMini(0, -36);
    ctx.fillStyle = "#1d4ed8";
    ctx.fillRect(0, ry - 4, w, 8);

    const [rx, rz] = toMini(rathaMesh.position.x, rathaMesh.position.z);
    ctx.fillStyle = "#f59e0b";
    ctx.fillRect(rx - 3, rz - 3, 6, 6);

    const [cx, cz] = toMini(companionMesh.position.x, companionMesh.position.z);
    ctx.fillStyle = "#38bdf8";
    ctx.beginPath();
    ctx.arc(cx, cz, 3.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#ef4444";
    enemies.forEach((e) => {
      const [ex, ez] = toMini(e.mesh.position.x, e.mesh.position.z);
      ctx.beginPath();
      ctx.arc(ex, ez, 3, 0, Math.PI * 2);
      ctx.fill();
    });

    if (!state.bossDefeated) {
      const [bx, bz] = toMini(bossMesh.position.x, bossMesh.position.z);
      ctx.fillStyle = "#fb7185";
      ctx.beginPath();
      ctx.arc(bx, bz, 5, 0, Math.PI * 2);
      ctx.fill();
    }

    const [px, pz] = toMini(playerMesh.position.x, playerMesh.position.z);
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(px, pz, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  buildWorldForYuga();

  let prev = performance.now();
  function animate(now) {
    requestAnimationFrame(animate);
    const dt = Math.min(0.05, (now - prev) / 1000);
    prev = now;
    const t = now * 0.001;

    if (state.tapas < state.maxTapas) state.tapas = Math.min(state.maxTapas, state.tapas + dt * 4.5);

    const rPos = riverGeo.attributes.position;
    for (let i = 0; i < rPos.count; i++) rPos.setY(i, Math.sin(rPos.getX(i) * 0.25 + t * 2.2) * 0.08);
    rPos.needsUpdate = true;
    lotuses.forEach((l, i) => {
      l.position.y = 0.16 + Math.sin(t * 2 + i) * 0.05;
      l.rotation.y += dt * 0.3;
    });
    trees.forEach((tr, i) => (tr.rotation.z = Math.sin(t * 1.1 + i) * 0.025));
    rathaMesh.userData.banner.rotation.y = Math.sin(t * 5) * 0.18;

    if (playerMesh.userData.halo) playerMesh.userData.halo.rotation.z += dt * 1.3;
    if (playerMesh.userData.actionTimer > 0) {
      playerMesh.userData.actionTimer -= dt;
      playerMesh.userData.armR.rotation.x = -1.25;
      playerMesh.userData.armL.rotation.x = -0.7;
    } else {
      playerMesh.userData.armR.rotation.x = Math.sin(t * 2.4) * 0.08;
      playerMesh.userData.armL.rotation.x = -Math.sin(t * 2.4) * 0.08;
    }
    playerMesh.userData.torsoGroup.position.y = 0.78 + Math.sin(t * 2.6) * 0.03;

    const move = new THREE.Vector3();
    const forward = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw));
    const right = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
    if (!hudRefs.dharmaModal.classList.contains("open")) {
      if (keys["w"]) move.add(forward);
      if (keys["s"]) move.sub(forward);
      if (keys["d"]) move.add(right);
      if (keys["a"]) move.sub(right);
    }

    const speed = state.inChariot ? 20 : keys["shift"] ? 13.5 : 8.5;
    const isMoving = move.lengthSq() > 0;
    playerMesh.userData.cape.rotation.x = isMoving ? 0.65 + Math.sin(t * 12) * 0.12 : 0.2 + Math.sin(t * 2.5) * 0.05;

    if (isMoving) {
      move.normalize().multiplyScalar(speed * dt);
      if (state.inChariot) {
        rathaMesh.position.x += move.x;
        rathaMesh.position.z += move.z;
        rathaMesh.position.y = terrainHeight(rathaMesh.position.x, rathaMesh.position.z);
        rathaMesh.rotation.y = Math.atan2(move.x, move.z);
        rathaMesh.userData.wheels.forEach((w) => (w.rotation.x += dt * 7.5));
        rathaMesh.userData.gallopPhase += dt * 14;
        rathaMesh.userData.horses.forEach((h, hi) => {
          h.position.y = Math.abs(Math.sin(rathaMesh.userData.gallopPhase + hi)) * 0.18;
          h.userData.hLegs.forEach((leg, li) => (leg.rotation.x = Math.sin(rathaMesh.userData.gallopPhase + (li < 2 ? 0 : Math.PI)) * 0.6));
        });
        playerMesh.position.copy(rathaMesh.position).add(new THREE.Vector3(0, 0.9, -0.2));
      } else {
        playerMesh.position.x += move.x;
        playerMesh.position.z += move.z;
        playerMesh.position.y = terrainHeight(playerMesh.position.x, playerMesh.position.z);
        playerMesh.rotation.y = Math.atan2(move.x, move.z);
        playerMesh.userData.walkPhase += dt * 11;
        playerMesh.userData.legL.rotation.x = Math.sin(playerMesh.userData.walkPhase) * 0.55;
        playerMesh.userData.legR.rotation.x = -Math.sin(playerMesh.userData.walkPhase) * 0.55;
      }
    }

    for (let i = projectiles.length - 1; i >= 0; i--) {
      const p = projectiles[i];
      p.mesh.position.addScaledVector(p.vel, dt);
      p.life -= dt;
      let hit = false;
      for (const e of enemies) {
        if (p.mesh.position.distanceTo(e.mesh.position.clone().add(new THREE.Vector3(0, 1.1, 0))) < 1.55) {
          damageEnemy(e, p.damage, false);
          hit = true;
          break;
        }
      }
      if (!hit && !state.bossDefeated && p.mesh.position.distanceTo(bossMesh.position.clone().add(new THREE.Vector3(0, 1.8, 0))) < 2.6) {
        damageEnemy(bossMesh, p.damage, true);
        hit = true;
      }
      if (hit || p.life <= 0) {
        scene.remove(p.mesh);
        projectiles.splice(i, 1);
      }
    }

    const distBoss = playerMesh.position.distanceTo(bossMesh.position);
    if (!state.bossDefeated && distBoss < 40) {
      bossMesh.lookAt(playerMesh.position.x, bossMesh.position.y, playerMesh.position.z);
      if (bossTelegraphTimer > 0) {
        bossTelegraphTimer -= dt;
        bossTelegraphRing.visible = true;
        bossTelegraphRing.scale.setScalar(1 + Math.sin(t * 20) * 0.16);
        if (bossTelegraphTimer <= 0) {
          bossTelegraphRing.visible = false;
          const baseAng = Math.atan2(playerMesh.position.x - bossMesh.position.x, playerMesh.position.z - bossMesh.position.z);
          for (const offset of [-0.28, 0, 0.28]) {
            const orb = new THREE.Mesh(new THREE.SphereGeometry(0.36, 8, 8), new THREE.MeshBasicMaterial({ color: 0xff3b3b }));
            orb.position.copy(bossMesh.position).add(new THREE.Vector3(0, 2.0, 0));
            scene.add(orb);
            enemyProjectiles.push({ mesh: orb, vel: new THREE.Vector3(Math.sin(baseAng + offset), 0, Math.cos(baseAng + offset)).multiplyScalar(22), life: 2.5 });
          }
        }
      } else {
        bossAttackTimer -= dt;
        if (bossAttackTimer <= 0) {
          bossTelegraphTimer = 0.85;
          bossAttackTimer = 2.8;
        }
      }
    }

    for (let i = enemyProjectiles.length - 1; i >= 0; i--) {
      const ep = enemyProjectiles[i];
      ep.mesh.position.addScaledVector(ep.vel, dt);
      ep.life -= dt;
      if (ep.mesh.position.distanceTo(playerMesh.position.clone().add(new THREE.Vector3(0, 1.1, 0))) < 1.35) {
        state.hp = Math.max(0, state.hp - 12);
        screenShake = 0.25;
        spawnParticles(playerMesh.position.clone().add(new THREE.Vector3(0, 1.2, 0)), 0xff4d4d, 10);
        if (state.hp <= 0) {
          state.hp = state.maxHp;
          playerMesh.position.set(0, terrainHeight(0, 12), 12);
          showToast("Prana depleted — revived at the Sanctuary!");
        }
        syncHud();
        scene.remove(ep.mesh);
        enemyProjectiles.splice(i, 1);
        continue;
      }
      if (ep.life <= 0) {
        scene.remove(ep.mesh);
        enemyProjectiles.splice(i, 1);
      }
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.position.addScaledVector(pt.userData.vel, dt);
      pt.userData.vel.y -= 14 * dt;
      pt.userData.life -= dt;
      if (pt.userData.life <= 0) {
        scene.remove(pt);
        particles.splice(i, 1);
      }
    }
    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const sw = shockwaves[i];
      sw.userData.life -= dt;
      const prog = 1 - sw.userData.life / 0.45;
      sw.scale.setScalar(1 + prog * sw.userData.maxScale);
      sw.material.opacity = Math.max(0, 1 - prog);
      if (sw.userData.life <= 0) {
        scene.remove(sw);
        shockwaves.splice(i, 1);
      }
    }

    const inBossZone = !state.bossDefeated && distBoss < 36;
    const camDist = state.inChariot ? 12.5 : inBossZone ? 14 : 8.8;
    const targetPos = playerMesh.position.clone().add(new THREE.Vector3(0, inBossZone ? 2.6 : 2.0, 0));
    const shakeX = screenShake > 0 ? (Math.random() - 0.5) * screenShake : 0;
    const shakeY = screenShake > 0 ? (Math.random() - 0.5) * screenShake : 0;
    screenShake = Math.max(0, screenShake - dt * 1.4);

    camera.position.set(
      targetPos.x + Math.sin(yaw) * Math.cos(pitch) * camDist + shakeX,
      targetPos.y + Math.sin(pitch) * camDist + shakeY,
      targetPos.z + Math.cos(yaw) * Math.cos(pitch) * camDist
    );
    camera.lookAt(targetPos);

    drawMinimap();
    composer.render();
  }

  requestAnimationFrame(animate);
}