'use client'

import { useState } from 'react'
import { PencilIcon, TrashIcon } from '@heroicons/react/24/outline'
import { formatCurrency } from '@/lib/utils/formatters'
import type { Database } from '@/lib/types/database'

type Ingrediente  = Database['public']['Tables']['ingredientes']['Row']
type UnidadMedida = Database['public']['Tables']['unidades_medida']['Row']
type IngredienteConUnidad = Ingrediente & { unidades_medida: UnidadMedida }

interface Props {
  ingredientes: IngredienteConUnidad[]
  onEdit:   (i: IngredienteConUnidad) => void
  onDelete: (i: IngredienteConUnidad) => void
}

export default function IngredienteTable({ ingredientes, onEdit, onDelete }: Props) {
  const [busqueda, setBusqueda] = useState('')
  const [orden,    setOrden]    = useState<'nombre' | 'costo'>('nombre')

  const filtrados = ingredientes
    .filter(i => i.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
                 (i.proveedor ?? '').toLowerCase().includes(busqueda.toLowerCase()))
    .sort((a, b) => orden === 'nombre'
      ? a.nombre.localeCompare(b.nombre)
      : b.costo_por_unidad - a.costo_por_unidad
    )

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <input
          type="search"
          value={busqueda}
          onChange={e => setBusqueda(e.target.value)}
          placeholder="Buscar por nombre o proveedor…"
          className="flex-1 max-w-xs rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
        />
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <span>Ordenar:</span>
          <button
            onClick={() => setOrden('nombre')}
            className={`px-2 py-1 rounded ${orden === 'nombre' ? 'bg-orange-100 text-orange-700 font-medium' : 'hover:bg-gray-100'}`}
          >
            Nombre
          </button>
          <button
            onClick={() => setOrden('costo')}
            className={`px-2 py-1 rounded ${orden === 'costo' ? 'bg-orange-100 text-orange-700 font-medium' : 'hover:bg-gray-100'}`}
          >
            Costo
          </button>
        </div>
      </div>

      {filtrados.length === 0 ? (
        <div className="text-center py-12 text-gray-400 text-sm">
          {busqueda ? 'Sin resultados para esa búsqueda.' : 'No hay ingredientes registrados.'}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Nombre</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Unidad</th>
                <th className="text-right px-4 py-3 font-medium text-gray-600">Costo / unidad</th>
                <th className="text-right px-4 py-3 font-medium text-gray-600">Merma %</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Proveedor</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtrados.map(ing => (
                <tr key={ing.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3 font-medium text-gray-900">
                    {ing.nombre}
                    {ing.notas && (
                      <p className="text-xs text-gray-400 font-normal truncate max-w-[200px]">{ing.notas}</p>
                    )}
                  </td>
                  <td className="px-4 py-3 text-gray-500">
                    {ing.unidades_medida.nombre}
                    <span className="ml-1 text-xs text-gray-400">({ing.unidades_medida.abreviatura})</span>
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-gray-800">
                    {formatCurrency(ing.costo_por_unidad)}
                    {ing.costo_por_unidad === 0 && (
                      <span className="ml-1 text-xs text-amber-500">⚠ pendiente</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right text-gray-500">
                    {ing.porcentaje_merma > 0 ? `${ing.porcentaje_merma}%` : '—'}
                  </td>
                  <td className="px-4 py-3 text-gray-500">{ing.proveedor ?? '—'}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => onEdit(ing)}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                        title="Editar"
                      >
                        <PencilIcon className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onDelete(ing)}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                        title="Eliminar"
                      >
                        <TrashIcon className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="px-4 py-2 border-t border-gray-100 text-xs text-gray-400">
            {filtrados.length} ingrediente{filtrados.length !== 1 ? 's' : ''}
          </div>
        </div>
      )}
    </div>
  )
}
