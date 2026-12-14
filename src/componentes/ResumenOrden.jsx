import Table from 'react-bootstrap/Table'
import { formatCLP, rutaImagen } from '../utilidades/formato.js'

export default function ResumenOrden({ orden }) {
  const cliente = orden?.cliente ?? {}
  const direccion = orden?.direccion
  const lineas = orden?.lineas ?? []

  const esDireccionTexto = typeof direccion === 'string'
  const textoDireccion = esDireccionTexto ? direccion.trim() : ''
  const objDireccion = !esDireccionTexto && direccion && typeof direccion === 'object' ? direccion : null

  const descuento = Number(orden?.descuento ?? 0)
  const descuentoPorcentaje = Number(orden?.descuentoPorcentaje ?? 0)
  const costoDespacho = Number(orden?.costoDespacho ?? 0)
  const total = Number(orden?.total ?? 0)

  return (
    <div className="resumen-orden">
      <dl className="row mb-3">
        <dt className="col-sm-3">Cliente</dt>
        <dd className="col-sm-9">
          {[cliente.nombre, cliente.apellidos].filter(Boolean).join(' ').trim() || (orden?.run ? `Usuario ${orden.run}` : '—')}
          {cliente.correo ? ` · ${cliente.correo}` : ''}
        </dd>
        <dt className="col-sm-3">Entrega</dt>
        <dd className="col-sm-9">
          {esDireccionTexto ? (
            textoDireccion || 'No registrada'
          ) : objDireccion?.calle ? (
            <>
              {objDireccion.calle}
              {objDireccion.departamento ? `, ${objDireccion.departamento}` : ''}
              {(objDireccion.comuna || objDireccion.region)
                ? ` — ${[objDireccion.comuna, objDireccion.region].filter(Boolean).join(', ')}`
                : ''}
            </>
          ) : (
            'No registrada'
          )}
        </dd>
        {objDireccion?.indicaciones && (
          <>
            <dt className="col-sm-3">Indicaciones</dt>
            <dd className="col-sm-9">{objDireccion.indicaciones}</dd>
          </>
        )}
      </dl>

      <div className="table-responsive">
        <Table size="sm" className="align-middle">
          <thead>
            <tr>
              <th>Imagen</th>
              <th>Nombre</th>
              <th className="text-end">Precio</th>
              <th className="text-end">Cant.</th>
              <th className="text-end">Subtotal</th>
            </tr>
          </thead>
          <tbody>
            {lineas.map((l) => (
              <tr key={l.codigo}>
                <td><img src={rutaImagen(l.imagen)} alt={l.nombre} width="40" height="40" style={{ objectFit: 'cover' }} /></td>
                <td>{l.nombre}</td>
                <td className="text-end">{formatCLP(l.precio)}</td>
                <td className="text-end">{l.cantidad}</td>
                <td className="text-end">{formatCLP(l.precio * l.cantidad)}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      </div>

      <div className="text-end">
        {costoDespacho > 0 && <p className="mb-1">Despacho: + {formatCLP(costoDespacho)}</p>}
        {descuento > 0 && (
          <p className="mb-1">
            Descuento{descuentoPorcentaje > 0 ? ` (${descuentoPorcentaje}%)` : ''}: − {formatCLP(descuento)}
          </p>
        )}
        <p className="fs-5 fw-bold mb-0">Total {orden?.estado === 'Pagada' ? 'pagado' : 'a pagar'}: {formatCLP(total)}</p>
      </div>
    </div>
  )
}