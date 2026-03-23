const MIN_POLL_INTERVAL_MS = 20000;
const MAX_POLL_INTERVAL_MS = 40000;
const BACKEND_URL_KEY = "argos-backend-url";

const form = document.getElementById("whatsapp-form");
const phoneInput = document.getElementById("phone");
const messageInput = document.getElementById("message");
const copyButton = document.getElementById("copy-link");
const loadNextButton = document.getElementById("load-next");
const linkPreview = document.getElementById("link-preview");
const feedback = document.getElementById("feedback");
const statusBadge = document.getElementById("status-badge");
const modePreview = document.getElementById("mode-preview");
const backendUrlInput = document.getElementById("backend-url");
const backendSyncButton = document.getElementById("backend-sync");
const backendClearButton = document.getElementById("backend-clear");
const backendStatus = document.getElementById("backend-status");
const backendSource = document.getElementById("backend-source");
const backendLastSync = document.getElementById("backend-last-sync");
const backendNextPreview = document.getElementById("backend-next-preview");
const backendSyncWindow = document.getElementById("backend-sync-window");
const queueCount = document.getElementById("queue-count");
const queueList = document.getElementById("queue-list");

let pollTimer = null;
let pendingMessages = [];
let currentMessage = null;

function sanitizePhone(value) {
  return value.replace(/\D/g, "");
}

function setStatus(kind, text) {
  statusBadge.textContent = text;
  statusBadge.classList.remove("ready", "error");
  if (kind) {
    statusBadge.classList.add(kind);
  }
}

function setBackendStatus(kind, text) {
  backendStatus.textContent = text;
  backendStatus.classList.remove("ready", "error");
  if (kind) {
    backendStatus.classList.add(kind);
  }
}

function formatTimestamp(date = new Date()) {
  return new Intl.DateTimeFormat("es-CO", {
    dateStyle: "short",
    timeStyle: "short"
  }).format(date);
}

function getStoredBackendUrl() {
  return window.localStorage.getItem(BACKEND_URL_KEY) || "http://localhost:3000/api";
}

function setStoredBackendUrl(url) {
  if (url) {
    window.localStorage.setItem(BACKEND_URL_KEY, url);
  } else {
    window.localStorage.removeItem(BACKEND_URL_KEY);
  }
}

function getBackendBase() {
  return backendUrlInput.value.trim().replace(/\/+$/, "");
}

function buildWhatsAppLink(phone, message, autoSend = false) {
  const cleanPhone = sanitizePhone(phone);
  if (!cleanPhone || cleanPhone.length < 8) {
    return "";
  }

  const params = new URLSearchParams({ phone: cleanPhone });
  if (message.trim()) {
    params.set("text", message.trim());
  }
  if (autoSend) {
    params.set("argos_autosend", "1");
    params.set("argos_autoclose", "30000");
  }

  return `https://web.whatsapp.com/send?${params.toString()}`;
}

function renderQueue() {
  queueCount.textContent = String(pendingMessages.length);

  if (!pendingMessages.length) {
    queueList.innerHTML = '<li class="queue-empty">Sin pendientes cargados.</li>';
    return;
  }

  queueList.innerHTML = pendingMessages
    .slice(0, 8)
    .map((item) => {
      const phone = sanitizePhone(item.phone || "");
      const text = (item.message || "").trim() || "Sin mensaje";
      return `<li class="queue-item"><span class="queue-phone">${phone}</span><span class="queue-message">${text}</span></li>`;
    })
    .join("");
}

function getRandomPollInterval() {
  return Math.floor(
    Math.random() * (MAX_POLL_INTERVAL_MS - MIN_POLL_INTERVAL_MS + 1)
  ) + MIN_POLL_INTERVAL_MS;
}

function formatSeconds(milliseconds) {
  return `${Math.round(milliseconds / 1000)}s`;
}

function refreshPreview() {
  const link = buildWhatsAppLink(phoneInput.value, messageInput.value);

  if (!link) {
    linkPreview.textContent = "https://web.whatsapp.com/send?phone=";
    feedback.textContent =
      "El enlace se actualizara automaticamente cuando haya un numero valido en el formulario.";
    setStatus("", "Esperando datos");
    return "";
  }

  linkPreview.textContent = link;
  feedback.textContent =
    "El enlace esta listo. Si la extension local esta cargada, el boton principal tambien intentara enviar el mensaje.";
  setStatus("ready", "Listo");
  return link;
}

function showValidationError() {
  setStatus("error", "Numero invalido");
  feedback.textContent =
    "Escribe un numero con codigo de pais. El minimo esperado es de 8 digitos.";
}

function applyCurrentMessage(message) {
  currentMessage = message || null;
  phoneInput.value = sanitizePhone(message?.phone || "");
  messageInput.value = message?.message || "";
  backendNextPreview.textContent = message
    ? `Siguiente registro: ${sanitizePhone(message.phone || "")} | ${message.message || "Sin mensaje"}`
    : "Siguiente registro: aun no cargado";
  refreshPreview();
}

