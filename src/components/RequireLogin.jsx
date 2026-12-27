import { Fragment } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import WelcomePage from '../pages/WelcomePage'
import { useSession } from '../utils/useSession'
import Loading from './Loading'

// Logged-out visitors get the welcome page at "/", and the login screen everywhere else.
export default function RequireLogin() {
  const { pathname } = useLocation()
  const userId = useSession()
  // Still checking: never show the welcome page yet, or logged-in users would see it flash.
  if (userId === undefined) return <Loading />
  if (!userId) return pathname === '/' ? <WelcomePage /> : <Navigate to="/login" replace />
  // The key reloads every screen if a different user logs in.
  return (
    <Fragment key={userId}>
      <Outlet />
    </Fragment>
  )
}
