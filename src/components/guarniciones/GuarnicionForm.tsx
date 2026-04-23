'use client'

import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { PlusIcon, TrashIcon } from '@heroicons/react/24/outline'
import Modal from '@/components/ui/Modal'
import { calcularCostoIngrediente } from '@/lib/utils/costeo'
import { formatCurrency } from '@/lib/utils/formatters'
import type { Database } from '@/lib/types/database'
import type { GuarnicionConIngredientes, LineaIngrediente } from '@/hooks/useGuarniciones'

type Ingrediente  = Database['public']['Tables']['ingredientes']['Row']
type UnidadMedida = Database['public']['Tables']['unidades_medida']['Row']
type IngredienteConUnidad = Ingrediente & { unidades_medida: UnidadMedida }

const schema = z.object({
  nombre:      z.string().min(1, 'El nombre es requerido').max(150),
  descripcion: z.string().optional().or(z.literal('')),
})
type FormValues = z.infer<typeof schema>

interface Props {
  open:        boolean
  onClose:     () => void
  onSave:      (datos: FormValues, lineas: LineaIngrediente[]) => Promise<boolean>
  ingredientes: IngredienteConUnidad[]
  inicial?:    GuarnicionConIngredientes | null
}

type LineaUI = {
  key:            number
  ingrediente_id: string
  cantidad:       number
}

let keyCounter = 0

export default function GuarnicionForm({ open, onClose, onSave, ingredientes, inicial }: Props) {
  const [lineas,    setLineas]    = useState<LineaUI[]>([])
  const [guardando, setGuardando] = useState(false)

  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { nombre: '', descripcion: '' },
  })

  useEffect(() => {
    if (!open) return
    if (inicial) {
      reset({ nombre: inicial.nombre, descripcion: inicial.descripcion ?? '' })
      setLineas(inicial.guarnicion_ingredientes.map(gi => ({
        key:            ++keyCounter,
        ingrediente_id: gi.ingrediente_id,
        cantidad:       gi.cantidad,
      })))
    } else {
      reset({ nombre: '', descripcion: '' })
      setLineas([])
    }
  }, [open, inicial, reset])

  function agregarLinea() {
    setLineas(prev => [...prev, { key: ++keyCounter, ingrediente_id: '', cantidad: 0 }])
  }

  function eliminarLinea(key: number) {
    setLineas(prev => prev.filter(l => l.key !== key))
  }

  function actualizarLinea(key: number, campo: 'ingrediente_id' | 'cantidad', valor: string | number) {
    setLineas(prev => prev.map(l => l.key === key ? { ...l, [campo]: valor } : l))
  }

  function costoLinea(linea: LineaUI): number {
    const ing = ingredientes.find(i => i.id === linea.ingrediente_id)
    if (!ing || !linea.cantidad) return 0
    return calcularCostoIngrediente(linea.cantidad, ing.costo_por_unidad, ing.porcentaje_merma)
  }

  const costoTotal = lineas.reduce((sum, l) => sum + costoLinea(l), 0)

  async function onSubmit(data: FormValues) {
    const lineasValidas = lineas.filter(l => l.ingrediente_id && l.cantidad > 0)
    setGuardando(true)
    const ok = await onSave(data, lineasValidas.map(({ ingrediente_id, cantidad }) => ({ ingrediente_id, cantidad })))
    setGuardando(false)
    if (ok) onClose()
  }

  const field = 'w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent'
  const label = 'block text-sm font-medium text-gray-700 mb-1'
  const err   = 'text-xs text-red-600 mt-1'

  return (
    <Modal open={open} onClose={onClose} title={inicial ? 'Editar guarnición' : 'Nueva guarnición'}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">

        {/* Datos generales */}
        <div>
          <label className={label}>Nombre *</label>
          <input {...register('nombre')} className={field} placeholder="Ej: Salsa de tomate" />
          {errors.nombre && <p className={err}>{errors.nombre.message}</p>}
        </div>

        <div>
          <label className={label}>Descripción</label>
          <textarea {...register('descripcion')} rows={2} className={field} placeholder="Descripción opcional…" />
        </div>

        {/* Ingredientes */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className={label + ' mb-0'}>Ingredientes</label>
            <button
              type="button"
              onClick={agregarLinea}
              className="flex items-center gap-1 text-xs font-medium text-orange-600 hover:text-orange-700"
            >
              <PlusIcon className="w-3.5 h-3.5" />
              Agregar ingrediente
            </button>
          </div>

          {lineas.length === 0 && (
            <p className="text-sm text-gray-400 italic py-3 text-center border border-dashed border-gray-200 rounded-lg">
              Sin ingredientes — haz clic en "Agregar ingrediente"
            </p>
          )}

          <div className="space-y-2">
            {lineas.map(linea => {
              const ing = ingredientes.find(i => i.id === linea.ingrediente_id)
              const subtotal = costoLinea(linea)

              return (
                <div key={linea.key} className="flex items-center gap-2 bg-gray-50 rounded-lg p-2">
                  {/* Selector de ingrediente */}
                  <select
                    value={linea.ingrediente_id}
                    onChange={e => actualizarLinea(linea.key, 'ingrediente_id', e.target.value)}
                    className="flex-1 rounded-md border border-gray-300 px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 bg-white"
                  >
                    <option value="">Seleccionar ingrediente…</option>
                    {ingredientes.map(i => (
                      <option key={i.id} value={i.id}>{i.nombre}</option>
                    ))}
                  </select>

                  {/* Cantidad */}
                  <div className="flex items-center gap-1 shrink-0">
                    <input
                      type="number"
                      min="0"
                      step="0.001"
                      value={linea.cantidad || ''}
                      onChange={e => actualizarLinea(linea.key, 'cantidad', parseFloat(e.target.value) || 0)}
                      placeholder="0"
                      className="w-20 rounded-md border border-gray-300 px-2 py-1.5 text-sm text-right focus:outline-none focus:ring-2 focus:ring-orange-500"
                    />
                    <span className="text-xs text-gray-400 w-7 shrink-0">
                      {ing?.unidades_medida.abreviatura ?? ''}
                    </span>
                  </div>

                  {/* Subtotal */}
                  <span className="text-xs font-mono text-gray-600 w-16 text-right shrink-0">
                    {subtotal > 0 ? formatCurrency(subtotal) : '—'}
                  </span>

                  {/* Eliminar */}
                  <button
                    type="button"
                    onClick={() => eliminarLinea(linea.key)}
                    className="p-1 text-gray-400 hover:text-red-500 transition-colors shrink-0"
                  >
                    <TrashIcon className="w-4 h-4" />
                  </button>
                </div>
              )
            })}
          </div>

          {/* Costo total */}
          {lineas.length > 0 && (
            <div className="flex justify-between items-center mt-3 pt-3 border-t border-gray-200">
              <span className="text-sm font-medium text-gray-700">Costo total por porción</span>
              <span className="text-base font-bold text-orange-600">{formatCurrency(costoTotal)}</span>
            </div>
          )}
        </div>

        {/* Acciones */}
        <div className="flex justify-end gap-3 pt-1">
          <button
            type="button" onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Cancelar
          </button>
          <button
            type="submit" disabled={guardando}
            className="px-4 py-2 text-sm font-medium text-white bg-orange-600 rounded-lg hover:bg-orange-700 disabled:opacity-60 transition-colors"
          >
            {guardando ? 'Guardando…' : inicial ? 'Guardar cambios' : 'Crear guarnición'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
