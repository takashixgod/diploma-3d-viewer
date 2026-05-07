import * as THREE from "../libs/three/three.module.js";
import { OrbitControls } from "../libs/three/OrbitControls.js";
import { GLTFLoader } from "../libs/three/GLTFLoader.js";

/**
 * ===== Настройка: какая модель грузится =====
 * Можно открывать так:
 * http://localhost:8000/?country=italy&model=leaning_tower_of_pisa.glb
 */
const params = new URLSearchParams(window.location.search);
const country = params.get("country") || "italy";
const modelFile = params.get("model") || "leaning_tower_of_pisa.glb";
const MODEL_URL = `../models/${country}/${modelFile}`;

/**
 * ===== Точки экскурсии =====
 * На старте — готовые точки для Пизы.
 * Потом ты сделаешь такие же массивы для других зданий.
 *
 * Важно: координаты — в координатах сцены. Мы ниже делаем авто-центр/масштаб модели,
 * поэтому точки лучше задавать "примерно" вокруг модели, а потом подстроишь.
 */
const TOUR_POINTS = [
  { name: "Вход", pos: [0.6, 0.6, 0.9], text: "Точка входа. Здесь можно добавить историческую справку." },
  { name: "Средний ярус", pos: [0.0, 1.8, 0.4], text: "Средний уровень башни. Опиши архитектурные детали." },
  { name: "Верх", pos: [0.0, 3.2, 0.0], text: "Верхняя часть. Можно добавить факт о наклоне и реставрациях." }
];

/**
 * ===== Сцена / камера / рендер =====
 */
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xdddddd);

const camera = new THREE.PerspectiveCamera(
  60,
  window.innerWidth / window.innerHeight,
  0.1,
  5000
);
camera.position.set(4, 3, 6);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
document.body.appendChild(renderer.domElement);

/**
 * ===== Свет =====
 */
scene.add(new THREE.AmbientLight(0xffffff, 0.9));

const dirLight = new THREE.DirectionalLight(0xffffff, 1.0);
dirLight.position.set(6, 10, 7);
scene.add(dirLight);

/**
 * ===== Сетка (ориентир) =====
 */
const grid = new THREE.GridHelper(12, 12);
scene.add(grid);

/**
 * ===== Управление камерой =====
 */
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;

/**
 * ===== UI элементы =====
 */
const infoBox = document.getElementById("infoBox");
const infoTitle = document.getElementById("infoTitle");
const infoText = document.getElementById("infoText");

const btnPrev = document.getElementById("btnPrev");
const btnNext = document.getElementById("btnNext");
const btnFocus = document.getElementById("btnFocus");
const btnHidePoints = document.getElementById("btnHidePoints");
const pointList = document.getElementById("pointList");

/**
 * ===== Маркеры точек (клики) =====
 */
const markers = [];
const markerGroup = new THREE.Group();
scene.add(markerGroup);

const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

let currentPointIndex = -1;
let modelRoot = null;  // сюда положим gltf.scene после загрузки
let modelBox = null;   // Box3 модели после центрирования

function showInfo(point) {
  infoBox.style.display = "block";
  infoTitle.textContent = point.name;
  infoText.textContent = point.text;
}

function hideInfo() {
  infoBox.style.display = "none";
  infoTitle.textContent = "";
  infoText.textContent = "";
}

function setActivePill(idx) {
  const pills = pointList.querySelectorAll(".pill");
  pills.forEach((p, i) => p.classList.toggle("active", i === idx));
}

function focusCameraOn(targetPos) {
  // Камера аккуратно "смотрит" на точку
  controls.target.copy(targetPos);

  // Немного отъедем назад относительно текущего направления камеры
  const dir = new THREE.Vector3().subVectors(camera.position, controls.target).normalize();
  const dist = 5;
  camera.position.copy(controls.target).addScaledVector(dir, dist);

  controls.update();
}

function goToPoint(idx) {
  if (idx < 0 || idx >= TOUR_POINTS.length) return;
  currentPointIndex = idx;

  const p = TOUR_POINTS[idx];
  showInfo(p);
  setActivePill(idx);

  // плавно сфокусируемся
  const target = new THREE.Vector3(p.pos[0], p.pos[1], p.pos[2]);
  focusCameraOn(target);
}

