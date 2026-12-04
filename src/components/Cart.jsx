import { Link } from 'react-router-dom'
import { useCarrito } from '../context/CarritoContext'

const CATEGORY_LABELS = {
  auriculares: 'Auriculares',
  microfonos: 'Micrófonos',
  interfaces: 'Interfaces',
  monitores: 'Monitores',
  accesorios: 'Accesorios',
  otros: 'Otros',
}

function formatTitle(text = '') {
  const clean = String(text).trim()
  if (!clean) return ''
  return clean.charAt(0).toUpperCase() + clean.slice(1)
}

function formatCategory(category = '') {
  const clean = String(category).trim()
  if (!clean) return ''

  const normalizedKey = clean
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')

  if (CATEGORY_LABELS[normalizedKey]) {
    return CATEGORY_LABELS[normalizedKey]
  }

  return formatTitle(clean)
}

function resolveImageSrc(image = '') {
  const clean = String(image).trim()
  if (!clean) return '/images/placeholder.png'
  if (
    clean.startsWith('http://') ||
    clean.startsWith('https://') ||
    clean.startsWith('/')
  ) {
    return clean
  }
  return `/images/${clean}`
}

function Cart() {
  const {
    cart,
    removeItem,
    increaseQuantity,
    decreaseQuantity,
    clearCart,
    cartCount,
    totalPrice,
  } = useCarrito()

  return (
    <section className="cart-page">

      <div className="cart-header">
        <p className="cart-label">
          TU COMPRA
        </p>

        <h2>Carrito</h2>

        <p className="cart-introduction">
          Revisá tus productos antes de finalizar la compra.
        </p>
      </div>

      {cart.length === 0 ? (
        <div className="empty-cart">
          <div className="empty-cart-icon">
            🛒
          </div>

          <h3>Tu carrito está vacío</h3>

          <p>
            Todavía no agregaste ningún producto.
          </p>

          <Link to="/productos" className="detail-button">
            Ver productos
          </Link>
        </div>
      ) : (
        <div className="cart-layout">

          <div className="cart-products">

            {cart.map((product) => {
              const title = formatTitle(product.nombre || product.name)
              const category = formatCategory(
                product.categoria || product.category
              )
              const imageSrc = resolveImageSrc(
                product.imagen || product.image
              )
              const price = Number(product.precio ?? product.price ?? 0)
              const reachedMaxStock =
                typeof product.stock === 'number' &&
                product.quantity >= product.stock

              return (
                <article
                  key={product.id}
                  className="cart-product"
                >

                  <div className="cart-product-image">
                    <img
                      src={imageSrc}
                      alt={title || 'Producto de Audiolab'}
                    />
                  </div>

                  <div className="cart-product-info">

                    {category && (
                      <p className="cart-product-category">
                        {category}
                      </p>
                    )}

                    <h3>
                      {title}
                    </h3>

                    <p className="cart-product-price">
                      ${price.toLocaleString('es-AR')}
                    </p>

                  </div>

                  <div className="cart-product-actions">

                    <p className="cart-subtotal-label">
                      Subtotal
                    </p>

                    <p className="cart-subtotal">
                      ${(price * product.quantity).toLocaleString('es-AR')}
                    </p>

                    <div className="quantity-controls">

                      <button
                        type="button"
                        onClick={() => decreaseQuantity(product.id)}
                        className="quantity-button"
                      >
                        −
                      </button>

                      <span>
                        {product.quantity}
                      </span>

                      <button
                        type="button"
                        onClick={() => increaseQuantity(product.id)}
                        disabled={reachedMaxStock}
                        className="quantity-button"
                      >
                        +
                      </button>

                    </div>

                    <button
                      type="button"
                      onClick={() => removeItem(product.id)}
                      className="clear-cart-button"
                    >
                      Eliminar
                    </button>

                  </div>

                </article>
              )
            })}

          </div>

          <aside className="cart-summary">

            <p className="cart-summary-label">
              RESUMEN
            </p>

            <h3>
              Tu pedido
            </h3>

            <div className="cart-summary-line">
              <span>
                Productos
              </span>

              <span>
                {cartCount}
              </span>
            </div>

            <div className="cart-summary-separator"></div>

            <div className="cart-total">
              <span>
                Total
              </span>

              <strong>
                ${totalPrice.toLocaleString('es-AR')}
              </strong>
            </div>

            <button
              type="button"
              onClick={clearCart}
              className="clear-cart-button"
            >
              Vaciar carrito
            </button>

          </aside>

        </div>
      )}

    </section>
  )
}

export default Cart