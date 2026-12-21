# badge

2026-12-21, base-lyra registry/engine migration; completed with project classes, blue tokens, and Phosphor icons preserved.

## Changed

Migrated the polymorphic link API from Radix Slot/asChild to Base UI useRender/render. Kept the existing blue token classes and variants. Updated Badge consumers to pass links through render.

Radix leftover scan for this wrapper is clean.

## Left alone

No unrelated wrappers changed.

## Behavior changes

None expected.

## Verify by hand

Open the OpenToWork badge on the About link and confirm it remains a single keyboard-focusable link with the same appearance.
