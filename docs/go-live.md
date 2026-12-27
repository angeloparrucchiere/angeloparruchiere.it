# Go-live: da privato a pubblico

Ultimo aggiornamento: 2026-12-27. Checklist in ordine. Le voci con [x] sono fatte.

Oggi il sito è online su Vercel ma resta privato: noindex e robots.txt con
`Disallow: /`, finché `NEXT_PUBLIC_SITO_PUBBLICO` non vale `true`.

## A. Accendere il database (serve per l'area privata)

1. [x] Riattivare il progetto Supabase (fatto il 2026-12-27), che è in pausa (stato INACTIVE):
   https://supabase.com/dashboard/project/wxgdslvgezqbfydotuff, poi "Resume/Restore project".
   Si può fare anche dal telefono. Un progetto Free in pausa resta ripristinabile per 90 giorni
   (https://supabase.com/changelog/27497-paused-free-plan-projects-are-restorable-for-90-days).
2. [ ] Dare le chiavi `NEXT_PUBLIC_SUPABASE_ANON_KEY` e `SUPABASE_SERVICE_ROLE_KEY` dal computer, con
   la barra privata di AgentiisOS (Guardiano). Mai in chat. Vanno in `.env.local` e su Vercel
   (Production).
3. [ ] Applicare lo schema: `supabase db push` (2 migrazioni: schema iniziale e magazzino), poi il seed
   (supabase/seed/seed.sql). Il seed ha ancora due parrucchieri di prova (Dario, Giulia): ridurlo
   al solo titolare.
4. [ ] Registrarsi dalla web app (/it/account, dopo il collegamento alle API) oppure creare l'utente
   in Supabase > Authentication > Users, e diventare admin con SQL nel pannello Supabase:
   `update public.profiles set role = 'admin' where id = (select id from auth.users where email = '<tua email>');`
   Poi collegare il profilo alla riga staff: `update public.staff set profile_id = <id profilo> where ...`.
5. [ ] Accedere da /area-privata: lo staff finisce da solo su /area-privata/salone.

## B. Tenere sveglio Supabase Free

6. [ ] Deploy della Edge Function: `supabase functions deploy keepalive`.
7. [ ] Segreti su GitHub (Settings > Secrets > Actions): `SUPABASE_URL`, `SUPABASE_ANON_KEY`.
   Il workflow .github/workflows/supabase-keepalive.yml gira 2 volte a settimana.

## C. Email vere

8. [ ] Resend: aggiungere il dominio angeloparruchiere.it e mettere su Netsons i record SPF, DKIM e
   DMARC. Chiavi `RESEND_API_KEY` e `RESEND_FROM_EMAIL` con il Guardiano, poi su Vercel.
9. [ ] Supabase Auth > SMTP: host `smtp.resend.com`, porta 465, utente `resend`, password = chiave
   Resend. Senza SMTP proprio Supabase manda solo 2 email l'ora e solo al team
   (https://supabase.com/docs/guides/deployment/going-into-prod).
10. [ ] Supabase Auth > URL Configuration: Site URL `https://angeloparruchiere.it` e tra i Redirect
    URL `https://angeloparruchiere.it/api/auth/callback` (anche con `?next=/it/account` e
    `?next=/area-privata/reset-password`) e l'indirizzo di prova
    `https://angeloparruchiereit.vercel.app/api/auth/callback`.

## D. Dominio e legale

11. [ ] Vercel > Domains: aggiungere angeloparruchiere.it e mettere su Netsons i record indicati.
    Salvare prima una copia della zona DNS.
12. [ ] Iubenda free: privacy, cookie policy e banner; ID in `NEXT_PUBLIC_IUBENDA_*`.
13. [ ] Aggiornare `NEXT_PUBLIC_SITE_URL` con il dominio vero.

## E. Prodotto clienti

- [ ] Registrazione veloce con Google e magic link: docs/piano-registrazione.md

14. [ ] Collegare la web app (sito pubblico) alle API vere: account, prenota, appuntamenti.
    Togliere il banner "Anteprima con dati di prova". Tradurre i testi della web app in inglese.
15. [ ] Prenotazione inserita dal salone per un cliente al telefono: oggi `appointments.customer_id`
    è obbligatorio, quindi serve un cliente "senza account". Da progettare.
16. [ ] Prova completa dal telefono con dati di test: registrazione, prenotazione, conferma, email.

## F. Il giorno del lancio (fase 2)

17. [ ] Vercel Pro (circa 20$/mese): Hobby vale solo per uso personale e non commerciale
    (https://vibedeploy.be/blog/vercel-hobby-commercial-use).
18. [ ] Supabase Pro (circa 25$/mese): niente pausa, backup giornalieri.
19. [ ] Su Vercel `NEXT_PUBLIC_SITO_PUBBLICO=true` e nuovo deploy: si aprono indicizzazione,
    robots.txt e sitemap.xml.
20. [ ] AGENTS.md: passare a FASE 2 - MANUTENZIONE.

Nessun costo va attivato senza una decisione esplicita del titolare.
