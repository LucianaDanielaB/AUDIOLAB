import { Link } from 'react-router-dom'
import { useCarrito } from '../context/CarritoContext'

function CartWidget() {
  const { cartCount = 0 } = useCarrito()

  return (
    <Link
      to="/carrito"
      className={`cart-widget ${cartCount === 0 ? 'is-empty' : ''}`}
      aria-label={`Carrito de compras con ${cartCount} ${
        cartCount === 1 ? 'producto' : 'productos'
      }`}
    >
      <span className="cart-icon" aria-hidden="true">
        🛒
      </span>
      <span className="cart-count">{cartCount}</span>
    </Link>
  )
}

export default CartWidget