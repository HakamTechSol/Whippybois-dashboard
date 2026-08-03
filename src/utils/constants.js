export const APP_NAME = 'Whippybois Admin'

export const STATUSES = ['pending', 'accepted', 'rejected']

export const STATUS_CONFIG = {
  pending: {
    label: 'Pending',
    badge: 'bg-amber-50 text-amber-700 ring-amber-600/20',
    dot: 'bg-amber-500',
    solid: 'bg-amber-500',
  },
  accepted: {
    label: 'Accepted',
    badge: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
    dot: 'bg-emerald-500',
    solid: 'bg-emerald-500',
  },
  rejected: {
    label: 'Rejected',
    badge: 'bg-rose-50 text-rose-700 ring-rose-600/20',
    dot: 'bg-rose-500',
    solid: 'bg-rose-500',
  },
}

export const EVENT_TYPES = [
  'Wedding',
  'Corporate Event',
  'Private Party',
  'Birthday',
  'Concert',
  'Festival',
  'Community Gathering',
  'Other',
]

export const PAYMENT_TYPES = [
  { value: 'deposit', label: 'Deposit' },
  { value: 'full', label: 'Full Payment' },
]

export const PAYMENT_TYPE_LABELS = {
  deposit: 'Deposit',
  full: 'Full Payment',
}

export const STATUS_FILTER_OPTIONS = [
  { value: 'all', label: 'All Statuses' },
  { value: 'pending', label: 'Pending' },
  { value: 'accepted', label: 'Accepted' },
  { value: 'rejected', label: 'Rejected' },
]

export const STORAGE_KEYS = {
  token: 'wb_admin_token',
  demoUser: 'wb_demo_user',
}
