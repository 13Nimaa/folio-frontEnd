'use client'

import Link from 'next/link'
import { motion, type Variants } from 'framer-motion'
import { HeroIllustration } from './HeroIllustration'

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.05 } },
}

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' } },
}

export function HeroSection() {
  return (
    <section className="relative overflow-hidden border-b border-border bg-surface-elevated">
      {/* Decorative glow */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute -top-32 -right-24 h-96 w-96 rounded-full bg-accent-subtle blur-3xl opacity-80" />
        <div className="absolute -bottom-24 left-1/4 h-72 w-72 rounded-full bg-surface-muted blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 md:py-24 grid items-center gap-12 lg:grid-cols-2">
        {/* Copy */}
        <motion.div variants={container} initial="hidden" animate="show" className="max-w-2xl">
          <motion.p
            variants={fadeUp}
            className="inline-flex items-center gap-2 text-xs font-semibold tracking-widest uppercase text-accent mb-5"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-accent" />
            Curated reading
          </motion.p>
          <motion.h1
            variants={fadeUp}
            className="font-serif text-5xl md:text-6xl font-bold text-ink leading-[1.08] tracking-tight"
          >
            Books that stay
            <br />
            <span className="text-accent">with you.</span>
          </motion.h1>
          <motion.p variants={fadeUp} className="mt-6 text-lg text-ink-secondary leading-relaxed max-w-md">
            A carefully curated collection across fiction, non-fiction, science, history, and more.
            Find your next great read.
          </motion.p>
          <motion.div variants={fadeUp} className="mt-8 flex flex-wrap gap-3">
            <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }}>
              <Link
                href="/books"
                className="h-11 px-6 inline-flex items-center text-sm font-medium text-white bg-accent hover:bg-accent-hover rounded-md transition-colors shadow-card"
              >
                Browse catalogue
              </Link>
            </motion.div>
            <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }}>
              <Link
                href="/categories"
                className="h-11 px-6 inline-flex items-center text-sm font-medium text-ink border border-border hover:border-border-strong hover:bg-surface-muted rounded-md transition-colors"
              >
                By category
              </Link>
            </motion.div>
          </motion.div>
        </motion.div>

        {/* Illustration */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3, ease: 'easeOut' }}
          className="mx-auto w-full max-w-md lg:max-w-none"
        >
          <HeroIllustration />
        </motion.div>
      </div>
    </section>
  )
}