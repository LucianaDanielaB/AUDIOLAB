import { useEffect, useMemo, useState } from 'react'
import { collection, getDocs } from 'firebase/firestore'
import { db } from '../firebase/config'
import ProductList from './ProductList'

const PRODUCTS_PER_PAGE = 6

const VALID_CATEGORIES = [
  'auriculares',
  'microfonos',
  'monitores',
  'interfaces',
  'accesorios',
]

const CATEGORY_LABELS = {
  auriculares: 'Auriculares',
  microfonos: 'Micrófonos',
  monitores: 'Monitores',
  interfaces: 'Interfaces',
  accesorios: 'Accesorios',
}

function normalize(value = '') {
  return String(value)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
}

function extractCategory(data) {
  const entry = Object.entries(data).find(([key]) =>
    ['categoria', 'category'].includes(normalize(key))
  )
  const clean = normalize(entry ? entry[1] : '')

  if (VALID_CATEGORIES.includes(clean)) return clean
  if (clean.includes('auricular')) return 'auriculares'
  if (clean.includes('microfono')) return 'microfonos'
  if (clean.includes('monitor')) return 'monitores'
  if (clean.includes('interfaz') || clean.includes('interface')) return 'interfaces'
  if (clean.includes('accesorio')) return 'accesorios'

  return ''
}

function inferCategoryFromName(nombre) {
  const n = normalize(nombre)
  if (n.includes('auricular')) return 'auriculares'
  if (n.includes('microfono')) return 'microfonos'
  if (n.includes('monitor')) return 'monitores'
  if (n.includes('interfaz') || n.includes('interface')) return 'interfaces'
  return 'accesorios'
}

function ItemListContainer({ onProductsLoaded }) {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('todas')
  const [currentPage, setCurrentPage] = useState(1)

  useEffect(() => {
    const loadProducts = async () => {
      try {
        const snapshot = await getDocs(collection(db, 'productos'))
        const list = snapshot.docs.map((item) => {
          const data = item.data()
          const nombre = String(data.nombre ?? data.name ?? '').trim()
          const categoria = extractCategory(data) || inferCategoryFromName(nombre)

          return {
            ...data,
            id: item.id,
            nombre,
            name: nombre,
            categoria,
            category: categoria,
            precio: Number(data.precio ?? data.price ?? 0) || 0,
            price: Number(data.precio ?? data.price ?? 0) || 0,
            imagen: String(data.imagen ?? data.image ?? '').trim(),
            image: String(data.imagen ?? data.image ?? '').trim(),
            stock: Number(data.stock ?? 0) || 0,
            descripcion: String(data.descripcion ?? data.description ?? '').trim(),
            description: String(data.descripcion ?? data.description ?? '').trim(),
          }
        })

        list.sort((a, b) => {
          const idxA = VALID_CATEGORIES.indexOf(a.categoria)
          const idxB = VALID_CATEGORIES.indexOf(b.categoria)
          if (idxA !== idxB) return idxA - idxB
          return normalize(a.nombre).localeCompare(normalize(b.nombre), 'es')
        })

        setProducts(list)
        if (onProductsLoaded) {
          onProductsLoaded(list)
        }
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }

    loadProducts()
  }, [])

  const filteredProducts = useMemo(() => {
    const q = normalize(searchTerm)

    return products.filter((p) => {
      const matchCat =
        selectedCategory === 'todas' || p.categoria === selectedCategory
      const matchSearch =
        !q ||
        normalize(p.nombre).includes(q) ||
        normalize(p.categoria).includes(q)
      return matchCat && matchSearch
    })
  }, [products, searchTerm, selectedCategory])

  const totalPages = Math.max(
    1,
    Math.ceil(filteredProducts.length / PRODUCTS_PER_PAGE)
  )
  const page = Math.min(currentPage, totalPages)

  const visibleProducts = useMemo(() => {
    const start = (page - 1) * PRODUCTS_PER_PAGE
    return filteredProducts.slice(start, start + PRODUCTS_PER_PAGE)
  }, [filteredProducts, page])

  const handleSelectCategory = (cat) => {
    setSelectedCategory(cat)
    setSearchTerm('')
    setCurrentPage(1)
  }

  if (loading) {
    return <p className="status-message">Cargando productos...</p>
  }

  return (
    <div className="catalog-wrapper">
      <div className="catalog-controls">
        <input
          id="search-products"
          name="searchProducts"
          type="text"
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value)
            setCurrentPage(1)
          }}
          placeholder="Buscar por nombre o categoría..."
          className="catalog-search-input"
          aria-label="Buscar productos"
        />

        <div className="catalog-categories">
          <button
            type="button"
            onClick={() => handleSelectCategory('todas')}
            className={`category-pill ${selectedCategory === 'todas' ? 'active' : ''}`}
          >
            Todos
          </button>

          {VALID_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => handleSelectCategory(cat)}
              className={`category-pill ${selectedCategory === cat ? 'active' : ''}`}
            >
              {CATEGORY_LABELS[cat] ?? cat}
            </button>
          ))}
        </div>
      </div>

      {visibleProducts.length === 0 ? (
        <p className="status-message">No hay productos para mostrar.</p>
      ) : (
        <ProductList products={visibleProducts} />
      )}

      {totalPages > 1 && (
        <div className="pagination">
          <button
            type="button"
            disabled={page === 1}
            onClick={() => setCurrentPage(page - 1)}
            className="pagination-btn"
          >
            Anterior
          </button>

          {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
            <button
              key={num}
              type="button"
              onClick={() => setCurrentPage(num)}
              className={`pagination-btn ${page === num ? 'active' : ''}`}
            >
              {num}
            </button>
          ))}

          <button
            type="button"
            disabled={page === totalPages}
            onClick={() => setCurrentPage(page + 1)}
            className="pagination-btn"
          >
            Siguiente
          </button>
        </div>
      )}
    </div>
  )
}

export default ItemListContainer