import { useEffect, useState } from "react";
import type { AdminCommand, AppSettings, TikTokConnectionStatus } from "@profil-arenasi/shared";
import { Section, Field, Button, inputClass } from "../ui";
import { getApiKeyStatus, setApiKey } from "../apiClient";

const STATE_LABEL: Record<TikTokConnectionStatus["state"], string> = {
  disconnected: "Bağlı değil",
  connecting: "Bağlanıyor...",
  connected: "Bağlı",
  reconnecting: "Yeniden bağlanıyor...",
  error: "Hata",
};

export function ConnectionPanel({
  status,
  settings,
  send,
}: {
  status: TikTokConnectionStatus;
  settings: AppSettings;
  send: (cmd: AdminCommand) => void;
}) {
  const [username, setUsername] = useState("");
  const [apiKeyInput, setApiKeyInput] = useState("");
  const [hasKey, setHasKey] = useState(false);
  const [keySaving, setKeySaving] = useState(false);

  useEffect(() => {
    getApiKeyStatus().then((r) => setHasKey(r.hasKey)).catch(() => {});
  }, []);

  async function saveKey() {
    if (!apiKeyInput.trim()) return;
    setKeySaving(true);
    try {
      await setApiKey(apiKeyInput.trim());
      setHasKey(true);
      setApiKeyInput("");
    } catch (err) {
      alert(err instanceof Error ? err.message : String(err));
    } finally {
      setKeySaving(false);
    }
  }

  const statusColor =
    status.state === "connected" ? "text-green-400" : status.state === "error" ? "text-arena-danger" : "text-white/50";

  return (
    <Section title="TIKTOK LIVE BAĞLANTISI">
      <div className="flex items-center gap-3">
        <span className={`font-display font-bold ${statusColor}`}>{STATE_LABEL[status.state]}</span>
        {status.roomId && <span className="text-white/40 text-xs">oda: {status.roomId}</span>}
        <label className="ml-auto flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={settings.demoMode}
            onChange={(e) => send({ kind: "SET_DEMO_MODE", enabled: e.target.checked })}
          />
          Demo Mod
        </label>
      </div>

      {status.lastError && (
        <div className="bg-arena-danger/10 border border-arena-danger/40 text-arena-danger text-sm rounded-lg px-3 py-2">
          {status.lastError}
        </div>
      )}

      {!settings.demoMode && (
        <>
          <div className="grid grid-cols-2 gap-3">
            <Field label="TikTok kullanıcı adı (@ olmadan)">
              <input
                className={inputClass}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="orn: canlisohbetci"
              />
            </Field>
            <Field label="EulerStream API anahtarı (eulerstream.com)">
              <div className="flex gap-2">
                <input
                  className={inputClass + " flex-1"}
                  type="password"
                  value={apiKeyInput}
                  onChange={(e) => setApiKeyInput(e.target.value)}
                  placeholder={hasKey ? "kayıtlı (değiştirmek için yaz)" : "henüz girilmedi"}
                />
                <Button variant="ghost" onClick={saveKey} disabled={keySaving}>
                  Kaydet
                </Button>
              </div>
            </Field>
          </div>
          <p className="text-xs text-white/40">
            Not: Bu kütüphane resmi değildir; bağlantı imzalaması EulerStream servisi üzerinden geçer. Ücretsiz anahtar
            için eulerstream.com'da hesap açman gerekir. TikTok herhangi bir an bu bağlantıyı kırabilir.
          </p>
        </>
      )}

      <div className="flex gap-3">
        <Button
          onClick={() => {
            if (!settings.demoMode && username.trim()) send({ kind: "SET_TIKTOK_USERNAME", username: username.trim() });
            send({ kind: "CONNECT_TIKTOK" });
          }}
          disabled={status.state === "connected" || status.state === "connecting"}
        >
          Bağlan
        </Button>
        <Button variant="danger" onClick={() => send({ kind: "DISCONNECT_TIKTOK" })} disabled={status.state === "disconnected"}>
          Bağlantıyı Kes
        </Button>
      </div>
    </Section>
  );
}
