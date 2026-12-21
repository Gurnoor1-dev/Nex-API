# NEX Design System

## Art direction — Afterglow

The NEX landing page is the single visual reference for the complete product. Public pages, documentation, authentication, OAuth consent, sandbox, developer workspace and administrator console share the same dark, editorial interface. There are no legacy light-theme islands or separate dashboard design languages.

- Canvas: graphite black `#07090c`, with the existing code-bokeh image used as a restrained, darkened site texture.
- Surfaces: translucent graphite `#101419` and `#151b20`, thin warm-gray borders.
- Primary accent: signal lime `#c7f36b`.
- Secondary accent: ion cyan `#62e3f5`; rose `#ff6ab0` only for rare emphasis.
- Text: warm white `#f3f5f2`; secondary `#aab4af`; subtle `#89948f`.
- Display: Bricolage Grotesque. Body: Manrope. Code and metadata: DM Mono / JetBrains Mono.
- Shared content width: 1180px, responsive gutters and a 4/8px spacing rhythm.
- Panels: quiet translucent graphite, fine borders, restrained shadows and consistent 18px corners.
- Navigation: compact, keyboard accessible and predictable. Workspace navigation uses the shared SpotlightNavbar.
- Buttons: lime primary action, neutral outlined secondary action. No gradient fills.
- Motion: purposeful short transitions, no perpetual motion outside the landing-page intro; respect reduced-motion preferences.

## Product truth

NEX currently exposes Events and ATC Schedule resources. Static examples must be labelled as examples; only monitored data may be called live. Planned features must be visibly distinguished from available functionality. Never invent uptime, activity, or operational metrics.

## Composition

Use editorial hierarchy and real product proof. Prefer horizontal feature rows, readable tables, and clear information density over repeated generic card grids. The same visual system must work for marketing, docs, forms, data tables, empty states, error states and admin operations without changing the underlying product behavior.

## Accessibility and hardening

- Semantic landmarks and heading order; visible focus; keyboard operability; labels on every input.
- Normal text target contrast >=4.5:1; large text >=3:1.
- Mobile body text >=16px where practical; long strings wrap; layouts work at 390, 768, 1024 and 1440px.
- Test empty, loading, disabled, error, 429 and permission-denied states.
- Check 200% zoom, reduced motion, long names and long URLs.
- Verify rendered pages in a real browser before release; do not claim visual verification when no browser run was performed.

## Landing page

The home page retains its existing intro sequence and code-bokeh composition. The intro remains a landing-page-only experience; internal routes use the same Afterglow typography, palette, background treatment, surfaces, controls and navigation without replaying the marketing intro.
