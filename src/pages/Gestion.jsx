import { useEffect, useState } from 'react'
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  updateDoc,
} from 'firebase/firestore'
import { db } from '../firebase/config'

const INITIAL_FORM = {
  nombre: '',
  categoria: 'auriculares',
  precio: '',
  stock: '',
  imagen: '/images/auricularescerrados.webp',
  descripcion: '',
}

const CATEGORIES = [
  'auriculares',
  'microfonos',
  'interfaces',
  'monitores',
  'accesorios',
]

const LOCAL_IMAGES = [
  '/images/auricularescerrados.webp',
  '/images/auricularesdeestudio.webp',
  '/images/auricularesprofesionales.webp',
  '/images/cablexlr.webp',
  '/images/interfazcuatrocanales.webp',
  '/images/interfazdoscanales.webp',
  '/images/microfonocondensador.webp',
  '/images/microfonodinamico.webp',
  '/images/microfonousb.webp',
  '/images/monitorcincopulgadas.webp',
  '/images/monitorochopulgadas.webp',
  '/images/soportemicrofono.webp',
]

const AVAILABLE_FILES = new Set(
  LOCAL_IMAGES.map((path) => path.replace('/images/', '').toLowerCase())
)

function resolveProductImage(rawValue) {
  if (!rawValue || typeof rawValue !== 'string') {
    return '/images/auricularescerrados.webp'
  }

  const trimmed = rawValue.trim()
  if (!trimmed) {
    return '/images/auricularescerrados.webp'
  }

  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed
  }

  if (trimmed.startsWith('/images/')) {
    return trimmed
  }

  if (trimmed.startsWith('public/images/')) {
    return `/${trimmed.replace(/^public\//, '')}`
  }

  const cleanedName = trimmed
    .replace(/^\/+/, '')
    .replace(/^images\//i, '')
    .toLowerCase()

  if (AVAILABLE_FILES.has(cleanedName)) {
    return `/images/${cleanedName}`
  }

  const normalizedSlug = `${cleanedName.replace(/[^a-z0-9]/g, '')}.webp`
  if (AVAILABLE_FILES.has(normalizedSlug)) {
    return `/images/${normalizedSlug}`
  }

  return '/images/auricularescerrados.webp'
}

