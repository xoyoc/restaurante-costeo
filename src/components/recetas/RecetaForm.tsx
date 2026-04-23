'use client'

import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useRouter } from 'next/navigation'
import { PlusIcon, TrashIcon } from '@heroicons/react/24/outline'
import { formatCurrency, formatPercent } from '@/lib/utils/formatters'
import { calcularCostoIngrediente, calcularMargen, clasificarMargen } from '@/lib/utils/costeo'
import type { Database } from '@/lib/types/database'
import type { PlatilloConDetalle, PlatilloInput, LineaReceta } from '@/hooks/useRecetas'
import type { GuarnicionConIngredientes } from '@/hooks/useGuarniciones'

type Ingrediente  = Database['public']['Tables']['ingredientes']['Row']
type UnidadMedida = Database['public']['Tables']['unidades_medida']['Row']
type IngredienteConUnidad = Ingrediente & { unidades_medida: UnidadMedida }

const CATEGORIAS = ['Pizza', 'Entrada', 'Plato fuerte', 'Postre', 'Bebida', 'Otro']

const schema = z.object({
  nombre:         z.string().min(1, 'El nombre es requerido').max(200),
  descripcion:    z.string().optional().or(z.literal('')),
  categoria:      z.string().optional().or(z.literal('')),
  precio_publico: z.number({ error: 'Ingresa un número' }).min(0, 'El precio no puede ser negativo'),
  guarnicion_id:  z.string().optional().or(z.literal('')),
  incluye_agua:   z.boolean(),
  costo_agua:     z.number({ error: 'Ingresa un número' }).min(0),
})
type FormValues = z.infer<typeof schema>

type LineaUI = {
  key:            number
  ingrediente_id: string
  cantidad:       number
  notas:          string
}

let keyCounter = 0

interface Props {
  inicial?:     PlatilloConDetalle | null
  ingredientes: IngredienteConUnidad[]
  guarniciones: GuarnicionConIngredientes[]
  onSave:       (datos: PlatilloInput, lineas: LineaReceta[]) => Promise<string | boolean | null>
}

