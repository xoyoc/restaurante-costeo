'use client'

import Header from '@/components/layout/Header'
import RecetaForm from '@/components/recetas/RecetaForm'
import { useRecetas } from '@/hooks/useRecetas'
import { useIngredientes } from '@/hooks/useIngredientes'
import { useGuarniciones } from '@/hooks/useGuarniciones'

export default function NuevaRecetaPage() {
  const { crear }       = useRecetas()
  const { ingredientes } = useIngredientes()
  const { guarniciones } = useGuarniciones()

  return (
    <div className="flex flex-col flex-1 overflow-auto">
      <Header title="Nuevo platillo" />
      <RecetaForm
        ingredientes={ingredientes}
        guarniciones={guarniciones}
        onSave={(datos, lineas) => crear(datos, lineas)}
      />
    </div>
  )
}
