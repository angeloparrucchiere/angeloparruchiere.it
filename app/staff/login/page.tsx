import { redirect } from 'next/navigation'

// Un solo login per clienti e staff: il ruolo lo controlla il server.
export default function StaffLoginPage() {
  redirect('/accedi?next=/agenda')
}
