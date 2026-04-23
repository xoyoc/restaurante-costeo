'use client'

import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import toast from 'react-hot-toast'
import type { Database } from '@/lib/types/database'

type Platillo           = Database['public']['Tables']['platillos']['Row']
type RecetaIngrediente  = Database['public']['Tables']['receta_ingredientes']['Row']
type Ingrediente        = Database['public']['Tables']['ingredientes']['Row']
type UnidadMedida       = Database['public']['Tables']['unidades_medida']['Row']
type Guarnicion         = Database['public']['Tables']['guarniciones']['Row']

export type PlatilloConDetalle = Platillo & {
  costo_calculado?: number
  guarniciones: Guarnicion | null
  receta_ingredientes: (RecetaIngrediente & {
    ingredientes: Ingrediente & { unidades_medida: UnidadMedida }
  })[]
}

export type LineaReceta = {
  ingrediente_id: string
  cantidad:       number
  notas?:         string
}

export type PlatilloInput = {
  nombre:       string
  descripcion?: string
  categoria?:   string
  precio_publico: number
  guarnicion_id?: string | null
  incluye_agua:   boolean
  costo_agua:     number
}

export function useRecetas() {
  const [platillos, setPlatillos] = useState<PlatilloConDetalle[]>([])
  const [loading,   setLoading]   = useState(true)
  const [error,     setError]     = useState<string | null>(null)

  const supabase = createClient()

  const fetchPlatillos = useCallback(async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('platillos')
      .select(`
        *,
        guarniciones(*),
        receta_ingredientes(
          *,
          ingredientes(*, unidades_medida(*))
        )
      `)
      .eq('activo', true)
      .order('nombre')

    if (error) {
      setError(error.message)
    } else {
      // Calcular costo para cada platillo localmente
      const platillosConCosto = (data ?? []).map(p => {
        const costoIngredientes = (p.receta_ingredientes ?? []).reduce((sum: number, ri: RecetaIngrediente & { ingredientes: Ingrediente }) => {
          return sum + ri.cantidad * ri.ingredientes.costo_por_unidad * (1 + ri.ingredientes.porcentaje_merma / 100)
        }, 0)
        const costoGuarnicion = (p.guarniciones as Guarnicion | null)?.costo_total ?? 0
        const costoAgua = p.incluye_agua ? (p.costo_agua ?? 0) : 0
        return { ...p, costo_calculado: costoIngredientes + costoGuarnicion + costoAgua }
      })
      setPlatillos(platillosConCosto as PlatilloConDetalle[])
    }
    setLoading(false)
  }, [])

  useEffect(() => { fetchPlatillos() }, [fetchPlatillos])

  async function obtenerPlatillo(id: string): Promise<PlatilloConDetalle | null> {
    const { data, error } = await supabase
      .from('platillos')
      .select(`
        *,
        guarniciones(*),
        receta_ingredientes(
          *,
          ingredientes(*, unidades_medida(*))
        )
      `)
      .eq('id', id)
      .single()

    if (error || !data) return null
    return data as PlatilloConDetalle
  }

  async function crear(datos: PlatilloInput, lineas: LineaReceta[]) {
    const { data: platillo, error: errP } = await supabase
      .from('platillos')
      .insert({
        nombre:        datos.nombre,
        descripcion:   datos.descripcion || null,
        categoria:     datos.categoria   || null,
        precio_publico: datos.precio_publico,
        guarnicion_id: datos.guarnicion_id || null,
        incluye_agua:  datos.incluye_agua,
        costo_agua:    datos.costo_agua,
      })
      .select()
      .single()

    if (errP || !platillo) { toast.error(errP?.message ?? 'Error al crear'); return null }

    if (lineas.length > 0) {
      const { error: errI } = await supabase
        .from('receta_ingredientes')
        .insert(lineas.map(l => ({ platillo_id: platillo.id, ...l, notas: l.notas || null })))

      if (errI) { toast.error(errI.message); return null }
    }

    toast.success('Platillo creado')
    await fetchPlatillos()
    return platillo.id as string
  }

  async function actualizar(id: string, datos: PlatilloInput, lineas: LineaReceta[]) {
    const { error: errP } = await supabase
      .from('platillos')
      .update({
        nombre:        datos.nombre,
        descripcion:   datos.descripcion || null,
        categoria:     datos.categoria   || null,
        precio_publico: datos.precio_publico,
        guarnicion_id: datos.guarnicion_id || null,
        incluye_agua:  datos.incluye_agua,
        costo_agua:    datos.costo_agua,
        updated_at:    new Date().toISOString(),
      })
      .eq('id', id)

    if (errP) { toast.error(errP.message); return false }

    await supabase.from('receta_ingredientes').delete().eq('platillo_id', id)

    if (lineas.length > 0) {
      const { error: errI } = await supabase
        .from('receta_ingredientes')
        .insert(lineas.map(l => ({ platillo_id: id, ...l, notas: l.notas || null })))

      if (errI) { toast.error(errI.message); return false }
    }

    toast.success('Platillo actualizado')
    await fetchPlatillos()
    return true
  }

  async function eliminar(id: string) {
    const { error } = await supabase
      .from('platillos')
      .update({ activo: false, updated_at: new Date().toISOString() })
      .eq('id', id)

    if (error) { toast.error(error.message); return false }
    toast.success('Platillo eliminado')
    await fetchPlatillos()
    return true
  }

  return { platillos, loading, error, crear, actualizar, eliminar, obtenerPlatillo, refetch: fetchPlatillos }
}
