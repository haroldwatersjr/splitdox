// Vector SplitDox mark + wordmark. Colors come from the design tokens, so the logo
// follows the active palette and font. Replaces the gold/navy raster PNGs.
interface LogoProps {
  className?: string;
  showWordmark?: boolean;
}

export function LogoMark({ className = 'h-10 w-auto' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 48 56" fill="none" aria-hidden="true">
      {/* back page */}
      <path d="M17 3h17l11 11v26" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" opacity=".9" />
      <path d="M34 3v11h11" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" opacity=".9" />
      {/* front page */}
      <path d="M4 52V17a3 3 0 0 1 3-3h17l12 12v9" stroke="rgb(var(--accent))" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M24 14v12h12" stroke="rgb(var(--accent))" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      {/* QR-style blocks: the split */}
      <g fill="rgb(var(--accent))">
        <path fillRule="evenodd" d="M8 32h9v9H8zM10.5 34.5v4h4v-4z" />
        <path fillRule="evenodd" d="M20 32h9v9h-9zM22.5 34.5v4h4v-4z" />
        <path fillRule="evenodd" d="M8 44h9v9H8zM10.5 46.5v4h4v-4z" />
        <rect x="20" y="44" width="4.5" height="4.5" />
        <rect x="27" y="48" width="4.5" height="4.5" />
        <rect x="31" y="36" width="4.5" height="4.5" />
      </g>
    </svg>
  );
}

export function Logo({ className = '', showWordmark = true }: LogoProps) {
  return (
    <span className={`inline-flex items-center gap-3 text-white ${className}`}>
      <LogoMark />
      {showWordmark && (
        <span className="font-display text-3xl leading-none" style={{ fontWeight: 'var(--display-weight)', letterSpacing: 'var(--display-tracking)' }}>
          Split<span className="text-accent">Dox</span>
        </span>
      )}
    </span>
  );
}
