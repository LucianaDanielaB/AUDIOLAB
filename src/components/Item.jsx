import { Link } from 'react-router-dom'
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
  if (clean.startsWith('http://') || clean.startsWith('https://') || clean.startsWith('/')) {
    return clean
  }
  return `/images/${clean}`
}

function Item({ product }) {
  const { addToCart } = useCarrito()

  const title = formatTitle(product.nombre || product.name)
  const category = formatCategory(product.categoria || product.category)
  const imageSrc = resolveImageSrc(product.imagen || product.image)
  const description = product.descripcion || product.description
  const price = Number(product.precio ?? product.price ?? 0)
  const stock = Number(product.stock ?? 0)

  return (
    <article className="product-card">
      <div className="product-image-container">
        <img
          src={imageSrc}
          alt={title || 'Producto de Audiolab'}
          className="product-image"
        />
      </div>

      <div className="product-info">
        {category && <span className="product-category">{category}</span>}

        <h3 className="product-title">{title}</h3>

        {description && <p className="product-description">{description}</p>}

        <p className="product-price">
          ${price.toLocaleString('es-AR')}
        </p>

        <div className="product-actions">
          <Link
            to={`/producto/${product.id}`}
            className="detail-button"
          >
            Ver detalle
          </Link>

          <button
            type="button"
            onClick={() => addToCart(product)}
            disabled={stock === 0 && 'stock' in product}
            className="add-button"
          >
            {stock === 0 && 'stock' in product ? 'Sin stock' : 'Agregar al carrito'}
          </button>
        </div>
      </div>
    </article>
  )
}

export default Item