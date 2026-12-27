import { createNavigation } from 'next-intl/navigation'
import { routing } from '@/next-intl.config'

// Link e navigazione che tengono la lingua (/it, /en) nel sito pubblico.
export const { Link, usePathname, useRouter, redirect } = createNavigation(routing)
