# breadcrumb

2026-12-21, base-lyra registry/engine migration; completed with project classes, blue tokens, and Phosphor icons preserved.

## Changed

Replaced Radix Slot with Base UI useRender/render for BreadcrumbLink. Updated breadcrumb call sites across pages and layouts. Kept Phosphor separators and existing classes.

Radix leftover scan for this wrapper is clean.

## Left alone

Native breadcrumb structure and separators remain unchanged.

## Behavior changes

None expected.

## Verify by hand

Follow breadcrumb links with mouse and keyboard on a post, list page, and nested content page.
