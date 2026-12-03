# three-js-starter — Plan

Concept-first curriculum covering 3D math, Three.js core, and the full graphics pipeline — from first principles to React Three Fiber. Every section teaches the math before the code.

---

## Progress

- [x] Section 0 — 3D Math Primer
- [x] Section 1 — Setup & The Core Loop
- [x] Section 2 — Geometry & Materials
- [x] Section 3 — Lighting & Shadows
- [ ] Section 4 — Textures & PBR
- [ ] Section 5 — Transformations & Animation
- [ ] Section 6 — Particles & Points
- [ ] Section 7 — Controls & Interaction
- [ ] Section 8 — 3D Models
- [ ] Section 9 — Shaders & Post-Processing
- [ ] Section 10 — React Three Fiber

---

## Section 0 — 3D Math Primer

**Goal:** Build the mathematical foundation that every following section depends on.

**Tasks:**
- Understand 3D coordinate systems — X, Y, Z axes, the origin, right-hand rule
- Understand what a vector is — position vs direction, components
- Learn vector operations — magnitude, normalisation, addition, scalar multiplication
- Understand the dot product — formula, what the result means geometrically
- Understand sin and cos — unit circle, what they output for given angles
- Understand radians — why they exist, conversion to/from degrees

**Key Concepts:**
- 3D space, right-hand coordinate system
- Vectors as positions and directions (not the same thing)
- Unit vectors (normalised vectors)
- Dot product — measures alignment between two vectors
- Trigonometry on the unit circle — sin, cos, their range and periodicity
- Radians — `2π = 360°`, `Math.PI`

**Done when:**
- Can explain what a normalised vector is and why it's useful
- Can describe what the dot product tells you without looking it up
- Can convert between degrees and radians
- Passes all comprehension questions without reference

---

## Section 1 — Setup & The Core Loop

**Goal:** Get Three.js running with a mesh visible in the browser and understand every line of code.

**Tasks:**
- Initialise a Vite project, install Three.js
- Create a `Scene`, a `PerspectiveCamera`, and a `WebGLRenderer`
- Add a mesh (geometry + material) to the scene
- Write the render loop using `requestAnimationFrame`
- Understand why the loop exists and what it's doing every frame

**Key Concepts:**
- What Three.js is and what it abstracts (WebGL)
- Scene — the container for everything
- PerspectiveCamera — FOV, aspect ratio, near/far clip planes, frustum
- WebGLRenderer — draws the scene to a `<canvas>` element
- Mesh = Geometry (shape) + Material (appearance)
- The render loop — what runs every frame and why

**Math covered:**
- FOV — field of view in degrees, how it affects what's visible
- Aspect ratio — width / height, why it matters for the camera
- Frustum — the pyramid-shaped visible volume
- Near/far clip planes — why objects outside get culled

**Done when:**
- Browser shows a 3D mesh on screen
- Can explain the role of Scene, Camera, and Renderer separately
- Can explain why `requestAnimationFrame` is used over `setInterval`
- Passes all comprehension questions

---

## Section 2 — Geometry & Materials

**Goal:** Understand how 3D shapes are built from vertices and how materials define their surface appearance.

**Tasks:**
- Explore built-in geometries: Box, Sphere, Torus, Plane, Cylinder, Cone
- Understand what a geometry actually contains (vertex positions, face indices, normals, UVs)
- Compare material types: `MeshBasicMaterial`, `MeshNormalMaterial`, `MeshStandardMaterial`
- Work with wireframe, side, opacity, and transparency
- Understand why `MeshStandardMaterial` looks flat without light

**Key Concepts:**
- Vertices — 3D points that define a shape
- Faces — triangles connecting vertices (everything is triangles in 3D)
- Surface normals — the direction a face is "pointing"
- `BufferGeometry` — how Three.js stores geometry data in typed arrays
- Material types and what each one requires to work correctly
- Double-sided rendering (`THREE.DoubleSide`)

