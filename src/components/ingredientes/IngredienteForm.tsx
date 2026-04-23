'use client'

import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import Modal from '@/components/ui/Modal'
import type { Database } from '@/lib/types/database'

type UnidadMedida   = Database['public']['Tables']['unidades_medida']['Row']
type Ingrediente    = Database['public']['Tables']['ingredientes']['Row']

const schema = z.object({
  nombre:           z.string().min(1, 'El nombre es requerido').max(150),
  unidad_id:        z.string().uuid('Selecciona una unidad'),
  costo_por_unidad: z.number({ error: 'Ingresa un número' }).min(0, 'El costo no puede ser negativo'),
  porcentaje_merma: z.number({ error: 'Ingresa un número' }).min(0).max(100, 'La merma debe ser entre 0 y 100'),
  proveedor:        z.string().max(200).optional().or(z.literal('')),
  notas:            z.string().optional().or(z.literal('')),
})

type FormValues = z.infer<typeof schema>

interface Props {
  open:       boolean
  onClose:    () => void
  onSave:     (data: FormValues) => Promise<boolean>
  unidades:   UnidadMedida[]
  inicial?:   Ingrediente | null
}

export default function IngredienteForm({ open, onClose, onSave, unidades, inicial }: Props) {
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      nombre: '', unidad_id: '', costo_por_unidad: 0,
      porcentaje_merma: 0, proveedor: '', notas: '',
    },
  })

  useEffect(() => {
    if (open && inicial) {
      reset({
        nombre:           inicial.nombre,
        unidad_id:        inicial.unidad_id,
        costo_por_unidad: inicial.costo_por_unidad,
        porcentaje_merma: inicial.porcentaje_merma,
        proveedor:        inicial.proveedor ?? '',
        notas:            inicial.notas ?? '',
      })
    } else if (open && !inicial) {
      reset({ nombre: '', unidad_id: '', costo_por_unidad: 0, porcentaje_merma: 0, proveedor: '', notas: '' })
    }
  }, [open, inicial, reset])

  async function onSubmit(data: FormValues) {
    const ok = await onSave(data)
    if (ok) onClose()
  }

  const field = 'w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent'
  const label = 'block text-sm font-medium text-gray-700 mb-1'
  const err   = 'text-xs text-red-600 mt-1'

  return (
    <Modal open={open} onClose={onClose} title={inicial ? 'Editar ingrediente' : 'Nuevo ingrediente'}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className={label}>Nombre *</label>
          <input {...register('nombre')} className={field} placeholder="Ej: Queso mozzarella" />
          {errors.nombre && <p className={err}>{errors.nombre.message}</p>}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={label}>Unidad de medida *</label>
            <select {...register('unidad_id')} className={field}>
              <option value="">Seleccionar…</option>
              {unidades.map(u => (
                <option key={u.id} value={u.id}>{u.nombre} ({u.abreviatura})</option>
              ))}
            </select>
            {errors.unidad_id && <p className={err}>{errors.unidad_id.message}</p>}
          </div>

          <div>
            <label className={label}>Costo por unidad ($) *</label>
            <input
              {...register('costo_por_unidad', { valueAsNumber: true })}
              type="number" step="0.0001" min="0"
              className={field}
              placeholder="0.00"
            />
            {errors.costo_por_unidad && <p className={err}>{errors.costo_por_unidad.message}</p>}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={label}>% Merma (0–100)</label>
            <input
              {...register('porcentaje_merma', { valueAsNumber: true })}
              type="number" step="0.01" min="0" max="100"
              className={field}
              placeholder="0"
            />
            {errors.porcentaje_merma && <p className={err}>{errors.porcentaje_merma.message}</p>}
          </div>

          <div>
            <label className={label}>Proveedor</label>
            <input {...register('proveedor')} className={field} placeholder="Ej: Sam's Club" />
          </div>
        </div>

        <div>
          <label className={label}>Notas</label>
          <textarea {...register('notas')} rows={2} className={field} placeholder="Observaciones opcionales…" />
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button" onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Cancelar
          </button>
          <button
            type="submit" disabled={isSubmitting}
            className="px-4 py-2 text-sm font-medium text-white bg-orange-600 rounded-lg hover:bg-orange-700 disabled:opacity-60 transition-colors"
          >
            {isSubmitting ? 'Guardando…' : inicial ? 'Guardar cambios' : 'Crear ingrediente'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
