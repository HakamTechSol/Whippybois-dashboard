export const APP_NAME = 'Whippybois Admin'

export const STATUSES = ['pending', 'quote_sent', 'accepted', 'rejected']

export const STATUS_CONFIG = {
  pending: {
    label: 'Pending',
    badge: 'bg-slate-100 text-slate-600 ring-slate-500/20',
    dot: 'bg-slate-400',
    solid: 'bg-slate-400',
  },
  quote_sent: {
    label: 'Awaiting Customer',
    badge: 'bg-blue-50 text-blue-700 ring-blue-600/20',
    dot: 'bg-blue-500',
    solid: 'bg-blue-500',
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
  { value: 'quote_sent', label: 'Awaiting Customer' },
  { value: 'accepted', label: 'Accepted' },
  { value: 'rejected', label: 'Rejected' },
]

export const STORAGE_KEYS = {
  token: 'wb_admin_token',
  demoUser: 'wb_demo_user',
}
