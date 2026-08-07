/** Minimal layout for login/register — no nav, centred card */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-surface px-4 py-12">
      <a href="/" className="font-serif text-2xl font-bold text-ink mb-8 hover:text-accent transition-colors">
        Folio
      </a>
      <div className="w-full max-w-sm bg-surface-elevated border border-border rounded-xl shadow-elevated p-8">
        {children}
      </div>
    </div>
  )
}
