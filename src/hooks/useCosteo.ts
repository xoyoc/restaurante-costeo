'use client'

import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { Database } from '@/lib/types/database'

type Platillo           = Database['public']['Tables']['platillos']['Row']
type RecetaIngrediente  = Database['public']['Tables']['receta_ingredientes']['Row']
type GuarnicionIng      = Database['public']['Tables']['guarnicion_ingredientes']['Row']
type Ingrediente        = Database['public']['Tables']['ingredientes']['Row']
type UnidadMedida       = Database['public']['Tables']['unidades_medida']['Row']
type Guarnicion         = Database['public']['Tables']['guarniciones']['Row']

type IngConUnidad = Ingrediente & { unidades_medida: UnidadMedida }

export type GuarnicionConIng = Guarnicion & {
  guarnicion_ingredientes: (GuarnicionIng & { ingredientes: IngConUnidad })[]
}

export type PlatilloCompleto = Platillo & {
  costo_calculado: number
  guarniciones: GuarnicionConIng | null
  receta_ingredientes: (RecetaIngrediente & { ingredientes: IngConUnidad })[]
}

export type ItemListaCompras = {
  ingrediente_id: string
  nombre:         string
  abreviatura:    string
  cantidad_total: number
  costo_total:    number
}

function calcularCosto(p: PlatilloCompleto): number {
  const ci = p.receta_ingredientes.reduce((s, ri) =>
    s + ri.cantidad * ri.ingredientes.costo_por_unidad * (1 + ri.ingredientes.porcentaje_merma / 100), 0)
  const cg = p.guarniciones?.costo_total ?? 0
  const ca = p.incluye_agua ? (p.costo_agua ?? 0) : 0
  return ci + cg + ca
}

export function useCosteo() {
  const [platillos, setPlatillos] = useState<PlatilloCompleto[]>([])
  const [loading,   setLoading]   = useState(true)
  const [error,     setError]     = useState<string | null>(null)

  const supabase = createClient()

  const fetch = useCallback(async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('platillos')
      .select(`
        *,
        guarniciones(
          *,
          guarnicion_ingredientes(*, ingredientes(*, unidades_medida(*)))
        ),
        receta_ingredientes(*, ingredientes(*, unidades_medida(*)))
      `)
      .eq('activo', true)
      .order('nombre')

    if (error) { setError(error.message); setLoading(false); return }

    const con = (data ?? []).map(p => ({ ...p, costo_calculado: calcularCosto(p as PlatilloCompleto) }))
    setPlatillos(con as PlatilloCompleto[])
    setLoading(false)
  }, [])

  useEffect(() => { fetch() }, [fetch])

  function generarListaCompras(selecciones: { platillo: PlatilloCompleto; cantidad: number }[]): ItemListaCompras[] {
    const mapa: Record<string, ItemListaCompras> = {}

    for (const { platillo, cantidad } of selecciones) {
      if (cantidad <= 0) continue

      // Ingredientes directos de la receta
      for (const ri of platillo.receta_ingredientes) {
        const ing = ri.ingredientes
        const id  = ing.id
        if (!mapa[id]) mapa[id] = { ingrediente_id: id, nombre: ing.nombre, abreviatura: ing.unidades_medida.abreviatura, cantidad_total: 0, costo_total: 0 }
        const cant = ri.cantidad * cantidad
        mapa[id].cantidad_total += cant
        mapa[id].costo_total    += cant * ing.costo_por_unidad * (1 + ing.porcentaje_merma / 100)
      }

      // Ingredientes de la guarnición
      if (platillo.guarniciones) {
        for (const gi of platillo.guarniciones.guarnicion_ingredientes) {
          const ing = gi.ingredientes
          const id  = ing.id
          if (!mapa[id]) mapa[id] = { ingrediente_id: id, nombre: ing.nombre, abreviatura: ing.unidades_medida.abreviatura, cantidad_total: 0, costo_total: 0 }
          const cant = gi.cantidad * cantidad
          mapa[id].cantidad_total += cant
          mapa[id].costo_total    += cant * ing.costo_por_unidad * (1 + ing.porcentaje_merma / 100)
        }
      }
    }

    return Object.values(mapa).sort((a, b) => a.nombre.localeCompare(b.nombre))
  }

  return { platillos, loading, error, generarListaCompras }
}
