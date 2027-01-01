<p align="right">🇬🇧 English · <a href="README.es.md">🇦🇷 Español</a></p>

# Farol UI

Accessible React components in blue, with light and dark mode. Small, typed and tested.

- **Accessible by default:** labelled fields, keyboard navigation, focus management and visible focus. Color pairs are checked against WCAG AA contrast in both themes by the test suite.
- **Light and dark from one source:** every color is declared once with CSS `light-dark()`. It follows the system theme, or you can force it.
- **No runtime styling library:** CSS Modules and CSS variables. The whole library is about 28.8 kB of JS (minified) and 9.8 kB of CSS, gzipped; your bundler drops most of the JS you do not import.
- **Peer dependencies only:** React 18 or newer.
- **Ready for AI assistants:** the package ships `llms.txt` (`node_modules/farol-ui/llms.txt`), a compact catalog of components, props and common mistakes.

## Install

```bash
npm install farol-ui
```

## Use

Import the styles once, and wrap your app in `ThemeProvider` if you want the theme switch.

```tsx
import "farol-ui/styles.css";
import { Button, Card, Input, ThemeProvider, useTheme } from "farol-ui";

const ThemeButton = () => {
  const { theme, toggleTheme } = useTheme();
  return (
    <Button variant="ghost" onClick={toggleTheme}>
      Theme: {theme}
    </Button>
  );
};

export const App = () => (
  <ThemeProvider>
    <Card title="Sign in">
      <Input label="Email" type="email" />
      <Button>Continue</Button>
      <ThemeButton />
    </Card>
  </ThemeProvider>
);
```

### React Server Components (Next.js App Router)

The components with state (`Modal`, `Tabs`, `DropdownMenu`…) need the client. The main bundle does not carry the `"use client"` directive, so that pure helpers (`createTheme`, `themeToCss`, `sortRows`…) can still be called from a Server Component. Import the components from `farol-ui/client`, which is the same API marked as a client module:

```tsx
// app/page.tsx (Server Component)
import { Card, Tabs } from "farol-ui/client";
import { createTheme } from "farol-ui";
```

Both entries share one copy of the code, so mixing them is safe. Before 0.19 the workaround was a file of your own that starts with `"use client"` and does `export * from "farol-ui"`.

### Avoiding a flash of the wrong theme

With server rendering, add this script to the `<head>` so the saved theme is applied before the first paint:

```tsx
import { getThemeInitScript } from "farol-ui";

<script dangerouslySetInnerHTML={{ __html: getThemeInitScript() }} />;
```

## Components

