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

/** Matches BookListDto returned by GET /books */
export interface BookListItem {
  id: string
  title: string
  author: string
  genre: string
  price: number
  coverImageUrl: string
  inStock: boolean
}

export interface Genre {
  id: number
  name: string
}

export interface AuthorListItem {
  id: number
  name: string
}

export interface CreateBookDto {
  title: string
  description: string
  price: number
  publishedDate: string   // ISO date string "YYYY-MM-DD"
  isbn?: string
  language?: string
  pages?: number
  stockQuantity: number
  coverImageUrl?: string
  genreId: number
  authorId: string
}

export interface BooksQuery {
  page?: number
  pageSize?: number
  search?: string
  genreId?: number
  minPrice?: number
  maxPrice?: number
  publishedAfter?: string
  publishedBefore?: string
  sortBy?: 'title' | 'price' | 'rating' | 'newest'
}
