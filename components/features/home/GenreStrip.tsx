'use client'

import { motion } from 'framer-motion'
import { GenreGrid } from '@/components/features/books/GenreGrid'

export function GenreStrip() {
  return (
    <section className="border-b border-border">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="mb-6"
        >
          <h2 className="font-serif text-2xl font-bold text-ink">Browse by genre</h2>
          <p className="mt-1 text-sm text-ink-secondary">Every shelf, organised.</p>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.5, delay: 0.1, ease: 'easeOut' }}
        >
          <GenreGrid />
        </motion.div>
      </div>
    </section>
  )
}