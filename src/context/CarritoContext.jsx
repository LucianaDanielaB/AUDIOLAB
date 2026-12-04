import { createContext, useContext, useState } from 'react'

const CarritoContext = createContext()

function normalizeCartProduct(product) {
  const price = Number(product.precio ?? product.price ?? 0)
  const name = product.nombre || product.name || ''
  const image = product.imagen || product.image || ''
  const category = product.categoria || product.category || ''
  const hasStock =
    typeof product.stock === 'number' || typeof product.stock === 'string'
  const stock = hasStock ? Number(product.stock) : undefined

  return {
    ...product,
    nombre: name,
    name,
    precio: price,
    price,
    imagen: image,
    image,
    categoria: category,
    category,
    ...(hasStock ? { stock } : {}),
  }
}

export const CarritoProvider = ({ children }) => {
  const [cart, setCart] = useState([])

  const addToCart = (rawProduct) => {
    const product = normalizeCartProduct(rawProduct)

    if (typeof product.stock === 'number' && product.stock <= 0) {
      return
    }

    setCart((currentCart) => {
      const existingProduct = currentCart.find(
        (item) => String(item.id) === String(product.id)
      )

      if (existingProduct) {
        const maxStock =
          typeof existingProduct.stock === 'number'
            ? existingProduct.stock
            : Infinity

        if (existingProduct.quantity >= maxStock) {
          return currentCart
        }

        return currentCart.map((item) =>
          String(item.id) === String(product.id)
            ? {
                ...item,
                quantity: item.quantity + 1,
              }
            : item
        )
      }

      return [
        ...currentCart,
        {
          ...product,
          quantity: 1,
        },
      ]
    })
  }

  const removeItem = (productId) => {
    setCart((currentCart) =>
      currentCart.filter((item) => String(item.id) !== String(productId))
    )
  }

  const increaseQuantity = (id) => {
    setCart((currentCart) =>
      currentCart.map((item) => {
        if (String(item.id) !== String(id)) return item

        const maxStock =
          typeof item.stock === 'number' ? item.stock : Infinity
        if (item.quantity >= maxStock) return item

        return {
          ...item,
          quantity: item.quantity + 1,
        }
      })
    )
  }

  const decreaseQuantity = (id) => {
    setCart((currentCart) =>
      currentCart
        .map((item) =>
          String(item.id) === String(id)
            ? {
                ...item,
                quantity: item.quantity - 1,
              }
            : item
        )
        .filter((item) => item.quantity > 0)
    )
  }

  const clearCart = () => {
    setCart([])
  }

  const isInCart = (productId) => {
    return cart.some((item) => String(item.id) === String(productId))
  }

  const getCantidadActual = (productId) => {
    const item = cart.find((prod) => String(prod.id) === String(productId))
    return item ? item.quantity : 0
  }

  const cartCount = cart.reduce(
    (total, product) => total + product.quantity,
    0
  )

  const totalPrice = cart.reduce(
    (total, product) =>
      total + Number(product.precio ?? product.price ?? 0) * product.quantity,
    0
  )

  return (
    <CarritoContext.Provider
      value={{
        cart,
        addToCart,
        removeItem,
        increaseQuantity,
        decreaseQuantity,
        clearCart,
        isInCart,
        getCantidadActual,
        cartCount,
        totalPrice,
      }}
    >
      {children}
    </CarritoContext.Provider>
  )
}

export const useCarrito = () => useContext(CarritoContext)