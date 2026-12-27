import { revalidatePath } from 'next/cache'
import { ok, fail, parseBody, readJson } from '@/lib/api'
import { requireStaffSession, staffAuthError } from '@/lib/staff-session'
import { staffMoveSchema } from '@/lib/validation/schemas'
import { getAppointmentById, moveAppointment } from '@/lib/db/staff'
import { appointmentRescheduledEmail } from '@/lib/email/templates'
import { sendOrQueueUnique } from '@/lib/email/send'

/** Sposta o allunga un appuntamento dall'agenda (trascina e rilascia). */
export async function POST(request: Request) {
  try {
    await requireStaffSession(request)
    const parsed = parseBody(staffMoveSchema, await readJson(request))
    if (!parsed.success) return parsed.response

    const startsAt = new Date(parsed.data.startsAt)
    const endsAt = new Date(parsed.data.endsAt)
    if (endsAt <= startsAt) return fail("La fine deve venire dopo l'inizio.", 400)

    const before = await getAppointmentById(parsed.data.appointmentId)
    if (!before) return fail('Appuntamento non trovato.', 404)
    if (before.status !== 'richiesto' && before.status !== 'confermato') {
      return fail('Si possono spostare solo appuntamenti attivi.', 409)
    }

    let moved: Awaited<ReturnType<typeof moveAppointment>>
    try {
      moved = await moveAppointment({
        id: before.id,
        startsAt: startsAt.toISOString(),
        endsAt: endsAt.toISOString(),
        staffId: before.staff_id,
      })
    } catch (error) {
      // 23P01: il vincolo del database impedisce due appuntamenti sovrapposti.
      if ((error as { code?: string }).code === '23P01') {
        return fail("C'è già un appuntamento in quell'orario.", 409)
      }
      throw error
    }

    // Avvisa il cliente solo se l'orario d'inizio è cambiato davvero.
    if (before.customer_email && moved.starts_at !== before.starts_at) {
      await sendOrQueueUnique(before.id, {
        to: before.customer_email,
        kind: `spostato_staff:${moved.starts_at}`,
        content: appointmentRescheduledEmail(
          {
            firstName: before.customer_name.split(' ')[0] ?? '',
            serviceName: before.service_name,
            priceCents: before.service_price_cents,
            staffName: before.staff_name,
            startsAt: moved.starts_at,
          },
          true,
        ),
      }).catch(() => null)
    }

    revalidatePath('/area-privata/salone', 'layout')
    return ok({ moved: true })
  } catch (error) {
    return staffAuthError(error) ?? fail('Spostamento non riuscito.', 500)
  }
}
