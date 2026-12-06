# About section states one years-of-experience figure

Written against: `239e2ce` (branch `feat/palette-and-section-revamp`)

## Evidence chain

- Surface: home page `/`, section `#about`, rendered by `src/components/AboutSection.tsx`.
- Problem: on screen, the About paragraph reads "…based in India with 7+ years of experience…", and the "Numbers" row directly beneath it reads "8+ years · 20+ projects · 5+ domains". Confirmed in the rendered page at 375px and 1024px.
- Design evidence:
  - The paragraph is `about.summary` (`src/data/portfolio.ts:175`), rendered at `AboutSection.tsx:39`. The "7+" is typed into the text.
  - The Numbers row comes from `about.highlights` → `{ label: 'Years', value: getTotalExperienceYearsLabel() }` (`portfolio.ts:177`). It is calculated from the `experience` array (`portfolio.ts:170–172`) and currently returns "8+".
  - The Experience section header uses the same data through `getTotalExperienceDuration()` and reads "8 yrs 4 mos".
  - The accepted design outline (`plans/05-minimal-reference-outline.md`, section 6, "Remaining") already lists this as open: the summary says "7+" while the computed figure says "8+", so pick one source of truth.
- Owner: `about.summary` in `src/data/portfolio.ts`.
- Scope and affected surfaces: the About paragraph on `/`.
- Uncertainty: none for the on-page copy. The "7+" in the search and social preview descriptions is out of scope (see Exclude).

## Design decision

Make the calculated experience data the only source of the years figure. The About paragraph then always agrees with the Numbers row and the Experience header, and updates itself every year.

## Reuse

- `getTotalExperienceYearsLabel()` (`src/data/portfolio.ts:170`), which already returns the `"N+"` form used by the Numbers row.
- Exemplar: `about.highlights[0]` in the same object, which already calls it.

No new helper is needed.

## Changes

1. `src/data/portfolio.ts`, `about.summary`
   - Change: rewrite the string as a template literal and replace the fixed `7+` with `${getTotalExperienceYearsLabel()}`. Result: `` `I'm a full-stack developer based in India with ${getTotalExperienceYearsLabel()} years of experience shipping production-grade web and mobile applications. I've worked across OTT, fintech, e-commerce, LMS, and operations platforms — owning features end-to-end from architecture to deployment.` ``
   - Preserve: all other wording and punctuation of the paragraph exactly, including the em dash. `getTotalExperienceYearsLabel` is defined above `about` in the same file, so the call works where it is.
   - Verify: the About paragraph shows the same "N+" as the "Numbers" row (currently "8+").

## Scope

- Inherit: the About paragraph on `/`.
- Verify: the Numbers row and the Experience header still read "8+ years" and "8 yrs 4 mos".
- Exclude (metadata, outside this plan's scope; flag to the owner instead): the hard-coded "7+ years" in the site description in `src/seo/routes.ts:32`, the prerendered meta tags in `index.html` (lines 18, 29, 43) and `public/site.webmanifest:4`. They will still say "7+" after this change. Fixing them needs a decision about whether the SEO build script (`scripts/load-seo-routes.mjs`) may import `portfolio.ts`.

## Validation

- Product: a visitor reading the About section sees one consistent figure for years of experience.
- Interface: `/` `#about` at 375px and 1440px, in light and dark themes. Check the paragraph wraps the same way as before.
- System: there is still exactly one years calculation, `getTotalExperienceMonths`, and the About paragraph no longer carries its own number.
- Repository: `npm run lint && npx tsc -b && npm run build` → all pass, and `grep -n "7+ years" src/data/portfolio.ts` → no match.

## Stop conditions

- Stop if the owner wants the About copy to deliberately understate the computed figure (for example counting only full-time roles). That's a content decision, not this fix.
- Stop if `about.summary` is used outside `AboutSection.tsx` (check again with `grep -rn "about.summary" src scripts`). The plan only checked that one place.

## Design documentation

- After acceptance and validation: in `plans/05-minimal-reference-outline.md` section 6 "Remaining", mark the "7+ vs 8+" content note done, recording that `getTotalExperienceYearsLabel()` is the single source of truth.
