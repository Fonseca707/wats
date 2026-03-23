chrome.runtime.onMessage.addListener((message, sender) => {
  if (message?.type !== "argos-close-tab" || !sender.tab?.id) {
    return;
  }

  const delayMs = Number(message.delayMs || 30000);

  chrome.alarms?.create?.(`close-${sender.tab.id}-${Date.now()}`, {
    when: Date.now() + delayMs
  });

  setTimeout(() => {
    chrome.tabs.remove(sender.tab.id).catch(() => {});
  }, delayMs);
});
