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
camera.position.set(0, 0, 3); // pull camera back along +Z so the scene is in front of it

// Renderer: draws the scene onto the canvas every frame
const renderer = new THREE.WebGLRenderer({ canvas });
renderer.setSize(canvas.clientWidth, canvas.clientHeight, false); // false = don't override canvas CSS styles
renderer.setPixelRatio(window.devicePixelRatio); // crisp output on retina/HiDPI screens

// --- Scene objects ---

const geometry = new THREE.BoxGeometry(1, 1, 1);
const material = new THREE.MeshBasicMaterial({ color: 0xff0000 }); // MeshBasicMaterial ignores lighting
const mesh = new THREE.Mesh(geometry, material);
scene.add(mesh);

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
  mesh.rotation.x += rotationDelta;
  mesh.rotation.y += rotationDelta;
  mesh.rotation.z += rotationDelta;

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
