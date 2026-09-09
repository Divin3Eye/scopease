# Scopease Landing Direction

## Decision record

The previous landing page was rejected as generic and dated. The approved replacement is a Figma-first, contemporary premium product landing page: expressive and editorial, but still calm, clear, and practical for freelancers.

- Figma concept: https://www.figma.com/design/LJxChz8ojKLnffkvboRG7G
- Desktop concept node: `1:2`
- Mobile concept node: `1:73`

## Visual language

- Warm cream canvas with deep ink/navy product surfaces.
- Electric blue is the primary action color.
- Mint communicates approval; coral communicates a change or additional work.
- Use oversized, confident editorial typography alongside readable UI typography.
- Favor rounded, organic framing (roughly 24–42px radii), large circles, restrained overlap, and real product-workflow proof.
- Keep shadows quiet and purposeful. Use no particles, gradients, or heavy animation.

## Content hierarchy

1. Minimal navigation and a hero about certainty in freelance projects.
2. An approval/change/invoice product composition to the right of the hero, not generic decoration.
3. A full-width dark proof band: scope approved, changes priced, invoices ready.
4. Three concise workflow moments: lock the agreement, price the change, invoice with proof.
5. A confident closing CTA.

## Illustration direction

Use stylized, reusable human editorial illustrations: modern, friendly, rounded geometric/component-like forms. Do not imitate a specific brand, illustrator, or existing illustration system. Do not use photorealistic or stock imagery.

An initial illustration draft exists at:

`C:\Users\falco\.codex\generated_images\01a081ed-7148-7731-89b0-ec8b00489bc2\exec-bdbefc19-1644-44da-888f-e3bcb98e76fc.png`

Treat it only as a reference until a transparent-background production variant is available. The earlier realistic editorial photograph must not be used.

## Engineering guardrails

- Preserve routes, authentication, APIs, schema, and product behavior.
- Rebuild only the landing page unless explicitly asked otherwise.
- Maintain semantic structure, visible keyboard focus, text-plus-color status communication, reduced-motion behavior, and useful mobile layouts.
- Keep the landing mostly server-rendered. Avoid new dependencies or costly visual effects unless justified.
- Verify production build and inspect responsive layout before handoff.
