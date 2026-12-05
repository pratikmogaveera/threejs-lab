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

---

## Section 2 — Geometry & Materials

### Concepts Covered

**Vertices, Faces, and Triangles**
Every 3D shape in real-time graphics is made entirely of triangles. A vertex is a point in 3D space `(x, y, z)`. A triangle is defined by three vertex indices — e.g. `[0, 1, 2]` — connecting three vertices. A quad (square face) is two triangles sharing a diagonal edge. Crucially, vertices are duplicated at seams so each face can have its own normal data. A `BoxGeometry(1,1,1)` has 8 unique corner positions but 24 vertices in the buffer (6 faces × 4 vertices) and 36 indices (6 faces × 2 triangles × 3 indices).

**Face Winding Order**
The order vertices are listed in a triangle determines which side is the "front". Counter-clockwise (CCW) = front face; clockwise (CW) = back face. WebGL uses backface culling by default — back faces are skipped entirely, cutting render work roughly in half. `THREE.DoubleSide` forces both sides to render, necessary for flat planes or open meshes where you can see both sides.

**Surface Normals**
A surface normal is a unit vector perpendicular to a face, pointing away from its front side. Every vertex stores a normal. Normals drive all lighting calculations — the dot product between the surface normal and the direction toward the light determines brightness (facing = bright, perpendicular = dim, away = no light). Flat shading: each triangle gets one uniform normal, giving a faceted look. Smooth shading (default): vertex normals are averaged across shared vertices, giving a smooth appearance. `MeshNormalMaterial` encodes normal direction as RGB (X=red, Y=green, Z=blue) — a debug tool, not a lighting material. Colors change when the mesh rotates because the direction of normals changes, not because of any brightness calculation.

**Built-in Geometries**
Three.js provides common shapes as `BufferGeometry` subclasses. All are centred at the origin — `mesh.position` refers to the geometric centre. Key parameter patterns: segment counts control smoothness (more segments = smoother curves, more vertices); `SphereGeometry(radius, widthSegments, heightSegments)`, `TorusGeometry(radius, tube, radialSegments, tubularSegments)`.

**Material Types**
Materials define surface appearance. Unlit materials (`MeshBasicMaterial`, `MeshNormalMaterial`) ignore lights entirely and always render at full colour. Lit materials (`MeshLambertMaterial`, `MeshPhongMaterial`, `MeshStandardMaterial`) require at least one light — without light they render black. `MeshStandardMaterial` is physically-based (PBR) and the default choice for realistic results. One material instance can be shared across multiple meshes for efficiency.

**Transparency**
Two properties work as a pair: `transparent: true` must be enabled, then `opacity` (0–1) controls the blend. Setting `opacity` alone without `transparent: true` does nothing.

**DirectionalLight**
Simulates an infinitely distant light source (like the sun). All rays are parallel — the same direction is applied to every surface in the scene regardless of mesh position. The `.position` property defines WHERE the light appears to come from, not an actual physical source. Direction is computed as `normalize(target.position - light.position)`. Distance from meshes is irrelevant — only the angle matters. Default `.target` is an `Object3D` at the origin; it must be in the scene for Three.js to track its world matrix. `AmbientLight` provides uniform base illumination so shadowed faces aren't pure black.

---

### Math Reference

```
Box vertex/index count:
  Vertices = 6 faces × 4 per face = 24
  Indices  = 6 faces × 2 triangles × 3 indices = 36
  (vertices duplicated per face so each face owns its normals)

DirectionalLight direction:
  dir = normalize(target.position - light.position)
  → applied identically to every mesh in the scene

Dot product applied to lighting (recap):
  brightness = dot(surfaceNormal, directionTowardLight)
  → 1 = fully lit, 0 = perpendicular, negative = in shadow
```

---

### Three.js APIs Learned

