# Project migration

2026-12-21, whole-project migration to shadcn Base UI with the existing blue theme tokens and Phosphor icon library retained.

## Changed

- Set shadcn style/base to base-lyra/base and added @base-ui/react; removed direct Radix UI dependencies.
- Migrated 11 Radix or Slot wrappers: badge, breadcrumb, button, checkbox, dialog, dropdown-menu, navigation-menu, pagination, scroll-area, select, and sheet.
- Updated application call sites from asChild to render, including breadcrumb links, navigation links, pagination links, and buttons.
- Kept src/css/tailwind.css and its blue theme tokens unchanged. The existing font setup was left unchanged. Phosphor icons remain in use.
- Migrated wrapper files use Base UI imports; project scan found 0 UI wrappers still importing Radix.

## Left alone

- command.tsx remains on cmdk, which is not a Radix wrapper. It continues to use the migrated Dialog wrapper.
- Native wrappers such as card, input, input-group, skeleton, table, and textarea were not changed.

## Behavior changes

- Navigation Menu’s Base UI open delay is 50 ms versus Radix’s 200 ms default.
- Base UI menu CheckboxItem and RadioItem remain open after selection by default.
- Dialog and Sheet dismissal/focus restoration should be checked manually.

## Verify by hand

- Follow internal/external Button links and test keyboard focus.
- Open Header overflow navigation and MobileNav by pointer and keyboard; check alignment and focus return.
- Open Dialog/command and Sheet; test Escape, backdrop, close buttons, and focus restoration.
- Change Documents rows per page with keyboard and pointer.
- Check checkbox interaction and dropdown menu positioning/keyboard navigation.

Automated checks were not run in this migration step.
