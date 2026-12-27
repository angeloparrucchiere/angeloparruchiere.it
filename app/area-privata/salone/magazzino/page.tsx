import type { Metadata } from 'next'
import { MagazzinoView } from '@/components/agenda/magazzino-view'
import { getProducts, getRecentMovements } from '@/lib/db/magazzino'
import { MOVEMENT_TEXT, isLowStock, quantityText, stockValueCents } from '@/lib/magazzino'
import { euro } from '@/lib/agenda-format'

export const metadata: Metadata = { title: 'Magazzino' }
export const dynamic = 'force-dynamic'

const dateFormat = new Intl.DateTimeFormat('it-IT', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Rome' })

export default async function MagazzinoPage() {
  let failed = false
  const [products, movements] = await Promise.all([
    getProducts().catch(() => {
      failed = true
      return []
    }),
    getRecentMovements().catch(() => {
      failed = true
      return []
    }),
  ])
  const active = products.filter((product) => product.is_active)
  const low = active.filter(isLowStock)

  return (
    <div className='space-y-8 px-4 py-6'>
      <div>
        <p className='eyebrow !text-gold-soft'>Gestionale</p>
        <h1 className='mt-2 text-4xl'>Magazzino.</h1>
      </div>

      {failed && (
        <p className='rounded-lg border border-danger/40 bg-danger/10 px-4 py-3 text-sm text-paper' role='alert'>
          Non riesco a leggere il database. Controlla che il progetto Supabase sia attivo, che le chiavi siano su Vercel e che la
          migrazione del magazzino sia applicata.
        </p>
      )}

      <div className='grid grid-cols-3 gap-2'>
        <Stat label='Prodotti' value={String(active.length)} />
        <Stat label='Da riordinare' value={String(low.length)} highlight={low.length > 0} />
        <Stat label='Valore' value={euro(stockValueCents(active))} />
      </div>

      <MagazzinoView products={products} />

      <section className='space-y-3'>
        <h2 className='text-2xl'>Ultimi movimenti</h2>
        {movements.length === 0 ? (
          <p className='rounded-2xl border border-paper/10 bg-paper/5 p-4 text-sm text-paper/60'>Nessun movimento.</p>
        ) : (
          <ul className='divide-y divide-paper/10 overflow-hidden rounded-2xl border border-paper/10 bg-paper/5 text-sm'>
            {movements.map((movement) => (
              <li key={movement.id} className='flex items-center justify-between gap-3 px-4 py-3'>
                <span className='min-w-0'>
                  <span className='block truncate'>{movement.product_name}</span>
                  <span className='block truncate text-xs text-paper/50'>
                    {MOVEMENT_TEXT[movement.kind]} · {dateFormat.format(new Date(movement.created_at))}
                    {movement.note ? ` · ${movement.note}` : ''}
                  </span>
                </span>
                <span className={`shrink-0 font-medium ${movement.quantity > 0 ? 'text-[#7fc4a0]' : 'text-paper/80'}`}>
                  {movement.quantity > 0 ? '+' : ''}
                  {quantityText(movement.quantity, movement.unit)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}

function Stat({ label, value, highlight = false }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className={`rounded-2xl border p-3 ${highlight ? 'border-gold bg-gold/10' : 'border-paper/10 bg-paper/5'}`}>
      <p className='text-[0.62rem] uppercase tracking-[0.14em] text-paper/60'>{label}</p>
      <p className='mt-1 font-display text-2xl'>{value}</p>
    </div>
  )
}
