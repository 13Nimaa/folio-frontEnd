export interface Author {
  id: string
  name: string
  bio?: string
  avatarUrl?: string
}

export interface Category {
  id: string
  name: string
  slug: string
  description?: string
  bookCount?: number
}

export interface Book {
  id: string
  title: string
  slug: string
  description: string
  price: number
  coverImageUrl: string
  author: Author
  category: Category
  rating: number
  reviewCount: number
  stock: number
  isbn?: string
  publishedAt?: string
  language?: string
  pages?: number
  isInWishlist?: boolean
}

export interface BooksQuery {
  page?: number
  pageSize?: number
  search?: string
  categoryId?: string
  authorId?: string
  minPrice?: number
  maxPrice?: number
  sortBy?: 'title' | 'price' | 'rating' | 'newest'
  sortOrder?: 'asc' | 'desc'
}
