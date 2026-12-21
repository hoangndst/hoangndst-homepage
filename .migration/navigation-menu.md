# navigation-menu

2026-12-21, base-lyra registry/engine migration; completed with project classes, blue tokens, and Phosphor icons preserved.

## Changed

Migrated to Base UI Navigation Menu. Added the Positioner/Popup/Viewport structure, mapped Indicator to Icon, and changed the Header link composition to render.

Radix leftover scan for this wrapper is clean.

## Left alone

The old viewport boolean was removed; the Header now uses the Base UI positioner structure.

## Behavior changes

Base UI defaults to a 50 ms open delay instead of Radix’s 200 ms delay. The Header overflow menu now uses the Base UI viewport positioning model.

## Verify by hand

Open the Header More menu by hover, click, and keyboard. Check its alignment, transition timing, link activation, and focus behavior.
