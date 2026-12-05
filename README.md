# Bounce Arcade Game

A browser-based arcade game built with HTML, CSS, and JavaScript, configured for local testing in VS Code, live deployment on Firebase Hosting, and version control with Git and GitHub.

## Project Structure

- `index.html` — Main application layout, views (including the title screen and active gameplay stage), and touch control markup.
- `styles.css` — Visual styling, responsive layout rules, and mobile/touch HUD styles.
- `js/app.js` — Application flow, view switching, UI state synchronization, and input handling.
- `js/engine.js` — Core game loop, physics, collision detection, and ball-form mechanics.
- `js/levels.js` — Level layouts and stage definitions.
- `js/audio.js` — Sound effects and audio playback.
- `server.js` — Local/custom server script.
- `firebase.json` & `.firebaserc` — Firebase Hosting configuration and target project setup (`bounce-arcade-game`).
- `DESIGN.md` — Game design notes and documentation.
- `.gitignore` — Excludes local Firebase cache, logs, OS files, and environment clutter from Git.

## Local Development in VS Code

1. Open `bounce-archade-game` in **VS Code** and open the integrated terminal.
2. Start the Firebase Hosting emulator:

```powershell
firebase emulators:start --only hosting
