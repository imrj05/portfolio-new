# Pinned repository descriptions share one left edge

Written against: `239e2ce` (branch `feat/palette-and-section-revamp`)

## Evidence chain

- Surface: home page `/`, section `#activity` (labelled `[ Pinned ]`), rendered by `src/components/GitHubActivitySection.tsx`.
- Problem: in the Pinned list, each row's description starts at a different horizontal position, so the description column has a ragged left edge. Measured in the rendered page at a 1024px viewport, the left edge of `.gh-repo-desc` was 404, 386, 386, 404, 386px for orbit, password-ganerator, vox-app, github-card-creater and db-connect.
- Cause: each `.gh-repo-row` is its own grid with `grid-template-columns: minmax(0, 1.1fr) minmax(0, 1.6fr) auto;` (`src/App.css:861`). The `auto` track holds the language label, whose width changes per row ("Rust" measured 47px, "JavaScript" and "TypeScript" 90px). The two `fr` columns share whatever space is left, so they move whenever the label width changes.
- Design evidence: the Experience table renders directly above it on the same page. Its rows use a fixed trailing track, `grid-template-columns: minmax(0, 1.2fr) minmax(0, 1.2fr) 9rem;` (`src/App.css:567–570`, `.xp-head, .xp-row`), and its second column measured 435px on all five rows. The accepted design outline (`plans/05-minimal-reference-outline.md`, sections 5 and 8) describes both as plain hairline-ruled text rows.
- Owner: `.gh-repo-row` in `src/App.css` (around line 859).
- Scope and affected surfaces: only the `[ Pinned ]` list on `/`. No other component uses `.gh-repo-row`.
- Uncertainty: none at desktop widths. The ≤760px rule (`src/App.css` around line 929, `grid-template-columns: minmax(0, 1fr) auto;`) puts the description on its own full-width second row, so the `auto` track there doesn't shift any column. Leave it alone.

## Design decision

Give the language column a fixed width, the way the Experience table's period column has one, so every row splits its width the same way and the descriptions line up.

## Reuse

- The `9rem` fixed trailing track from `.xp-head, .xp-row`.
- Exemplar: `src/App.css`, `.xp-head, .xp-row` (`grid-template-columns: minmax(0, 1.2fr) minmax(0, 1.2fr) 9rem;`).

No new token or primitive. `9rem` (144px) is wider than the widest label measured (90px).

## Changes

1. `src/App.css`, the base `.gh-repo-row` rule
   - Change: `grid-template-columns: minmax(0, 1.1fr) minmax(0, 1.6fr) auto;` → `grid-template-columns: minmax(0, 1.1fr) minmax(0, 1.6fr) 9rem;`
   - Preserve: `justify-self: end` on `.gh-repo-lang`, so the label stays right-aligned inside the wider track. Also keep the `1.1fr / 1.6fr` ratio, the `1.25rem` gap, the padding, the hairline border and the hover behaviour.
   - Verify: at 1024px and 1440px, every `.gh-repo-desc` in the list has the same `getBoundingClientRect().left`.

## Scope

- Inherit: the five pinned rows on `/`, and any rows added to `pinnedRepos` later.
- Verify: the `≤760px` layout of `.gh-repo-row` should be unchanged (name and language on row 1, description below).
- Exclude: the `≤760px` media query, `.xp-row`, `.service-row`, and the wider question of aligning all sections to one column edge (still waiting on a decision).

## Validation

- Product: someone scanning the Pinned list can read the descriptions down one straight edge.
- Interface: `/` at 1440, 1024, 861 and 375px, in light and dark themes. Check the longest description (orbit) still wraps cleanly and the language labels stay right-aligned.
- System: the fix copies the existing Experience-table pattern. No new fixed width or token is added anywhere else.
- Repository: `npm run lint && npx tsc -b && npm run build` → all pass.

## Stop conditions

- Stop if a language label wider than `9rem` is added to `pinnedRepos` (that would clip it), and decide on a width with the owner instead.
- Stop if `.gh-repo-row` has been changed to use `subgrid` or a shared grid on `.gh-strip-list` since this commit. Reconcile with that first.

## Design documentation

- After acceptance and validation: in `plans/05-minimal-reference-outline.md` section 8, add a line saying Pinned rows use the same fixed trailing column (`9rem`) as the Experience table.
