import type { Metadata } from 'next'
import { MagazzinoPageView } from '@/components/agenda/magazzino-page'
import { getProducts, getRecentMovements } from '@/lib/db/magazzino'

export const metadata: Metadata = { title: 'Magazzino' }
export const dynamic = 'force-dynamic'

export default async function MagazzinoPage() {
  let failed = false
  const onError = () => {
    failed = true
    return []
  }
  const [products, movements] = await Promise.all([getProducts().catch(onError), getRecentMovements().catch(onError)])
  return <MagazzinoPageView products={products} movements={movements} failed={failed} />
}
