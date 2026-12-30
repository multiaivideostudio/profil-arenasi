import { useState } from "react";
import type { AdminCommand, AppSettings, GiftCatalogItem, GiftRole } from "@profil-arenasi/shared";
import { Section, Field, Button, inputClass } from "../ui";
import { fetchGiftCatalog } from "../apiClient";

const ROLE_LABELS: Record<GiftRole, string> = {
  register: "Kayıt (Hayran Kulübüne Katıl)",
  vote_left: "Sol Yarışmacıya Oy (Gül)",
  vote_right: "Sağ Yarışmacıya Oy (GG)",
  elite: "Elit Giriş (100 jeton)",
  king: "Önceki Oyunun Hilesi (200 jeton)",
};

export function GiftMappingPanel({
  settings,
  demoMode,
  send,
}: {
  settings: AppSettings;
  demoMode: boolean;
  send: (cmd: AdminCommand) => void;
}) {
  const [username, setUsername] = useState("");
  const [catalog, setCatalog] = useState<GiftCatalogItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function loadCatalog() {
    if (!username.trim()) {
      setError("Önce bir TikTok kullanıcı adı girin (yayın açıkken çalışır).");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const items = await fetchGiftCatalog(username.trim());
      setCatalog(items);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  }

  function updateMapping(role: GiftRole, patch: Partial<AppSettings["giftMappings"][number]>) {
    const giftMappings = settings.giftMappings.map((m) => (m.role === role ? { ...m, ...patch } : m));
    send({ kind: "UPDATE_SETTINGS", settings: { giftMappings } });
  }

  return (
    <Section title="HEDİYE EŞLEMELERİ">
      <p className="text-xs text-white/40">
        Hangi gerçek TikTok hediyesinin hangi role karşılık geldiğini burada seç. Sabit bir eşleme koda gömülü
        değildir - kataloğu yayından çekip kendin eşlemelisin. {demoMode && "(Demo modda bu adım gerekli değil, demo hediyeleri zaten tanımlı.)"}
      </p>

      {!demoMode && (
        <div className="flex gap-2 items-end">
          <Field label="Kataloğu çekmek için TikTok kullanıcı adı">
            <input className={inputClass} value={username} onChange={(e) => setUsername(e.target.value)} />
          </Field>
          <Button onClick={loadCatalog} disabled={loading}>
            {loading ? "Çekiliyor..." : "Gerçek Hediye Kataloğunu Çek"}
          </Button>
        </div>
      )}
      {error && <div className="text-arena-danger text-sm">{error}</div>}

      <div className="flex flex-col gap-3">
        {settings.giftMappings.map((mapping) => (
          <div key={mapping.role} className="grid grid-cols-[32px_1fr_1fr_100px] gap-3 items-end bg-black/20 p-3 rounded-lg">
            {mapping.imageUrl ? (
              <img src={mapping.imageUrl} alt="" className="w-8 h-8 rounded-md object-contain bg-black/30" />
            ) : (
              <div className="w-8 h-8" />
            )}
            <Field label={ROLE_LABELS[mapping.role]}>
              {catalog.length > 0 ? (
                <select
                  className={inputClass}
                  value={mapping.giftId ?? ""}
                  onChange={(e) => {
                    const gift = catalog.find((g) => g.giftId === Number(e.target.value));
                    updateMapping(mapping.role, {
                      giftId: gift?.giftId ?? null,
                      giftName: gift?.giftName ?? null,
                      coinValue: gift?.coinValue ?? null,
                      imageUrl: gift?.imageUrl ?? null,
                    });
                  }}
                >
                  <option value="">-- seçilmedi --</option>
                  {catalog.map((g) => (
                    <option key={g.giftId} value={g.giftId}>
                      {g.giftName} ({g.coinValue} jeton)
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  className={inputClass}
                  placeholder="Hediye adı (kataloğu çek veya manuel yaz)"
                  value={mapping.giftName ?? ""}
                  onChange={(e) => updateMapping(mapping.role, { giftName: e.target.value })}
                />
              )}
            </Field>
            <Field label="Jeton değeri (gerçek maliyet)">
              <input
                type="number"
                className={inputClass}
                value={mapping.coinValue ?? ""}
                onChange={(e) => updateMapping(mapping.role, { coinValue: Number(e.target.value) })}
              />
            </Field>
            <Field label="Puan/adet">
              <input
                type="number"
                className={inputClass}
                value={mapping.pointsPerUnit}
                onChange={(e) => updateMapping(mapping.role, { pointsPerUnit: Number(e.target.value) })}
              />
            </Field>
          </div>
        ))}
      </div>
    </Section>
  );
}
