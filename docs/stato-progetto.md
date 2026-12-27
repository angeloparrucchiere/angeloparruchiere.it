# Stato del progetto: angeloparruchiere.it

Ultimo aggiornamento: 2026-12-27.

## Online adesso (Vercel Hobby, privato)

- Produzione: https://angeloparruchiereit.vercel.app (noindex, robots.txt `Disallow: /`).
- Sito pubblico bilingue: home, servizi, apertura, contatti, prenota, privacy, cookie (it/en).
- Due soli ingressi: il sito pubblico e /area-privata (login unico per clienti e salone).
  Dentro: /area-privata/cliente e /area-privata/salone (oggi, calendario, prenotazioni).
  I vecchi indirizzi (/accedi, /area-clienti, /agenda, /staff) rimandano ai nuovi. Vedi area-privata.md.
- /anteprima: disegno della web app clienti con dati di prova, senza link dal sito; diventerà la
  parte clienti vera al turno delle prenotazioni.
- Logo "Sigillo" in tutto il sito, favicon e copertina social (brand/).

## Codice pronto ma non ancora acceso

- Database Supabase: schema, RLS, seed e 19 API pronti. Il progetto Supabase è in pausa e le
  chiavi anon e service_role non sono ancora in .env.local né su Vercel.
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

## Proposta: magazzino e listino prodotti

Ricerca del 2026-12-27 (solo MIT/Apache, Next.js + Supabase). Proposta: prendere come base
BoviliusMeidi/inventory-management (MIT, Next 16, Tailwind 4, @supabase/ssr) per schermate e
logica (prodotti, soglia di riordino, fornitori, ordini), ma riscrivere lo schema come migrazione
nostra con RLS e collegato a services: prodotti da vendita e da uso interno, movimenti di carico e
scarico, consumo per servizio scalato quando l'appuntamento è completato. Scartati: invva (Material
UI, schema non pubblicato), StockLite e stockpilot (nessun file LICENSE), salonflow (repository
vuoto), InvenTree (MIT ma backend Django separato). In attesa della scelta del titolare.

## Prossimi passi

La lista completa e in ordine è in docs/go-live.md. Il primo passo spetta al titolare:
riattivare Supabase dalla dashboard e dare le chiavi dal computer con AgentiisOS.

## Regola per riprendere il lavoro

Leggere sempre questo file, docs/area-privata.md, docs/go-live.md e AGENTS.md prima di iniziare.
