'use client'

import { useEffect, useRef, useState } from 'react'
import { useProfile, useUpdateProfile } from '@/hooks/useProfile'
import { Input } from '@/components/ui'
import { Button } from '@/components/ui'
import { Spinner } from '@/components/ui'
import { Badge } from '@/components/ui'
import type { User } from '@/types/auth'

function Avatar({ src, name }: { src?: string; name: string }) {
  const initials = name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={name} className="w-24 h-24 rounded-full object-cover border border-border" />
  }
  return (
    <span className="w-24 h-24 rounded-full bg-accent text-white text-2xl font-semibold flex items-center justify-center">
      {initials}
    </span>
  )
}

export function ProfileForm() {
  const { data: user, isLoading, isError } = useProfile()

  if (isLoading) {
    return (
      <div className="flex items-center gap-3 text-ink-secondary">
        <Spinner />
        <span className="text-sm">Loading your profile…</span>
      </div>
    )
  }

  if (isError || !user) {
    return (
      <p className="text-sm text-error">
        Could not load your profile. Please try refreshing the page.
      </p>
    )
  }

  return <ProfileFormFields user={user} />
}

function ProfileFormFields({ user }: { user: User }) {
  const updateProfile = useUpdateProfile()

  const [name, setName] = useState(user.name)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setSelectedFile(file)
    setPreviewUrl(URL.createObjectURL(file))
  }

  // Clean up the object URL on unmount / replacement
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl)
    }
  }, [previewUrl])

  function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    updateProfile.mutate({ name: name.trim(), profileImage: selectedFile })
  }

  const avatarSrc = previewUrl ?? user.profileImage

  return (
    <form onSubmit={onSubmit} className="space-y-8">
      {/* Avatar section */}
      <div className="flex items-center gap-6">
        <Avatar src={avatarSrc} name={name || user.name} />
        <div className="space-y-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={onFileChange}
            className="hidden"
          />
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => fileInputRef.current?.click()}
          >
            Change photo
          </Button>
          {(selectedFile || previewUrl) && (
            <button
              type="button"
              onClick={() => {
                setSelectedFile(null)
                setPreviewUrl(null)
                if (fileInputRef.current) fileInputRef.current.value = ''
              }}
              className="block text-xs text-ink-tertiary hover:text-ink transition-colors"
            >
              Undo
            </button>
          )}
          <p className="text-xs text-ink-tertiary">JPG, PNG or GIF. Square images look best.</p>
        </div>
      </div>

      {/* Fields */}
      <div className="space-y-4 max-w-md">
        <Input
          id="profile-name"
          label="Display name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your name"
          required
        />

        <div>
          <label className="block text-sm font-medium text-ink mb-1">Email</label>
          <Input value={user.email} disabled readOnly />
          <p className="mt-1 text-xs text-ink-tertiary">Email cannot be changed.</p>
        </div>

        <div>
          <label className="block text-sm font-medium text-ink mb-1">Role</label>
          <Badge>{user.role}</Badge>
        </div>
      </div>

      {/* Submit */}
      <div className="flex items-center gap-4">
        <Button type="submit" loading={updateProfile.isPending} disabled={!selectedFile && name === user.name}>
          {updateProfile.isPending ? 'Saving…' : 'Save changes'}
        </Button>
        {updateProfile.isSuccess && !updateProfile.isPending && (
          <span className="text-sm text-success">Profile updated.</span>
        )}
        {updateProfile.isError && (
          <span className="text-sm text-error">Something went wrong — please try again.</span>
        )}
      </div>
    </form>
  )
}