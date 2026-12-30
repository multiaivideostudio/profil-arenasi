import express from "express";
import http from "node:http";
import path from "node:path";
import fs from "node:fs";
import { WebSocketServer } from "ws";
import type { ClientToServerMessage } from "@profil-arenasi/shared";

import { openDatabase } from "./db/database";
import { KvStore } from "./db/kvStore";
import { SettingsRepo } from "./db/settingsRepo";
import { LeaderboardRepo } from "./db/leaderboardRepo";
import { EliteRepo } from "./db/eliteRepo";
import { DedupeRepo } from "./db/dedupeRepo";
import { SecretStore } from "./util/secretStore";
import { WsHub } from "./ws/hub";
import { ContestEngine } from "./engine/contestEngine";
import { TikTokEventSource } from "./tiktok/tiktokSource";
import { createApiRouter } from "./routes/api";

const PORT = Number(process.env.PORT ?? process.env.PROFIL_ARENASI_PORT ?? 3000);
const DATA_DIR = process.env.PROFIL_ARENASI_DATA_DIR ?? path.join(process.cwd(), "..", "data");
const DB_PATH = path.join(DATA_DIR, "profil-arenasi.db");
const WEB_DIST = process.env.PROFIL_ARENASI_WEB_DIST ?? path.join(process.cwd(), "..", "web", "dist");
const SOUNDS_DIR = process.env.PROFIL_ARENASI_SOUNDS_DIR ?? path.join(process.cwd(), "..", "assets", "sounds");

async function main() {
  const db = openDatabase(DB_PATH);
  const kv = new KvStore(db);
  const settingsRepo = new SettingsRepo(kv);
  const leaderboardRepo = new LeaderboardRepo(db);
  const eliteRepo = new EliteRepo(db);
  const dedupeRepo = new DedupeRepo(db);
  const secretStore = new SecretStore(kv);

  const hub = new WsHub();
  const engine = new ContestEngine(
    kv,
    settingsRepo,
    leaderboardRepo,
    eliteRepo,
    dedupeRepo,
    hub,
    () => new TikTokEventSource(() => secretStore.get("eulerstream_api_key"))
  );

  const app = express();
  app.use(express.json());
  app.use("/api", createApiRouter(secretStore));

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true, wsClients: hub.clientCount });
  });

  if (fs.existsSync(SOUNDS_DIR)) {
    app.use("/sounds", express.static(SOUNDS_DIR));
  }

  if (fs.existsSync(WEB_DIST)) {
    app.use(express.static(WEB_DIST));
    const indexHtml = path.join(WEB_DIST, "index.html");
    app.get(["/overlay", "/admin"], (_req, res) => res.sendFile(indexHtml));
    app.get("/", (_req, res) => res.redirect("/admin"));
  } else {
    app.get("/", (_req, res) => {
      res.status(503).send("Web arayüzü henüz derlenmedi (web/dist bulunamadı). `npm run build:web` çalıştırın.");
    });
  }

  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: "/ws" });
  hub.attach(wss);

  wss.on("connection", (socket) => {
    socket.send(JSON.stringify({ kind: "STATE", payload: engine.getFullState() }));
    socket.on("message", (raw) => {
      try {
        const msg = JSON.parse(raw.toString()) as ClientToServerMessage;
        if (msg.kind === "ADMIN_COMMAND") {
          engine.handleAdminCommand(msg.payload).catch((err) => console.error("[ws] admin komutu hatası:", err));
        }
      } catch (err) {
        console.error("[ws] geçersiz mesaj:", err);
      }
    });
  });

  server.listen(PORT, () => {
    console.log(`PROFİL ARENASI sunucusu http://localhost:${PORT} üzerinde çalışıyor`);
    console.log(`  Overlay (OBS Browser Source): http://localhost:${PORT}/overlay`);
    console.log(`  Yönetim Paneli: http://localhost:${PORT}/admin`);
  });

  await engine.bootstrap();

  process.on("SIGINT", () => {
    server.close();
    process.exit(0);
  });
}

main().catch((err) => {
  console.error("Sunucu başlatılamadı:", err);
  process.exit(1);
});
