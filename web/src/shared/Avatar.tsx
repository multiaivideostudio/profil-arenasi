import { useState } from "react";

function initialsFrom(name: string): string {
  const clean = name.replace(/[^a-zA-Z0-9çğıöşüÇĞİÖŞÜ ]/g, " ").trim();
  if (!clean) return "?";
  const parts = clean.split(/\s+/);
  return parts.slice(0, 2).map((p) => p[0]?.toUpperCase() ?? "").join("");
}

interface AvatarProps {
  src: string | null | undefined;
  name: string;
  size?: number;
  /** Çerçeve stili className ile verilir: avatar-ring-blue/pink/gold/purple. */
  className?: string;
}

// TikTok'tan gelen profil fotoğrafı URL'si her zaman erişilebilir olmayabilir
// (gizlilik ayarı, CDN hatası, demo mod vs). Yüklenemezse sessizce baş harf
// rozetine düşer - overlay asla kırık görsel göstermez.
export function Avatar({ src, name, size = 72, className = "" }: AvatarProps) {
  const [failed, setFailed] = useState(false);
  const style = { width: size, height: size };

  if (!src || failed) {
    return (
      <div
        style={style}
        className={`rounded-full ${className} flex items-center justify-center bg-arena-panel2 font-display text-lg`}
      >
        {initialsFrom(name)}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={name}
      style={style}
      className={`rounded-full ${className} object-cover`}
      onError={() => setFailed(true)}
    />
  );
}
