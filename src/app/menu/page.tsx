import { createClient } from '@/lib/supabase/server'
import { formatCurrency } from '@/lib/utils/formatters'
import type { Database } from '@/lib/types/database'

type Platillo    = Database['public']['Tables']['platillos']['Row']
type Guarnicion  = Database['public']['Tables']['guarniciones']['Row']

type PlatilloPublico = Platillo & { guarniciones: Guarnicion | null }

const ORDEN_CATEGORIAS = ['Pizza', 'Entrada', 'Plato fuerte', 'Postre', 'Bebida', 'Otro']

export default async function MenuPage() {
  const supabase = await createClient()

  const { data } = await supabase
    .from('platillos')
    .select('*, guarniciones(nombre)')
    .eq('activo', true)
    .order('nombre')

  const platillos = (data ?? []) as PlatilloPublico[]

  // Agrupar por categoría manteniendo el orden definido
  const categorias = [
    ...ORDEN_CATEGORIAS.filter(c => platillos.some(p => p.categoria === c)),
    ...Array.from(new Set(platillos.filter(p => !ORDEN_CATEGORIAS.includes(p.categoria ?? '')).map(p => p.categoria ?? 'Otro'))),
  ]

  const porCategoria = (cat: string) => platillos.filter(p => (p.categoria ?? 'Otro') === cat)

  return (
    <div className="max-w-2xl mx-auto px-4 pb-16">

      {/* Header */}
      <header className="py-10 text-center border-b border-stone-800">
        <p className="text-orange-500 text-sm font-medium tracking-widest uppercase mb-2">
          Menú
        </p>
        <h1 className="text-4xl font-bold text-stone-100 tracking-tight">
          La Nostra Cucina
        </h1>
        <p className="text-stone-400 mt-2 text-sm">
          Pizzas artesanales · Ingredientes frescos
        </p>
      </header>

      {/* Sin platillos */}
      {platillos.length === 0 && (
        <div className="text-center py-20 text-stone-500">
          El menú estará disponible pronto.
        </div>
      )}

      {/* Secciones por categoría */}
      {categorias.map(categoria => (
        <section key={categoria} className="mt-10">
          {/* Título de categoría */}
          <div className="flex items-center gap-4 mb-6">
            <div className="h-px flex-1 bg-stone-800" />
            <h2 className="text-orange-500 text-xs font-bold tracking-widest uppercase px-2">
              {categoria}
            </h2>
            <div className="h-px flex-1 bg-stone-800" />
          </div>

          {/* Platillos */}
          <div className="space-y-px">
            {porCategoria(categoria).map((platillo, idx) => (
              <PlatilloItem key={platillo.id} platillo={platillo} idx={idx} />
            ))}
          </div>
        </section>
      ))}

      {/* Footer */}
      <footer className="mt-16 text-center text-stone-600 text-xs space-y-1 border-t border-stone-800 pt-8">
        <p>Los precios incluyen impuestos.</p>
        <p>Avísanos si tienes alguna alergia o restricción alimentaria.</p>
      </footer>
    </div>
  )
}

function PlatilloItem({ platillo, idx }: { platillo: PlatilloPublico; idx: number }) {
  return (
    <div className={`flex items-start justify-between gap-4 py-5 ${
      idx > 0 ? 'border-t border-stone-800/60' : ''
    }`}>
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline gap-2 flex-wrap">
          <h3 className="font-semibold text-stone-100">{platillo.nombre}</h3>
          {platillo.guarniciones && (
            <span className="text-xs text-stone-500">
              con {platillo.guarniciones.nombre}
            </span>
          )}
        </div>

        {platillo.descripcion && (
          <p className="text-stone-400 text-sm mt-1 leading-relaxed">
            {platillo.descripcion}
          </p>
        )}

        {platillo.incluye_agua && (
          <span className="inline-block mt-1.5 text-xs text-stone-500 bg-stone-800 px-2 py-0.5 rounded-full">
            incluye agua
          </span>
        )}
      </div>

      <div className="shrink-0 text-right">
        <span className="text-orange-400 font-bold text-lg">
          {platillo.precio_publico > 0
            ? formatCurrency(platillo.precio_publico)
            : <span className="text-stone-500 text-sm font-normal">consultar</span>
          }
        </span>
      </div>
    </div>
  )
}
