import { useState } from 'react'
import { Link, NavLink, Outlet, useOutletContext } from 'react-router-dom'
import { signOut } from '../data/api'
import Brand from './Brand'

export default function Layout() {
  const context = useOutletContext()
  const [error, setError] = useState('')
  const isSetUp = context.account.ageConfirmed && context.account.business

  async function handleSignOut() {
    setError('')
    try {
      await signOut() // RequireLogin then shows the welcome page or the login screen
    } catch (problem) {
      setError(problem.message)
    }
  }

  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <Link to="/" className="brand">
            <Brand />
          </Link>
          {isSetUp && (
            <nav className="nav">
              <NavLink to="/" end>
                Write a reply
              </NavLink>
              <NavLink to="/business">Business details</NavLink>
            </nav>
          )}
          <button type="button" className="link-button log-out" onClick={handleSignOut}>
            Log out
          </button>
        </div>
      </header>
      <main className="page">
        {error && <p className="error" role="alert">{error}</p>}
        <Outlet context={context} />
      </main>
    </>
  )
}
