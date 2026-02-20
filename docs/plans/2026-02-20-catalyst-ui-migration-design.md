# Catalyst UI Kit Migration Design

**Date:** 2026-02-20
**Project:** gym-app
**Scope:** Full project UI migration to Catalyst UI Kit
**Status:** Approved

---

## Overview

Migrate the entire UI of the gym management app from custom components (`src/components/ui/`, `src/components/layout/`) to the Catalyst UI Kit located at `src/components/catalyst-ui-kit/`. The migration follows a layer-by-layer strategy to minimize risk and preserve all business logic.

**Design decisions:**
- Strategy: Layer-by-layer (ui/ → layout → features)
- Color theme: Zinc dark sidebar (`zinc-900`) with blue accents (`blue-600`)
- Background: `white` / `zinc-50`
- All modals replaced with Catalyst `Dialog`
- Recharts (progress charts) and Lucide React icons remain unchanged

---

## Layer 1: Base UI Components (`src/components/ui/`)

Each custom component is rewritten to re-export its Catalyst equivalent, preserving existing import paths in feature components.

| File | Catalyst Source | Notes |
|---|---|---|
| `Button.js` | `catalyst-ui-kit/button.jsx` | Map variant props to Catalyst's `color` + `outline`/`plain` |
| `Modal.js` | `catalyst-ui-kit/dialog.jsx` | Wrap `Dialog`, `DialogTitle`, `DialogBody`, `DialogActions` |
| `Table.js` | `catalyst-ui-kit/table.jsx` | Expose `Table`, `TableHead`, `TableBody`, `TableRow`, `TableHeader`, `TableCell` |
| `Input.js` | `catalyst-ui-kit/input.jsx` | Pass through Catalyst `Input` |
| `Select.js` | `catalyst-ui-kit/select.jsx` | Pass through Catalyst `Select` |
| `Badge.js` | `catalyst-ui-kit/badge.jsx` | Map color variants (green→green, red→red, yellow→yellow, gray→zinc) |
| `Alert.js` | `catalyst-ui-kit/alert.jsx` | Use Catalyst Alert |
| `Spinner.js` | No Catalyst equivalent | Keep as inline SVG with Tailwind `animate-spin` |
| `Card.js` | No Catalyst equivalent | Rewrite as `div` with `bg-white rounded-lg shadow-sm border border-zinc-200` |
| `Tabs.js` | No direct equivalent | Implement with `div` + Catalyst `Divider` and `Heading` |

---

## Layer 2: Layout (`src/components/layout/`)

### Sidebar (`Sidebar.js`)
Rewrite using Catalyst layout primitives:
- `<SidebarLayout>` — top-level shell from `sidebar-layout.jsx`
- `<Sidebar>` — container
- `<SidebarHeader>` — gym logo/name
- `<SidebarBody>` — navigation items
- `<SidebarSection>` — group nav items
- `<SidebarItem>` — individual nav link (with Lucide icon + label)
- `<SidebarFooter>` — user info + logout

Theme: background `zinc-900`, text `zinc-300`, hover `zinc-700`, active `zinc-100/10`.
Role-based navigation (Admin, Operador, Cliente) preserved from `src/lib/constants.js`.

### Topbar (`Topbar.js`)
Rewrite using:
- `<Navbar>` — top navigation bar from `navbar.jsx`
- `<NavbarSection>` — right side items
- `<NavbarItem>` — individual items
- `<Dropdown>` + `<DropdownMenu>` — user profile menu (from `dropdown.jsx`)
- `<Avatar>` — user initials display (from `avatar.jsx`)
- Existing `LanguageSwitcher` component preserved inside `<NavbarItem>`

### Dashboard Layout (`src/app/[locale]/(dashboard)/layout.js`)
Update to use `<SidebarLayout>` from Catalyst as the root wrapper, passing the new `<Sidebar>` and `<Navbar>` components.

---

## Layer 3: Feature Components

### Tables
All table components (ClientsTable, ExercisesTable, RoutinesTable, AssignRoutinesTable, PlansTable, PaymentsTable, ProductsTable, SalesTable) updated to use:
- `<Table>`, `<TableHead>`, `<TableBody>`, `<TableRow>`, `<TableHeader>`, `<TableCell>` from Catalyst
- Row actions (edit/delete) use `<Button plain>` with Lucide icons

### Modals / Dialogs
All modal components (CreateClientModal, EditClientModal, ExerciseFormModal, RoutineFormModal, AssignRoutineModal, PlanFormModal, RegisterPaymentModal, ProductFormModal, SaleFormModal, LogWorkoutModal) updated to use:
- `<Dialog>` + `<DialogTitle>` + `<DialogBody>` + `<DialogActions>` from Catalyst
- Internal forms use `<Fieldset>`, `<Field>`, `<FieldGroup>`, `<Label>`, `<Input>`, `<Select>`, `<Textarea>` from Catalyst

### Auth
- `LoginForm.js`: Use `<AuthLayout>` from `auth-layout.jsx` as container. Form uses Catalyst `<Input>` and `<Button>`.

### Dashboard KPI Cards (`page.js`)
- Stat cards composed with Tailwind (`bg-white rounded-xl shadow-sm border border-zinc-200`). No Catalyst Card component exists.

### Client Pages
- `MyRoutinesList.js`: Use Catalyst `<DescriptionList>` for routine details display.
- `ProgressChart.js`: Recharts unchanged; container uses Tailwind card styles.
- `MyPaymentsList`: Use Catalyst `<Table>` for payment history.

---

## Theme Configuration

Update `src/app/globals.css` to align CSS variables with Catalyst's zinc/blue theme:

```css
@theme {
  --color-primary: #3b82f6;       /* blue-500 */
  --color-primary-dark: #2563eb;  /* blue-600 */
  --color-sidebar-bg: #18181b;    /* zinc-900 */
  --color-sidebar-text: #d4d4d8;  /* zinc-300 */
  --color-sidebar-hover: #3f3f46; /* zinc-700 */
}
```

---

## Files Affected

**Modified:**
- `src/app/globals.css`
- `src/app/[locale]/(dashboard)/layout.js`
- `src/components/layout/Sidebar.js`
- `src/components/layout/Topbar.js`
- `src/components/ui/Button.js`
- `src/components/ui/Modal.js`
- `src/components/ui/Table.js`
- `src/components/ui/Input.js`
- `src/components/ui/Select.js`
- `src/components/ui/Badge.js`
- `src/components/ui/Alert.js`
- `src/components/ui/Card.js`
- `src/components/ui/Tabs.js`
- `src/components/features/**/*Table.js` (8 files)
- `src/components/features/**/*Modal.js` (10 files)
- `src/components/features/auth/LoginForm.js`
- `src/components/features/my-routines/MyRoutinesList.js`
- `src/app/[locale]/(dashboard)/page.js` (KPI cards)

**Not modified:**
- All `src/lib/` (actions, queries, Supabase) — business logic untouched
- All `src/app/[locale]/(dashboard)/*/page.js` server components — logic untouched
- `src/components/features/my-progress/ProgressChart.js` — Recharts unchanged
- `src/middleware.js`, `src/i18n/` — routing/i18n untouched

---

## Implementation Order

1. `globals.css` — update theme variables
2. `src/components/ui/` — all base components (10 files)
3. `src/components/layout/Sidebar.js` + `Topbar.js`
4. `src/app/[locale]/(dashboard)/layout.js`
5. `src/components/features/` — all tables and modals
6. `src/app/[locale]/(auth)/login/` — LoginForm
7. `src/app/[locale]/(dashboard)/page.js` — KPI cards
