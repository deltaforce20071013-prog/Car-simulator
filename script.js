
import * as THREE from "three";

// FIXED DRIVER CAMERA

const cameraPosition = new THREE.Vector3(-0.8, 1.55, 0.35);

camera.position.copy(cameraPosition);

let yaw = 0;
let pitch = 0.08;

const maxYaw = 1.15;
const maxPitch = 0.55;
const minPitch = -0.4;

let dragging = false;
let lastX = 0;
let lastY = 0;

const sensitivity = 0.004;

function updateCamera() {
  camera.position.copy(cameraPosition);

  camera.rotation.order = "YXZ";
  camera.rotation.y = yaw;
  camera.rotation.x = pitch;
  camera.rotation.z = 0;
}

function resetCamera() {
  yaw = 0;
  pitch = 0.08;
  updateCamera();
}

container.addEventListener("pointerdown", (e) => {
  dragging = true;
  lastX = e.clientX;
  lastY = e.clientY;

  container.setPointerCapture(e.pointerId);
});

container.addEventListener("pointermove", (e) => {
  if (!dragging) return;

  const deltaX = e.clientX - lastX;
  const deltaY = e.clientY - lastY;

  lastX = e.clientX;
  lastY = e.clientY;

  yaw -= deltaX * sensitivity;
  pitch -= deltaY * sensitivity;

  yaw = THREE.MathUtils.clamp(yaw, -maxYaw, maxYaw);

  pitch = THREE.MathUtils.clamp(
    pitch,
    minPitch,
    maxPitch
  );

  updateCamera();
});

container.addEventListener("pointerup", () => {
  dragging = false;
});

container.addEventListener("pointercancel", () => {
  dragging = false;
});

// CAMERA BUTTONS

document.getElementById("driverBtn").onclick = resetCamera;

document.getElementById("cabinBtn").onclick = resetCamera;

document.getElementById("resetBtn").onclick = resetCamera;

updateCamera();



const container = document.getElementById("scene");

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x18232e);
scene.fog = new THREE.Fog(0x18232e, 12, 35);

const camera = new THREE.PerspectiveCamera(
  65,
  container.clientWidth / container.clientHeight,
  0.1,
  100
);

camera.position.set(-0.8, 1.55, 0.3);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  powerPreference: "high-performance"
});

renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
renderer.setSize(container.clientWidth, container.clientHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;

container.appendChild(renderer.domElement);

// LIGHTING
scene.add(new THREE.HemisphereLight(0xffffff, 0x35404b, 2));

const sunlight = new THREE.DirectionalLight(0xffffff, 2.5);
sunlight.position.set(5, 9, 5);
sunlight.castShadow = true;
scene.add(sunlight);

const cabinLight = new THREE.PointLight(0x9bcfff, 1.2, 8);
cabinLight.position.set(0, 2.5, 0);
scene.add(cabinLight);

// MATERIALS
const materials = {
  black: new THREE.MeshStandardMaterial({
    color: 0x15191e,
    roughness: 0.8
  }),

  leather: new THREE.MeshStandardMaterial({
    color: 0x292b2e,
    roughness: 0.9
  }),

  metal: new THREE.MeshStandardMaterial({
    color: 0x89939c,
    metalness: 0.8,
    roughness: 0.3
  }),

  glass: new THREE.MeshStandardMaterial({
    color: 0x243b4b,
    metalness: 0.4,
    roughness: 0.15
  }),

  screen: new THREE.MeshStandardMaterial({
    color: 0x06131e,
    emissive: 0x06304c,
    emissiveIntensity: 1.2
  }),

  rubber: new THREE.MeshStandardMaterial({
    color: 0x080909,
    roughness: 0.95
  })
};

// OBJECT HELPERS
function box(name, x, y, z, sx, sy, sz, material, rotation = null) {
  const geometry = new THREE.BoxGeometry(sx, sy, sz);
  const object = new THREE.Mesh(geometry, material);

  object.name = name;
  object.position.set(x, y, z);

  if (rotation) {
    object.rotation.set(rotation.x || 0, rotation.y || 0, rotation.z || 0);
  }

  object.castShadow = true;
  object.receiveShadow = true;
  scene.add(object);

  return object;
}

function cylinder(name, x, y, z, radius, height, material, rotation = null) {
  const geometry = new THREE.CylinderGeometry(
    radius,
    radius,
    height,
    24
  );

  const object = new THREE.Mesh(geometry, material);

  object.name = name;
  object.position.set(x, y, z);

  if (rotation) {
    object.rotation.set(rotation.x || 0, rotation.y || 0, rotation.z || 0);
  }

  object.castShadow = true;
  scene.add(object);

  return object;
}

// CABIN FLOOR
box("Cabin Floor", 0, 0, 0, 3.2, 0.15, 5.2, materials.rubber);

// CENTER TUNNEL
box("Center Tunnel", 0, 0.42, -0.1, 0.42, 0.55, 3.5, materials.black);

// DASHBOARD
box("Dashboard Main", 0, 1.1, -1.85, 3.1, 0.55, 0.55, materials.black);

box("Dashboard Upper", 0, 1.43, -1.85, 3.1, 0.12, 0.58, materials.leather);

// Dashboard front panel
box("Instrument Panel", -0.85, 1.28, -1.48, 0.72, 0.36, 0.12, materials.black);

box("Instrument Display", -0.85, 1.30, -1.405, 0.55, 0.23, 0.025, materials.screen);

// Center multimedia
box("Multimedia Frame", 0.3, 1.28, -1.49, 0.92, 0.52, 0.13, materials.black);

box("Multimedia Screen", 0.3, 1.29, -1.415, 0.78, 0.38, 0.025, materials.screen);

// Screen border
box("Screen Lower Trim", 0.3, 1.05, -1.41, 0.85, 0.035, 0.04, materials.metal);

// Dashboard passenger side
box("Passenger Dashboard", 1.05, 1.3, -1.8, 0.9, 0.22, 0.45, materials.leather);

// STEERING COLUMN
cylinder(
  "Steering Column",
  -0.85, 1.15, -0.95,
  0.11, 0.55,
  materials.metal,
  { x: Math.PI / 2, z: -0.2 }
);

// STEERING WHEEL
const wheel = new THREE.Mesh(
  new THREE.TorusGeometry(0.36, 0.045, 16, 64),
  materials.rubber
);

wheel.name = "Steering Wheel";
wheel.position.set(-0.85, 1.42, -1.12);
scene.add(wheel);

// Steering center
const steeringHub = new THREE.Mesh(
  new THREE.CylinderGeometry(0.13, 0.13, 0.1, 32),
  materials.black
);

steeringHub.position.set(-0.85, 1.42, -1.12);
steeringHub.rotation.x = Math.PI / 2;
scene.add(steeringHub);

// Steering spokes
box("Steering Spoke Top", -0.85, 1.68, -1.12, 0.07, 0.28, 0.06, materials.metal);

box("Steering Spoke Left", -1.08, 1.39, -1.12, 0.24, 0.07, 0.06, materials.metal);

box("Steering Spoke Right", -0.62, 1.39, -1.12, 0.24, 0.07, 0.06, materials.metal);

// FRONT SEATS
function createSeat(name, x, z) {
  box(name + " Base", x, 0.55, z, 0.85, 0.3, 0.85, materials.leather);

  box(name + " Back", x, 1.05, z + 0.38, 0.85, 1.0, 0.25, materials.leather);

  box(name + " Headrest", x, 1.72, z + 0.42, 0.48, 0.32, 0.2, materials.leather);

  // Seat metal legs
  box(name + " Rail", x, 0.24, z, 0.65, 0.06, 0.9, materials.metal);
}

createSeat("Driver Seat", -0.85, -0.05);
createSeat("Passenger Seat", 0.85, -0.05);

// REAR SEATS
box("Rear Seat Base", 0, 0.55, 1.75, 2.1, 0.3, 0.8, materials.leather);

box("Rear Seat Back", 0, 1.05, 2.05, 2.1, 0.85, 0.25, materials.leather);

// DOOR PANELS
box("Left Door", -1.55, 0.95, 0.1, 0.15, 0.85, 3.8, materials.black);

box("Right Door", 1.55, 0.95, 0.1, 0.15, 0.85, 3.8, materials.black);

// DOOR HANDLES
box("Left Door Handle", -1.45, 1.1, -0.4, 0.08, 0.06, 0.35, materials.metal);

box("Right Door Handle", 1.45, 1.1, -0.4, 0.08, 0.06, 0.35, materials.metal);

// ROOF
box("Cabin Roof", 0, 2.55, 0.1, 3.2, 0.16, 4.8, materials.black);

// FRONT PILLARS
box("Left A Pillar", -1.4, 2.0, -1.85, 0.13, 1.1, 0.15, materials.black, { z: -0.15 });

box("Right A Pillar", 1.4, 2.0, -1.85, 0.13, 1.1, 0.15, materials.black, { z: 0.15 });

// REAR PILLARS
box("Left Rear Pillar", -1.4, 2.0, 2.25, 0.16, 1.1, 0.2, materials.black);

box("Right Rear Pillar", 1.4, 2.0, 2.25, 0.16, 1.1, 0.2, materials.black);

// WINDSHIELD
const windshield = new THREE.Mesh(
  new THREE.PlaneGeometry(2.65, 1.05),
  new THREE.MeshStandardMaterial({
    color: 0x7195a8,
    transparent: true,
    opacity: 0.13,
    side: THREE.DoubleSide
  })
);

windshield.position.set(0, 2.0, -1.9);
scene.add(windshield);

// SIDE MIRRORS
box("Left Mirror", -1.8, 1.8, -1.1, 0.22, 0.18, 0.4, materials.black);

box("Right Mirror", 1.8, 1.8, -1.1, 0.22, 0.18, 0.4, materials.black);

// REAR VIEW MIRROR
box("Rear View Mirror", 0, 2.05, -1.55, 0.5, 0.12, 0.08, materials.black);

// GEAR SELECTOR
cylinder(
  "Gear Selector",
  0, 0.85, -0.35,
  0.09, 0.3,
  materials.metal
);

// CENTER CONSOLE
box("Center Console", 0, 0.78, -0.65, 0.55, 0.15, 1.0, materials.black);

// AIR VENTS
box("Left Air Vent", -1.25, 1.35, -1.48, 0.3, 0.09, 0.06, materials.metal);

box("Right Air Vent", 0.95, 1.48, -1.48, 0.3, 0.09, 0.06, materials.metal);

// LIGHTS
const ambient = new THREE.AmbientLight(0xffffff, 0.3);
scene.add(ambient);

// CAMERA CONTROLS
const orbit = new OrbitControls(camera, renderer.domElement);

orbit.enableDamping = true;
orbit.dampingFactor = 0.06;
orbit.minDistance = 0.3;
orbit.maxDistance = 10;
orbit.maxPolarAngle = Math.PI / 1.8;

// CAMERA PRESETS
const presets = {
  driver: {
    position: new THREE.Vector3(-0.8, 1.55, 0.35),
    target: new THREE.Vector3(-0.8, 1.3, -2.2),
    label: "HAYDOVCHI KAMERASI"
  },

  cabin: {
    position: new THREE.Vector3(5.5, 3.8, 6),
    target: new THREE.Vector3(0, 1.1, 0),
    label: "BUTUN SALON"
  }
};

function changeCamera(type) {
  const preset = presets[type];

  camera.position.copy(preset.position);
  orbit.target.copy(preset.target);
  orbit.update();

  document.getElementById("cameraLabel").textContent = preset.label;

  document.getElementById("driverBtn").classList.toggle(
    "active",
    type === "driver"
  );

  document.getElementById("cabinBtn").classList.toggle(
    "active",
    type === "cabin"
  );
}

document.getElementById("driverBtn").onclick = () => {
  changeCamera("driver");
};

document.getElementById("cabinBtn").onclick = () => {
  changeCamera("cabin");
};

document.getElementById("resetBtn").onclick = () => {
  changeCamera("driver");
};

// RESIZE
window.addEventListener("resize", () => {
  const width = container.clientWidth;
  const height = container.clientHeight;

  camera.aspect = width / height;
  camera.updateProjectionMatrix();

  renderer.setSize(width, height);
});

// ANIMATION
function animate() {
  requestAnimationFrame(animate);

  orbit.update();
  renderer.render(scene, camera);
}

animate();

document.getElementById("loading").style.display = "none";
    
