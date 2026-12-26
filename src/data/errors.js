// Friendly messages for everything that can stop a reply. api.js throws replyError(code).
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
  unknown: {
    title: 'Something went wrong',
    text: 'Please try again in a moment.',
  },
}

export function replyError(code) {
  return Object.assign(new Error(MESSAGES[code].text), { code })
}

// The code of any error, so screens always have a message to show.
export function errorCode(error) {
  return MESSAGES[error?.code] ? error.code : 'unknown'
}