| API | What it does |
|-----|-------------|
| `new THREE.BoxGeometry(w, h, d)` | Box — width, height, depth + optional segment counts |
| `new THREE.SphereGeometry(r, wSeg, hSeg)` | Sphere — radius, widthSegments, heightSegments |
| `new THREE.TorusGeometry(r, tube, rSeg, tSeg)` | Donut — radius, tube radius, segments |
| `new THREE.CylinderGeometry(rTop, rBot, h, seg)` | Cylinder — top radius, bottom radius, height, segments |
| `new THREE.ConeGeometry(r, h, seg)` | Cone — radius, height, segments |
| `new THREE.MeshNormalMaterial()` | Encodes normal direction as RGB — debug tool, no lights needed |
| `new THREE.MeshStandardMaterial({ color })` | PBR material — requires lights, realistic shading |
| `material.flatShading` | true = hard faceted look per triangle |
| `material.wireframe` | true = render edges only, reveals triangle structure |
| `material.side` | FrontSide / BackSide / DoubleSide |
| `material.transparent` | Must be true to enable any transparency |
| `material.opacity` | 0–1, only works when transparent: true |
| `new THREE.AmbientLight(color, intensity)` | Uniform base illumination, no direction, no shadows |
| `new THREE.DirectionalLight(color, intensity)` | Parallel rays — position defines direction toward target |
| `directionalLight.position.set(x, y, z)` | Sets the direction (rays shoot from here toward target) |
| `directionalLight.target` | Object3D the light points at — must be in scene |

---

### Q&A

#### Why does BoxGeometry have 24 vertices instead of 8?
Vertices are duplicated per face so each face can store its own normal. A corner shared by 3 faces needs 3 separate vertices — one per face — each pointing in a different direction. 6 faces × 4 vertices = 24.

#### Backface culling — why does the floor plane disappear when viewed from below?
The front face (CCW winding) faces up. When you look from below, you're seeing the back face, which WebGL culls by default. Fix: `material.side = THREE.DoubleSide`.

#### Does MeshNormalMaterial change colours when the mesh rotates?
Yes — because normal directions change relative to the camera as the mesh rotates, and those directions are directly encoded as RGB. No lighting or dot product involved. It's purely direction → colour.

#### Why does MeshStandardMaterial render black without lights?
It's a physically-based material that calculates how light bounces off the surface. No light in the scene = no light hits the surface = every pixel is black. MeshBasicMaterial ignores this entirely.

#### DirectionalLight at x=0, cube at x=-4 — why does the cube shade the same as a mesh at x=0?
DirectionalLight shoots parallel rays in one global direction. That direction is computed once from position → target and applied identically to every surface in the scene. The cube's X position is irrelevant.

#### Does mesh.position refer to a corner or centre?
Always the geometric centre. A BoxGeometry(1,1,1) at position (0,0,0) extends from -0.5 to +0.5 on each axis. All built-in Three.js geometries are centred at the origin.

#### When do you need scene.add(directionalLight.target)?
When using the default target Object3D and moving it. Three.js needs the target in the scene to update its world matrix for the direction calculation. If you assign an existing mesh as the target and that mesh is already in the scene, no extra add() is needed.

---

## Section 3 — Lighting & Shadows

### Concepts Covered

**Light Attenuation — Inverse Square Law**
`PointLight` and `SpotLight` intensity falls off with distance squared: `intensity_at_surface = source_intensity / distance²`. Double the distance = one quarter the brightness. This is why their intensity is measured in **candela** and needs values in the hundreds — a 100-candela light 10 units away contributes only 1 candela at the surface. `DirectionalLight`, `AmbientLight`, and `HemisphereLight` have no attenuation — they're not physically positioned sources.

**Light Types**
Five light types in Three.js, each for a different purpose. Unlit (Ambient, Hemisphere) provide base fill with no direction or shadows. Directional simulates the sun — parallel rays, no falloff. Point and Spot have physical positions with inverse-square falloff and can cast shadows. Intensity units differ: Directional/Ambient/Hemisphere use a plain multiplier; Point/Spot use candela.

**Colored Lights and Material Interaction**
Light colour multiplies against material colour component by component. A red material under pure green/blue light appears nearly black — it has no red channel to reflect. Always ensure the light colour contains wavelengths the material can reflect.

**`lookAt()` vs `target` on Lights**
`lookAt()` is inherited from `Object3D` and sets an object's rotation so its -Z axis faces the target position. It works for cameras because cameras use their rotation matrix for the view direction. It does NOT work for `SpotLight` or `DirectionalLight` — their direction is computed as `normalize(target.position - light.position)`, ignoring the light's own rotation entirely. Aim lights by setting `light.target.position`, then `scene.add(light.target)` if the target has moved from the origin.

