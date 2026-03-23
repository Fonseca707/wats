import { promises as fs } from "fs";
import { normalizeMessage, isPending } from "../messages.js";

export function createJsonStore({ dataFile }) {
  async function readMessages() {
    const raw = await fs.readFile(dataFile, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed.messages)
      ? parsed.messages.map(normalizeMessage)
      : [];
  }

  async function writeMessages(messages) {
    await fs.writeFile(
      dataFile,
      JSON.stringify({ messages }, null, 2),
      "utf8"
    );
  }

  return {
    async getPendingMessages() {
      const messages = await readMessages();
      return messages.filter(isPending);
    },

    async getNextMessage() {
      const messages = await readMessages();
      return messages.find(isPending) || null;
    },

    async updateMessageStatus(id, nextStatus) {
      const messages = await readMessages();
      const targetIndex = messages.findIndex((message) => message.id === id);

      if (targetIndex === -1) {
        return null;
      }

      const updated = {
        ...messages[targetIndex],
        sent: nextStatus === "sent"
      };

      messages[targetIndex] = updated;
      await writeMessages(messages);
      return updated;
    }
  };
}
