import * as THREE from "https://esm.sh/three@0.170.0";
import { EffectComposer } from "https://esm.sh/three@0.170.0/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "https://esm.sh/three@0.170.0/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "https://esm.sh/three@0.170.0/examples/jsm/postprocessing/UnrealBloomPass.js";
import { Sky } from "https://esm.sh/three@0.170.0/examples/jsm/objects/Sky.js";
import { GLTFLoader } from "https://esm.sh/three@0.170.0/examples/jsm/loaders/GLTFLoader.js";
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

function createPlaceholderWarrior(tunicHex, capeHex, isBoss) {
  const g = new THREE.Group();
  const s = isBoss ? 1.85 : 1.0;
  const body = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.28, 0.75, 4, 10),
    new THREE.MeshStandardMaterial({ color: tunicHex, roughness: 0.5 })
  );
  body.position.y = 0.9;
  body.castShadow = true;
  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 12, 12),
    new THREE.MeshStandardMaterial({ color: isBoss ? 0x7c3345 : 0xe0b088, roughness: 0.6 })
  );
  head.position.y = 1.62;
  const cape = new THREE.Mesh(
    new THREE.PlaneGeometry(0.58, 0.95),
    new THREE.MeshStandardMaterial({ color: capeHex, side: THREE.DoubleSide })
  );
  cape.position.set(0, 0.95, -0.28);
  cape.rotation.x = 0.2;
  g.add(body, head, cape);
  g.scale.setScalar(s);
  g.userData = { mixer: null, actions: {}, activeAction: null, isCustomGlb: false };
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
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.5, 8), new THREE.MeshStandardMaterial({ color: 0xfacc15 }));
  pole.position.set(0, 4.15, -0.7);
  ratha.add(pole);
  const banner = new THREE.Mesh(
    new THREE.PlaneGeometry(1.1, 0.68, 8, 2),
    new THREE.MeshStandardMaterial({ color: bannerColorHex, side: THREE.DoubleSide })
  );
  banner.position.set(0.55, 5.0, -0.7);
  ratha.add(banner);
  const wheels = [];
  for (const wx of [-1.2, 1.2]) {
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.09, 8, 20), new THREE.MeshStandardMaterial({ color: 0xa16e1b }));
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

  scene.add(new THREE.HemisphereLight(0xfff5e4, 0x3b4d38, 1.15));
  const sunLight = new THREE.DirectionalLight(0xfff3d6, 2.1);
  sunLight.position.set(45, 65, 45);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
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

  const river = new THREE.Mesh(
    new THREE.PlaneGeometry(240, 14),
    new THREE.MeshStandardMaterial({ color: 0x1e88a8, roughness: 0.12, metalness: 0.68 })
  );
  river.rotation.x = -Math.PI / 2;
  river.position.set(0, 0.08, -36);
  scene.add(river);

  const stoneMat = new THREE.MeshStandardMaterial({ color: 0xdcc7a3, roughness: 0.72 });
  const mandapa = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(15, 0.9, 15), stoneMat);
  base.position.y = 0.45;
  mandapa.add(base);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(11.5, 4.0, 4), new THREE.MeshStandardMaterial({ color: 0xc9a370 }));
  roof.position.y = 7.2;
  roof.rotation.y = Math.PI / 4;
  mandapa.add(roof);
  for (const [px, pz] of [[-5.6, -5.6], [5.6, -5.6], [-5.6, 5.6], [5.6, 5.6]]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.5, 4.8, 10), stoneMat);
    col.position.set(px, 3.3, pz);
    mandapa.add(col);
  }
  mandapa.position.set(-20, 0, -14);
  scene.add(mandapa);

  for (let i = 0; i < 18; i++) {
    const angle = (i / 18) * Math.PI * 2;
    const dist = 94 + (i % 3) * 14;
    const h = 25 + (i % 4) * 10;
    const peak = new THREE.Mesh(new THREE.ConeGeometry(19, h, 7), new THREE.MeshStandardMaterial({ color: 0x3b4d47, roughness: 0.92 }));
    peak.position.set(Math.cos(angle) * dist, h / 2 - 2, Math.sin(angle) * dist);
    scene.add(peak);
  }

  const gltfLoader = new GLTFLoader();
  const assetStatus = { "rama.glb": false, "arjuna.glb": false, "companion.glb": false, "boss.glb": false };

  function updateAssetBadge() {
    if (!hudRefs.assetStatusList) return;
    hudRefs.assetStatusList.innerHTML = Object.entries(assetStatus)
      .map(([name, ok]) => `<li>${ok ? "✅ Loaded" : "⏳ Pending"}: <code>docs/assets/${name}</code></li>`)
      .join("");
  }

  async function tryUpgradeToGlb(filename, targetHolder, targetHeightMeters) {
    try {
      const head = await fetch(`./assets/${filename}`, { method: "HEAD" });
      if (!head.ok) {
        assetStatus[filename] = false;
        updateAssetBadge();
        return;
      }
      gltfLoader.load(`./assets/${filename}`, (gltf) => {
        const model = gltf.scene;
        const box = new THREE.Box3().setFromObject(model);
        const size = new THREE.Vector3();
        box.getSize(size);
        const scale = targetHeightMeters / Math.max(0.01, size.y);
        model.scale.setScalar(scale);

        // Ground to y=0
        const scaledBox = new THREE.Box3().setFromObject(model);
        model.position.y -= scaledBox.min.y;

        model.traverse((obj) => {
          if (obj.isMesh) {
            obj.castShadow = true;
            obj.receiveShadow = true;
          }
        });

        const wrapper = new THREE.Group();
        wrapper.add(model);
        wrapper.position.copy(targetHolder.get().position);
        wrapper.rotation.copy(targetHolder.get().rotation);

        const mixer = new THREE.AnimationMixer(model);
        const actions = {};
        gltf.animations.forEach((clip) => {
          actions[clip.name.toLowerCase()] = mixer.clipAction(clip);
        });
        const firstClip = Object.values(actions)[0] || null;
        const idle = actions["idle"] || firstClip;
        if (idle) idle.play();

        wrapper.userData = { mixer, actions, activeAction: idle, isCustomGlb: true };
        scene.remove(targetHolder.get());
        targetHolder.set(wrapper);
        scene.add(wrapper);

        assetStatus[filename] = true;
        updateAssetBadge();
        showToast(`Loaded 3D Cloud Model: ${filename}!`);
      });
    } catch {
      assetStatus[filename] = false;
      updateAssetBadge();
    }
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
  let enemies = [];
  let projectiles = [];

  const keys = {};
  let yaw = 0;
  let pitch = 0.28;
  let dragging = false;

  function showToast(msg) {
    if (!hudRefs.toast) return;
    hudRefs.toast.textContent = msg;
    hudRefs.toast.classList.add("visible");
    clearTimeout(hudRefs._toastTimer);
    hudRefs._toastTimer = setTimeout(() => hudRefs.toast.classList.remove("visible"), 3600);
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
    [playerMesh, companionMesh, rathaMesh, bossMesh].forEach((m) => m && scene.remove(m));
    enemies.forEach((e) => scene.remove(e.mesh));
    projectiles.forEach((p) => scene.remove(p.mesh));
    enemies = [];
    projectiles = [];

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

    playerMesh = createPlaceholderWarrior(yuga.heroTunic, yuga.heroCape, false);
    playerMesh.position.set(0, terrainHeight(0, 12), 12);
    scene.add(playerMesh);

    companionMesh = createPlaceholderWarrior(0xc93b3b, 0xf3c64f, false);
    companionMesh.position.set(-7.5, terrainHeight(-7.5, -2), -2);
    scene.add(companionMesh);

    rathaMesh = createRathaMesh(yuga.bannerColor);
    rathaMesh.position.set(7.2, terrainHeight(7.2, 6), 6);
    scene.add(rathaMesh);

    [[-14, -22], [14, -20], [0, -28]].forEach(([sx, sz], idx) => {
      const m = createPlaceholderWarrior(0x7f1d1d, 0x3a322c, false);
      m.position.set(sx, terrainHeight(sx, sz), sz);
      scene.add(m);
      enemies.push({ id: idx, mesh: m, hp: 70 });
    });

    bossMesh = createPlaceholderWarrior(0x4c101d, 0xff4d4d, true);
    bossMesh.position.set(0, terrainHeight(0, -56), -56);
    scene.add(bossMesh);

    // Attempt loading real Cloud .glb models from docs/assets/
    const heroFile = state.yugaId === "treta" ? "rama.glb" : "arjuna.glb";
    tryUpgradeToGlb(heroFile, { get: () => playerMesh, set: (v) => (playerMesh = v) }, 1.85);
    tryUpgradeToGlb("companion.glb", { get: () => companionMesh, set: (v) => (companionMesh = v) }, 1.85);
    tryUpgradeToGlb("boss.glb", { get: () => bossMesh, set: (v) => (bossMesh = v) }, 3.4);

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

  window.addEventListener("keydown", (e) => {
    const k = e.key.toLowerCase();
    keys[k] = true;
    if (k === "c") openDharmaChapter();
    if (k === "f") openDharmaChapter();
    if (k === "1" || k === "2" || k === "3") {
      const id = k === "1" ? "agneyastra" : k === "2" ? "varunastra" : "brahmastra";
      const res = castAstraState(state, id);
      if (res.ok) {
        state = res.state;
        yugaAudio.playShankha();
        showToast(`${res.astra.label} invoked!`);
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
    if (e.button === 2) dragging = true;
    else if (e.button === 0) {
      const bolt = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffe066 }));
      bolt.position.copy(playerMesh.position).add(new THREE.Vector3(0, 1.4, 0));
      const dir = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw)).normalize();
      scene.add(bolt);
      projectiles.push({ mesh: bolt, vel: dir.multiplyScalar(42), life: 1.8 });
    }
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

    [playerMesh, companionMesh, bossMesh].forEach((m) => m && m.userData.mixer && m.userData.mixer.update(dt));

    const move = new THREE.Vector3();
    const forward = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw));
    const right = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
    if (!hudRefs.dharmaModal.classList.contains("open") && !hudRefs.modelsModal.classList.contains("open")) {
      if (keys["w"]) move.add(forward);
      if (keys["s"]) move.sub(forward);
      if (keys["d"]) move.add(right);
      if (keys["a"]) move.sub(right);
    }

    const speed = state.inChariot ? 20 : keys["shift"] ? 13 : 8.5;
    if (move.lengthSq() > 0) {
      playGlbAnim(playerMesh, keys["shift"] ? "run" : "walk");
      move.normalize().multiplyScalar(speed * dt);
      playerMesh.position.x += move.x;
      playerMesh.position.z += move.z;
      playerMesh.position.y = terrainHeight(playerMesh.position.x, playerMesh.position.z);
      playerMesh.rotation.y = Math.atan2(move.x, move.z);
    } else {
      playGlbAnim(playerMesh, "idle");
    }

    for (let i = projectiles.length - 1; i >= 0; i--) {
      const p = projectiles[i];
      p.mesh.position.addScaledVector(p.vel, dt);
      p.life -= dt;
      if (p.life <= 0) { scene.remove(p.mesh); projectiles.splice(i, 1); }
    }

    const camDist = state.inChariot ? 12.5 : 8.8;
    const targetPos = playerMesh.position.clone().add(new THREE.Vector3(0, 1.8, 0));
    camera.position.set(
      targetPos.x + Math.sin(yaw) * Math.cos(pitch) * camDist,
      targetPos.y + Math.sin(pitch) * camDist,
      targetPos.z + Math.cos(yaw) * Math.cos(pitch) * camDist
    );
    camera.lookAt(targetPos);

    drawMinimap();
    composer.render();
  }

  requestAnimationFrame(animate);
}