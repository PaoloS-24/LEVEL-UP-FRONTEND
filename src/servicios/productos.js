import api, { comoLista } from './api.js'
import { aCuerpoProducto, aProducto } from './adaptadores.js'

const ruta = (id) => `/productos/${encodeURIComponent(id)}`

export const listarProductos = () => api.get('/productos').then((r) => comoLista(r.data).map((p) => aProducto(p)))
export const obtenerProducto = (id) => api.get(ruta(id)).then((r) => aProducto(r.data))
export const crearProducto = (producto) => api.post('/productos', aCuerpoProducto(producto)).then((r) => aProducto(r.data))
export const actualizarProducto = (id, cambios) =>
  api.put(ruta(id), aCuerpoProducto(cambios)).then((r) => aProducto(r.data))
export const eliminarProducto = (id) => api.delete(ruta(id)).then((r) => r.data)