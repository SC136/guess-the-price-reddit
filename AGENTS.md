# Repository Guidance

- Read [README.md](README.md) for product behavior and setup. Treat [package.json](package.json) as the source for scripts and [devvit.json](devvit.json) as the source for Reddit platform wiring.
- Keep React UI and Reddit browser integration in `src/client`, Hono routes and Redis-backed game behavior in `src/server`, and shared contracts and platform-neutral logic in `src/shared`. Follow the existing TypeScript project references under `tools/`.
- Keep prices and store URLs server-side until a round is answered. The server validates guesses and owns scoring and persistence; keep API shapes aligned with [src/shared/api.ts](src/shared/api.ts) and route behavior in `src/server/routes/`.
- Changes to serialized daily-game data or Redis keys may affect already-created posts. Check compatibility with persisted data before changing those shapes.
- Use Node 24 or newer. Focused checks: `npm run test:types`, `npm run test:unit`, and `npm run lint`; use `npm run build` for a production bundle.
- `npm run preview` requires a build and uses stand-in data from `tools/preview.mjs`. It is useful for visual checks, but its API response shape is stale; use server routes and shared types as the contract. Use `npm run dev` for a Reddit playtest.
- Do not push commits or run `npm run deploy` (which uploads to Reddit) unless the user explicitly asks.