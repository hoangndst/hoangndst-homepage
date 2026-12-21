# pagination

2026-12-21, base-lyra registry/engine migration; completed with project classes, blue tokens, and Phosphor icons preserved.

## Changed

Replaced Radix Slot/asChild in PaginationLink with Base UI useRender/render. Updated list layout call sites and kept existing button variants.

Radix leftover scan for this wrapper is clean.

## Left alone

Pagination markup and page calculations are unchanged.

## Behavior changes

None expected.

## Verify by hand

Navigate between pages with mouse and keyboard; confirm the current page retains aria-current.
