# Portfolio — Athul P Sudheer

Linux terminal / fastfetch ASCII / animated single-page portfolio.

- Boot sequence, morphing ASCII name (block, slant, outline, wire, pixel, braille, dot-matrix)
- Fastfetch panel with animated ASCII 3D shapes, live FPS, Riyadh clock
- Hulk / Spider-Man ASCII companion, scroll/touch micro-animations
- htop-style skills, `ls`-style projects, git-log experience, working terminal (`help`, `code`, `hulk`, `smash`, `sudo hire-athul`)
- Hosted: https://thesyntaxmind.github.io/portfolio/
- Also hosted as a Muse Space: https://muse.ai/s/portfolio-xhh7tx0xyxg3txrr/SxHinWX1ozLmMUsqCSIb-52j_M72b5opaBb_p6r3ses
- GitHub: https://github.com/thesyntaxmind · LinkedIn: https://linkedin.com/in/athulpsudheer

## Stack
React 19, TypeScript, Tailwind CSS 4, Bun. The portfolio is a fully static single-page app in `client/`; it was originally built as a Muse Space, and `server/`/`drizzle/` are legacy leftovers that the static build does not use.

## Develop
```bash
bun install
bun run typecheck
bun run build
```
`bun run build` outputs the static site to `client/dist/`.

## Deploy (GitHub Pages)
Pushing to `main` runs `.github/workflows/pages.yml`, which installs with Bun, typechecks, builds `client/dist`, and deploys it to GitHub Pages at https://thesyntaxmind.github.io/portfolio/.

## Security / CI
OIDC-first: GitHub Actions uses least-privilege `permissions:`, no long-lived secrets/PATs. See `SECURITY.md`.
