// The only file that reads or saves data.
//
// EVERYTHING IN HERE IS FAKE FOR NOW. Supabase and /api/reply will replace the insides of these
// functions later. Keep their names and results the same, so the screens don't have to change.
import { DAILY_REPLIES } from '../utils/limits'
import { replyError } from './errors'

const ACCOUNT_KEY = 'kindreply-fake-account'
const PREVIEW_KEY = 'kindreply-preview'

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

// Fake account, kept in this browser tab only. Passwords, reviews and replies are never kept.

let account = JSON.parse(sessionStorage.getItem(ACCOUNT_KEY))
const sessionWatchers = new Set()

function saveAccount(next) {
  account = next
  if (next) sessionStorage.setItem(ACCOUNT_KEY, JSON.stringify(next))
  else sessionStorage.removeItem(ACCOUNT_KEY)
}

function tellWatchers() {
  sessionWatchers.forEach((tell) => tell(account?.id ?? null))
}

async function startSession() {
  await wait(300)
  saveAccount({ id: crypto.randomUUID(), ageConfirmed: false, business: null, used: 0 })
  tellWatchers()
}

// Calls `onChange` with the user's id, or null when logged out. Returns a function that stops it.
export function watchSession(onChange) {
  sessionWatchers.add(onChange)
  onChange(account?.id ?? null)
  return () => sessionWatchers.delete(onChange)
}

export async function signUp() {
  if (getPreview() === 'country') throw replyError('country')
  await startSession()
}

export async function signIn() {
  await startSession()
}

export async function signOut() {
  saveAccount(null)
  tellWatchers()
}

export async function getAccount() {
  return { ageConfirmed: account.ageConfirmed, business: account.business }
}

export async function confirmAge() {
  await wait(300)
  saveAccount({ ...account, ageConfirmed: true })
}

export async function saveBusiness({ name, type, signOff, contact }) {
  await wait(300)
  const business = {
    name: name.trim(),
    type,
    signOff: signOff.trim(),
    contact: contact.trim() || null,
  }
  saveAccount({ ...account, business })
}

// Whether KindReply can be used in the visitor's country.
export async function getAvailability() {
  return { allowed: getPreview() !== 'country' }
}

// Replies left today, and which limit was reached: 'user_limit', 'total_limit' or null.
export async function getToday() {
  const preview = getPreview()
  const left = preview === 'user_limit' ? 0 : Math.max(0, DAILY_REPLIES - account.used)
  if (left === 0) return { left, limitReached: 'user_limit' }
  return { left, limitReached: preview === 'total_limit' ? 'total_limit' : null }
}

// Returns the finished reply, or throws an error with a code from errors.js.
export async function createReply({ stars, tone }) {
  const preview = getPreview()
  if (preview === 'writing') return new Promise(() => {}) // never finishes, so it can be looked at
  if (preview === 'country') throw replyError('country')
  await wait(1000)
  if (preview === 'offline') throw replyError('offline')

  const { limitReached } = await getToday()
  if (limitReached) throw replyError(limitReached)
  saveAccount({ ...account, used: account.used + 1 }) // failed AI calls count too
  if (preview === 'ai_busy') throw replyError('ai_busy')

  return fakeReply(stars, tone, account.business)
}

// Fake replies: an opening for each rating, a middle for each tone, and two endings so that
// "Try again" gives something different. Always in English.

const OPENINGS = {
  1: 'Thank you for telling us about your visit.',
  2: 'Thank you for taking the time to share your feedback.',
  3: 'Thank you for your honest review.',
  4: 'Thank you for the great review.',
  5: 'Thank you so much for the wonderful five-star review!',
}

const MIDDLES = {
  bad: {
    Friendly:
      'We’re really sorry things didn’t go the way you hoped. That’s not how we want anyone to feel after choosing NAME, and we’d love the chance to hear more from you.',
    Professional:
      'We apologise that your experience with NAME did not meet your expectations. We take your comments seriously and would like to understand what happened in more detail.',
    Apologetic:
      'We are truly sorry. You trusted NAME and we let you down, and we understand how frustrating that must have been. Your experience matters to us, and we want to listen.',
  },
  middle: {
    Friendly:
      'It’s good to know what worked for you and what didn’t. Hearing about the things that weren’t quite right really helps all of us at NAME.',
    Professional:
      'We appreciate your balanced comments and have noted the points you raised. Feedback like yours helps NAME understand where customers would like to see improvement.',
    Apologetic:
      'We’re sorry about the problem you mentioned, and we understand why it affected your visit. We appreciate you giving NAME a fair and thoughtful review all the same.',
  },
  good: {
    Friendly:
      'You’ve made our day! It means a lot to everyone at NAME that you took a moment to share this, and we’re so happy you chose us.',
    Professional:
      'We are delighted that you had a positive experience with NAME. We value your support, and we appreciate you taking the time to recommend us to others.',
    Apologetic:
      'We’re grateful for your kindness, and we never take it for granted. Everyone at NAME appreciates you choosing us and taking the time to write such thoughtful words.',
  },
}

const ENDINGS = {
  bad: [
    'When you have a moment, CONTACT so we can talk about it properly.',
    'We would like to speak with you about this, so CONTACT whenever it suits you.',
  ],
  middle: [
    'We hope to welcome you back soon and give you an even better experience.',
    'Thank you again for your comments. We hope to see you again soon.',
  ],
  good: [
    'We look forward to seeing you again soon.',
    'Thanks again for your support. We can’t wait to welcome you back!',
  ],
}

let endingNumber = 0

function fakeReply(stars, tone, business) {
  const group = stars <= 2 ? 'bad' : stars === 3 ? 'middle' : 'good'
  const ending = ENDINGS[group][endingNumber++ % 2]
  const contact = business.contact
    ? `please contact us directly at ${business.contact}`
    : 'please contact us directly'
  // Functions as replacements, so a "$" in the owner's own details is left alone.
  const middle = MIDDLES[group][tone].replace('NAME', () => business.name)
  return `${OPENINGS[stars]} ${middle}\n\n${ending.replace('CONTACT', () => contact)}\n\n${business.signOff}`
}

// Preview states, used by PreviewBar while developing. Remove with the fake data.

export const PREVIEWS = [
  { value: 'normal', label: 'Normal' },
  { value: 'writing', label: 'Writing' },
  { value: 'user_limit', label: 'Your daily limit reached' },
  { value: 'total_limit', label: 'Total daily limit reached' },
  { value: 'ai_busy', label: 'AI busy' },
  { value: 'offline', label: 'No connection' },
  { value: 'country', label: 'Not available in your country' },
]

export function getPreview() {
  return sessionStorage.getItem(PREVIEW_KEY) ?? 'normal'
}

export function setPreview(value) {
  sessionStorage.setItem(PREVIEW_KEY, value)
}

// What the reply side shows when the page opens, so a preview is visible straight away.
export function getStartingState() {
  const preview = getPreview()
  return {
    writing: preview === 'writing',
    problem: ['ai_busy', 'offline'].includes(preview) ? preview : null,
  }
}

export function startOver() {
  sessionStorage.removeItem(ACCOUNT_KEY)
  sessionStorage.removeItem(PREVIEW_KEY)
}
