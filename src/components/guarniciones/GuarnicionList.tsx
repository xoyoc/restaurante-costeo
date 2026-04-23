'use client'

import { PencilIcon, TrashIcon, ChevronDownIcon, ChevronUpIcon } from '@heroicons/react/24/outline'
import { formatCurrency, formatCantidad } from '@/lib/utils/formatters'
import { useState } from 'react'
import type { GuarnicionConIngredientes } from '@/hooks/useGuarniciones'

interface Props {
  guarniciones: GuarnicionConIngredientes[]
  onEdit:       (g: GuarnicionConIngredientes) => void
  onDelete:     (g: GuarnicionConIngredientes) => void
}

export default function GuarnicionList({ guarniciones, onEdit, onDelete }: Props) {
  const [expandido, setExpandido] = useState<string | null>(null)

  if (guarniciones.length === 0) {
    return (
      <div className="text-center py-16 text-gray-400 text-sm">
        No hay guarniciones registradas.
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {guarniciones.map(g => {
        const abierto = expandido === g.id
        const numIngredientes = g.guarnicion_ingredientes.length

        return (
          <div key={g.id} className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            {/* Encabezado */}
            <div className="flex items-center gap-4 px-5 py-4">
              <button
                onClick={() => setExpandido(abierto ? null : g.id)}
                className="flex-1 flex items-center gap-3 text-left"
              >
                <span className={`transition-transform ${abierto ? 'rotate-0' : '-rotate-90'}`}>
                  {abierto
                    ? <ChevronDownIcon className="w-4 h-4 text-gray-400" />
                    : <ChevronDownIcon className="w-4 h-4 text-gray-400 -rotate-90" />
                  }
                </span>
                <div>
                  <p className="font-semibold text-gray-900">{g.nombre}</p>
                  {g.descripcion && (
                    <p className="text-xs text-gray-400 mt-0.5">{g.descripcion}</p>
                  )}
                </div>
              </button>

              <div className="flex items-center gap-4 shrink-0">
                <div className="text-right">
                  <p className="text-xs text-gray-400">{numIngredientes} ingrediente{numIngredientes !== 1 ? 's' : ''}</p>
                  <p className="font-bold text-orange-600">{formatCurrency(g.costo_total ?? 0)}</p>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => onEdit(g)}
                    className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                    title="Editar"
                  >
                    <PencilIcon className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => onDelete(g)}
                    className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                    title="Eliminar"
                  >
                    <TrashIcon className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Detalle de ingredientes */}
            {abierto && numIngredientes > 0 && (
              <div className="border-t border-gray-100 bg-gray-50 px-5 py-3">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-xs text-gray-400 uppercase tracking-wide">
                      <th className="text-left pb-2 font-medium">Ingrediente</th>
                      <th className="text-right pb-2 font-medium">Cantidad</th>
                      <th className="text-right pb-2 font-medium">Costo/unidad</th>
                      <th className="text-right pb-2 font-medium">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {g.guarnicion_ingredientes.map(gi => {
                      const ing = gi.ingredientes
                      const subtotal = gi.cantidad * ing.costo_por_unidad * (1 + ing.porcentaje_merma / 100)
                      return (
                        <tr key={gi.id}>
                          <td className="py-1.5 text-gray-700">
                            {ing.nombre}
                            {ing.porcentaje_merma > 0 && (
                              <span className="ml-1 text-xs text-gray-400">({ing.porcentaje_merma}% merma)</span>
                            )}
                          </td>
                          <td className="py-1.5 text-right text-gray-500">
                            {formatCantidad(gi.cantidad, ing.unidades_medida.abreviatura)}
                          </td>
                          <td className="py-1.5 text-right font-mono text-gray-500">
                            {formatCurrency(ing.costo_por_unidad)}
                          </td>
                          <td className="py-1.5 text-right font-mono font-medium text-gray-700">
                            {formatCurrency(subtotal)}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                  <tfoot>
                    <tr className="border-t border-gray-200">
                      <td colSpan={3} className="pt-2 text-sm font-medium text-gray-600">Total</td>
                      <td className="pt-2 text-right font-bold text-orange-600">{formatCurrency(g.costo_total ?? 0)}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            )}

            {abierto && numIngredientes === 0 && (
              <div className="border-t border-gray-100 bg-gray-50 px-5 py-4 text-sm text-gray-400 italic">
                Sin ingredientes — edita la guarnición para agregar.
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
