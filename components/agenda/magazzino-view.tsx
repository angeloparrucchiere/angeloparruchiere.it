'use client'

import { useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { KIND_TEXT, MOVEMENT_TEXT, isLowStock, quantityText, type MovementKind, type Product } from '@/lib/magazzino'
import { euro } from '@/lib/agenda-format'
import { DEMO_NOTICE, useGestionale } from '@/components/agenda/gestionale-context'

type Filter = 'tutti' | 'riordino' | 'salone' | 'vendita'
type Sheet = { type: 'movimento'; product: Product; kind: MovementKind } | { type: 'prodotto'; product: Product | null } | null

const FILTERS: Array<{ id: Filter; label: string }> = [
  { id: 'tutti', label: 'Tutti' },
  { id: 'riordino', label: 'Da riordinare' },
  { id: 'salone', label: 'Uso salone' },
  { id: 'vendita', label: 'Da vendere' },
]

async function save(body: Record<string, unknown>): Promise<string | null> {
  const response = await fetch('/api/staff/magazzino', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  if (response.ok) return null
  const data = (await response.json().catch(() => null)) as { error?: string } | null
  return data?.error ?? 'Salvataggio non riuscito.'
}

export function MagazzinoView({ products }: { products: Product[] }) {
  const [filter, setFilter] = useState<Filter>('tutti')
  const [query, setQuery] = useState('')
  const [sheet, setSheet] = useState<Sheet>(null)

  const visible = useMemo(() => {
    const text = query.trim().toLowerCase()
    return products.filter((product) => {
      if (filter === 'riordino' && !isLowStock(product)) return false
      if ((filter === 'salone' || filter === 'vendita') && product.kind !== filter) return false
      if (!text) return true
      return [product.name, product.brand, product.category, product.barcode ?? ''].some((value) => value.toLowerCase().includes(text))
    })
  }, [products, filter, query])

  return (
    <section className='space-y-4'>
      <div className='flex items-center gap-2'>
        <input
          type='search'
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder='Cerca prodotto, marca o codice'
          aria-label='Cerca prodotto'
          className='min-w-0 flex-1 rounded-full border border-paper/20 bg-ink px-4 py-2.5 text-sm text-paper placeholder:text-paper/40'
        />
        <button type='button' onClick={() => setSheet({ type: 'prodotto', product: null })} className='btn-primary shrink-0 !bg-gold-soft !px-4 !py-2.5 !text-ink'>
          + Nuovo
        </button>
      </div>

      <div className='-mx-4 flex gap-2 overflow-x-auto px-4'>
        {FILTERS.map((item) => (
          <button
            key={item.id}
            type='button'
            onClick={() => setFilter(item.id)}
            className={`shrink-0 rounded-full border px-3 py-1.5 text-xs ${filter === item.id ? 'border-gold-soft bg-gold-soft text-ink' : 'border-paper/20 text-paper/70'}`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <p className='rounded-2xl border border-paper/10 bg-paper/5 p-4 text-sm text-paper/60'>Nessun prodotto qui.</p>
      ) : (
        <ul className='divide-y divide-paper/10 overflow-hidden rounded-2xl border border-paper/10 bg-paper/5'>
          {visible.map((product) => {
            const low = isLowStock(product)
            return (
              <li key={product.id} className={`p-4 ${product.is_active ? '' : 'opacity-50'}`}>
                <button type='button' className='flex w-full items-start justify-between gap-3 text-left' onClick={() => setSheet({ type: 'prodotto', product })}>
                  <span className='min-w-0'>
                    <span className='block truncate font-medium'>{product.name}</span>
                    <span className='block truncate text-xs text-paper/50'>
                      {[product.brand, KIND_TEXT[product.kind], product.price_cents != null ? euro(product.price_cents) : ''].filter(Boolean).join(' · ')}
                    </span>
                  </span>
                  <span className={`shrink-0 text-right font-display text-xl ${low ? 'text-[#e08a8a]' : ''}`}>
                    {quantityText(product.stock, product.unit)}
                    {low && <span className='block text-[0.6rem] uppercase tracking-[0.14em]'>Da riordinare</span>}
                  </span>
                </button>
                <div className='mt-3 flex gap-2'>
                  <QuickButton label='Carico' onClick={() => setSheet({ type: 'movimento', product, kind: 'carico' })} />
                  <QuickButton
                    label={product.kind === 'vendita' ? 'Venduto' : 'Usato'}
                    onClick={() => setSheet({ type: 'movimento', product, kind: product.kind === 'vendita' ? 'vendita' : 'consumo' })}
                  />
                  <QuickButton label='Rettifica' onClick={() => setSheet({ type: 'movimento', product, kind: 'rettifica' })} />
                </div>
              </li>
            )
          })}
        </ul>
      )}

      {sheet?.type === 'movimento' && <MovementSheet product={sheet.product} kind={sheet.kind} onClose={() => setSheet(null)} />}
      {sheet?.type === 'prodotto' && <ProductSheet product={sheet.product} onClose={() => setSheet(null)} />}
    </section>
  )
}

function QuickButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type='button' onClick={onClick} className='flex-1 rounded-full border border-paper/20 py-2 text-xs uppercase tracking-[0.12em] text-paper/80'>
      {label}
    </button>
  )
}

function SheetFrame({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div className='fixed inset-0 z-50 flex items-end justify-center bg-black/60' onClick={onClose} role='presentation'>
      <div
        className='max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl border-t border-gold/40 bg-ink p-6 pb-[calc(env(safe-area-inset-bottom)+1.5rem)] text-paper'
        onClick={(event) => event.stopPropagation()}
        role='dialog'
        aria-modal='true'
        aria-label={title}
      >
        <div className='mx-auto mb-5 h-1 w-10 rounded-full bg-paper/20' />
        <h2 className='text-3xl'>{title}</h2>
        {children}
        <button type='button' className='mt-4 w-full py-2 text-xs uppercase tracking-[0.16em] text-paper/50' onClick={onClose}>
          Chiudi
        </button>
      </div>
    </div>
  )
}

const fieldClass = 'mt-1 w-full normal-case tracking-normal rounded-xl border border-paper/20 bg-ink px-3 py-2.5 text-sm text-paper'
const labelClass = 'block text-[0.65rem] uppercase tracking-[0.14em] text-paper/60'

function useSubmit(onClose: () => void) {
  const router = useRouter()
  const { demo } = useGestionale()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  async function run(body: Record<string, unknown>) {
    if (demo) return setError(DEMO_NOTICE)
    setBusy(true)
    setError('')
    const message = await save(body)
    setBusy(false)
    if (message) return setError(message)
    onClose()
    router.refresh()
  }
  return { busy, error, run }
}

function MovementSheet({ product, kind, onClose }: { product: Product; kind: MovementKind; onClose: () => void }) {
  const { busy, error, run } = useSubmit(onClose)
  const hint =
    kind === 'rettifica' ? 'Usa il meno per togliere (es. -2), il più per aggiungere.' : kind === 'carico' ? 'Quanto entra in magazzino.' : 'Quanto esce dal magazzino.'

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const quantity = Number(String(form.get('quantity')).replace(',', '.'))
    if (!Number.isFinite(quantity) || quantity === 0) return
    void run({ action: 'movimento', productId: product.id, kind, quantity, note: String(form.get('note') ?? '') })
  }

  return (
    <SheetFrame title={`${MOVEMENT_TEXT[kind]}: ${product.name}`} onClose={onClose}>
      <p className='mt-1 text-sm text-paper/60'>In magazzino: {quantityText(product.stock, product.unit)}</p>
      <form onSubmit={submit} className='mt-5 space-y-4'>
        <label className={labelClass}>
          Quantità ({product.unit})
          <input name='quantity' inputMode='decimal' required autoFocus className={fieldClass} />
          <span className='mt-1 block normal-case tracking-normal text-paper/40'>{hint}</span>
        </label>
        <label className={labelClass}>
          Nota
          <input name='note' maxLength={200} className={fieldClass} placeholder='Facoltativa' />
        </label>
        {error && <p className='text-sm text-[#e08a8a]' role='alert'>{error}</p>}
        <button type='submit' disabled={busy} className='btn-primary w-full !bg-gold-soft !text-ink'>
          {busy ? 'Salvo...' : 'Salva'}
        </button>
      </form>
    </SheetFrame>
  )
}

function cents(value: FormDataEntryValue | null): number | null {
  const text = String(value ?? '').trim().replace(',', '.')
  if (!text) return null
  const number = Number(text)
  return Number.isFinite(number) ? Math.round(number * 100) : null
}

function ProductSheet({ product, onClose }: { product: Product | null; onClose: () => void }) {
  const { busy, error, run } = useSubmit(onClose)

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const fields = {
      name: String(form.get('name') ?? ''),
      brand: String(form.get('brand') ?? ''),
      category: String(form.get('category') ?? '') || 'altro',
      kind: String(form.get('kind')),
      unit: String(form.get('unit')),
      reorderLevel: Number(String(form.get('reorderLevel') || '0').replace(',', '.')),
      costCents: cents(form.get('cost')) ?? 0,
      priceCents: cents(form.get('price')),
      supplier: String(form.get('supplier') ?? ''),
      barcode: String(form.get('barcode') ?? '').trim() || null,
      notes: String(form.get('notes') ?? ''),
    }
    if (product) void run({ action: 'modifica', id: product.id, ...fields, isActive: form.get('isActive') === 'on' })
    else void run({ action: 'crea', ...fields, initialStock: Number(String(form.get('initialStock') || '0').replace(',', '.')) })
  }

  const money = (value: number | null | undefined) => (value == null ? '' : (value / 100).toFixed(2).replace('.', ','))

  return (
    <SheetFrame title={product ? 'Modifica prodotto' : 'Nuovo prodotto'} onClose={onClose}>
      <form onSubmit={submit} className='mt-5 grid grid-cols-2 gap-4'>
        <label className={`${labelClass} col-span-2`}>
          Nome
          <input name='name' required minLength={2} defaultValue={product?.name} className={fieldClass} />
        </label>
        <label className={labelClass}>
          Marca
          <input name='brand' defaultValue={product?.brand} className={fieldClass} />
        </label>
        <label className={labelClass}>
          Categoria
          <input name='category' defaultValue={product?.category ?? ''} placeholder='colore, styling...' className={fieldClass} />
        </label>
        <label className={labelClass}>
          Tipo
          <select name='kind' defaultValue={product?.kind ?? 'salone'} className={fieldClass}>
            <option value='salone'>Uso salone</option>
            <option value='vendita'>Da vendere</option>
          </select>
        </label>
        <label className={labelClass}>
          Unità
          <select name='unit' defaultValue={product?.unit ?? 'pz'} className={fieldClass}>
            <option value='pz'>Pezzi</option>
            <option value='ml'>Millilitri</option>
            <option value='g'>Grammi</option>
          </select>
        </label>
        <label className={labelClass}>
          Soglia riordino
          <input name='reorderLevel' inputMode='decimal' defaultValue={product?.reorder_level ?? ''} className={fieldClass} />
        </label>
        {!product && (
          <label className={labelClass}>
            Giacenza iniziale
            <input name='initialStock' inputMode='decimal' className={fieldClass} />
          </label>
        )}
        <label className={labelClass}>
          Costo € (pezzo o litro/kg)
          <input name='cost' inputMode='decimal' defaultValue={money(product?.cost_cents)} className={fieldClass} />
        </label>
        <label className={labelClass}>
          Prezzo vendita €
          <input name='price' inputMode='decimal' defaultValue={money(product?.price_cents)} className={fieldClass} />
        </label>
        <label className={labelClass}>
          Fornitore
          <input name='supplier' defaultValue={product?.supplier} className={fieldClass} />
        </label>
        <label className={labelClass}>
          Codice a barre
          <input name='barcode' inputMode='numeric' defaultValue={product?.barcode ?? ''} className={fieldClass} />
        </label>
        <label className={`${labelClass} col-span-2`}>
          Note
          <input name='notes' defaultValue={product?.notes} className={fieldClass} />
        </label>
        {product && (
          <label className='col-span-2 flex items-center gap-2 text-sm text-paper/80'>
            <input type='checkbox' name='isActive' defaultChecked={product.is_active} /> Prodotto attivo
          </label>
        )}
        {error && <p className='col-span-2 text-sm text-[#e08a8a]' role='alert'>{error}</p>}
        <button type='submit' disabled={busy} className='btn-primary col-span-2 w-full !bg-gold-soft !text-ink'>
          {busy ? 'Salvo...' : 'Salva prodotto'}
        </button>
      </form>
    </SheetFrame>
  )
}