**Light Helpers**
Visual debug objects that show a light's position, direction, and cone in the scene. Add with `scene.add(helper)`. Helpers don't auto-update — call `helper.update()` after moving or recolouring a light at runtime. Remove before production.

**Shadow Maps — How They Work**
Before drawing the scene normally, Three.js does a hidden render pass from the light's point of view, recording the depth of every visible surface into a texture (the shadow map). During the main render, each surface point's distance from the light is compared against the shadow map — if something is closer (blocking the light), the surface is in shadow.

**Shadow Maps — Three Required Switches**
All three must be set or no shadows appear:
1. `renderer.shadowMap.enabled = true` — enables shadow map rendering globally
2. `light.castShadow = true` — tells the light to generate a shadow map
3. `mesh.castShadow = true` / `mesh.receiveShadow = true` — opt each mesh in individually

**Shadow Tuning**
Shadow artifacts (acne, contact lines) come from limited shadow map precision. Key properties: `shadow.mapSize` (higher = sharper, default 512×512, use powers of 2), `shadow.bias` (positive reduces acne, can cause Peter Pan detachment), `shadow.normalBias` (offsets along surface normal, better for flat surfaces), `shadow.radius` (softens edges). Keep bias values tiny — large values cause visible side effects on the opposite face.

**PlaneGeometry Rotation**
`PlaneGeometry` faces +Z by default (normal pointing toward viewer). To use as a floor, rotate `-Math.PI / 2` around X — this makes the normal point up (+Y) so it correctly receives light and shadows from above. Using `+Math.PI / 2` makes the normal point down, which only appears correct with `DoubleSide`.

---

### Math Reference

```
Inverse square law (PointLight / SpotLight):
  intensity_at_surface = source_intensity / distance²
  distance=2 → 100/4  = 25 candela
  distance=5 → 100/25 = 4 candela
  distance=10 → 100/100 = 1 candela

SpotLight direction:
  dir = normalize(target.position - light.position)
  → NOT controlled by light.rotation or lookAt()

Shadow map comparison:
  surface_depth_from_light > shadow_map_depth → in shadow
  surface_depth_from_light ≤ shadow_map_depth → lit
```

---

### Three.js APIs Learned

| API | What it does |
|-----|-------------|
| `new THREE.AmbientLight(color, intensity)` | Uniform fill from every direction, no shadows |
| `new THREE.HemisphereLight(skyColor, groundColor, intensity)` | Gradient fill — sky colour above, ground colour below |
| `new THREE.PointLight(color, intensity, distance, decay)` | Radiates from a point, inverse-square falloff, candela |
| `new THREE.SpotLight(color, intensity, distance, angle, penumbra, decay)` | Cone of light from a point, candela |
| `spotLight.angle` | Half-angle of the cone in radians, max Math.PI/2 |
| `spotLight.penumbra` | 0 = hard cone edge, 1 = fully soft gradient across cone |
| `light.target.position` | Where the light points — must `scene.add(light.target)` if moved |
| `new THREE.SpotLightHelper(light)` | Visualises the cone in scene — debug only |
| `helper.update()` | Resync helper after light moves or recolours |
| `renderer.shadowMap.enabled` | Master switch for shadow maps |
| `renderer.shadowMap.type` | `THREE.PCFShadowMap` (default, soft) — PCFSoftShadowMap deprecated r182 |
| `mesh.castShadow` | Mesh blocks light and creates a shadow |
| `mesh.receiveShadow` | Shadow is drawn onto this mesh |
| `light.castShadow` | Light generates a shadow map |
| `light.shadow.mapSize.set(w, h)` | Shadow map resolution — powers of 2, higher = sharper |
| `light.shadow.bias` | Depth offset to reduce shadow acne |
| `light.shadow.normalBias` | Offset along surface normal — better for flat surfaces |
| `light.shadow.radius` | Softens shadow edges |

---

### Q&A