async function fetchJson(path, options) {
  const base = getBackendBase();
  if (!base) {
    throw new Error("URL del backend vacia");
  }

  const response = await fetch(`${base}${path}`, {
    headers: {
      "Content-Type": "application/json"
    },
    ...options
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  return response.json();
}

async function syncBackend({ loadNext = true } = {}) {
  const base = getBackendBase();

  if (!base) {
    setBackendStatus("error", "URL invalida");
    backendLastSync.textContent = "Ultima sincronizacion: URL no valida";
    return;
  }

  setBackendStatus("", "Sincronizando");
  backendSource.textContent = `Fuente actual: ${base}`;

  try {
    const [messages, nextPayload] = await Promise.all([
      fetchJson("/messages"),
      loadNext ? fetchJson("/messages/next") : Promise.resolve({ message: currentMessage })
    ]);

    pendingMessages = Array.isArray(messages.messages) ? messages.messages : [];
    renderQueue();

    if (loadNext && nextPayload?.message) {
      applyCurrentMessage(nextPayload.message);
    } else if (loadNext) {
      applyCurrentMessage(null);
    }

    setBackendStatus("ready", "Conectado");
    backendLastSync.textContent = `Ultima sincronizacion: ${formatTimestamp()}`;
    if (!pendingMessages.length) {
      backendNextPreview.textContent = "Siguiente registro: no hay pendientes";
    }
  } catch (error) {
    setBackendStatus("error", "Error de lectura");
    backendLastSync.textContent = `Ultima sincronizacion: fallo a las ${formatTimestamp()}`;
    backendNextPreview.textContent = `Siguiente registro: no se pudo leer el backend (${error.message})`;
  }
}

async function markCurrentMessageSent() {
  if (!currentMessage?.id) {
    return;
  }

  await fetchJson(`/messages/${encodeURIComponent(currentMessage.id)}/status`, {
    method: "POST",
    body: JSON.stringify({ status: "sent" })
  });
}

function startPolling() {
  if (pollTimer) {
    window.clearTimeout(pollTimer);
  }

  const nextInterval = getRandomPollInterval();
  backendSyncWindow.textContent =
    `Polling automatico: aleatorio entre 20s y 40s | proxima revision aprox. en ${formatSeconds(nextInterval)}`;

  pollTimer = window.setTimeout(async () => {
    if (getBackendBase()) {
      await syncBackend({ loadNext: !currentMessage });
    }
    startPolling();
  }, nextInterval);
}

phoneInput.addEventListener("input", refreshPreview);
messageInput.addEventListener("input", refreshPreview);

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const link = refreshPreview();

  if (!link) {
    showValidationError();
    phoneInput.focus();
    return;
  }

  const sendLink = buildWhatsAppLink(phoneInput.value, messageInput.value, true);
  window.open(sendLink, "_blank");
  feedback.textContent =
    "WhatsApp Web se abrio con el mensaje preparado. Si la extension local esta cargada, intentara enviarlo automaticamente y cerrar la pestaña a los 30 segundos.";

  markCurrentMessageSent()
    .then(async () => {
      currentMessage = null;
      await syncBackend({ loadNext: true });
      backendLastSync.textContent = `Ultima sincronizacion: ${formatTimestamp()} | estado actualizado a sent`;
    })
    .catch((error) => {
      feedback.textContent = `WhatsApp se abrio, pero no pude actualizar el backend: ${error.message}`;
    });
});

copyButton.addEventListener("click", async () => {
  const link = refreshPreview();

  if (!link) {
    showValidationError();
    phoneInput.focus();
    return;
  }

  try {
    await navigator.clipboard.writeText(link);
    setStatus("ready", "Copiado");
    feedback.textContent = "El enlace se copio al portapapeles.";
  } catch {
    setStatus("error", "No copiado");
    feedback.textContent =
      "No pude copiar el enlace automaticamente. Copialo desde el panel.";
  }
});

loadNextButton.addEventListener("click", async () => {
  await syncBackend({ loadNext: true });
});

backendSyncButton.addEventListener("click", async () => {
  const value = getBackendBase();
  setStoredBackendUrl(value);
  await syncBackend({ loadNext: true });
});

backendClearButton.addEventListener("click", () => {
  backendUrlInput.value = "";
  setStoredBackendUrl("");
  pendingMessages = [];
  currentMessage = null;
  renderQueue();
  setBackendStatus("", "Sin conectar");
  backendSource.textContent = "Fuente actual: ninguna";
  backendLastSync.textContent = "Ultima sincronizacion: pendiente";
  backendNextPreview.textContent = "Siguiente registro: aun no cargado";
});

backendUrlInput.addEventListener("change", () => {
  setStoredBackendUrl(getBackendBase());
});

form.addEventListener("reset", () => {
  requestAnimationFrame(() => {
    setStatus("", "Esperando datos");
    modePreview.textContent = "Modo actual: web.whatsapp.com/send";
    linkPreview.textContent = "https://web.whatsapp.com/send?phone=";
    feedback.textContent =
      "El enlace se actualizara automaticamente cuando haya un numero valido en el formulario.";
    currentMessage = null;
  });
});

backendUrlInput.value = getStoredBackendUrl();
if (backendUrlInput.value) {
  setBackendStatus("", "Lista para sincronizar");
  backendSource.textContent = `Fuente actual: ${getBackendBase()}`;
  syncBackend({ loadNext: true });
}

startPolling();
renderQueue();
refreshPreview();
