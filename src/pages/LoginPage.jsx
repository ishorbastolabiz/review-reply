import { Link, Navigate } from 'react-router-dom'
import AuthCard from '../components/AuthCard'
import { signIn } from '../data/api'
import { useSession } from '../utils/useSession'

export default function LoginPage() {
  const userId = useSession()
  if (userId) return <Navigate to="/" replace />

  return (
    <AuthCard
      title="Log in"
      intro="Answer your customer reviews quickly and politely."
      button="Log in"
      onSubmit={signIn}
    >
      New here? <Link to="/signup">Create an account</Link>
    </AuthCard>
  )
}
