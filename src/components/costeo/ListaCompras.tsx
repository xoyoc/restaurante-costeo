'use client'

import { useState } from 'react'
import { PlusIcon, TrashIcon, PrinterIcon } from '@heroicons/react/24/outline'
import { formatCurrency, formatCantidad } from '@/lib/utils/formatters'
import type { PlatilloCompleto, ItemListaCompras } from '@/hooks/useCosteo'

interface Props {
  platillos:            PlatilloCompleto[]
  generarListaCompras:  (sel: { platillo: PlatilloCompleto; cantidad: number }[]) => ItemListaCompras[]
}

type Seleccion = { key: number; platillo_id: string; cantidad: number }
let keyCounter = 0

export default function ListaCompras({ platillos, generarListaCompras }: Props) {
  const [selecciones, setSelecciones] = useState<Seleccion[]>([
    { key: ++keyCounter, platillo_id: '', cantidad: 1 },
  ])
  const [lista, setLista] = useState<ItemListaCompras[] | null>(null)

  function agregarFila() {
    setSelecciones(prev => [...prev, { key: ++keyCounter, platillo_id: '', cantidad: 1 }])
    setLista(null)
  }

  function eliminarFila(key: number) {
    setSelecciones(prev => prev.filter(s => s.key !== key))
    setLista(null)
  }

  function actualizar(key: number, campo: 'platillo_id' | 'cantidad', valor: string | number) {
    setSelecciones(prev => prev.map(s => s.key === key ? { ...s, [campo]: valor } : s))
    setLista(null)
  }

  function calcular() {
    const validas = selecciones
      .filter(s => s.platillo_id && s.cantidad > 0)
      .map(s => ({
        platillo: platillos.find(p => p.id === s.platillo_id)!,
        cantidad: s.cantidad,
      }))
      .filter(s => s.platillo)

    setLista(generarListaCompras(validas))
  }

  function imprimir() {
    window.print()
  }

  const totalCosto = lista?.reduce((s, i) => s + i.costo_total, 0) ?? 0

  return (
    <div className="space-y-6">
      {/* Selector de platillos */}
      <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-gray-900">Platillos a producir</h2>
          <button
            onClick={agregarFila}
            className="flex items-center gap-1 text-xs font-medium text-orange-600 hover:text-orange-700"
          >
            <PlusIcon className="w-3.5 h-3.5" />
            Agregar platillo
          </button>
        </div>

        <div className="space-y-2">
          {selecciones.map(sel => (
            <div key={sel.key} className="flex items-center gap-3">
              <select
                value={sel.platillo_id}
                onChange={e => actualizar(sel.key, 'platillo_id', e.target.value)}
                className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
              >
                <option value="">Seleccionar platillo…</option>
                {platillos.map(p => (
                  <option key={p.id} value={p.id}>{p.nombre}</option>
                ))}
              </select>

              <div className="flex items-center gap-2 shrink-0">
                <span className="text-sm text-gray-500">Cantidad:</span>
                <input
                  type="number" min="1" step="1"
                  value={sel.cantidad}
                  onChange={e => actualizar(sel.key, 'cantidad', parseInt(e.target.value) || 1)}
                  className="w-20 rounded-lg border border-gray-300 px-2 py-2 text-sm text-right focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
                <span className="text-xs text-gray-400">porciones</span>
              </div>

              {selecciones.length > 1 && (
                <button
                  onClick={() => eliminarFila(sel.key)}
                  className="p-1.5 text-gray-300 hover:text-red-500 transition-colors shrink-0"
                >
                  <TrashIcon className="w-4 h-4" />
                </button>
              )}
            </div>
          ))}
        </div>

        <button
          onClick={calcular}
          disabled={!selecciones.some(s => s.platillo_id && s.cantidad > 0)}
          className="w-full bg-orange-600 hover:bg-orange-700 disabled:opacity-50 text-white font-medium py-2 px-4 rounded-lg text-sm transition-colors"
        >
          Generar lista de compras
        </button>
      </div>

      {/* Lista generada */}
      {lista !== null && (
        <div className="bg-white rounded-xl border border-gray-200 print:border-0">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 print:hidden">
            <div>
              <h3 className="font-semibold text-gray-900">Lista de compras</h3>
              <p className="text-xs text-gray-400 mt-0.5">{lista.length} ingrediente{lista.length !== 1 ? 's' : ''} en total</p>
            </div>
            <button
              onClick={imprimir}
              className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 border border-gray-200 rounded-lg px-3 py-1.5 hover:bg-gray-50 transition-colors"
            >
              <PrinterIcon className="w-4 h-4" />
              Imprimir
            </button>
          </div>

          {lista.length === 0 ? (
            <div className="p-8 text-center text-gray-400 text-sm">
              No hay ingredientes para los platillos seleccionados.
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="text-left px-5 py-3 font-medium text-gray-600">Ingrediente</th>
                      <th className="text-right px-4 py-3 font-medium text-gray-600">Cantidad total</th>
                      <th className="text-right px-4 py-3 font-medium text-gray-600">Costo estimado</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {lista.map(item => (
                      <tr key={item.ingrediente_id} className="hover:bg-gray-50">
                        <td className="px-5 py-3 font-medium text-gray-800">{item.nombre}</td>
                        <td className="px-4 py-3 text-right font-mono text-gray-600">
                          {formatCantidad(item.cantidad_total, item.abreviatura)}
                        </td>
                        <td className="px-4 py-3 text-right font-mono text-gray-700">
                          {item.costo_total > 0 ? formatCurrency(item.costo_total) : <span className="text-amber-500 text-xs">sin precio</span>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="border-t-2 border-gray-200">
                    <tr>
                      <td colSpan={2} className="px-5 py-3 font-semibold text-gray-900">Total estimado</td>
                      <td className="px-4 py-3 text-right font-bold text-orange-600 font-mono">
                        {formatCurrency(totalCosto)}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  )
}
