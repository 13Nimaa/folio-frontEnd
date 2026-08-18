import type { Metadata } from 'next'
import { MyBooksGrid } from '@/components/features/books/MyBooksGrid'
import { Button } from '@/components/ui'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'My Books',
}

export default function MyBooksPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8 flex justify-between w-full">
        <div>

    
        <h1 className="font-serif text-3xl font-bold text-ink">My Books</h1>
        <p className="mt-1 text-sm text-ink-secondary">
          The books you have published to the store.
        </p>
            </div>
            <Button variant='primary'>
              <Link href={"/books/add"}>
                    Add Book
              </Link>
        
            </Button>
      </div>
      <MyBooksGrid />
    </div>
  )
}