export default function RecetaForm({ inicial, ingredientes, guarniciones, onSave }: Props) {
  const router    = useRouter()
  const [lineas,    setLineas]    = useState<LineaUI[]>([])
  const [guardando, setGuardando] = useState(false)

  const { register, handleSubmit, watch, reset, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      nombre: '', descripcion: '', categoria: '', precio_publico: 0,
      guarnicion_id: '', incluye_agua: false, costo_agua: 0,
    },
  })

  const watchAll = watch()

  // Poblar formulario al editar
  useEffect(() => {
    if (inicial) {
      reset({
        nombre:         inicial.nombre,
        descripcion:    inicial.descripcion    ?? '',
        categoria:      inicial.categoria      ?? '',
        precio_publico: inicial.precio_publico,
        guarnicion_id:  inicial.guarnicion_id  ?? '',
        incluye_agua:   inicial.incluye_agua   ?? false,
        costo_agua:     inicial.costo_agua     ?? 0,
      })
      setLineas(inicial.receta_ingredientes.map(ri => ({
        key:            ++keyCounter,
        ingrediente_id: ri.ingrediente_id,
        cantidad:       ri.cantidad,
        notas:          ri.notas ?? '',
      })))
    }
  }, [inicial, reset])

  // ── Cálculos de costo en tiempo real ──────────────────────────────
  function costoLinea(linea: LineaUI): number {
    const ing = ingredientes.find(i => i.id === linea.ingrediente_id)
    if (!ing || !linea.cantidad) return 0
    return calcularCostoIngrediente(linea.cantidad, ing.costo_por_unidad, ing.porcentaje_merma)
  }

  const costoIngredientes = lineas.reduce((sum, l) => sum + costoLinea(l), 0)
  const guarnicionSel     = guarniciones.find(g => g.id === watchAll.guarnicion_id)
  const costoGuarnicion   = guarnicionSel?.costo_total ?? 0
  const costoAgua         = watchAll.incluye_agua ? (watchAll.costo_agua ?? 0) : 0
  const costoTotal        = costoIngredientes + costoGuarnicion + costoAgua
  const margen            = calcularMargen(watchAll.precio_publico ?? 0, costoTotal)
  const nivelMargen       = clasificarMargen(margen)

  const margenColor = {
    bajo:  'text-red-600',
    medio: 'text-yellow-600',
    alto:  'text-green-600',
  }

  // ── Manejo de líneas ───────────────────────────────────────────────
  function agregarLinea() {
    setLineas(prev => [...prev, { key: ++keyCounter, ingrediente_id: '', cantidad: 0, notas: '' }])
  }

  function eliminarLinea(key: number) {
    setLineas(prev => prev.filter(l => l.key !== key))
  }

  function actualizarLinea(key: number, campo: keyof Omit<LineaUI, 'key'>, valor: string | number) {
    setLineas(prev => prev.map(l => l.key === key ? { ...l, [campo]: valor } : l))
  }

  // ── Submit ─────────────────────────────────────────────────────────
  async function onSubmit(data: FormValues) {
    const lineasValidas = lineas.filter(l => l.ingrediente_id && l.cantidad > 0)
    const datos: PlatilloInput = {
      nombre:         data.nombre,
      descripcion:    data.descripcion,
      categoria:      data.categoria,
      precio_publico: data.precio_publico,
      guarnicion_id:  data.guarnicion_id || null,
      incluye_agua:   data.incluye_agua,
      costo_agua:     data.costo_agua,
    }
    setGuardando(true)
    const resultado = await onSave(datos, lineasValidas.map(({ ingrediente_id, cantidad, notas }) => ({ ingrediente_id, cantidad, notas })))
    setGuardando(false)
    if (resultado) router.push('/chef/recetas')
  }

  // ── Estilos comunes ───────────────────────────────────────────────
  const field = 'w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent'
  const lbl   = 'block text-sm font-medium text-gray-700 mb-1'
  const err   = 'text-xs text-red-600 mt-1'

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex gap-6 p-6">

      {/* ── Columna principal ── */}
      <div className="flex-1 min-w-0 space-y-6">

        {/* Información general */}
        <section className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
          <h2 className="font-semibold text-gray-900">Información general</h2>

          <div>
            <label className={lbl}>Nombre del platillo *</label>
            <input {...register('nombre')} className={field} placeholder="Ej: Pizza 4 Formaggi" />
            {errors.nombre && <p className={err}>{errors.nombre.message}</p>}
          </div>

          <div>
            <label className={lbl}>Descripción</label>
            <textarea {...register('descripcion')} rows={2} className={field} placeholder="Descripción para el menú…" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={lbl}>Categoría</label>
              <select {...register('categoria')} className={field}>
                <option value="">Sin categoría</option>
                {CATEGORIAS.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className={lbl}>Precio al público ($) *</label>
              <input
                {...register('precio_publico', { valueAsNumber: true })}
                type="number" step="0.01" min="0"
                className={field} placeholder="0.00"
              />
              {errors.precio_publico && <p className={err}>{errors.precio_publico.message}</p>}
            </div>
          </div>
        </section>

        {/* Ingredientes */}
        <section className="bg-white rounded-xl border border-gray-200 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-gray-900">Ingredientes</h2>
            <button
              type="button" onClick={agregarLinea}
              className="flex items-center gap-1 text-xs font-medium text-orange-600 hover:text-orange-700"
            >
              <PlusIcon className="w-3.5 h-3.5" />
              Agregar ingrediente
            </button>
          </div>

          {lineas.length === 0 && (
            <p className="text-sm text-gray-400 italic py-4 text-center border border-dashed border-gray-200 rounded-lg">
              Sin ingredientes — haz clic en "Agregar ingrediente"
            </p>
          )}

          <div className="space-y-2">
            {lineas.map(linea => {
              const ing      = ingredientes.find(i => i.id === linea.ingrediente_id)
              const subtotal = costoLinea(linea)
              return (
                <div key={linea.key} className="grid grid-cols-[1fr_80px_24px_100px_28px] gap-2 items-center bg-gray-50 rounded-lg px-3 py-2">
                  {/* Selector */}
                  <select
                    value={linea.ingrediente_id}
                    onChange={e => actualizarLinea(linea.key, 'ingrediente_id', e.target.value)}
                    className="rounded-md border border-gray-300 px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 bg-white"
                  >
                    <option value="">Seleccionar…</option>
                    {ingredientes.map(i => (
                      <option key={i.id} value={i.id}>{i.nombre}</option>
                    ))}
                  </select>

                  {/* Cantidad */}
                  <div className="flex items-center gap-1">
                    <input
                      type="number" min="0" step="0.001"
                      value={linea.cantidad || ''}
                      onChange={e => actualizarLinea(linea.key, 'cantidad', parseFloat(e.target.value) || 0)}
                      placeholder="0"
                      className="w-full rounded-md border border-gray-300 px-2 py-1.5 text-sm text-right focus:outline-none focus:ring-2 focus:ring-orange-500"
                    />
                  </div>

                  {/* Abreviatura unidad */}
                  <span className="text-xs text-gray-400 text-center">
                    {ing?.unidades_medida.abreviatura ?? ''}
                  </span>

                  {/* Notas */}
                  <input
                    type="text"
                    value={linea.notas}
                    onChange={e => actualizarLinea(linea.key, 'notas', e.target.value)}
                    placeholder="Notas…"
                    className="rounded-md border border-gray-300 px-2 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />

                  {/* Subtotal + eliminar */}
                  <div className="flex flex-col items-end gap-0.5">
                    <span className="text-xs font-mono text-gray-500">
                      {subtotal > 0 ? formatCurrency(subtotal) : '—'}
                    </span>
                    <button
                      type="button" onClick={() => eliminarLinea(linea.key)}
                      className="text-gray-300 hover:text-red-500 transition-colors"
                    >
                      <TrashIcon className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </section>

        {/* Guarnición */}
        <section className="bg-white rounded-xl border border-gray-200 p-5 space-y-3">
          <h2 className="font-semibold text-gray-900">Guarnición</h2>
          <select {...register('guarnicion_id')} className={field}>
            <option value="">Sin guarnición</option>
            {guarniciones.map(g => (
              <option key={g.id} value={g.id}>
                {g.nombre} — {formatCurrency(g.costo_total ?? 0)}
              </option>
            ))}
          </select>
          {guarnicionSel && (
            <p className="text-xs text-gray-500">
              Costo incluido: <span className="font-medium">{formatCurrency(guarnicionSel.costo_total ?? 0)}</span>
            </p>
          )}
        </section>

        {/* Agua */}
        <section className="bg-white rounded-xl border border-gray-200 p-5">
          <h2 className="font-semibold text-gray-900 mb-3">Agua</h2>
          <div className="flex items-center gap-4">
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input type="checkbox" {...register('incluye_agua')} className="w-4 h-4 rounded accent-orange-600" />
              <span className="text-sm text-gray-700">Incluye agua</span>
            </label>
            {watchAll.incluye_agua && (
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-500">Costo ($)</span>
                <input
                  {...register('costo_agua', { valueAsNumber: true })}
                  type="number" step="0.01" min="0"
                  className="w-24 rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>
            )}
          </div>
        </section>

        {/* Botones */}
        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={() => router.push('/chef/recetas')}
            className="px-5 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Cancelar
          </button>
          <button
            type="submit" disabled={guardando}
            className="px-5 py-2 text-sm font-medium text-white bg-orange-600 rounded-lg hover:bg-orange-700 disabled:opacity-60 transition-colors"
          >
            {guardando ? 'Guardando…' : inicial ? 'Guardar cambios' : 'Crear platillo'}
          </button>
        </div>
      </div>

      {/* ── Panel de costeo ── */}
      <div className="w-64 shrink-0">
        <div className="sticky top-6 bg-white rounded-xl border border-gray-200 p-5 space-y-4">
          <h2 className="font-semibold text-gray-900">Resumen de costo</h2>

          <div className="space-y-2 text-sm">
            <div className="flex justify-between text-gray-600">
              <span>Ingredientes</span>
              <span className="font-mono">{formatCurrency(costoIngredientes)}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Guarnición</span>
              <span className="font-mono">{formatCurrency(costoGuarnicion)}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Agua</span>
              <span className="font-mono">{formatCurrency(costoAgua)}</span>
            </div>
          </div>

          <div className="border-t border-gray-200 pt-3 space-y-2">
            <div className="flex justify-between font-semibold text-gray-900">
              <span>Costo total</span>
              <span className="font-mono">{formatCurrency(costoTotal)}</span>
            </div>
            <div className="flex justify-between text-gray-600 text-sm">
              <span>Precio público</span>
              <span className="font-mono">{formatCurrency(watchAll.precio_publico ?? 0)}</span>
            </div>
          </div>

          <div className="border-t border-gray-200 pt-3">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-gray-700">Margen</span>
              <span className={`text-2xl font-bold ${margenColor[nivelMargen]}`}>
                {(watchAll.precio_publico ?? 0) > 0 ? formatPercent(margen) : '—'}
              </span>
            </div>
            <div className="mt-2 h-2 rounded-full bg-gray-100 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  nivelMargen === 'alto' ? 'bg-green-500' :
                  nivelMargen === 'medio' ? 'bg-yellow-500' : 'bg-red-500'
                }`}
                style={{ width: `${Math.min(Math.max(margen, 0), 100)}%` }}
              />
            </div>
            <p className="text-xs text-gray-400 mt-1">
              {nivelMargen === 'alto' ? 'Margen saludable (>50%)' :
               nivelMargen === 'medio' ? 'Margen aceptable (30–50%)' :
               'Margen bajo (<30%)'}
            </p>
          </div>

          {costoTotal > 0 && (watchAll.precio_publico ?? 0) > 0 && (
            <div className="bg-gray-50 rounded-lg p-3 text-xs text-gray-500 space-y-1">
              <div className="flex justify-between">
                <span>Ganancia por unidad</span>
                <span className="font-mono font-medium text-gray-700">
                  {formatCurrency((watchAll.precio_publico ?? 0) - costoTotal)}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </form>
  )
}
