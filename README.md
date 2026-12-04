# Audiolab

E-commerce de equipamiento de audio desarrollado con **React**, **Vite** y **Firebase** (Firestore y Authentication).

## Funcionalidades principales

- **Catálogo de productos:** listado conectado a Firebase Firestore con búsqueda, filtrado por categoría y paginación.
- **Carrito de compras:** gestión con Context API (agregar, sumar/restar cantidades, eliminar productos, vaciar carrito y cálculo de subtotal/total).
- **Autenticación y roles:** inicio de sesión y registro con Firebase Authentication, rutas protegidas y panel de administración (`/gestion`) restringido al usuario administrador.
- **CRUD de productos:** alta, edición y eliminación de productos en Firestore con validaciones, estados de carga/error y normalización de imágenes locales (`.webp`) en `public/images/`.
- **Diseño responsivo:** adaptación a distintas resoluciones de pantalla.

## Tecnologías utilizadas

- React + Vite
- React Router
- Context API
- Firebase (Firestore y Authentication)
- CSS

## Instalación y ejecución en local

```bash
pnpm install
pnpm run dev