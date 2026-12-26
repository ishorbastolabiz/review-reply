import { useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { confirmAge } from '../data/api'

export default function ConfirmAgePage() {
  const { reload } = useOutletContext()
  const [checked, setChecked] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(event) {
    event.preventDefault()
    setError('')
    setBusy(true)
    try {
      await confirmAge()
      await reload() // RequireSetup then moves on to the next step
    } catch (problem) {
      setError(problem.message)
      setBusy(false)
    }
  }

  return (
    <form className="panel panel-form stack" onSubmit={submit}>
      <h1>Confirm your age</h1>
      <p className="muted">You must be 18 or older to use KindReply. We only ask this once.</p>
      <label className="checkbox">
        <input
          type="checkbox"
          required
          checked={checked}
          onChange={(e) => setChecked(e.target.checked)}
        />
        I am 18 or older
      </label>
      {error && <p className="error" role="alert">{error}</p>}
      <div className="form-actions">
        <button className="button button-primary" disabled={busy || !checked}>
          {busy ? 'Please wait…' : 'Continue'}
        </button>
      </div>
    </form>
  )
}