| Component                      | What it is for                                                                                                                                                                                 |
| ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Button`                       | Actions. Variants `primary`, `secondary`, `ghost`, `danger`, `link`; sizes; `isLoading`.                                                                                                       |
| `Input`                        | Text field with required label, hint and error wired with `aria-describedby`. `mask` for numeric data with separators.                                                                         |
| `Select`                       | Native select with the same label, hint and error.                                                                                                                                             |
| `Checkbox`                     | Native checkbox with label and hint.                                                                                                                                                           |
| `Radio`                        | One native radio on its own (e.g. one per table row), with required label.                                                                                                                     |
| `Card`                         | Container with optional title (choose the heading level), description, tinted icon and footer.                                                                                                 |
| `Badge`                        | Status label. Tones `neutral`, `info`, `success`, `warning`, `danger`.                                                                                                                         |
| `Modal`                        | Dialog or side panel (`placement="right"`). Escape (only the topmost one), focus trap, focus return, scroll lock.                                                                              |
| `CloseButton`                  | The "×" button of `Modal` and `Toast`, with a required accessible name.                                                                                                                        |
| `Tabs`                         | Tabs with arrow keys, Home and End, skipping disabled tabs. They scroll sideways when they do not fit, keeping the active one in view.                                                         |
| `Table`                        | Accessible data table: numeric columns, sortable headers (`aria-sort`), empty state, row highlight with `isRowHighlighted` (ignored with `renderRow`). Pair it with `sortRows` and `nextSort`. |
| `DateRangePicker`              | Calendar to pick a date range (two clicks, keyboard, shortcuts like "This month"). Also the filter of a `Table` column with `filterType="date"`.                                               |
| `TableToolbar`                 | Search box, filters and counter to put above a `Table`.                                                                                                                                        |
| `TablePagination`              | Footer for a paginated `Table`: rows per page, visible range ("1–25 de 138") and page numbers.                                                                                                 |
| `FilterChips`                  | Applied filters as chips that are removed one by one, with "clear all" when there are two or more.                                                                                             |
| `LoadMore`                     | "Showing 100 of 250" footer with a button; renders nothing once everything is visible.                                                                                                         |
| `Alert`                        | Message with tones `info`, `success`, `warning`, `danger` (`alert` role for the serious ones).                                                                                                 |
| `EmptyState`                   | Title (optionally a heading), icon, description and an action for lists without data.                                                                                                          |
| `PageHeader`                   | Screen header: the `h1` title, an eyebrow line, a description and actions on the right.                                                                                                        |
| `Textarea`                     | Multi-line field with the same label, hint and error as `Input`.                                                                                                                               |
| `Switch`                       | Native checkbox with `role="switch"`.                                                                                                                                                          |
| `RadioGroup`                   | Fieldset with legend and native radios (arrow keys work).                                                                                                                                      |
| `Avatar`                       | Initials with the full name as accessible name.                                                                                                                                                |
| `StatCard`                     | Key figure with tinted icon; becomes a button when it has `onClick`, and `isActive` marks the applied filter.                                                                                  |
| `ButtonLink`                   | A link (`<a>`) that looks like a `Button`. For Next's `Link`, use `className={buttonClassName()}`.                                                                                             |
| `TextLink`                     | A text link in the primary color. For Next's `Link`, use `className={textLinkClassName()}`.                                                                                                    |
| `ToggleChip`                   | A filter that turns on and off, with an optional count ("To review 5").                                                                                                                        |
| `DateInput`                    | A date typed as dd/mm/yyyy, whatever the browser language. The value is ISO (`"2026-11-03"`).                                                                                                  |
| `DialogProvider` / `useDialog` | Replace `confirm()` and `prompt()`: `await confirm({ message })` resolves a boolean, `await prompt({ message })` the text or `null`.                                                           |
| `ConfirmDialog`                | The same confirmation controlled with `open`, for content that changes while it is open.                                                                                                       |
| `ToastProvider` / `useToast`   | Temporary messages: `showToast({ message, tone })`. Errors use `role="alert"`, the rest `status`; they close on their own.                                                                     |
| `Stack`                        | Flex `<div>` that lays out its children in a column or row with a token-based `gap`, `align`, `justify` and `isWrapped`.                                                                       |
| `Text`                         | Headings and text on one type scale: `variant` sets the look (`h1`–`h4`, `body`, `small`, `eyebrow`), `as` sets the HTML tag and `tone` the color.                                             |
| `Spinner`                      | Loading indicator for a zone (announced as `status`). Buttons already have `isLoading`.                                                                                                        |
| `Skeleton`                     | Gray placeholder while content arrives. Decorative: mark the container with `aria-busy`.                                                                                                       |
| `Progress`                     | Progress bar with tones; indeterminate when there is no `value`; `hideLabel` when the text next to it already says it.                                                                         |
| `Accordion`                    | Sections that open and close; one at a time or several (`allowMultiple`).                                                                                                                      |
| `Stepper`                      | Steps with state (done, current, pending) also announced to screen readers.                                                                                                                    |
| `Timeline`                     | Ordered list of events with a colored marker per tone.                                                                                                                                         |
| `Breadcrumbs`                  | Navigation path; the last item is the current page.                                                                                                                                            |
| `Pagination`                   | Numbered pages (1 2 3 … 12) with previous and next. `LoadMore` is the "show more" variant.                                                                                                     |
| `Navbar`                       | Top bar with brand, links and actions; links hide behind a menu button on narrow screens.                                                                                                      |
| `BottomNav`                    | Sections with icons fixed at the bottom on phones; hidden on wide screens.                                                                                                                     |
| `UserMenu`                     | Avatar, name and menu of the signed-in person, for the `Navbar` actions.                                                                                                                       |
| `Sidebar`                      | Vertical navigation grouped in sections.                                                                                                                                                       |
| `Tooltip`                      | Short help on hover or focus; Escape hides it.                                                                                                                                                 |
| `HelpTip`                      | A "?" button with a short explanation, by hover, keyboard or tap. In a field, use its `help` prop.                                                                                             |
| `Tour`                         | First-use guide: explains the elements of a screen one at a time, without blocking it. Can be skipped.                                                                                         |
| `Popover`                      | Floating panel with free content, opened from a button. Escape or outside click closes it.                                                                                                     |
| `DropdownMenu`                 | Action menu: ArrowDown or ArrowUp on the button open it; arrows, Home, End and typing a letter to move, Enter to choose, Escape to close.                                                      |
| `CommandPalette`               | Dialog with a search box to run actions by typing.                                                                                                                                             |
| `Slider`                       | Native range input with label, hint, error and visible value.                                                                                                                                  |
| `FileUpload`                   | File picker with a drop zone; validates type and size and explains rejections.                                                                                                                 |
| `Combobox`                     | Text field with a filterable list (accent-insensitive) that is not clipped by a `Modal`. For dates use `<Input type="date">`.                                                                  |
| `MultiCombobox`                | A `Combobox` to pick several: each choice becomes a chip that can be removed.                                                                                                                  |
| `SelectionBar`                 | Actions for the rows checked in a list: count, buttons and "clear"; can stay in view at the bottom.                                                                                            |
| `DescriptionList`              | Label and value pairs (native `<dl>`), one per line or several in a box.                                                                                                                       |
| `Disclosure`                   | One collapsed detail (native `<details>`).                                                                                                                                                     |
| `ErrorSummary`                 | The errors of a long form, with a link that focuses each field.                                                                                                                                |
| `CopyButton`                   | Copies a text to the clipboard and says whether it worked, also to screen readers.                                                                                                             |
| `ThemeToggle`                  | Button that switches between light and dark, inside `ThemeProvider`.                                                                                                                           |
| `Grid`                         | Equal columns that fit the width, for cards or fields; `mobileColumns` fixes how many on phones.                                                                                               |

## Theming

### One brand for every component

`createTheme` turns a brand color, a font and a corner style into CSS variables, and `ThemeProvider` applies them to the whole page. Every farol-ui component picks them up, so you set the look once per project:

```tsx
import { ThemeProvider, createTheme } from "farol-ui";

