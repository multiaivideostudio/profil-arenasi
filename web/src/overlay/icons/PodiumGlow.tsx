// Ekranın en altındaki futuristik platform/podyum ışıltısı - saf dekoratif katman.
export function PodiumGlow({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 1080 160" width="1080" height="160" className={className} aria-hidden="true">
      <defs>
        <radialGradient id="podiumCore" cx="50%" cy="20%" r="70%">
          <stop offset="0%" stopColor="#E7ECFF" stopOpacity="0.9" />
          <stop offset="35%" stopColor="#087BFF" stopOpacity="0.45" />
          <stop offset="70%" stopColor="#A020F0" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#070711" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="podiumRing" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#087BFF" stopOpacity="0" />
          <stop offset="50%" stopColor="#E7ECFF" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#FF28B8" stopOpacity="0" />
        </linearGradient>
      </defs>
      <ellipse cx="540" cy="20" rx="520" ry="80" fill="url(#podiumCore)" />
      <ellipse cx="540" cy="18" rx="380" ry="6" fill="url(#podiumRing)" />
      <ellipse cx="540" cy="30" rx="300" ry="4" fill="url(#podiumRing)" opacity="0.6" />
    </svg>
  );
}
