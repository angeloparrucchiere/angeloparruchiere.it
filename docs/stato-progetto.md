# Stato del progetto: angeloparruchiere.it

Ultimo aggiornamento: 2026-12-20.

## Cosa è già stato costruito

- Sito vetrina Next.js funzionante in locale su http://localhost:3000.
- Pagine pubbliche: home, servizi, contatti, prenota, apertura, privacy, cookie (italiano e inglese).
- Pagine di accesso: accedi, registrati, area clienti, login staff, reset password, con link "Torna alla home".
- Backend già progettato nel codice:
  - Schema database Supabase (tabelle profiles, services, staff, availability, appointments, contacts, email_queue).
  - Sicurezza di lettura e scrittura per riga (row-level security) attiva.
  - 17 API interne predisposte per account, calendario, clienti, sito e staff.
  - Invio email predisposto con Resend.

## Cosa NON è ancora collegato

- Il database e l'accesso degli utenti NON sono attivi in locale: mancano le chiavi di configurazione.
- Le email NON partono: manca la chiave di Resend.
- Il dominio angeloparruchiere.it è acquistato su Netsons ma non è ancora collegato al sito.
- Il banner privacy/cookie (Iubenda) non è ancora attivo.

## Perché

Le chiavi si tengono solo nel file .env.local, mai nel codice e mai in chat.
Serviranno, dal computer di Angelo, tutte e tre:
1. Chiave pubblica Supabase (per il browser).
2. Chiave privata Supabase (solo per il server).
3. Chiave Resend (solo per il server).

## Decisioni prese oggi

- Il lavoro è diviso in DUE filoni separati: Sito pubblico e Area privata interna.
- I due filoni non si lavorano mai insieme. Si lavora o all'uno o all'altro.
- Esiste anche un terzo filone tecnico (dominio, database, email) che serve entrambi.
- Prossimo lavoro: area privata (agenda e prenotazioni).

## Regola per riprendere il lavoro

Leggere sempre questo file, docs/area-privata.md e AGENTS.md prima di iniziare.
