interface LaurelWreathProps {
  size?: number;
  className?: string;
}

// Küçük yaprak elipslerini merkez etrafında iki yayda (sol/sağ) programatik
// olarak yerleştirir - klasik şampiyonluk defne çelengi görünümü.
export function LaurelWreath({ size = 140, className = "" }: LaurelWreathProps) {
  const leafPositions: { x: number; y: number; rot: number; s: number }[] = [];
  const count = 6;
  for (let i = 0; i < count; i++) {
    const t = i / (count - 1);
    const angle = (160 - t * 120) * (Math.PI / 180); // 160deg -> 40deg sweep (sol alt -> üst)
    const radius = 36 + t * 4;
    const x = 50 - radius * Math.cos(angle);
    const y = 92 - radius * Math.sin(angle);
    leafPositions.push({ x, y, rot: (angle * 180) / Math.PI + 20, s: 0.65 + t * 0.45 });
  }

  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className={className} aria-hidden="true">
      <defs>
        <linearGradient id="laurelGold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFE9B3" />
          <stop offset="50%" stopColor="#FFC247" />
          <stop offset="100%" stopColor="#B9790A" />
        </linearGradient>
      </defs>
      {leafPositions.map((l, i) => (
        <g key={`l-${i}`} transform={`translate(${l.x} ${l.y}) rotate(${l.rot}) scale(${l.s})`}>
          <ellipse cx="0" cy="0" rx="7" ry="3.2" fill="url(#laurelGold)" stroke="#8a5a00" strokeWidth="0.4" />
        </g>
      ))}
      {leafPositions.map((l, i) => (
        <g key={`r-${i}`} transform={`translate(${100 - l.x} ${l.y}) rotate(${-l.rot}) scale(${l.s})`}>
          <ellipse cx="0" cy="0" rx="7" ry="3.2" fill="url(#laurelGold)" stroke="#8a5a00" strokeWidth="0.4" />
        </g>
      ))}
    </svg>
  );
}
