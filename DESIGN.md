# NEX Design System
## Reference systems
- [emilkowalski/skills](https://github.com/emilkowalski/skills): purposeful interaction, measured motion and animation-performance guidance.
- [taste-skill](https://github.com/Leonxlnx/taste-skill): adapted palette, Manrope/DM Mono typography and visual consistency checks.
- [impeccable](https://github.com/pbakaus/impeccable): art direction, craft-floor constraints, accessibility, hardening and final critique.

These are design references, not runtime dependencies. NEX uses a project-specific system rather than importing unrelated demo assets wholesale.

## Art direction
A precise aviation-data network for developers. The interface pairs deep graphite surfaces with warm-white type, restrained signal-lime accents, thin technical rules and editorial typography. It should feel like a considered instrument for building community software, not a generic SaaS template.

## Product truth
NEX currently exposes Events and ATC Schedule resources. Static examples must be labelled as examples; only monitored data may be called live. Planned features must be visibly distinguished from available functionality.

## Tokens
- Canvas: #080B0E; surface: #10161B; elevated: #151D23.
- Text: #F3F5F2; muted: #A1ADA9; subtle: #74817D.
- Signal: #C7F36B; warning: #F3B96B; danger: #F07878.
- Border: rgba(226,240,232,.12).
- Display and body: Manrope. Code, selectors and measurements: DM Mono.
- Content width: 1180px; responsive gutters; 4/8px spacing rhythm.
- Motion: ease-out cubic-bezier(.23,1,.32,1); ease-in-out cubic-bezier(.77,0,.175,1).

## Composition
- Use editorial, asymmetric hero composition with real product proof (API response, endpoint and documentation).
- Use horizontal feature rows and readable comparison tables rather than repeated same-size card grids.
- Keep navigation compact and predictable. Do not rely on hover for access.
- No decorative gradients, glass, fake live indicators, invented uptime, or metrics.
- Labels are for genuine metadata, not decoration. Headings should lead without generic kicker clutter.
- Dashboard density is functional: tabular numerals, clear labels, empty states and explicit permission boundaries.

## Motion
- Button feedback: transform only, 140–180ms, ease-out; subtle press scale.
- Occasional loader: one purposeful progress movement, centered and interruptible.
- No staggered section entrances, perpetual motion or animated content that delays access.
- Respect prefers-reduced-motion without hiding state changes.

## Accessibility and hardening
- Semantic landmarks and heading order; visible focus; keyboard operability; labels on every input.
- Normal text target contrast >=4.5:1; large text >=3:1.
- Mobile body text >=16px where practical; long strings wrap; layouts work at 390, 768, 1024 and 1440px.
- Test empty, loading, disabled, error, 429 and permission-denied states.
- Check 200% zoom, reduced motion, long names and long URLs.
- Verify rendered pages in a real browser before release; do not claim visual verification when no browser run was performed.

## Landing theme — "Afterglow"

The home page (`src/app/page.tsx`, styles in `src/app/landing.css`) uses its own dark theme, scoped under `.nx-landing` so it never leaks into the dashboard or docs. It is a deliberate exception to the light product theme above: a marketing surface laid over the supplied code-bokeh photograph.

- **Canvas:** `#07090c`. **Ink:** `#f3f5f2`. **Muted / subtle text:** `#aab4af` / `#8a9691` (both clear 4.5:1 on the canvas).
- **Accents:** signal lime `#c7f36b` (primary actions, eyebrows), ion cyan `#62e3f5` (secondary, data keys), rose `#ff6ab0` (sparing highlights).
- **Type:** Bricolage Grotesque (display), Manrope (body), DM Mono (labels and code).
- **Background:** `public/images/landing-bg*.jpg`, fixed behind the whole page, with pointer/scroll parallax and a veil that deepens as you scroll.
- **Intro:** the square logo fills from gray to white like a cup of water (progress is tied to the background image, fonts and window load, so 100% means ready), then a window opens around it and expands to the viewport. Plays once per full page load.
- **Motion budget:** this page intentionally uses richer motion (word-by-word headline, scroll reveals, spotlight/tilt cards, magnetic buttons, count-ups, a typing terminal, a marquee). All of it is progressive enhancement: with `prefers-reduced-motion`, or without JavaScript, every state is visible and nothing animates.
- **Honesty rules still apply:** no fake live indicators or invented metrics. Numbers shown are real plan facts (5 and 30 requests/minute, 12-hour tokens, $2.99 Pro); decorative visuals are labelled as illustrations or examples.
