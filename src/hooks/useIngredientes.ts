'use client'

import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import toast from 'react-hot-toast'
import type { Database } from '@/lib/types/database'

type Ingrediente    = Database['public']['Tables']['ingredientes']['Row']
type UnidadMedida   = Database['public']['Tables']['unidades_medida']['Row']
type IngredienteConUnidad = Ingrediente & { unidades_medida: UnidadMedida }

type IngredienteInput = Database['public']['Tables']['ingredientes']['Insert']

export function useIngredientes() {
  const [ingredientes, setIngredientes] = useState<IngredienteConUnidad[]>([])
  const [unidades, setUnidades]         = useState<UnidadMedida[]>([])
  const [loading, setLoading]           = useState(true)
  const [error, setError]               = useState<string | null>(null)

  const supabase = createClient()

  const fetchIngredientes = useCallback(async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('ingredientes')
      .select('*, unidades_medida(*)')
      .eq('activo', true)
      .order('nombre')

    if (error) {
      setError(error.message)
    } else {
      setIngredientes((data ?? []) as IngredienteConUnidad[])
    }
    setLoading(false)
  }, [])

  const fetchUnidades = useCallback(async () => {
    const { data } = await supabase.from('unidades_medida').select('*').order('nombre')
    setUnidades(data ?? [])
  }, [])

  useEffect(() => {
    fetchIngredientes()
    fetchUnidades()
  }, [fetchIngredientes, fetchUnidades])

  async function crear(datos: Omit<IngredienteInput, 'id' | 'created_at' | 'updated_at'>) {
    const { error } = await supabase.from('ingredientes').insert(datos)
    if (error) { toast.error(error.message); return false }
    toast.success('Ingrediente creado')
    await fetchIngredientes()
    return true
  }

  async function actualizar(id: string, datos: Partial<IngredienteInput>) {
    const { error } = await supabase
      .from('ingredientes')
      .update({ ...datos, updated_at: new Date().toISOString() })
      .eq('id', id)
    if (error) { toast.error(error.message); return false }
    toast.success('Ingrediente actualizado')
    await fetchIngredientes()
    return true
  }

  async function eliminar(id: string) {
    const { error } = await supabase
      .from('ingredientes')
      .update({ activo: false, updated_at: new Date().toISOString() })
      .eq('id', id)
    if (error) { toast.error(error.message); return false }
    toast.success('Ingrediente eliminado')
    await fetchIngredientes()
    return true
  }

  return { ingredientes, unidades, loading, error, crear, actualizar, eliminar, refetch: fetchIngredientes }
}
