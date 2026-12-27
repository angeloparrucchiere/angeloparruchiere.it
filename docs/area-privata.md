# Area privata: agenda e prenotazioni

Ultimo aggiornamento: 2026-12-27. Da leggere con stato-progetto.md e go-live.md.

## Accesso

- Un solo login per tutti: /accedi. Dopo l'accesso, chi ha ruolo `staff` o `admin` in
  `profiles` finisce su /agenda/home; i clienti su /area-clienti.
- Il vecchio login staff è stato tolto: /staff porta a /agenda, /staff/login a
  /accedi?next=/agenda.
- Protezione lato server: `requireStaffPage()` in lib/auth.ts (usato da app/agenda/layout.tsx e
  app/staff/prenotazioni/page.tsx). Chi non è loggato va su /accedi, chi non è staff su
  /area-clienti.
- Le API staff (`requireStaffSession` in lib/staff-session.ts) accettano il cookie di sessione
  oppure un header Bearer; verificano sempre il ruolo nel database.
- Tutte le pagine dell'area privata sono noindex ed escluse dal redirect lingua (proxy.ts).

## Pagine

| Pagina | Cosa fa | File |
|---|---|---|
| /agenda/home | Oggi: riquadri Oggi, Da confermare, Incasso; conferma/rifiuta; elenco del giorno | app/agenda/home/page.tsx |
| /agenda/calendario | Event Calendar: giorno, settimana, mese, lista; trascina per spostare, allunga per cambiare durata | app/agenda/calendario/page.tsx, components/agenda/agenda-calendario.tsx |
| /staff/prenotazioni | Elenco completo con filtri | app/staff/prenotazioni/page.tsx, components/staff/staff-dashboard.tsx |

Toccando un appuntamento si apre una scheda dal basso (components/agenda/appointment-sheet.tsx)
con stato, prezzo, note e i pulsanti Chiama, WhatsApp, email, Conferma, Rifiuta, Completato e
Annulla.

Colori degli stati (lib/agenda-format.ts): da confermare oro, confermato verde, completato grigio,
annullato o rifiutato rosso (nascosti, si mostrano con "Mostra annullati").

## API usate dall'agenda

- POST /api/staff/appuntamenti: cambio di stato (conferma, rifiuta, completa, annulla).
- POST /api/staff/sposta: nuovo orario o durata. Se lo slot è occupato risponde 409 e il
  calendario rimette l'appuntamento dov'era. Se cambia l'inizio, al cliente parte l'email di
  spostamento.
- Dati letti in lib/db/staff.ts: `getAgenda(giorno)`, `getPendingRequests()`,
  `getAppointmentsBetween(da, a)` (il calendario carica da 1 mese indietro a 3 mesi avanti).

## Stato reale

- Codice pronto e pubblicato. Il database però non è ancora collegato: Supabase è in pausa e
  le chiavi non sono ancora su Vercel. Finché non lo sono, /agenda porta al login e il login
  risponde "Accesso non disponibile". I passi sono in docs/go-live.md, sezione A.
- Prenotazione inserita dal salone per un cliente al telefono: non c'è ancora (vedi go-live.md
  punto 15).

## Risposte del proprietario (raccolte il 2026-12-20)

Chi può prenotare: CLIENTE e SALONE. Vista agenda: giorno + settimana/mese. Conferma online:
AUTOMATICA. Durata e prezzo: VARIABILI. Orari: LIBERI. Annullamento: REGOLE SEMPLICI.
Vista iniziale: GIORNO di oggi. Ruoli: TUTTI GESTISCONO TUTTO. Funzioni base: con ricerca
cliente e filtri.

## Da decidere più avanti

- Pagamento online o acconto (entrerebbe Stripe).
- Distinzione ruoli staff/titolare (per ora non richiesta).
