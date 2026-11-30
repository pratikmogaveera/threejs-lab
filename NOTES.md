# three-js-starter — Learning Notes

Concepts, math reference, Three.js APIs, and Q&A — appended after each section completes.
Section numbering matches PLAN.md.

---

## Section 0 — 3D Math Primer

### Concepts Covered

**3D Coordinate System**
Space is described by three axes: X (right/left), Y (up/down), Z (toward/away from you). The point where all three meet is the origin `(0, 0, 0)`. Three.js uses a right-hand coordinate system — positive Z points toward the viewer. Important: Y is positive upward, negative downward — the opposite of CSS/browser coordinates.

**Vectors**
A vector is a quantity with both magnitude (length) and direction, written as `(x, y, z)`. A point describes a fixed location; a vector describes a displacement or direction. To get the vector from point A to point B: `v = B - A` (subtract the start from the end).

**Magnitude**
The length of a vector. Formula: `|v| = √(x² + y² + z²)` — Pythagoras extended to 3D. Used to measure distance between two points.

**Normalisation**
Scaling a vector so its magnitude equals exactly 1, while keeping the same direction. Formula: `v̂ = v / |v|` (divide each component by the magnitude). The result is called a unit vector. Used whenever you care about direction only — light direction, surface normals, camera facing direction.

**Dot Product**
Takes two vectors, returns a single number (scalar). Formula: `a · b = (ax×bx) + (ay×by) + (az×bz)`. When both vectors are normalised, the result equals `cos(θ)` where θ is the angle between them:
- `1` = same direction
- `0` = perpendicular
- `-1` = opposite directions

Foundation of lighting: `brightness = dot(surfaceNormal, directionTowardLight)`. Note — use the vector pointing *toward* the light source, not the direction the light travels.

**Radians**
The angle unit used by Three.js (and all math/GPU APIs). Based on the relationship between radius and arc length — 1 radian is the angle swept when you travel an arc length equal to the radius. Full circle = `2π ≈ 6.283`. Conversions:
- Degrees → radians: `degrees × (π / 180)`
- Radians → degrees: `radians × (180 / π)`
- Key values: `π/2 = 90°`, `π = 180°`, `2π = 360°`

**Sin and Cos**
Functions that take an angle (radians) and return a value between -1 and 1. On the unit circle, at angle θ: `x = cos(θ)`, `y = sin(θ)`. Both are periodic — they repeat every `2π`. Used for circular motion (`x = r·cos(t)`, `z = r·sin(t)` traces a circle), oscillation (`sin(time)` bobs smoothly between -1 and 1), and polar-to-Cartesian conversions in particle systems.

---

### Math Reference

```
Magnitude:       |v| = √(x² + y² + z²)
Normalisation:   v̂  = (x/|v|, y/|v|, z/|v|)
Dot product:     a·b = ax·bx + ay·by + az·bz
                     = cos(θ)   [when both vectors are unit vectors]

Degrees → radians:  θ_rad = θ_deg × (π / 180)
Radians → degrees:  θ_deg = θ_rad × (180 / π)

Circular motion:
  x = radius × cos(time)
  z = radius × sin(time)

Unit circle key values:
  cos(0)    = 1,  sin(0)    = 0    →  (1,  0)
  cos(π/2)  = 0,  sin(π/2)  = 1    →  (0,  1)
  cos(π)    = -1, sin(π)    = 0    →  (-1, 0)
  cos(3π/2) = 0,  sin(3π/2) = -1   →  (0, -1)
```

---

### Three.js APIs Learned

None yet — Section 0 is pure math fundamentals. APIs start in Section 1.

---

### Q&A

#### If an object moves 3 units right and 2 units down from the origin, what are its coordinates?
`(3, -2, 0)`. Right = +X, down = -Y, no depth movement = Z unchanged.

#### How do you get the vector from point A to point B?
`v = B - A`. Subtract the start point from the end point. Example: person at `(1,1,0)`, streetlight at `(4,5,0)` → vector = `(3, 4, 0)`.

#### If two vectors point in the same direction but different magnitudes, what happens after normalising both?
You get the same unit vector — identical `(x, y, z)` values, magnitude 1. Normalisation strips magnitude and leaves only direction.

#### Surface normal points up `(0,1,0)`, light direction vector points down `(0,-1,0)`. What's the dot product?
`-1`. The vectors are opposite directions. In lighting math, the convention is to use the vector pointing *toward* the light source, not the direction the light travels. Using `(0,1,0)` for both normal and toward-light gives dot product `1` → maximum brightness.

#### What path does `x = cos(time), z = sin(time)` trace?
A circle in the XZ plane, radius 1. Sin and cos are periodic — they repeat every `2π` and never drift. Multiplying by a radius `r` scales the circle without changing its shape.

---

## Section 1 — Setup & The Core Loop

### Concepts Covered

**FOV and the Frustum**
The camera doesn't see all of 3D space — it sees a pyramid-shaped volume called the frustum. The angle at the tip of that pyramid is the Field of View (FOV), measured in degrees vertically. A narrow FOV (30°) is telephoto — objects look large and compressed. A wide FOV (90°+) fits more of the world on screen, making objects appear smaller and distorted at the edges.

**Aspect Ratio**
The camera needs to know the shape of the canvas: `width / height`. Without the correct aspect ratio the scene stretches or squashes. Must be recalculated and applied whenever the window resizes.

