export const ROLES = {
  ADMIN: 'admin',
  OPERATOR: 'operator',
  CLIENT: 'client',
}

export const MUSCLE_GROUPS = [
  'chest',
  'back',
  'shoulders',
  'biceps',
  'triceps',
  'forearms',
  'abs',
  'quadriceps',
  'hamstrings',
  'glutes',
  'calves',
  'full_body',
  'cardio',
]

export const MEMBERSHIP_DURATIONS = [
  { value: '1_day', days: 1 },
  { value: '1_week', days: 7 },
  { value: '1_month', days: 30 },
  { value: '3_months', days: 90 },
  { value: '6_months', days: 180 },
  { value: '1_year', days: 365 },
]

export const NAV_ITEMS = [
  {
    key: 'dashboard',
    href: '/',
    roles: [ROLES.ADMIN, ROLES.OPERATOR, ROLES.CLIENT],
  },
  {
    key: 'clients',
    href: '/clients',
    roles: [ROLES.ADMIN, ROLES.OPERATOR],
  },
  {
    key: 'membership_plans',
    href: '/membership-plans',
    roles: [ROLES.ADMIN],
  },
  {
    key: 'membership_payments',
    href: '/membership-payments',
    roles: [ROLES.ADMIN, ROLES.OPERATOR],
  },
  {
    key: 'exercises',
    href: '/exercises',
    roles: [ROLES.ADMIN],
  },
  {
    key: 'routines',
    href: '/routines',
    roles: [ROLES.ADMIN, ROLES.OPERATOR],
  },
  {
    key: 'assign_routines',
    href: '/assign-routines',
    roles: [ROLES.ADMIN, ROLES.OPERATOR],
  },
  {
    key: 'products',
    href: '/products',
    roles: [ROLES.ADMIN],
  },
  {
    key: 'product_sales',
    href: '/product-sales',
    roles: [ROLES.ADMIN, ROLES.OPERATOR],
  },
  {
    key: 'my_routines',
    href: '/my-routines',
    roles: [ROLES.CLIENT],
  },
  {
    key: 'my_progress',
    href: '/my-progress',
    roles: [ROLES.CLIENT],
  },
  {
    key: 'my_payments',
    href: '/my-payments',
    roles: [ROLES.CLIENT],
  },
]
