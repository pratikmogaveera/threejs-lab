import * as THREE from 'three'

// --- Setup ---

const canvas = document.getElementById('webgl');

// Scene: the container that holds every object, light, and camera
const scene = new THREE.Scene();

// Camera: PerspectiveCamera(fov, aspect, near, far)
// - fov 60: moderate field of view in degrees (vertical)
// - aspect: width/height so the scene isn't stretched
// - near 0.1 / far 500: visible depth range from the camera
const camera = new THREE.PerspectiveCamera(60, canvas.clientWidth / canvas.clientHeight, 0.1, 500);
camera.position.set(0, 0, 7); // pull camera back along +Z so the scene is in front of it

// Renderer: draws the scene onto the canvas every frame
const renderer = new THREE.WebGLRenderer({ canvas });
renderer.setSize(canvas.clientWidth, canvas.clientHeight, false); // false = don't override canvas CSS styles
renderer.setPixelRatio(window.devicePixelRatio); // crisp output on retina/HiDPI screens

// --- Scene objects ---

const boxGeometry = new THREE.BoxGeometry(1, 1, 1);
const sphereGeometry = new THREE.SphereGeometry(0.5, 32, 16)
const torusGeometry = new THREE.TorusGeometry(0.5, 0.2, 16, 100)
const cylinderGeometry = new THREE.CylinderGeometry(0.5, 0.5, 1, 32)
const coneGeometry = new THREE.ConeGeometry(0.5, 1, 32)

const material = new THREE.MeshStandardMaterial({ color: 0xFF1B1C });
const transparentMaterial = new THREE.MeshStandardMaterial({ color: 0x04A777, transparent: true, opacity: 0.5 });

const boxMesh = new THREE.Mesh(boxGeometry, material);
const sphereMesh = new THREE.Mesh(sphereGeometry, material);
const torusMesh = new THREE.Mesh(torusGeometry, transparentMaterial);
const cylinderMesh = new THREE.Mesh(cylinderGeometry, material);
const coneMesh = new THREE.Mesh(coneGeometry, material);

boxMesh.position.set(-4, 0, 0);
sphereMesh.position.set(-2, 0, 0);
torusMesh.position.set(0, 0, 0);
cylinderMesh.position.set(2, 0, 0);
coneMesh.position.set(4, 0, 0);

scene.add(boxMesh, sphereMesh, torusMesh, cylinderMesh, coneMesh);

const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
scene.add(ambientLight);

const directionalLight = new THREE.DirectionalLight(0xffffff, 2);
directionalLight.position.set(0, 0, 1);
scene.add(directionalLight);



// --- Animation loop ---

// Timer replaces the deprecated THREE.Clock (deprecated in r183)
// timer.connect(document) pauses delta accumulation while the tab is hidden,
// preventing a large jump when the user switches back
const timer = new THREE.Timer();
timer.connect(document);

// Rotation speed in radians per second (frame-rate independent)
const rotationSpeed = 1;

function tick() {
  timer.update(); // must be called first — advances the internal clock

  // getDelta() returns seconds elapsed since the last frame (~0.016 at 60fps)
  // multiplying by rotationSpeed gives consistent motion regardless of frame rate
  const rotationDelta = rotationSpeed * timer.getDelta();

  boxMesh.rotation.y += rotationDelta;
  sphereMesh.rotation.y += rotationDelta;
  torusMesh.rotation.y += rotationDelta;
  cylinderMesh.rotation.y += rotationDelta;
  coneMesh.rotation.y += rotationDelta;

  renderer.render(scene, camera);
  requestAnimationFrame(tick); // schedule the next frame
}

tick(); // kick off the loop


window.addEventListener('resize', () => {
  const canvasHeight = canvas.clientHeight;
  const canvasWidth = canvas.clientWidth;

  renderer.setSize(canvasWidth, canvasHeight, false); // false = don't override canvas CSS styles
  camera.aspect = canvasWidth / canvasHeight;

  camera.updateProjectionMatrix();
});
