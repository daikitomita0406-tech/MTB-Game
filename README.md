# VERTEX — Mountain Freeride / Phase 2

Original browser game, expanded directly from Ride Lab Phase 1. Serve the contents as a static site (the root contains index.html). There is no npm build or paid dependency. The existing Netlify configuration is unchanged. Three.js 0.160.1 is loaded by the existing engine loader (same-origin vendor copy if provided, otherwise external mirrors). An internet connection is needed for those mirrors. Keep Phase 1 as a backup.

## Controls
Keyboard: W/S pedal and brake; A/D or arrows steer; I/J/K/L body pose; E pump mode; Space charge/release virtual hop; T session marker; R reset; Esc menu. Touch: two sticks and dedicated Pump, Hop, Pedal and Brake buttons. Controller: left stick steering, right stick body pose, triggers pedal/brake, X pump mode, A hop.

## Changelog
- `src/physics.mjs`: retains fixed 120 Hz integration, individual wheel support, surface grip and damping. Instant pulse removed. Pump reduces virtual rolling resistance on descents, with no flat-ground acceleration. Hop is a charged gameplay action, with a crouch and airborne transition. Impact mismatch and velocity affect momentum retention and a non-graphic reset. Marker supports elevated surfaces.
- `src/terrain.mjs`: winding 900-game-unit mountain corridor, broad clay features, woodland, rocky scenery and paved lower practice area. Two layered deck contact surfaces independently distinguish upper decks and terrain below. Six material definitions, terrain normals and four start areas.
- `src/world.js`: terrain mesh aligned to analytic height function, procedural textures, instanced conifers, fog, distant mountains, plank decks, supports, route signs and bounded dust particle pool. Three quality presets preserved.
- `src/rider.js`: pose crouches based on pump/charge and extends modestly while airborne; retains Phase 1 bike/rider art and contact posing.
- `src/main.js`: enlarged view distance, dust animation, charge/landing HUD and new scene title.
- `src/input.js` and `index.html`: pump mode instead of pulse, new start areas and revised controls.
- `tests/controller.mjs`: updated automated checks for new behavior and layered surfaces.

## Limits
This is an original fictional game controller, not a validated rigid-body or real-world bicycle stunt simulator. Pump is a drag modifier, not a biomechanical solver. Hop is a game action rather than a true front/rear impulse model. Deck queries are analytic upper surface selection, not arbitrary 3D triangle mesh sphere casts or underside/side collisions. No full ragdoll solver, vertical wall-rides, dedicated road/canyon gap, massive drops, or calibrated advanced jump layouts; the canyon is scenic rocky terrain and the woodland features are supported deck surfaces. The base is a paved practice area, not yet a complete Phase 3 park. No guaranteed 60 FPS. The actual Three.js library was unavailable in the test environment (CDN DNS failed), so GPU rendering, iPad input and frame rate were not visually tested. Numerical tests do not establish the rendered appearance or actual gameplay quality.

## Tests
Run `node tests/controller.mjs` with Node.js. See `test-results.txt` for the recorded run. For local preview, serve this directory with a static HTTP server; do not open via file://. For Netlify, use the manual static deployment workflow with the extracted directory containing index.html.
