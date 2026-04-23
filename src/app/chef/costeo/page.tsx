'use client'

import { useState } from 'react'
import Header from '@/components/layout/Header'
import CalculadoraProduccion from '@/components/costeo/CalculadoraProduccion'
import ReporteCosteo from '@/components/costeo/ReporteCosteo'
import ListaCompras from '@/components/costeo/ListaCompras'
import { useCosteo } from '@/hooks/useCosteo'
import { CalculatorIcon, ChartBarIcon, ShoppingCartIcon } from '@heroicons/react/24/outline'

type Tab = 'calculadora' | 'reporte' | 'compras'

const tabs: { id: Tab; label: string; icon: React.ElementType }[] = [
  { id: 'calculadora', label: 'Calculadora',    icon: CalculatorIcon  },
  { id: 'reporte',     label: 'Reporte',         icon: ChartBarIcon    },
  { id: 'compras',     label: 'Lista de compras', icon: ShoppingCartIcon },
]

export default function CosteoPage() {
  const { platillos, loading, error, generarListaCompras } = useCosteo()
  const [tab, setTab] = useState<Tab>('calculadora')

  return (
    <div className="flex flex-col flex-1 overflow-auto">
      <Header title="Costeo y reportes" />

      {/* Tabs */}
      <div className="bg-white border-b border-gray-200 px-6">
        <div className="flex gap-1">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                tab === id
                  ? 'border-orange-600 text-orange-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </div>
      </div>

      <main className="flex-1 p-6">
        {loading && (
          <div className="flex justify-center py-16">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-600" />
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg p-4">
            Error al cargar datos: {error}
          </div>
        )}

        {!loading && !error && (
          <>
            {tab === 'calculadora' && <CalculadoraProduccion platillos={platillos} />}
            {tab === 'reporte'     && <ReporteCosteo         platillos={platillos} />}
            {tab === 'compras'     && (
              <ListaCompras
                platillos={platillos}
                generarListaCompras={generarListaCompras}
              />
            )}
          </>
        )}
      </main>
    </div>
  )
}
