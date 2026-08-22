# AI Coding Instructions

## Design & UI System Directive

You **MUST** follow the design system specifications outlined in `design.md` (Vercel Design Language Reference) for ALL UI development, styling, components, typography, layout, depth/elevation, and color decisions across this codebase.

### Core Visual Principles from `design.md`:
1. **Achromatic Palette**: Base canvas `#FAFAFA`, text primary `#171717`, secondary `#4D4D4D`. Interactive accent strictly `#0072F5`.
2. **Shadow-as-Border**: Do not use CSS `border` for cards or containers; use `box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.08)` instead.
3. **Typography Weights**: Limit font weights to 400 (Regular), 500 (Medium), and 600 (Semibold). **NEVER use weight 700 or bold**.
4. **Tight Display Tracking**: Apply negative letter-spacing on headlines (e.g. `-2.28px` on h1, `-1.28px` on h3).
5. **Double-Ring Focus Pattern**: Use `0 0 0 2px #FFF, 0 0 0 4px #0072F5` for interactive focus states.
6. **No Decorative Gradients / Banners**: Keep UI minimal, clean, and engineered.
