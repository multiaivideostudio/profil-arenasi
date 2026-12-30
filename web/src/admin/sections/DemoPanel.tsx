import type { AdminCommand, DemoTriggerAction } from "@profil-arenasi/shared";
import { Section, Button } from "../ui";

const TRIGGERS: { action: DemoTriggerAction; label: string }[] = [
  { action: "join", label: "Sahte Katılım (1 jeton)" },
  { action: "gift_vote_left", label: "Gül Gönder (Sol Oy)" },
  { action: "gift_vote_right", label: "GG Gönder (Sağ Oy)" },
  { action: "elite_entry", label: "Elit Giriş (100 jeton)" },
  { action: "king_gift", label: "Önceki Oyunun Hilesi (200 jeton)" },
  { action: "finish_contest_instantly", label: "Yarışmayı Anında Bitir" },
];

export function DemoPanel({ send }: { send: (cmd: AdminCommand) => void }) {
  return (
    <Section title="DEMO TETİKLEYİCİLER">
      <p className="text-xs text-white/40">
        Bu butonlar yalnızca Demo Mod açıkken çalışır ve gerçek yayın verisini asla etkilemez.
      </p>
      <div className="flex flex-wrap gap-2">
        {TRIGGERS.map((t) => (
          <Button key={t.action} variant="ghost" onClick={() => send({ kind: "DEMO_TRIGGER", action: t.action })}>
            {t.label}
          </Button>
        ))}
      </div>
    </Section>
  );
}
