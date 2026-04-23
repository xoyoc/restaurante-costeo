import Header from '@/components/layout/Header'
import { createClient } from '@/lib/supabase/server'
import { formatCurrency } from '@/lib/utils/formatters'
import Link from 'next/link'
import { BeakerIcon, BookOpenIcon, Squares2X2Icon, ChartBarIcon } from '@heroicons/react/24/outline'

export default async function ChefDashboard() {
  const supabase = await createClient()

  const [{ count: totalIngredientes }, { count: totalPlatillos }, { count: totalGuarniciones }] =
    await Promise.all([
      supabase.from('ingredientes').select('*', { count: 'exact', head: true }).eq('activo', true),
      supabase.from('platillos').select('*', { count: 'exact', head: true }).eq('activo', true),
      supabase.from('guarniciones').select('*', { count: 'exact', head: true }).eq('activo', true),
    ])

  const stats = [
    { label: 'Ingredientes',  value: totalIngredientes ?? 0, href: '/chef/ingredientes', icon: BeakerIcon,      color: 'text-blue-600 bg-blue-50' },
    { label: 'Guarniciones',  value: totalGuarniciones ?? 0, href: '/chef/guarniciones', icon: Squares2X2Icon,  color: 'text-purple-600 bg-purple-50' },
    { label: 'Platillos',     value: totalPlatillos ?? 0,    href: '/chef/recetas',      icon: BookOpenIcon,    color: 'text-green-600 bg-green-50' },
    { label: 'Ver costeo',    value: '→',                    href: '/chef/costeo',       icon: ChartBarIcon,    color: 'text-orange-600 bg-orange-50' },
  ]

  return (
    <div className="flex flex-col flex-1 overflow-auto">
      <Header title="Dashboard" />
      <main className="p-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map(({ label, value, href, icon: Icon, color }) => (
            <Link
              key={href}
              href={href}
              className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-shadow"
            >
              <div className={`inline-flex p-2 rounded-lg ${color} mb-3`}>
                <Icon className="w-5 h-5" />
              </div>
              <p className="text-2xl font-bold text-gray-900">{value}</p>
              <p className="text-sm text-gray-500 mt-0.5">{label}</p>
            </Link>
          ))}
        </div>
      </main>
    </div>
  )
}
