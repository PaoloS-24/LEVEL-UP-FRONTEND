import { Link, useParams } from 'react-router'
import Estado from '../../componentes/Estado.jsx'
import useRecurso from '../../hooks/useRecurso.js'
import { listarOrdenes } from '../../servicios/ordenes.js'
import { listarUsuarios, obtenerUsuario } from '../../servicios/usuarios.js'
import { formatCLP } from '../../utilidades/formato.js'

async function cargarHistorialUsuario(parametro) {
  const [usuarios, todasLasOrdenes] = await Promise.all([listarUsuarios(), listarOrdenes()])
  const normalizado = String(parametro ?? '').trim().toUpperCase()
  const coincidencia = usuarios.find(
    (u) => String(u.run ?? '').trim().toUpperCase() === normalizado || String(u.id ?? '') === String(parametro ?? '').trim()
  )
  const usuario = coincidencia?.id != null ? ((await obtenerUsuario(coincidencia.id)) ?? coincidencia) : null
  const idsRelacionados = new Set(
    [parametro, normalizado, usuario?.run, usuario?.id]
      .filter((valor) => valor != null && String(valor).trim() !== '')
      .map((valor) => String(valor).trim().toUpperCase())
  )
  const ordenes = todasLasOrdenes.filter((o) => idsRelacionados.has(String(o.run ?? '').trim().toUpperCase()))
  return { usuario, ordenes }
}

// PÁGINA ADMIN: /admin/usuarios/:run/historial — órdenes asociadas a un usuario.
export default function HistorialCompras() {
  const { run } = useParams()
  const { datos, cargando, error, recargar } = useRecurso(() => cargarHistorialUsuario(run), [run])
  const { usuario, ordenes } = datos ?? { usuario: null, ordenes: [] }

  return (
    <>
      <div className="admin-topbar">
        <div>
          <h1>Historial de compras</h1>
          <p className="breadcrumb">
            <Link to="/admin/usuarios">Usuarios</Link> / {usuario ? `${usuario.nombre} ${usuario.apellidos ?? ''}`.trim() : run}
          </p>
        </div>
      </div>
      <div className="panel">
        <Estado cargando={cargando} error={error} onReintentar={recargar}>
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>N°</th>
                  <th>Fecha</th>
                  <th>Total</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {ordenes.length === 0 && (
                  <tr>
                    <td colSpan="4">
                      <div className="empty-state">Este usuario aún no tiene compras.</div>
                    </td>
                  </tr>
                )}
                {ordenes.map((o) => (
                  <tr key={o.id}>
                    <td><Link to={`/admin/ordenes/${o.id}`}>{o.id}</Link></td>
                    <td>{new Date(o.fecha).toLocaleDateString('es-CL')}</td>
                    <td>{formatCLP(o.total)}</td>
                    <td>{o.estado}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Estado>
      </div>
    </>
  )
}