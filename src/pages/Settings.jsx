import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { Building2, Mail, Server } from 'lucide-react'
import { useSettings } from '../hooks/useSettings'
import { getErrorMessage } from '../api/apiClient'
import PageHeader from '../components/PageHeader'
import Card from '../components/Card'
import Spinner from '../components/Spinner'

const inputClass =
  'min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100'

function Field({ label, error, children, hint }) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-slate-700">{label}</label>
      {children}
      {hint && <p className="mt-1 text-xs text-slate-400">{hint}</p>}
      {error && <p className="mt-1.5 text-xs font-medium text-rose-600">{error}</p>}
    </div>
  )
}

function SaveButton({ saving, label = 'Save Changes' }) {
  return (
    <button
      type="submit"
      disabled={saving}
      className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-600/30 transition hover:bg-indigo-700 disabled:opacity-60"
    >
      {saving && <Spinner className="h-4 w-4" />}
      {saving ? 'Saving…' : label}
    </button>
  )
}

function SettingsSection({ section, title, subtitle, icon, defaultValues, saveSection, saving, children }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm()

  useEffect(() => {
    if (defaultValues) reset(defaultValues)
  }, [defaultValues, reset])

  const onSubmit = handleSubmit(async (values) => {
    try {
      await saveSection(section, values)
      toast.success(`${title} saved successfully`)
    } catch (err) {
      toast.error(getErrorMessage(err))
    }
  })

  if (!defaultValues) {
    return (
      <Card title={title} subtitle={subtitle} icon={icon}>
        <div className="space-y-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-11 animate-pulse rounded-xl bg-slate-100" />
          ))}
        </div>
      </Card>
    )
  }

  return (
    <Card title={title} subtitle={subtitle} icon={icon}>
      <form onSubmit={onSubmit} className="space-y-5">
        {children({ register, errors })}
        <div className="flex justify-end pt-2">
          <SaveButton saving={saving} />
        </div>
      </form>
    </Card>
  )
}

export default function Settings() {
  const { business, smtp, company, savingSection, saveSection } = useSettings()

  return (
    <div>
      <PageHeader
        title="Settings"
        subtitle="Manage your business information, email delivery and company profile."
      />

      <div className="mx-auto max-w-3xl space-y-6">
        <SettingsSection
          section="business"
          title="Business Information"
          subtitle="Shown on emails and quotes sent to customers."
          icon={Building2}
          defaultValues={business}
          saveSection={saveSection}
          saving={savingSection === 'business'}
        >
          {({ register, errors }) => (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <Field label="Business Name" error={errors?.business_name?.message}>
                <input
                  className={inputClass}
                  placeholder="Whippybois Event Rentals"
                  {...register('business_name', { required: 'Business name is required' })}
                />
              </Field>
              <Field label="Business Email" error={errors?.business_email?.message}>
                <input
                  type="email"
                  className={inputClass}
                  placeholder="hello@whippybois.com"
                  {...register('business_email', {
                    required: 'Business email is required',
                    pattern: {
                      value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                      message: 'Enter a valid email address',
                    },
                  })}
                />
              </Field>
              <Field label="Business Phone" error={errors?.business_phone?.message}>
                <input
                  className={inputClass}
                  placeholder="+1 (555) 010-0200"
                  {...register('business_phone', { required: 'Business phone is required' })}
                />
              </Field>
              <Field label="Business Website">
                <input
                  className={inputClass}
                  placeholder="https://whippybois.com"
                  {...register('business_website')}
                />
              </Field>
              <Field label="Business Address" error={errors?.business_address?.message}>
                <input
                  className={inputClass}
                  placeholder="1234 Market Street, San Francisco, CA 94103"
                  {...register('business_address', { required: 'Business address is required' })}
                />
              </Field>
              <Field label="Business Hours">
                <input
                  className={inputClass}
                  placeholder="Mon – Sat, 9:00 AM – 7:00 PM"
                  {...register('business_hours')}
                />
              </Field>
            </div>
          )}
        </SettingsSection>

        <SettingsSection
          section="smtp"
          title="SMTP Settings"
          subtitle="Outgoing mail server used to send quote notifications."
          icon={Server}
          defaultValues={smtp}
          saveSection={saveSection}
          saving={savingSection === 'smtp'}
        >
          {({ register }) => (
            <>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <Field label="SMTP Host">
                  <input
                    className={inputClass}
                    placeholder="smtp.example.com"
                    {...register('smtp_host')}
                  />
                </Field>
                <Field label="SMTP Port">
                  <input
                    type="number"
                    className={inputClass}
                    placeholder="587"
                    {...register('smtp_port')}
                  />
                </Field>
                <Field label="SMTP Username">
                  <input
                    autoComplete="off"
                    className={inputClass}
                    placeholder="smtp user"
                    {...register('smtp_user')}
                  />
                </Field>
                <Field label="SMTP Password">
                  <input
                    type="password"
                    autoComplete="new-password"
                    className={inputClass}
                    placeholder="••••••••"
                    {...register('smtp_password')}
                  />
                </Field>
                <Field label="From Email">
                  <input
                    type="email"
                    className={inputClass}
                    placeholder="no-reply@whippybois.com"
                    {...register('smtp_from_email')}
                  />
                </Field>
                <Field label="From Name">
                  <input
                    className={inputClass}
                    placeholder="Whippybois Events"
                    {...register('smtp_from_name')}
                  />
                </Field>
              </div>
              <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/60 px-4 py-3">
                <input
                  type="checkbox"
                  className="h-4 w-4 accent-indigo-600"
                  {...register('smtp_secure')}
                />
                <span className="text-sm font-medium text-slate-700">
                  Use secure connection (TLS/SSL)
                </span>
              </label>
            </>
          )}
        </SettingsSection>

        <SettingsSection
          section="company"
          title="Company Information"
          subtitle="Official details for contracts, invoices and legal records."
          icon={Mail}
          defaultValues={company}
          saveSection={saveSection}
          saving={savingSection === 'company'}
        >
          {({ register, errors }) => (
            <>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <Field label="Company Name" error={errors?.company_name?.message}>
                  <input
                    className={inputClass}
                    placeholder="Whippybois Entertainment LLC"
                    {...register('company_name', { required: 'Company name is required' })}
                  />
                </Field>
                <Field label="Tax ID / EIN">
                  <input
                    className={inputClass}
                    placeholder="US-00-1234567"
                    {...register('company_tax_id')}
                  />
                </Field>
                <Field label="Company Email">
                  <input
                    type="email"
                    className={inputClass}
                    placeholder="billing@whippybois.com"
                    {...register('company_email')}
                  />
                </Field>
                <Field label="Company Phone">
                  <input
                    className={inputClass}
                    placeholder="+1 (555) 010-0200"
                    {...register('company_phone')}
                  />
                </Field>
                <Field label="Company Website">
                  <input
                    className={inputClass}
                    placeholder="https://whippybois.com"
                    {...register('company_website')}
                  />
                </Field>
                <Field label="Company Address">
                  <input
                    className={inputClass}
                    placeholder="1234 Market Street, San Francisco, CA 94103"
                    {...register('company_address')}
                  />
                </Field>
              </div>
              <Field label="Company Description">
                <textarea
                  rows={3}
                  className={`${inputClass} resize-none`}
                  placeholder="Short description of your company…"
                  {...register('company_description')}
                />
              </Field>
            </>
          )}
        </SettingsSection>
      </div>
    </div>
  )
}