**Math covered:**
- Vertex positions in 3D space
- Face winding order — clockwise vs counter-clockwise and which side is "front"
- Surface normal direction — perpendicular to the face plane

**Done when:**
- Can create 3 different shapes with 3 different materials
- Can explain why `MeshBasicMaterial` doesn't react to light but `MeshStandardMaterial` does
- Can explain what a surface normal is in plain English
- Passes all comprehension questions

---

## Section 3 — Lighting & Shadows

**Goal:** Understand how light works in a 3D scene and make materials respond to it correctly.

**Tasks:**
- Add `AmbientLight`, `DirectionalLight`, `PointLight`, `SpotLight` to a scene
- Use light helpers to visualise where lights are
- Enable shadow casting and receiving on meshes and renderer
- Observe how changing light position affects surface shading
- Understand why some materials ignore light and others don't

**Key Concepts:**
- `AmbientLight` — uniform illumination, no direction, no shadows
- `DirectionalLight` — parallel rays, like the sun, can cast shadows
- `PointLight` — radiates from a single point in all directions
- `SpotLight` — cone of light from a point
- Shadow maps — how Three.js bakes shadows into a texture
- `castShadow` / `receiveShadow` — opt-in per object

**Math covered:**
- Dot product applied to lighting: `intensity = dot(normal, lightDir)` — why a surface facing the light is bright
- Light attenuation — how intensity falls off with distance (inverse square law)
- Shadow map concept — projecting the scene from the light's point of view

**Done when:**
- Scene has at least two light types working simultaneously
- Shadows are visible on the ground plane
- Can explain why the dot product determines surface brightness
- Passes all comprehension questions

---

## Section 4 — Textures & PBR

**Goal:** Understand how 2D images are mapped onto 3D surfaces and how PBR materials simulate real-world light interaction.

**Tasks:**
- Load a texture with `TextureLoader` and apply it to a mesh
- Understand UV coordinates — what they are and how they work
- Apply multiple texture maps to a `MeshStandardMaterial`: color, normal, roughness, metalness
- Apply an environment map for reflections
- Observe the difference between rough/smooth and metallic/non-metallic surfaces

**Key Concepts:**
- `TextureLoader` — loads images and converts them to GPU textures
- UV coordinates — 2D coordinates (0–1) that map a texture onto a 3D surface
- Color map — base colour of the surface
- Normal map — fake surface detail without extra geometry (encodes direction as colour)
- Roughness map — how rough/smooth the surface is (affects light scattering)
- Metalness map — whether the surface behaves as a metal or non-metal
- Environment map — an image of the surroundings used for reflections

**Math covered:**
- UV space — 0 to 1 on each axis, how a 2D image wraps a 3D surface
- Tangent space — the local coordinate system used by normal maps
- PBR energy conservation — a surface cannot reflect more light than it receives

**Done when:**
- A sphere has a full PBR material: color, normal, roughness, and metalness maps applied
- Can explain what UV coordinates are and how they relate to texture placement
- Can describe the difference between a roughness map and a metalness map
- Passes all comprehension questions

---

## Section 5 — Transformations & Animation

**Goal:** Understand how 3D objects are moved, rotated, and scaled — and how to animate them over time correctly.

**Tasks:**
- Move, rotate, and scale objects using `position`, `rotation`, and `scale`
- Build a parent-child hierarchy — child object inheriting parent transforms
- Animate objects using `Clock` for time-based (not frame-rate-based) movement
- Understand Euler angles and their limitation (gimbal lock)
- Understand what a quaternion is and when to use it

**Key Concepts:**
- `Object3D` — the base class everything inherits from
- `position` — a `Vector3`, moves the object in world space
- `rotation` — an `Euler`, rotates around X/Y/Z axes
- `scale` — a `Vector3`, scales along each axis
- Local vs world space — coordinates relative to parent vs the scene
- `THREE.Clock` — measures time between frames
- Transformation matrices — how position/rotation/scale are combined internally (4×4 matrix)
- Euler angles — simple but suffer from gimbal lock
- Quaternions — robust rotation representation, no gimbal lock

