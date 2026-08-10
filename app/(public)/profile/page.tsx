import type { Metadata } from 'next'
import { ProfileForm } from '@/components/features/profile/ProfileForm'

export const metadata: Metadata = {
  title: 'Your Profile',
}

export default function ProfilePage() {
  return (
    <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="font-serif text-3xl font-bold text-ink">Your Profile</h1>
        <p className="mt-1 text-sm text-ink-secondary">
          Update your display name and profile photo.
        </p>
      </div>
      <ProfileForm />
    </div>
  )
}