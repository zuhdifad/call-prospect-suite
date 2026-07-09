document.addEventListener("DOMContentLoaded", async () => {
  const apiInput = document.getElementById("apiUrl");
  const openBtn = document.getElementById("openRecorder");

  const stored = await chrome.storage.sync.get("apiUrl");
  apiInput.value = stored.apiUrl || "http://localhost:3000";

  apiInput.addEventListener("change", () => {
    chrome.storage.sync.set({ apiUrl: apiInput.value.trim() });
  });

  openBtn.addEventListener("click", async () => {
    await chrome.storage.sync.set({ apiUrl: apiInput.value.trim() });

    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab?.id) {
      alert("Could not identify the active tab.");
      return;
    }

    const recorderUrl = chrome.runtime.getURL(
      `recorder.html?targetTabId=${tab.id}`
    );
    await chrome.windows.create({
      url: recorderUrl,
      type: "popup",
      width: 420,
      height: 520,
    });

    window.close();
  });
});
