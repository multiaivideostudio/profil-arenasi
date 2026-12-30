import { useState } from "react";
import type { AdminCommand, GlobalLeaderboardEntry, PreviousKingState } from "@profil-arenasi/shared";
import { Section, Field, Button, inputClass } from "../ui";

export function LeaderboardAndKingPanel({
  leaderboard,
  king,
  send,
}: {
  leaderboard: GlobalLeaderboardEntry[];
  king: PreviousKingState;
  send: (cmd: AdminCommand) => void;
}) {
  const [kingUsername, setKingUsername] = useState("");

  return (
    <div className="grid grid-cols-2 gap-5">
      <Section
        title="GLOBAL SIRALAMA"
        right={
          <Button
            variant="danger"
            onClick={() => {
              if (confirm("Global sıralama tamamen sıfırlanacak, emin misin?")) {
                send({ kind: "RESET_GLOBAL_LEADERBOARD" });
              }
            }}
          >
            Sıfırla
          </Button>
        }
      >
        <div className="flex flex-col gap-1 max-h-60 overflow-auto text-sm">
          {leaderboard.length === 0 && <div className="text-white/30">Henüz veri yok</div>}
          {leaderboard.map((e, i) => (
            <div key={e.username} className="flex justify-between px-2 py-1 odd:bg-white/5 rounded">
              <span>
                {i + 1}. {e.nickname}
              </span>
              <span className="font-display text-arena-gold">{e.totalScore}</span>
            </div>
          ))}
        </div>
      </Section>

      <Section title="ÖNCEKİ OYUNUN KRALI (MANUEL)">
        <div className="text-sm text-white/60">
          Şu an: <strong>{king.username ?? "kimse yok"}</strong>
        </div>
        <div className="flex gap-2 items-end">
          <Field label="Kullanıcı adı">
            <input className={inputClass} value={kingUsername} onChange={(e) => setKingUsername(e.target.value)} />
          </Field>
          <Button
            variant="gold"
            onClick={() => {
              if (!kingUsername.trim()) return;
              send({ kind: "SET_PREVIOUS_KING_MANUAL", username: kingUsername.trim() });
              setKingUsername("");
            }}
          >
            Ata
          </Button>
        </div>
      </Section>
    </div>
  );
}
