/** 'smooth' for a scroll the visitor asked for, unless they asked for less
    motion. Never 'auto': that follows html's own scroll-behavior. */
export const glide = (): ScrollBehavior =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth';
