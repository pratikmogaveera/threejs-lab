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
