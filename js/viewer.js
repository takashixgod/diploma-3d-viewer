import * as THREE from "../libs/three/three.module.js";
import { OrbitControls } from "../libs/three/OrbitControls.js";
import { GLTFLoader } from "../libs/three/GLTFLoader.js";
import { getBuildingById } from "../data/buildings.js";

const TOUR_FILE_MAP = {
  alhambra: "../texts/tours/alhambra.json",
  pisa: "../texts/tours/pisa.json",
  colosseum: "../texts/tours/colosseum.json",
  "notre-dame": "../texts/tours/notre-dame.json",
  "mont-saint-michel": "../texts/tours/mont-saint-michel.json",
  "cologne-cathedral": "../texts/tours/cologne-cathedral.json",
  neuschwanstein: "../texts/tours/neuschwanstein.json",
  "big-ben": "../texts/tours/big-ben.json",
  buckingham: "../texts/tours/buckingham.json"
};

const params = new URLSearchParams(window.location.search);
const buildingId = params.get("id");
const building = getBuildingById(buildingId);

const titleEl = document.getElementById("title");
const metaEl = document.getElementById("meta");
const infoBoxEl = document.getElementById("infoBox");
const infoTitleEl = document.getElementById("infoTitle");
const infoTextEl = document.getElementById("infoText");
const pointListEl = document.getElementById("pointList");
const tourStatusEl = document.getElementById("tourStatus");

const btnBack = document.getElementById("btnBack");
const btnPrev = document.getElementById("btnPrev");
const btnNext = document.getElementById("btnNext");
const btnFocus = document.getElementById("btnFocus");
const btnToggle = document.getElementById("btnToggle");
const btnStartTour = document.getElementById("btnStartTour");
const btnPauseTour = document.getElementById("btnPauseTour");
const btnStopTour = document.getElementById("btnStopTour");

if (!building) {
  alert("Будівлю не знайдено");
  window.location.href = "index.html";
}

titleEl.textContent = building?.title || "3D-візуалізація";
metaEl.textContent =
  "ЛКМ — обертання · Колесо — масштаб · ПКМ — панорамування · Клік по точці — опис";

// --------------------------------------------------
// Scene
// --------------------------------------------------
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x10141c);

const camera = new THREE.PerspectiveCamera(
  60,
  window.innerWidth / window.innerHeight,
  0.1,
  5000
);
camera.position.set(4, 3, 8);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.appendChild(renderer.domElement);

// --------------------------------------------------
// Controls
// --------------------------------------------------
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.target.set(0, 1, 0);
controls.minDistance = 1;
controls.maxDistance = 2000;
controls.mouseButtons = {
  LEFT: THREE.MOUSE.ROTATE,
  MIDDLE: THREE.MOUSE.DOLLY,
  RIGHT: THREE.MOUSE.PAN
};
controls.update();

// --------------------------------------------------
// Lights
// --------------------------------------------------
const ambientLight = new THREE.AmbientLight(0xffffff, 1.15);
scene.add(ambientLight);

const dirLight1 = new THREE.DirectionalLight(0xffffff, 1.2);
dirLight1.position.set(8, 10, 6);
scene.add(dirLight1);

const dirLight2 = new THREE.DirectionalLight(0xffffff, 0.65);
dirLight2.position.set(-8, 6, -6);
scene.add(dirLight2);

// --------------------------------------------------
// Helpers
// --------------------------------------------------
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

let loadedModel = null;
let modelBounds = null;
let pointMeshes = [];
let currentPointIndex = 0;
let pointsVisible = true;
let tourPoints = [];

// --------------------------------------------------
// Tour state
// --------------------------------------------------
let isTourPlaying = false;
let isTourPaused = false;
let activeTourRunId = 0;

// --------------------------------------------------
// Debug mode
// --------------------------------------------------
let debugEnabled = false;
let lastClickedPoint = null;

