'use client'

import Link from 'next/link'
import { useState } from 'react'
import { CATEGORIES, SERVICES, durationLabel, priceLabel } from '@/components/anteprima/demo-store'

export default function AnteprimaServizi() {
  const [category, setCategory] = useState<string>('tutti')
  const list = category === 'tutti' ? SERVICES : SERVICES.filter((item) => item.category === category)

  return (
    <div className='px-5 pt-8'>
      <p className='eyebrow'>Servizi</p>
      <h1 className='mt-2 text-5xl'>Il listino.</h1>
      <p className='mt-3 text-sm leading-relaxed text-muted'>
        Il prezzo può variare con la lunghezza del capello: te lo confermiamo prima di iniziare.
      </p>

      <div className='-mx-5 mt-6 flex gap-2 overflow-x-auto px-5 pb-1'>
        {[{ id: 'tutti', label: 'Tutti' }, ...CATEGORIES].map((item) => (
          <button
            key={item.id}
            type='button'
            onClick={() => setCategory(item.id)}
            className={`shrink-0 rounded-full border px-4 py-2 text-xs uppercase tracking-[0.12em] ${
              category === item.id ? 'border-ink bg-ink text-gold-soft' : 'border-line bg-white'
            }`}
            aria-pressed={category === item.id}
          >
            {item.label}
          </button>
        ))}
      </div>

      <ul className='mt-6 divide-y divide-line border-y border-line'>
        {list.map((service) => (
          <li key={service.id}>
            <Link href={`/anteprima/prenota?servizio=${service.id}`} className='flex items-start justify-between gap-4 py-5'>
              <div className='space-y-1'>
                <p className='font-display text-2xl leading-tight'>{service.name}</p>
                <p className='text-sm text-muted'>{service.description}</p>
                <p className='pt-1 text-xs uppercase tracking-[0.14em] text-gold'>Prenota &rarr;</p>
              </div>
              <div className='shrink-0 text-right'>
                <p className='font-display text-2xl'>{priceLabel(service.priceCents)}</p>
                <p className='text-xs text-muted'>{durationLabel(service.minutes)}</p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
