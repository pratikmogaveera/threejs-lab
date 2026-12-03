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
camera.position.set(0, 3, 5); // pull camera back along +Z so the scene is in front of it
camera.lookAt(0, 0, 0);

// Renderer: draws the scene onto the canvas every frame
const renderer = new THREE.WebGLRenderer({ canvas });
renderer.setSize(canvas.clientWidth, canvas.clientHeight, false); // false = don't override canvas CSS styles
renderer.setPixelRatio(window.devicePixelRatio); // crisp output on retina/HiDPI screens
// Shadow maps require three opt-ins: renderer, light, and each mesh
renderer.shadowMap.enabled = true;

// --- Scene objects ---

const boxGeometry = new THREE.BoxGeometry(1, 1, 1);
const boxMaterial = new THREE.MeshStandardMaterial({ color: 0xFF1B1C });
const boxMesh = new THREE.Mesh(boxGeometry, boxMaterial);
boxMesh.position.y = 0.5001;
boxMesh.castShadow = true;    // box blocks light → casts shadow

const planeGeometry = new THREE.PlaneGeometry(4, 4);
const planeMaterial = new THREE.MeshStandardMaterial({ color: 0x04A777 });
const planeMesh = new THREE.Mesh(planeGeometry, planeMaterial);
planeMesh.rotation.x = -Math.PI / 2;
planeMesh.position.set(0, 0, 0);
planeMesh.receiveShadow = true; // floor shows the shadow

const spotLight = new THREE.SpotLight(0xffffff, 300, 10, Math.PI / 6, 0.2, 2);
spotLight.position.set(3, 4, 3);
spotLight.castShadow = true;
spotLight.shadow.bias = 0.0005;        // reduces acne at contact edges
spotLight.shadow.mapSize.set(2048, 2048); // higher res = sharper shadows


scene.add(
  boxMesh,
  planeMesh,
  spotLight
);

// --- Animation loop ---

// Timer replaces the deprecated THREE.Clock (deprecated in r183)
// timer.connect(document) pauses delta accumulation while the tab is hidden,
// preventing a large jump when the user switches back
const timer = new THREE.Timer();
timer.connect(document);

// Rotation speed in radians per second (frame-rate independent)
const rotationSpeed = 0.3;

function tick() {
  timer.update(); // must be called first — advances the internal clock

  // getDelta() returns seconds elapsed since the last frame (~0.016 at 60fps)
  // multiplying by rotationSpeed gives consistent motion regardless of frame rate
  const rotationDelta = rotationSpeed * timer.getDelta();

  boxMesh.rotation.y += rotationDelta;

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
