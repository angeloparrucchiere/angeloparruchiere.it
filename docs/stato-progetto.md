# Stato del progetto: angeloparruchiere.it

Ultimo aggiornamento: 2026-12-27.

## Online adesso (Vercel Hobby, privato)

- Produzione: https://angeloparruchiereit.vercel.app (noindex, robots.txt `Disallow: /`).
- Sito pubblico bilingue: home, servizi, apertura, contatti, prenota, privacy, cookie (it/en).
- /anteprima: web app clienti con dati di prova salvati nel telefono (nessun database).
- Login unico /accedi, /registrati, /area-clienti, /password-dimenticata, /reset-password.
- Area privata protetta: /agenda/home, /agenda/calendario, /staff/prenotazioni (vedi
  area-privata.md).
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

## Prossimi passi

La lista completa e in ordine è in docs/go-live.md. Il primo passo spetta al titolare:
riattivare Supabase dalla dashboard e dare le chiavi dal computer con AgentiisOS.

## Regola per riprendere il lavoro

Leggere sempre questo file, docs/area-privata.md, docs/go-live.md e AGENTS.md prima di iniziare.
