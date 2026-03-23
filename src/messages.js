export function normalizeMessage(message) {
  return {
    id: String(message.id || ""),
    phone: String(message.phone || "").trim(),
    message: String(message.message || "").trim(),
    sent: typeof message.sent === "boolean"
      ? message.sent
      : String(message.sent || "").trim().toLowerCase() === "true"
  };
}

export function isPending(message) {
  return message.sent !== true;
}
