'use client'

import { motion } from 'framer-motion'

/** Animated book-stack illustration for the landing hero */
export function HeroIllustration() {
  return (
    <svg
      viewBox="0 0 480 420"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-auto"
      role="img"
      aria-label="Illustration of a stack of books with an open book floating above"
    >
      {/* Backdrop */}
      <circle cx="240" cy="210" r="182" fill="var(--color-accent-subtle)" />
      <circle
        cx="240"
        cy="210"
        r="204"
        stroke="var(--color-border-strong)"
        strokeWidth="1.5"
        strokeDasharray="3 10"
        strokeLinecap="round"
      />

      {/* Floating open book */}
      <motion.g
        animate={{ y: [0, -12, 0] }}
        transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
      >
        <ellipse cx="240" cy="240" rx="72" ry="8" fill="rgba(15,15,14,0.07)" />
        {/* Left page */}
        <path
          d="M240 208 C216 194 184 190 156 198 L156 128 C184 120 216 124 240 138 Z"
          fill="#ffffff"
          stroke="var(--color-ink)"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        {/* Right page */}
        <path
          d="M240 208 C264 194 296 190 324 198 L324 128 C296 120 264 124 240 138 Z"
          fill="#ffffff"
          stroke="var(--color-ink)"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <line x1="240" y1="138" x2="240" y2="208" stroke="var(--color-ink)" strokeWidth="2.5" />
        {/* Page text lines */}
        <path d="M172 152 C192 145 212 147 228 155" stroke="var(--color-border-strong)" strokeWidth="2" strokeLinecap="round" />
        <path d="M172 166 C192 159 212 161 228 169" stroke="var(--color-border-strong)" strokeWidth="2" strokeLinecap="round" />
        <path d="M172 180 C190 174 206 175 220 181" stroke="var(--color-border-strong)" strokeWidth="2" strokeLinecap="round" />
        <path d="M252 155 C268 147 288 145 308 152" stroke="var(--color-border-strong)" strokeWidth="2" strokeLinecap="round" />
        <path d="M252 169 C268 161 288 159 308 166" stroke="var(--color-border-strong)" strokeWidth="2" strokeLinecap="round" />
        <path d="M260 181 C274 175 290 174 308 180" stroke="var(--color-border-strong)" strokeWidth="2" strokeLinecap="round" />
      </motion.g>

      {/* Book stack */}
      <g>
        <rect x="146" y="336" width="188" height="27" rx="7" fill="var(--color-accent)" />
        <line x1="168" y1="349" x2="200" y2="349" stroke="rgba(255,255,255,0.55)" strokeWidth="3" strokeLinecap="round" />
        <rect x="158" y="308" width="164" height="27" rx="7" fill="var(--color-ink)" />
        <circle cx="302" cy="321" r="3" fill="#ffffff" opacity="0.55" />
        <rect x="150" y="280" width="180" height="27" rx="7" fill="var(--color-border-strong)" />
        <line x1="172" y1="293" x2="212" y2="293" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" opacity="0.8" />
        <rect x="164" y="252" width="152" height="27" rx="7" fill="var(--color-surface-muted)" stroke="var(--color-border)" strokeWidth="1.5" />
        <line x1="184" y1="265" x2="216" y2="265" stroke="var(--color-border-strong)" strokeWidth="3" strokeLinecap="round" />
      </g>

      {/* Floating mini book — left */}
      <motion.g
        animate={{ y: [0, -9, 0] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut', delay: 0.6 }}
      >
        <g transform="rotate(-12 107 157)">
          <rect x="84" y="128" width="46" height="58" rx="5" fill="var(--color-accent)" />
          <rect x="84" y="128" width="10" height="58" rx="3" fill="var(--color-accent-hover)" />
          <line x1="104" y1="148" x2="122" y2="148" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" opacity="0.7" />
          <line x1="104" y1="158" x2="118" y2="158" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" opacity="0.5" />
        </g>
      </motion.g>

      {/* Floating mini book — right */}
      <motion.g
        animate={{ y: [0, -8, 0] }}
        transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut', delay: 1.1 }}
      >
        <g transform="rotate(10 376 262)">
          <rect x="356" y="236" width="40" height="52" rx="5" fill="var(--color-ink)" />
          <line x1="366" y1="252" x2="386" y2="252" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" opacity="0.6" />
          <line x1="366" y1="262" x2="381" y2="262" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" opacity="0.4" />
        </g>
      </motion.g>

      {/* Sparkle — top right */}
      <motion.path
        d="M352 84 L355.5 92.5 L364 96 L355.5 99.5 L352 108 L348.5 99.5 L340 96 L348.5 92.5 Z"
        fill="var(--color-accent)"
        animate={{ opacity: [0.35, 1, 0.35] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
      />
      {/* Sparkle — left */}
      <motion.path
        d="M112 232 L114.5 238 L120.5 240.5 L114.5 243 L112 249 L109.5 243 L103.5 240.5 L109.5 238 Z"
        fill="var(--color-accent)"
        animate={{ opacity: [1, 0.3, 1] }}
        transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut', delay: 0.8 }}
      />
      {/* Dots */}
      <motion.circle
        cx="376"
        cy="170"
        r="5"
        fill="var(--color-border-strong)"
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}
      />
      <circle cx="128" cy="88" r="4" fill="var(--color-border-strong)" />
    </svg>
  )
}