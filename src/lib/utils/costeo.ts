import type { Database } from '@/lib/types/database'

type Ingrediente    = Database['public']['Tables']['ingredientes']['Row']
type RecetaIngrediente = Database['public']['Tables']['receta_ingredientes']['Row']
type UnidadMedida   = Database['public']['Tables']['unidades_medida']['Row']

type RecetaIngredienteDetalle = RecetaIngrediente & {
  ingredientes: Ingrediente & { unidades_medida: UnidadMedida }
}

export function calcularCostoIngrediente(
  cantidad: number,
  costoPorUnidad: number,
  porcentajeMerma: number
): number {
  return cantidad * costoPorUnidad * (1 + porcentajeMerma / 100)
}

export function calcularCostoReceta(ingredientes: RecetaIngredienteDetalle[]): number {
  return ingredientes.reduce((total, ri) => {
    return total + calcularCostoIngrediente(
      ri.cantidad,
      ri.ingredientes.costo_por_unidad,
      ri.ingredientes.porcentaje_merma
    )
  }, 0)
}

export function calcularMargen(precioPublico: number, costoTotal: number): number {
  if (precioPublico <= 0) return 0
  return ((precioPublico - costoTotal) / precioPublico) * 100
}

export function clasificarMargen(margen: number): 'bajo' | 'medio' | 'alto' {
  if (margen < 30) return 'bajo'
  if (margen < 50) return 'medio'
  return 'alto'
}

export function calcularCosteoProduccion(
  costoUnitario: number,
  precioPublico: number,
  cantidad: number
) {
  const costoTotal   = costoUnitario * cantidad
  const ingresoTotal = precioPublico * cantidad
  const ganancia     = ingresoTotal - costoTotal
  const margen       = calcularMargen(precioPublico, costoUnitario)
  return { costoTotal, ingresoTotal, ganancia, margen }
}
