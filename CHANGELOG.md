# Changelog

## 1.17.0

- feat(progress-list): new `ProgressList` component wrapping React Aria 1.23 `ProgressList` — non-interactive multi-step progress indicator (horizontal/vertical, size sm/md). Controlled `selectedKey`; steps before it are completed, the current step is marked `aria-current="step"`, and each step state is announced to screen readers.
- feat(wizard): new `Wizard` component wrapping React Aria 1.23 `Wizard` — interactive multi-step process with an `items` array API, built-in Back / Next / Finish buttons (`slot="previous"` / `slot="next"`), `onComplete`, `completedKeys`, `allowsSelectingIncompleteSteps`, `shouldForceMount` (keep field values between steps), horizontal/vertical orientation, and keyboard navigation between reached steps.
- fix(steps): vertical layout — the connector rendered as a horizontal bar beside the circle instead of a vertical line below it. The circle + connector now live in a dedicated column.
- **peer**: `react-aria-components` raised to `>=1.23.0` (required by `ProgressList` and `Wizard`).
- docs: fixed ~20 outdated component pages (Button variants, Tabs/RadioGroup APIs, ProForm `onFinish`, Layout compound API, Statistic `trend`, Select/ComboBox `selectedKey`, Popover `triggerElement`, Badge `color`, Alert `closable`, Card `title`/`extra`, Empty, AvatarGroup `avatars`, Toast position, ProTable `QueryParams`/`ProColumnType`, Drawer sizes, theming tokens) and the `@dangbt/pro-ui/styles` import (now `tailwind.css` + `theme.css`).
- docs(ai-dx): `ProgressList` and `Wizard` added to MCP components data, `llms.txt`, `llms-full.txt`, `registry.json`; MCP data corrected for Layout, Modal, Popover, Toast, Statistic, Steps, Empty, Button, Input, Select, Badge, Card, Tabs, Alert, Avatar, Tooltip, Spinner, Skeleton, ColorPicker.
- fix(cli): `create-pro-ui-app` templates now set up Tailwind v4 (`tailwindcss` + `@tailwindcss/vite`, `src/index.css` importing `@dangbt/pro-ui/tailwind.css` + `theme.css`) instead of the nonexistent `@dangbt/pro-ui/style` import, declare `lucide-react` / `react-router-dom`, bump `react-aria-components` to `^1.23.0`, and use the real Button / Badge / Alert APIs.

## 1.16.1

- fix(select, combo-box): the popover now scrolls itself (`maxHeight={240}` + `overflow-auto`) instead of an inner `max-h-60` list clipped by an `overflow-hidden` popover. Near the bottom of the viewport react-aria shrinks the popover to the space left; the options below the cut were hidden and unreachable (e.g. the page-size Select of a cursor pager at the end of a list).

## 1.16.0

- feat(pro-table): standard row-action pattern. New `column.actions: (record, index) => RowActionDef[]` renders icon buttons with a tooltip (label = tooltip + aria-label), right-aligned; past `actionsMaxInline` slots (default 3, the "⋯" included) the rest go into a "⋯" menu with icon + text. `danger`, `disabled`, `hidden` per action; clicks don't bubble to the row. `texts.moreActions` localizes the "⋯" label. `RowActions` is exported for custom cells.

## 1.15.1

- feat(pro-table): pinned columns show an edge shadow while columns are scrolled underneath them: the right-pinned column that borders the scroll area while there is more to the right, the left-pinned one while scrolled away from the left. The scroll container gets `data-overflow-left` / `data-overflow-right` (no re-render on scroll); the shadow fades out at the scroll end.

## 1.15.0

- feat(pro-table): new `fixed: 'left' | 'right'` on `ProColumnType` pins the column by default (sticky while scrolling horizontally), e.g. `fixed: 'right'` on the trailing actions column. Independent of `pinnable` (no pin menu needed); the default re-applies when the column structure changes.

## 1.14.0

- feat(pro-table): new `onRefresh` prop shows the toolbar Refresh button in client mode (`dataSource`) too — the button had been request-only since dae60b4, so react-query-backed tables lost it. Without `onRefresh`, request mode still calls `reload()`; `dataSource` without it still has no button. A Promise returned from `onRefresh` spins the icon and disables the button until it settles; `refreshing` overrides that state (request mode otherwise follows the internal loading state). (PROUI-25)

