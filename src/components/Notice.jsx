import { MESSAGES } from '../data/errors'

// The friendly message for an error code from errors.js.
export default function Notice({ code }) {
  const { title, text } = MESSAGES[code]
  return (
    <div className="notice" role="alert">
      <strong>{title}</strong>
      <p>{text}</p>
    </div>
  )
}
