'use client'

import { useState } from 'react'
import Link from 'next/link'
import Header from '@/components/layout/Header'
import RecetaCard from '@/components/recetas/RecetaCard'
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import { useRecetas } from '@/hooks/useRecetas'
import { PlusIcon } from '@heroicons/react/24/outline'
import { useRouter } from 'next/navigation'
import type { PlatilloConDetalle } from '@/hooks/useRecetas'

const CATEGORIAS = ['Todas', 'Pizza', 'Entrada', 'Plato fuerte', 'Postre', 'Bebida', 'Otro']

export default function RecetasPage() {
  const { platillos, loading, error, eliminar } = useRecetas()
  const router = useRouter()

  const [categoriaFiltro, setCategoriaFiltro] = useState('Todas')
  const [eliminando,      setEliminando]      = useState<PlatilloConDetalle | null>(null)
  const [loadingEliminar, setLoadingEliminar] = useState(false)

  const filtrados = categoriaFiltro === 'Todas'
    ? platillos
    : platillos.filter(p => p.categoria === categoriaFiltro)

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
        title="Recetas"
        action={
          <Link
            href="/chef/recetas/nueva"
            className="flex items-center gap-2 bg-orange-600 hover:bg-orange-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
          >
            <PlusIcon className="w-4 h-4" />
            Nuevo platillo
          </Link>
        }
      />

      <main className="flex-1 p-6">
        {/* Filtros por categoría */}
        <div className="flex items-center gap-2 flex-wrap mb-6">
          {CATEGORIAS.map(cat => (
            <button
              key={cat}
              onClick={() => setCategoriaFiltro(cat)}
              className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                categoriaFiltro === cat
                  ? 'bg-orange-600 text-white'
                  : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {loading && (
          <div className="flex justify-center py-16">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-600" />
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg p-4">
            Error al cargar platillos: {error}
          </div>
        )}

        {!loading && !error && filtrados.length === 0 && (
          <div className="text-center py-16 text-gray-400 text-sm">
            {categoriaFiltro === 'Todas'
              ? 'No hay platillos registrados.'
              : `No hay platillos en la categoría "${categoriaFiltro}".`}
          </div>
        )}

        {!loading && !error && filtrados.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filtrados.map(p => (
              <RecetaCard
                key={p.id}
                platillo={p}
                onEdit={p => router.push(`/chef/recetas/${p.id}`)}
                onDelete={setEliminando}
              />
            ))}
          </div>
        )}
      </main>

      <ConfirmDialog
        open={!!eliminando}
        onClose={() => setEliminando(null)}
        onConfirm={handleEliminar}
        loading={loadingEliminar}
        title="Eliminar platillo"
        message={`¿Eliminar "${eliminando?.nombre}"? Esta acción lo desactivará del menú.`}
      />
    </div>
  )
}
