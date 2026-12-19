# County Roam — Marlin County

A compact single-player free-roam game built with Three.js, Rapier 3D and Vite. You start beside a burgundy Summit SUV at 396 Banyan Lane. Walk up the garden path to enter the cream house. Rest by the sofa to heal and advance six hours when clear of the police. The other seven houses on this street have exterior detail only. Follow either end of the street around the island and across the bridge to downtown. The minimap marks Palm Mart ($), Keys Auto (G) and Bay House (H).

## In-game views

![Banyan Lane driveway](docs/driveway.jpg)

![Street view](docs/street.jpg)

![Starter home](docs/kitchen.jpg)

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
| Weapon wheel on foot | Q, then click a slot | Weapons, then tap a slot |
| Aim | Right-drag | Drag the right half |
| Fire | F or left mouse button | Tap or hold Fire |
| Pause, skip six hours or restart | Escape | Pause icon |

Approach a parked car or one slowing below 3 m/s. Taking an occupied car sends its driver running. Parked civilian vehicles are free to drive. Taking occupied cars, firing a weapon or hitting pedestrians can trigger a police response. Choose unarmed, pistol, carbine or shotgun from the wheel. Weapons have unlimited ammunition and are holstered on entry. Health is shown only for the player, below the map. Blue map dots represent police. Lose sight of the officers until the stars fade. Damage can stall your vehicle. Respawning restarts the session. Slow below 2 m/s to exit. If the driver side is blocked, the game checks the passenger side and rear. The garage opens as you drive up. Restarting resets the session. Sound unlocks on first tap or key press.

## Production

Run `npm test` for vehicle geometry, driving, combat, routes and audio tests and `npm run build` to generate `dist/`. Serve it over HTTP with `npm run preview`. On Vercel select the Vite preset. On Netlify use the same build command and publish directory `dist`. All geometry, textures, fonts, synthesized sound and physics code ship with the build. No API key, CDN or server-side runtime is required.

## Implementation

- `main.js` handles the fixed 60 Hz physics loop, camera, HUD and seat changes.
- `art.js`, `coast.js`, `county.js`, `world.js`, `neighborhood.js`, `home.js` and `interiors.js` build the geometry, map, furniture and door collisions.
- `actors.js`, `player.js`, `vehicle.js` and `traffic.js` manage the articulated characters, suspension, road signals, lane traffic and pedestrians.
- `combat.js` and `dispatch.js` manage health, aiming, damage and police pursuit. `routes.js` plans lane turns.
- `controls.js` handles pointer input, keyboard and audio. `lighting.js` handles the sky and day cycle.

Rendering uses a 1.25 pixel ratio ceiling with adaptive downscaling, instanced scenery, pedestrian detail reduction and a local 1024² shadow map. Physics ticks and displayed frame rate are separate. Test sustained frame rate and heat on target hardware, particularly in the central intersection and at night. The world has a fixed boundary. Ambient cars take turns at junctions, yield to pedestrians and slow near a responding patrol. Officers pursue on foot and the patrol car chooses streets toward the last confirmed location while alerted. The game has no persistence or missions.

## Local services and police

At Palm Mart, approach the counter to restore lost health. Rest near the Bay House sofa to advance six hours and heal while clear of police. Bring a damaged car within 13 metres of Keys Auto and walk to the red workbench for repairs.

Civilians report incidents after a delay. Gunfire can carry through cover. Police sightings update the red search area on the map. Break sight and move away from that area. Changing cars unseen speeds up the countdown after two seconds. Each countdown removes one star. Higher alerts bring faster reinforcements.

See [asset credits](CREDITS.md) for the bundled art sources.

## Adaptive graphics and local assets

Pause to see the most recent one-second frame rate and render scale. The renderer samples frame times and lowers resolution, distant detail and shadow update frequency under sustained load. It increases quality after sustained headroom. The game targets 30 FPS or higher. Physics and input simulation remain at 60 Hz. Actual rendering speed depends on hardware, heat and browser settings.

The three vehicle GLBs are built from original vehicle geometry. Run `node scripts/fleet.mjs` to rebake them after changing the geometry. The runtime shares loaded buffers and keeps doors, lights and wheels independent. To regenerate the stride tracks, run `node scripts/stride.mjs humanoid3d_walk.txt humanoid3d_run.txt` using the source files linked in CREDITS.md. Both sets of generated assets are checked in and ready to deploy.