#### PointLight intensity 100, object at distance 2 vs 10 — how much brighter is the closer one?
Distance 2: 100/4 = 25 candela. Distance 10: 100/100 = 1 candela. 25× brighter. The inverse square law never reaches zero — it asymptotes toward it.

#### Why does a red material appear black under green/blue light?
Light colour multiplies material colour per channel. Red material has near-zero G and B channels. Green light (G=255) × R material (G≈0) = 0. No reflected light = black. The material needs a light that contains red wavelengths to be visible.

#### Why doesn't spotLight.lookAt() aim the light?
SpotLight direction is computed as `normalize(target.position - light.position)`. The light's own rotation (set by lookAt) is ignored by the renderer. Use `spotLight.target.position.set(x, y, z)` instead.

#### Why does planeMesh.rotation.x = -Math.PI/2 and not +Math.PI/2?
Negative rotation makes the plane normal point up (+Y), toward the light. Positive rotation makes it point down (-Y). The floor needs to face up to receive light and shadows correctly. With +Math.PI/2 it only appears correct with DoubleSide, which does extra work unnecessarily.

#### Shadow maps — what are the three required switches?
1. `renderer.shadowMap.enabled = true` — global switch on the renderer
2. `light.castShadow = true` — the light generates a depth map
3. `mesh.castShadow = true` and/or `mesh.receiveShadow = true` — opt each mesh in individually. Missing any one of the three produces no shadows.

#### Why does increasing shadow mapSize reduce acne?
Higher resolution = finer depth comparisons = less floating-point error at surface boundaries. The bias compensates for precision errors — less error means less bias needed, which means fewer visible side effects.

---

## Section 4 — Textures & PBR

### Concepts Covered

**UV Coordinates**
Every vertex stores a UV value — two numbers between 0 and 1 — that map a point on the 3D surface to a point on a 2D texture image. U is horizontal (0=left, 1=right), V is vertical (0=bottom, 1=top). The GPU interpolates UV values across triangle faces so every pixel gets a smooth lookup into the texture. All built-in Three.js geometries include pre-calculated UVs.

**Texture Wrapping and Repeat**
By default (`ClampToEdgeWrapping`), UV values beyond 1 stretch the edge pixel. To tile, set `texture.wrapS = THREE.RepeatWrapping` and `texture.wrapT = THREE.RepeatWrapping`, then `texture.repeat.set(x, y)`. `MirroredRepeatWrapping` tiles with a mirror flip each repeat. Without `RepeatWrapping`, `repeat` has no visible tiling effect.

**Color Space**
LDR color images are stored in sRGB with gamma correction applied. Three.js starts every loaded texture at `NoColorSpace` (linear). Leaving a color image at `NoColorSpace` causes Three.js to apply gamma correction twice — the result looks washed out and too bright. Fix: `texture.colorSpace = THREE.SRGBColorSpace` on color/albedo maps only. Scalar data maps (normal, roughness, metalness, AO, displacement) store raw values — they must stay at `NoColorSpace`. Applying sRGB decode to a roughness map pushes all mid-range roughness values toward zero, making the surface appear incorrectly smooth.

**TextureLoader**
Loads an image file and returns a `THREE.Texture`. `loader.load()` returns immediately with an empty texture that fills asynchronously. `loader.loadAsync()` returns a Promise — use `await` for cleaner sequential loading, or `Promise.all([...])` for parallel loading of multiple textures simultaneously.

**PBR Material Maps**
`MeshStandardMaterial` supports multiple texture slots, each controlling a different physical property:
- `map` — base colour (sRGB)
- `normalMap` — fake surface micro-detail without extra geometry; encodes normals as RGB
- `roughnessMap` — surface roughness per texel (green channel)
- `metalnessMap` — metal vs dielectric per texel (blue channel)
- `aoMap` — ambient occlusion; darkens crevices (red channel)
- `displacementMap` — actually moves vertices along their normals; needs a subdivided mesh and `displacementScale`

Scalar multipliers (`roughness`, `metalness`) multiply against their maps: `final = scalar × map_value`. With a map, leave the scalar at 1 (default) for full map control. Adjust scalar to globally dim the map's effect.

