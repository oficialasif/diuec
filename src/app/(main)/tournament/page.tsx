import { redirect } from 'next/navigation'

export default function LegacyTournamentRedirect() {
  redirect('/tournaments')
}
