# SKYSHIFT: Flux Prototype

A tiny browser-playable 3D prototype for the original SKYSHIFT game concept.

## Play locally
Because this project uses JavaScript modules, open it through a web server rather than double-clicking `index.html`.

## Publish free with GitHub Pages
1. Create a new public GitHub repository named `skyshift`.
2. Upload `index.html`, `style.css`, and `game.js` to the repository root.
3. Open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select **main** and **/(root)**, then save.
6. Wait for GitHub Pages to publish the site. The page URL will appear in the Pages section.

## Controls
- WASD or arrow keys: move
- Space: jump
- Shift: sprint
- R: reset the run

## Prototype notes
This is an early movement-and-scoring prototype, not the full multiplayer game. It uses Three.js from jsDelivr, so an internet connection is needed when playing. The next development steps are improved collision/platform jumping, camera controls, a proper SHIFT arena event, menus, and multiplayer architecture.
