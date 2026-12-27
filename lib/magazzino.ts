// Regole del magazzino senza dipendenze: usate da server, client e test.

export type ProductKind = 'vendita' | 'salone'
export type ProductUnit = 'pz' | 'ml' | 'g'
export type MovementKind = 'carico' | 'vendita' | 'consumo' | 'rettifica'

export type Product = {
  id: string
  name: string
  brand: string
  category: string
  kind: ProductKind
  unit: ProductUnit
  stock: number
  reorder_level: number
  cost_cents: number
  price_cents: number | null
  supplier: string
  barcode: string | null
  notes: string
  is_active: boolean
}

export type StockMovement = {
  id: string
  product_id: string
  product_name: string
  unit: ProductUnit
  kind: MovementKind
  quantity: number
  note: string
  created_at: string
}

export const KIND_TEXT: Record<ProductKind, string> = { vendita: 'Da vendere', salone: 'Uso salone' }
export const MOVEMENT_TEXT: Record<MovementKind, string> = {
  carico: 'Carico',
  vendita: 'Vendita',
  consumo: 'Consumo',
  rettifica: 'Rettifica',
}

/** Da riordinare quando la giacenza scende alla soglia (soglia 0 = nessun avviso). */
export function isLowStock(product: Pick<Product, 'stock' | 'reorder_level'>): boolean {
  return product.reorder_level > 0 && product.stock <= product.reorder_level
}

/** Carico entra (+), vendita e consumo escono (-), la rettifica tiene il segno scelto. */
export function signedQuantity(kind: MovementKind, quantity: number): number {
  if (kind === 'carico') return Math.abs(quantity)
  if (kind === 'vendita' || kind === 'consumo') return -Math.abs(quantity)
  return quantity
}

export function quantityText(value: number, unit: ProductUnit): string {
  const number = new Intl.NumberFormat('it-IT', { maximumFractionDigits: 2 }).format(value)
  return unit === 'pz' ? `${number} pz` : `${number} ${unit}`
}

/** Valore del magazzino al costo: per ml e g il costo è per confezione da 1000 o da 1 pezzo. */
export function stockValueCents(products: Array<Pick<Product, 'stock' | 'cost_cents' | 'unit'>>): number {
  return Math.round(
    products.reduce((sum, p) => sum + Math.max(p.stock, 0) * (p.unit === 'pz' ? p.cost_cents : p.cost_cents / 1000), 0),
  )
}
