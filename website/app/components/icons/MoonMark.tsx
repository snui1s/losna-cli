/**
 * Losna logo mark: a waxing crescent (lit on the right, dark disc on the left), drawn as SVG
 * so it looks the same on every platform. Colour comes from the surrounding text colour.
 */
export default function MoonMark({ className = 'size-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <circle cx="12" cy="12" r="9" fill="currentColor" opacity="0.28" />
      <path d="M12 3A9 9 0 0 1 12 21A5 9 0 0 0 12 3Z" fill="currentColor" />
    </svg>
  );
}
