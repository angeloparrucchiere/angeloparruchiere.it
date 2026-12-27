import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: { default: 'Area privata', template: '%s | Area privata' },
  robots: { index: false, follow: false },
}

export default function AreaPrivataLayout({ children }: { children: React.ReactNode }) {
  return children
}
