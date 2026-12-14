import api from './api.js'
import { nombreCompleto, separarNombre } from './adaptadores.js'

// El backend puede nombrar el rol de distintas formas (ADMIN, ROLE_ADMIN, Administrador...).
export function normalizarRol(rol) {
  const r = String(rol ?? '').toLowerCase().replace('role_', '')
  if (r.startsWith('admin')) return 'Administrador'
  if (r.startsWith('vend')) return 'Vendedor'
  return 'Cliente'
}

export function normalizarUsuario(u) {
  const { password, contrasena, rol, role, ...resto } = u
  const runLimpio = resto.run != null ? String(resto.run).trim() : ''
  const usuario = {
    ...resto,
    run: runLimpio || (u.id != null ? String(u.id) : ''),
    direccion: String(resto.direccion ?? '').trim(),
    tipoUsuario: normalizarRol(u.tipoUsuario ?? rol ?? role),
  }
  if (usuario.apellidos === undefined && typeof usuario.nombre === 'string') {
    Object.assign(usuario, separarNombre(usuario.nombre))
  }
  return usuario
}

export function extraerSesion(datos) {
  const token = datos?.token ?? datos?.accessToken ?? datos?.jwt
  const usuario = datos?.usuario ?? datos?.user
  if (!token || !usuario) throw new Error('La respuesta del servidor no incluye el token o el usuario.')
  const refreshToken = datos?.refreshToken ?? null
  return { token, refreshToken, usuario: normalizarUsuario(usuario) }
}

export async function iniciarSesion({ correo, password }) {
  // El backend (loginDTO) espera el campo `contrasena`.
  const { data } = await api.post('/auth/login', {
    correo: String(correo ?? '').trim().toLowerCase(),
    contrasena: password,
  })
  return extraerSesion(data)
}

// Registra un cliente. Si la API no devuelve token al registrar, inicia sesión a continuación.
export async function registrarUsuario(datos) {
  // POST /auth/register (registroUsuarioDTO): requiere run, nombre, correo, direccion y contrasena; el rol siempre es CLIENTE.
  const { data } = await api.post('/auth/register', {
    run: String(datos.run ?? '').trim(),
    nombre: nombreCompleto(datos),
    correo: String(datos.correo ?? '').trim().toLowerCase(),
    direccion: String(datos.direccion ?? '').trim(),
    contrasena: datos.password ?? datos.contrasena ?? '',
  })
  try {
    return extraerSesion(data)
  } catch {
    return iniciarSesion({ correo: datos.correo, password: datos.password ?? datos.contrasena ?? '' })
  }
}