const DAY = 86400000
const now = Date.now()
const daysAgo = (n) => new Date(now - n * DAY).toISOString()
const daysFromNow = (n) => new Date(now + n * DAY).toISOString().slice(0, 10)

const RAW_QUOTES = [
  {
    customer_name: 'Ayesha Khan',
    email: 'ayesha.khan@gmail.com',
    phone: '+1 (415) 555-0182',
    event_type: 'Wedding',
    event_date: '+9',
    event_time: '17:00',
    duration: 5,
    guest_count: 180,
    location: 'The Grand Ballroom, San Francisco',
    budget: 18500,
    status: 'pending',
    message:
      'We are looking for a complete setup including stage lighting, a professional sound system and fog effects for our wedding reception.',
  },
  {
    customer_name: 'Marcus Rivera',
    email: 'm.rivera@brightcorp.io',
    phone: '+1 (310) 555-0114',
    event_type: 'Corporate Event',
    event_date: '+14',
    event_time: '09:00',
    duration: 8,
    guest_count: 320,
    location: 'Marina Convention Center, Los Angeles',
    budget: 26000,
    status: 'pending',
    message:
      'Annual product launch. Need a main stage, LED walls, multi-zone audio and a dedicated lighting rig. Ceremony runs 9am to 5pm.',
  },
  {
    customer_name: 'Sophie Laurent',
    email: 'sophie.laurent@outlook.com',
    phone: '+1 (206) 555-0177',
    event_type: 'Birthday',
    event_date: '+3',
    event_time: '19:30',
    duration: 4,
    guest_count: 60,
    location: 'The Rooftop Lounge, Seattle',
    budget: 6400,
    status: 'accepted',
    quoted_amount: 6200,
    deposit_or_full: 'deposit',
    admin_notes: 'Confirmed package includes DJ, uplighting and a small dance floor.',
    message: '30th birthday party. DJ, basic lighting and a small dance floor would be great.',
  },
  {
    customer_name: 'James Whitfield',
    email: 'james.whitfield@gmail.com',
    phone: '+1 (212) 555-0198',
    event_type: 'Private Party',
    event_date: '+6',
    event_time: '20:00',
    duration: 6,
    guest_count: 120,
    location: 'Private Residence, Brooklyn',
    budget: 9800,
    status: 'pending',
    message: 'Backyard party with a live band. Need a compact PA system and mood lighting.',
  },
  {
    customer_name: 'Fatima Al-Rashid',
    email: 'fatima.alrashid@gmail.com',
    phone: '+1 (713) 555-0139',
    event_type: 'Wedding',
    event_date: '+21',
    event_time: '16:30',
    duration: 6,
    guest_count: 250,
    location: 'The Houstonian, Houston',
    budget: 22000,
    status: 'pending',
    message: 'Traditional wedding with a full stage setup, photo booth lighting and confetti cannons.',
  },
  {
    customer_name: 'Daniel Okafor',
    email: 'd.okafor@nextventures.com',
    phone: '+1 (617) 555-0161',
    event_type: 'Corporate Event',
    event_date: '+11',
    event_time: '13:00',
    duration: 5,
    guest_count: 150,
    location: 'Seaport Hotel, Boston',
    budget: 12400,
    status: 'rejected',
    rejection_reason: 'Client requested dates conflict with existing bookings.',
    message: 'Team offsite. Need a podium mic setup, wireless lapel mics and an LED screen.',
  },
  {
    customer_name: 'Elena Petrova',
    email: 'elena.petrova@gmail.com',
    phone: '+1 (305) 555-0123',
    event_type: 'Festival',
    event_date: '+30',
    event_time: '12:00',
    duration: 10,
    guest_count: 800,
    location: 'Bayfront Park, Miami',
    budget: 45000,
    status: 'pending',
    message: 'Outdoor music festival. Two stages, full sound systems, generator support and perimeter lighting.',
  },
  {
    customer_name: 'Priya Sharma',
    email: 'priya.sharma@outlook.com',
    phone: '+1 (408) 555-0150',
    event_type: 'Birthday',
    event_date: '+2',
    event_time: '18:00',
    duration: 3,
    guest_count: 40,
    location: 'Community Hall, San Jose',
    budget: 3200,
    status: 'pending',
    message: 'Sweet sixteen celebration. Speakers, a karaoke mic and simple colorful lighting.',
  },
  {
    customer_name: 'Theo Andersson',
    email: 'theo.andersson@gmail.com',
    phone: '+1 (646) 555-0173',
    event_type: 'Private Party',
    event_date: '+5',
    event_time: '21:00',
    duration: 5,
    guest_count: 90,
    location: 'Loft Space, Manhattan',
    budget: 7500,
    status: 'accepted',
    quoted_amount: 7300,
    deposit_or_full: 'full',
    admin_notes: 'Full payment received. DJ + LED bar setup booked.',
    message: 'House party with DJ. Need a powerful speaker setup and LED dance floor accents.',
  },
  {
    customer_name: 'Nadia Haddad',
    email: 'nadia.haddad@gmail.com',
    phone: '+1 (312) 555-0148',
    event_type: 'Wedding',
    event_date: '+45',
    event_time: '17:30',
    duration: 7,
    guest_count: 200,
    location: 'The Drake Hotel, Chicago',
    budget: 19800,
    status: 'pending',
    message: 'Fall wedding. Ballroom lighting, ceremony sound and a full stage for the band.',
  },
  {
    customer_name: 'Owen Miller',
    email: 'owen.miller@gmail.com',
    phone: '+1 (720) 555-0189',
    event_type: 'Community Gathering',
    event_date: '+7',
    event_time: '10:00',
    duration: 6,
    guest_count: 500,
    location: 'Civic Center Park, Denver',
    budget: 15600,
    status: 'pending',
    message: 'Neighborhood block party. Outdoor PA system and stage for local performers.',
  },
  {
    customer_name: 'Grace Liu',
    email: 'grace.liu@outlook.com',
    phone: '+1 (510) 555-0107',
    event_type: 'Concert',
    event_date: '+18',
    event_time: '19:00',
    duration: 4,
    guest_count: 350,
    location: 'Fox Theater, Oakland',
    budget: 21000,
    status: 'pending',
    message: 'Indie band concert. Full concert lighting, line array system and stage monitoring.',
  },
  {
    customer_name: 'Hassan Ali',
    email: 'hassan.ali@gmail.com',
    phone: '+1 (469) 555-0166',
    event_type: 'Corporate Event',
    event_date: '+8',
    event_time: '08:30',
    duration: 7,
    guest_count: 90,
    location: 'Hilton Anatole, Dallas',
    budget: 8900,
    status: 'rejected',
    rejection_reason: 'Event outside our service area for this date.',
    message: 'Executive briefing. Podium, AV mixing, presentation screens and recording.',
  },
  {
    customer_name: 'Isabella Rossi',
    email: 'isabella.rossi@gmail.com',
    phone: '+1 (917) 555-0119',
    event_type: 'Birthday',
    event_date: '+4',
    event_time: '17:30',
    duration: 5,
    guest_count: 75,
    location: 'Garden Estate, New York',
    budget: 5100,
    status: 'pending',
    message: 'Garden party birthday. Acoustic setup with soft ambient lighting and string lights.',
  },
  {
    customer_name: 'Liam Murphy',
    email: 'liam.murphy@gmail.com',
    phone: '+1 (503) 555-0131',
    event_type: 'Private Party',
    event_date: '+1',
    event_time: '20:30',
    duration: 4,
    guest_count: 55,
    location: 'Riverfront Venue, Portland',
    budget: 4700,
    status: 'pending',
    message: 'Engagement party. DJ setup and disco ball lighting for the dance area.',
  },
  {
    customer_name: 'Maya Johnson',
    email: 'maya.johnson@gmail.com',
    phone: '+1 (404) 555-0155',
    event_type: 'Festival',
    event_date: '+60',
    event_time: '11:00',
    duration: 12,
    guest_count: 1200,
    location: 'Piedmont Park, Atlanta',
    budget: 62000,
    status: 'pending',
    message: 'Two-day food and music festival. Three stages, full production and power distribution.',
  },
  {
    customer_name: 'Noah Williams',
    email: 'noah.williams@outlook.com',
    phone: '+1 (214) 555-0170',
    event_type: 'Wedding',
    event_date: '+12',
    event_time: '16:00',
    duration: 6,
    guest_count: 140,
    location: 'Rosewood Mansion, Dallas',
    budget: 14900,
    status: 'accepted',
    quoted_amount: 14500,
    deposit_or_full: 'deposit',
    admin_notes: 'Deposit received. Ceremony + reception package confirmed.',
    message: 'Classic ballroom wedding with a live string quartet and subtle uplighting.',
  },
  {
    customer_name: 'Olivia Chen',
    email: 'olivia.chen@gmail.com',
    phone: '+1 (415) 555-0129',
    event_type: 'Corporate Event',
    event_date: '+16',
    event_time: '09:30',
    duration: 6,
    guest_count: 220,
    location: 'Moscone Center, San Francisco',
    budget: 17800,
    status: 'pending',
    message: 'Tech summit keynote. Large LED screen, stage lighting and broadcast-quality sound.',
  },
  {
    customer_name: 'Rahul Mehta',
    email: 'rahul.mehta@gmail.com',
    phone: '+1 (832) 555-0187',
    event_type: 'Wedding',
    event_date: '+25',
    event_time: '18:00',
    duration: 6,
    guest_count: 300,
    location: 'Marriott Marquis, Houston',
    budget: 24500,
    status: 'pending',
    message: 'Two-day Indian wedding. Stage, traditional lighting, and a large dance floor.',
  },
  {
    customer_name: 'Sara Mahmoud',
    email: 'sara.mahmoud@gmail.com',
    phone: '+1 (619) 555-0144',
    event_type: 'Birthday',
    event_date: '+10',
    event_time: '18:30',
    duration: 4,
    guest_count: 50,
    location: 'Sunset Cliffs Villa, San Diego',
    budget: 4300,
    status: 'pending',
    message: 'Small sunset birthday gathering. Speakers and warm ambient lighting.',
  },
  {
    customer_name: 'Tomas Alvarez',
    email: 'tomas.alvarez@outlook.com',
    phone: '+1 (512) 555-0163',
    event_type: 'Concert',
    event_date: '+35',
    event_time: '20:00',
    duration: 5,
    guest_count: 600,
    location: 'Emo\'s Austin',
    budget: 28500,
    status: 'pending',
    message: 'Live electronic music night. Heavy bass system, strobe lighting and a DJ booth.',
  },
  {
    customer_name: 'Yuki Tanaka',
    email: 'yuki.tanaka@gmail.com',
    phone: '+1 (213) 555-0112',
    event_type: 'Private Party',
    event_date: '+0',
    event_time: '20:00',
    duration: 5,
    guest_count: 100,
    location: 'Sky Lounge, Los Angeles',
    budget: 8200,
    status: 'pending',
    message: 'Product launch afterparty. DJ, LED wall backdrop and lounge lighting.',
  },
  {
    customer_name: 'Zara Khan',
    email: 'zara.khan@gmail.com',
    phone: '+1 (646) 555-0190',
    event_type: 'Wedding',
    event_date: '+20',
    event_time: '17:00',
    duration: 7,
    guest_count: 160,
    location: 'Central Park Boathouse, New York',
    budget: 17200,
    status: 'pending',
    message: 'Intimate park wedding. Acoustic sound and elegant string lighting.',
  },
]

