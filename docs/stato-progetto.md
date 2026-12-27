# Stato del progetto: angeloparruchiere.it

Ultimo aggiornamento: 2026-12-27.

## Online adesso (Vercel Hobby, privato)

- Produzione: https://angeloparruchiereit.vercel.app (noindex, robots.txt `Disallow: /`).
- Due soli link (vedi area-privata.md):
  1. Sito pubblico = web app clienti (/it): home, servizi, prenota, appuntamenti, account, più
     apertura, contatti, privacy, cookie. Dati ancora di prova, salvati nel telefono.
  2. Gestionale del titolare (/area-privata): oggi, calendario, prenotazioni, magazzino.
     Anteprima senza login con dati finti: /area-privata/prova.
- I vecchi indirizzi (/anteprima, /accedi, /area-clienti, /agenda, /staff) rimandano ai nuovi.
- Logo "Sigillo" in tutto il sito, favicon e copertina social (brand/).

## Codice pronto ma non ancora acceso

- Database Supabase: schema, RLS, seed, magazzino e 20 API pronti. Progetto Supabase riattivato il
  2026-12-27 (ACTIVE_HEALTHY); mancano le chiavi anon e service_role in .env.local e su Vercel, e
  le migrazioni non sono ancora applicate.
- Email Resend: modelli e coda pronti, manca la chiave e il dominio verificato.
- Keep-alive Supabase: workflow e Edge Function pronti, mancano i segreti su GitHub.
- Dominio angeloparruchiere.it: comprato su Netsons, non ancora collegato a Vercel.
- Iubenda: non ancora attivo.

## Cosa è cambiato il 2026-12-27

- Corretti login e logout: prima i cookie di sessione non venivano salvati né cancellati.
- Tolto il vecchio login staff separato; le pagine staff ora controllano chi entra sul server
  (prima /staff/prenotazioni leggeva i dati senza controllo).
- Agenda vera con Event Calendar (MIT) collegata alle API: conferma, rifiuta, completa, annulla,
  sposta trascinando.
- Corretti link verso pagine inesistenti (/staff/entra, /staff/disponibilita, /staff/attivita).
- Sito privato fino al lancio: interruttore `NEXT_PUBLIC_SITO_PUBBLICO` (lib/site.ts), più
  app/robots.ts e app/sitemap.ts.

## Magazzino e listino prodotti (fatto il 2026-12-27)

Costruito nel gestionale: /area-privata/salone/magazzino (dettagli in area-privata.md).
Ricerca del 2026-12-27 (solo MIT/Apache, Next.js + Supabase). Scelta: prendere come base
BoviliusMeidi/inventory-management (MIT, Next 16, Tailwind 4, @supabase/ssr) per schermate e
logica (prodotti, soglia di riordino, fornitori, ordini), ma riscrivere lo schema come migrazione
nostra con RLS e collegato a services: prodotti da vendita e da uso interno, movimenti di carico e
scarico, consumo per servizio scalato quando l'appuntamento è completato. Scartati: invva (Material
UI, schema non pubblicato), StockLite e stockpilot (nessun file LICENSE), salonflow (repository
vuoto), InvenTree (MIT ma backend Django separato).

## Piano deciso: registrazione veloce

Google e magic link nella web app: piano completo in docs/piano-registrazione.md.

## Prossimi passi

La lista completa e in ordine è in docs/go-live.md. Il primo passo spetta al titolare:
riattivare Supabase dalla dashboard e dare le chiavi dal computer con AgentiisOS.

## Regola per riprendere il lavoro

Leggere sempre questo file, docs/area-privata.md, docs/go-live.md e AGENTS.md prima di iniziare.