**Near and Far Clip Planes**
Near and far are distances measured from the camera outward, not absolute world positions. Anything closer than `near` or further than `far` is not rendered. The GPU maps the entire depth range into a fixed-precision buffer (0–1); a large `far/near` ratio stretches that precision and causes z-fighting. Rule of thumb: `near = 0.1`, `far = 1000` for most scenes.

**Scene**
The container that holds every object, light, and camera. Created with `new THREE.Scene()`. Objects are added with `scene.add()` and removed with `scene.remove()`.

**PerspectiveCamera**
Simulates a real camera with a focal point. Constructor: `PerspectiveCamera(fov, aspect, near, far)`. Inherits from `Camera → Object3D`, so it has `.position`, `.rotation`, and `.lookAt()`. After changing `.fov`, `.aspect`, `.near`, or `.far`, you must call `.updateProjectionMatrix()` — Three.js does not do this automatically.

**WebGLRenderer**
Draws the scene onto a `<canvas>` each frame. Created with `new THREE.WebGLRenderer({ canvas })`. Key setup: `setSize(w, h)` for resolution, `setPixelRatio(window.devicePixelRatio)` for crisp output on retina screens. `renderer.render(scene, camera)` draws one frame.

**Mesh = Geometry + Material**
A `Mesh` combines a shape (`BufferGeometry`) with a surface (`Material`). `MeshBasicMaterial` renders a flat colour and ignores all lighting. Created with `new THREE.Mesh(geometry, material)` and added to the scene with `scene.add(mesh)`.

**The Render Loop**
`requestAnimationFrame(fn)` schedules `fn` to run before the next browser repaint, synced to the display refresh rate. It pauses when the tab is hidden. The pattern is a self-scheduling `tick()` function that calls `renderer.render()` then `requestAnimationFrame(tick)`. Using `setInterval` instead would not sync with the display and would run even in background tabs.

**Delta Time and THREE.Timer**
`THREE.Timer` (replaces deprecated `THREE.Clock` as of r183) measures time between frames. Call `timer.update()` first in every frame, then `timer.getDelta()` returns seconds elapsed (~0.016 at 60fps). Multiply rotation speed (rad/s) by delta to get frame-rate-independent motion. Call `timer.connect(document)` to pause when the tab is hidden.

**Window Resize Handling**
On resize: update `renderer.setSize()`, update `camera.aspect`, then call `camera.updateProjectionMatrix()`. Without this the scene stretches as the window is resized.

---

### Math Reference

```
FOV (vertical, degrees) → wider = smaller objects, more distortion at edges
Aspect ratio = canvas.clientWidth / canvas.clientHeight
Near/far = distances from camera, not absolute world positions

Camera at z=3, near=0.1 → near plane at world z=2.9
Camera at z=3, far=500  → far plane at world z=-497

Delta time:
  rotationDelta = rotationSpeed (rad/s) × timer.getDelta() (s)
  → consistent rad/frame regardless of frame rate
```

---

### Three.js APIs Learned

| API | What it does |
|-----|-------------|
| `new THREE.Scene()` | Creates the scene container |
| `scene.add(obj)` | Adds an object to the scene |
| `scene.remove(obj)` | Removes an object |
| `new THREE.PerspectiveCamera(fov, aspect, near, far)` | Creates a perspective camera |
| `camera.updateProjectionMatrix()` | Recalculates frustum after changing camera properties |
| `camera.lookAt(x, y, z)` | Points the camera at a world position |
| `new THREE.WebGLRenderer({ canvas })` | Creates the WebGL renderer |
| `renderer.setSize(w, h, false)` | Sets render resolution without overriding canvas CSS styles — always pass `false` when CSS controls canvas sizing |
| `renderer.setPixelRatio(ratio)` | HiDPI/retina support |
| `renderer.render(scene, camera)` | Draws one frame |
| `new THREE.BoxGeometry(w, h, d)` | Box shape |
| `new THREE.MeshBasicMaterial({ color })` | Flat colour material, no lighting |
| `new THREE.Mesh(geometry, material)` | Combines shape + surface into a renderable object |
| `new THREE.Timer()` | Frame-rate-independent timing (replaces deprecated Clock) |
| `timer.connect(document)` | Pauses delta when tab is hidden |
| `timer.update()` | Advances the clock — must call first in every frame |
| `timer.getDelta()` | Seconds since last frame |
| `requestAnimationFrame(fn)` | Schedules fn before the next browser repaint |

---

### Q&A

#### If you increase FOV from 60° to 100°, what happens to objects?
They appear smaller. A wider FOV fits more of the world onto the same canvas so each object takes up less screen space. Objects at the edges also distort more.

#### Camera at z=3, near=1. Object at z=0. Is it visible?
Yes. Near/far are distances from the camera. The near plane is 1 unit in front, at world z=2. An object at z=0 is 3 units from the camera — past the near plane — so it renders.

#### Why is -Z "into the screen"?
Three.js uses a right-hand coordinate system. Positive Z points toward the viewer. The camera's default facing direction is -Z. The viewer sits conceptually on the +Z side.

#### Why use requestAnimationFrame instead of setInterval?
rAF syncs with the display's actual refresh rate, pauses when the tab is hidden, and is scheduled by the browser at the optimal moment before repaint. setInterval fires on a fixed timer regardless of display sync, frame drops, or tab visibility.

#### What must you call after changing camera.aspect?
`camera.updateProjectionMatrix()`. Three.js does not automatically recalculate the frustum when camera properties change.