function buildStatusHistory(quote, index) {
  const history = [
    {
      id: `h-${quote.id}-1`,
      quote_id: quote.id,
      from_status: null,
      to_status: 'pending',
      note: 'Quote request submitted',
      actor: quote.customer_name,
      created_at: quote.created_at,
    },
  ]
  if (quote.status === 'quote_sent') {
    history.push({
      id: `h-${quote.id}-2`,
      quote_id: quote.id,
      from_status: 'pending',
      to_status: 'quote_sent',
      note: quote.admin_notes || 'Quote sent to customer',
      actor: 'Admin',
      created_at: new Date(new Date(quote.created_at).getTime() + (index + 1) * 3600000).toISOString(),
    })
  }
  if (quote.status === 'accepted') {
    history.push({
      id: `h-${quote.id}-2`,
      quote_id: quote.id,
      from_status: 'pending',
      to_status: 'accepted',
      note: quote.admin_notes || 'Quote accepted',
      actor: 'Customer',
      created_at: new Date(new Date(quote.created_at).getTime() + (index + 1) * 3600000).toISOString(),
    })
  }
  if (quote.status === 'rejected') {
    history.push({
      id: `h-${quote.id}-2`,
      quote_id: quote.id,
      from_status: 'pending',
      to_status: 'rejected',
      note: quote.rejection_reason || 'Quote rejected',
      actor: 'Customer',
      created_at: new Date(new Date(quote.created_at).getTime() + (index + 1) * 3600000).toISOString(),
    })
  }
  return history
}

