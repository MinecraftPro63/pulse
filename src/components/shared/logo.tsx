import { cn } from '@/lib/utils'

interface LogoProps {
  className?: string
  showWordmark?: boolean
  size?: 'sm' | 'md' | 'lg'
}

export function Logo({ className, showWordmark = true, size = 'md' }: LogoProps) {
  const dims = {
    sm: { box: 'h-7 w-7', icon: 16, text: 'text-base' },
    md: { box: 'h-9 w-9', icon: 20, text: 'text-lg' },
    lg: { box: 'h-12 w-12', icon: 28, text: 'text-2xl' },
  }[size]

  return (
    <div className={cn('flex items-center gap-2.5', className)}>
      <div
        className={cn(
          'relative grid place-items-center rounded-xl overflow-hidden',
          dims.box
        )}
        style={{
          background: 'var(--foreground)',
          boxShadow: 'inset 0 0 0 1px color-mix(in oklch, white 10%, transparent)',
        }}
      >
        <svg
          width={dims.icon}
          height={dims.icon}
          viewBox="0 0 24 24"
          fill="none"
          stroke="var(--background)"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* Pulse waveform icon */}
          <path d="M2 12 L6 12 L8 4 L12 20 L14 12 L18 12 L20 8 L22 12" />
        </svg>
      </div>
      {showWordmark && (
        <span
          className={cn(
            'font-semibold tracking-tight text-foreground',
            dims.text
          )}
        >
          Pulse.ai
        </span>
      )}
    </div>
  )
}
