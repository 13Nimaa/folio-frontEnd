'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'

export function CtaSection() {
  return (
    <section className="relative overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 text-center">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="relative rounded-lg border border-border bg-surface-elevated px-6 py-16 shadow-card"
        >
          {/* Decorative glow inside card */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 -top-24 mx-auto h-48 w-96 rounded-full bg-accent-subtle blur-3xl"
          />
          <div className="relative">
            <h2 className="font-serif text-3xl font-bold text-ink">
              Ready to find your next book?
            </h2>
            <p className="mt-3 text-ink-secondary max-w-md mx-auto">
              Thousands of titles across every genre. Free shipping on orders over $40.
            </p>
            <motion.div
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.97 }}
              className="mt-6 inline-block"
            >
              <Link
                href="/books"
                className="inline-flex h-11 px-8 items-center text-sm font-medium text-white bg-accent hover:bg-accent-hover rounded-md transition-colors"
              >
                Explore all books
              </Link>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}