let quotes = null
let history = null

function buildQuotes() {
  return RAW_QUOTES.map((raw, index) => {
    const createdOffset = index % 6
    return {
      id: String(index + 1),
      reference_id: `WB-2026-${String(index + 1).padStart(4, '0')}`,
      ...raw,
      event_date: daysFromNow(Number(raw.event_date)),
      created_at: daysAgo(createdOffset === 0 ? 0.2 : createdOffset),
      updated_at: daysAgo(createdOffset === 0 ? 0.1 : createdOffset),
      quoted_amount: raw.quoted_amount ?? null,
      deposit_or_full: raw.deposit_or_full ?? null,
      admin_notes: raw.admin_notes ?? '',
      rejection_reason: raw.rejection_reason ?? '',
    }
  })
}

function ensureBuilt() {
  if (!quotes) {
    quotes = buildQuotes()
    history = quotes.flatMap((q, i) => buildStatusHistory(q, i))
  }
}

export function getAllMockQuotes() {
  ensureBuilt()
  return quotes
}

export function getMockQuote(id) {
  ensureBuilt()
  const target = String(id)
  return quotes.find((q) => String(q.id) === target) ?? null
}

export function updateMockQuote(id, patch) {
  ensureBuilt()
  const target = String(id)
  const index = quotes.findIndex((q) => String(q.id) === target)
  if (index === -1) return null
  const previousStatus = quotes[index].status
  const updated = { ...quotes[index], ...patch, updated_at: new Date().toISOString() }
  quotes[index] = updated
  history.push({
    id: `h-${id}-${history.length + 1}`,
    quote_id: target,
    from_status: previousStatus,
    to_status: patch.status,
    note: patch.admin_notes || patch.rejection_reason || '',
    actor: 'Admin',
    created_at: new Date().toISOString(),
  })
  return updated
}

