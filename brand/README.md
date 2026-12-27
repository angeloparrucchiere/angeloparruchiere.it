# Marchio Angelo Parrucchiere

Concept scelto: **Sigillo AM** (dicembre 2026). Il logo principale è il sigillo
circolare con la legatura **AM** al centro, "PARRUCCHIERE" in alto e
"UOMO · DONNA" in basso: è quello per social, icone e timbri.

### I dettagli del logo principale

1. **Legatura AM disegnata a mano:** una M dalle gambe aperte, come nelle
   iscrizioni romane; il suo primo picco, chiuso da una barra, è la A. Un segno solo.
2. **Contrasto da pennino:** tratti che scendono pieni, tratti che salgono sottili.
3. **Barra della A in oro:** l'unico punto di colore dentro il segno, lega AM all'anello.
4. **Grazie a staffa** solo ai due piedi esterni, raccordate con una curva al tratto.
5. **Vertici appuntiti oltre la linea** (sopra e sotto): correzione ottica, così
   le punte non sembrano più basse delle parti piatte.
6. **Doppio anello:** esterno pieno e interno a filo, come un sigillo inciso.
7. **Rombi d'oro** a ore 3 e 9 che separano le due scritte.
8. **Centro ottico:** AM è alzato del 2% sopra il centro matematico.
9. **Versione micro** per favicon: niente testo, anello e filetti più spessi.

Tutti i file sono generati da
`brand/sorgenti/genera-logo.ts` con il comando `pnpm logo`: per cambiare il
logo si modifica lo script, non i file esportati.

Anteprima di tutte le versioni: `brand/anteprima.html`.
Tavola di costruzione con la griglia: `brand/costruzione.svg`.

## Versioni

| Versione | File | Quando usarla |
|---|---|---|
| Sigillo AM (quadrato) | `svg/sigillo-*.svg` | **Logo principale**: foto profilo social, icone, timbri, adesivi, prodotti |
| Monogramma AM (quadrato) | `svg/monogramma-*.svg` | Icone, favicon, spazi piccoli (sotto 120 px) |
| Verticale (rettangolo in piedi) | `svg/verticale-*.svg` | Locandine, biglietti da visita, pagine centrate |
| Orizzontale | `svg/orizzontale-*.svg` | Intestazione del sito, email, fatture |
| Orizzontale lungo | `svg/lungo-*.svg` | Insegna, striscioni, firme email, spazi bassi e larghi |

Ogni versione esiste in più colori:

- **primario**: disco nero con oro e carta (solo sigillo e monogramma). Va bene su qualsiasi fondo.
- **positivo**: nero e oro, per fondi chiari.
- **negativo**: carta e oro, per fondi scuri.
- **nero** e **bianco**: un solo colore, per timbri, incisioni, ricamo, fotocopie.

I PNG sono in `png/`, in più larghezze (sigillo e monogramma 256, 512, 1024 e 2048 px;
composizioni 800, 1600 e 3200 px), con sfondo trasparente.

## Colori

| Nome | HEX | RGB | CMYK (indicativo) |
|---|---|---|---|
| Nero inchiostro | `#0b0b0b` | 11 11 11 | 0 0 0 96 |
| Carta | `#f7f5f0` | 247 245 240 | 0 1 3 3 |
| Oro | `#a8852f` | 168 133 47 | 0 21 72 34 |

Per la stampa chiedi alla tipografia la prova colore dell'oro: il CMYK è una
conversione, non un Pantone verificato. Per l'insegna l'oro può diventare una
finitura metallica o un ottone spazzolato.

## Font

- Cormorant Garamond 500 e 600 (titoli, ANGELO, PARRUCCHIERE sull'arco del sigillo)
- Inter 500 e 600 (PARRUCCHIERE nelle composizioni, UOMO · DONNA, testi piccoli)

La legatura AM non viene da un font: è disegnata a mano nello script, punto per punto.

Entrambi con licenza SIL Open Font License (testi in `sorgenti/font/`), gratuiti
anche per uso commerciale. Nei file del logo le scritte sono già convertite in
tracciati: non serve avere i font installati.

## Regole d'uso

- **Area di rispetto:** intorno al logo lascia libero uno spazio pari all'altezza
  della fascia con le scritte del sigillo (circa un decimo del diametro).
- **Dimensione minima:** sigillo 120 px a schermo o 30 mm in stampa; orizzontale
  alto 28 px o 8 mm; sotto queste misure usa il monogramma (minimo 16 px o 5 mm).
- Non deformare, non ruotare, non cambiare i colori, non aggiungere ombre o contorni.
- Su foto usa la versione negativa o bianca solo su zone scure e uniformi.
- Il nome si scrive **Parrucchiere** con due "c". Il dominio attuale
  (angeloparruchiere.it) ne ha una sola: conviene registrare anche la grafia corretta.

## Come è stato costruito

Tecniche dei logo designer applicate nello script:

1. **Griglia di costruzione** 1000 x 1000 con raggi fissi (vedi `costruzione.svg`).
2. **Bianco e nero prima del colore:** le versioni nero e bianco reggono da sole.
3. **Testi in tracciati:** nessuna dipendenza dai font installati.
4. **Centratura sull'inchiostro reale** delle lettere, non sulla casella del font.
5. **Centro ottico:** la legatura AM è alzata del 2% sopra il centro matematico del disco,
   così all'occhio sembra centrata.
6. **Compensazione dell'irradiazione:** sui fondi chiari pesi e anelli più pieni
   (+8%), sui fondi scuri il peso più leggero, perché il chiaro sul nero sembra più spesso.
7. **Spaziatura ottica** e crenatura del font; nessuno spazio fantasma dopo l'ultima lettera.
8. **Blocco giustificato:** PARRUCCHIERE è dimensionato per avere la stessa
   larghezza di ANGELO, con spaziatura fissa di 0,5 em (composizioni orizzontale,
   verticale e lunga).
9. **Logo responsive:** il sigillo completo per le misure grandi, il monogramma
   semplificato (un anello più spesso) per le piccole, e la versione micro per il favicon.
10. **Tratti espansi in forme piene:** anelli e rombi sono superfici, pronti per
    taglio vinile, incisione e ricamo.

## Dove sono usati nel sito

- `app/favicon.ico`, `app/icon.svg`, `app/apple-icon.png`: icone del browser e del telefono.
- `app/opengraph-image.png`: anteprima quando il sito viene condiviso su WhatsApp e sui social.
- `public/brand/`: copie degli SVG usate dalle pagine (il componente `components/sito/logo.tsx`
  usa `orizzontale-positivo.svg` e `orizzontale-negativo.svg`).
- `social/profilo-1080.png`: foto profilo per Instagram, Facebook e Google Business.