function Gestion() {
  const [products, setProducts] = useState([])
  const [formData, setFormData] = useState(INITIAL_FORM)
  const [editingId, setEditingId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [feedback, setFeedback] = useState('')

  const productsCollection = collection(db, 'productos')

  const fetchProducts = async () => {
    try {
      setLoading(true)
      setError('')
      const snapshot = await getDocs(productsCollection)
      const list = snapshot.docs.map((item) => ({
        id: item.id,
        ...item.data(),
      }))
      setProducts(list)
    } catch {
      setError('No se pudieron cargar los productos desde Firebase.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchProducts()
  }, [])

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const resetForm = () => {
    setFormData(INITIAL_FORM)
    setEditingId(null)
  }

  const validateForm = () => {
    const priceNum = Number(formData.precio)
    const stockNum = Number(formData.stock)

    if (!formData.nombre.trim()) {
      return 'El nombre del producto es obligatorio.'
    }

    if (!formData.categoria.trim()) {
      return 'La categoría es obligatoria.'
    }

    if (Number.isNaN(priceNum) || priceNum <= 0) {
      return 'El precio debe ser un número mayor que 0.'
    }

    if (Number.isNaN(stockNum) || stockNum < 0) {
      return 'El stock no puede ser negativo.'
    }

    return ''
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setFeedback('')

    const validationError = validateForm()
    if (validationError) {
      setError(validationError)
      return
    }

    const normalizedImage = resolveProductImage(formData.imagen)

    const payload = {
      nombre: formData.nombre.trim(),
      categoria: formData.categoria.trim().toLowerCase(),
      precio: Number(formData.precio),
      stock: Number(formData.stock),
      imagen: normalizedImage,
      descripcion: formData.descripcion.trim(),
    }

    try {
      setSubmitting(true)

      if (editingId) {
        const docRef = doc(db, 'productos', editingId)
        await updateDoc(docRef, payload)
        setProducts((prev) =>
          prev.map((prod) =>
            prod.id === editingId ? { ...prod, ...payload } : prod
          )
        )
        setFeedback('Producto actualizado correctamente.')
      } else {
        const docRef = await addDoc(productsCollection, payload)
        setProducts((prev) => [{ id: docRef.id, ...payload }, ...prev])
        setFeedback('Producto creado correctamente.')
      }

      resetForm()
    } catch {
      setError('Ocurrió un error al guardar el producto en Firebase.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleEdit = (product) => {
    setError('')
    setFeedback('')
    setEditingId(product.id)
    setFormData({
      nombre: product.nombre || product.title || '',
      categoria: product.categoria || product.category || 'auriculares',
      precio: product.precio ?? product.price ?? '',
      stock: product.stock ?? 0,
      imagen: resolveProductImage(product.imagen || product.image || ''),
      descripcion: product.descripcion || product.description || '',
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleDelete = async (id, nombre) => {
    setError('')
    setFeedback('')

    const confirmed = window.confirm(
      `¿Seguro que querés eliminar "${nombre || 'este producto'}"?`
    )
    if (!confirmed) return

    try {
      const docRef = doc(db, 'productos', id)
      await deleteDoc(docRef)
      setProducts((prev) => prev.filter((prod) => prod.id !== id))
      if (editingId === id) {
        resetForm()
      }
      setFeedback('Producto eliminado correctamente.')
    } catch {
      setError('No se pudo eliminar el producto.')
    }
  }

  return (
    <section className="gestion-page">
      <div className="gestion-header">
        <h2>Panel de gestión</h2>
        <p>Administrá el catálogo de Audiolab: crear, editar o eliminar productos.</p>
      </div>

      {error && <p className="auth-error">{error}</p>}
      {feedback && <p className="gestion-success">{feedback}</p>}

      <form onSubmit={handleSubmit} className="gestion-form">
        <h3>{editingId ? 'Editar producto' : 'Nuevo producto'}</h3>

        <div className="gestion-grid">
          <div className="form-group">
            <label htmlFor="prod-nombre">Nombre *</label>
            <input
              id="prod-nombre"
              name="nombre"
              type="text"
              value={formData.nombre}
              onChange={handleChange}
              placeholder="Ej: Auriculares Studio Pro"
            />
          </div>

          <div className="form-group">
            <label htmlFor="prod-categoria">Categoría *</label>
            <select
              id="prod-categoria"
              name="categoria"
              value={formData.categoria}
              onChange={handleChange}
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat.charAt(0).toUpperCase() + cat.slice(1)}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="prod-precio">Precio *</label>
            <input
              id="prod-precio"
              name="precio"
              type="number"
              step="0.01"
              value={formData.precio}
              onChange={handleChange}
              placeholder="Ej: 150000"
            />
          </div>

          <div className="form-group">
            <label htmlFor="prod-stock">Stock *</label>
            <input
              id="prod-stock"
              name="stock"
              type="number"
              value={formData.stock}
              onChange={handleChange}
              placeholder="Ej: 10"
            />
          </div>

          <div className="form-group gestion-full">
            <label htmlFor="prod-imagen-select">Imagen de la carpeta public/images</label>
            <select
              id="prod-imagen-select"
              value={
                LOCAL_IMAGES.includes(resolveProductImage(formData.imagen))
                  ? resolveProductImage(formData.imagen)
                  : ''
              }
              onChange={(e) => {
                if (e.target.value) {
                  setFormData((prev) => ({ ...prev, imagen: e.target.value }))
                }
              }}
            >
              <option value="">Seleccionar imagen local...</option>
              {LOCAL_IMAGES.map((imgPath) => (
                <option key={imgPath} value={imgPath}>
                  {imgPath.replace('/images/', '')}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group gestion-full">
            <label htmlFor="prod-imagen">Ruta o URL de imagen</label>
            <input
              id="prod-imagen"
              name="imagen"
              type="text"
              value={formData.imagen}
              onChange={handleChange}
              placeholder="/images/interfazdoscanales.webp"
            />
          </div>

          <div className="form-group gestion-full">
            <label htmlFor="prod-descripcion">Descripción</label>
            <textarea
              id="prod-descripcion"
              name="descripcion"
              rows="3"
              value={formData.descripcion}
              onChange={handleChange}
              placeholder="Características principales del equipo..."
            />
          </div>
        </div>

        <div className="gestion-form-actions">
          <button type="submit" disabled={submitting} className="add-button">
            {submitting
              ? 'Guardando...'
              : editingId
              ? 'Guardar cambios'
              : 'Agregar producto'}
          </button>

          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="detail-button"
            >
              Cancelar edición
            </button>
          )}
        </div>
      </form>

      <div className="gestion-list-section">
        <h3>Productos cargados ({products.length})</h3>

        {loading ? (
          <p className="status-message">Cargando productos...</p>
        ) : products.length === 0 ? (
          <p className="status-message">No hay productos cargados.</p>
        ) : (
          <div className="gestion-items">
            {products.map((prod) => {
              const name = prod.nombre || prod.title || 'Sin nombre'
              const category = prod.categoria || prod.category || ''
              const price = prod.precio ?? prod.price ?? 0
              const stock = prod.stock ?? 0
              const image = resolveProductImage(prod.imagen || prod.image || '')

              return (
                <div key={prod.id} className="gestion-item">
                  <img
                    src={image}
                    alt={name}
                    className="gestion-item-img"
                    onError={(e) => {
                      e.currentTarget.onerror = null
                      e.currentTarget.src = '/images/auricularescerrados.webp'
                    }}
                  />

                  <div className="gestion-item-info">
                    <span className="product-category">{category}</span>
                    <h4>{name}</h4>
                    <p>
                      Precio: <strong>${Number(price).toLocaleString('es-AR')}</strong> · Stock:{' '}
                      <strong>{stock}</strong>
                    </p>
                  </div>

                  <div className="gestion-item-actions">
                    <button
                      type="button"
                      onClick={() => handleEdit(prod)}
                      className="detail-button"
                    >
                      Editar
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(prod.id, name)}
                      className="clear-cart-button"
                    >
                      Eliminar
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}

export default Gestion