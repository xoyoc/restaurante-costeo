'use client'

import { useState } from 'react'
import Header from '@/components/layout/Header'
import IngredienteTable from '@/components/ingredientes/IngredienteTable'
import IngredienteForm from '@/components/ingredientes/IngredienteForm'
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import { useIngredientes } from '@/hooks/useIngredientes'
import { PlusIcon } from '@heroicons/react/24/outline'
import type { Database } from '@/lib/types/database'

type Ingrediente = Database['public']['Tables']['ingredientes']['Row']
type UnidadMedida = Database['public']['Tables']['unidades_medida']['Row']
type IngredienteConUnidad = Ingrediente & { unidades_medida: UnidadMedida }

export default function IngredientesPage() {
  const { ingredientes, unidades, loading, error, crear, actualizar, eliminar } = useIngredientes()

  const [modalAbierto,    setModalAbierto]    = useState(false)
  const [editando,        setEditando]        = useState<IngredienteConUnidad | null>(null)
  const [eliminando,      setEliminando]      = useState<IngredienteConUnidad | null>(null)
  const [loadingEliminar, setLoadingEliminar] = useState(false)

  function abrirNuevo() {
    setEditando(null)
    setModalAbierto(true)
  }

  function abrirEditar(ing: IngredienteConUnidad) {
    setEditando(ing)
    setModalAbierto(true)
  }

  async function handleSave(data: Parameters<typeof crear>[0]) {
    if (editando) return actualizar(editando.id, data)
    return crear(data)
  }

  async function handleEliminar() {
    if (!eliminando) return
    setLoadingEliminar(true)
    await eliminar(eliminando.id)
    setLoadingEliminar(false)
    setEliminando(null)
  }

  return (
    <div className="flex flex-col flex-1 overflow-auto">
      <Header
        title="Ingredientes"
        action={
          <button
            onClick={abrirNuevo}
            className="flex items-center gap-2 bg-orange-600 hover:bg-orange-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
          >
            <PlusIcon className="w-4 h-4" />
            Nuevo ingrediente
          </button>
        }
      />

      <main className="flex-1 p-6">
        {loading && (
          <div className="flex justify-center py-16">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-600" />
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg p-4">
            Error al cargar ingredientes: {error}
          </div>
        )}

        {!loading && !error && (
          <IngredienteTable
            ingredientes={ingredientes}
            onEdit={abrirEditar}
            onDelete={setEliminando}
          />
        )}
      </main>

      <IngredienteForm
        open={modalAbierto}
        onClose={() => setModalAbierto(false)}
        onSave={handleSave}
        unidades={unidades}
        inicial={editando}
      />

      <ConfirmDialog
        open={!!eliminando}
        onClose={() => setEliminando(null)}
        onConfirm={handleEliminar}
        loading={loadingEliminar}
        title="Eliminar ingrediente"
        message={`¿Eliminar "${eliminando?.nombre}"? Esta acción desactivará el ingrediente.`}
      />
    </div>
  )
}
