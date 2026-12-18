import { Navigate, Route, Routes } from 'react-router'
import ProtectedRoute from './components/ProtectedRoute'
import PublicOnlyRoute from './components/PublicOnlyRoute'
import RoleRoute from './components/RoleRoute'
import DashboardPage from './pages/DashboardPage'
import LoginPage from './pages/LoginPage'
import NotAllowedPage from './pages/NotAllowedPage'
import NotFoundPage from './pages/NotFoundPage'
import RegisterPage from './pages/RegisterPage'
import RequestDetailPage from './pages/RequestDetailPage'
import RequestNewPage from './pages/RequestNewPage'
import RequestsPage from './pages/RequestsPage'
import { useAuth } from './context/useAuth'

function HomeRedirect() {
  const { status } = useAuth()
  if (status === 'loading') return <p className="loading">Checking session...</p>
  return <Navigate to={status === 'authenticated' ? '/dashboard' : '/login'} replace />
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomeRedirect />} />
      <Route path="/register" element={<PublicOnlyRoute><RegisterPage /></PublicOnlyRoute>} />
      <Route path="/login" element={<PublicOnlyRoute><LoginPage /></PublicOnlyRoute>} />
      <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
      <Route path="/requests" element={<ProtectedRoute><RequestsPage /></ProtectedRoute>} />
      <Route
        path="/requests/new"
        element={
          <ProtectedRoute>
            <RoleRoute role="USER"><RequestNewPage /></RoleRoute>
          </ProtectedRoute>
        }
      />
      <Route path="/requests/:id" element={<ProtectedRoute><RequestDetailPage /></ProtectedRoute>} />
      <Route path="/not-allowed" element={<ProtectedRoute><NotAllowedPage /></ProtectedRoute>} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