**Math covered:**
- Transformation matrix (TRS) — translate × rotate × scale composed into a 4×4 matrix
- Matrix multiplication — why order matters (rotation then translate ≠ translate then rotate)
- Euler angles — three rotation axes, the gimbal lock problem explained
- Quaternions — four-component rotation (x, y, z, w), interpolation (slerp)
- Time-based animation: `delta = clock.getDelta()`, `angle += speed * delta`

**Done when:**
- An animated solar system exists: sun → Earth → Moon with correct hierarchy
- Animation speed is identical regardless of frame rate
- Can explain gimbal lock and why quaternions solve it
- Passes all comprehension questions

---

## Section 6 — Particles & Points

**Goal:** Understand how to render thousands of individual points efficiently and build particle systems.

**Tasks:**
- Create a `Points` object with a `BufferGeometry` and `PointsMaterial`
- Manually populate vertex positions using `Float32Array`
- Build a galaxy / starfield particle system
- Animate individual particles by updating buffer attributes each frame
- Understand why `Points` is more performant than thousands of meshes

**Key Concepts:**
- `Points` — a Three.js object that renders vertices as individual dots
- `PointsMaterial` — controls size, colour, and transparency of each point
- `BufferGeometry` — raw data approach; positions stored as a flat `Float32Array`
- `BufferAttribute` — links a typed array to a named attribute (e.g. `position`)
- `needsUpdate = true` — tells the GPU the buffer has changed

**Math covered:**
- `Float32Array` — typed array, 3 values per vertex (x, y, z), flat structure
- Random distributions — uniform random, random on a sphere surface, random in a sphere volume
- Polar to Cartesian — converting angle + radius to x/y/z: `x = r * sin(φ) * cos(θ)`

**Done when:**
- A galaxy with 10,000+ particles is rendered and rotating
- Can explain the flat array structure — how index maps to a vertex
- Can explain why a `Float32Array` is used instead of a regular array
- Passes all comprehension questions

---

## Section 7 — Controls & Interaction

**Goal:** Let users navigate the scene and interact with 3D objects using the mouse.

**Tasks:**
- Add `OrbitControls` — orbit, pan, zoom
- Implement raycasting — detect which object the mouse is pointing at
- Add hover and click interactions on 3D objects
- Understand the coordinate conversion from screen (pixels) to 3D space

**Key Concepts:**
- `OrbitControls` — adds camera navigation without writing a camera controller
- Raycasting — projecting a ray from the camera through the mouse into the scene
- `Raycaster` — Three.js class that handles the intersection math
- `Intersects` — sorted array of objects the ray hits, closest first
- NDC (Normalized Device Coordinates) — screen coordinates mapped to -1 to +1

**Math covered:**
- Ray definition — origin point + direction vector
- NDC conversion — `x = (mouseX / width) * 2 - 1`, `y = -(mouseY / height) * 2 + 1`
- Ray-sphere and ray-plane intersection (conceptual, not manual)
- Unprojecting — converting a 2D screen point to a 3D world-space ray

**Done when:**
- Scene is fully navigable with OrbitControls
- Hovering over a mesh changes its colour; clicking logs its name
- Can explain what NDC coordinates are and why they're used
- Passes all comprehension questions

---

## Section 8 — 3D Models

**Goal:** Load and display real 3D assets created in external tools like Blender.

**Tasks:**
- Load a glTF model using `GLTFLoader`
- Traverse the model's scene graph to access individual meshes
- Apply and override materials on a loaded model
- Load a Draco-compressed model
- Play built-in animations from a glTF file using `AnimationMixer`

