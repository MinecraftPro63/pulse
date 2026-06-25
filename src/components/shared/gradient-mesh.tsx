'use client'

import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

interface GradientMeshProps {
  className?: string
  variant?: 'hero' | 'subtle' | 'footer'
}

/**
 * Ambient floating gradient blobs used as section backgrounds.
 */
export function GradientMesh({ className, variant = 'hero' }: GradientMeshProps) {
  return (
    <div
      className={cn(
        'pointer-events-none absolute inset-0 overflow-hidden',
        className
      )}
      aria-hidden="true"
    >
      {variant === 'hero' && (
        <>
          <motion.div
            className="absolute -top-32 -left-24 h-[480px] w-[480px] rounded-full blur-[120px]"
            style={{
              background:
                'radial-gradient(circle, color-mix(in oklch, var(--foreground) 12%, transparent), transparent 70%)',
            }}
            animate={{ x: [0, 60, 0], y: [0, 40, 0], scale: [1, 1.15, 1] }}
            transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.div
            className="absolute top-20 -right-32 h-[520px] w-[520px] rounded-full blur-[120px]"
            style={{
              background:
                'radial-gradient(circle, color-mix(in oklch, var(--foreground) 8%, transparent), transparent 70%)',
            }}
            animate={{ x: [0, -50, 0], y: [0, 60, 0], scale: [1, 1.1, 1] }}
            transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.div
            className="absolute -bottom-32 left-1/3 h-[420px] w-[420px] rounded-full blur-[120px]"
            style={{
              background:
                'radial-gradient(circle, color-mix(in oklch, var(--foreground) 6%, transparent), transparent 70%)',
            }}
            animate={{ x: [0, 40, 0], y: [0, -30, 0], scale: [1, 1.2, 1] }}
            transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }}
          />
        </>
      )}

      {variant === 'subtle' && (
        <motion.div
          className="absolute top-1/2 left-1/2 h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[140px]"
          style={{
            background:
              'radial-gradient(circle, color-mix(in oklch, var(--pulse) 18%, transparent), transparent 70%)',
          }}
          animate={{ scale: [1, 1.1, 1], opacity: [0.6, 0.9, 0.6] }}
          transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
        />
      )}

      {variant === 'footer' && (
        <div
          className="absolute inset-x-0 bottom-0 h-64"
          style={{
            background:
              'linear-gradient(to top, color-mix(in oklch, var(--pulse) 20%, transparent), transparent)',
          }}
        />
      )}
    </div>
  )
}
