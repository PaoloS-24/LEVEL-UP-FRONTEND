import api, { comoLista, esNoEncontrado } from './api.js'
import { normalizarUsuario } from './auth.js'
import { nombreCompleto } from './adaptadores.js'

const ruta = (id) => `/usuarios/${encodeURIComponent(id)}`

export const listarUsuarios = () =>
  api.get('/usuarios').then((r) => comoLista(r.data).map(normalizarUsuario))

export const obtenerUsuario = (id) =>
  api.get(ruta(id)).then((r) => normalizarUsuario(r.data)).catch((e) => {
    if (esNoEncontrado(e)) return null
    throw e
  })

export const crearUsuario = (usuario) =>
  api.post('/usuarios/registro', {
    run: String(usuario.run ?? '').trim(),
    nombre: nombreCompleto(usuario),
    correo: String(usuario.correo ?? '').trim().toLowerCase(),
    direccion: String(usuario.direccion ?? '').trim(),
    contrasena: usuario.password ?? usuario.contrasena ?? '',
  }).then((r) => normalizarUsuario(r.data))

export const actualizarUsuario = (id, cambios) =>
  api.put(ruta(id), {
    run: String(cambios.run ?? '').trim(),
    nombre: nombreCompleto(cambios),
    correo: String(cambios.correo ?? '').trim().toLowerCase(),
    direccion: String(cambios.direccion ?? '').trim(),
  }).then((r) => normalizarUsuario(r.data))

export const eliminarUsuario = (id) => api.delete(ruta(id)).then((r) => r.data)