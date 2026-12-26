// Friendly messages for everything that can stop a reply. api.js throws replyError(code), and
// /api/reply sends the same codes.
import { DAILY_REPLIES } from '../utils/limits'

export const MESSAGES = {
  user_limit: {
    title: 'You’ve reached your daily limit',
    text: `You’ve used all ${DAILY_REPLIES} of your replies for today. You can write more after midnight, Toronto time.`,
  },
  total_limit: {
    title: 'KindReply is full for today',
    text: 'All businesses together have used today’s replies, so new ones are paused, even if you have some left. Please come back after midnight, Toronto time.',
  },
  ai_busy: {
    title: 'The AI is busy',
    text: 'We couldn’t write your reply just now. Wait a minute, then try again. Each try counts towards your daily replies.',
  },
  offline: {
    title: 'No connection',
    text: 'We can’t reach KindReply. Check your internet connection and try again.',
  },
  country: {
    title: 'Not available in your country',
    text: 'KindReply can’t be used in the European Economic Area, the UK or Switzerland, or when we can’t tell which country you’re in.',
  },
  login: {
    title: 'Please log in again',
    text: 'Your login has expired. Log out, then log in again.',
  },
  age: {
    title: 'Confirm your age first',
    text: 'You must confirm that you are 18 or older. Refresh the page to continue.',
  },
  business: {
    title: 'Add your business details first',
    text: 'We need your business details to write a reply. Refresh the page to continue.',
  },
  input: {
    title: 'Check the review',
    text: 'Paste the review, pick the star rating and a tone, then try again.',
  },
  unknown: {
    title: 'Something went wrong',
    text: 'Please try again in a moment.',
  },
}

export function replyError(code) {
  const known = MESSAGES[code] ? code : 'unknown'
  return Object.assign(new Error(MESSAGES[known].text), { code: known })
}

// The code of any error, so screens always have a message to show.
export function errorCode(error) {
  return MESSAGES[error?.code] ? error.code : 'unknown'
}

// Supabase errors, mostly from logging in and signing up.
const SUPABASE_MESSAGES = {
  invalid_credentials: 'Wrong email or password.',
  email_not_confirmed: 'Confirm your email first. Check your inbox for the link.',
  user_already_exists: 'There is already an account with this email. Log in instead.',
  email_exists: 'There is already an account with this email. Log in instead.',
  email_address_invalid: 'Enter a valid email address.',
  validation_failed: 'Enter a valid email address and password.',
  over_request_rate_limit: 'Too many tries. Wait a few minutes and try again.',
  over_email_send_rate_limit: 'Too many tries. Wait a few minutes and try again.',
  '23514': 'Some details aren’t valid. Check them and try again.',
}

export function supabaseError(error) {
  if (['42501', 'PGRST301', 'PGRST303'].includes(error.code)) return replyError('login')
  // The message from Supabase says what the password is missing.
  if (error.code === 'weak_password') return new Error(error.message)
  if (SUPABASE_MESSAGES[error.code]) return new Error(SUPABASE_MESSAGES[error.code])
  if (/failed to fetch|load failed|networkerror/i.test(error.message)) return replyError('offline')
  return replyError('unknown')
}