**Key Concepts:**
- glTF — the standard 3D file format for the web ("JPEG of 3D")
- `GLTFLoader` — asynchronous loader for `.gltf` / `.glb` files
- Scene graph — the hierarchy of nodes inside a loaded model
- `AnimationMixer` — drives keyframe animations defined in the glTF file
- Draco compression — reduces file size by compressing geometry data
- `DRACOLoader` — required decoder for Draco-compressed models

**Math covered:**
- Scene graph as a tree — nodes, parent-child transforms, world vs local space
- Bone transforms — skeletal animation; bones transform vertex positions
- Morph targets — blend shapes; linear interpolation between vertex positions

**Done when:**
- A glTF model loads and displays correctly in the scene
- At least one built-in animation plays
- Can explain the difference between `.gltf` and `.glb`
- Passes all comprehension questions

---

## Section 9 — Shaders & Post-Processing

**Goal:** Understand what runs on the GPU, write custom shaders in GLSL, and add post-processing effects.

**Tasks:**
- Write a custom `ShaderMaterial` with a vertex shader and fragment shader
- Pass data to shaders using `uniforms`
- Animate a shader effect using a `time` uniform
- Set up `EffectComposer` with `RenderPass`
- Add a bloom pass and understand how it works

**Key Concepts:**
- GPU rendering pipeline — vertex stage, rasterisation, fragment stage
- Vertex shader — runs once per vertex, outputs `gl_Position`
- Fragment shader — runs once per pixel, outputs `gl_FragColor`
- `uniforms` — data passed from JavaScript to the shader (same value for all vertices/fragments)
- `varyings` — values interpolated from vertex shader to fragment shader
- `EffectComposer` — renders the scene to a texture, then applies effects as passes
- `RenderPass` — base pass: renders the scene normally
- `UnrealBloomPass` — bloom effect: glowing light bleed around bright areas

**Math covered:**
- GPU pipeline stages — what happens between a vertex position and a pixel on screen
- Interpolation — how values are smoothly blended across a triangle face
- GLSL types — `float`, `vec2`, `vec3`, `vec4`, `mat4`
- `sin(time)` — animating with a periodic function
- Convolution kernel — how blur/sharpen effects work (weighted sum of neighbouring pixels)

**Done when:**
- A mesh uses a custom `ShaderMaterial` with animated colour via a `time` uniform
- Bloom post-processing is applied and visible on a bright object
- Can explain the difference between a vertex shader and a fragment shader
- Can explain what a `uniform` is and why it's needed
- Passes all comprehension questions

---

## Section 10 — React Three Fiber

**Goal:** Integrate Three.js into a React app declaratively using React Three Fiber.

**Tasks:**
- Set up a Vite + React project with `@react-three/fiber`
- Recreate the Section 1 scene using R3F's declarative syntax
- Use `useFrame` for the animation loop
- Use `useRef` to access the Three.js object directly
- Add `OrbitControls` and helpers from `@react-three/drei`

**Key Concepts:**
- React Three Fiber — a React renderer for Three.js (not a wrapper — a custom reconciler)
- `<Canvas>` — sets up the Scene, Camera, and Renderer automatically
- JSX maps to Three.js: `<mesh>` → `new THREE.Mesh()`, `<boxGeometry>` → `new THREE.BoxGeometry()`
- `useFrame` — R3F's render loop hook, called every frame
- `useRef` — access the underlying Three.js object from React
- `@react-three/drei` — collection of pre-built helpers (OrbitControls, Environment, Text, etc.)

**Math covered:**
- Reconciler concept — how React's diffing applies to a 3D scene graph
- No new math — this section is about applying everything learned in React's component model

**Done when:**
- An animated 3D scene runs inside a React app
- Can explain how `<mesh>` in JSX maps to `new THREE.Mesh()` under the hood
- Can explain the difference between `useFrame` and `useEffect` in an R3F context
- Passes all comprehension questions
