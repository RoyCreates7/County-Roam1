# County Roam — Marlin County

A compact single-player free-roam game built with Three.js, Rapier 3D and Vite. You start beside a red Veloce GT in Pelican Key. Head north across the lights for Bayview or follow the outside roads for the coastal highway. The minimap marks Palm Mart ($), Keys Auto (G) and Bay House (H).

## Run

Use Node.js 22.12+ and npm. Run `npm install`, then `npm run dev`. Open the local URL in a WebGL 2 browser. For a phone on the same trusted Wi-Fi, run `npm run dev -- --host 0.0.0.0` and open the printed network address. Landscape gives the widest view.

| Action | Keyboard and mouse | Touch |
| --- | --- | --- |
| Move or steer | WASD | Drag the left half |
| Orbit | Drag the mouse | Drag the right half |
| Sprint / jump | Hold Shift / Space | Sprint toggle / Jump |
| Door, take or exit car | E | Context button |
| Accelerate / brake then reverse | W / S | Gas / Brake |
| Slide | Space while steering | Hold Gas and Brake while steering |
| Pause, skip six hours or restart | Escape | Pause icon |

Approach a parked car or one slowing below 3 m/s. Taking an occupied car sends its driver running. There is no wanted system. Slow below 2 m/s to exit. If the driver side is blocked, the game checks the passenger side and rear. The garage opens as you drive up. Restarting resets the session. Sound unlocks on first tap or key press.

## Production

Run `npm test` for the three vehicle simulations and `npm run build` to generate `dist/`. Serve it over HTTP with `npm run preview`. On Vercel select the Vite preset. On Netlify use the same build command and publish directory `dist`. All geometry, textures, fonts, synthesized sound and physics code ship with the build. No API key, CDN or server-side runtime is required.

## Implementation

- `main.js` handles the fixed 60 Hz physics loop, camera, HUD and seat changes.
- `art.js`, `world.js` and `interiors.js` build the geometry, map, furniture and door collisions.
- `player.js`, `vehicle.js` and `traffic.js` manage the articulated characters, suspension, road signals, lane traffic and pedestrians.
- `controls.js` handles pointer input, keyboard and audio. `lighting.js` handles the sky and day cycle.

Rendering uses a 1.25 pixel ratio ceiling with adaptive downscaling, instanced scenery, pedestrian detail reduction and a local 1024² shadow map. Physics ticks and displayed frame rate are separate. Test sustained frame rate and heat on target hardware, particularly in the central intersection and at night. The world has a fixed boundary. Ambient cars travel straight lanes and recycle at the county edge. The game has no persistence or missions.
