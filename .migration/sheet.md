# sheet

2026-12-21, base-lyra registry/engine migration; completed with project classes, blue tokens, and Phosphor icons preserved.

## Changed

Migrated the Sheet wrapper from Radix Dialog to Base UI Dialog parts. Overlay became Backdrop, Content became Popup, and close-button composition now uses render. Preserved the side classes and Phosphor close icon.

Radix leftover scan for this wrapper is clean.

## Left alone

Mobile navigation content and layout remain unchanged.

## Behavior changes

Base UI dismissal and focus restoration may differ from Radix.

## Verify by hand

Open the mobile menu, navigate to a page, and close it with Escape, backdrop, and the close control. Confirm focus returns sensibly.
