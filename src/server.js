import express from "express";
import { getConfig } from "./config.js";
import { createStore } from "./stores/index.js";

export async function createServer() {
  const config = getConfig();
  const store = createStore(config);
  const app = express();

  app.use(express.json());
  app.use(express.static(config.rootDir));

  app.get("/api/health", (_req, res) => {
    res.json({
      ok: true,
      provider: config.dataProvider
    });
  });

  app.get("/api/messages", async (_req, res, next) => {
    try {
      const messages = await store.getPendingMessages();
      res.json({ messages });
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/messages/next", async (_req, res, next) => {
    try {
      const message = await store.getNextMessage();
      res.json({ message });
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/messages/:id/status", async (req, res, next) => {
    try {
      const nextStatus = String(req.body?.status || "").trim().toLowerCase();
      if (!nextStatus) {
        res.status(400).json({ error: "status requerido" });
        return;
      }

      const updated = await store.updateMessageStatus(req.params.id, nextStatus);

      if (!updated) {
        res.status(404).json({ error: "mensaje no encontrado" });
        return;
      }

      res.json({ message: updated });
    } catch (error) {
      next(error);
    }
  });

  app.use((error, _req, res, _next) => {
    res.status(500).json({
      error: error.message || "error interno"
    });
  });

  return { app, config };
}
