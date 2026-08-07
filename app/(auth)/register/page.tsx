import type { Metadata } from 'next'
import { RegisterForm } from '@/components/features/auth/RegisterForm'

export const metadata: Metadata = { title: 'Create Account' }

export default function RegisterPage() {
  return (
    <>
      <div className="mb-6 text-center">
        <h1 className="font-serif text-2xl font-bold text-ink">Create an account</h1>
        <p className="mt-1 text-sm text-ink-secondary">Start your reading journey</p>
      </div>
      <RegisterForm />
    </>
  )
}
