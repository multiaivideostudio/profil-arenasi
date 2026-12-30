import { app, BrowserWindow } from "electron";
import path from "node:path";

const PORT = 3000;
const isPackaged = app.isPackaged;

// Electron paketlenmiş uygulamada veri klasörünü kullanıcıya özel, yazılabilir
// userData dizinine koy (Program Files altı salt-okunur olabilir).
process.env.PROFIL_ARENASI_PORT = String(PORT);
process.env.PROFIL_ARENASI_DATA_DIR = path.join(app.getPath("userData"), "data");
process.env.PROFIL_ARENASI_WEB_DIST = isPackaged
  ? path.join(process.resourcesPath, "web", "dist")
  : path.join(__dirname, "..", "..", "web", "dist");

const serverEntry = isPackaged
  ? path.join(process.resourcesPath, "server", "dist", "index.js")
  : path.join(__dirname, "..", "..", "server", "dist", "index.js");

let mainWindow: BrowserWindow | null = null;

async function waitForServer(url: string, timeoutMs = 15000): Promise<void> {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // sunucu henüz ayakta değil, tekrar dene
    }
    await new Promise((resolve) => setTimeout(resolve, 300));
  }
  throw new Error("PROFİL ARENASI sunucusu zamanında başlamadı.");
}

async function createWindow(): Promise<void> {
  // Sunucu, Electron ana sürecinin İÇİNDE çalışır (ayrı child process DEĞİL) ki
  // safeStorage (secretStore.ts) Windows DPAPI'ye erişebilsin.
  require(serverEntry);

  try {
    await waitForServer(`http://localhost:${PORT}/api/health`);
  } catch (err) {
    console.error(err);
  }

  mainWindow = new BrowserWindow({
    width: 1320,
    height: 880,
    backgroundColor: "#06040d",
    title: "PROFİL ARENASI — Yönetim Paneli",
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });
  mainWindow.setMenuBarVisibility(false);
  mainWindow.loadURL(`http://localhost:${PORT}/admin`);
}

app.whenReady().then(createWindow);

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});

app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});
