# Profilo business del salone

Risposte del proprietario raccolte il 2026-12-26. Da leggere insieme a
stato-progetto.md e area-privata.md prima di scegliere strumenti o funzioni.

## Risposte

| # | Domanda | Risposta |
|---|---|---|
| 1 | Quando apre il salone | **Entro 3 mesi** (entro fine marzo 2027) |
| 2 | Persone in salone | **Solo il titolare** |
| 3 | Clientela | **Uomo e donna in egual misura** |
| 4 | Appuntamenti al giorno a regime | **Tra 10 e 25** |
| 5 | Pagamenti | **Solo in salone** (contanti e POS), niente pagamenti online |
| 6 | Vendita prodotti | **Sì, solo in salone**, nessun negozio online |
| 7 | Contatti e promemoria | **Email e WhatsApp** |
| 8 | Fidelizzazione | **Storico del cliente e note** (colori usati, preferenze) |
| 9 | Budget strumenti dopo l'apertura | **Fino a 50 € al mese** |
| 10 | Priorità primi 6 mesi | **Clienti nuovi** (farsi trovare su Google) **e organizzazione** (agenda senza buchi) |

## Cosa ne segue per il progetto

- **Tempi stretti:** con l'apertura entro 3 mesi conta più avere poche funzioni
  solide che tante a metà. Ordine consigliato: sito trovabile su Google, agenda e
  prenotazioni funzionanti, promemoria, poi il resto.
- **Una sola persona:** l'agenda è di una persona sola. Ruoli e permessi possono
  restare semplici, ma l'agenda deve essere comoda **dal telefono**, perché il
  titolare lavora soprattutto da mobile.
- **Volume:** 10-25 appuntamenti al giorno sono ben dentro i limiti gratuiti di
  Supabase e Vercel. Le email (circa 2 per appuntamento, cioè 1.000-1.500 al mese)
  stanno nel piano Free di Resend (3.000 al mese).
- **Niente pagamenti online:** Stripe non serve. Basta segnare in agenda incasso
  e metodo (contanti o POS) per avere le statistiche.
- **Prodotti solo in salone:** basta un elenco prodotti con prezzo e scorta, da
  segnare come venduti sull'appuntamento. Nessun e-commerce.
- **WhatsApp:** per i promemoria su WhatsApp la strada sicura è l'API ufficiale
  di Meta (WhatsApp Business Platform), che si paga a messaggio. Le soluzioni non
  ufficiali sono gratuite ma rischiano il blocco del numero.
- **Fidelizzazione:** scheda cliente con storico appuntamenti, note e formule
  colore. Punti e promozioni per ora non servono.
- **Budget 50 € al mese:** Vercel Pro (circa 20 $) e Supabase Pro (circa 25 $)
  previsti in fase 2 occupano già quasi tutto il budget. Ogni altro strumento
  deve essere gratuito o self-hosted senza costi.
- **Clienti nuovi:** servono SEO locale (scheda Google Business, dati strutturati
  sul sito, pagine veloci) e statistiche delle visite senza cookie, così non
  serve chiedere il consenso.

## Decisioni su agenda e frontend (2026-12-26)

Criterio: solo progetti con licenza MIT o Apache, che si possono copiare (fork)
e mantenere gratis, senza servizi a pagamento obbligatori.

| Parte | Scelta | Licenza | Note |
|---|---|---|---|
| Agenda area privata | **Event Calendar** (vkurko/calendar, @event-calendar/react 5) | MIT | Provato con le funzioni del salone: crea, sposta, allunga, conferma, annulla, avviso sovrapposizioni. |
| Pannello area privata | **next-shadcn-admin-dashboard** (arhamkhnz) | MIT | Next.js 16 come il sito. Il suo calendario va sostituito con Event Calendar. |
| Pagina Prenota (ospite) | **someday** (rbbydotdev/someday) | MIT | Percorso servizio → giorno → ora → dati → conferma. Il suo backend Google va sostituito con le API Supabase del sito. Registrazione e login: /area-privata/registrati e /area-privata. |
| Riferimento grafico clienti | **openfront-salon** e **openfront-barbershop** (openshiporg) | MIT | Next.js 16 + Keystone.js. Siti di salone e barbiere completi, mobile, con prenotazione a passaggi e account. Da valutare come base del frontend pubblico. |

Scartati: ilamy, FullCalendar, react-big-calendar, DayPilot (agenda); shadcn-admin,
TailAdmin, Atomic CRM, Ionic starter (pannello); openfront-barber, senza licenza
(non si può copiare legalmente).

### Parte pubblica clienti: scelta c (2026-12-27)

Struttura e percorso presi da openfront-salon, calendario mensile preso da someday,
tutto rifatto con lo stile del sito (nero, carta, oro, Cormorant + Inter, logo Sigillo).
Niente Keystone: il database resta Supabase. Il parrucchiere lavora da solo, quindi
il passaggio "scegli lo stylist" di openfront è tolto.

Anteprima con dati di prova (salvati solo nel telefono, nessuna chiamata a Supabase):
https://angeloparruchiereit.vercel.app/anteprima

- Home: prossimo appuntamento, servizi più richiesti, come funziona, orari.
- Servizi: listino con filtro per categoria.
- Prenota: Servizio → Orario (calendario del mese, mattina/pomeriggio) → Dati → Conferma,
  poi "Aggiungi al calendario" (.ics).
- Agenda: prossimi e storico, annulla, sposta, prenota di nuovo.
- Account: registrazione, accesso, profilo.

Codice: app/anteprima e components/anteprima. Quando arriva il turno delle prenotazioni,
queste schermate si collegano alle API esistenti (api/sito/slot, api/clienti/*).

Prove online (non indicizzate): https://prove-agenda-salone.vercel.app
Schermate: docs/schermate-agenda e docs/schermate-frontend.
