import type { WebSocket, WebSocketServer } from "ws";
import type { ServerToClientMessage } from "@profil-arenasi/shared";

// Tüm bağlı overlay/admin istemcilerine state ve event yayınlayan basit pub/sub.
export class WsHub {
  private clients = new Set<WebSocket>();

  attach(wss: WebSocketServer): void {
    wss.on("connection", (socket) => {
      this.clients.add(socket);
      socket.on("close", () => this.clients.delete(socket));
      socket.on("error", () => this.clients.delete(socket));
    });
  }

  broadcast(message: ServerToClientMessage): void {
    const json = JSON.stringify(message);
    for (const client of this.clients) {
      if (client.readyState === client.OPEN) {
        client.send(json);
      }
    }
  }

  get clientCount(): number {
    return this.clients.size;
  }
}