export function createMockQuote(payload) {
  ensureBuilt()
  const nextId = String(quotes.length + 1)
  const created = {
    id: nextId,
    reference_id: `WB-2026-${String(quotes.length + 1).padStart(4, '0')}`,
    ...payload,
    status: 'pending',
    quoted_amount: null,
    deposit_or_full: null,
    admin_notes: '',
    rejection_reason: '',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }
  quotes.unshift(created)
  history.push({
    id: `h-${nextId}-1`,
    quote_id: nextId,
    from_status: null,
    to_status: 'pending',
    note: 'Quote request submitted',
    actor: payload.customer_name || 'Customer',
    created_at: created.created_at,
  })
  return created
}

export function getMockStatusHistory(quoteId) {
  ensureBuilt()
  return history
    .filter((h) => String(h.quote_id) === String(quoteId))
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
}

export function getMockQuoteStats() {
  ensureBuilt()
  const today = new Date().toISOString().slice(0, 10)
  return {
    total: quotes.length,
    pending: quotes.filter((q) => q.status === 'pending').length,
    accepted: quotes.filter((q) => q.status === 'accepted').length,
    rejected: quotes.filter((q) => q.status === 'rejected').length,
    today: quotes.filter((q) => q.created_at.slice(0, 10) === today).length,
  }
}

export function getMockActivity(limit = 8) {
  ensureBuilt()
  const activity = history
    .slice()
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    .map((entry) => {
      const quote = quotes.find((q) => String(q.id) === String(entry.quote_id))
      return {
        ...entry,
        reference_id: quote?.reference_id ?? entry.quote_id,
        customer_name: quote?.customer_name ?? '',
      }
    })
  return activity.slice(0, limit)
}

export function getMockUsers() {
  ensureBuilt()
  const byEmail = new Map()
  for (const q of quotes) {
    const entry = byEmail.get(q.email) ?? {
      id: `user-${q.email}`,
      email: q.email,
      full_name: q.customer_name,
      created_at: q.created_at,
      last_sign_in_at: q.updated_at,
      total_quotes: 0,
      pending_quotes: 0,
      accepted_quotes: 0,
      rejected_quotes: 0,
      is_admin: false,
    }
    entry.total_quotes += 1
    if (q.status === 'pending') entry.pending_quotes += 1
    if (q.status === 'accepted') entry.accepted_quotes += 1
    if (q.status === 'rejected') entry.rejected_quotes += 1
    byEmail.set(q.email, entry)
  }
  return [...byEmail.values()].sort(
    (a, b) => new Date(b.created_at) - new Date(a.created_at),
  )
}

export function getMockSettings() {
  return {
    business: {
      business_name: 'Whippybois Event Rentals',
      business_email: 'hello@whippybois.com',
      business_phone: '+1 (555) 010-0200',
      business_address: '1234 Market Street, San Francisco, CA 94103',
      business_website: 'https://whippybois.com',
      business_hours: 'Mon – Sat, 9:00 AM – 7:00 PM',
    },
    smtp: {
      smtp_host: '',
      smtp_port: '587',
      smtp_user: '',
      smtp_password: '',
      smtp_from_email: 'no-reply@whippybois.com',
      smtp_from_name: 'Whippybois Events',
      smtp_secure: true,
    },
    company: {
      company_name: 'Whippybois Entertainment LLC',
      company_tax_id: 'US-00-1234567',
      company_website: 'https://whippybois.com',
      company_phone: '+1 (555) 010-0200',
      company_email: 'billing@whippybois.com',
      company_address: '1234 Market Street, San Francisco, CA 94103',
      company_description:
        'Premium audio, lighting and staging for weddings, corporate events and festivals.',
    },
  }
}

export const mockAuthUser = {
  id: 'demo-admin',
  email: 'admin@whippybois.com',
  role: 'admin',
  name: 'Admin',
}
