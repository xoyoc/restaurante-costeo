'use client'

import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import toast from 'react-hot-toast'
import type { Database } from '@/lib/types/database'

type Guarnicion            = Database['public']['Tables']['guarniciones']['Row']
type GuarnicionIngrediente = Database['public']['Tables']['guarnicion_ingredientes']['Row']
type Ingrediente           = Database['public']['Tables']['ingredientes']['Row']
type UnidadMedida          = Database['public']['Tables']['unidades_medida']['Row']

export type GuarnicionConIngredientes = Guarnicion & {
  guarnicion_ingredientes: (GuarnicionIngrediente & {
    ingredientes: Ingrediente & { unidades_medida: UnidadMedida }
  })[]
}

export type LineaIngrediente = {
  ingrediente_id: string
  cantidad: number
}

export function useGuarniciones() {
  const [guarniciones, setGuarniciones] = useState<GuarnicionConIngredientes[]>([])
  const [loading, setLoading]           = useState(true)
  const [error, setError]               = useState<string | null>(null)

  const supabase = createClient()

  const fetchGuarniciones = useCallback(async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('guarniciones')
      .select(`
        *,
        guarnicion_ingredientes(
          *,
          ingredientes(*, unidades_medida(*))
        )
      `)
      .eq('activo', true)
      .order('nombre')

    if (error) {
      setError(error.message)
    } else {
      setGuarniciones((data ?? []) as GuarnicionConIngredientes[])
    }
    setLoading(false)
  }, [])

  useEffect(() => { fetchGuarniciones() }, [fetchGuarniciones])

  async function crear(
    datos: { nombre: string; descripcion?: string },
    lineas: LineaIngrediente[]
  ) {
    const { data: guarnicion, error: errG } = await supabase
      .from('guarniciones')
      .insert({ nombre: datos.nombre, descripcion: datos.descripcion || null })
      .select()
      .single()

    if (errG || !guarnicion) { toast.error(errG?.message ?? 'Error al crear'); return false }

    if (lineas.length > 0) {
      const { error: errI } = await supabase
        .from('guarnicion_ingredientes')
        .insert(lineas.map(l => ({ guarnicion_id: guarnicion.id, ...l })))

      if (errI) { toast.error(errI.message); return false }
    }

    toast.success('Guarnición creada')
    await fetchGuarniciones()
    return true
  }

  async function actualizar(
    id: string,
    datos: { nombre: string; descripcion?: string },
    lineas: LineaIngrediente[]
  ) {
    const { error: errG } = await supabase
      .from('guarniciones')
      .update({ nombre: datos.nombre, descripcion: datos.descripcion || null, updated_at: new Date().toISOString() })
      .eq('id', id)

    if (errG) { toast.error(errG.message); return false }

    // Reemplazar todos los ingredientes
    await supabase.from('guarnicion_ingredientes').delete().eq('guarnicion_id', id)

    if (lineas.length > 0) {
      const { error: errI } = await supabase
        .from('guarnicion_ingredientes')
        .insert(lineas.map(l => ({ guarnicion_id: id, ...l })))

      if (errI) { toast.error(errI.message); return false }
    }

    toast.success('Guarnición actualizada')
    await fetchGuarniciones()
    return true
  }

  async function eliminar(id: string) {
    const { error } = await supabase
      .from('guarniciones')
      .update({ activo: false, updated_at: new Date().toISOString() })
      .eq('id', id)

    if (error) { toast.error(error.message); return false }
    toast.success('Guarnición eliminada')
    await fetchGuarniciones()
    return true
  }

  return { guarniciones, loading, error, crear, actualizar, eliminar, refetch: fetchGuarniciones }
}
