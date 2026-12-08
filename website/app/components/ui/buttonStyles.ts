/**
 * The one shared set of button styles. Every button or button-like link on the site gets its
 * classes from here; add a new variant in this file, never a one-off look in a component.
 * All sizes keep a 44px hit area. One 'primary' per screen: it marks the main action.
 */
type Variant = 'primary' | 'secondary' | 'chip' | 'chip-active' | 'term-chip' | 'term-chip-active';
type Size = 'md' | 'lg';

const base =
  'inline-flex items-center justify-center gap-2 font-medium cursor-pointer select-none ' +
  'transition-[background-color,color,border-color,transform] duration-fast ease-out-soft ' +
  'active:translate-y-px disabled:opacity-50';

const variants: Record<Variant, string> = {
  primary: 'rounded-sm bg-action-primary text-action-primary-ink font-bold hover:bg-accent-text',
  secondary:
    'rounded-sm border border-border-subtle text-text-primary hover:border-text-muted hover:bg-surface-elevated',
  chip: 'rounded-sm border border-border-subtle text-text-muted hover:text-text-primary hover:bg-surface-elevated',
  'chip-active': 'rounded-sm border border-accent-text/60 text-accent-text bg-surface-elevated',
  'term-chip': 'rounded-sm border border-white/10 text-term-muted hover:text-term-hi hover:bg-white/5',
  'term-chip-active': 'rounded-sm border border-term-accent/60 text-term-accent bg-white/5',
};

const sizes: Record<Size, string> = {
  md: 'min-h-11 px-4 text-sm',
  lg: 'min-h-12 px-6 text-base',
};

export function buttonStyles(variant: Variant = 'primary', size: Size = 'md'): string {
  return `${base} ${variants[variant]} ${sizes[size]}`;
}
