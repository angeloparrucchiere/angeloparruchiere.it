import { MagazzinoPageView } from '@/components/agenda/magazzino-page'
import { DEMO_PRODUCTS, demoMovements } from '@/lib/gestionale-demo'

export const dynamic = 'force-dynamic'

export default function ProvaMagazzino() {
  return <MagazzinoPageView products={DEMO_PRODUCTS} movements={demoMovements()} failed={false} />
}
