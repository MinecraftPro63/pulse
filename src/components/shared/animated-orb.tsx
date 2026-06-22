'use client'

import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

interface AnimatedOrbProps {
  className?: string
  size?: number
}

/**
 * A 3D-feeling gradient orb that pulses and rotates.
 * B&W version: white sphere on dark background with subtle gray halo.
 */
export function AnimatedOrb({ className, size = 240 }: AnimatedOrbProps) {
  return (
    <div
      className={cn('relative grid place-items-center', className)}
      style={{ width: size, height: size }}
    >
      {/* Outer halo */}
      <motion.div
        className="absolute inset-0 rounded-full blur-3xl"
        style={{
          background:
            'radial-gradient(circle, color-mix(in oklch, var(--foreground) 25%, transparent) 0%, transparent 70%)',
        }}
        animate={{
          scale: [1, 1.15, 1],
          opacity: [0.4, 0.6, 0.4],
        }}
        transition={{
          duration: 5,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />

      {/* Slow-spinning conic shimmer */}
      <motion.div
        className="absolute rounded-full opacity-40"
        style={{
          inset: '8%',
          background:
            'conic-gradient(from 0deg, transparent 0%, color-mix(in oklch, var(--foreground) 30%, transparent) 25%, transparent 50%, color-mix(in oklch, var(--foreground) 20%, transparent) 75%, transparent 100%)',
          filter: 'blur(14px)',
        }}
        animate={{ rotate: 360 }}
        transition={{ duration: 14, repeat: Infinity, ease: 'linear' }}
      />

      {/* Core sphere */}
      <motion.div
        className="relative rounded-full"
        style={{
          width: '70%',
          height: '70%',
          background:
            'radial-gradient(circle at 30% 25%, oklch(1 0 0) 0%, oklch(0.92 0 0) 35%, oklch(0.7 0 0) 70%, oklch(0.35 0 0) 100%)',
          boxShadow:
            'inset -16px -16px 40px rgba(0,0,0,0.5), inset 8px 8px 24px rgba(255,255,255,0.3), 0 24px 80px -20px color-mix(in oklch, var(--foreground) 30%, transparent)',
        }}
        animate={{
          y: [0, -10, 0],
        }}
        transition={{
          duration: 6,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      >
        {/* Specular highlight */}
        <div
          className="absolute rounded-full"
          style={{
            top: '12%',
            left: '18%',
            width: '35%',
            height: '25%',
            background:
              'radial-gradient(ellipse, rgba(255,255,255,0.95) 0%, transparent 70%)',
            filter: 'blur(6px)',
          }}
        />
        {/* Bottom rim light */}
        <div
          className="absolute rounded-full"
          style={{
            bottom: '0%',
            left: '50%',
            transform: 'translateX(-50%)',
            width: '60%',
            height: '15%',
            background:
              'radial-gradient(ellipse, color-mix(in oklch, var(--foreground) 40%, transparent) 0%, transparent 70%)',
            filter: 'blur(8px)',
          }}
        />
      </motion.div>
    </div>
  )
}