**PBR Model — Roughness and Metalness**
Roughness: 0 = perfect mirror (all light reflects in one direction), 1 = fully diffuse (light scatters equally in all directions). Metalness: 0 = dielectric (plastic, wood, brick — small white specular at grazing angles, rest is diffuse colour), 1 = conductor (metal — strong reflection tinted by material colour, no diffuse). PBR enforces energy conservation automatically — a surface cannot reflect more light than it receives.

**Environment Maps**
`scene.environment` sets an image-based lighting (IBL) source applied automatically to all `MeshStandardMaterial` and `MeshPhysicalMaterial` in the scene. `RoomEnvironment` generates a soft procedural studio setup. `PMREMGenerator` pre-filters the environment into a PBR-efficient format — create it, generate the texture, then `dispose()` immediately. `scene.environmentIntensity` scales the environment contribution without affecting direct lights.

---

### Math Reference

```
UV space:
  (0,0) = bottom-left of texture
  (1,1) = top-right of texture
  GPU interpolates linearly across triangle faces

sRGB gamma curve:
  linear 0.5 → sRGB decoded → ~0.21
  linear 0.8 → sRGB decoded → ~0.60
  → why scalar maps must stay at NoColorSpace

PBR scalar × map:
  final_roughness = roughness × roughnessMap_pixel
  final_metalness = metalness × metalnessMap_pixel
```

---

### Three.js APIs Learned

| API | What it does |
|-----|-------------|
| `new THREE.TextureLoader()` | Creates a loader for image files |
| `loader.loadAsync(url)` | Returns Promise<Texture> — awaitable |
| `Promise.all([...])` | Loads multiple textures in parallel |
| `texture.colorSpace` | Set to `SRGBColorSpace` for color images, leave default for scalar maps |
| `texture.wrapS / wrapT` | `ClampToEdgeWrapping` (default), `RepeatWrapping`, `MirroredRepeatWrapping` |
| `texture.repeat.set(x, y)` | Tile count — requires `RepeatWrapping` to work |
| `material.map` | Base colour texture (sRGB) |
| `material.normalMap` | Surface normal detail texture |
| `material.roughnessMap` | Per-texel roughness |
| `material.metalnessMap` | Per-texel metalness |
| `material.aoMap` | Ambient occlusion texture |
| `material.displacementMap` | Vertex displacement texture |
| `material.displacementScale` | Multiplier on displacement amount (default 1) |
| `new THREE.PMREMGenerator(renderer)` | Pre-filters environments for PBR |
| `pmrem.fromScene(env).texture` | Generates environment texture from a scene |
| `pmrem.dispose()` | Free generator — call immediately after use |
| `scene.environment` | IBL source for all PBR materials in scene |
| `scene.environmentIntensity` | Scales environment contribution (default 1) |
| `new RoomEnvironment()` | Procedural soft studio environment (addon) |

---

### Q&A

#### texture.repeat.set(2, 2) — what else must you set for tiling to work?
`texture.wrapS = THREE.RepeatWrapping` and `texture.wrapT = THREE.RepeatWrapping`. Without these, UV values beyond 1 clamp to the edge pixel instead of tiling. The repeat setting alone does nothing without wrap mode.

#### Why does a color map look washed out without colorSpace?
Three.js defaults all textures to `NoColorSpace` (linear). Color images are authored in sRGB with gamma correction baked in. Without tagging them as sRGB, Three.js applies gamma correction again at render time — double correction = too bright and washed out.

#### Why must scalar maps (normal, roughness) stay at NoColorSpace?
They store raw data values, not colour. The sRGB curve compresses mid-range values — a roughness of 0.5 would be decoded as ~0.21, making the surface appear much smoother than intended.

#### How do roughness scalar and roughnessMap interact?
Multiplicative: `final_roughness = roughness × map_pixel`. With a map, leave `roughness: 1` (default) so the map has full control. Adjust the scalar to globally dial the map effect up or down.

#### What does PMREMGenerator do and when can you dispose it?
It pre-filters an environment (a scene, equirect image, or cube texture) into a mip-mapped cube map optimised for PBR specular lookups. It only needs to run once to generate the texture — dispose immediately after `fromScene().texture` to free GPU resources.