## 1.13.5

- fix(pro-table): `sticky: { maxHeight: 'fit' }` hid the pagination below the fold. The fit height only subtracted the elements right under the scroll box, and only re-measured when `<body>` resized. It now subtracts everything of the table under the scroll box (pagination, borders, bulk bar), the padding/footer the layout puts below it, and is bounded by a scrolling app-shell `<main>` instead of the window; it re-measures when the table itself resizes (pagination mounting after data loads or wrapping on narrow screens).

## 1.13.4

- fix(select): a long selected value wrapped onto several centred lines and spilled out of the fixed-height trigger over the fields below. The value is now one left-aligned line cut with an ellipsis (`min-w-0 flex-1 truncate text-left`), with a gap before the chevron.

## 1.13.3

- fix(tooltip): dark mode showed white text on a white tooltip — the bubble used `bg-fg` with a hard-coded `text-white`; text is now `text-canvas`, so both colors invert with the theme. Callers that passed `className="text-canvas"` as a workaround can drop it.
- fix(pro-table): bulk-actions bar divider uses `bg-canvas/20` instead of `bg-white/20`, so it stays visible on the inverted bar in dark mode.
- docs: site moved to Fumadocs 16 / Next 16 / Tailwind v4, 38 missing component pages added, Sheet demo in the showcase (PROUI-22..24).

## 1.13.2

- fix(types): published `.d.ts` files now use explicit extensions on relative imports (`./button.js`, `./pro-table/index.js`). With `"type": "module"`, TypeScript `moduleResolution: "node16"` / `"nodenext"` could not resolve the extensionless re-exports (TS2834) and every export became `any`. Types now resolve under `nodenext`, `bundler` and `node10` (#13).
- ci: tag pushes now also create the GitHub Release from the matching CHANGELOG entry.

## 1.13.1

- docs(readme): render correctly on npm.io's new dark UI — logo wordmark readable on dark/light backgrounds, comparison table uses text instead of emoji (npm.io strips emoji), absolute links for CHANGELOG/ROADMAP/SPONSORS/LICENSE.
- docs(readme): component list updated to the real 70+ exports (Sheet, AsyncSelect, Descriptions, Timeline, Transfer, InputOTP…); README changelog now shows the latest release and links to CHANGELOG.md.

## 1.13.0

- feat(sheet): new `Sheet` component wrapping React Aria 1.22 `Sheet` — swipe-to-dismiss overlay from any edge (`position` bottom/top/left/right/start/end/center), `snapPoints`, `preventDismissal`, drag handle, stacked sheets; Drawer-like API (`title`, `footer`, `triggerElement` or controlled `isOpen`/`onOpenChange`) (PROUI-19).
- feat(link): active styling via `aria-current` (`page`/`true`) for every variant (PROUI-20).
- docs(ai-dx): `Sheet` and `Link` `aria-current` added to MCP components data, `llms.txt`, `llms-full.txt`, `registry.json` (PROUI-21).
- **peer**: `react-aria-components` raised to `>=1.22.0` (required by `Sheet`).

## 1.12.5

- chore(deps): `tailwind-merge` 3.3.1 → 3.7.0 (runtime dependency).
- chore(deps): tested against `react-aria-components` 1.22.1 and React 19.3.1 (peer range unchanged: `react-aria-components >=1.21.0`) (PROUI-17).
- chore(deps): dev tooling — tailwindcss / @tailwindcss/vite 4.3.5, vite 8.3.7, vitest 5.1.0, storybook 10.6.6 (PROUI-18).

## 1.12.4

- fix(async-select): search input no longer overflows the popover; long labels no longer break the trigger at narrow widths (PROUI-16).

## 1.12.3

- fix(layout): Sider group header is now a fixed-height slot (`h-5 mb-1`) in both states; collapsed shows a horizontal line (aria-hidden, label kept as `sr-only`) so nav items no longer shift when collapsing. `SiderNavItem` uses fixed `h-9` in both states (PROUI-15).
- refactor(layout): split Sider context and nav helpers into `sider-context.ts` / `sider-nav.tsx`.
