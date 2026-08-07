import { AddBookForm } from '@/components/features/books/AddBookForm'

export default function AddBookPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="font-serif text-3xl font-bold text-ink">Add a book</h1>
        <p className="mt-1 text-sm text-ink-secondary">
          Fill in the details below to publish a new title to the store.
        </p>
      </div>
      <AddBookForm />
    </div>
  )
}
