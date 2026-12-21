# dropdown-menu

2026-12-21, base-lyra registry/engine migration; completed with project classes, blue tokens, and Phosphor icons preserved.

## Changed

Migrated the wrapper to Base UI Menu. Added Positioner and moved align/side offsets there; retained popup styling, slots, and Phosphor indicators.

Radix leftover scan for this wrapper is clean.

## Left alone

No app consumers currently use the dropdown menu wrapper.

## Behavior changes

Base UI CheckboxItem and RadioItem do not close on click by default; this is flagged for a future interaction decision.

## Verify by hand

Check menu positioning near viewport edges, keyboard navigation, submenu opening, and whether checkbox/radio items should stay open.
