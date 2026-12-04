import Item from './Item'

const CATEGORY_ORDER = [
  'auriculares',
  'microfonos',
  'interfaces',
  'monitores',
  'accesorios',
]

const CATEGORY_LABELS = {
  auriculares: 'Auriculares',
  microfonos: 'Micrófonos',
  interfaces: 'Interfaces',
  monitores: 'Monitores',
  accesorios: 'Accesorios',
}

function normalizeKey(value = '') {
  return String(value)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
}

function formatCategoryLabel(key = '') {
  if (CATEGORY_LABELS[key]) {
    return CATEGORY_LABELS[key]
  }

  const clean = String(key).trim()
  if (!clean) return ''
  return clean.charAt(0).toUpperCase() + clean.slice(1)
}

function ProductList({ products = [] }) {
  const categoryMap = new Map()

  products.forEach((product) => {
    const rawCategory = product.categoria || product.category || ''
    const key = normalizeKey(rawCategory)

    if (!key) return

    if (!categoryMap.has(key)) {
      categoryMap.set(key, {
        key,
        label: formatCategoryLabel(key),
        items: [],
      })
    }

    categoryMap.get(key).items.push(product)
  })

  const groupedCategories = Array.from(categoryMap.values()).sort((a, b) => {
    const indexA = CATEGORY_ORDER.indexOf(a.key)
    const indexB = CATEGORY_ORDER.indexOf(b.key)
    return (indexA === -1 ? 999 : indexA) - (indexB === -1 ? 999 : indexB)
  })

  return (
    <section className="products-section">
      <h2>Productos</h2>

      {groupedCategories.map((group) => (
        <div key={group.key} className="category-group">
          <h3 className="category-title">{group.label}</h3>

          <div className="category-products">
            {group.items.map((product) => (
              <Item
                key={product.id}
                product={product}
              />
            ))}
          </div>
        </div>
      ))}
    </section>
  )
}

export default ProductList