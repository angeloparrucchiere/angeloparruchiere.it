'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import type { FormEvent } from 'react'
import { useDemo } from '@/components/anteprima/demo-store'

export default function AnteprimaAccount() {
  const { ready, user, appointments, signIn, signOut, reset } = useDemo()
  const router = useRouter()
  const [mode, setMode] = useState<'accedi' | 'registrati'>('registrati')
  const [form, setForm] = useState({ firstName: '', lastName: '', phone: '', email: '', password: '' })
  const [error, setError] = useState('')

  if (!ready) return null

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) return setError("Scrivi un'email valida.")
    if (form.password.length < 8) return setError('La password deve avere almeno 8 caratteri.')
    if (mode === 'registrati' && (!form.firstName.trim() || !form.phone.trim())) return setError('Scrivi nome e telefono.')
    signIn({
      firstName: form.firstName.trim() || form.email.split('@')[0],
      lastName: form.lastName.trim(),
      phone: form.phone.trim() || '333 000 0000',
      email: form.email.trim(),
    })
    const params = new URLSearchParams(window.location.search)
    router.push(params.get('next') === 'prenota' ? '/anteprima/prenota' : '/anteprima')
  }

  if (user) {
    const visits = appointments.filter((item) => item.status === 'completato').length
    return (
      <div className='px-5 pt-8'>
        <div className='flex items-center gap-4'>
          <span className='flex h-16 w-16 items-center justify-center rounded-full border border-gold bg-ink font-display text-3xl text-gold-soft'>
            {user.firstName.charAt(0).toUpperCase()}
          </span>
          <div>
            <p className='eyebrow'>Il tuo profilo</p>
            <h1 className='text-4xl'>{user.firstName} {user.lastName}</h1>
          </div>
        </div>

        <div className='mt-8 grid grid-cols-2 gap-3'>
          <div className='card !p-4'>
            <p className='eyebrow'>Visite</p>
            <p className='mt-1 font-display text-4xl'>{visits}</p>
          </div>
          <div className='card !p-4'>
            <p className='eyebrow'>Cliente dal</p>
            <p className='mt-1 font-display text-2xl'>{new Date().getFullYear()}</p>
          </div>
        </div>

        <ul className='card mt-6 divide-y divide-line !p-0 text-sm'>
          <li className='flex justify-between px-4 py-3'><span className='text-muted'>Email</span><span>{user.email}</span></li>
          <li className='flex justify-between px-4 py-3'><span className='text-muted'>Telefono</span><span>{user.phone}</span></li>
          <li className='flex justify-between px-4 py-3'><span className='text-muted'>Promemoria</span><span>Email, 24 ore prima</span></li>
        </ul>

        <div className='mt-6 flex flex-col gap-3'>
          <Link href='/anteprima/appuntamenti' className='btn-primary'>Le mie prenotazioni</Link>
          <button type='button' className='btn-ghost' onClick={signOut}>Esci</button>
          <button type='button' className='text-xs text-muted underline' onClick={reset}>Cancella i dati di prova</button>
        </div>
      </div>
    )
  }

  return (
    <div className='px-5 pt-8'>
      <p className='eyebrow text-center'>Area clienti</p>
      <h1 className='mt-2 text-center text-4xl'>{mode === 'registrati' ? 'Crea il tuo account.' : 'Bentornato.'}</h1>
      <p className='mt-2 text-center text-sm text-muted'>
        {mode === 'registrati' ? 'Gratis, in meno di un minuto.' : 'Accedi per gestire i tuoi appuntamenti.'}
      </p>

      <div className='mt-6 grid grid-cols-2 rounded-full border border-line bg-white p-1'>
        {(['registrati', 'accedi'] as const).map((value) => (
          <button
            key={value}
            type='button'
            onClick={() => setMode(value)}
            className={`rounded-full py-2 text-xs uppercase tracking-[0.12em] ${mode === value ? 'bg-ink text-gold-soft' : 'text-muted'}`}
            aria-pressed={mode === value}
          >
            {value === 'registrati' ? 'Registrati' : 'Accedi'}
          </button>
        ))}
      </div>

      <form onSubmit={onSubmit} className='card mt-6 space-y-4'>
        {mode === 'registrati' && (
          <>
            <div className='grid grid-cols-2 gap-3'>
              <Input label='Nome' value={form.firstName} onChange={(v) => setForm({ ...form, firstName: v })} autoComplete='given-name' />
              <Input label='Cognome' value={form.lastName} onChange={(v) => setForm({ ...form, lastName: v })} autoComplete='family-name' />
            </div>
            <Input label='Telefono' type='tel' value={form.phone} onChange={(v) => setForm({ ...form, phone: v })} autoComplete='tel' />
          </>
        )}
        <Input label='Email' type='email' value={form.email} onChange={(v) => setForm({ ...form, email: v })} autoComplete='email' />
        <Input
          label='Password'
          type='password'
          value={form.password}
          onChange={(v) => setForm({ ...form, password: v })}
          autoComplete={mode === 'registrati' ? 'new-password' : 'current-password'}
        />
        {error && <p className='text-sm text-danger' role='alert'>{error}</p>}
        <button type='submit' className='btn-primary w-full'>{mode === 'registrati' ? 'Crea account' : 'Accedi'}</button>
        {mode === 'registrati' && (
          <p className='text-center text-xs leading-relaxed text-muted'>
            Creando l&apos;account accetti la privacy policy. Usiamo i tuoi dati solo per gli appuntamenti.
          </p>
        )}
      </form>
      <p className='mt-4 text-center text-xs text-muted'>Anteprima: nessun dato viene inviato, resta solo su questo telefono.</p>
    </div>
  )
}

function Input({
  label,
  value,
  onChange,
  type = 'text',
  autoComplete,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  type?: string
  autoComplete?: string
}) {
  const id = `account-${label.toLowerCase()}`
  return (
    <div>
      <label className='field-label' htmlFor={id}>{label}</label>
      <input id={id} type={type} className='field-input' value={value} autoComplete={autoComplete} onChange={(event) => onChange(event.target.value)} />
    </div>
  )
}
