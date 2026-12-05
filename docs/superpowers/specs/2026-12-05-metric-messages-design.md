# Overview Metric Messages

The user wants each metric to communicate a complete thought: the count belongs with what is waiting or available. Color should emphasize the number, and metric actions must use straight arrows. All other sections and previous fixes remain unchanged.

## Design

- Present natural counts (`2`, not `02`) with a nearby noun in one headline, followed immediately by its meaning: **2 proposals / awaiting review**, **4 commitments / still open**, **3 risk signals / need a closer look**, **3 sources / with readable text**.
- Use existing amber, blue, red and violet tokens for the respective numbers. Keep surrounding text neutral and readable. Zero values use muted numbers and accurate zero-state wording.
- Use neutral surfaces and fine separators. Remove category icons from these four messages so the number and meaning take priority. No gradients, decorative charts or tinted tiles.
- Name the actions: Review proposals, View commitments, Inspect risks, Browse sources. Use straight ArrowRight icons close to the action text. Preserve the full-cell hit target, keyboard focus and existing destinations.
- On phones, keep the phrase together with readable wrapping. Use one column only when two cannot accommodate the longer labels.
- Preserve actual project/role-scoped counts. Do not reset demo data, invent assignments, or claim the records are personally assigned to the viewer.

## Approaches

The user's correction establishes the direction: number and meaning form a single unit. A colored version of the old separated number/label layout would retain the problem. Large tinted tiles would repeat the rejected design. The chosen implementation uses compact message blocks, neutral surfaces and colored counts; exact spacing is an implementation choice.

## Boundaries

Only metric markup/configuration in CommandPage and metric selectors in overview.css may change. Preserve the risk jump/focus behavior and zero-risk disabled state. Leave every other section, source text, state calculation and navigation untouched. Keep all changes local for review; no commit or push.
