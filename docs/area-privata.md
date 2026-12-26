# Area privata interna: agenda e prenotazioni

Filone separato dal sito pubblico. Da leggere insieme a stato-progetto.md.

## Scopo

Aiutare il salone a gestire l'agenda e le prenotazioni dei clienti.

## Anteprima frontend gia disponibile

Pagina locale: http://localhost:3000/agenda (porta a /agenda/home)

Implementata con dati dimostrativi, pronta per essere cablata al backend:
- Dashboard: app/agenda/home/page.tsx
- Calendario: app/agenda/calendario/page.tsx, componente components/agenda/agenda-calendario.tsx
- Componente agenda-interna.tsx: versione precedente, al momento non usata da nessuna pagina

ATTENZIONE: /agenda non è ancora protetta da login (è solo esclusa dai motori
di ricerca). Va protetta con l'accesso staff PRIMA di collegarla ai dati veri.

Funzioni presenti nell'anteprima:
- Vista iniziale di oggi, con menu per settimana e mese (collegati per ora).
- Ricerca cliente e servizio.
- Filtri per staff e stato.
- Timeline oraria e elenco appuntamenti.
- Pulsanti Sposta e Annulla (da cablare al backend in futuro).
- Link per tornare al sito pubblico.

Nota: i dati sono demo e non toccano il database. La route è esclusa
dal redirect lingua in proxy.ts (voce '/agenda').

## Cosa si costruisce nel filone

- Vista iniziale: GIORNO di oggi, con passaggio a settimana e mese.
- Ruoli: TUTTI GESTISCONO TUTTO, nessuna distinzione (per ora).
- Funzioni base: vede, crea, sposta e annulla; ricerca cliente; filtri staff/stato.
- Prenotazione dal cliente tramite il sito.
- Conferma automatica con blocco slot e email.
- Promemoria automatici.

## Risposte del proprietario (raccolte il 2026-12-20)

Chi puo prenotare: CLIENTE e SALONE.
Vista agenda: PIU SETTIMANE (giorno + settimana/mese).
Conferma prenotazione online: AUTOMATICA.
Durata e prezzo dei servizi: VARIABILI.
Orari dell'agenda: ORARI LIBERI.
Annullamento o riprogrammazione: REGOLE SEMPLICI.
Vista iniziale agenda interna: GIORNO di oggi.
Ruoli agenda interna: TUTTI GESTISCONO TUTTO.
Funzioni base agenda interna: CON RICERCA CLIENTE E FILTRI.

## Cosa e gia pronto dietro le quinte

- Tabelle database gia progettate: staff, servizi, disponibilita, appuntamenti.
- API di base gia predisposte.

## Da decidere piu avanti

- Come gestire gli orari liberi con durate variabili.
- Pagamento online o acconto (in tal caso entrerebbe Stripe).
- Distinzione ruoli staff/titolare (per ora non richiesta).