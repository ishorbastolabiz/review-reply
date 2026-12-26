import { useState } from 'react'
import Brand from './Brand'
import Field from './Field'

// The email and password form shared by the log in and sign up pages.
export default function AuthCard({ title, intro, button, newPassword, onSubmit, children }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(event) {
    event.preventDefault()
    setError('')
    setBusy(true)
    try {
      await onSubmit(email, password)
    } catch (problem) {
      setError(problem.message)
      setBusy(false)
    }
  }

  return (
    <main className="login">
      <form className="panel" onSubmit={submit}>
        <p className="brand">
          <Brand />
        </p>
        <h1>{title}</h1>
        <p className="muted">{intro}</p>
        <Field label="Email">
          <input
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </Field>
        <Field label="Password">
          <input
            type="password"
            autoComplete={newPassword ? 'new-password' : 'current-password'}
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </Field>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="button button-primary" disabled={busy}>
          {busy ? 'Please wait…' : button}
        </button>
        <p className="muted">{children}</p>
      </form>
    </main>
  )
}
