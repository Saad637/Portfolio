import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import { MotionConfig } from 'framer-motion'
import HomePage from './pages/HomePage'
import NotFoundPage from './pages/NotFoundPage'

// The dashboard is loaded only when someone opens /admin, so visitors never
// download its code (faster first load for the public site).
const AdminPage = lazy(() => import('./pages/AdminPage'))

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route
          path="/admin"
          element={
            <Suspense fallback={<div className="flex min-h-screen items-center justify-center text-muted">Loading dashboard…</div>}>
              <AdminPage />
            </Suspense>
          }
        />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </MotionConfig>
  )
}
