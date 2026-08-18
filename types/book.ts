export interface Author {
  id: string;
  name: string;
  bio?: string;
  avatarUrl?: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  bookCount?: number;
}

export interface Book {
  id: number;
  title: string;
  slug: string;
  description: string;
  price: number;
  coverImage: string;
  author: string;
  genre: string;
  category: Category;
  rating: number;
  reviewCount: number;
  StockQuantity: number;
  isbn?: string;
  publishedAt?: string;
  language?: string;
  pages?: number;
  isInWishlist?: boolean;
}
export interface WishListItem {
  bookId: number;
  title: string;
  genre: string;
  coverImage: string;
  description: string;
  price: number;
  publishedAt?: string;
  addedAt: string
  author: string;

}

/** Matches UserBookDto returned by GET /user/books */
export interface UserBook {
  id: number;
  title: string;
  author: string;
  genre: string;
  price: number;
  coverImage: string | null;
}

/** Matches BookListDto returned by GET /books */
export interface BookListItem {
  id: string;
  title: string;
  author: string;
  genre: string;
  price: number;
  coverImage: string;
  inStock: boolean;
}

export interface Genre {
  id: number;
  name: string;
  /** Optional — set when the backend serves genre artwork. Frontend falls back to local art. */
  imageUrl?: string;
}

export interface AuthorListItem {
  id: number;
  name: string;
}

export interface CreateBookDto {
  title: string;
  description: string;
  price: null | number;
  publishedDate: string; // ISO date string "YYYY-MM-DD"
  language?: string;
  CoverImage?: string;
  genreId: number;
  Author: string;
  StockQuantity: number,
}

export type UpdateBookDto = Partial<CreateBookDto>

export interface BooksQuery {
  page?: number;
  pageSize?: number;
  search?: string;
  genreId?: number;
  minPrice?: number;
  maxPrice?: number;
  publishedAfter?: string;
  publishedBefore?: string;
  sortBy?: "title" | "price" | "rating" | "newest";
}
