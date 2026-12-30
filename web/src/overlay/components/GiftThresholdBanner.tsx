import type { AppSettings, GiftRole } from "@profil-arenasi/shared";

const ICONS: Record<string, string> = { elite: "🎫", king: "👑" };

export function GiftThresholdBanner({
  settings,
  role,
  label,
  tone,
}: {
  settings: AppSettings;
  role: GiftRole;
  label: string;
  tone: "purple" | "gold";
}) {
  const mapping = settings.giftMappings.find((m) => m.role === role);
  const coinValue = mapping?.coinValue;

  const toneClasses =
    tone === "gold"
      ? "border-arena-gold/70 shadow-neon-gold text-arena-gold"
      : "border-arena-purple/70 shadow-neon-purple text-arena-purple2";

  return (
    <div
      className={`mx-8 flex items-center justify-center gap-3 rounded-full border-2 bg-black/50 px-6 py-2.5 ${toneClasses}`}
    >
      <span className="text-xl">{ICONS[role] ?? "🎁"}</span>
      <span className="font-display font-bold tracking-widest text-sm">{label}</span>
      <span className="flex items-center gap-1 font-display font-bold text-sm text-arena-gold">
        <span>🪙</span>
        {coinValue != null ? `${coinValue} JETON` : "AYARLANMADI"}
      </span>
    </div>
  );
}
