import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// ================= BASIC SETUP =================

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xf0f0f0);

const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);
camera.position.set(15, 20, 20);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);

// ================= LIGHT =================

scene.add(new THREE.AmbientLight(0xffffff, 0.8));

const light = new THREE.DirectionalLight(0xffffff, 1);
light.position.set(10, 20, 10);
scene.add(light);

scene.add(new THREE.HemisphereLight(0xffffff, 0xaaaaaa, 0.6));

// ================= COORDINATE SYSTEM =================

const WIDTH = 13;
const HEIGHT = 12;

const OFFSET_X = WIDTH / 2;
const OFFSET_Z = HEIGHT / 2;

function to3D(x, y) {
  return {
    x: x - OFFSET_X,
    z: y - OFFSET_Z
  };
}

// ================= FLOOR (FIXED) =================

const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(WIDTH, HEIGHT),
  new THREE.MeshStandardMaterial({
    color: 0xffffff,
    transparent: false,
    opacity: 1
  })
);

floor.rotation.x = -Math.PI / 2;
scene.add(floor);

// ================= WALL =================

function createWall(x, y, w, h, isDoorSegment = false) {
  const pos = to3D(x + w / 2, y + h / 2);

  const wall = new THREE.Mesh(
    new THREE.BoxGeometry(w, 3, h),
    new THREE.MeshStandardMaterial({
      color: 0xffa500,
      transparent: isDoorSegment,
      opacity: isDoorSegment ? 0.5 : 1,
      side: THREE.DoubleSide
    })
  );

  wall.position.set(pos.x, 1.5, pos.z);
  scene.add(wall);
}

// ================= OUTER WALLS =================

createWall(0, 0, 13, 0.2, true);
createWall(0, 11.8, 13, 0.2, true);
createWall(0, 0, 0.2, 12, true);
createWall(12.8, 0, 0.2, 12, true);

// ================= RECEPTION =================

const recPos = to3D(9, 1.5);

const reception = new THREE.Mesh(
  new THREE.BoxGeometry(8, 0.1, 3),
  new THREE.MeshStandardMaterial({ color: 0x999999 })
);

reception.position.set(recPos.x, 0.05, recPos.z);
scene.add(reception);

// reception walls
createWall(5, 0, 8, 0.2);
createWall(5, 2.8, 8, 0.2);
createWall(5, 0, 0.2, 3);
createWall(12.8, 0, 0.2, 3);

// ================= TABLE =================

function createTable(x, y, w, h) {
  const pos = to3D(x + w / 2, y + h / 2);

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');

  canvas.width = 256;
  canvas.height = 256;

  ctx.fillStyle = '#ffff00';
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = 'black';
  ctx.strokeRect(0, 0, 256, 256);

  ctx.fillStyle = 'black';
  ctx.font = 'bold 28px Arial';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${w}ft x ${h}ft`, 128, 128);

  const texture = new THREE.CanvasTexture(canvas);

  const table = new THREE.Mesh(
    new THREE.BoxGeometry(w, 0.5, h),
    [
      new THREE.MeshStandardMaterial({ color: 0xffff00 }),
      new THREE.MeshStandardMaterial({ color: 0xffff00 }),
      new THREE.MeshStandardMaterial({ map: texture }),
      new THREE.MeshStandardMaterial({ color: 0xffff00 }),
      new THREE.MeshStandardMaterial({ color: 0xffff00 }),
      new THREE.MeshStandardMaterial({ color: 0xffff00 })
    ]
  );

  table.position.set(pos.x, 0.25, pos.z);
  scene.add(table);
}

// tables
createTable(1, 1, 3, 2);
createTable(1, 5.5, 3, 2);
createTable(9, 4, 2, 3);
createTable(9, 8, 2, 3);

// ================= CHAIRS =================

function createChair(x, y) {
  const pos = to3D(x, y);

  const chair = new THREE.Mesh(
    new THREE.CylinderGeometry(0.3, 0.3, 1),
    new THREE.MeshStandardMaterial({ color: 0x000000 })
  );

  chair.position.set(pos.x, 0.25, pos.z);
  scene.add(chair);
}

createChair(2.5, 3);
createChair(2.5, 7.5);
createChair(11, 5);
createChair(11, 10);

// ================= DOOR =================

function createDoor(x, y, w, h, orientation = "horizontal") {
  const pos = to3D(x + w / 2, y + h / 2);

  const geom =
    orientation === "horizontal"
      ? new THREE.BoxGeometry(w, 2.5, 0.4)
      : new THREE.BoxGeometry(0.4, 2.5, h);

  const door = new THREE.Mesh(
    geom,
    new THREE.MeshStandardMaterial({
      color: 0x0000ff,
      transparent: true,
      opacity: 0.5,
      side: THREE.DoubleSide
    })
  );

  door.position.set(pos.x, 1.25, pos.z);
  scene.add(door);
}

// doors
createDoor(11, 0, 2, 0.3, "horizontal");
createDoor(5, 2.65, 2, 0.4, "horizontal");
createDoor(5, 11.8, 2, 0.3, "horizontal");
createDoor(0, 10, 0.2, 2, "vertical");

// ================= GLASS WALL =================

function createGlassWall(x, y, w, h) {
  const pos = to3D(x + w / 2, y + h / 2);

  const wall = new THREE.Mesh(
    new THREE.BoxGeometry(w, 2.5, h),
    new THREE.MeshStandardMaterial({
      color: 0x99ccff,
      transparent: true,
      opacity: 0.25
    })
  );

  wall.position.set(pos.x, 1.25, pos.z);
  scene.add(wall);
}

// glass partitions
createGlassWall(8, 4, 0.2, 6.7);
createGlassWall(8, 7.35, 4, 0.2);

createGlassWall(5, 5.7, 0.2, 3);
createGlassWall(1, 4.5, 4, 0.2);
createGlassWall(1, 8.5, 4, 0.2);

// ================= LABELS =================

function addLabel(text, x, y) {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');

  canvas.width = 256;
  canvas.height = 64;

  ctx.fillStyle = 'white';
  ctx.fillRect(0, 0, 256, 64);

  ctx.fillStyle = 'black';
  ctx.font = '20px Arial';
  ctx.fillText(text, 10, 40);

  const texture = new THREE.CanvasTexture(canvas);

  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: texture })
  );

  const pos = to3D(x, y);
  sprite.position.set(pos.x, 3, pos.z);
  sprite.scale.set(3, 1, 1);

  scene.add(sprite);
}

// labels
addLabel("RECEPTION (8x3)", 9, 1.7);
addLabel("COMPUTER AREA (13x12)", 4, 10);
addLabel("PROPRIETOR", 6, 13.5);
addLabel("MANAGER", -2, 11);

// ================= RENDER =================

function animate() {
  requestAnimationFrame(animate);
  controls.update();
  renderer.render(scene, camera);
}

animate();
