import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import AuthCard from '../components/AuthCard'
import Brand from '../components/Brand'
import Loading from '../components/Loading'
import Notice from '../components/Notice'
import { getAvailability, signUp } from '../data/api'
import { errorCode } from '../data/errors'
import { useSession } from '../utils/useSession'

export default function SignUpPage() {
  const userId = useSession()
  const [checked, setChecked] = useState(false)
  const [problem, setProblem] = useState(null)

  // Sign-up stays hidden unless we know the country is allowed.
  useEffect(() => {
    getAvailability()
      .then(({ allowed }) => setProblem(allowed ? null : 'country'))
      .catch((error) => setProblem(errorCode(error)))
      .finally(() => setChecked(true))
  }, [])

  if (userId) return <Navigate to="/" replace />

  if (!checked || problem) {
    return (
      <main className="login">
        <div className="panel">
          <p className="brand">
            <Brand />
          </p>
          {checked ? <Notice code={problem} /> : <Loading />}
          <p className="muted">
            Already have an account? <Link to="/login">Log in</Link>
          </p>
        </div>
      </main>
    )
  }

  return (
    <AuthCard
      title="Create your account"
      intro="For owners of small local businesses."
      button="Sign up"
      newPassword
      onSubmit={signUp}
    >
      Already have an account? <Link to="/login">Log in</Link>
    </AuthCard>
  )
}
