import { PencilIcon, TrashIcon } from '@heroicons/react/24/outline'
import { formatCurrency, formatPercent } from '@/lib/utils/formatters'
import { clasificarMargen, calcularMargen } from '@/lib/utils/costeo'
import type { PlatilloConDetalle } from '@/hooks/useRecetas'

interface Props {
  platillo: PlatilloConDetalle
  onEdit:   (p: PlatilloConDetalle) => void
  onDelete: (p: PlatilloConDetalle) => void
}

const margenBadge = {
  bajo:  'bg-red-100 text-red-700',
  medio: 'bg-yellow-100 text-yellow-700',
  alto:  'bg-green-100 text-green-700',
}

export default function RecetaCard({ platillo, onEdit, onDelete }: Props) {
  const costo  = platillo.costo_calculado ?? 0
  const margen = calcularMargen(platillo.precio_publico, costo)
  const nivel  = clasificarMargen(margen)

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 flex flex-col gap-3 hover:shadow-md transition-shadow">
      {/* Encabezado */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-gray-900 truncate">{platillo.nombre}</h3>
          {platillo.descripcion && (
            <p className="text-xs text-gray-400 mt-0.5 line-clamp-2">{platillo.descripcion}</p>
          )}
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={() => onEdit(platillo)}
            className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
          >
            <PencilIcon className="w-4 h-4" />
          </button>
          <button
            onClick={() => onDelete(platillo)}
            className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
          >
            <TrashIcon className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Categoría */}
      {platillo.categoria && (
        <span className="self-start text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
          {platillo.categoria}
        </span>
      )}

      {/* Guarnición */}
      {platillo.guarniciones && (
        <p className="text-xs text-gray-500">
          Guarnición: <span className="font-medium">{platillo.guarniciones.nombre}</span>
        </p>
      )}

      {/* Métricas */}
      <div className="border-t border-gray-100 pt-3 grid grid-cols-3 gap-2 text-center">
        <div>
          <p className="text-xs text-gray-400">Costo</p>
          <p className="text-sm font-semibold text-gray-700">{formatCurrency(costo)}</p>
        </div>
        <div>
          <p className="text-xs text-gray-400">Precio</p>
          <p className="text-sm font-semibold text-gray-900">{formatCurrency(platillo.precio_publico)}</p>
        </div>
        <div>
          <p className="text-xs text-gray-400">Margen</p>
          <span className={`inline-block text-sm font-bold px-2 py-0.5 rounded-full ${margenBadge[nivel]}`}>
            {platillo.precio_publico > 0 ? formatPercent(margen) : '—'}
          </span>
        </div>
      </div>
    </div>
  )
}
