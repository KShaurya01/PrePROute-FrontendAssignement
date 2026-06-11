import { useEffect } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { useAuthStore } from './store/authStore'
import { ProtectedRoute } from './components/ProtectedRoute'
import { AppLayout } from './components/layout/AppLayout'
import { LoginPage } from './pages/LoginPage'
import { DashboardPage } from './pages/DashboardPage'
import { CreateTestPage } from './pages/CreateTestPage'
import { AddQuestionsPage } from './pages/AddQuestionsPage'
import { PreviewPage } from './pages/PreviewPage'
import { TestTrackingPage } from './pages/TestTrackingPage'
import { GuidePage } from './pages/GuidePage'

export default function App() {
  const { token, hydrate } = useAuthStore()

  useEffect(() => {
    hydrate()
  }, [hydrate])

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/login"
          element={token ? <Navigate to="/" replace /> : <LoginPage />}
        />
        <Route
          element={
            <ProtectedRoute>
              <AppLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<DashboardPage />} />
          <Route path="tracking" element={<TestTrackingPage />} />
          <Route path="guide" element={<GuidePage />} />
          <Route path="tests/new" element={<CreateTestPage />} />
          <Route path="tests/:id/edit" element={<CreateTestPage />} />
          <Route path="tests/:id/questions" element={<AddQuestionsPage />} />
          <Route path="tests/:id/preview" element={<PreviewPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
