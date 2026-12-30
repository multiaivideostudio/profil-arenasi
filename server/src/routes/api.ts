import { Router } from "express";
import type { SecretStore } from "../util/secretStore";
import { TikTokEventSource } from "../tiktok/tiktokSource";

const EULER_KEY = "eulerstream_api_key";

export function createApiRouter(secretStore: SecretStore): Router {
  const router = Router();

  router.get("/tiktok/api-key/status", (_req, res) => {
    res.json({ hasKey: secretStore.has(EULER_KEY) });
  });

  router.post("/tiktok/api-key", (req, res) => {
    const apiKey = String(req.body?.apiKey ?? "").trim();
    if (!apiKey) {
      res.status(400).json({ error: "apiKey boş olamaz" });
      return;
    }
    secretStore.set(EULER_KEY, apiKey);
    res.json({ ok: true });
  });

  router.post("/tiktok/gift-catalog", async (req, res) => {
    const username = String(req.body?.username ?? "").trim();
    if (!username) {
      res.status(400).json({ error: "username gerekli" });
      return;
    }
    try {
      const source = new TikTokEventSource(() => secretStore.get(EULER_KEY));
      const catalog = await source.fetchGiftCatalog(username);
      res.json({ catalog });
    } catch (err) {
      res.status(502).json({
        error: "Gerçek hediye kataloğu çekilemedi. TikTok kullanıcı adını, EulerStream API anahtarını ve yayının açık olup olmadığını kontrol edin.",
        detail: err instanceof Error ? err.message : String(err),
      });
    }
  });

  return router;
}
