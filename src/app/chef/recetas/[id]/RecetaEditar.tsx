'use client'

import { useEffect, useState } from 'react'
import Header from '@/components/layout/Header'
import RecetaForm from '@/components/recetas/RecetaForm'
import { useRecetas } from '@/hooks/useRecetas'
import { useIngredientes } from '@/hooks/useIngredientes'
import { useGuarniciones } from '@/hooks/useGuarniciones'
import type { PlatilloConDetalle } from '@/hooks/useRecetas'

interface Props { id: string }

export default function RecetaEditar({ id }: Props) {
  const { obtenerPlatillo, actualizar } = useRecetas()
  const { ingredientes }                = useIngredientes()
  const { guarniciones }                = useGuarniciones()

  const [platillo, setPlatillo] = useState<PlatilloConDetalle | null>(null)
  const [loading,  setLoading]  = useState(true)

  useEffect(() => {
    obtenerPlatillo(id).then(p => {
      setPlatillo(p)
      setLoading(false)
    })
  }, [id])

  if (loading) {
    return (
      <div className="flex flex-col flex-1 overflow-auto">
        <Header title="Editar platillo" />
        <div className="flex justify-center py-16">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-600" />
        </div>
      </div>
    )
  }

  if (!platillo) {
    return (
      <div className="flex flex-col flex-1 overflow-auto">
        <Header title="Editar platillo" />
        <div className="p-6">
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg p-4">
            No se encontró el platillo.
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col flex-1 overflow-auto">
      <Header title={`Editar: ${platillo.nombre}`} />
      <RecetaForm
        inicial={platillo}
        ingredientes={ingredientes}
        guarniciones={guarniciones}
        onSave={(datos, lineas) => actualizar(id, datos, lineas)}
      />
    </div>
  )
}
