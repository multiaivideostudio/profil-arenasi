import type { GiftCatalogItem } from "@profil-arenasi/shared";

export async function getApiKeyStatus(): Promise<{ hasKey: boolean }> {
  const res = await fetch("/api/tiktok/api-key/status");
  return res.json();
}

export async function setApiKey(apiKey: string): Promise<void> {
  const res = await fetch("/api/tiktok/api-key", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ apiKey }),
  });
  if (!res.ok) throw new Error((await res.json()).error ?? "Anahtar kaydedilemedi");
}

export async function fetchGiftCatalog(username: string): Promise<GiftCatalogItem[]> {
  const res = await fetch("/api/tiktok/gift-catalog", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error ?? "Katalog alınamadı");
  return data.catalog as GiftCatalogItem[];
}
