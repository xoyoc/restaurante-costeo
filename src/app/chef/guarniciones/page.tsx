'use client'

import { useState } from 'react'
import Header from '@/components/layout/Header'
import GuarnicionList from '@/components/guarniciones/GuarnicionList'
import GuarnicionForm from '@/components/guarniciones/GuarnicionForm'
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import { useGuarniciones } from '@/hooks/useGuarniciones'
import { useIngredientes } from '@/hooks/useIngredientes'
import { PlusIcon } from '@heroicons/react/24/outline'
import type { GuarnicionConIngredientes } from '@/hooks/useGuarniciones'

export default function GuarnicionesPage() {
  const { guarniciones, loading, error, crear, actualizar, eliminar } = useGuarniciones()
  const { ingredientes } = useIngredientes()

  const [modalAbierto,    setModalAbierto]    = useState(false)
  const [editando,        setEditando]        = useState<GuarnicionConIngredientes | null>(null)
  const [eliminando,      setEliminando]      = useState<GuarnicionConIngredientes | null>(null)
  const [loadingEliminar, setLoadingEliminar] = useState(false)

  function abrirNueva() {
    setEditando(null)
    setModalAbierto(true)
  }

  function abrirEditar(g: GuarnicionConIngredientes) {
    setEditando(g)
    setModalAbierto(true)
  }

  async function handleSave(
    datos: { nombre: string; descripcion?: string },
    lineas: { ingrediente_id: string; cantidad: number }[]
  ) {
    if (editando) return actualizar(editando.id, datos, lineas)
    return crear(datos, lineas)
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
        title="Guarniciones"
        action={
          <button
            onClick={abrirNueva}
            className="flex items-center gap-2 bg-orange-600 hover:bg-orange-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
          >
            <PlusIcon className="w-4 h-4" />
            Nueva guarnición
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
            Error al cargar guarniciones: {error}
          </div>
        )}

        {!loading && !error && (
          <GuarnicionList
            guarniciones={guarniciones}
            onEdit={abrirEditar}
            onDelete={setEliminando}
          />
        )}
      </main>

      <GuarnicionForm
        open={modalAbierto}
        onClose={() => setModalAbierto(false)}
        onSave={handleSave}
        ingredientes={ingredientes}
        inicial={editando}
      />

      <ConfirmDialog
        open={!!eliminando}
        onClose={() => setEliminando(null)}
        onConfirm={handleEliminar}
        loading={loadingEliminar}
        title="Eliminar guarnición"
        message={`¿Eliminar "${eliminando?.nombre}"? Los platillos que la usen quedarán sin guarnición asignada.`}
      />
    </div>
  )
}
