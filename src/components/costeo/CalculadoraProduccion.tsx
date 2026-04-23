'use client'

import { useState } from 'react'
import { formatCurrency, formatPercent } from '@/lib/utils/formatters'
import { calcularMargen, clasificarMargen } from '@/lib/utils/costeo'
import type { PlatilloCompleto } from '@/hooks/useCosteo'

interface Props {
  platillos: PlatilloCompleto[]
}

export default function CalculadoraProduccion({ platillos }: Props) {
  const [platilloId, setPlatilloId] = useState('')
  const [cantidad,   setCantidad]   = useState(1)

  const platillo = platillos.find(p => p.id === platilloId)
  const n        = Math.max(1, cantidad)

  const costoUnitario = platillo?.costo_calculado ?? 0
  const costoTotal    = costoUnitario * n
  const ingresoTotal  = (platillo?.precio_publico ?? 0) * n
  const ganancia      = ingresoTotal - costoTotal
  const margen        = calcularMargen(platillo?.precio_publico ?? 0, costoUnitario)
  const nivel         = clasificarMargen(margen)

  const margenColor = { bajo: 'text-red-600', medio: 'text-yellow-600', alto: 'text-green-600' }
  const gananciaColor = ganancia >= 0 ? 'text-green-700' : 'text-red-700'

  return (
    <div className="space-y-6">
      {/* Controles */}
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <h2 className="font-semibold text-gray-900 mb-4">Parámetros de producción</h2>
        <div className="flex gap-4 items-end">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-1">Platillo</label>
            <select
              value={platilloId}
              onChange={e => setPlatilloId(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
            >
              <option value="">Seleccionar platillo…</option>
              {platillos.map(p => (
                <option key={p.id} value={p.id}>{p.nombre}</option>
              ))}
            </select>
          </div>
          <div className="w-36">
            <label className="block text-sm font-medium text-gray-700 mb-1">Cantidad a producir</label>
            <input
              type="number" min="1" step="1"
              value={cantidad}
              onChange={e => setCantidad(parseInt(e.target.value) || 1)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 text-right"
            />
          </div>
        </div>
      </div>

      {/* Resultados */}
      {platillo ? (
        <div className="space-y-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <ResultCard
              label="Costo unitario"
              value={formatCurrency(costoUnitario)}
              sub="por platillo"
            />
            <ResultCard
              label={`Costo total (×${n})`}
              value={formatCurrency(costoTotal)}
              sub="costo de producción"
              highlight="orange"
            />
            <ResultCard
              label={`Ingreso esperado (×${n})`}
              value={formatCurrency(ingresoTotal)}
              sub={`a ${formatCurrency(platillo.precio_publico)} c/u`}
              highlight="blue"
            />
            <ResultCard
              label="Ganancia neta"
              value={formatCurrency(ganancia)}
              sub={`margen: ${platillo.precio_publico > 0 ? formatPercent(margen) : '—'}`}
              highlight={ganancia >= 0 ? 'green' : 'red'}
            />
          </div>

          {/* Detalle del costo unitario */}
          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <h3 className="font-medium text-gray-900 mb-3">Desglose del costo unitario</h3>
            <div className="space-y-2 text-sm">
              {platillo.receta_ingredientes.map(ri => {
                const ing      = ri.ingredientes
                const subtotal = ri.cantidad * ing.costo_por_unidad * (1 + ing.porcentaje_merma / 100)
                return (
                  <div key={ri.id} className="flex justify-between text-gray-600">
                    <span>{ing.nombre} ({ri.cantidad} {ing.unidades_medida.abreviatura})</span>
                    <span className="font-mono">{formatCurrency(subtotal)}</span>
                  </div>
                )
              })}
              {platillo.guarniciones && (
                <div className="flex justify-between text-gray-600">
                  <span>Guarnición: {platillo.guarniciones.nombre}</span>
                  <span className="font-mono">{formatCurrency(platillo.guarniciones.costo_total ?? 0)}</span>
                </div>
              )}
              {platillo.incluye_agua && (
                <div className="flex justify-between text-gray-600">
                  <span>Agua</span>
                  <span className="font-mono">{formatCurrency(platillo.costo_agua ?? 0)}</span>
                </div>
              )}
              <div className="flex justify-between font-semibold text-gray-900 border-t border-gray-100 pt-2 mt-2">
                <span>Total</span>
                <span className="font-mono">{formatCurrency(costoUnitario)}</span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-dashed border-gray-200 p-12 text-center text-gray-400 text-sm">
          Selecciona un platillo para ver los resultados
        </div>
      )}
    </div>
  )
}

function ResultCard({
  label, value, sub,
  highlight,
}: {
  label: string; value: string; sub?: string;
  highlight?: 'orange' | 'blue' | 'green' | 'red'
}) {
  const colors = {
    orange: 'text-orange-600',
    blue:   'text-blue-600',
    green:  'text-green-600',
    red:    'text-red-600',
  }
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4">
      <p className="text-xs text-gray-500 mb-1">{label}</p>
      <p className={`text-xl font-bold ${highlight ? colors[highlight] : 'text-gray-900'}`}>{value}</p>
      {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
    </div>
  )
}