const debugPanel = document.createElement("div");
debugPanel.id = "debugPanel";
debugPanel.style.position = "fixed";
debugPanel.style.right = "12px";
debugPanel.style.bottom = "12px";
debugPanel.style.width = "min(430px, calc(100vw - 24px))";
debugPanel.style.maxHeight = "60vh";
debugPanel.style.overflow = "auto";
debugPanel.style.padding = "12px";
debugPanel.style.borderRadius = "14px";
debugPanel.style.background = "rgba(0,0,0,0.76)";
debugPanel.style.color = "#ffffff";
debugPanel.style.zIndex = "40";
debugPanel.style.fontFamily = "system-ui, sans-serif";
debugPanel.style.fontSize = "13px";
debugPanel.style.lineHeight = "1.45";
debugPanel.style.display = "none";
debugPanel.style.backdropFilter = "blur(8px)";
debugPanel.innerHTML = `
  <div style="font-weight:700; margin-bottom:8px;">Debug-режим координат</div>
  <div id="debugCamera" style="margin-bottom:8px;"></div>
  <div id="debugTarget" style="margin-bottom:8px;"></div>
  <div id="debugClick" style="margin-bottom:10px;">Останній клік по моделі: немає</div>

  <div style="display:flex; gap:8px; flex-wrap:wrap; margin-bottom:10px;">
    <button id="copyViewBtn" style="border:0; border-radius:8px; padding:8px 10px; cursor:pointer;">Копіювати ракурс</button>
    <button id="copyPointBtn" style="border:0; border-radius:8px; padding:8px 10px; cursor:pointer;">Копіювати точку</button>
    <button id="toggleDebugBtnInside" style="border:0; border-radius:8px; padding:8px 10px; cursor:pointer;">Закрити debug</button>
  </div>

  <div style="opacity:.9;">
    <div><b>Як користуватися:</b></div>
    <div>1. Наведи камеру як потрібно.</div>
    <div>2. Натисни «Копіювати ракурс» — отримаєш <code>camera</code> і <code>target</code>.</div>
    <div>3. Клікни по моделі в потрібне місце.</div>
    <div>4. Натисни «Копіювати точку» — отримаєш готовий JSON-фрагмент.</div>
  </div>
`;
document.body.appendChild(debugPanel);

const debugCameraEl = document.getElementById("debugCamera");
const debugTargetEl = document.getElementById("debugTarget");
const debugClickEl = document.getElementById("debugClick");
const copyViewBtn = document.getElementById("copyViewBtn");
const copyPointBtn = document.getElementById("copyPointBtn");
const toggleDebugBtnInside = document.getElementById("toggleDebugBtnInside");

const debugOpenBtn = document.createElement("button");
debugOpenBtn.textContent = "Debug";
debugOpenBtn.className = "secondary";
debugOpenBtn.id = "btnDebug";
document.getElementById("bar").appendChild(debugOpenBtn);

function round3(value) {
  return Number(value.toFixed(3));
}

function vecToArray(vec) {
  return [round3(vec.x), round3(vec.y), round3(vec.z)];
}

function formatArray(vec) {
  return `[${round3(vec.x)}, ${round3(vec.y)}, ${round3(vec.z)}]`;
}

function updateDebugInfo() {
  if (!debugEnabled) return;

  debugCameraEl.innerHTML = `<b>camera:</b> ${formatArray(camera.position)}`;
  debugTargetEl.innerHTML = `<b>target:</b> ${formatArray(controls.target)}`;

  if (lastClickedPoint) {
    debugClickEl.innerHTML = `<b>Останній клік по моделі:</b> [${lastClickedPoint.join(", ")}]`;
  } else {
    debugClickEl.textContent = "Останній клік по моделі: немає";
  }
}

function setDebugMode(enabled) {
  debugEnabled = enabled;
  debugPanel.style.display = enabled ? "block" : "none";
  updateDebugInfo();
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    console.log("Скопійовано:", text);
  } catch (error) {
    console.error("Не вдалося скопіювати:", error);
  }
}

copyViewBtn.addEventListener("click", async () => {
  const payload = {
    camera: vecToArray(camera.position),
    target: vecToArray(controls.target)
  };

  await copyText(JSON.stringify(payload, null, 2));
});

copyPointBtn.addEventListener("click", async () => {
  const payload = {
    name: "Нова точка",
    title: "Назва точки",
    camera: vecToArray(camera.position),
    target: vecToArray(controls.target),
    point: lastClickedPoint || vecToArray(controls.target),
    text: "Детальний опис цієї точки."
  };

  await copyText(JSON.stringify(payload, null, 2));
});

toggleDebugBtnInside.addEventListener("click", () => {
  setDebugMode(false);
});

