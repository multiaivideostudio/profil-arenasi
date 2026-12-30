interface ChainCornerProps {
  side: "left" | "right";
  className?: string;
}

// Başlığın köşesinden sarkan dekoratif metal zincir - referans görseldeki detay.
export function ChainCorner({ side, className = "" }: ChainCornerProps) {
  const links = 5;
  const flip = side === "right";
  return (
    <svg
      viewBox="0 0 40 160"
      width="28"
      height="112"
      className={className}
      style={{ transform: flip ? "scaleX(-1)" : undefined }}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`chainMetal-${side}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#E7ECFF" />
          <stop offset="50%" stopColor="#8d96c4" />
          <stop offset="100%" stopColor="#4a5080" />
        </linearGradient>
      </defs>
      {Array.from({ length: links }).map((_, i) => (
        <ellipse
          key={i}
          cx={i % 2 === 0 ? 14 : 24}
          cy={14 + i * 28}
          rx={i % 2 === 0 ? 10 : 7}
          ry={14}
          fill="none"
          stroke={`url(#chainMetal-${side})`}
          strokeWidth="4"
          transform={i % 2 === 0 ? undefined : `rotate(90 ${i % 2 === 0 ? 14 : 24} ${14 + i * 28})`}
        />
      ))}
    </svg>
  );
}
