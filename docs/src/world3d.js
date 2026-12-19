import * as THREE from "https://esm.sh/three@0.170.0";
import { EffectComposer } from "https://esm.sh/three@0.170.0/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "https://esm.sh/three@0.170.0/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "https://esm.sh/three@0.170.0/examples/jsm/postprocessing/UnrealBloomPass.js";
import { Sky } from "https://esm.sh/three@0.170.0/examples/jsm/objects/Sky.js";
import { GLTFLoader } from "https://esm.sh/three@0.170.0/examples/jsm/loaders/GLTFLoader.js";
import * as SkeletonUtils from "https://esm.sh/three@0.170.0/examples/jsm/utils/SkeletonUtils.js";
import {
  YUGAS,
  PLAYABLE_ROLES,
  createInitialState,
  switchYugaState,
  switchRoleState,
  castAstraState,
  getChronicleObjectives
} from "./gameState.js";
import { DHARMA_CHAPTERS, applyDharmaChoice, computeSagaEnding } from "./dharmaStories.js";
import { yugaAudio } from "./audio.js";

function terrainHeight(x, z) {
  const riverDist = Math.abs(z + 36);
  const plazaDist = Math.hypot(x, z - 12);
  const citadelDist = Math.hypot(x, z + 64);
  const flatMask =
    Math.min(1, Math.max(0, (riverDist - 9) / 10)) *
    Math.min(1, Math.max(0, (plazaDist - 16) / 12)) *
    Math.min(1, Math.max(0, (citadelDist - 18) / 12));
  const h = Math.sin(x * 0.042) * Math.cos(z * 0.042) * 2.5 + Math.sin(x * 0.1 + z * 0.08) * 0.6;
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

function createPlaceholderWarrior(tunicHex, scale = 1.0) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.3, 0.78, 4, 10),
    new THREE.MeshStandardMaterial({ color: tunicHex, roughness: 0.55, metalness: 0.15 })
  );
  body.position.y = 0.92;
  body.castShadow = true;
  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 12, 12),
    new THREE.MeshStandardMaterial({ color: 0xf1c27d, roughness: 0.5 })
  );
  head.position.y = 1.68;
  const crown = new THREE.Mesh(
    new THREE.ConeGeometry(0.2, 0.36, 6),
    new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.7, roughness: 0.25 })
  );
  crown.position.y = 2.02;
  g.add(body, head, crown);
  g.scale.setScalar(scale);
  g.userData = { mixer: null, actions: {}, activeAction: null };
  return g;
}

function createRathaMesh(bannerColorHex) {
  const ratha = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(2.2, 0.95, 2.8),
    new THREE.MeshStandardMaterial({ color: 0xb88428, metalness: 0.45, roughness: 0.42 })
  );
  body.position.y = 1.1;
  body.castShadow = true;
  ratha.add(body);
  const canopy = new THREE.Mesh(
    new THREE.ConeGeometry(1.65, 1.2, 4),
    new THREE.MeshStandardMaterial({ color: 0x881b1b, roughness: 0.65 })
  );
  canopy.position.y = 2.95;
  canopy.rotation.y = Math.PI / 4;
  ratha.add(canopy);
  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.045, 0.045, 2.6, 8),
    new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.6 })
  );
  pole.position.set(0, 4.2, -0.7);
  ratha.add(pole);
  const banner = new THREE.Mesh(
    new THREE.PlaneGeometry(1.2, 0.72, 8, 2),
    new THREE.MeshStandardMaterial({ color: bannerColorHex, side: THREE.DoubleSide })
  );
  banner.position.set(0.6, 5.05, -0.7);
  ratha.add(banner);
  const wheels = [];
  for (const wx of [-1.25, 1.25]) {
    const wheel = new THREE.Mesh(
      new THREE.TorusGeometry(0.7, 0.1, 8, 20),
      new THREE.MeshStandardMaterial({ color: 0x926218, metalness: 0.5 })
    );
    wheel.rotation.y = Math.PI / 2;
    wheel.position.set(wx, 0.7, 0);
    wheels.push(wheel);
    ratha.add(wheel);
  }
  ratha.userData = { wheels, banner };
  return ratha;
}

function createVimanaMesh(accentHex) {
  const vimana = new THREE.Group();
  const hull = new THREE.Mesh(
    new THREE.CylinderGeometry(2.0, 1.25, 0.65, 8),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.7, roughness: 0.28 })
  );
  hull.castShadow = true;
  const spire = new THREE.Mesh(
    new THREE.ConeGeometry(0.85, 1.8, 8),
    new THREE.MeshStandardMaterial({ color: accentHex, emissive: accentHex, emissiveIntensity: 0.25, metalness: 0.5 })
  );
  spire.position.y = 1.2;
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(2.35, 0.08, 8, 32),
    new THREE.MeshBasicMaterial({ color: 0xfef08a })
  );
  ring.rotation.x = Math.PI / 2;
  vimana.add(hull, spire, ring);
  vimana.userData = { ring };
  return vimana;
}

