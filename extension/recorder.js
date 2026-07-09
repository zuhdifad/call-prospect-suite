let mediaRecorder;
let recordedChunks = [];
let stream;
let startTime;
let timerInterval;

const params = new URLSearchParams(window.location.search);
const targetTabId = parseInt(params.get("targetTabId") || "", 10);

const startBtn = document.getElementById("startBtn");
const stopBtn = document.getElementById("stopBtn");
const timerEl = document.getElementById("timer");
const statusEl = document.getElementById("status");
const customerInput = document.getElementById("customerName");

function updateTimer() {
  const elapsed = Math.floor((Date.now() - startTime) / 1000);
  const m = Math.floor(elapsed / 60).toString().padStart(2, "0");
  const s = (elapsed % 60).toString().padStart(2, "0");
  timerEl.textContent = `${m}:${s}`;
}

function setStatus(msg) {
  statusEl.textContent = msg;
}

async function getApiUrl() {
  const stored = await chrome.storage.sync.get("apiUrl");
  return (stored.apiUrl || "http://localhost:3000").replace(/\/$/, "");
}

startBtn.addEventListener("click", async () => {
  if (!targetTabId) {
    setStatus("Error: no target tab selected.");
    return;
  }

  try {
    setStatus("Requesting tab audio permission…");
    const streamId = await chrome.tabCapture.getMediaStreamId({ targetTabId });

    stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        mandatory: {
          chromeMediaSource: "tab",
          chromeMediaSourceId: streamId,
        },
      },
      video: false,
    });

    recordedChunks = [];
    mediaRecorder = new MediaRecorder(stream, {
      mimeType: "audio/webm;codecs=opus",
    });

    mediaRecorder.ondataavailable = (event) => {
      if (event.data.size > 0) recordedChunks.push(event.data);
    };

    mediaRecorder.onstop = async () => {
      clearInterval(timerInterval);
      const duration = Math.floor((Date.now() - startTime) / 1000);
      const blob = new Blob(recordedChunks, { type: "audio/webm" });
      await uploadRecording(blob, duration);
    };

    mediaRecorder.start(1000);
    startTime = Date.now();
    timerInterval = setInterval(updateTimer, 1000);

    startBtn.disabled = true;
    stopBtn.disabled = false;
    setStatus("Recording…");
  } catch (err) {
    console.error(err);
    setStatus("Failed to start recording: " + err.message);
  }
});

stopBtn.addEventListener("click", () => {
  if (mediaRecorder && mediaRecorder.state !== "inactive") {
    mediaRecorder.stop();
  }
  if (stream) {
    stream.getTracks().forEach((track) => track.stop());
  }
  startBtn.disabled = false;
  stopBtn.disabled = true;
  setStatus("Processing…");
});

async function uploadRecording(blob, duration) {
  const apiUrl = await getApiUrl();
  const formData = new FormData();
  formData.append("audio", blob, "recording.webm");
  formData.append("startedAt", new Date(startTime).toISOString());
  formData.append("duration", String(duration));
  formData.append("customerName", customerInput.value.trim());

  try {
    const res = await fetch(`${apiUrl}/api/process-audio`, {
      method: "POST",
      body: formData,
    });

    const json = await res.json().catch(() => ({}));

    if (!res.ok) {
      throw new Error(json.error || `Upload failed (${res.status})`);
    }

    setStatus(
      `Saved! Category: ${json.analysis?.category ?? "-"}, Probability: ${
        json.analysis?.probability_of_closing ?? "-"
      }%`
    );

    if (json.analysis?.call_good) {
      setStatus(
        statusEl.textContent +
          " · Follow-up reminder created."
      );
    }
  } catch (err) {
    console.error(err);
    setStatus("Upload failed: " + err.message);
  }
}
