import type { Metadata } from 'next'
import { BookDetails } from '@/components/features/books/BookDetails'
import { getBook } from '@/lib/api/books'

interface BookPageProps {
  params: Promise<{ id: string }>
}

export async function generateMetadata({ params }: BookPageProps): Promise<Metadata> {
  const { id } = await params
  try {
    const book = await getBook(Number(id))
    return { title: book.title, description: book.description?.slice(0, 155) }
  } catch {
    return { title: 'Book details' }
  }
}

export default async function BookPage({ params }: BookPageProps) {
  const { id } = await params
  return <BookDetails bookId={Number(id)} />
}
