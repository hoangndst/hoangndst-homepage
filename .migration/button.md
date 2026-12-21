# button

2026-12-21, base-lyra registry/engine migration; completed with project classes, blue tokens, and Phosphor icons preserved.

## Changed

Replaced Radix Slot with the Base UI Button primitive and its render prop. Migrated all Button asChild consumers to render while preserving existing variants, sizes, classes, and blue tokens.

Radix leftover scan for this wrapper is clean.

## Left alone

Button variants and icon sizes remain as defined in the existing wrapper.

## Behavior changes

The rendered element is now composed through Base UI render; verify link semantics and focus styling at call sites.

## Verify by hand

Click and keyboard-activate representative internal links, external links, and plain action buttons. Confirm disabled buttons remain inert.
