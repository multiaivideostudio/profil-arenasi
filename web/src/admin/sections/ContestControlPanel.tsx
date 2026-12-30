import { useState } from "react";
import type { AdminCommand, ContestState } from "@profil-arenasi/shared";
import { Section, Field, Button, inputClass } from "../ui";

const PHASE_LABELS: Record<ContestState["phase"], string> = {
  idle: "Boşta",
  registration: "Kayıt Açık",
  ready_to_start: "Başlıyor...",
  match_intro: "Maç Tanıtımı",
  voting: "Oylama",
  match_result: "Maç Sonucu",
  champion: "Şampiyon Belirlendi",
  stopped: "Durduruldu",
};

export function ContestControlPanel({ contest, send }: { contest: ContestState; send: (cmd: AdminCommand) => void }) {
  const [name, setName] = useState("");

  return (
    <Section
      title="YARIŞMA KONTROLÜ"
      right={<span className="text-sm font-display text-arena-gold">{PHASE_LABELS[contest.phase]}</span>}
    >
      <div className="flex gap-3">
        <Button onClick={() => send({ kind: "START_CONTEST" })}>
          {contest.phase === "registration" ? "Kaydı Bitir ve Başlat" : "Yarışmayı Başlat"}
        </Button>
        <Button variant="ghost" onClick={() => send({ kind: "STOP_CONTEST" })}>
          Durdur
        </Button>
        <Button variant="danger" onClick={() => send({ kind: "RESTART_CONTEST" })}>
          Yeniden Başlat (Sıfırla)
        </Button>
      </div>

      {contest.phase === "registration" && (
        <div className="flex gap-2 items-end">
          <Field label="Manuel yarışmacı ekle (TikTok kullanıcı adı)">
            <input className={inputClass} value={name} onChange={(e) => setName(e.target.value)} />
          </Field>
          <Button
            variant="ghost"
            onClick={() => {
              if (!name.trim()) return;
              send({ kind: "ADD_MANUAL_CONTESTANT", username: name.trim() });
              setName("");
            }}
          >
            Ekle
          </Button>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {contest.contestants.map((c) => (
          <div key={c.id} className="flex items-center gap-2 bg-black/30 rounded-full pl-3 pr-1 py-1 text-xs">
            <span className={c.eliminated ? "text-white/30 line-through" : ""}>
              {c.nickname} {c.isElite && "⭐"}
            </span>
            {contest.phase === "registration" && (
              <button
                onClick={() => send({ kind: "REMOVE_CONTESTANT", contestantId: c.id })}
                className="w-5 h-5 rounded-full bg-arena-danger/60 hover:bg-arena-danger text-white"
              >
                ×
              </button>
            )}
          </div>
        ))}
        {contest.eliteQueue.length > 0 && (
          <div className="w-full text-xs text-white/40 mt-2">
            Sıradaki yarışma için bekleyen elit girişler: {contest.eliteQueue.map((e) => e.nickname).join(", ")}
          </div>
        )}
      </div>
    </Section>
  );
}
