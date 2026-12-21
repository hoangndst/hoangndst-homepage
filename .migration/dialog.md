# dialog

2026-12-21, base-lyra registry/engine migration; completed with project classes, blue tokens, and Phosphor icons preserved.

## Changed

Moved Dialog to @base-ui/react/dialog: Overlay became Backdrop and Content became Popup. Converted close-button composition to render and kept the existing close icon, classes, and token colors.

Radix leftover scan for this wrapper is clean.

## Left alone

Command remains backed by cmdk; its Dialog dependency now resolves through the migrated wrapper.

## Behavior changes

Base UI dismissal and focus restoration can differ from Radix defaults.

## Verify by hand

Open and close the command dialog with trigger, Escape, backdrop, and close button; check focus returns to the trigger.
