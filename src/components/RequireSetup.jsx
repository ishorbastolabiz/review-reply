import { useCallback, useEffect, useState } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { getAccount } from '../data/api'
import { errorCode } from '../data/errors'
import Loading from './Loading'
import Notice from './Notice'

// Sends people to the first step they haven't finished: 18+, then business details.
export default function RequireSetup() {
  const { pathname } = useLocation()
  const [account, setAccount] = useState(null)
  const [problem, setProblem] = useState(null)

  const reload = useCallback(
    () => getAccount().then(setAccount, (error) => setProblem(errorCode(error))),
    [],
  )
  useEffect(() => {
    reload()
  }, [reload])

  if (problem) return <Notice code={problem} />
  if (!account) return <Loading />

  if (!account.ageConfirmed) {
    if (pathname !== '/confirm-age') return <Navigate to="/confirm-age" replace />
  } else if (!account.business) {
    if (pathname !== '/business') return <Navigate to="/business" replace />
  } else if (pathname === '/confirm-age') {
    return <Navigate to="/" replace />
  }
  return <Outlet context={{ account, reload }} />
}
