import type { Metadata } from 'next'
import { LoginForm } from '@/components/features/auth/LoginForm'

export const metadata: Metadata = { title: 'Sign In' }

export default function LoginPage() {
  return (
    <>
      <div className="mb-6 text-center">
        <h1 className="font-serif text-2xl font-bold text-ink">Welcome back</h1>
        <p className="mt-1 text-sm text-ink-secondary">Sign in to your account</p>
      </div>
      <LoginForm />
    </>
  )
}
