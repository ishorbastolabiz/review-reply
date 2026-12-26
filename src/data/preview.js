// Development only: lets PreviewBar show each state without using up real replies.
// In the production build the preview is always 'normal'.
const PREVIEW_KEY = 'kindreply-preview'

export const PREVIEWS = [
  { value: 'normal', label: 'Normal (real replies)' },
  { value: 'writing', label: 'Writing' },
  { value: 'user_limit', label: 'Your daily limit reached' },
  { value: 'total_limit', label: 'Total daily limit reached' },
  { value: 'ai_busy', label: 'AI busy' },
  { value: 'offline', label: 'No connection' },
  { value: 'country', label: 'Not available in your country' },
]

export function getPreview() {
  if (!import.meta.env.DEV) return 'normal'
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