debugOpenBtn.addEventListener("click", () => {
  setDebugMode(!debugEnabled);
});

// --------------------------------------------------
// Model loading
// --------------------------------------------------
const loader = new GLTFLoader();

function clearOldModel() {
  if (!loadedModel) return;
  scene.remove(loadedModel);

  loadedModel.traverse((child) => {
    if (child.isMesh) {
      child.geometry?.dispose?.();

      if (Array.isArray(child.material)) {
        child.material.forEach((m) => m?.dispose?.());
      } else {
        child.material?.dispose?.();
      }
    }
  });

  loadedModel = null;
}

function focusOnModel() {
  if (!modelBounds) return;

  const center = new THREE.Vector3();
  const size = new THREE.Vector3();
  modelBounds.getCenter(center);
  modelBounds.getSize(size);

  const maxDim = Math.max(size.x, size.y, size.z);
  const distance = maxDim * 1.8 || 6;

  camera.position.set(center.x + distance, center.y + distance * 0.55, center.z + distance);
  controls.target.copy(center);
  controls.update();
}

function createPointMarker(point, index) {
  const group = new THREE.Group();
  group.name = `poi-${index}`;

  const sphere = new THREE.Mesh(
    new THREE.SphereGeometry(0.08, 24, 24),
    new THREE.MeshStandardMaterial({
      color: 0xffcc33,
      emissive: 0xff9900,
      emissiveIntensity: 0.8
    })
  );

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.14, 0.015, 16, 48),
    new THREE.MeshBasicMaterial({ color: 0xffffff })
  );
  ring.rotation.x = Math.PI / 2;

  group.add(sphere);
  group.add(ring);

  if (Array.isArray(point.point) && point.point.length === 3) {
    group.position.set(point.point[0], point.point[1], point.point[2]);
  } else if (Array.isArray(point.pos) && point.pos.length === 3) {
    group.position.set(point.pos[0], point.pos[1], point.pos[2]);
  } else if (Array.isArray(point.target) && point.target.length === 3) {
    group.position.set(point.target[0], point.target[1], point.target[2]);
  }

  group.userData.pointData = point;
  group.userData.pointIndex = index;

  scene.add(group);
  pointMeshes.push(group);
  return group;
}

function clearPointMarkers() {
  pointMeshes.forEach((mesh) => scene.remove(mesh));
  pointMeshes = [];
}

function getCurrentPoints() {
  if (tourPoints.length) {
    return tourPoints;
  }
  return building.points || [];
}

function renderPointPills() {
  pointListEl.innerHTML = "";

  const points = getCurrentPoints();
  if (!points.length) return;

  points.forEach((point, index) => {
    const pill = document.createElement("div");
    pill.className = "pill" + (index === currentPointIndex ? " active" : "");
    pill.textContent = point.name || `Точка ${index + 1}`;
    pill.onclick = () => focusPoint(index, false);
    pointListEl.appendChild(pill);
  });
}

function updatePointPills() {
  const pills = [...pointListEl.querySelectorAll(".pill")];
  pills.forEach((pill, index) => {
    if (index === currentPointIndex) {
      pill.classList.add("active");
    } else {
      pill.classList.remove("active");
    }
  });
}

function showPointInfo(point, index) {
  if (!point) {
    infoBoxEl.style.display = "none";
    return;
  }

  const points = getCurrentPoints();
  const title = point.title || point.name || `Точка ${index + 1}`;
  const text = point.text || "Опис цієї точки поки що не додано.";

  infoTitleEl.textContent = `${title} (${index + 1} з ${points.length})`;
  infoTextEl.textContent = text;
  infoBoxEl.style.display = "block";
}

function setTourStatus(text) {
  tourStatusEl.textContent = text || "";
}

function moveCameraSmooth(toCamera, toTarget, duration = 1200) {
  return new Promise((resolve) => {
    const startTime = performance.now();

    const fromCamera = camera.position.clone();
    const fromTarget = controls.target.clone();

    const endCamera = new THREE.Vector3(toCamera[0], toCamera[1], toCamera[2]);
    const endTarget = new THREE.Vector3(toTarget[0], toTarget[1], toTarget[2]);

    function animateMove(now) {
      const t = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);

      camera.position.lerpVectors(fromCamera, endCamera, eased);
      controls.target.lerpVectors(fromTarget, endTarget, eased);
      controls.update();

      if (t < 1) {
        requestAnimationFrame(animateMove);
      } else {
        resolve();
      }
    }

    requestAnimationFrame(animateMove);
  });
}

