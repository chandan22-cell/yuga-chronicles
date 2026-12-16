import * as THREE from "https://esm.sh/three@0.170.0";
import { EffectComposer } from "https://esm.sh/three@0.170.0/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "https://esm.sh/three@0.170.0/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "https://esm.sh/three@0.170.0/examples/jsm/postprocessing/UnrealBloomPass.js";
import { Sky } from "https://esm.sh/three@0.170.0/examples/jsm/objects/Sky.js";
import { GLTFLoader } from "https://esm.sh/three@0.170.0/examples/jsm/loaders/GLTFLoader.js";
import * as SkeletonUtils from "https://esm.sh/three@0.170.0/examples/jsm/utils/SkeletonUtils.js";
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

function createPlaceholderWarrior(tunicHex, isBoss) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.28, 0.75, 4, 10),
    new THREE.MeshStandardMaterial({ color: tunicHex, roughness: 0.6 })
  );
  body.position.y = 0.9;
  g.add(body);
  g.scale.setScalar(isBoss ? 1.8 : 1.0);
  g.userData = { mixer: null, actions: {}, activeAction: null };
  return g;
}

function createRathaMesh(bannerColorHex) {
  const ratha = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(2.15, 0.95, 2.75),
    new THREE.MeshStandardMaterial({ color: 0xb88428, metalness: 0.3, roughness: 0.5 })
  );
  body.position.y = 1.1;
  body.castShadow = true;
  ratha.add(body);
  const canopy = new THREE.Mesh(new THREE.ConeGeometry(1.6, 1.15, 4), new THREE.MeshStandardMaterial({ color: 0x881b1b, roughness: 0.65 }));
  canopy.position.y = 2.95;
  canopy.rotation.y = Math.PI / 4;
  ratha.add(canopy);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.5, 8), new THREE.MeshStandardMaterial({ color: 0xd4a024 }));
  pole.position.set(0, 4.15, -0.7);
  ratha.add(pole);
  const banner = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.68, 8, 2), new THREE.MeshStandardMaterial({ color: bannerColorHex, side: THREE.DoubleSide }));
  banner.position.set(0.55, 5.0, -0.7);
  ratha.add(banner);
  const wheels = [];
  for (const wx of [-1.2, 1.2]) {
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.09, 8, 20), new THREE.MeshStandardMaterial({ color: 0x8f6218 }));
    wheel.rotation.y = Math.PI / 2;
    wheel.position.set(wx, 0.68, 0);
    wheels.push(wheel);
    ratha.add(wheel);
  }
  ratha.userData = { wheels, banner };
  return ratha;
}

