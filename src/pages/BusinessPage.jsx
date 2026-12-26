import { useState } from 'react'
import { useNavigate, useOutletContext } from 'react-router-dom'
import Field from '../components/Field'
import { saveBusiness } from '../data/api'
import { BUSINESS_TYPES } from '../utils/businessTypes'

export default function BusinessPage() {
  const { account, reload } = useOutletContext()
  const navigate = useNavigate()
  const saved = account.business
  const [form, setForm] = useState({
    name: saved?.name ?? '',
    type: saved?.type ?? '',
    signOff: saved?.signOff ?? '',
    contact: saved?.contact ?? '',
  })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const change = (field) => (event) => setForm({ ...form, [field]: event.target.value })

  async function submit(event) {
    event.preventDefault()
    if (!form.name.trim() || !form.signOff.trim()) {
      setError('Fill in your business name and sign-off name.')
      return
    }
    setError('')
    setBusy(true)
    try {
      await saveBusiness(form)
      await reload()
      navigate('/')
    } catch (problem) {
      setError(problem.message)
      setBusy(false)
    }
  }

  return (
    <form className="panel panel-form stack" onSubmit={submit}>
      <h1>{saved ? 'Business details' : 'Tell us about your business'}</h1>
      <p className="muted">We use these details in every reply. You can change them at any time.</p>
      <div className="form-grid">
        <Field label="Business name">
          <input required maxLength="80" value={form.name} onChange={change('name')} />
        </Field>
        <Field label="Business type">
          <select required value={form.type} onChange={change('type')}>
            <option value="" disabled>
              Choose one
            </option>
            {BUSINESS_TYPES.map((type) => (
              <option key={type}>{type}</option>
            ))}
          </select>
        </Field>
        <Field label="Sign-off name" hint="Added at the end of every reply, like “Maria” or “The Corner Cafe team”.">
          <input required maxLength="80" value={form.signOff} onChange={change('signOff')} />
        </Field>
        <Field
          label="Contact details for unhappy customers (optional)"
          hint="A phone number or email. It appears in your public replies to 1 and 2 star reviews."
        >
          <input maxLength="120" value={form.contact} onChange={change('contact')} />
        </Field>
      </div>
      {error && <p className="error" role="alert">{error}</p>}
      <div className="form-actions">
        <button className="button button-primary" disabled={busy}>
          {busy ? 'Saving…' : saved ? 'Save' : 'Save and continue'}
        </button>
      </div>
    </form>
  )
}