async function focusPoint(index, updateStatus = true) {
  const points = getCurrentPoints();
  const point = points[index];
  if (!point) return;

  currentPointIndex = index;
  updatePointPills();
  showPointInfo(point, index);

  if (updateStatus) {
    setTourStatus(`Точка ${index + 1} з ${points.length}`);
  }

  if (Array.isArray(point.camera) && Array.isArray(point.target)) {
    await moveCameraSmooth(point.camera, point.target, 1100);
    return;
  }

  let fallbackTarget = null;

  if (Array.isArray(point.target) && point.target.length === 3) {
    fallbackTarget = point.target;
  } else if (Array.isArray(point.point) && point.point.length === 3) {
    fallbackTarget = point.point;
  } else if (Array.isArray(point.pos) && point.pos.length === 3) {
    fallbackTarget = point.pos;
  }

  if (fallbackTarget) {
    const tx = fallbackTarget[0];
    const ty = fallbackTarget[1];
    const tz = fallbackTarget[2];

    await moveCameraSmooth(
      [tx + 2.5, ty + 1.5, tz + 2.5],
      [tx, ty, tz],
      1100
    );
  }
}

function buildPoints() {
  clearPointMarkers();

  const points = getCurrentPoints();
  points.forEach((point, index) => createPointMarker(point, index));
  renderPointPills();
}

async function loadTourPoints() {
  const tourPath = TOUR_FILE_MAP[building.id];

  if (!tourPath) {
    tourPoints = building.points || [];
    return;
  }

  try {
    const response = await fetch(tourPath);

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();

    if (Array.isArray(data) && data.length) {
      tourPoints = data;
    } else {
      tourPoints = building.points || [];
    }
  } catch (error) {
    console.error("Не вдалося завантажити tour JSON:", error);
    tourPoints = building.points || [];
  }
}

function loadModel() {
  if (!building?.modelPath) {
    console.error("У будівлі не вказаний modelPath");
    return;
  }

  clearOldModel();

  loader.load(
    building.modelPath,
    (gltf) => {
      loadedModel = gltf.scene;
      scene.add(loadedModel);

      loadedModel.traverse((child) => {
        if (child.isMesh) {
          child.castShadow = false;
          child.receiveShadow = false;
        }
      });

      modelBounds = new THREE.Box3().setFromObject(loadedModel);

      const center = new THREE.Vector3();
      modelBounds.getCenter(center);

      loadedModel.position.sub(center);

      modelBounds = new THREE.Box3().setFromObject(loadedModel);

      const size = new THREE.Vector3();
      modelBounds.getSize(size);

      const maxDim = Math.max(size.x, size.y, size.z);

      controls.maxDistance = maxDim * 10;
      controls.minDistance = Math.max(maxDim * 0.02, 0.1);

      focusOnModel();
      buildPoints();
    },
    undefined,
    (error) => {
      console.error("Помилка завантаження моделі:", error);
      alert("Не вдалося завантажити 3D-модель");
    }
  );
}

// --------------------------------------------------
// Tour helpers
// --------------------------------------------------
function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function waitWhilePaused(runId) {
  while (isTourPaused && isTourPlaying && runId === activeTourRunId) {
    await sleep(150);
  }
}

function updateTourButtons() {
  btnStartTour.textContent = isTourPlaying ? "Екскурсія триває" : "Почати екскурсію";
  btnStartTour.disabled = isTourPlaying;

  btnPauseTour.textContent = isTourPaused ? "Продовжити" : "Пауза";
  btnPauseTour.disabled = !isTourPlaying && !isTourPaused;

  btnStopTour.disabled = !isTourPlaying && !isTourPaused;
}