export function mountYugaWorld(container, hudRefs) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.68;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(58, window.innerWidth / window.innerHeight, 0.1, 480);

  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 0.14, 0.25, 0.96);
  composer.addPass(bloom);

  const sky = new Sky();
  sky.scale.setScalar(420);
  scene.add(sky);
  const pmrem = new THREE.PMREMGenerator(renderer);

  scene.add(new THREE.HemisphereLight(0xfff5e4, 0x3b4d38, 1.05));
  const sunLight = new THREE.DirectionalLight(0xfff3d6, 1.85);
  sunLight.position.set(45, 65, 45);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  scene.add(sunLight);

  const groundTex = makeCanvasTexture(256, (ctx, s) => {
    ctx.fillStyle = "#e2eadc";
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
  const groundMat = new THREE.MeshStandardMaterial({ map: groundTex, roughness: 0.88 });
  const ground = new THREE.Mesh(groundGeo, groundMat);
  ground.receiveShadow = true;
  scene.add(ground);

  const river = new THREE.Mesh(
    new THREE.PlaneGeometry(240, 14),
    new THREE.MeshStandardMaterial({ color: 0x1e88a8, roughness: 0.14, metalness: 0.6 })
  );
  river.rotation.x = -Math.PI / 2;
  river.position.set(0, 0.08, -36);
  scene.add(river);

  // Winding Flagstone Path from Spawn -> Mandapa -> River Bridge
  const pathMat = new THREE.MeshStandardMaterial({ color: 0x9c8b70, roughness: 0.92 });
  for (let i = 0; i < 24; i++) {
    const pz = 14 - i * 2.2;
    const px = Math.sin(i * 0.25) * 2.2;
    const slab = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.14, 1.7), pathMat);
    slab.position.set(px, terrainHeight(px, pz) + 0.06, pz);
    slab.rotation.y = Math.cos(i * 0.25) * 0.15;
    slab.receiveShadow = true;
    scene.add(slab);
  }

  // Clustered Boulders for environmental depth
  const rockMat = new THREE.MeshStandardMaterial({ color: 0x6b6861, roughness: 0.9 });
  for (const [rx, rz, rs] of [[-12, 8, 1.4], [14, -6, 1.8], [-28, -24, 2.2], [22, -26, 1.9], [-10, -45, 2.4], [12, -46, 2.0]]) {
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(rs, 1), rockMat);
    rock.position.set(rx, terrainHeight(rx, rz) + rs * 0.45, rz);
    rock.scale.y = 0.68;
    rock.castShadow = true;
    rock.receiveShadow = true;
    scene.add(rock);
  }

  const stoneMat = new THREE.MeshStandardMaterial({ color: 0xb89f78, roughness: 0.85 });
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
  mandapa.position.set(-20, 0, -14);
  scene.add(mandapa);

  for (let i = 0; i < 24; i++) {
    const ang = (i * 2.39996) % (Math.PI * 2);
    const rad = 26 + ((i * 7) % 45);
    const tx = Math.cos(ang) * rad;
    const tz = Math.sin(ang) * rad;
    if (Math.abs(tz + 36) < 11) continue;
    const tree = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.42, 3.2, 6), new THREE.MeshStandardMaterial({ color: 0x5c4028, roughness: 0.9 }));
    trunk.position.y = 1.6;
    const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(2.0, 1), new THREE.MeshStandardMaterial({ color: 0x2f632b, roughness: 0.85 }));
    crown.position.y = 4.0;
    tree.add(trunk, crown);
    tree.position.set(tx, terrainHeight(tx, tz), tz);
    scene.add(tree);
  }

  for (let i = 0; i < 18; i++) {
    const angle = (i / 18) * Math.PI * 2;
    const dist = 94 + (i % 3) * 14;
    const h = 25 + (i % 4) * 10;
    const peak = new THREE.Mesh(new THREE.ConeGeometry(19, h, 7), new THREE.MeshStandardMaterial({ color: 0x3b4d47, roughness: 0.92 }));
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
      const head = await fetch(`./assets/${filename}`, { method: "HEAD" });
      if (!head.ok) return null;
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
    if (!gltf) return;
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
          obj.material.color.lerp(new THREE.Color(tintHex), 0.45);
        }
      }
    });
    const wrapper = new THREE.Group();
    wrapper.add(model);
    wrapper.position.copy(targetHolder.get().position);
    wrapper.rotation.copy(targetHolder.get().rotation);
    const mixer = new THREE.AnimationMixer(model);
    const actions = {};
    gltf.animations.forEach((clip) => (actions[clip.name.toLowerCase()] = mixer.clipAction(clip)));
    const idle = actions["idle"] || Object.values(actions)[0] || null;
    if (idle) idle.play();
    wrapper.userData = { mixer, actions, activeAction: idle };
    scene.remove(targetHolder.get());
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

  const keys = {};
  let yaw = 0;
  let pitch = 0.28;
  let dragging = false;
  let bossAttackTimer = 2.4;
  let bossTelegraphTimer = 0;
  let dodgeTimer = 0;
  let dodgeCooldown = 0;
  const smoothCamPos = new THREE.Vector3(0, 6, 20);

  function showToast(msg) {
    if (!hudRefs.toast) return;
    hudRefs.toast.textContent = msg;
    hudRefs.toast.classList.add("visible");
    clearTimeout(hudRefs._toastTimer);
    hudRefs._toastTimer = setTimeout(() => hudRefs.toast.classList.remove("visible"), 3600);
  }

  function spawnParticles(pos, colorHex, count = 14) {
    for (let i = 0; i < count; i++) {
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.15, 6, 6), new THREE.MeshBasicMaterial({ color: colorHex }));
      p.position.copy(pos);
      p.userData = { vel: new THREE.Vector3((Math.random() - 0.5) * 9, Math.random() * 6 + 2, (Math.random() - 0.5) * 9), life: 0.6 };
      scene.add(p);
      particles.push(p);
    }
  }

  function openDharmaChapter() {
    const list = DHARMA_CHAPTERS[state.yugaId];
    const idx = chapterIdx[state.yugaId] % list.length;
    const ch = list[idx];
    hudRefs.dharmaChapterTitle.textContent = ch.title;
    hudRefs.dharmaSpeaker.textContent = ch.speaker;
    hudRefs.dharmaText.textContent = ch.dilemma;
    hudRefs.dharmaWisdom.style.display = "none";
    hudRefs.dharmaChoices.innerHTML = "";
    ch.choices.forEach((choice) => {
      const btn = document.createElement("button");
      btn.className = "choice-btn";
      btn.textContent = choice.label;
      btn.onclick = () => {
        state = applyDharmaChoice(state, choice);
        state.talkedToCompanion = true;
        chapterIdx[state.yugaId] = (idx + 1) % list.length;
        hudRefs.dharmaWisdom.textContent = choice.wisdom;
        hudRefs.dharmaWisdom.style.display = "block";
        Array.from(hudRefs.dharmaChoices.children).forEach((b) => (b.disabled = true));
        yugaAudio.playShankha();
        syncHud();
      };
      hudRefs.dharmaChoices.appendChild(btn);
    });
    hudRefs.dharmaModal.classList.add("open");
  }

  hudRefs.dharmaBtn.onclick = openDharmaChapter;
  hudRefs.dharmaCloseBtn.onclick = () => hudRefs.dharmaModal.classList.remove("open");
  hudRefs.modelsBtn.onclick = () => hudRefs.modelsModal.classList.add("open");
  hudRefs.modelsCloseBtn.onclick = () => hudRefs.modelsModal.classList.remove("open");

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

    playerMesh = createPlaceholderWarrior(yuga.heroTunic, false);
    playerMesh.position.set(0, terrainHeight(0, 12), 12);
    scene.add(playerMesh);

    companionMesh = createPlaceholderWarrior(0xc93b3b, false);
    companionMesh.position.set(-7.5, terrainHeight(-7.5, -2), -2);
    scene.add(companionMesh);

    rathaMesh = createRathaMesh(yuga.bannerColor);
    rathaMesh.position.set(7.2, terrainHeight(7.2, 6), 6);
    scene.add(rathaMesh);

    [[-14, -22], [14, -20], [0, -28]].forEach(([sx, sz], idx) => {
      const m = createPlaceholderWarrior(0x7f1d1d, false);
      m.position.set(sx, terrainHeight(sx, sz), sz);
      scene.add(m);
      const enemyObj = { id: idx, mesh: m, hp: 70 };
      enemies.push(enemyObj);
      tryUpgradeToGlb("companion.glb", { get: () => enemyObj.mesh, set: (v) => (enemyObj.mesh = v) }, 1.85, 0x991b1b);
    });

    bossMesh = createPlaceholderWarrior(0x4c101d, true);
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

    const heroFile = state.yugaId === "treta" ? "rama.glb" : "arjuna.glb";
    tryUpgradeToGlb(heroFile, { get: () => playerMesh, set: (v) => (playerMesh = v) }, 1.85, yuga.heroTunic);
    tryUpgradeToGlb("companion.glb", { get: () => companionMesh, set: (v) => (companionMesh = v) }, 1.85, 0xd97706);
    tryUpgradeToGlb("boss.glb", { get: () => bossMesh, set: (v) => (bossMesh = v) }, 3.4, 0x991b1b);

    syncHud();
    updateAssetBadge();
  }

  function syncHud() {
    const yuga = YUGAS[state.yugaId];
    hudRefs.heroTitle.textContent = `${yuga.hero} · ${yuga.title}`;
    hudRefs.hpVal.textContent = `${Math.ceil(state.hp)}/${state.maxHp}`;
    hudRefs.hpBar.style.width = `${(state.hp / state.maxHp) * 100}%`;
    hudRefs.tapasVal.textContent = `${Math.floor(state.tapas)}/${state.maxTapas}`;
    hudRefs.tapasBar.style.width = `${(state.tapas / state.maxTapas) * 100}%`;
    hudRefs.dharmaVal.textContent = `${state.dharma}/100`;
    hudRefs.defeatedVal.textContent = `Defeated: ${state.defeated}`;

    const objs = getChronicleObjectives(state);
    hudRefs.objectivesList.innerHTML = objs
      .map((o) => `<li class="${o.done ? "done" : ""}">${o.done ? "✔" : "○"} ${o.label}</li>`)
      .join("");
  }

  function fireBolt(colorHex, damage, radius) {
    const bolt = new THREE.Mesh(new THREE.SphereGeometry(radius, 8, 8), new THREE.MeshBasicMaterial({ color: colorHex }));
    bolt.position.copy(playerMesh.position).add(new THREE.Vector3(0, 1.4, 0));
    const dir = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw)).normalize();
    scene.add(bolt);
    projectiles.push({ mesh: bolt, vel: dir.multiplyScalar(44), damage, life: 1.8 });
  }

  function damageEnemy(target, dmg, isBoss, hitVel) {
    if (isBoss) {
      if (state.bossDefeated) return;
      state.bossHp = Math.max(0, state.bossHp - dmg);
      spawnParticles(bossMesh.position.clone().add(new THREE.Vector3(0, 2.0, 0)), 0xff4d4d, 16);
      if (state.bossHp <= 0) {
        state.bossDefeated = true;
        state.defeated += 1;
        state.dharma = Math.min(100, state.dharma + 25);
        bossMesh.visible = false;
        bossTelegraphRing.visible = false;
        yugaAudio.playShankha();
        showToast(`Victory! ${YUGAS[state.yugaId].bossName} defeated! (+25 Dharma)`);
      }
    } else {
      target.hp -= dmg;
      // Knockback on hit
      const kb = hitVel.clone().normalize().multiplyScalar(0.8);
      target.mesh.position.x += kb.x;
      target.mesh.position.z += kb.z;
      spawnParticles(target.mesh.position.clone().add(new THREE.Vector3(0, 1.2, 0)), 0xfbbf24, 12);
      if (target.hp <= 0) {
        scene.remove(target.mesh);
        enemies = enemies.filter((e) => e !== target);
        state.defeated += 1;
        state.scoutsDefeated += 1;
        state.dharma = Math.min(100, state.dharma + 10);
      }
    }
    syncHud();
  }

  window.addEventListener("keydown", (e) => {
    const k = e.key.toLowerCase();
    keys[k] = true;
    if (e.code === "Space" && dodgeCooldown <= 0 && !state.inChariot) {
      dodgeTimer = 0.28;
      dodgeCooldown = 0.85;
      spawnParticles(playerMesh.position.clone().add(new THREE.Vector3(0, 0.5, 0)), 0xfde047, 8);
    }
    if (k === "c" || k === "f") openDharmaChapter();
    if (k === "1" || k === "2" || k === "3") {
      const id = k === "1" ? "agneyastra" : k === "2" ? "varunastra" : "brahmastra";
      const res = castAstraState(state, id);
      if (res.ok) {
        state = res.state;
        yugaAudio.playShankha();
        if (id === "varunastra") {
          spawnParticles(playerMesh.position.clone().add(new THREE.Vector3(0, 1.2, 0)), 0x38bdf8, 18);
          showToast("Varunastra: +30 Prana restored!");
        } else {
          fireBolt(id === "brahmastra" ? 0xfef08a : 0xff6b35, res.astra.damage, id === "brahmastra" ? 0.55 : 0.35);
          showToast(`${res.astra.label} unleashed!`);
        }
        syncHud();
      }
    }
    if (k === "e") {
      if (state.inChariot) {
        state.inChariot = false;
        playerMesh.position.set(rathaMesh.position.x - 2.6, terrainHeight(rathaMesh.position.x - 2.6, rathaMesh.position.z), rathaMesh.position.z);
      } else if (playerMesh.position.distanceTo(rathaMesh.position) < 8) {
        state.inChariot = true;
        state.rodeChariot = true;
        syncHud();
      }
    }
  });
  window.addEventListener("keyup", (e) => (keys[e.key.toLowerCase()] = false));

  renderer.domElement.addEventListener("contextmenu", (e) => e.preventDefault());
  renderer.domElement.addEventListener("mousedown", (e) => {
    if (hudRefs.dharmaModal.classList.contains("open") || hudRefs.modelsModal.classList.contains("open")) return;
    if (e.button === 2) dragging = true;
    else if (e.button === 0) fireBolt(0xffe066, 26, 0.22);
  });
  window.addEventListener("mouseup", () => (dragging = false));
  window.addEventListener("mousemove", (e) => {
    if (!dragging) return;
    yaw -= e.movementX * 0.0055;
    pitch = Math.max(0.08, Math.min(0.85, pitch + e.movementY * 0.004));
  });

  hudRefs.switchBtn.onclick = () => {
    state = switchYugaState(state);
    buildWorldForYuga();
  };
  hudRefs.muteBtn.onclick = () => {
    const muted = yugaAudio.toggleMute();
    hudRefs.muteBtn.textContent = muted ? "🔇 Muted" : "🔊 SFX";
  };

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

    if (dodgeTimer > 0) dodgeTimer -= dt;
    if (dodgeCooldown > 0) dodgeCooldown -= dt;
    if (state.tapas < state.maxTapas) state.tapas = Math.min(state.maxTapas, state.tapas + dt * 4.5);

    [playerMesh, companionMesh, bossMesh, ...enemies.map((e) => e.mesh)].forEach((m) => m && m.userData.mixer && m.userData.mixer.update(dt));

    const move = new THREE.Vector3();
    const forward = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw));
    const right = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
    const inDialogue = hudRefs.dharmaModal.classList.contains("open");
    if (!inDialogue && !hudRefs.modelsModal.classList.contains("open")) {
      if (keys["w"]) move.add(forward);
      if (keys["s"]) move.sub(forward);
      if (keys["d"]) move.add(right);
      if (keys["a"]) move.sub(right);
    }

    const speed = dodgeTimer > 0 ? 22 : state.inChariot ? 20 : keys["shift"] ? 13 : 8.5;
    if (move.lengthSq() > 0 || dodgeTimer > 0) {
      if (move.lengthSq() === 0) move.copy(forward);
      playGlbAnim(playerMesh, dodgeTimer > 0 || keys["shift"] ? "run" : "walk");
      move.normalize().multiplyScalar(speed * dt);
      if (state.inChariot) {
        rathaMesh.position.x += move.x;
        rathaMesh.position.z += move.z;
        rathaMesh.position.y = terrainHeight(rathaMesh.position.x, rathaMesh.position.z);
        rathaMesh.rotation.y = Math.atan2(move.x, move.z);
        rathaMesh.userData.wheels.forEach((w) => (w.rotation.x += dt * 7));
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

    for (let i = projectiles.length - 1; i >= 0; i--) {
      const p = projectiles[i];
      p.mesh.position.addScaledVector(p.vel, dt);
      p.life -= dt;
      let hit = false;
      for (const e of enemies) {
        if (p.mesh.position.distanceTo(e.mesh.position.clone().add(new THREE.Vector3(0, 1.1, 0))) < 1.55) {
          damageEnemy(e, p.damage, false, p.vel);
          hit = true;
          break;
        }
      }
      if (!hit && !state.bossDefeated && p.mesh.position.distanceTo(bossMesh.position.clone().add(new THREE.Vector3(0, 1.8, 0))) < 2.6) {
        damageEnemy(bossMesh, p.damage, true, p.vel);
        hit = true;
      }
      if (hit || p.life <= 0) { scene.remove(p.mesh); projectiles.splice(i, 1); }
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
        if (bossAttackTimer <= 0) { bossTelegraphTimer = 0.85; bossAttackTimer = 2.8; }
      }
    }

    for (let i = enemyProjectiles.length - 1; i >= 0; i--) {
      const ep = enemyProjectiles[i];
      ep.mesh.position.addScaledVector(ep.vel, dt);
      ep.life -= dt;
      if (dodgeTimer <= 0 && ep.mesh.position.distanceTo(playerMesh.position.clone().add(new THREE.Vector3(0, 1.1, 0))) < 1.35) {
        state.hp = Math.max(0, state.hp - 12);
        if (state.hp <= 0) { state.hp = state.maxHp; playerMesh.position.set(0, terrainHeight(0, 12), 12); }
        syncHud();
        scene.remove(ep.mesh);
        enemyProjectiles.splice(i, 1);
        continue;
      }
      if (ep.life <= 0) { scene.remove(ep.mesh); enemyProjectiles.splice(i, 1); }
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.position.addScaledVector(pt.userData.vel, dt);
      pt.userData.vel.y -= 14 * dt;
      pt.userData.life -= dt;
      if (pt.userData.life <= 0) { scene.remove(pt); particles.splice(i, 1); }
    }

    // Smooth cinematic camera (over-the-shoulder zoom during Dharma dialogue)
    const camDist = inDialogue ? 4.2 : state.inChariot ? 12.5 : 8.8;
    const targetPos = playerMesh.position.clone().add(new THREE.Vector3(0, inDialogue ? 1.55 : 1.8, 0));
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