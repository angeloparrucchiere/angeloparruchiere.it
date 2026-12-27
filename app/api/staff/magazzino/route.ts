import { revalidatePath } from 'next/cache'
import { ok, fail, parseBody, readJson } from '@/lib/api'
import { requireStaffSession, staffAuthError } from '@/lib/staff-session'
import { magazzinoSchema } from '@/lib/validation/schemas'
import { addMovement, createProduct, updateProduct } from '@/lib/db/magazzino'

/** Magazzino: nuovo prodotto, modifica, movimento di carico/vendita/consumo/rettifica. */
export async function POST(request: Request) {
  try {
    const session = await requireStaffSession(request)
    const parsed = parseBody(magazzinoSchema, await readJson(request))
    if (!parsed.success) return parsed.response
    const input = parsed.data

    try {
      if (input.action === 'crea') {
        const id = await createProduct(input, session.profile.id)
        revalidatePath('/area-privata/salone/magazzino')
        return ok({ id }, 201)
      }
      if (input.action === 'modifica') await updateProduct(input)
      else await addMovement(input, session.profile.id)
    } catch (error) {
      // 23505: codice a barre già usato da un altro prodotto.
      if ((error as { code?: string }).code === '23505') return fail('Codice a barre già usato da un altro prodotto.', 409)
      throw error
    }

    revalidatePath('/area-privata/salone/magazzino')
    return ok({ saved: true })
  } catch (error) {
    return staffAuthError(error) ?? fail('Salvataggio non riuscito.', 500)
  }
}
