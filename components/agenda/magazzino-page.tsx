import { MagazzinoView } from '@/components/agenda/magazzino-view'
import { MOVEMENT_TEXT, isLowStock, quantityText, stockValueCents, type Product, type StockMovement } from '@/lib/magazzino'
import { DbError, Stat } from '@/components/agenda/oggi-view'
import { euro } from '@/lib/agenda-format'

const dateFormat = new Intl.DateTimeFormat('it-IT', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Rome' })

type Props = { products: Product[]; movements: StockMovement[]; failed: boolean }

/** Pagina Magazzino del gestionale: usata con i dati veri e nell'anteprima. */
export function MagazzinoPageView({ products, movements, failed }: Props) {
  const active = products.filter((product) => product.is_active)
  const low = active.filter(isLowStock)

  return (
    <div className='space-y-8 px-4 py-6'>
      <div>
        <p className='eyebrow !text-gold-soft'>Gestionale</p>
        <h1 className='mt-2 text-4xl'>Magazzino.</h1>
      </div>

      {failed && <DbError extra=' Serve anche la migrazione del magazzino.' />}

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