async function startTour() {
  const points = getCurrentPoints();

  if (!points.length) {
    setTourStatus("Точки екскурсії відсутні");
    return;
  }

  activeTourRunId += 1;
  const runId = activeTourRunId;

  isTourPlaying = true;
  isTourPaused = false;
  updateTourButtons();

  setTourStatus(`Точка 1 з ${points.length}`);

  for (let i = 0; i < points.length; i += 1) {
    if (!isTourPlaying || runId !== activeTourRunId) {
      return;
    }

    await waitWhilePaused(runId);

    if (!isTourPlaying || runId !== activeTourRunId) {
      return;
    }

    await focusPoint(i, true);

    const duration = Number(points[i].duration) || 5000;
    const startedAt = performance.now();

    while (performance.now() - startedAt < duration) {
      if (!isTourPlaying || runId !== activeTourRunId) {
        return;
      }

      await waitWhilePaused(runId);

      if (!isTourPlaying || runId !== activeTourRunId) {
        return;
      }

      await sleep(120);
    }
  }

  isTourPlaying = false;
  isTourPaused = false;
  setTourStatus("Екскурсію завершено");
  updateTourButtons();
}

function pauseOrResumeTour() {
  if (!isTourPlaying && !isTourPaused) {
    return;
  }

  isTourPaused = !isTourPaused;
  setTourStatus(isTourPaused ? "Екскурсію призупинено" : `Точка ${currentPointIndex + 1} з ${getCurrentPoints().length}`);
  updateTourButtons();
}

function stopTour() {
  activeTourRunId += 1;
  isTourPlaying = false;
  isTourPaused = false;
  setTourStatus("Екскурсію зупинено");
  updateTourButtons();
}

// --------------------------------------------------
// Events
// --------------------------------------------------
btnBack.addEventListener("click", () => {
  window.location.href = `building.html?id=${encodeURIComponent(building.id)}`;
});

btnPrev.addEventListener("click", () => {
  stopTour();
  const points = getCurrentPoints();
  if (!points.length) return;
  const nextIndex = (currentPointIndex - 1 + points.length) % points.length;
  focusPoint(nextIndex, true);
});

btnNext.addEventListener("click", () => {
  stopTour();
  const points = getCurrentPoints();
  if (!points.length) return;
  const nextIndex = (currentPointIndex + 1) % points.length;
  focusPoint(nextIndex, true);
});

btnFocus.addEventListener("click", () => {
  stopTour();
  focusOnModel();
  infoBoxEl.style.display = "none";
  setTourStatus("");
});

btnToggle.addEventListener("click", () => {
  pointsVisible = !pointsVisible;

  pointMeshes.forEach((mesh) => {
    mesh.visible = pointsVisible;
  });

  btnToggle.textContent = pointsVisible ? "Сховати точки" : "Показати точки";
});

btnStartTour.addEventListener("click", () => {
  if (!isTourPlaying) {
    startTour();
  }
});

btnPauseTour.addEventListener("click", () => {
  pauseOrResumeTour();
});

btnStopTour.addEventListener("click", () => {
  stopTour();
});

renderer.domElement.addEventListener("click", (event) => {
  mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
  mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

  raycaster.setFromCamera(mouse, camera);

  const pointHits = raycaster.intersectObjects(pointMeshes, true);
  if (pointHits.length > 0) {
    stopTour();

    let root = pointHits[0].object;
    while (root.parent && !root.userData.pointData) {
      root = root.parent;
    }

    const pointIndex = root.userData.pointIndex;
    if (typeof pointIndex === "number") {
      focusPoint(pointIndex, true);
      return;
    }
  }

  if (loadedModel) {
    const modelHits = raycaster.intersectObject(loadedModel, true);

    if (modelHits.length > 0) {
      const hit = modelHits[0].point;
      lastClickedPoint = [round3(hit.x), round3(hit.y), round3(hit.z)];
      updateDebugInfo();
      console.log("CLICK_POINT:", lastClickedPoint);
    }
  }
});

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// --------------------------------------------------
// Animation
// --------------------------------------------------
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const t = clock.getElapsedTime();

  pointMeshes.forEach((group, index) => {
    const sphere = group.children[0];
    const ring = group.children[1];

    if (sphere) {
      sphere.position.y = Math.sin(t * 2 + index) * 0.03;
    }

    if (ring) {
      ring.rotation.z += 0.01;
    }
  });

  controls.update();
  renderer.render(scene, camera);
  updateDebugInfo();
}

async function init() {
  await loadTourPoints();
  loadModel();
  updateTourButtons();
}

init();
animate();