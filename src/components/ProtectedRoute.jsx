import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function ProtectedRoute({ children = null, requireAdmin = false }) {
  const { user, loading, isAdmin } = useAuth()

  if (loading) {
    return <p className="status-message">Verificando sesión...</p>
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  if (requireAdmin && !isAdmin) {
    return <Navigate to="/productos" replace />
  }

  return children
}

export default ProtectedRoute