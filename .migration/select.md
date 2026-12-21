# select

2026-12-21, base-lyra registry/engine migration; completed with project classes, blue tokens, and Phosphor icons preserved.

## Changed

Moved Select to @base-ui/react/select. Added Positioner, mapped Content to Popup and Viewport to List, and mapped positioning to alignItemWithTrigger. Preserved the Phosphor icons and wrapper classes.

Radix leftover scan for this wrapper is clean.

## Left alone

The Documents page remains the only Select consumer.

## Behavior changes

Base UI can emit null from onValueChange; the Documents handler now ignores null. Item-aligned positioning remains the default.

## Verify by hand

Change rows per page with keyboard and pointer, including near the viewport edge; confirm the count and page state update.
