import type { Genre } from '@/types/book'

/**
 * Local artwork for genre cards (public/genres/*.svg).
 * Resolution order in getGenreImage():
 *   1. genre.imageUrl from the backend (use it as soon as the API returns it)
 *   2. local SVG matched by genre name (case-insensitive)
 *   3. generic fallback SVG
 */
const GENRE_IMAGES: Record<string, string> = {
  fiction: '/genres/fiction.svg',
  'non-fiction': '/genres/non-fiction.svg',
  nonfiction: '/genres/non-fiction.svg',
  mystery: '/genres/mystery.svg',
  thriller: '/genres/mystery.svg',
  crime: '/genres/mystery.svg',
  'science fiction': '/genres/science-fiction.svg',
  'sci-fi': '/genres/science-fiction.svg',
  fantasy: '/genres/fantasy.svg',
  romance: '/genres/romance.svg',
  horror: '/genres/horror.svg',
  history: '/genres/history.svg',
  biography: '/genres/biography.svg',
  memoir: '/genres/biography.svg',
  science: '/genres/science.svg',
  philosophy: '/genres/philosophy.svg',
  poetry: '/genres/poetry.svg',
  'children': '/genres/children.svg',
  kids: '/genres/children.svg',
  adventure: '/genres/adventure.svg',
  'self-help': '/genres/self-help.svg',
  business: '/genres/business.svg',
  art: '/genres/art.svg',
}

const FALLBACK_IMAGE = '/genres/fallback.svg'

export function getGenreImage(genre: Genre): string {
  if (genre.imageUrl) return genre.imageUrl
  return GENRE_IMAGES[genre.name.trim().toLowerCase()] ?? FALLBACK_IMAGE
}