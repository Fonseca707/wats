const AUTO_SEND_FLAG = "argos_autosend";
const AUTO_CLOSE_FLAG = "argos_autoclose";
const WAIT_TIMEOUT_MS = 15000;
const POLL_INTERVAL_MS = 350;

function shouldAutoSend() {
  return new URL(window.location.href).searchParams.get(AUTO_SEND_FLAG) === "1";
}

function getAutoCloseDelay() {
  const rawValue = new URL(window.location.href).searchParams.get(AUTO_CLOSE_FLAG);
  const delayMs = Number(rawValue || 0);
  return Number.isFinite(delayMs) && delayMs > 0 ? delayMs : 0;
}

function clearFlag() {
  const url = new URL(window.location.href);
  url.searchParams.delete(AUTO_SEND_FLAG);
  url.searchParams.delete(AUTO_CLOSE_FLAG);
  window.history.replaceState({}, "", url.toString());
}

function getMessageComposer() {
  return document.querySelector('[contenteditable="true"][data-tab="10"], footer [contenteditable="true"]');
}

function getSendButton() {
  return Array.from(document.querySelectorAll("button"))
    .find((button) => {
      const label = button.getAttribute("aria-label") || "";
      const title = button.getAttribute("title") || "";
      return /send|enviar/i.test(label) || /send|enviar/i.test(title);
    });
}

async function waitForReadyState() {
  const startedAt = Date.now();

  while (Date.now() - startedAt < WAIT_TIMEOUT_MS) {
    const composer = getMessageComposer();
    const sendButton = getSendButton();

    if (composer && sendButton && !sendButton.disabled) {
      return { composer, sendButton };
    }

    await new Promise((resolve) => window.setTimeout(resolve, POLL_INTERVAL_MS));
  }

  return null;
}

async function autoSendIfRequested() {
  const autoSend = shouldAutoSend();
  const autoCloseDelay = getAutoCloseDelay();

  if (!autoSend && !autoCloseDelay) {
    return;
  }

  const ready = await waitForReadyState();

  if (!ready) {
    return;
  }

  if (autoSend) {
    ready.sendButton.click();
  }

  if (autoCloseDelay) {
    chrome.runtime.sendMessage({
      type: "argos-close-tab",
      delayMs: autoCloseDelay
    });
  }

  clearFlag();
}

window.addEventListener("load", () => {
  window.setTimeout(autoSendIfRequested, 250);
});

if (document.readyState === "complete" || document.readyState === "interactive") {
  window.setTimeout(autoSendIfRequested, 250);
}
