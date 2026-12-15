import { NextRequest, NextResponse } from 'next/server'
import { createClient as createSupabaseClient } from '@supabase/supabase-js'

const allowedBackgrounds = new Set(['rust', 'typescript', 'python', 'mobile', 'go', 'other'])

export async function POST(request: NextRequest) {
  const body: unknown = await request.json().catch(() => null)
  if (!body || typeof body !== 'object') {
    return NextResponse.json({ error: 'Submit a valid application form.' }, { status: 400 })
  }

  const value = body as Record<string, unknown>
  const name = typeof value.name === 'string' ? value.name.trim() : ''
  const email = typeof value.email === 'string' ? value.email.trim().toLowerCase() : ''
  const github = typeof value.github === 'string' ? value.github.trim() : ''
  const country = typeof value.country === 'string' ? value.country.trim() : ''
  const motivation = typeof value.motivation === 'string' ? value.motivation.trim() : ''
  const cohortId = typeof value.cohortId === 'string' ? value.cohortId : ''

  if (name.length < 2 || name.length > 100) return NextResponse.json({ error: 'Your name must be between 2 and 100 characters.' }, { status: 400 })
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return NextResponse.json({ error: 'Enter a valid email address.' }, { status: 400 })
  if (github.length > 100 || country.length > 100) return NextResponse.json({ error: 'GitHub and country fields must be 100 characters or fewer.' }, { status: 400 })
  if (typeof value.background !== 'string' || !allowedBackgrounds.has(value.background)) return NextResponse.json({ error: 'Select a listed primary language.' }, { status: 400 })
  if (motivation.length > 2000) return NextResponse.json({ error: 'Motivation must be 2,000 characters or fewer.' }, { status: 400 })
  if (!cohortId || cohortId.length > 100) return NextResponse.json({ error: 'Choose an available cohort.' }, { status: 400 })

  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!serviceKey) return NextResponse.json({ error: 'Application submissions are temporarily unavailable.' }, { status: 503 })
  const client = createSupabaseClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  })
  const { error } = await client.rpc('submit_public_application', {
    p_name: name,
    p_email: email,
    p_github: github || null,
    p_country: country || null,
    p_background: value.background,
    p_motivation: motivation,
    p_cohort_id: cohortId,
    p_ip: request.headers.get('x-real-ip') ?? request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown',
  })

  if (error?.message.includes('application_exists')) return NextResponse.json({ error: 'An application already exists for this email. Sign in with that email to check its status.' }, { status: 409 })
  if (error?.message.includes('rate_limited')) return NextResponse.json({ error: 'Too many applications were submitted from this network. Please try again later.' }, { status: 429 })
  if (error?.message.includes('cohort_unavailable')) return NextResponse.json({ error: 'That cohort is no longer accepting applications. Refresh the page and choose an open cohort.' }, { status: 409 })
  if (error) return NextResponse.json({ error: 'We could not submit your application. Please try again later.' }, { status: 500 })

  return NextResponse.json({ ok: true })
}
