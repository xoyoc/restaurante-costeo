export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    minimumFractionDigits: 2,
  }).format(value)
}

export function formatPercent(value: number): string {
  return `${value.toFixed(1)}%`
}

export function formatCantidad(cantidad: number, abreviatura: string): string {
  return `${cantidad % 1 === 0 ? cantidad.toFixed(0) : cantidad.toFixed(2)} ${abreviatura}`
}
