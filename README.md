# Angeloparruchiere

Infrastruttura tecnologica del salone di parrucchiere Angeloparruchiere.
Sito web, area clienti, email e (in seguito) prenotazioni online.

Stato: progetto in costruzione, salone non ancora aperto. Vedi AGENTS.md.

## I due filoni di lavoro

1. SITO PUBBLICO: ciò che vede il cliente (home, servizi, contatti, orari).
2. AREA PRIVATA INTERNA: agenda, prenotazioni, gestione staff e clienti.

Regola decisa: i due filoni non si lavorano mai insieme.
Si lavora o all'uno o all'altro; restano collegati tramite i servizi tecnici
(dominio, database e email).

## Stack

- Next.js (App Router) + TypeScript + Tailwind CSS
- Supabase (Postgres, auth, storage, row-level security)
- Resend (email transazionali)
- Vercel (hosting e deploy da GitHub)
- Netsons: dominio angeloparruchiere.it (registrar e DNS) - dominiodo acquistato
- Iubenda free (o alternativa free) per privacy, cookie policy e banner

## Servizi esterni

| Servizio | Uso | Piano attuale |
|---|---|---|
| Vercel | Hosting e deploy | Hobby (free) |
| Supabase | DB, auth, storage | Free |
| Resend | Email | Free |
| GitHub | Codice e CI | Free |
| Netsons | Dominio e DNS | dominio acquistato |
| Iubenda | Privacy e cookie | Free |

## Avvio locale

1. Copia .env.example in .env.local e riempi i valori (le chiavi non vanno mai in chat).
2. Installare le dipendenze: pnpm install.
3. Avviare il server: pnpm dev (si apre su localhost:3000).

## Documentazione

- AGENTS.md: regole e fasi per gli agenti di codice.
- docs/stato-progetto.md: cosa è fatto e cosa manca.
- docs/area-privata.md: filone separato area privata e agenda.
- docs/prenotazioni.md: progetto del modulo prenotazioni.
- docs/piano-fasi.md: piano di lavoro.
- docs/come-usare-agents.md: come aggiornare AGENTS.md.
