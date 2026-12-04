import { useCallback, useState } from 'react'
import { Routes, Route } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { CarritoProvider } from './context/CarritoContext'
import ProtectedRoute from './components/ProtectedRoute'
import Layout from './components/Layout'
import Home from './components/Home'
import ItemListContainer from './components/ItemListContainer'
import ProductDetail from './components/ProductDetail'
import Cart from './components/Cart'
import Login from './pages/Login'
import Registro from './pages/Registro'
import Gestion from './pages/Gestion'

function App() {
  const [products, setProducts] = useState([])

  const handleProductsLoaded = useCallback((data) => {
    setProducts(data)
  }, [])

  return (
    <AuthProvider>
      <CarritoProvider>
        <Layout>
          <Routes>
            <Route path="/" element={<Home />} />

            <Route
              path="/productos"
              element={
                <ItemListContainer onProductsLoaded={handleProductsLoaded} />
              }
            />

            <Route
              path="/producto/:id"
              element={<ProductDetail products={products} />}
            />

            <Route path="/carrito" element={<Cart />} />

            <Route path="/login" element={<Login />} />

            <Route path="/registro" element={<Registro />} />

            <Route
              path="/gestion"
              element={
                <ProtectedRoute requireAdmin>
                  <Gestion />
                </ProtectedRoute>
              }
            />
          </Routes>
        </Layout>
      </CarritoProvider>
    </AuthProvider>
  )
}

export default App