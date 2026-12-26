import { signOut } from '../data/api'
import { getPreview, PREVIEWS, setPreview } from '../data/preview'

// Development only: App.jsx leaves this out of the production build.
export default function PreviewBar() {
  function choose(event) {
    setPreview(event.target.value)
    window.location.reload()
  }

  async function restart() {
    setPreview('normal')
    await signOut()
    window.location.assign('/login')
  }

  return (
    <aside className="preview-bar" aria-label="Development preview">
      <label>
        Preview{' '}
        <select value={getPreview()} onChange={choose}>
          {PREVIEWS.map(({ value, label }) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <button type="button" onClick={restart}>
        Log out and reset
      </button>
    </aside>
  )
}
