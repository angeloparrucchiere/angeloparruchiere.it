'use client'

import { createContext, useContext } from 'react'

// demo = anteprima con dati finti: niente login, niente salvataggi.
type Gestionale = { demo: boolean; base: string }

const GestionaleContext = createContext<Gestionale>({ demo: false, base: '/area-privata/salone' })

export const DEMO_NOTICE = 'Anteprima con dati finti: questa modifica non si salva.'

export function GestionaleProvider({ demo, base, children }: Gestionale & { children: React.ReactNode }) {
  return <GestionaleContext.Provider value={{ demo, base }}>{children}</GestionaleContext.Provider>
}

export function useGestionale(): Gestionale {
  return useContext(GestionaleContext)
}
