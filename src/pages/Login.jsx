import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const ADMIN_EMAIL = 'admin@gmail.com'

function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    const cleanEmail = email.trim()

    if (!cleanEmail || !password.trim()) {
      setError('Completá tu correo y contraseña.')
      return
    }

    try {
      setSubmitting(true)
      const cred = await login(cleanEmail, password)
      const isAdminUser =
        cred?.user?.email?.trim().toLowerCase() === ADMIN_EMAIL.toLowerCase()

      navigate(isAdminUser ? '/gestion' : '/productos')
    } catch (err) {
      if (err?.code === 'auth/configuration-not-found') {
        setError('Falta activar Authentication en Firebase Console.')
      } else {
        setError('Correo o contraseña incorrectos.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="auth-page">
      <h2>Iniciar sesión</h2>

      {error && <p className="auth-error">{error}</p>}

      <form onSubmit={handleSubmit} className="auth-form">
        <div className="form-group">
          <label htmlFor="login-email">Correo electrónico</label>
          <input
            id="login-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="admin@gmail.com"
          />
        </div>

        <div className="form-group">
          <label htmlFor="login-password">Contraseña</label>
          <input
            id="login-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
          />
        </div>

        <button type="submit" disabled={submitting} className="add-button">
          {submitting ? 'Ingresando...' : 'Ingresar'}
        </button>
      </form>

      <p className="auth-switch">
        ¿No tenés cuenta? <Link to="/registro">Registrate acá</Link>
      </p>
    </section>
  )
}

export default Login