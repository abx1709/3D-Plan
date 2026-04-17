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

// light
const light = new THREE.DirectionalLight(0xffffff, 1);
light.position.set(10, 20, 10);
scene.add(light);

scene.add(new THREE.AmbientLight(0xffffff, 0.8));

const hemi = new THREE.HemisphereLight(0xffffff, 0xaaaaaa, 0.6);
scene.add(hemi);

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

// ================= FLOOR =================

const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(WIDTH, HEIGHT),
  new THREE.MeshStandardMaterial({ color: 0xffffff })
);
floor.rotation.x = -Math.PI / 2;
scene.add(floor);

// ================= WALL FUNCTION =================

function createWall(x, y, w, h) {
  const pos = to3D(x + w/2, y + h/2);

  const wall = new THREE.Mesh(
    new THREE.BoxGeometry(w, 3, h),
    new THREE.MeshStandardMaterial({ color: 0xffa500 })
  );

  wall.position.set(pos.x, 1.5, pos.z);
  scene.add(wall);
}

// ================= MAIN OUTER WALLS =================

createWall(0, 0, 13, 0.2);      // top (EAST)
createWall(0, 11.8, 13, 0.2);   // bottom (WEST)
createWall(0, 0, 0.2, 12);      // left (NORTH)
createWall(12.8, 0, 0.2, 12);   // right (SOUTH)

// ================= RECEPTION =================

// floor
const recPos = to3D(5 + 4, 1.5);
const reception = new THREE.Mesh(
  new THREE.BoxGeometry(8, 0.1, 3),
  new THREE.MeshStandardMaterial({ color: 0x999999 })
);
reception.position.set(recPos.x, 0.05, recPos.z);
scene.add(reception);

// walls
createWall(5, 0, 8, 0.2);
createWall(5, 2.8, 8, 0.2);
createWall(5, 0, 0.2, 3);
createWall(12.8, 0, 0.2, 3);

// ================= TABLES =================

function createTable(x, y, w, h) {
  const pos = to3D(x + w/2, y + h/2);

  const table = new THREE.Mesh(
    new THREE.BoxGeometry(w, 0.5, h),
    new THREE.MeshStandardMaterial({ color: 0xffff00 })
  );

  table.position.set(pos.x, 0.25, pos.z);
  scene.add(table);
}

// tables
createTable(1, 1, 3, 2);
createTable(1, 5, 3, 2);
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

// left side chairs
createChair(2.5, 3);
createChair(2.5, 7);

// right side chairs 
createChair(11, 5);
createChair(11, 10);

// ================= DOORS =================

function createDoor(x, y, w, h, orientation = "horizontal") {
  const pos = to3D(x + w/2, y + h/2);

  let doorGeometry;

  if (orientation === "horizontal") {
    // wall is horizontal → thickness along Z
    doorGeometry = new THREE.BoxGeometry(w, 2.5, 0.4); // thicker than wall
  } else {
    // wall is vertical → thickness along X
    doorGeometry = new THREE.BoxGeometry(0.4, 2.5, h);
  }

  const door = new THREE.Mesh(
    doorGeometry,
    new THREE.MeshStandardMaterial({
      color: 0x0000ff,
      side: THREE.DoubleSide
    })
  );

  door.position.set(pos.x, 1.25, pos.z);
  scene.add(door);
}

// doors
createDoor(11, 0, 2, 0.3, "horizontal");     // top
createDoor(5, 2.65, 2, 0.4, "horizontal");
createDoor(5, 11.8, 2, 0.3, "horizontal");   // bottom
createDoor(0, 10, 0.2, 2, "vertical");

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

// room labels
addLabel("RECEPTION", 9, -1);
addLabel("MAIN AREA", 6, 6);
addLabel("PROPRIETOR'S CABIN", 6, 13.5);
addLabel("MANAGER'S CABIN", -2, 10);

// direction labels
// addLabel("EAST", 6.5, -2);
// addLabel("WEST", 6.5, 14);
// addLabel("NORTH", -3, 6);
// addLabel("SOUTH", 15, 6);

// ================= ANIMATION =================

function animate() {
  requestAnimationFrame(animate);

  // labels face camera
  scene.children.forEach(obj => {
    if (obj.type === "Sprite") {
      obj.lookAt(camera.position);
    }
  });

  controls.update();
  renderer.render(scene, camera);
}

animate();