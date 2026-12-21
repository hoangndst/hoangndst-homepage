# scroll-area

2026-12-21, base-lyra registry/engine migration; completed with project classes, blue tokens, and Phosphor icons preserved.

## Changed

Moved ScrollArea to @base-ui/react/scroll-area and renamed ScrollAreaScrollbar/ScrollAreaThumb to Scrollbar/Thumb. Preserved current structure and classes.

Radix leftover scan for this wrapper is clean.

## Left alone

No app consumer passed Radix-only type options.

## Behavior changes

Radix type options are not supported by Base UI; none were used by this project.

## Verify by hand

Scroll the Documents list vertically and horizontally if content overflows; confirm native wheel and keyboard scrolling.
