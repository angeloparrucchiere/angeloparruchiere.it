# Sito (web app) e gestionale del salone

Ultimo aggiornamento: 2026-12-27. Da leggere con stato-progetto.md e go-live.md.

## Due soli link

1. **Sito pubblico = web app clienti**: `/it` (e `/en`), in app/[locale].
   Barra in basso: Home, Servizi, Prenota, Agenda (appuntamenti del cliente), Account.
   In fondo a ogni pagina: Apertura, Contatti, Privacy, Cookie. L'area utenti dei clienti è qui
   dentro (Account e Agenda), non altrove.
2. **Gestionale del titolare**: `/area-privata`. Solo staff e admin. Agenda, calendario,
   prenotazioni e magazzino.

## Web app (sito pubblico)

| Indirizzo | Cosa | File |
|---|---|---|
| /it | home: prenota, prossimo appuntamento, servizi più richiesti | app/[locale]/page.tsx |
| /it/servizi | listino con filtro per categoria | app/[locale]/servizi/page.tsx |
| /it/prenota | servizio, giorno (calendario stile someday), ora, dati, conferma | app/[locale]/prenota/page.tsx |
| /it/appuntamenti | prossimi e storico, annulla, sposta, prenota di nuovo | app/[locale]/appuntamenti/page.tsx |
| /it/account | registrati, accedi, profilo | app/[locale]/account/page.tsx |
| /it/apertura, /it/contatti, /it/privacy, /it/cookie | pagine informative | app/[locale]/... |

Cornice: components/webapp/app-shell.tsx. Link con la lingua: i18n/navigation.ts (next-intl).

STATO: i dati della web app sono ancora DI PROVA, salvati nel telefono
(components/webapp/demo-store.tsx, banner "Anteprima con dati di prova"). Va collegata alle API
vere (/api/clienti/*, /api/account/*, /api/sito/slot) al turno delle prenotazioni. I vecchi
componenti collegati al database (booking-widget, register-form, area-clienti) sono stati tolti:
si recuperano dal commit 3571d99 se servono come riferimento.

Lingua: i testi della web app sono in italiano anche su /en (da tradurre in messages/en.json).

## Gestionale (/area-privata)

| Indirizzo | Cosa | File |
|---|---|---|
| /area-privata | login del gestionale; chi è staff entra, gli altri tornano al sito | app/area-privata/(accesso)/page.tsx |
| /area-privata/password-dimenticata, /reset-password | recupero password | (accesso)/... |
| /area-privata/salone | Oggi: da confermare, appuntamenti, incasso | salone/page.tsx |
| /area-privata/salone/calendario | Event Calendar: giorno, settimana, mese, lista, trascina per spostare | salone/calendario |
| /area-privata/salone/prenotazioni | elenco per giorno | salone/prenotazioni |
| /area-privata/salone/magazzino | prodotti, scorte basse, carico/venduto/usato/rettifica, nuovo prodotto | salone/magazzino |

Anteprima senza login: `/area-privata/prova` (con /calendario, /prenotazioni, /magazzino) mostra
lo stesso gestionale con dati finti (lib/gestionale-demo.ts): nessun dato del database, le
modifiche non si salvano (components/agenda/gestionale-context.tsx). Le pagine usano le stesse
viste del gestionale vero (oggi-view, prenotazioni-view, magazzino-page).

Sicurezza: `requireStaffPage()` (lib/auth.ts) nel layout del salone; API staff con
`requireStaffSession` (lib/staff-session.ts), ruolo letto sempre da `profiles`. Tutto noindex,
fuori dal redirect lingua (proxy.ts) e fuori dalla sitemap.

## Magazzino

- Migrazione: supabase/migrations/20261227120000_magazzino.sql. Tabelle `products`,
  `stock_movements`, `service_products`; RLS solo staff.
- Tipi di prodotto: "Uso salone" (colori, ossigeno, shampoo professionale) e "Da vendere".
  Unità: pezzi, ml, g. Soglia di riordino: sotto la soglia il prodotto è "Da riordinare".
- La giacenza si aggiorna da sola con un trigger a ogni movimento.
- Consumo per servizio: in `service_products` si dice quanto prodotto usa un servizio
  (es. Colore radice: 60 g di colore). Quando un appuntamento diventa "completato" il database
  scala da solo quei prodotti (una sola volta per appuntamento).
- Codice: lib/magazzino.ts (regole, con test in tests/magazzino.test.ts), lib/db/magazzino.ts,
  POST /api/staff/magazzino, components/agenda/magazzino-view.tsx.
- Origine: idea da BoviliusMeidi/inventory-management (MIT), schema e interfaccia riscritti.
- Da fare: schermata per impostare il consumo per servizio (oggi si imposta dal seed o da SQL).

## API del gestionale

- POST /api/staff/appuntamenti: conferma, rifiuta, completa, annulla.
- POST /api/staff/sposta: nuovo orario o durata; 409 se lo slot è occupato.
- POST /api/staff/magazzino: crea, modifica, movimento.

## Vecchi indirizzi

Redirect permanenti in next.config.ts: /anteprima/* va alla web app; /area-clienti,
/registrati e /area-privata/cliente vanno a /it/account o /it/appuntamenti; /accedi, /agenda/*,
/staff/* vanno al gestionale.

## Stato reale

Il database non è ancora collegato (Supabase in pausa, chiavi non ancora su Vercel): il login
del gestionale risponde "Accesso non disponibile". Passi in docs/go-live.md, sezione A.

## Risposte del proprietario (raccolte il 2026-12-20)

Chi può prenotare: CLIENTE e SALONE. Vista agenda: giorno + settimana/mese. Conferma online:
AUTOMATICA. Durata e prezzo: VARIABILI. Orari: LIBERI. Annullamento: REGOLE SEMPLICI.
Vista iniziale: GIORNO di oggi. Ruoli: TUTTI GESTISCONO TUTTO.
