// Official SplitDox logo files (public/splitdox-logo.png, public/splitdox-mark.png).
// The wordmark has black "Split" text, so use it on light (paper) backgrounds.

export function LogoMark({ className = 'h-10 w-auto' }: { className?: string }) {
  return <img src="/splitdox-mark.png" alt="SplitDox" className={className} />;
}

interface LogoProps {
  className?: string;
}

export function Logo({ className = 'h-7 sm:h-10 w-auto' }: LogoProps) {
  return (
    <span className="inline-flex items-start">
      <img src="/splitdox-logo.png" alt="SplitDox" className={className} />
      <sup className="text-[10px] font-semibold leading-none text-ink -ml-px mt-[7px] sm:mt-[10px]" aria-hidden="true">™</sup>
    </span>
  );
}
