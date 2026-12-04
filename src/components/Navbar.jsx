import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import CartWidget from './CartWidget'

function Navbar() {
  const { user, isAdmin, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    try {
      await logout()
      navigate('/login')
    } catch {
      navigate('/login')
    }
  }

  return (
    <nav className="main-nav">
      <div className="nav-content">
        <ul>
          <li>
            <Link to="/">
              Inicio
            </Link>
          </li>

          <li>
            <Link to="/productos">
              Productos
            </Link>
          </li>

          <li>
            <Link to="/carrito">
              Carrito
            </Link>
          </li>

          {isAdmin && (
            <li>
              <Link to="/gestion">
                Gestión
              </Link>
            </li>
          )}

          {user ? (
            <li>
              <button
                type="button"
                onClick={handleLogout}
                className="nav-logout-button"
              >
                Cerrar sesión
              </button>
            </li>
          ) : (
            <li>
              <Link to="/login">
                Ingresar
              </Link>
            </li>
          )}
        </ul>

        <CartWidget />
      </div>
    </nav>
  )
}

export default Navbar