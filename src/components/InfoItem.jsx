export default function InfoItem({ icon: Icon, label, value, mono = false }) {
  return (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-slate-100 text-slate-500">
        <Icon className="h-4 w-4" />
      </div>
      <div className="min-w-0">
        <p className="text-xs font-medium uppercase tracking-wide text-slate-400">{label}</p>
        <p
          className={`mt-0.5 break-words text-sm font-medium text-slate-900 ${
            mono ? 'font-mono text-xs' : ''
          }`}
        >
          {value || '—'}
        </p>
      </div>
    </div>
  )
}
