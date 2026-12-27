import 'server-only'
import { createAdminClient } from '@/lib/supabase/admin'
import { signedQuantity, type MovementKind, type Product, type StockMovement } from '@/lib/magazzino'
import type { z } from 'zod'
import type { productCreateSchema, productUpdateSchema } from '@/lib/validation/schemas'

const PRODUCT_COLUMNS =
  'id, name, brand, category, kind, unit, stock, reorder_level, cost_cents, price_cents, supplier, barcode, notes, is_active'

// numeric arriva da PostgREST come stringa: lo riportiamo a numero.
function toProduct(row: Record<string, unknown>): Product {
  return { ...(row as Product), stock: Number(row.stock), reorder_level: Number(row.reorder_level) }
}

export async function getProducts(): Promise<Product[]> {
  const { data, error } = await createAdminClient()
    .from('products')
    .select(PRODUCT_COLUMNS)
    .order('is_active', { ascending: false })
    .order('kind')
    .order('name')
  if (error) throw error
  return (data ?? []).map(toProduct)
}

export async function getRecentMovements(limit = 30): Promise<StockMovement[]> {
  const { data, error } = await createAdminClient()
    .from('stock_movements')
    .select('id, product_id, kind, quantity, note, created_at, products (name, unit)')
    .order('created_at', { ascending: false })
    .limit(limit)
  if (error) throw error
  return (data ?? []).map((row) => {
    const product = (Array.isArray(row.products) ? row.products[0] : row.products) as { name: string; unit: Product['unit'] } | null
    return {
      id: row.id,
      product_id: row.product_id,
      product_name: product?.name ?? 'Prodotto eliminato',
      unit: product?.unit ?? 'pz',
      kind: row.kind as MovementKind,
      quantity: Number(row.quantity),
      note: row.note,
      created_at: row.created_at,
    }
  })
}

type ProductInput = Omit<z.infer<typeof productCreateSchema>, 'action' | 'initialStock'>

function productRow(input: ProductInput) {
  return {
    name: input.name,
    brand: input.brand,
    category: input.category,
    kind: input.kind,
    unit: input.unit,
    reorder_level: input.reorderLevel,
    cost_cents: input.costCents,
    price_cents: input.priceCents,
    supplier: input.supplier,
    barcode: input.barcode || null,
    notes: input.notes,
  }
}

export async function createProduct(input: z.infer<typeof productCreateSchema>, createdBy: string): Promise<string> {
  const admin = createAdminClient()
  const { data, error } = await admin.from('products').insert(productRow(input)).select('id').single()
  if (error) throw error
  if (input.initialStock > 0) {
    await addMovement({ productId: data.id, kind: 'carico', quantity: input.initialStock, note: 'Giacenza iniziale' }, createdBy)
  }
  return data.id
}

export async function updateProduct(input: z.infer<typeof productUpdateSchema>): Promise<void> {
  const { error } = await createAdminClient()
    .from('products')
    .update({ ...productRow(input), is_active: input.isActive })
    .eq('id', input.id)
  if (error) throw error
}

/** Il movimento aggiorna la giacenza con il trigger del database. */
export async function addMovement(
  input: { productId: string; kind: MovementKind; quantity: number; note: string },
  createdBy: string,
): Promise<void> {
  const { error } = await createAdminClient().from('stock_movements').insert({
    product_id: input.productId,
    kind: input.kind,
    quantity: signedQuantity(input.kind, input.quantity),
    note: input.note,
    created_by: createdBy,
  })
  if (error) throw error
}
