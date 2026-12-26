// The only file that reads or saves data, or calls /api/reply.
//
// Row Level Security in supabase/setup.sql makes sure users only ever get their own rows.
// Reviews and replies are never saved.
import { replyError, supabaseError } from './errors'
import { getPreview } from './preview'
import { supabase } from './supabase'

const REPLY_TIMEOUT = 60_000

// Waits for a Supabase call. Returns its data, or throws an error with a clear message.
async function run(call) {
  const { data, error } = await call
  if (error) throw supabaseError(error)
  return data
}

async function getSession() {
  const { session } = await run(supabase.auth.getSession())
  if (!session) throw replyError('login')
  return session
}

// Login

// Calls `onChange` with the user's id (null when logged out), now and whenever it changes.
// Returns a function that stops it.
export function watchSession(onChange) {
  const { data } = supabase.auth.onAuthStateChange((_event, session) => {
    onChange(session?.user.id ?? null)
  })
  return () => data.subscription.unsubscribe()
}

export async function signUp(email, password) {
  const { allowed } = await getAvailability()
  if (!allowed) throw replyError('country')
  const { session } = await run(
    supabase.auth.signUp({
      email: email.trim(),
      password,
      options: { emailRedirectTo: window.location.origin },
    }),
  )
  // Only happens if "Confirm email" is turned on in Supabase.
  if (!session) throw new Error('Check your email to confirm your account, then log in.')
}

export async function signIn(email, password) {
  await run(supabase.auth.signInWithPassword({ email: email.trim(), password }))
}

// "local" logs out this browser only. The default would log the user out everywhere, including
// the other apps that share this Supabase project.
export async function signOut() {
  await run(supabase.auth.signOut({ scope: 'local' }))
}

// Account

export async function getAccount() {
  const [age, business] = await Promise.all([
    run(supabase.from('reply_age_confirmations').select('user_id').maybeSingle()),
    run(supabase.from('reply_businesses').select('name, type, sign_off, contact').maybeSingle()),
  ])
  return {
    ageConfirmed: Boolean(age),
    business: business && {
      name: business.name,
      type: business.type,
      signOff: business.sign_off,
      contact: business.contact,
    },
  }
}

export async function confirmAge() {
  const { user } = await getSession()
  await run(
    supabase
      .from('reply_age_confirmations')
      .upsert({ user_id: user.id }, { onConflict: 'user_id', ignoreDuplicates: true }),
  )
}

export async function saveBusiness({ name, type, signOff, contact }) {
  const { user } = await getSession()
  await run(
    supabase.from('reply_businesses').upsert({
      user_id: user.id,
      name: name.trim(),
      type,
      sign_off: signOff.trim(),
      contact: contact.trim() || null,
    }),
  )
}

// Replies

// Calls the server function. Returns its answer, or throws an error with a code from errors.js.
async function post(path, options) {
  let response
  try {
    response = await fetch(path, {
      method: 'POST',
      signal: AbortSignal.timeout(REPLY_TIMEOUT),
      ...options,
    })
  } catch (error) {
    throw replyError(error.name === 'TimeoutError' ? 'unknown' : 'offline')
  }
  const answer = await response.json().catch(() => null)
  if (response.ok && answer) return answer
  throw replyError(answer?.code)
}

// Whether KindReply can be used in the visitor's country.
export async function getAvailability() {
  if (getPreview() === 'country') return { allowed: false }
  return post('/api/reply?check=country')
}

// Replies left today, and which limit was reached: 'user_limit', 'total_limit' or null.
export async function getToday() {
  const preview = getPreview()
  if (preview === 'user_limit') return { left: 0, limitReached: preview }
  const today = await run(supabase.rpc('reply_today'))
  return {
    left: today.left,
    limitReached: preview === 'total_limit' ? preview : today.limit_reached,
  }
}

// Returns the finished reply, or throws an error with a code from errors.js.
export async function createReply({ review, stars, tone }) {
  const preview = getPreview()
  if (preview === 'writing') return new Promise(() => {}) // never finishes, so it can be looked at
  if (preview !== 'normal') throw replyError(preview)

  const { access_token } = await getSession()
  const { reply } = await post('/api/reply', {
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${access_token}` },
    body: JSON.stringify({ review, stars, tone }),
  })
  return reply
}
