# AGENTS.md

Istruzioni per gli agenti di codice che lavorano su questo repository.

## Fase del progetto

QUESTO FILE È VIVO. La sezione "Stato" qui sotto dice in che fase siamo.
Quando sposti il progetto da una fase alla successiva, aggiorna questa sezione
e sposta i task di conseguenza. Non lasciare task chiusi tra quelli aperti.

Stato attuale: **FASE 1 - COSTRUZIONE** (il salone non è ancora aperto).
Al primo go-live ufficiale: cambia in **FASE 2 - MANUTENZIONE** e rileggi le
regole della fase 2 prima di toccare qualsiasi cosa.

### Fase 1 - Costruzione (adesso)

Obiettivo: portare online il sito, l'area clienti con autenticazione e le email
transazionali. Il salone è su carta: nessuna vendita reale, nessun cliente vero.

Regole in fase 1:
- Libertà di ristrutturare schema DB e componenti senza migrazioni compatibili.
- Vercel su piano Hobby, Supabase su piano Free. Nessun costo, nessun upgrade.
- Non inserire dati reali di clienti. Usa solo dati di test.
- Ogni funzionalità nuova deve avere il suo task qui sotto aggiornato.

### Fase 2 - Manutenzione (dopo il primo go-live ufficiale)

Trigger di passaggio: il salone apre e accetta il primo cliente reale.

Regole in fase 2:
- Vercel passa a Pro (uso commerciale). Supabase passa a Pro (no pausa).
- Ogni modifica allo schema DB richiede una migrazione versionata e testata.
- Nessuna modifica distruttiva ai dati senza backup verificato.
- Le email verso clienti reali vanno testate prima su un indirizzo interno.
- Privacy e cookie: aggiornare i testi se cambiano i servizi che trattano dati.

## Visione

Infrastruttura tecnologica di un salone di parrucchiere.
Si parte dal sito web e dalle funzioni base; prenotazioni e area clienti
crescono nella stessa piattaforma. Tutto in italiano per l'utente finale.

## Stack

- Next.js (App Router) + TypeScript
- Tailwind CSS per lo stile
- next-intl per il sito pubblico bilingue (italiano predefinito, inglese seconda
  lingua): pagine in app/[locale], testi in messages/it.json e messages/en.json.
  L'area privata (/area-privata) resta solo in italiano, fuori dal prefisso lingua.
- Supabase per database Postgres, autenticazione, storage e row-level security
- Event Calendar (@event-calendar/core + react, MIT) per il calendario dell'agenda privata
  (/area-privata/salone/calendario): giorno, settimana, mese, lista, trascina per spostare.
- Resend per le email transazionali (conferme, reminder, recupero password)
- Vercel per hosting e deploy continui da GitHub
- GitHub per codice, pull request e automazioni (Actions)
- Netsons come registrar e provider DNS del dominio angeloparruchiere.it
- Iubenda (piano free) per privacy policy, cookie policy e cookie banner
- Iubenda cookie solution oppure alternativa gratuita (es. CookieYes free,
  Osano free) se Iubenda free non bastasse per il banner

Nessun backend separato: le API vivono nelle route di Next.js.

## Marchio e logo

- Logo scelto: concept "Sigillo". Cartella dedicata: brand/ (guida in brand/README.md).
- Tutti i file del logo (SVG, PNG, favicon, icone, copertine social) si generano
  con `pnpm logo` da brand/sorgenti/genera-logo.ts. Non modificare a mano i file
  esportati: cambia lo script e rigenera.
- Lo script copia da solo le icone in app/ (favicon.ico, icon.svg, apple-icon.png,
  opengraph-image.png) e gli SVG in public/brand/.
- Dipendenze di sviluppo usate solo da questo script: opentype.js (font in
  tracciati) e @resvg/resvg-js (SVG in PNG). Font OFL in brand/sorgenti/font.
- Il progetto usa pnpm: non installare pacchetti con npm.

## Servizi esterni e costi

| Servizio | Piano attuale | Costo | Quando si paga |
|---|---|---|---|
| Vercel | Hobby | 0 | Al go-live reale -> Pro ~20$/mese |
| Supabase | Free | 0 | Al go-live reale -> Pro ~25$/mese |
| Resend | Free | 0 | Oltre 3.000 email/mese -> Pro 20$/mese |
| GitHub | Free | 0 | Mai, se resta pubblico/privato standard |
| Netsons | Dominio | già pagato | Rinnovo annuale |
| Iubenda | Free | 0 | Solo se servono moduli a pagamento |

Regola: non attivare piani a pagamento senza una decisione esplicita della persona.
In fase 1 tutto deve restare a costo zero.

## Dominio e DNS (Netsons + Vercel + Resend)

- Dominio: angeloparruchiere.it, registrato su Netsons.
- DNS: pannello Netsons -> Gestione Dominio -> DNS.
- Per collegare Vercel: seguire i record (A / CNAME) che Vercel mostra nel
  pannello del progetto, oppure delegare i nameserver a Vercel.
- Per le email Resend servono i record DNS forniti da Resend:
  SPF, DKIM e DMARC, aggiunti nella stessa zona DNS su Netsons.
- Non cambiare nameserver o record senza aver salvato una copia della zona attuale.

## Supabase: progetto Free tenuto sveglio

Il piano Free mette in pausa i progetti dopo 7 giorni di inattività.
Soluzione: un lavoro schedulato che tocca il progetto ogni pochi giorni.

