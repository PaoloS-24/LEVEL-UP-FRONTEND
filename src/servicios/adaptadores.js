// Traduce entre lo que responde el backend (Spring Boot, ids numéricos) y las formas que usa el
// frontend (codigo, value/label, run, órdenes con cliente y líneas).
// Son tolerantes: si el dato ya viene con la forma del frontend (o si el backend agrega más
// campos, p. ej. `descuento` o `imagen` en el producto) se respeta y no se pisa.

export const IMAGEN_POR_DEFECTO = 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=600&q=80'
export const STOCK_CRITICO_POR_DEFECTO = 5

// ---------- Categorías: { id, nombre, descripcion } ⇄ { value, label } ----------
export const aCategoria = (c) => ({ ...c, value: String(c.value ?? c.id), label: c.label ?? c.nombre ?? '' })

export const aCuerpoCategoria = (c) => ({ nombre: c.label ?? c.nombre, descripcion: c.descripcion ?? '' })

// ---------- Productos: { id, codigo, nombre, descripcion, imagen, precio, descuento, stock, stockCritico, categoriaId } ⇄ producto del frontend ----------
export function aProducto(p, etiquetas = {}) {
  const cat = p.categoria && typeof p.categoria === 'object' ? p.categoria.id : (p.categoria ?? p.categoriaId)
  const categoria = cat == null ? '' : String(cat)
  return {
    ...p,
    id: p.id,
    codigo: String(p.codigo ?? p.id),
    categoria,
    categoriaLabel: p.categoriaLabel ?? etiquetas[categoria] ?? '',
    descuento: Number(p.descuento ?? 0),
    stockCritico: Number(p.stockCritico ?? STOCK_CRITICO_POR_DEFECTO),
    descripcion: p.descripcion ?? '',
    imagen: p.imagen || IMAGEN_POR_DEFECTO,
  }
}

export const aCuerpoProducto = (p) => ({
  codigo: p.codigo ?? null,
  nombre: p.nombre,
  descripcion: p.descripcion ?? '',
  imagen: p.imagen ?? '',
  precio: Number(p.precio),
  descuento: Number(p.descuento ?? 0),
  stock: Number(p.stock),
  stockCritico: Number(p.stockCritico ?? STOCK_CRITICO_POR_DEFECTO),
  categoria: { id: Number(p.categoria ?? p.categoriaId) },
})

// ---------- Usuarios: { id, run, nombre, correo, direccion, rol } ⇄ usuario del frontend ----------
export const nombreCompleto = (u) => [u.nombre, u.apellidos].filter(Boolean).join(' ').trim()

// Separa «Ana María Soto» en nombre «Ana» y apellidos «María Soto» (el total mostrado no cambia).
export function separarNombre(completo) {
  const [nombre = '', ...resto] = String(completo ?? '').trim().split(/\s+/)
  return { nombre, apellidos: resto.join(' ') }
}

export function aUsuario(u) {
  if (!u) return null
  return {
    ...u,
    id: u.id,
    run: String(u.run ?? '').trim(),
    nombre: u.nombre ?? '',
    correo: (u.correo ?? '').trim().toLowerCase(),
    direccion: u.direccion ?? '',
    rol: u.rol ?? 'CLIENTE',
  }
}

export const aCuerpoRegistroUsuario = (u) => ({
  run: String(u.run ?? '').trim(),
  nombre: String(u.nombre ?? '').trim(),
  correo: String(u.correo ?? '').trim().toLowerCase(),
  direccion: String(u.direccion ?? '').trim(),
  contrasena: u.contrasena ?? '',
})

export const aCuerpoActualizarUsuario = (u) => ({
  run: String(u.run ?? '').trim(),
  nombre: String(u.nombre ?? '').trim(),
  correo: String(u.correo ?? '').trim().toLowerCase(),
  direccion: String(u.direccion ?? '').trim(),
})

// ---------- Órdenes: boleta del backend ⇄ orden del frontend ----------
const ESTADOS = { PENDIENTE: 'Pendiente', PAGADA: 'Pagada', RECHAZADA: 'Rechazada' }
const DIRECCION_VACIA = { calle: '', departamento: '', region: '', comuna: '', indicaciones: '' }
const redondear = (n) => Math.round(n * 100) / 100

function normalizarDireccionBoleta(direccionDespacho, usuarioDireccion) {
  if (direccionDespacho && typeof direccionDespacho === 'string' && direccionDespacho.trim()) {
    return { ...DIRECCION_VACIA, calle: direccionDespacho.trim() }
  }
  if (usuarioDireccion && typeof usuarioDireccion === 'string' && usuarioDireccion.trim()) {
    return { ...DIRECCION_VACIA, calle: usuarioDireccion.trim() }
  }
  if (usuarioDireccion && typeof usuarioDireccion === 'object') {
    return { ...DIRECCION_VACIA, ...usuarioDireccion }
  }
  return DIRECCION_VACIA
}

// `contexto`: { productos: Map(id → producto), usuarios: Map(id → usuario), entrega }.
// Si no hay `entrega.direccion` en sesión, se usa `b.direccionDespacho` o `usuario.direccion`.
export function aOrden(b, { productos = new Map(), usuarios = new Map(), entrega } = {}) {
  if (!Array.isArray(b?.detalles)) return b // no es una boleta del backend: ya tiene la forma del frontend

  const lineas = b.detalles.map((d) => {
    const p = productos.get(String(d.productoId))
    return {
      codigo: String(d.productoId),
      nombre: d.nombreProducto,
      imagen: p?.imagen ?? IMAGEN_POR_DEFECTO,
      precio: Number(d.precioUnitario),
      cantidad: d.cantidad,
      categoria: p?.categoria ?? '',
    }
  })
  const subtotal = redondear(b.detalles.reduce((suma, d) => suma + Number(d.subtotal), 0))
  const total = Number(b.total)
  const costoDespacho = Number(b.costoDespacho ?? 0)
  const descuentoPorcentaje = Number(b.descuentoPorcentaje ?? 0)
  const estado = ESTADOS[b.estado] ?? b.estado
  const usuario = usuarios.get(String(b.usuarioId))

  return {
    id: String(b.id),
    fecha: b.fecha,
    run: String(b.usuarioId),
    estado,
    subtotal,
    costoDespacho,
    descuentoPorcentaje,
    // Cuando está pagada, se muestra el descuento aplicado sobre el subtotal.
    descuento: estado === 'Pagada' ? Math.max(0, redondear(subtotal - total)) : 0,
    total,
    cliente: entrega?.cliente ?? (usuario
      ? { nombre: usuario.nombre, apellidos: usuario.apellidos ?? '', correo: usuario.correo ?? '' }
      : { nombre: `Cliente #${b.usuarioId}`, apellidos: '', correo: '' }),
    direccion: entrega?.direccion ?? normalizarDireccionBoleta(b.direccionDespacho, usuario?.direccion),
    motivo: entrega?.motivo ?? null,
    lineas,
  }
}