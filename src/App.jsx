import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import PreviewBar from './components/PreviewBar'
import RequireLogin from './components/RequireLogin'
import RequireSetup from './components/RequireSetup'
import BusinessPage from './pages/BusinessPage'
import ConfirmAgePage from './pages/ConfirmAgePage'
import LoginPage from './pages/LoginPage'
import SignUpPage from './pages/SignUpPage'
import WriteReplyPage from './pages/WriteReplyPage'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignUpPage />} />
        <Route element={<RequireLogin />}>
          <Route element={<RequireSetup />}>
            <Route element={<Layout />}>
              <Route path="/" element={<WriteReplyPage />} />
              <Route path="/confirm-age" element={<ConfirmAgePage />} />
              <Route path="/business" element={<BusinessPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Route>
        </Route>
      </Routes>
      {import.meta.env.DEV && <PreviewBar />}
    </BrowserRouter>
  )
}
