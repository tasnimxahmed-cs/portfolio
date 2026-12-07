export function LogoMark({ className }: { className?: string }) {
  return (
    <svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true" className={className}>
      <rect x="1" y="1" width="28" height="28" rx="8" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path className="logo-wave" pathLength={1} d="M5 15 Q9 4 13 15 T21 15 Q23 11 25 15" fill="none" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}
