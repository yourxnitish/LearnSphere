# LearnSphere Frontend

The user interface for the AI Learning Platform.

## Structure
- **pages/**: Main entry point (`index.html`).
- **css/**: Stylesheets (Glassmorphism design).
- **js/**: Main interaction logic + Progress tracking.
- **3D/**: Three.js models (Neural Network, Decision Tree, etc.).
- **playground/**: Code editor environment.
- **components/**: Reusable UI (Career Suggestions).

## Running
Simply open `pages/index.html` in a browser.
For module loading (ES6 imports if used) and 3D textures, a local server is recommended:
```bash
npx live-server frontend/pages
```
