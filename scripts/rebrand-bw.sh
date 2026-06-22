#!/bin/bash
# Bulk replace purple gradient classes with B&W equivalents across all components

set -e

cd /home/z/my-project/src/components

# Pattern 1: gradient button with text-white → solid white bg, black text
find . -name "*.tsx" -exec sed -i \
  -e 's|bg-gradient-to-r from-pulse to-pulse-glow text-white|bg-foreground text-background|g' \
  -e 's|bg-gradient-to-br from-pulse to-pulse-glow text-white|bg-foreground text-background|g' \
  {} \;

# Pattern 2: gradient without text-white (just the bg) → solid white bg
find . -name "*.tsx" -exec sed -i \
  -e 's|bg-gradient-to-r from-pulse to-pulse-glow|bg-foreground|g' \
  -e 's|bg-gradient-to-br from-pulse to-pulse-glow|bg-foreground|g' \
  {} \;

# Pattern 3: pulse/15 + text-pulse badges → accent bg + foreground text
find . -name "*.tsx" -exec sed -i \
  -e 's|bg-pulse/15 text-pulse|bg-accent text-foreground|g' \
  -e 's|bg-pulse/20 text-pulse|bg-accent text-foreground|g' \
  -e 's|bg-pulse/10 text-pulse|bg-accent text-foreground|g' \
  {} \;

# Pattern 4: shadow references using pulse color → remove (clean look)
find . -name "*.tsx" -exec sed -i \
  -e 's|shadow-\[0_0_24px_-6px_color-mix(in_oklch,var(--pulse)_70%,transparent)\]||g' \
  -e 's|shadow-\[0_0_32px_-4px_color-mix(in_oklch,var(--pulse)_85%,transparent)\]||g' \
  -e 's|shadow-\[0_0_36px_-8px_color-mix(in_oklch,var(--pulse)_75%,transparent)\]||g' \
  -e 's|shadow-\[0_0_48px_-4px_color-mix(in_oklch,var(--pulse)_90%,transparent)\]||g' \
  -e 's|hover:shadow-\[0_0_32px_-4px_color-mix(in_oklch,var(--pulse)_85%,transparent)\]||g' \
  -e 's|hover:shadow-\[0_0_48px_-4px_color-mix(in_oklch,var(--pulse)_90%,transparent)\]||g' \
  -e 's|shadow-\[0_0_36px_-12px_color-mix(in_oklch,var(--pulse)_50%,transparent)\]||g' \
  -e 's|shadow-\[0_0_50px_-20px_color-mix(in_oklch,var(--pulse)_50%,transparent)\]||g' \
  -e 's|shadow-\[0_0_60px_-20px_color-mix(in_oklch,var(--pulse)_60%,transparent)\]||g' \
  -e 's|shadow-\[0_0_40px_-16px_color-mix(in_oklch,var(--pulse)_50%,transparent)\]||g' \
  -e 's|shadow-pulse/20|shadow-lg|g' \
  -e 's|shadow-pulse/40|shadow-lg|g' \
  {} \;

# Pattern 5: borders that use pulse color
find . -name "*.tsx" -exec sed -i \
  -e 's|border-pulse/30|border-border/60|g' \
  -e 's|border-pulse/40|border-border/60|g' \
  -e 's|border-pulse/50|border-border/60|g' \
  -e 's|hover:border-pulse/40|hover:border-foreground/30|g' \
  {} \;

# Pattern 6: pulse ring background → accent
find . -name "*.tsx" -exec sed -i \
  -e 's|ring-pulse/20|ring-border/60|g' \
  {} \;

echo "Replacements complete."