export function mountYugaWorld(container, hudRefs) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.76;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 520);

  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 0.22, 0.35, 0.9);
  composer.addPass(bloom);

  const sky = new Sky();
  sky.scale.setScalar(460);
  scene.add(sky);
  const pmrem = new THREE.PMREMGenerator(renderer);

  const hemiLight = new THREE.HemisphereLight(0xfff5e4, 0x3b4d38, 1.15);
  scene.add(hemiLight);
  const sunLight = new THREE.DirectionalLight(0xfff3d6, 1.9);
  sunLight.position.set(45, 70, 45);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  scene.add(sunLight);

  const groundTex = makeCanvasTexture(
    256,
    (ctx, s) => {
      ctx.fillStyle = "#e2eadc";
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 900; i++) {
        ctx.fillStyle = i % 2 === 0 ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.08)";
        ctx.fillRect(Math.random() * s, Math.random() * s, 5, 5);
      }
    },
    32
  );
  const groundGeo = new THREE.PlaneGeometry(260, 260, 72, 72);
  groundGeo.rotateX(-Math.PI / 2);
  const posAttr = groundGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) posAttr.setY(i, terrainHeight(posAttr.getX(i), posAttr.getZ(i)));
  groundGeo.computeVertexNormals();
  const groundMat = new THREE.MeshStandardMaterial({ map: groundTex, roughness: 0.88 });
  const ground = new THREE.Mesh(groundGeo, groundMat);
  ground.receiveShadow = true;
  scene.add(ground);

  const river = new THREE.Mesh(
    new THREE.PlaneGeometry(260, 14),
    new THREE.MeshStandardMaterial({ color: 0x1e88a8, roughness: 0.14, metalness: 0.65 })
  );
  river.rotation.x = -Math.PI / 2;
  river.position.set(0, 0.08, -36);
  scene.add(river);

  // Flagstone path from South Courtyard -> Bridge -> North Citadel
  const pathMat = new THREE.MeshStandardMaterial({ color: 0x9c8b70, roughness: 0.92 });
  for (let i = 0; i < 36; i++) {
    const pz = 18 - i * 2.3;
    const px = Math.sin(i * 0.22) * 1.8;
    const slab = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.16, 1.8), pathMat);
    slab.position.set(px, terrainHeight(px, pz) + 0.08, pz);
    slab.rotation.y = Math.cos(i * 0.22) * 0.12;
    slab.receiveShadow = true;
    scene.add(slab);
  }

  // Sacred Mandapa (West-South)
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0xb89f78, roughness: 0.82 });
  const mandapa = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(15, 0.9, 15), stoneMat);
  base.position.y = 0.45;
  base.receiveShadow = true;
  mandapa.add(base);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(11.5, 4.0, 4), new THREE.MeshStandardMaterial({ color: 0x9c7b52, roughness: 0.8 }));
  roof.position.y = 7.2;
  roof.rotation.y = Math.PI / 4;
  mandapa.add(roof);
  for (const [px, pz] of [[-5.6, -5.6], [5.6, -5.6], [-5.6, 5.6], [5.6, 5.6]]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.5, 4.8, 10), stoneMat);
    col.position.set(px, 3.3, pz);
    col.castShadow = true;
    mandapa.add(col);
  }
  mandapa.position.set(-22, 0, -14);
  scene.add(mandapa);

  // Ancient Forest & Distant Mountains
  for (let i = 0; i < 28; i++) {
    const ang = (i * 2.39996) % (Math.PI * 2);
    const rad = 28 + ((i * 7) % 52);
    const tx = Math.cos(ang) * rad;
    const tz = Math.sin(ang) * rad;
    if (Math.abs(tz + 36) < 11 || Math.hypot(tx, tz + 64) < 22) continue;
    const tree = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.45, 3.4, 6), new THREE.MeshStandardMaterial({ color: 0x5c4028, roughness: 0.9 }));
    trunk.position.y = 1.7;
    const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(2.1, 1), new THREE.MeshStandardMaterial({ color: 0x2f632b, roughness: 0.85 }));
    crown.position.y = 4.2;
    tree.add(trunk, crown);
    tree.position.set(tx, terrainHeight(tx, tz), tz);
    scene.add(tree);
  }

  for (let i = 0; i < 20; i++) {
    const angle = (i / 20) * Math.PI * 2;
    const dist = 104 + (i % 3) * 14;
    const h = 28 + (i % 4) * 11;
    const peak = new THREE.Mesh(new THREE.ConeGeometry(20, h, 7), new THREE.MeshStandardMaterial({ color: 0x3b4d47, roughness: 0.92 }));
    peak.position.set(Math.cos(angle) * dist, h / 2 - 2, Math.sin(angle) * dist);
    scene.add(peak);
  }

  const gltfLoader = new GLTFLoader();
  const gltfCache = {};
  const assetStatus = { "rama.glb": false, "arjuna.glb": false, "companion.glb": false, "boss.glb": false };

  function updateAssetBadge() {
    if (!hudRefs.assetStatusList) return;
    hudRefs.assetStatusList.innerHTML = Object.entries(assetStatus)
      .map(([name, ok]) => `<li>${ok ? "✅ Loaded" : "⏳ Pending"}: <code>docs/assets/${name}</code></li>`)
      .join("");
  }

  async function loadGlbCached(filename) {
    if (gltfCache[filename]) return gltfCache[filename];
    try {
      const gltf = await new Promise((res) => gltfLoader.load(`./assets/${filename}`, res, undefined, () => res(null)));
      if (gltf) {
        gltfCache[filename] = gltf;
        assetStatus[filename] = true;
        updateAssetBadge();
      }
      return gltf;
    } catch {
      return null;
    }
  }

  async function tryUpgradeToGlb(filename, targetHolder, targetHeightMeters, tintHex = null) {
    const gltf = await loadGlbCached(filename);
    if (!gltf || !targetHolder.get()) return;
    const model = SkeletonUtils.clone(gltf.scene);
    model.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(model);
    const size = new THREE.Vector3();
    box.getSize(size);
    model.scale.multiplyScalar(targetHeightMeters / Math.max(0.01, size.y));
    model.updateMatrixWorld(true);
    const scaledBox = new THREE.Box3().setFromObject(model);
    model.position.y -= scaledBox.min.y;
    model.traverse((obj) => {
      if (obj.isMesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
        if (tintHex !== null && obj.material) {
          obj.material = obj.material.clone();
          obj.material.color.lerp(new THREE.Color(tintHex), 0.35);
        }
      }
    });
    const wrapper = new THREE.Group();
    wrapper.add(model);
    const old = targetHolder.get();
    wrapper.position.copy(old.position);
    wrapper.rotation.copy(old.rotation);
    const mixer = new THREE.AnimationMixer(model);
    const actions = {};
    gltf.animations.forEach((clip) => (actions[clip.name.toLowerCase()] = mixer.clipAction(clip)));
    const idle = actions["idle"] || Object.values(actions)[0] || null;
    if (idle) idle.play();
    wrapper.userData = { mixer, actions, activeAction: idle };
    scene.remove(old);
    targetHolder.set(wrapper);
    scene.add(wrapper);
  }

  function playGlbAnim(mesh, kind) {
    if (!mesh || !mesh.userData.mixer) return;
    const acts = mesh.userData.actions;
    const target = acts[kind] || (kind === "run" ? acts["walk"] : null) || Object.values(acts)[0];
    const prev = mesh.userData.activeAction;
    if (target && target !== prev) {
      if (prev) prev.fadeOut(0.18);
      target.reset().fadeIn(0.18).play();
      mesh.userData.activeAction = target;
    }
  }

  let state = createInitialState(hudRefs.initialYuga || "treta", hudRefs.initialRole || null);
  let chapterIdx = { treta: 0, dvapara: 0 };
  let playerMesh = null;
  let companionMesh = null;
  let rathaMesh = null;
  let vimanaMesh = null;
  let miniBossMesh = null;
  let bossMesh = null;
  let bossTelegraphRing = null;
  let parryShieldMesh = null;
  let ultimateChakras = [];
  let yugaProps = [];
  let chakravyuhaRings = [];
  let enemies = [];
  let projectiles = [];
  let enemyProjectiles = [];
  let particles = [];

  const keys = {};
  let yaw = 0;
  let pitch = 0.28;
  let dragging = false;
  let bossAttackTimer = 2.0;
  let bossTelegraphTimer = 0;
  let dodgeTimer = 0;
  let dodgeCooldown = 0;
  let parryTimer = 0;
  let parryCooldown = 0;
  let meleeCd = 0;
  let meleeCombo = 0;
  let compAtkCd = 1.4;
  let compHealCd = 9.0;
  let miniBossHp = 260;
  let miniBossMaxHp = 260;
  let endingShown = false;
  const smoothCamPos = new THREE.Vector3(0, 6, 20);

  function showToast(msg) {
    if (!hudRefs.toast) return;
    hudRefs.toast.textContent = msg;
    hudRefs.toast.classList.add("visible");
    clearTimeout(hudRefs._toastTimer);
    hudRefs._toastTimer = setTimeout(() => hudRefs.toast.classList.remove("visible"), 3600);
  }

  function getActiveRole() {
    const roles = PLAYABLE_ROLES[state.yugaId] || PLAYABLE_ROLES.treta;
    return roles.find((r) => r.id === state.roleId) || roles[0];
  }

  function spawnParticles(pos, colorHex, count = 14) {
    for (let i = 0; i < count; i++) {
      const p = new THREE.Mesh(
        new THREE.SphereGeometry(0.16, 6, 6),
        new THREE.MeshBasicMaterial({ color: colorHex })
      );
      p.position.copy(pos);
      p.userData = {
        vel: new THREE.Vector3((Math.random() - 0.5) * 10, Math.random() * 6 + 2, (Math.random() - 0.5) * 10),
        life: 0.65
      };
      scene.add(p);
      particles.push(p);
    }
  }

  function renderRolesBar() {
    if (!hudRefs.roleRow) return;
    const roles = PLAYABLE_ROLES[state.yugaId] || [];
    hudRefs.roleRow.innerHTML = "";
    roles.forEach((r) => {
      const btn = document.createElement("button");
      btn.className = "role-chip" + (r.id === state.roleId ? " active" : "");
      btn.textContent = r.name.replace("Shri ", "");
      btn.title = `${r.title}: ${r.desc}`;
      btn.onclick = () => {
        state = switchRoleState(state, r.id);
        tryUpgradeToGlb(r.glb, { get: () => playerMesh, set: (v) => (playerMesh = v) }, 1.9, r.tunicHex);
        showToast(`Embodying ${r.name} · ${r.title}`);
        syncHud();
      };
      hudRefs.roleRow.appendChild(btn);
    });
  }

  function openLedger() {
    if (!hudRefs.ledgerModal || !hudRefs.ledgerList) return;
    const list = state.choicesMade || [];
    hudRefs.ledgerList.innerHTML = list.length
      ? list
          .map(
            (c, i) =>
              `<div class="ledger-item"><b style="color:#fbbf24;">Decision ${i + 1}:</b> ${c.label}${
                c.flag ? ` <span style="color:#38bdf8;">[${c.flag}]</span>` : ""
              }</div>`
          )
          .join("")
      : `<div class="ledger-item" style="color:#94a3b8;">No Dharma chapters lived yet. Press [C] or [F] to begin Chapter I!</div>`;
    hudRefs.ledgerModal.classList.add("open");
  }

  function checkSagaCompletion() {
    if (endingShown) return;
    if (state.bossDefeated && (state.chaptersCompleted || 0) >= 3) {
      endingShown = true;
      const ending = computeSagaEnding(state.yugaId, state);
      if (hudRefs.endingModal) {
        hudRefs.endingTier.textContent = ending.tier;
        hudRefs.endingTitle.textContent = ending.title;
        hudRefs.endingSub.textContent = ending.subtitle;
        hudRefs.endingAxes.innerHTML = `
          <div class="axis-pill">Dharma<b>${state.dharma}</b></div>
          <div class="axis-pill">Karuna<b>${state.karuna}</b></div>
          <div class="axis-pill">Kshatra<b>${state.kshatra}</b></div>`;
        hudRefs.endingModal.classList.add("open");
      }
    }
  }

  function openDharmaChapter() {
    const list = DHARMA_CHAPTERS[state.yugaId];
    const idx = chapterIdx[state.yugaId] % list.length;
    const ch = list[idx];
    if (hudRefs.dharmaKanda) hudRefs.dharmaKanda.textContent = `${ch.kanda || ch.parva || ""} · ${ch.location || ""}`;
    hudRefs.dharmaChapterTitle.textContent = ch.title;
    hudRefs.dharmaSpeaker.textContent = ch.speaker;
    hudRefs.dharmaText.textContent = ch.dilemma;
    hudRefs.dharmaWisdom.style.display = "none";
    hudRefs.dharmaChoices.innerHTML = "";
    ch.choices.forEach((choice) => {
      const btn = document.createElement("button");
      btn.className = "choice-btn";
      btn.innerHTML = `<div>${choice.label}</div><div style="font-size:11px;color:#38bdf8;margin-top:4px;">${choice.boonSummary || ""}</div>`;
      btn.onclick = () => {
        state = applyDharmaChoice(state, choice);
        state.talkedToCompanion = true;
        state.chaptersCompleted = Math.min(state.totalChapters, (state.chaptersCompleted || 0) + 1);
        chapterIdx[state.yugaId] = (idx + 1) % list.length;
        hudRefs.dharmaWisdom.innerHTML = `<b style="color:#fbbf24;">Consequence:</b> ${choice.consequence || ""}<br/><br/><i style="color:#fde68a;">${choice.wisdom}</i>`;
        hudRefs.dharmaWisdom.style.display = "block";
        hudRefs.dharmaWisdom.scrollIntoView({ behavior: "smooth", block: "nearest" });
        Array.from(hudRefs.dharmaChoices.children).forEach((b) => (b.disabled = true));
        yugaAudio.playShankha();
        syncHud();
        checkSagaCompletion();
      };
      hudRefs.dharmaChoices.appendChild(btn);
    });
    hudRefs.dharmaModal.classList.add("open");
  }

  if (hudRefs.dharmaBtn) hudRefs.dharmaBtn.onclick = openDharmaChapter;
  if (hudRefs.dharmaCloseBtn) hudRefs.dharmaCloseBtn.onclick = () => hudRefs.dharmaModal.classList.remove("open");
  if (hudRefs.ledgerBtn) hudRefs.ledgerBtn.onclick = openLedger;
  if (hudRefs.ledgerCloseBtn) hudRefs.ledgerCloseBtn.onclick = () => hudRefs.ledgerModal.classList.remove("open");
  if (hudRefs.modelsBtn) hudRefs.modelsBtn.onclick = () => hudRefs.modelsModal.classList.add("open");
  if (hudRefs.modelsCloseBtn) hudRefs.modelsCloseBtn.onclick = () => hudRefs.modelsModal.classList.remove("open");
  if (hudRefs.endingCloseBtn) hudRefs.endingCloseBtn.onclick = () => hudRefs.endingModal.classList.remove("open");
  if (hudRefs.endingSwitchBtn) {
    hudRefs.endingSwitchBtn.onclick = () => {
      hudRefs.endingModal.classList.remove("open");
      state = switchYugaState(state);
      endingShown = false;
      buildWorldForYuga();
    };
  }

  function buildWorldForYuga() {
    [playerMesh, companionMesh, rathaMesh, vimanaMesh, miniBossMesh, bossMesh, bossTelegraphRing, parryShieldMesh].forEach(
      (m) => m && scene.remove(m)
    );
    ultimateChakras.forEach((c) => scene.remove(c));
    yugaProps.forEach((p) => scene.remove(p));
    enemies.forEach((e) => scene.remove(e.mesh));
    projectiles.forEach((p) => scene.remove(p.mesh));
    enemyProjectiles.forEach((p) => scene.remove(p.mesh));
    ultimateChakras = [];
    yugaProps = [];
    chakravyuhaRings = [];
    enemies = [];
    projectiles = [];
    enemyProjectiles = [];
    miniBossHp = 260;
    miniBossMaxHp = 260;
    endingShown = false;

    const yuga = YUGAS[state.yugaId];
    const role = getActiveRole();
    scene.fog = new THREE.FogExp2(yuga.fogHex, 0.0046);
    groundMat.color.setHex(state.yugaId === "treta" ? 0x45733c : 0x6e563e);

    const skyUniforms = sky.material.uniforms;
    skyUniforms["turbidity"].value = state.yugaId === "treta" ? 5.2 : 9.0;
    skyUniforms["rayleigh"].value = state.yugaId === "treta" ? 1.4 : 2.5;
    const sunVec = new THREE.Vector3(0.55, state.yugaId === "treta" ? 0.65 : 0.36, 0.55).normalize();
    skyUniforms["sunPosition"].value.copy(sunVec);
    sunLight.position.copy(sunVec).multiplyScalar(90);
    scene.environment = pmrem.fromScene(sky).texture;

    // Biome-specific architecture: Ram Setu Bridge + Golden Lanka vs Spinning Chakravyuha + Kurukshetra War Standards
    if (state.yugaId === "treta") {
      for (let i = -3; i <= 3; i++) {
        const stone = new THREE.Mesh(
          new THREE.DodecahedronGeometry(1.75, 1),
          new THREE.MeshStandardMaterial({ color: 0xd6c7a9, roughness: 0.85 })
        );
        stone.scale.set(1.5, 0.45, 1.3);
        stone.position.set(Math.sin(i * 0.7) * 1.4, 0.22, -36 + i * 2.2);
        scene.add(stone);
        yugaProps.push(stone);
      }
      // Golden Pillars of Lanka Citadel at z=-64
      for (const [gx, gz] of [[-12, -62], [12, -62], [-14, -72], [14, -72]]) {
        const tower = new THREE.Mesh(
          new THREE.CylinderGeometry(1.1, 1.45, 12, 8),
          new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.7, roughness: 0.28 })
        );
        tower.position.set(gx, 6, gz);
        tower.castShadow = true;
        scene.add(tower);
        yugaProps.push(tower);
      }
    } else {
      // Spinning 7-Ring Chakravyuha across z=-36..z=-46
      for (let r = 1; r <= 4; r++) {
        const ring = new THREE.Mesh(
          new THREE.RingGeometry(r * 3.4, r * 3.4 + 0.55, 24, 1, 0, Math.PI * 1.65),
          new THREE.MeshBasicMaterial({ color: 0xf59e0b, side: THREE.DoubleSide })
        );
        ring.rotation.x = -Math.PI / 2;
        ring.position.set(0, 0.25, -38);
        ring.userData = { rotSpeed: (r % 2 === 0 ? 1 : -1) * (0.45 + r * 0.1) };
        scene.add(ring);
        yugaProps.push(ring);
        chakravyuhaRings.push(ring);
      }
      // Crimson War Standards at Kurukshetra Horizon
      for (const [bx, bz] of [[-13, -60], [13, -60], [-16, -70], [16, -70]]) {
        const banner = new THREE.Mesh(
          new THREE.BoxGeometry(0.45, 9.5, 0.45),
          new THREE.MeshStandardMaterial({ color: 0x991b1b, metalness: 0.4 })
        );
        banner.position.set(bx, 4.75, bz);
        scene.add(banner);
        yugaProps.push(banner);
      }
    }

    // Player, Companion, Vehicles
    playerMesh = createPlaceholderWarrior(role.tunicHex, 1.0);
    playerMesh.position.set(0, terrainHeight(0, 12), 12);
    scene.add(playerMesh);

    parryShieldMesh = new THREE.Mesh(
      new THREE.SphereGeometry(1.45, 18, 18),
      new THREE.MeshBasicMaterial({ color: 0xfde047, wireframe: true, transparent: true, opacity: 0.65 })
    );
    parryShieldMesh.visible = false;
    scene.add(parryShieldMesh);

    for (let i = 0; i < 4; i++) {
      const ch = new THREE.Mesh(
        new THREE.TorusGeometry(0.32, 0.07, 6, 16),
        new THREE.MeshBasicMaterial({ color: 0xfef08a })
      );
      ch.visible = false;
      scene.add(ch);
      ultimateChakras.push(ch);
    }

    companionMesh = createPlaceholderWarrior(0xd97706, 1.02);
    companionMesh.position.set(-4.5, terrainHeight(-4.5, 10), 10);
    scene.add(companionMesh);

    rathaMesh = createRathaMesh(yuga.bannerColor);
    rathaMesh.position.set(7.5, terrainHeight(7.5, 8), 8);
    scene.add(rathaMesh);

    vimanaMesh = createVimanaMesh(yuga.accentHex);
    vimanaMesh.position.set(-9.5, terrainHeight(-9.5, 8) + 0.6, 8);
    scene.add(vimanaMesh);

    // 6 Vyuha Scouts in formation
    const scoutCoords = [
      [-12, -16], [12, -16], [-18, -24], [18, -24], [-8, -29], [8, -29]
    ];
    scoutCoords.forEach(([sx, sz], idx) => {
      const m = createPlaceholderWarrior(idx % 2 === 0 ? 0x991b1b : 0x6b21a8, 1.0);
      m.position.set(sx, terrainHeight(sx, sz), sz);
      scene.add(m);
      const enemyObj = { id: idx, mesh: m, hp: 85, maxHp: 85, cd: 1.5 + idx * 0.3, isRanged: idx % 2 === 1 };
      enemies.push(enemyObj);
      tryUpgradeToGlb("companion.glb", { get: () => enemyObj.mesh, set: (v) => (enemyObj.mesh = v) }, 1.85, 0x991b1b);
    });

    // Mini-Boss at Bridge/Chakravyuha (-46)
    miniBossMesh = createPlaceholderWarrior(0x7e22ce, 1.45);
    miniBossMesh.position.set(0, terrainHeight(0, -47), -47);
    scene.add(miniBossMesh);

    // Final Boss at North Citadel (-66)
    bossMesh = createPlaceholderWarrior(0x4c101d, 1.85);
    bossMesh.position.set(0, terrainHeight(0, -66), -66);
    scene.add(bossMesh);

    bossTelegraphRing = new THREE.Mesh(
      new THREE.RingGeometry(3.4, 4.2, 32),
      new THREE.MeshBasicMaterial({ color: 0xff3b3b, side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
    );
    bossTelegraphRing.rotation.x = -Math.PI / 2;
    bossTelegraphRing.position.set(0, terrainHeight(0, -66) + 0.25, -66);
    bossTelegraphRing.visible = false;
    scene.add(bossTelegraphRing);

    tryUpgradeToGlb(role.glb, { get: () => playerMesh, set: (v) => (playerMesh = v) }, 1.9, role.tunicHex);
    tryUpgradeToGlb("companion.glb", { get: () => companionMesh, set: (v) => (companionMesh = v) }, 1.88, 0xd97706);
    tryUpgradeToGlb("boss.glb", { get: () => miniBossMesh, set: (v) => (miniBossMesh = v) }, 2.6, 0x7e22ce);
    tryUpgradeToGlb("boss.glb", { get: () => bossMesh, set: (v) => (bossMesh = v) }, 3.4, 0x991b1b);

    renderRolesBar();
    syncHud();
    updateAssetBadge();
    showToast(`${yuga.title} · Live the Saga! Press [C] for Chapter I`);
  }

  function syncHud() {
    const yuga = YUGAS[state.yugaId];
    const role = getActiveRole();
    if (hudRefs.heroPortrait) hudRefs.heroPortrait.src = role.portrait;
    hudRefs.heroTitle.textContent = `${role.name} · ${yuga.title}`;
    if (hudRefs.zoneBadge) hudRefs.zoneBadge.textContent = state.currentZone || yuga.zones[0].name;
    hudRefs.hpVal.textContent = `${Math.ceil(state.hp)}/${state.maxHp}`;
    hudRefs.hpBar.style.width = `${(state.hp / state.maxHp) * 100}%`;
    hudRefs.tapasVal.textContent = `${Math.floor(state.tapas)}/${state.maxTapas}`;
    hudRefs.tapasBar.style.width = `${(state.tapas / state.maxTapas) * 100}%`;
    hudRefs.dharmaVal.textContent = `${state.dharma}`;
    if (hudRefs.karunaVal) hudRefs.karunaVal.textContent = `${state.karuna}`;
    if (hudRefs.kshatraVal) hudRefs.kshatraVal.textContent = `${state.kshatra}`;
    hudRefs.defeatedVal.innerHTML = `<span>Defeated: ${state.defeated}</span><span>Ch ${state.chaptersCompleted || 0}/${state.totalChapters || 7}</span>`;

    // Show active boss bar if near mini-boss or final boss
    if (hudRefs.bossHud && playerMesh) {
      const distMini = !state.miniBossDefeated && miniBossMesh ? playerMesh.position.distanceTo(miniBossMesh.position) : 999;
      const distBoss = !state.bossDefeated && bossMesh ? playerMesh.position.distanceTo(bossMesh.position) : 999;
      if (distBoss < 34) {
        hudRefs.bossHud.classList.add("visible");
        hudRefs.bossLabel.textContent = `${yuga.bossName} · ${Math.ceil(state.bossHp)}/${state.bossMaxHp}`;
        hudRefs.bossBarFill.style.width = `${(state.bossHp / state.bossMaxHp) * 100}%`;
      } else if (distMini < 26) {
        hudRefs.bossHud.classList.add("visible");
        hudRefs.bossLabel.textContent = `${yuga.miniBossName} · ${Math.ceil(miniBossHp)}/${miniBossMaxHp}`;
        hudRefs.bossBarFill.style.width = `${(miniBossHp / miniBossMaxHp) * 100}%`;
      } else {
        hudRefs.bossHud.classList.remove("visible");
      }
    }

    const objs = getChronicleObjectives(state);
    hudRefs.objectivesList.innerHTML = objs
      .map((o) => `<li class="${o.done ? "done" : ""}">${o.done ? "✔" : "○"} ${o.label}</li>`)
      .join("");
  }

  function fireBolt(colorHex, damage, radius, origin = null, dirOverride = null) {
    const start = origin ? origin.clone() : playerMesh.position.clone().add(new THREE.Vector3(0, 1.45, 0));
    const dir = dirOverride ? dirOverride.clone().normalize() : new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw)).normalize();
    const bolt = new THREE.Mesh(new THREE.SphereGeometry(radius, 8, 8), new THREE.MeshBasicMaterial({ color: colorHex }));
    bolt.position.copy(start);
    scene.add(bolt);
    const dmgScale = getActiveRole().dmgMult * (state.ultimateTimer > 0 ? 1.45 : 1.0);
    projectiles.push({ mesh: bolt, vel: dir.multiplyScalar(48), damage: Math.round(damage * dmgScale), life: 1.9 });
  }

  function triggerMelee() {
    if (meleeCd > 0) return;
    const role = getActiveRole();
    meleeCombo = (meleeCombo % 3) + 1;
    meleeCd = meleeCombo === 3 ? 0.45 : 0.25;
    const range = meleeCombo === 3 ? 5.2 : 3.8;
    const baseDmg = (meleeCombo === 3 ? 52 : 28) * role.meleeMult;
    const forward = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw));
    const hitCenter = playerMesh.position.clone().addScaledVector(forward, 1.8);
    spawnParticles(hitCenter.clone().add(new THREE.Vector3(0, 1.1, 0)), meleeCombo === 3 ? 0xfde047 : 0xfb923c, meleeCombo === 3 ? 20 : 10);
    yugaAudio.playHit(meleeCombo === 3);

    enemies.forEach((e) => {
      if (e.mesh.position.distanceTo(hitCenter) <= range) {
        damageEnemy(e, Math.round(baseDmg), "scout", forward);
      }
    });
    if (!state.miniBossDefeated && miniBossMesh && miniBossMesh.position.distanceTo(hitCenter) <= range + 1.2) {
      damageEnemy(miniBossMesh, Math.round(baseDmg), "miniboss", forward);
    }
    if (!state.bossDefeated && bossMesh && bossMesh.position.distanceTo(hitCenter) <= range + 1.6) {
      damageEnemy(bossMesh, Math.round(baseDmg), "boss", forward);
    }
  }

  function triggerParry() {
    if (parryCooldown > 0) return;
    parryTimer = 0.4;
    parryCooldown = 0.9;
    yugaAudio.playParry();
    spawnParticles(playerMesh.position.clone().add(new THREE.Vector3(0, 1.2, 0)), 0xfef08a, 10);
  }

  function triggerAstra(id) {
    const res = castAstraState(state, id);
    if (!res.ok) {
      showToast("Need more Tapas energy!");
      return;
    }
    state = res.state;
    yugaAudio.playAstra();
    if (id === "varunastra") {
      spawnParticles(playerMesh.position.clone().add(new THREE.Vector3(0, 1.2, 0)), 0x38bdf8, 22);
      enemies.forEach((e) => {
        const d = e.mesh.position.distanceTo(playerMesh.position);
        if (d < 10) {
          const push = e.mesh.position.clone().sub(playerMesh.position).normalize().multiplyScalar(5);
          e.mesh.position.add(push);
          damageEnemy(e, 24, "scout", push);
        }
      });
      showToast("Varunastra: +34 Prana & Tidal Knockback!");
    } else if (id === "ultimate") {
      yugaAudio.playShankha();
      showToast(`${getActiveRole().ultimateName} Awakened!`);
    } else if (id === "brahmastra") {
      for (let i = -2; i <= 2; i++) {
        const a = yaw + i * 0.22;
        fireBolt(0xfef08a, res.astra.damage * 0.45, 0.42, null, new THREE.Vector3(-Math.sin(a), 0, -Math.cos(a)));
      }
      showToast("Brahmastra Volley Unleashed!");
    } else {
      fireBolt(0xff6b35, res.astra.damage, 0.42);
      showToast("Agneyastra Unleashed!");
    }
    syncHud();
  }

  function damageEnemy(target, dmg, kind, hitVel) {
    if (kind === "boss") {
      if (state.bossDefeated) return;
      state.bossHp = Math.max(0, state.bossHp - dmg);
      spawnParticles(bossMesh.position.clone().add(new THREE.Vector3(0, 2.1, 0)), 0xff4d4d, 16);
      if (state.bossHp <= 0) {
        state.bossDefeated = true;
        state.defeated += 1;
        state.dharma = Math.min(100, state.dharma + 20);
        bossMesh.visible = false;
        bossTelegraphRing.visible = false;
        yugaAudio.playShankha();
        showToast(`Victory! ${YUGAS[state.yugaId].bossName} defeated! (+20 Dharma)`);
        checkSagaCompletion();
      }
    } else if (kind === "miniboss") {
      if (state.miniBossDefeated) return;
      miniBossHp = Math.max(0, miniBossHp - dmg);
      spawnParticles(miniBossMesh.position.clone().add(new THREE.Vector3(0, 1.8, 0)), 0xc084fc, 14);
      if (miniBossHp <= 0) {
        state.miniBossDefeated = true;
        state.defeated += 1;
        state.dharma = Math.min(100, state.dharma + 15);
        miniBossMesh.visible = false;
        yugaAudio.playShankha();
        showToast(`${YUGAS[state.yugaId].miniBossName} vanquished! Advance to the Citadel!`);
      }
    } else {
      target.hp -= dmg;
      const kb = hitVel.clone().normalize().multiplyScalar(0.9);
      target.mesh.position.x += kb.x;
      target.mesh.position.z += kb.z;
      spawnParticles(target.mesh.position.clone().add(new THREE.Vector3(0, 1.2, 0)), 0xfbbf24, 12);
      if (target.hp <= 0) {
        scene.remove(target.mesh);
        enemies = enemies.filter((e) => e !== target);
        state.defeated += 1;
        state.scoutsDefeated += 1;
        state.dharma = Math.min(100, state.dharma + 5);
      }
    }
    syncHud();
  }

  if (hudRefs.astraBtn1) hudRefs.astraBtn1.onclick = () => triggerAstra("agneyastra");
  if (hudRefs.astraBtn2) hudRefs.astraBtn2.onclick = () => triggerAstra("varunastra");
  if (hudRefs.astraBtn3) hudRefs.astraBtn3.onclick = () => triggerAstra("brahmastra");
  if (hudRefs.astraBtn4) hudRefs.astraBtn4.onclick = () => triggerAstra("ultimate");

  window.addEventListener("keydown", (e) => {
    const k = e.key.toLowerCase();
    keys[k] = true;
    if (e.code === "Space" && dodgeCooldown <= 0 && !state.inChariot && !state.inVimana) {
      e.preventDefault();
      dodgeTimer = 0.28;
      dodgeCooldown = 0.8;
      yugaAudio.playDash();
      spawnParticles(playerMesh.position.clone().add(new THREE.Vector3(0, 0.5, 0)), 0xfde047, 10);
    }
    if (k === "c" || k === "f") openDharmaChapter();
    if (k === "g") triggerMelee();
    if (k === "q") triggerParry();
    if (k === "1") triggerAstra("agneyastra");
    if (k === "2") triggerAstra("varunastra");
    if (k === "3") triggerAstra("brahmastra");
    if (k === "4") triggerAstra("ultimate");
    if (k === "e") {
      state.inVimana = false;
      if (state.inChariot) {
        state.inChariot = false;
        playerMesh.position.set(rathaMesh.position.x - 2.6, terrainHeight(rathaMesh.position.x - 2.6, rathaMesh.position.z), rathaMesh.position.z);
      } else if (playerMesh.position.distanceTo(rathaMesh.position) < 9) {
        state.inChariot = true;
        state.rodeChariot = true;
        showToast(`Mounted ${YUGAS[state.yugaId].chariotName}!`);
        syncHud();
      }
    }
    if (k === "v") {
      state.inChariot = false;
      if (state.inVimana) {
        state.inVimana = false;
        playerMesh.position.set(vimanaMesh.position.x + 2.5, terrainHeight(vimanaMesh.position.x + 2.5, vimanaMesh.position.z), vimanaMesh.position.z);
      } else if (playerMesh.position.distanceTo(vimanaMesh.position) < 12) {
        state.inVimana = true;
        state.flewVimana = true;
        showToast(`Soaring in ${YUGAS[state.yugaId].vimanaName}!`);
        syncHud();
      }
    }
  });
  window.addEventListener("keyup", (e) => (keys[e.key.toLowerCase()] = false));

  renderer.domElement.addEventListener("contextmenu", (e) => e.preventDefault());
  renderer.domElement.addEventListener("mousedown", (e) => {
    if (
      hudRefs.dharmaModal.classList.contains("open") ||
      hudRefs.modelsModal.classList.contains("open") ||
      (hudRefs.ledgerModal && hudRefs.ledgerModal.classList.contains("open")) ||
      (hudRefs.endingModal && hudRefs.endingModal.classList.contains("open"))
    ) {
      return;
    }
    if (e.button === 2) dragging = true;
    else if (e.button === 0) {
      yugaAudio.playBow();
      fireBolt(0xffe066, 30, 0.24);
    }
  });
  window.addEventListener("mouseup", () => (dragging = false));
  window.addEventListener("mousemove", (e) => {
    if (!dragging) return;
    yaw -= e.movementX * 0.0055;
    pitch = Math.max(0.08, Math.min(0.85, pitch + e.movementY * 0.004));
  });

  // Single-finger touch orbit camera for Android/mobile browsers
  let lastTouchX = null;
  let lastTouchY = null;
  renderer.domElement.addEventListener("touchstart", (e) => {
    if (e.touches.length === 1) {
      lastTouchX = e.touches[0].clientX;
      lastTouchY = e.touches[0].clientY;
    }
  }, { passive: true });
  renderer.domElement.addEventListener("touchmove", (e) => {
    if (e.touches.length === 1 && lastTouchX !== null) {
      const dx = e.touches[0].clientX - lastTouchX;
      const dy = e.touches[0].clientY - lastTouchY;
      lastTouchX = e.touches[0].clientX;
      lastTouchY = e.touches[0].clientY;
      yaw -= dx * 0.0065;
      pitch = Math.max(0.08, Math.min(0.85, pitch + dy * 0.0045));
    }
  }, { passive: true });
  renderer.domElement.addEventListener("touchend", () => {
    lastTouchX = null;
    lastTouchY = null;
  }, { passive: true });
  renderer.domElement.addEventListener("touchcancel", () => {
    lastTouchX = null;
    lastTouchY = null;
  }, { passive: true });

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    composer.setSize(window.innerWidth, window.innerHeight);
  });

  hudRefs.switchBtn.onclick = () => {
    state = switchYugaState(state);
    buildWorldForYuga();
  };
  hudRefs.muteBtn.onclick = () => {
    const muted = yugaAudio.toggleMute();
    hudRefs.muteBtn.textContent = muted ? "SFX OFF" : "SFX ON";
  };

  function drawMinimap() {
    const ctx = hudRefs.minimapCtx;
    const w = hudRefs.minimap.width;
    const h = hudRefs.minimap.height;
    ctx.fillStyle = "#0b111a";
    ctx.fillRect(0, 0, w, h);
    const toMini = (wx, wz) => [w / 2 + wx * 1.15, h * 0.65 + wz * 1.1];
    const [, ry] = toMini(0, -36);
    ctx.fillStyle = "#1d4ed8";
    ctx.fillRect(0, ry - 4, w, 8);
    ctx.fillStyle = "#ef4444";
    enemies.forEach((e) => {
      const [ex, ez] = toMini(e.mesh.position.x, e.mesh.position.z);
      ctx.beginPath();
      ctx.arc(ex, ez, 3, 0, Math.PI * 2);
      ctx.fill();
    });
    if (!state.miniBossDefeated && miniBossMesh) {
      const [mx, mz] = toMini(miniBossMesh.position.x, miniBossMesh.position.z);
      ctx.fillStyle = "#c084fc";
      ctx.beginPath();
      ctx.arc(mx, mz, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
    if (!state.bossDefeated && bossMesh) {
      const [bx, bz] = toMini(bossMesh.position.x, bossMesh.position.z);
      ctx.fillStyle = "#fb7185";
      ctx.beginPath();
      ctx.arc(bx, bz, 5.5, 0, Math.PI * 2);
      ctx.fill();
    }
    const [px, pz] = toMini(playerMesh.position.x, playerMesh.position.z);
    ctx.fillStyle = "#fde047";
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

    if (dodgeTimer > 0) dodgeTimer -= dt;
    if (dodgeCooldown > 0) dodgeCooldown -= dt;
    if (parryTimer > 0) parryTimer -= dt;
    if (parryCooldown > 0) parryCooldown -= dt;
    if (meleeCd > 0) meleeCd -= dt;
    if (state.ultimateTimer > 0) state.ultimateTimer = Math.max(0, state.ultimateTimer - dt);
    if (state.tapas < state.maxTapas) state.tapas = Math.min(state.maxTapas, state.tapas + dt * 5.8);

    // Rotate Chakravyuha rings in Dvapara
    chakravyuhaRings.forEach((ring) => {
      ring.rotation.z += dt * (ring.userData.rotSpeed || 0.4);
    });

    [playerMesh, companionMesh, miniBossMesh, bossMesh, ...enemies.map((e) => e.mesh)].forEach(
      (m) => m && m.userData.mixer && m.userData.mixer.update(dt)
    );

    const move = new THREE.Vector3();
    const forward = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw));
    const right = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
    const inModal =
      hudRefs.dharmaModal.classList.contains("open") ||
      hudRefs.modelsModal.classList.contains("open") ||
      (hudRefs.ledgerModal && hudRefs.ledgerModal.classList.contains("open")) ||
      (hudRefs.endingModal && hudRefs.endingModal.classList.contains("open"));

    if (!inModal) {
      if (keys["w"]) move.add(forward);
      if (keys["s"]) move.sub(forward);
      if (keys["d"]) move.add(right);
      if (keys["a"]) move.sub(right);
    }

    const role = getActiveRole();
    const speed = (dodgeTimer > 0 ? 23 : state.inVimana ? 26 : state.inChariot ? 20 : keys["shift"] ? 13.5 : 9.2) * role.speedMult;
    if (move.lengthSq() > 0 || dodgeTimer > 0) {
      if (move.lengthSq() === 0) move.copy(forward);
      playGlbAnim(playerMesh, dodgeTimer > 0 || keys["shift"] ? "run" : "walk");
      move.normalize().multiplyScalar(speed * dt);
      if (state.inVimana) {
        vimanaMesh.position.x += move.x;
        vimanaMesh.position.z += move.z;
        vimanaMesh.position.y = terrainHeight(vimanaMesh.position.x, vimanaMesh.position.z) + 5.8 + Math.sin(t * 2.5) * 0.35;
        vimanaMesh.rotation.y = Math.atan2(move.x, move.z);
        playerMesh.position.copy(vimanaMesh.position).add(new THREE.Vector3(0, 0.4, 0));
      } else if (state.inChariot) {
        rathaMesh.position.x += move.x;
        rathaMesh.position.z += move.z;
        rathaMesh.position.y = terrainHeight(rathaMesh.position.x, rathaMesh.position.z);
        rathaMesh.rotation.y = Math.atan2(move.x, move.z);
        rathaMesh.userData.wheels.forEach((w) => (w.rotation.x += dt * 7.5));
        playerMesh.position.copy(rathaMesh.position).add(new THREE.Vector3(0, 0.9, -0.2));
      } else {
        playerMesh.position.x += move.x;
        playerMesh.position.z += move.z;
        playerMesh.position.y = terrainHeight(playerMesh.position.x, playerMesh.position.z);
        playerMesh.rotation.y = Math.atan2(move.x, move.z);
      }
    } else {
      playGlbAnim(playerMesh, "idle");
    }

    // Update current biome zone indicator
    const zones = YUGAS[state.yugaId].zones;
    let nearestZone = zones[0].name;
    let bestZD = Infinity;
    for (const z of zones) {
      const d = Math.hypot(playerMesh.position.x - z.center[0], playerMesh.position.z - z.center[1]);
      if (d < bestZD) {
        bestZD = d;
        nearestZone = z.name;
      }
    }
    if (nearestZone !== state.currentZone) {
      state.currentZone = nearestZone;
      syncHud();
    }

    // Parry shield + Ultimate orbiting chakras
    parryShieldMesh.visible = parryTimer > 0;
    parryShieldMesh.position.copy(playerMesh.position).add(new THREE.Vector3(0, 1.1, 0));
    parryShieldMesh.rotation.y = t * 4;

    ultimateChakras.forEach((c, idx) => {
      c.visible = state.ultimateTimer > 0;
      if (c.visible) {
        const a = t * 4.5 + (Math.PI * 2 * idx) / ultimateChakras.length;
        c.position.set(playerMesh.position.x + Math.cos(a) * 3.1, playerMesh.position.y + 1.3, playerMesh.position.z + Math.sin(a) * 3.1);
        c.rotation.x = Math.PI / 2;
        c.rotation.z = t * 8;
        enemies.forEach((e) => {
          if (c.position.distanceTo(e.mesh.position) < 1.8) damageEnemy(e, 2, "scout", new THREE.Vector3(0, 0, 1));
        });
      }
    });

    // Companion AI follow, attack, heal
    if (companionMesh) {
      const goal = playerMesh.position.clone().add(new THREE.Vector3(-3.6, 0, 2.2));
      goal.y = terrainHeight(goal.x, goal.z);
      companionMesh.position.lerp(goal, Math.min(1, dt * 3));
      compAtkCd -= dt;
      if (compAtkCd <= 0 && enemies.length > 0) {
        compAtkCd = 1.6;
        const target = enemies[0];
        const dir = target.mesh.position.clone().sub(companionMesh.position).setY(0).normalize();
        fireBolt(0x38bdf8, 22, 0.2, companionMesh.position.clone().add(new THREE.Vector3(0, 1.4, 0)), dir);
      }
      compHealCd -= dt;
      if (compHealCd <= 0) {
        compHealCd = 10;
        state.hp = Math.min(state.maxHp, state.hp + 10);
        syncHud();
      }
    }

    // Scout AI
    enemies.forEach((e) => {
      const dist = e.mesh.position.distanceTo(playerMesh.position);
      if (dist < 32) {
        e.mesh.lookAt(playerMesh.position.x, e.mesh.position.y, playerMesh.position.z);
        if (dist > (e.isRanged ? 11 : 2.6)) {
          const dir = playerMesh.position.clone().sub(e.mesh.position).setY(0).normalize();
          e.mesh.position.addScaledVector(dir, 3.6 * dt);
          e.mesh.position.y = terrainHeight(e.mesh.position.x, e.mesh.position.z);
        }
        e.cd -= dt;
        if (e.cd <= 0) {
          e.cd = e.isRanged ? 2.2 : 1.7;
          if (e.isRanged || dist < 4.5) {
            const dir = playerMesh.position.clone().sub(e.mesh.position).setY(0).normalize();
            const orb = new THREE.Mesh(new THREE.SphereGeometry(0.28, 7, 7), new THREE.MeshBasicMaterial({ color: 0xf43f5e }));
            orb.position.copy(e.mesh.position).add(new THREE.Vector3(0, 1.3, 0));
            scene.add(orb);
            enemyProjectiles.push({ mesh: orb, vel: dir.multiplyScalar(18), life: 2.3, dmg: 10 });
          }
        }
      }
    });

    // Player projectiles hit detection
    for (let i = projectiles.length - 1; i >= 0; i--) {
      const p = projectiles[i];
      p.mesh.position.addScaledVector(p.vel, dt);
      p.life -= dt;
      let hit = false;
      for (const e of enemies) {
        if (p.mesh.position.distanceTo(e.mesh.position.clone().add(new THREE.Vector3(0, 1.1, 0))) < 1.6) {
          damageEnemy(e, p.damage, "scout", p.vel);
          hit = true;
          break;
        }
      }
      if (!hit && !state.miniBossDefeated && miniBossMesh && p.mesh.position.distanceTo(miniBossMesh.position.clone().add(new THREE.Vector3(0, 1.4, 0))) < 2.2) {
        damageEnemy(miniBossMesh, p.damage, "miniboss", p.vel);
        hit = true;
      }
      if (!hit && !state.bossDefeated && bossMesh && p.mesh.position.distanceTo(bossMesh.position.clone().add(new THREE.Vector3(0, 1.8, 0))) < 2.8) {
        damageEnemy(bossMesh, p.damage, "boss", p.vel);
        hit = true;
      }
      if (hit || p.life <= 0) {
        scene.remove(p.mesh);
        projectiles.splice(i, 1);
      }
    }

    // Mini-Boss & Final Boss Attacks
    const activeBoss = !state.bossDefeated && playerMesh.position.distanceTo(bossMesh.position) < 34 ? bossMesh : !state.miniBossDefeated && playerMesh.position.distanceTo(miniBossMesh.position) < 26 ? miniBossMesh : null;
    if (activeBoss) {
      activeBoss.lookAt(playerMesh.position.x, activeBoss.position.y, playerMesh.position.z);
      if (bossTelegraphTimer > 0) {
        bossTelegraphTimer -= dt;
        bossTelegraphRing.position.set(activeBoss.position.x, activeBoss.position.y + 0.25, activeBoss.position.z);
        bossTelegraphRing.visible = true;
        bossTelegraphRing.scale.setScalar(1 + Math.sin(t * 20) * 0.16);
        if (bossTelegraphTimer <= 0) {
          bossTelegraphRing.visible = false;
          const baseAng = Math.atan2(playerMesh.position.x - activeBoss.position.x, playerMesh.position.z - activeBoss.position.z);
          const offsets = activeBoss === bossMesh ? [-0.45, -0.22, 0, 0.22, 0.45] : [-0.28, 0, 0.28];
          for (const offset of offsets) {
            const orb = new THREE.Mesh(
              new THREE.SphereGeometry(0.36, 8, 8),
              new THREE.MeshBasicMaterial({ color: activeBoss === bossMesh ? 0xff3b3b : 0xc084fc })
            );
            orb.position.copy(activeBoss.position).add(new THREE.Vector3(0, 2.0, 0));
            scene.add(orb);
            enemyProjectiles.push({
              mesh: orb,
              vel: new THREE.Vector3(Math.sin(baseAng + offset), 0, Math.cos(baseAng + offset)).multiplyScalar(22),
              life: 2.6,
              dmg: activeBoss === bossMesh ? 16 : 12
            });
          }
        }
      } else {
        bossAttackTimer -= dt;
        if (bossAttackTimer <= 0) {
          bossTelegraphTimer = 0.8;
          bossAttackTimer = activeBoss === bossMesh && state.bossHp < state.bossMaxHp * 0.5 ? 1.8 : 2.6;
        }
      }
    } else if (bossTelegraphRing) {
      bossTelegraphRing.visible = false;
    }

    // Enemy projectiles + Sekiro Perfect Parry reflection
    for (let i = enemyProjectiles.length - 1; i >= 0; i--) {
      const ep = enemyProjectiles[i];
      ep.mesh.position.addScaledVector(ep.vel, dt);
      ep.life -= dt;
      const distP = ep.mesh.position.distanceTo(playerMesh.position.clone().add(new THREE.Vector3(0, 1.1, 0)));
      if (parryTimer > 0 && distP < 2.2) {
        yugaAudio.playParry();
        state.tapas = Math.min(state.maxTapas, state.tapas + 12);
        spawnParticles(ep.mesh.position, 0xfef08a, 14);
        fireBolt(0xfde047, 58, 0.3, ep.mesh.position, ep.vel.clone().negate());
        showToast("PERFECT PARRY! Bolt Reflected!");
        scene.remove(ep.mesh);
        enemyProjectiles.splice(i, 1);
        syncHud();
        continue;
      }
      if (dodgeTimer <= 0 && distP < 1.35) {
        state.hp = Math.max(0, state.hp - (ep.dmg || 12));
        if (state.hp <= 0) {
          state.hp = state.maxHp;
          playerMesh.position.set(0, terrainHeight(0, 12), 12);
          showToast("Revived at Sacred Mandapa — Stand Firm!");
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

    const camDist = inModal ? 4.4 : state.inVimana ? 15 : state.inChariot ? 13 : 9.2;
    const targetPos = playerMesh.position.clone().add(new THREE.Vector3(0, inModal ? 1.55 : 1.85, 0));
    const desiredCam = new THREE.Vector3(
      targetPos.x + Math.sin(yaw) * Math.cos(pitch) * camDist,
      targetPos.y + Math.sin(pitch) * camDist,
      targetPos.z + Math.cos(yaw) * Math.cos(pitch) * camDist
    );
    smoothCamPos.lerp(desiredCam, 0.14);
    camera.position.copy(smoothCamPos);
    camera.lookAt(targetPos);

    drawMinimap();
    composer.render();
  }

  requestAnimationFrame(animate);
}