- Workflow: .github/workflows/supabase-keepalive.yml
- Frequenza: 2 volte a settimana (molto sotto la soglia dei 7 giorni).
- Chiamata: una Edge Function o una route API che esegue una query reale
  (non un ping a vuoto). Preferisci lavoro utile: pulizia di slot scaduti,
  invio reminder, pulizia di sessioni vecchie.
- Segreti richiesti su GitHub: SUPABASE_URL e SUPABASE_ANON_KEY (o service key
  per operazioni di manutenzione). Mai committare chiavi nel repository.

Quando si passa a Supabase Pro, il keep-alive non serve più: disattivalo o
lascialo se continua a fare lavoro utile.

## Convenzioni di codice

- TypeScript ovunque, niente JavaScript sciolto.
- Componenti React con funzione, niente classi.
- Nomi file componenti in PascalCase, utility in kebab-case.
- Testi UI in italiano.
- Variabili e funzioni in inglese, commenti solo dove servono davvero.
- Validazione input con Zod.
- Date e fusi orari gestiti con una libreria dedicata (date-fns o luxon).
- Non aggiungere dipendenze senza motivo chiaro e senza aggiornare questo file.

## Database

- Migrazioni versionate in supabase/migrations.
- In fase 1 lo schema può cambiare liberamente.
- Row-level security attiva su ogni tabella con dati utente.
- Tabelle previste (progetto, non tutte implementate):
  profiles, services, staff, availability, appointments, contacts, emails_log.

## Prenotazioni

Progettate ora, costruite dopo il lancio del sito e dell'area clienti.
Schema e flusso: docs/prenotazioni.md.
Non implementare il modulo prenotazioni finché non è il suo turno nei task.

## Privacy, cookie e consenso

- Privacy policy, cookie policy e banner: Iubenda free (o alternativa free).
- Il banner va caricato prima di ogni script di tracciamento non necessario.
- Nessun cookie di analytics o marketing senza consenso.
- In fase 1 usare solo servizi gratuiti; nessun tracker a pagamento.

## Sicurezza

- Segreti solo in variabili d'ambiente, mai nel codice.
- Chiave service di Supabase solo lato server, mai nel client.
- Row-level security attiva prima di esporre dati di clienti.

## Task

Aggiorna questa lista man mano. Fase 1: costruzione. Fase 2: manutenzione.

### Fase 1 - Costruzione

- [ ] Definire struttura cartelle Next.js e pagine base del sito
- [ ] Configurare Supabase (progetto, auth, tabelle iniziali, RLS)
- [ ] Collegare il dominio angeloparruchiere.it a Vercel tramite DNS Netsons
- [ ] Configurare Resend (dominio, SPF, DKIM, DMARC) e prime email
- [ ] Integrare Iubenda free: privacy, cookie policy, banner
- [ ] Attivare il workflow keep-alive Supabase
- [ ] Costruire area clienti (registrazione, login, profilo)
- [ ] Costruire form contatti con invio email
- [ ] Implementare prenotazioni (dopo sito e area clienti)
- [ ] Verificare tutto su mobile e con dati di test
- [x] Logo e sistema di marchio (brand/, favicon, icone, copertina social)
- [x] Web app clienti (struttura openfront-salon + calendario someday, stile del sito). Vedi docs/business.md
- [x] Due link: sito pubblico = web app clienti (app/[locale], components/webapp) e gestionale del
  titolare in /area-privata (solo staff). Vecchi indirizzi con redirect 308 in next.config.ts
- [ ] Collegare la web app alle API vere (oggi dati di prova nel telefono) e tradurla in inglese
- [x] Corretti cookie di login e logout
- [x] Area salone protetta lato server (requireStaffPage): oggi, calendario, prenotazioni.
  Agenda con Event Calendar collegata alle API. Vedi docs/area-privata.md
- [x] Sito privato fino al lancio: noindex e robots Disallow finché NEXT_PUBLIC_SITO_PUBBLICO
  non vale true (lib/site.ts, app/robots.ts, app/sitemap.ts)
- [ ] Riattivare Supabase, mettere le chiavi su .env.local e Vercel, db push e seed, primo admin.
  Checklist completa del go-live: docs/go-live.md
- [ ] Prenotazione inserita dal salone per clienti al telefono (customer_id oggi obbligatorio)
- [x] Magazzino nel gestionale: prodotti, movimenti, scorte basse, consumo per servizio
  (migrazione 20261227120000_magazzino.sql). Vedi docs/area-privata.md
- [ ] Schermata per impostare il consumo di prodotti per ogni servizio
- [x] Anteprima del gestionale senza login con dati finti: /area-privata/prova
- [ ] Registrazione veloce nella web app con Google e magic link: docs/piano-registrazione.md

### Fase 2 - Manutenzione

- [ ] Passare Vercel e Supabase a piano Pro al go-live
- [ ] Disattivare o riconvertire il keep-alive Supabase
- [ ] Processo di migrazione DB versionata e testata
- [ ] Backup e ripristino verificati
- [ ] Revisione periodica privacy e cookie

## Cosa non fare

- Non attivare piani a pagamento in fase 1.
- Non inserire dati reali di clienti in fase 1.
- Non committare segreti o file .env.
- Non riscrivere l'architettura senza aggiornare questo file e i task.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
