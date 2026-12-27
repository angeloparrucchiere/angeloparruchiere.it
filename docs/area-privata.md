# Area privata: clienti e salone

Ultimo aggiornamento: 2026-12-27. Da leggere con stato-progetto.md e go-live.md.

## Due soli ingressi

1. Sito pubblico: `/` (app/[locale], italiano e inglese).
2. Area privata: `/area-privata`, unico ingresso per clienti e salone. Nel sito c'è un solo link,
   "Area privata" / "Private area" (testo in messages/*.json, chiave `common.privateArea`).

## Indirizzi

| Indirizzo | Chi | Cosa | File |
|---|---|---|---|
| /area-privata | tutti | login; chi è già dentro va da solo alla sua parte | app/area-privata/(accesso)/page.tsx |
| /area-privata/registrati | tutti | nuovo account cliente | (accesso)/registrati |
| /area-privata/password-dimenticata | tutti | email di recupero | (accesso)/password-dimenticata |
| /area-privata/reset-password | tutti | nuova password dal link email | (accesso)/reset-password |
| /area-privata/cliente | cliente | home cliente, prenota, prenotazioni, profilo | app/area-privata/cliente |
| /area-privata/salone | staff, admin | Oggi: da confermare, appuntamenti, incasso | app/area-privata/salone/page.tsx |
| /area-privata/salone/calendario | staff, admin | Event Calendar: giorno, settimana, mese, lista, trascina per spostare | salone/calendario |
| /area-privata/salone/prenotazioni | staff, admin | elenco per giorno con scelta della data | salone/prenotazioni |

Dopo il login decide il ruolo in `profiles`: `cliente` va su /area-privata/cliente,
`staff` o `admin` su /area-privata/salone. Con `?next=` si torna alla pagina chiesta.

## Vecchi indirizzi

Redirect permanenti (308) in next.config.ts, la query `?next=` passa da sola:
/accedi, /registrati, /password-dimenticata, /reset-password, /area-clienti/*, /agenda/*, /staff/*.
Il callback email (/api/auth/callback) accetta anche il vecchio `next=/reset-password`.

## Sicurezza

- Tutto /area-privata è noindex, fuori dal redirect lingua (proxy.ts) e fuori dalla sitemap.
- Salone: `requireStaffPage()` in lib/auth.ts, nel layout app/area-privata/salone/layout.tsx.
- Cliente: ogni pagina controlla la sessione sul server.
- API staff: `requireStaffSession` (lib/staff-session.ts) con cookie o header Bearer, ruolo letto
  sempre dal database. Le route /api/* non cambiano indirizzo.

## API usate dal salone

- POST /api/staff/appuntamenti: conferma, rifiuta, completa, annulla.
- POST /api/staff/sposta: nuovo orario o durata; 409 se lo slot è occupato; email al cliente se
  cambia l'inizio.
- Lettura in lib/db/staff.ts: `getAgenda`, `getPendingRequests`, `getAppointmentsBetween`.

## /anteprima

La web app clienti con dati di prova resta su /anteprima, senza link dal sito. Non è un terzo
ingresso: è il disegno della parte clienti. Al turno delle prenotazioni si collega alle API vere e
prende il posto di /area-privata/cliente e /prenota; poi /anteprima si cancella.

## Stato reale

Codice pronto e pubblicato. Il database non è ancora collegato (Supabase in pausa, chiavi non
ancora su Vercel): oggi /area-privata mostra il login, che risponde "Accesso non disponibile".
Passi in docs/go-live.md, sezione A. Prenotazione inserita dal salone per un cliente al telefono:
non c'è ancora.

## Risposte del proprietario (raccolte il 2026-12-20)

Chi può prenotare: CLIENTE e SALONE. Vista agenda: giorno + settimana/mese. Conferma online:
AUTOMATICA. Durata e prezzo: VARIABILI. Orari: LIBERI. Annullamento: REGOLE SEMPLICI.
Vista iniziale: GIORNO di oggi. Ruoli: TUTTI GESTISCONO TUTTO. Funzioni base: con ricerca
cliente e filtri.

## Da decidere più avanti

- Pagamento online o acconto (entrerebbe Stripe).
- Distinzione ruoli staff/titolare (per ora non richiesta).
- Magazzino e listino prodotti: proposta in stato-progetto.md.
