# Dark / Light Mode — Design Document

**Date:** 2026-02-20
**Status:** Approved

---

## Overview

Add a three-option theme selector (Light / Dark / System) to the gym-app dashboard. The user's preference persists across reloads without a flash of unstyled content (FOUC). The selector lives inside the user profile dropdown in the Topbar.

---

## Approach

**next-themes + Tailwind CSS v4 class strategy.**

`next-themes` manages the `dark` class on `<html>`, handles SSR hydration safely via an inline blocking script, and persists the preference in a cookie. Tailwind v4 activates dark-mode styles through the `@variant dark` directive.

---

## Architecture

### Theme activation flow

```
User selects theme
  → next-themes sets cookie + applies class to <html>
  → Tailwind dark: styles activate
  → On reload: next-themes reads cookie, applies class before paint (no flash)
```

### Tailwind v4 dark mode

Add to `globals.css`:

```css
@variant dark (&:where(.dark, .dark *));
```

This tells Tailwind v4 to activate `dark:` utilities when the `.dark` class is present on any ancestor, matching next-themes' output.

### SSR safety

next-themes injects a small inline script in `<head>` that reads the stored preference and adds the class to `<html>` synchronously — before the browser paints anything. This eliminates FOUC in Next.js App Router.

---

## Components

### New: `src/components/providers/ThemeProvider.js`

Client component wrapping `next-themes/ThemeProvider`:

- `attribute="class"` — writes `dark`/`light` class to `<html>`
- `defaultTheme="system"` — falls back to OS preference on first visit
- `enableSystem` — enables the System option
- `disableTransitionOnChange` — avoids color flash during theme switch

### Modified: `src/app/[locale]/layout.js`

Wrap `NextIntlClientProvider` (and its children) with `ThemeProvider`.

### Modified: `src/components/layout/Topbar.js`

Add three `DropdownItem` entries above the logout divider, using `useTheme()` from `next-themes`:

- Sun icon — "Claro / Light" — calls `setTheme('light')`
- Moon icon — "Oscuro / Dark" — calls `setTheme('dark')`
- Monitor icon — "Sistema / System" — calls `setTheme('system')`

Active option shows a checkmark. Items are hidden until `mounted === true` to prevent hydration mismatch.

### Modified: `src/app/globals.css`

Add `@variant dark` directive and dark-mode body rules:

```css
@variant dark (&:where(.dark, .dark *));

.dark body {
  background-color: #09090b;
  color: #fafafa;
}
```

### Modified: `messages/es.json` and `messages/en.json`

Add `theme` namespace:

```json
"theme": {
  "light": "Claro",
  "dark": "Oscuro",
  "system": "Sistema"
}
```

```json
"theme": {
  "light": "Light",
  "dark": "Dark",
  "system": "System"
}
```

---

## Files changed

| File | Change |
|---|---|
| `package.json` | Add `next-themes` dependency |
| `src/app/globals.css` | Add `@variant dark`, dark body styles |
| `src/app/[locale]/layout.js` | Wrap with `ThemeProvider` |
| `src/components/layout/Topbar.js` | Add theme selector items to dropdown |
| `messages/es.json` | Add `theme` keys |
| `messages/en.json` | Add `theme` keys |
| `src/components/providers/ThemeProvider.js` | **New** — next-themes wrapper |

---

## Out of scope

- Custom theme beyond light/dark (e.g., high-contrast)
- Per-page theme overrides
- Animated theme transition (disabled intentionally to avoid flash)
