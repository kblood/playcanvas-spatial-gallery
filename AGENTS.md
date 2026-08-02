# Repository Guidelines

## Project Structure & Module Organization
The PlayCanvas project lives in `SpatialGallery/`. Gameplay and systems scripts reside in `SpatialGallery/scripts` (e.g. `SpatialGalleryManager.js`, `QRCodeTracker.js`). Spatial anchor QR assets sit under `SpatialGallery/qr-codes`. Supplementary design docs and API notes are kept in `documentation/`. The `standalone-example/` folder contains the WebXR demo shell; treat its `modules/` directory as generated output. Build artifacts and API docs are emitted to `build/` and `docs/api/`.

## Build, Test, and Development Commands
Run `npm install` once per environment. Use `npm run dev` to start the local dev server defined in `scripts/dev-server.js` (serves the gallery in watch mode). `npm run build` packages the PlayCanvas project via `scripts/build-playcanvas.js`. `npm run docs` exports JSDoc reference pages. `npm run clean` removes `build/` and `docs/api/`.

## Coding Style & Naming Conventions
JavaScript follows Standard JS linting with Prettier formatting: two-space indentation, single quotes, and no dangling semicolons. Exported PlayCanvas components use `PascalCase` filenames/classes (e.g. `SpatialGalleryManager`). Helper functions stay `camelCase`. Keep module-level constants `SCREAMING_SNAKE_CASE`. Before committing, run `npm run format` and `npm run lint` to auto-fix style issues.

## Testing Guidelines
`npm run test` sequentially executes `npm run lint:check` and `npm run validate`. Linting must pass without warnings. The structure validator enforces required files in `SpatialGallery` and ensures QR assets are referenced. Add exploratory tests or asserts within PlayCanvas scripts behind `DEBUG` guards to keep builds clean. Name any new validation scripts `*-check.js` and place them in `scripts/`.

## Commit & Pull Request Guidelines
Write concise, imperative commit subjects (e.g. `Add gesture thresholds`). Group related scripted changes together and avoid mixing asset updates without explanation. Pull requests should summarize gameplay impact, list touched scenes/scripts, and link GitHub issues. Include GIFs or screenshots when changing gallery interactions or UI. Confirm `npm run test` output in the PR description.

## Security & Configuration Tips
The standalone WebXR server ships with self-signed `cert.pem` and `key.pem`; replace them when deploying externally. Keep API keys or PlayCanvas credentials out of version control—use environment variables consumed by `scripts/dev-server.js`.
