# Piano: registrazione veloce con Google e magic link

Deciso dal titolare il 2026-12-27. Da sviluppare (non ancora fatto). Costo: zero.

## Obiettivo

Nella web app (scheda Account del sito pubblico) il cliente entra in pochi secondi, senza
inventare una password:

1. **Continua con Google**: un tocco, nome ed email arrivano da Google.
2. **Ricevi un link via email** (magic link): scrive l'email, apre il link, è dentro.
3. Email e password restano come terza via, più piccola, per chi le preferisce.

Prima prenotazione: se mancano, si chiedono solo nome e telefono (servono al salone).

## Cosa serve fuori dal codice (una volta sola, dal computer)

- **Google Cloud Console** (gratis): progetto, schermata di consenso OAuth (nome salone, logo,
  link privacy), credenziale "ID client OAuth" di tipo applicazione web.
  URI di reindirizzamento autorizzato: `https://wxgdslvgezqbfydotuff.supabase.co/auth/v1/callback`.
- **Supabase > Authentication > Providers > Google**: incollare Client ID e Client Secret
  (con il Guardiano di AgentiisOS, mai in chat, mai nel codice).
- **Supabase > Authentication > URL Configuration**: Site URL e Redirect URL con
  `/api/auth/callback?next=/it/account` (dominio vero e indirizzo vercel.app).
- **SMTP con Resend** (docs/go-live.md punto 9): senza, Supabase manda solo 2 email l'ora e il
  magic link non è utilizzabile con clienti veri.
- **Modello email** del magic link in italiano, nello stile del sito (supabase/templates).

## Cosa cambia nel codice

1. Web app, scheda Account (app/[locale]/account/page.tsx): pulsante "Continua con Google" e
   campo email per il link; via i dati di prova (components/webapp/demo-store.tsx) per l'account.
2. Google: dal browser `supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo:
   SITE + '/api/auth/callback?next=/it/account' } })` (flusso PKCE).
3. Magic link: nuova route `POST /api/account/link` con Zod e limite di richieste, che chiama
   `signInWithOtp({ email, options: { emailRedirectTo: ... } })`. Risposta sempre uguale, per non
   rivelare quali email esistono.
4. `/api/auth/callback` esiste già e scambia il codice con la sessione: estenderlo per accettare
   `next=/it/account` e `next=/it/prenota` (solo percorsi interni, `safeNext`).
5. Profilo: il trigger `on_auth_user_created` crea già il profilo; prendere nome e cognome dai
   metadati di Google. Pagina "Completa il profilo" se manca il telefono.
6. Gestionale (/area-privata): stessa scelta (Google o link) anche per il titolare; il ruolo resta
   sempre quello in `profiles`, quindi un account Google qualsiasi non entra nel gestionale.
7. Privacy (app/[locale]/privacy): aggiungere Google come servizio di accesso.

## Ordine di lavoro

1. Collegare il database (in corso: Supabase riattivato il 2026-12-27, mancano le chiavi).
2. Resend SMTP e dominio (serve al magic link).
3. Magic link nella web app.
4. Google (dopo la credenziale OAuth).
5. Prova completa dal telefono: registrazione, prenotazione, conferma dal gestionale.

## Riferimenti

- https://supabase.com/docs/guides/auth/social-login/auth-google
- https://supabase.com/docs/guides/auth/auth-email-passwordless
