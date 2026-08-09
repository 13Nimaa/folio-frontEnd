import type { Metadata } from 'next'
import { HeroSection } from '@/components/features/home/HeroSection'
import { GenreStrip } from '@/components/features/home/GenreStrip'
import { CtaSection } from '@/components/features/home/CtaSection'

export const metadata: Metadata = {
  title: 'Folio Books — Find Your Next Read',
}

export default function HomePage() {
  return (
    <div className="flex flex-col">
      <HeroSection />
      <GenreStrip />
      <CtaSection />
    </div>
  )
}