function buildPointListUI() {
  pointList.innerHTML = "";
  TOUR_POINTS.forEach((p, idx) => {
    const pill = document.createElement("div");
    pill.className = "pill";
    pill.textContent = p.name;
    pill.addEventListener("click", () => goToPoint(idx));
    pointList.appendChild(pill);
  });
}

function createMarkers() {
  // чистим старые
  markers.length = 0;
  while (markerGroup.children.length) markerGroup.remove(markerGroup.children[0]);

  const geom = new THREE.SphereGeometry(0.10, 18, 18);
  const mat = new THREE.MeshBasicMaterial({ color: 0xff2d2d });

  TOUR_POINTS.forEach((p, idx) => {
    const m = new THREE.Mesh(geom, mat);
    m.position.set(p.pos[0], p.pos[1], p.pos[2]);
    m.userData = { ...p, idx };
    markerGroup.add(m);
    markers.push(m);
  });
}

/**
 * ===== Клик по маркеру =====
 */
window.addEventListener("click", (event) => {
  // если кликаем по UI — игнор
  const el = document.elementFromPoint(event.clientX, event.clientY);
  if (el && (el.id === "hud" || el.closest("#hud") || el.id === "infoBox" || el.closest("#infoBox"))) return;

  mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
  mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

  raycaster.setFromCamera(mouse, camera);
  const hits = raycaster.intersectObjects(markers, true);

  if (hits.length > 0) {
    const point = hits[0].object.userData;
    goToPoint(point.idx);
  } else {
    // клик мимо — можно скрывать описание
    // hideInfo();
  }
});

/**
 * ===== Кнопки =====
 */
btnPrev.addEventListener("click", () => {
  if (!TOUR_POINTS.length) return;
  const next = (currentPointIndex <= 0) ? TOUR_POINTS.length - 1 : currentPointIndex - 1;
  goToPoint(next);
});

btnNext.addEventListener("click", () => {
  if (!TOUR_POINTS.length) return;
  const next = (currentPointIndex >= TOUR_POINTS.length - 1) ? 0 : currentPointIndex + 1;
  goToPoint(next);
});

btnFocus.addEventListener("click", () => {
  if (!modelBox) return;
  const center = new THREE.Vector3();
  modelBox.getCenter(center);
  focusCameraOn(center);
  hideInfo();
  setActivePill(-1);
  currentPointIndex = -1;
});

let pointsVisible = true;
btnHidePoints.addEventListener("click", () => {
  pointsVisible = !pointsVisible;
  markerGroup.visible = pointsVisible;
  btnHidePoints.textContent = pointsVisible ? "Скрыть точки" : "Показать точки";
});

/**
 * ===== Загрузка модели =====
 */
const loader = new GLTFLoader();

loader.load(
  MODEL_URL,
  (gltf) => {
    modelRoot = gltf.scene;

    // 1) Посчитаем box ДО изменений
    const rawBox = new THREE.Box3().setFromObject(modelRoot);
    const rawSize = new THREE.Vector3();
    rawBox.getSize(rawSize);
    const rawCenter = new THREE.Vector3();
    rawBox.getCenter(rawCenter);

    // 2) Центрируем в (0,0,0)
    modelRoot.position.sub(rawCenter);

    // 3) Масштабируем под сцену
    const maxDim = Math.max(rawSize.x, rawSize.y, rawSize.z) || 1;
    const scale = 3 / maxDim; // 3 — “условный размер” в сцене
    modelRoot.scale.setScalar(scale);

    // 4) Добавим в сцену
    scene.add(modelRoot);

    // 5) Новый box после центр/масштаба (для фокуса)
    modelBox = new THREE.Box3().setFromObject(modelRoot);

    // 6) Создаём точки/список
    buildPointListUI();
    createMarkers();

    // 7) Стартовый фокус
    const c = new THREE.Vector3();
    modelBox.getCenter(c);
    focusCameraOn(c);
  },
  undefined,
  (error) => {
    console.error("GLB load error:", error);
    alert(
      "Не удалось загрузить модель.\n" +
      "Проверь:\n" +
      "1) Путь: " + MODEL_URL + "\n" +
      "2) Запуск через сервер (localhost)\n" +
      "3) Импорты OrbitControls/GLTFLoader"
    );
  }
);

/**
 * ===== Resize =====
 */
window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

/**
 * ===== Render loop =====
 */
function animate() {
  requestAnimationFrame(animate);
  controls.update();
  renderer.render(scene, camera);
}
animate();