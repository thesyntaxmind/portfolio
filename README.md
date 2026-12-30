# Portfolio — Athul P Sudheer

Linux terminal / fastfetch ASCII / animated single-page portfolio.

- Boot sequence, morphing ASCII name (block, slant, outline, wire, pixel, braille, dot-matrix)
- Fastfetch panel with animated ASCII 3D shapes, live FPS, Riyadh clock
- Hulk / Spider-Man ASCII companion, scroll/touch micro-animations
- htop-style skills, `ls`-style projects, git-log experience, working terminal (`help`, `code`, `hulk`, `smash`, `sudo hire-athul`)
- Hosted: https://muse.ai/s/portfolio-xhh7tx0xyxg3txrr/SxHinWX1ozLmMUsqCSIb-52j_M72b5opaBb_p6r3ses
- GitHub: https://github.com/call-me-ATHUL · LinkedIn: https://linkedin.com/in/athulpsudheer

## Stack
React 19, TypeScript, Tailwind CSS 4, Bun. Built as a Muse Space (`@hatch/space-sdk` runtime dependency in `package.json`); `client/` is the UI, `server/` the typed actions, `drizzle/` migrations.

## Develop
```bash
bun install
bun run typecheck
bun run build
```
Note: `@hatch/space-sdk` is provided by the Muse Spaces runtime; outside it, replace that dependency before building.

## Security / CI
OIDC-first: GitHub Actions uses least-privilege `permissions:`, no long-lived secrets/PATs. See `SECURITY.md`.