const theme = createTheme({
  primary: "#0e7490", // one hex: it is adjusted to be readable in light and dark
  fontFamily: '"Inter", system-ui, sans-serif',
  radius: "round", // "sharp" | "default" | "round"
});

<ThemeProvider theme={theme}>{/* your app */}</ThemeProvider>;
```

- A single hex is nudged until text and buttons reach WCAG AA (4.5:1) in both themes. To choose both exactly, pass `{ light, dark }`; if that pair is not readable, `createTheme` throws and says which one.
- Without `fontFamily`, components inherit the font of your page. Load the font yourself (for example with `next/font`) and use `font-family: var(--farol-font-family)` in your own CSS to match.
- Brand-only examples: `farolTheme`, `tealTheme`, `violetTheme`.
- On the server, `themeToCss(theme)` returns a `:root { ... }` string you can put in a `<style>` so the first paint already has your brand.

### Complete styles

Beyond the brand color, a theme can change the whole look. These options are all optional and keep today's look when omitted:

```tsx
createTheme({
  primary: { light: "#c2410c", dark: "#ff9a6c" },
  buttonShape: "pill", // "default" | "pill" (also rounds badges)
  uppercaseButtons: false,
  shadow: "soft", // "none" | "soft" (cards, tables, accordions)
  tabs: "pill", // "underline" | "pill" | "block"
  headingFontFamily: '"Fraunces", Georgia, serif',
  neutrals: {
    light: {/* bg, surface, text, muted, border, borderStrong */},
    dark: {/* … */},
  },
});
```

`neutrals` replaces the background, text and border colors (warm, cool, dark…). Every pair that components use together is checked for contrast, and `createTheme` throws if one is not readable. Three finished styles are included: `editorialTheme` (serif titles, thin borders, no shadows), `softTheme` (large corners, pill buttons, warm colors) and `technicalTheme` (monospaced titles, hard borders, uppercase buttons). Fonts are named with system fallbacks; loading them is up to your app. See `Theme/Presets` in Storybook.

### Plain CSS

Colors, spacing, radii and font sizes are CSS variables prefixed with `--farol-`. You can also override them in your own CSS:

```css
:root {
  --farol-color-primary: light-dark(#0f766e, #5eead4);
}
```

Force a theme on the whole page or on one container with `data-theme="light"` or `data-theme="dark"`.

## Helpers

The logic behind the components is exported as plain functions, with no DOM, so it also works in a Server Component (import it from `farol-ui`):

- Tables: `sortRows`, `nextSort`, `filterRows`, `setColumnFilter`; `clickableRowProps` and `tableCellProps` for your own rows with `renderRow`.
- Dates: `toIsoDate`, `parseIsoDate`, `isInRange`, `serializeDateRange`, `parseDateRange`; `formatDateText` and `parseDateText` convert between ISO and dd/mm/yyyy.
- Files: `validateFiles`, `matchesAccept`, `formatFileSize`.
- Search and text: `normalizeSearchText` (lowercase, no accents), `filterOptions`, `getInitials`, `getPageItems(page, pageCount)`.

## Browser support

The shipped CSS uses native `light-dark()`, so it needs Chrome 123+, Firefox 120+ or Safari 17.5+ (May 2024). In older browsers the colors do not apply. In exchange, a `data-theme="light"` or `"dark"` on any element (not only `<html>`) gives that zone its own theme. If your build lowers CSS for older browsers, it may flatten `light-dark()` to `:root` and zones stop working.

### Upgrading to 0.24

- New: `Tour`, a first-use guide.
- The open panels (`Popover`, `DropdownMenu`, `Combobox`, `HelpTip`) follow their button when something above them appears or goes away.
- `DescriptionList` and `SelectionBar` no longer split their labels and buttons over two lines on phones (0.23.1).
- New: `CopyButton`, `ThemeToggle`, `Grid` and the `useDebouncedValue` hook.
- `Tooltip` is no longer clipped by a scrolling table nor leaves the window: if the side you asked for does not fit, it uses another. It no longer inherits `nowrap` or uppercase from where it is. If you had CSS for any of this, you can delete it.
- `Select`: `options` and `emptyLabel`. `Input`: `startText` and `endText` ("$", "%"). `Text`: `maxLines`. `Button`: `variant="danger-ghost"`.
- `PageHeader` and `Modal` break a word wider than the screen instead of overflowing.
- Contrast fixes (0.24.1): placeholders use the secondary text color, field borders (`--farol-color-border-strong`) are slightly stronger, and the focus ring shows on the selected calendar day and on the active `block` tab, which also keeps its color on hover. If you had a `::placeholder` color, you can delete it.

### Upgrading to 0.23

- `Combobox`: the list floats above everything, so a `Modal` or a scrolling table no longer clips it, and clicking the field opens it. With the arrows, the active option stays in view. With the text emptied, Enter no longer picks the first option. If you had CSS to make room for the list, you can delete it.
- `Combobox`: new `name` (submits the value), `onClear` (lets people remove the choice by emptying the text) and `maxOptions` (for lists of hundreds).
- `Input` with `type="date"`, `month`, `time` or `datetime-local` no longer overflows its column on iPhone, and its text lines up with the other fields. If you had CSS for that, you can delete it.
- `RadioGroup`: `error` and `id`. `DropdownMenu`: `icon` and `description` in each item; the item is now a flex row, so CSS of yours that changed its layout may need a look.
- New: `SelectionBar`, `MultiCombobox`, `DescriptionList`, `Disclosure` and `ErrorSummary`.

### Upgrading to 0.22

- The default texts of `Modal`, `Dialog`, `Toast`, `Table` and `LoadMore` are now in Spanish, like the rest of the library. If your app is in English, pass them: `closeLabel` in `Modal`, `labels` in `DialogProvider`, `closeLabel` and `regionLabel` in `ToastProvider`, `emptyMessage` in `Table`, `buttonLabel` and `formatSummary` in `LoadMore`. Tests that look for "Close" or "Dismiss" need the new text.
- `Table` with `onRowClick`: rows take keyboard focus and open with Enter or Space, and show a pointer and a hover background. With `renderRow`, spread `clickableRowProps(onActivate)` on your `<tr>`.
- `Table`: in a sortable numeric column the arrow goes before the title, so the title lines up with the amounts. Its cell styles no longer reach tables nested inside a cell. `density="compact"` is new.
- `StatCard` aligns its content to the top, not the middle, and so does the icon of `Card`. `TableToolbar` lines up its controls at the bottom when a filter shows its label, and stacks the fields on phones. If you had CSS for any of this, you can delete it.
- `TableToolbar`: text typed in the search box before a server-rendered page finishes loading now reaches `onSearchChange` on mount.
- `Modal`: in Safari, closing it returns the focus to the button that opened it.
- `prompt()` puts the focus on the field instead of the close button.
- New: `TextLink`, `ToggleChip`, `DateInput`, `onSubmit` in `Modal` (content and footer become a form) and `onConfirm` in `confirm()` (the dialog waits for the action and shows its error). `onClearAll` is optional in `FilterChips`.
- New `HelpTip` (a "?" button with a short explanation) and `help` in the fields, which puts it next to the label. If you added a help icon inside `label`, `help` replaces it and keeps it out of the field name.
- New `BottomNav` (sections fixed at the bottom on phones) and `linkComponent` in `BottomNav`, `Navbar`, `Sidebar` and `Breadcrumbs`: pass Next's `Link` and changing page no longer reloads.
- `Table`: `mobileLayout="cards"` turns each row into a card on phones. The hover background of clickable rows has less specificity and reads `--farol-table-row-hover-bg`, so your own row background may now win.
- `StatCard`: `mobileLayout="compact"` makes it smaller on phones, with `hint` only for screen readers, so several fit in a row.
- `labelPosition="side"` in the fields and `variant="header"` in `Tabs`.
- New `ConfirmDialog`, controlled with `open`, and `cancelLabel` in `confirm()` and `prompt()`. In `confirm()` the focus now starts on the cancel button instead of the close button; Enter still cancels.
- `Tooltip`: Escape hides it without closing the `Modal` that contains it. Components you do not import are now dropped by the bundler: importing only `Button` goes from about 4.5 kB to 0.7 kB of JS (gzip). In `DateRangePicker`, the days of the previous and next month have readable contrast.

### Upgrading to 0.21

- New components `TablePagination` (rows per page, visible range and page numbers below a `Table`) and `FilterChips` (applied filters as removable chips). Nothing to change.

### Upgrading to 0.20

- `DropdownMenu`: ArrowDown and ArrowUp on the trigger open the menu (first and last item), and typing a letter jumps to the item that starts with it. Nothing to change; if your trigger has its own `onKeyDown`, it runs first and can `preventDefault()` to keep the menu closed.

### Upgrading to 0.19

- New entry `farol-ui/client`: the whole API marked with `"use client"`, for Server Components. `farol-ui` stays as it was.

### Upgrading to 0.15

- `FileUpload` hides the browser's native file-name text by default (the files are already listed below). Pass `hideFileName={false}` to keep it.
- `createTheme` warns in development when the primary has almost the same hue as a status color.

## Development

```bash
npm install
npm run storybook   # component gallery with a light/dark switch at http://localhost:6006 (also published at https://biancaartola.github.io/farol-ui/)
npm run verificar   # lint, typecheck, tests and build
npm run deuda       # duplicated code (jscpd, fails above 3%) and unused code (knip)
npm run build-storybook && npm run historias   # opens every story in a browser: console errors, accessibility and overflow (first: npx playwright install chromium)
```

TypeScript is installed twice on purpose: `typescript` is an alias of TypeScript 6 (the one `typescript-eslint` supports) and `@typescript/native` is TypeScript 7, which provides the `tsc` binary. `eslint-plugin-jsx-a11y` does not declare ESLint 10 support yet, so `package.json` has an `overrides` entry; the tests and lint keep working with it. Remove both when the packages catch up.

## License

MIT
