const PUBLIC_SITE_URL = (
  import.meta.env.VITE_PUBLIC_SITE_URL || 'https://whippybois.co.uk'
).replace(/\/$/, '')

export function getResponseLinks(quote) {
  const token = quote?.response_token
  if (!quote?.id || !token) return null
  const base = `${PUBLIC_SITE_URL}/quote-response/${quote.id}`
  return {
    accept: `${base}?action=accept&token=${encodeURIComponent(token)}`,
    reject: `${base}?action=reject&token=${encodeURIComponent(token)}`,
  }
}

export function buildQuoteMailto(quote) {
  const links = getResponseLinks(quote)
  if (!quote?.email) return ''
  if (!links) return `mailto:${quote.email}`

  const amount =
    quote.quoted_amount === null || quote.quoted_amount === undefined
      ? ''
      : `£${Number(quote.quoted_amount).toFixed(2)}`
  const notes = quote.admin_notes ? `\nNotes: ${quote.admin_notes}` : ''
  const subject = `Your Whippy Bois quote — ${quote.reference_id || quote.id}`
  const body = [
    `Hi ${quote.customer_name || 'there'},`,
    '',
    'Thanks for your patience — your quote is ready.',
    '',
    `Reference: ${quote.reference_id || quote.id}`,
    amount ? `Quoted amount: ${amount}` : '',
    notes,
    '',
    'Accept your quote:',
    links.accept,
    '',
    'Decline your quote:',
    links.reject,
    '',
    'If you have any questions, just reply to this email.',
    '',
    'Whippy Bois',
  ]
    .filter((line) => line !== undefined && line !== null)
    .join('\n')

  return `mailto:${quote.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}
