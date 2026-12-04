import { Link, useParams } from 'react-router-dom'
import { useCarrito } from '../context/CarritoContext'

const CATEGORY_LABELS = {
  auriculares: 'Auriculares',
  microfonos: 'Micrófonos',
  interfaces: 'Interfaces',
  monitores: 'Monitores',
  accesorios: 'Accesorios',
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

function ProductDetail({ products = [] }) {
  const { id } = useParams()
  const { addToCart } = useCarrito()

  const product = products.find(
    (item) => String(item.id) === String(id)
  )

  if (!product) {
    return (
      <section className="product-not-found">
        <h2>Producto no encontrado</h2>

        <p>
          El producto que estás buscando no está disponible.
        </p>

        <Link to="/productos" className="back-products-button">
          Volver a productos
        </Link>
      </section>
    )
  }

  const title = formatTitle(product.nombre || product.name)
  const category = formatCategory(product.categoria || product.category)
  const imageSrc = resolveImageSrc(product.imagen || product.image)
  const description = product.descripcion || product.description
  const price = Number(product.precio ?? product.price ?? 0)
  const hasStock = typeof product.stock === 'number' || typeof product.stock === 'string'
  const stock = Number(product.stock ?? 0)
  const isOutOfStock = hasStock && stock <= 0

  return (
    <section className="product-detail">

      <div className="product-detail-image">
        <img
          src={imageSrc}
          alt={title || 'Producto de Audiolab'}
        />
      </div>

      <div className="product-detail-info">

        {category && (
          <p className="product-detail-category">
            {category}
          </p>
        )}

        <h2>{title}</h2>

        {description && (
          <p className="product-detail-description">
            {description}
          </p>
        )}

        <div className="product-detail-separator"></div>

        <p className="product-detail-price">
          ${price.toLocaleString('es-AR')}
        </p>

        <p className="product-detail-note">
          {hasStock
            ? stock > 0
              ? `Producto disponible para compra (${stock} en stock).`
              : 'Sin stock por el momento.'
            : 'Producto disponible para compra.'}
        </p>

        <button
          type="button"
          onClick={() => addToCart(product)}
          disabled={isOutOfStock}
          className="product-detail-button"
        >
          {isOutOfStock ? 'Sin stock' : 'Agregar al carrito'}
        </button>

        <Link
          to="/productos"
          className="product-detail-back"
        >
          ← Volver a productos
        </Link>

      </div>

    </section>
  )
}

export default ProductDetail