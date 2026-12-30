# Data Plan

No external data sources: portfolio content is Athul's public profile rendered
by the client; the only server action reports host time for the fastfetch panel.

## External assets

- JetBrains Mono webfont (user-requested font change, 2026-12-30 edit) loaded
  from Google Fonts (`fonts.googleapis.com` / `fonts.gstatic.com`) via CSS
  `@import` in `client/src/theme.css`, with a ui-monospace fallback stack so the
  terminal and ASCII canvas stay sharp and legible if the font is unavailable.
