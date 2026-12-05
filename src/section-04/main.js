import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'

// --- Setup ---

const canvas = document.getElementById('webgl');

// Scene: the container that holds every object, light, and camera
const scene = new THREE.Scene();

// Camera: PerspectiveCamera(fov, aspect, near, far)
// - fov 60: moderate field of view in degrees (vertical)
// - aspect: width/height so the scene isn't stretched
// - near 0.1 / far 500: visible depth range from the camera
const camera = new THREE.PerspectiveCamera(60, canvas.clientWidth / canvas.clientHeight, 0.1, 500);
camera.position.set(0, 3, 7); // pull camera back along +Z so the scene is in front of it
camera.lookAt(0, 0, 0);

// Renderer: draws the scene onto the canvas every frame
const renderer = new THREE.WebGLRenderer({ canvas });
renderer.setSize(canvas.clientWidth, canvas.clientHeight, false); // false = don't override canvas CSS styles
renderer.setPixelRatio(window.devicePixelRatio); // crisp output on retina/HiDPI screens
// Shadow maps require three opt-ins: renderer, light, and each mesh
renderer.shadowMap.enabled = true;

let sphereMesh;

async function init() {
  // --- Scene objects ---

  const loader = new THREE.TextureLoader()

  const [brickAmbient, brickColor, brickDisplacement, brickNormalGL, brickRoughness] = await Promise.all([
    loader.loadAsync('./textures/Bricks105_4K-JPG_AmbientOcclusion.jpg'),
    loader.loadAsync('./textures/Bricks105_4K-JPG_Color.jpg'),
    loader.loadAsync('./textures/Bricks105_4K-JPG_Displacement.jpg'),
    loader.loadAsync('./textures/Bricks105_4K-JPG_NormalGL.jpg'),
    loader.loadAsync('./textures/Bricks105_4K-JPG_Roughness.jpg'),
  ])
  brickColor.colorSpace = THREE.SRGBColorSpace;

  const sphereGeometry = new THREE.SphereGeometry(1, 128, 64);
  const sphereMaterial = new THREE.MeshStandardMaterial({
    map: brickColor,
    displacementMap: brickDisplacement,
    aoMap: brickAmbient,
    normalMap: brickNormalGL,
    roughnessMap: brickRoughness,
    displacementScale: 0.05
  });
  sphereMesh = new THREE.Mesh(sphereGeometry, sphereMaterial);
  sphereMesh.position.y = 1.0001;
  sphereMesh.castShadow = true;    // sphere blocks light → casts shadow

  const planeGeometry = new THREE.PlaneGeometry(5, 5);
  const planeMaterial = new THREE.MeshStandardMaterial({ color: 0x04A777 });
  const planeMesh = new THREE.Mesh(planeGeometry, planeMaterial);
  planeMesh.rotation.x = -Math.PI / 2;
  planeMesh.position.set(0, 0, 0);
  planeMesh.receiveShadow = true; // floor shows the shadow

  const ambientLight = new THREE.AmbientLight(0xffffff, 0.1);

  const spotLight = new THREE.SpotLight(0xffffff, 50, 10, Math.PI / 6, 0.7, 2);
  spotLight.position.set(2, 4, 3);
  spotLight.castShadow = true;
  spotLight.shadow.bias = 0.0005;        // reduces acne at contact edges
  spotLight.shadow.mapSize.set(2048, 2048); // higher res = sharper shadow

  scene.add(
    sphereMesh,
    planeMesh,
    ambientLight,
    spotLight,
  );

  const pmrem = new THREE.PMREMGenerator(renderer)
  scene.environment = pmrem.fromScene(new RoomEnvironment()).texture
  scene.environmentIntensity = 0.2;
  pmrem.dispose()
}

init();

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

  if (sphereMesh)
    sphereMesh.rotation.y += rotationDelta;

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
