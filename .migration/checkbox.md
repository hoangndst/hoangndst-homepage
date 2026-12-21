# checkbox

2026-12-21, base-lyra registry/engine migration; completed with project classes, blue tokens, and Phosphor icons preserved.

## Changed

Moved Checkbox to @base-ui/react/checkbox and updated its part prop type. Preserved the current checkbox classes and Phosphor check icon.

Radix leftover scan for this wrapper is clean.

## Left alone

No checkbox consumers needed prop changes.

## Behavior changes

None expected for the current boolean checked usage.

## Verify by hand

Toggle the document selection checkbox with mouse, Space, and the label. Confirm focus and checked states.
