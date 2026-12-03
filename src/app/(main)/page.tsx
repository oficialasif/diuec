import Home from '@/components/home/home'
import { getCommitteeMembers, getGalleryImages, getSponsors } from '@/lib/services'
import { collection, getDocs, limit, orderBy, query } from 'firebase/firestore'
import { db } from '@/lib/firebase'

// Force dynamic rendering to ensure fresh data on every request
export const dynamic = 'force-dynamic'

async function getLatestAnnouncements() {
  try {
    const q = query(
      collection(db, 'announcements'),
      orderBy('createdAt', 'desc'),
      limit(5)
    )
    const snap = await getDocs(q)
    return snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }))
  } catch {
    return []
  }
}

export default async function HomePage() {
  const [committee, gallery, sponsors, announcements] = await Promise.all([
    getCommitteeMembers(),
    getGalleryImages(),
    getSponsors(),
    getLatestAnnouncements(),
  ])

  const serializedCommittee = JSON.parse(JSON.stringify(committee))
  const serializedGallery = JSON.parse(JSON.stringify(gallery))
  const serializedSponsors = JSON.parse(JSON.stringify(sponsors))
  const serializedAnnouncements = JSON.parse(JSON.stringify(announcements))

  return (
    <Home
      committee={serializedCommittee}
      gallery={serializedGallery}
      sponsors={serializedSponsors}
      announcements={serializedAnnouncements}
    />
  )
}
