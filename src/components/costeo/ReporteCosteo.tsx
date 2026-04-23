'use client'

import { useState } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts'
import { formatCurrency, formatPercent } from '@/lib/utils/formatters'
import { calcularMargen, clasificarMargen } from '@/lib/utils/costeo'
import type { PlatilloCompleto } from '@/hooks/useCosteo'

interface Props { platillos: PlatilloCompleto[] }

type Orden = 'margen_asc' | 'margen_desc' | 'nombre' | 'costo'

export default function ReporteCosteo({ platillos }: Props) {
  const [orden, setOrden] = useState<Orden>('margen_asc')

  const datos = platillos.map(p => ({
    ...p,
    margen: calcularMargen(p.precio_publico, p.costo_calculado),
    nivel:  clasificarMargen(calcularMargen(p.precio_publico, p.costo_calculado)),
  }))

  const ordenados = [...datos].sort((a, b) => {
    if (orden === 'margen_asc')  return a.margen - b.margen
    if (orden === 'margen_desc') return b.margen - a.margen
    if (orden === 'nombre')      return a.nombre.localeCompare(b.nombre)
    return b.costo_calculado - a.costo_calculado
  })

  const masRentable   = datos.length ? datos.reduce((m, p) => p.margen > m.margen ? p : m) : null
  const menosRentable = datos.length ? datos.reduce((m, p) => p.margen < m.margen ? p : m) : null

  const chartData = [...datos]
    .sort((a, b) => a.nombre.localeCompare(b.nombre))
    .map(p => ({
      nombre: p.nombre.length > 14 ? p.nombre.slice(0, 14) + '…' : p.nombre,
      Costo:  +p.costo_calculado.toFixed(2),
      Precio: +p.precio_publico.toFixed(2),
    }))

  const margenBadge = {
    bajo:  'bg-red-100 text-red-700',
    medio: 'bg-yellow-100 text-yellow-700',
    alto:  'bg-green-100 text-green-700',
  }

  const btnOrden = (o: Orden, label: string) => (
    <button
      onClick={() => setOrden(o)}
      className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
        orden === o ? 'bg-orange-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
      }`}
    >
      {label}
    </button>
  )

  if (!datos.length) {
    return (
      <div className="bg-white rounded-xl border border-dashed border-gray-200 p-12 text-center text-gray-400 text-sm">
        No hay platillos registrados.
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Highlights */}
      <div className="grid grid-cols-2 gap-4">
        {masRentable && (
          <div className="bg-green-50 border border-green-200 rounded-xl p-4">
            <p className="text-xs font-medium text-green-600 uppercase tracking-wide mb-1">Más rentable</p>
            <p className="font-bold text-gray-900">{masRentable.nombre}</p>
            <p className="text-sm text-green-700 font-semibold">{formatPercent(masRentable.margen)} de margen</p>
          </div>
        )}
        {menosRentable && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4">
            <p className="text-xs font-medium text-red-600 uppercase tracking-wide mb-1">Menos rentable</p>
            <p className="font-bold text-gray-900">{menosRentable.nombre}</p>
            <p className="text-sm text-red-700 font-semibold">{formatPercent(menosRentable.margen)} de margen</p>
          </div>
        )}
      </div>

      {/* Gráfica */}
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <h3 className="font-semibold text-gray-900 mb-4">Costo vs Precio por platillo</h3>
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={chartData} margin={{ top: 4, right: 8, left: 8, bottom: 40 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis
              dataKey="nombre"
              tick={{ fontSize: 11, fill: '#6b7280' }}
              angle={-35}
              textAnchor="end"
              interval={0}
            />
            <YAxis
              tick={{ fontSize: 11, fill: '#6b7280' }}
              tickFormatter={v => `$${v}`}
            />
            <Tooltip
              formatter={(value) => [typeof value === 'number' ? formatCurrency(value) : value]}
              contentStyle={{ fontSize: 12, borderRadius: 8 }}
            />
            <Legend wrapperStyle={{ fontSize: 12, paddingTop: 12 }} />
            <Bar dataKey="Costo"  fill="#f97316" radius={[4, 4, 0, 0]} />
            <Bar dataKey="Precio" fill="#3b82f6" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Tabla */}
      <div className="bg-white rounded-xl border border-gray-200">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h3 className="font-semibold text-gray-900">Tabla de rentabilidad</h3>
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-500">Ordenar:</span>
            {btnOrden('margen_asc',  'Margen ↑')}
            {btnOrden('margen_desc', 'Margen ↓')}
            {btnOrden('nombre',      'Nombre')}
            {btnOrden('costo',       'Costo')}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left px-5 py-3 font-medium text-gray-600">Platillo</th>
                <th className="text-right px-4 py-3 font-medium text-gray-600">Costo</th>
                <th className="text-right px-4 py-3 font-medium text-gray-600">Precio</th>
                <th className="text-right px-4 py-3 font-medium text-gray-600">Ganancia</th>
                <th className="text-center px-4 py-3 font-medium text-gray-600">Margen</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {ordenados.map(p => (
                <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-5 py-3">
                    <p className="font-medium text-gray-900">{p.nombre}</p>
                    {p.categoria && <p className="text-xs text-gray-400">{p.categoria}</p>}
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-gray-600">
                    {formatCurrency(p.costo_calculado)}
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-gray-800">
                    {formatCurrency(p.precio_publico)}
                  </td>
                  <td className="px-4 py-3 text-right font-mono font-medium text-gray-800">
                    {formatCurrency(p.precio_publico - p.costo_calculado)}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-bold ${margenBadge[p.nivel]}`}>
                      {p.precio_publico > 0 ? formatPercent(p.margen) : '—'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
