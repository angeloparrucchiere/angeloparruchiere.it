import Link from 'next/link'

type Props = { inverted?: boolean }

// File generati da `pnpm logo` (brand/sorgenti/genera-logo.ts), proporzione 1119 x 287.
export function Logo({ inverted = false }: Props) {
  return (
    <Link href='/' className='inline-flex shrink-0' aria-label='Angelo Parrucchiere, torna alla home'>
      {/* eslint-disable-next-line @next/next/no-img-element -- SVG vettoriale, non serve l'ottimizzazione */}
      <img
        src={inverted ? '/brand/orizzontale-negativo.svg' : '/brand/orizzontale-positivo.svg'}
        alt='Angelo Parrucchiere'
        width={164}
        height={42}
        className='h-9 w-auto md:h-[42px]'
      />
    </Link>
  )
}
