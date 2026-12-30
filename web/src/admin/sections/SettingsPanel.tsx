import { useState } from "react";
import type { AdminCommand, AppSettings, TieRule, DuplicateEliteBehavior } from "@profil-arenasi/shared";
import { Section, Field, Button, inputClass } from "../ui";

const TIE_RULE_LABELS: Record<TieRule, string> = {
  sudden_death_gift: "Ani Ölüm (10sn ek süre, ilk oy kazanır)",
  random: "Rastgele",
  left_wins: "Sol taraf kazanır",
  right_wins: "Sağ taraf kazanır",
};

const DUP_ELITE_LABELS: Record<DuplicateEliteBehavior, string> = {
  allow_multiple: "Her gönderimi ayrı kaydet (geçmişte göster)",
  ignore_duplicate: "Bekleyen varsa yeni kaydı yoksay",
  replace_previous: "Yeni gönderim eskisinin yerine geçsin",
};

export function SettingsPanel({ settings, send }: { settings: AppSettings; send: (cmd: AdminCommand) => void }) {
  const [draft, setDraft] = useState(settings);

  function update<K extends keyof AppSettings>(key: K, value: AppSettings[K]) {
    setDraft((d) => ({ ...d, [key]: value }));
  }

  function save() {
    send({ kind: "UPDATE_SETTINGS", settings: draft });
  }

  return (
    <Section
      title="YARIŞMA AYARLARI"
      right={
        <Button variant="gold" onClick={save}>
          Kaydet
        </Button>
      }
    >
      <div className="grid grid-cols-2 gap-4">
        <Field label="Kayıt süresi (saniye)">
          <input
            type="number"
            className={inputClass}
            value={draft.registrationDurationSec}
            onChange={(e) => update("registrationDurationSec", Number(e.target.value))}
          />
        </Field>
        <Field label="Oy kullanma süresi (saniye)">
          <input
            type="number"
            className={inputClass}
            value={draft.voteDurationSec}
            onChange={(e) => update("voteDurationSec", Number(e.target.value))}
          />
        </Field>
        <Field label="Normal yarışmacı kapasitesi">
          <input
            type="number"
            className={inputClass}
            value={draft.normalCapacity}
            onChange={(e) => update("normalCapacity", Number(e.target.value))}
          />
        </Field>
        <Field label="Elit kontenjanı (0 = sınırsız)">
          <input
            type="number"
            className={inputClass}
            value={draft.eliteCapacity}
            onChange={(e) => update("eliteCapacity", Number(e.target.value))}
          />
        </Field>
        <Field label="Beraberlik kuralı">
          <select
            className={inputClass}
            value={draft.tieRule}
            onChange={(e) => update("tieRule", e.target.value as TieRule)}
          >
            {Object.entries(TIE_RULE_LABELS).map(([val, label]) => (
              <option key={val} value={val}>
                {label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Tekrar elit giriş davranışı">
          <select
            className={inputClass}
            value={draft.duplicateEliteBehavior}
            onChange={(e) => update("duplicateEliteBehavior", e.target.value as DuplicateEliteBehavior)}
          >
            {Object.entries(DUP_ELITE_LABELS).map(([val, label]) => (
              <option key={val} value={val}>
                {label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Ses efektleri">
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={draft.soundEnabled}
              onChange={(e) => update("soundEnabled", e.target.checked)}
            />
            Açık
          </label>
        </Field>
        <Field label={`Ses seviyesi (${draft.soundVolume}%)`}>
          <input
            type="range"
            min={0}
            max={100}
            value={draft.soundVolume}
            onChange={(e) => update("soundVolume", Number(e.target.value))}
          />
        </Field>
      </div>
    </Section>
  );
}
