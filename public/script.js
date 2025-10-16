/* ================================
   FRONTEND LOGIC FOR SUMMARIZER
   ================================
   - Connects to /api/summarize backend
   - Updates summary text & statistics
   - Handles copy & download
   - Keeps button active for multiple runs
================================= */

// 🔹 Grabbing DOM elements
const originalInput = document.getElementById("originalInput");
const summaryOutput = document.getElementById("summaryOutput");
const summarizeBtn = document.getElementById("summarizeBtn");
const lengthSelect = document.getElementById("lengthSelect"); // Short / Medium / Long

// 🔹 Stats display
const originalCountEl = document.getElementById("originalCount");
const summaryCountEl = document.getElementById("summaryCount");
const compressionEl = document.getElementById("compression");
const readingTimeEl = document.getElementById("readingTime");

// 🔹 Copy & Download buttons
const copyBtn = document.getElementById("copySummary");
const downloadBtn = document.getElementById("downloadSummary");

/* ================================
   FUNCTION: calculateStats()
================================= */
function calculateStats(original, summary) {
  const clean = (s) => (s || "").trim();
  const originalWords = clean(original)
    ? clean(original).split(/\s+/).length
    : 0;
  const summaryWords = clean(summary) ? clean(summary).split(/\s+/).length : 0;
  const compression = originalWords
    ? ((summaryWords / originalWords) * 100).toFixed(1)
    : 0;
  const readingTime = (summaryWords / 200).toFixed(2); // ~200 words/min
  return { originalWords, summaryWords, compression, readingTime };
}

/* ================================
   FUNCTION: setLoading()
================================= */
function setLoading(isLoading) {
  const buttonHolder = summarizeBtn.querySelector(".button-holder");

  if (isLoading) {
    summarizeBtn.disabled = true;
    buttonHolder.innerHTML = "⏳ Summarizing...";
    summarizeBtn.classList.add("loading");
    summarizeBtn.classList.remove("ready");
  } else {
    summarizeBtn.disabled = false;
    buttonHolder.innerHTML = "✨ Summarize Again";
    summarizeBtn.classList.remove("loading");
    summarizeBtn.classList.add("ready");
  }
}

/* ================================
   FUNCTION: performSummarize()
================================= */
async function performSummarize() {
  const text = originalInput.value.trim();
  if (!text) {
    summaryOutput.textContent = "⚠️ Please enter text to summarize.";
    return;
  }

  const wordCount = text.split(/\s+/).length;

  // 🟢 New: skip summarization for short text
  if (wordCount <= 50) {
    summaryOutput.textContent =
      "🟢 Text is short enough; no summarization needed.";
    const stats = calculateStats(text, text);
    originalCountEl.textContent = stats.originalWords;
    summaryCountEl.textContent = stats.summaryWords;
    compressionEl.textContent = stats.compression + "%";
    readingTimeEl.textContent = stats.readingTime + " min";
    return;
  }

  // 🟢 Warn if too long
  if (wordCount > 2000) {
    const proceed = confirm(
      "⚠️ The text is very long and may take a while. Continue?"
    );
    if (!proceed) return;
  }

  const maxLength = lengthSelect.value; // 🟢 Just send the selected label

  // Show loading state
  setLoading(true);
  summaryOutput.innerHTML =
    "<div class='loader'></div> Summarizing your text...";

  try {
    const res = await fetch("/api/summarize", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, maxLength }), // 🟢 Send "short" | "medium" | "long"
    });

    const data = await res.json();

    if (!res.ok || data.error) {
      summaryOutput.textContent = data.error || "❌ Server error. Try again.";
      setLoading(false);
      return;
    }

    const summary = data.summary || "⚠️ No summary generated.";
    summaryOutput.textContent = summary;

    // Update statistics
    const s = calculateStats(text, summary);
    originalCountEl.textContent = s.originalWords;
    summaryCountEl.textContent = s.summaryWords;
    compressionEl.textContent = s.compression + "%";
    readingTimeEl.textContent = s.readingTime + " min";
  } catch (err) {
    summaryOutput.textContent = "❌ Unable to connect to server.";
    console.error("Summarize error:", err);
  } finally {
    setLoading(false);
  }
}

/* ================================
   COPY SUMMARY FUNCTION
================================= */
copyBtn.addEventListener("click", async () => {
  const txt = summaryOutput.textContent || "";
  if (!txt) return;
  try {
    await navigator.clipboard.writeText(txt);
    copyBtn.textContent = "✅ Copied!";
    setTimeout(() => (copyBtn.textContent = "Copy"), 1500);
  } catch (e) {
    console.error("Copy failed", e);
  }
});

/* ================================
   DOWNLOAD SUMMARY FUNCTION
================================= */
downloadBtn.addEventListener("click", () => {
  const txt = summaryOutput.textContent || "";
  if (!txt) return;
  const blob = new Blob([txt], { type: "text/plain" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "summary.txt";
  a.click();
  URL.revokeObjectURL(url);
});

/* ================================
   EVENT LISTENERS
================================= */
summarizeBtn.addEventListener("click", performSummarize);

// Ctrl + Enter keyboard shortcut
originalInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) performSummarize();
});

/* ================================
   INITIAL STATS
================================= */
originalCountEl.textContent = 0;
summaryCountEl.textContent = 0;
compressionEl.textContent = "0%";
readingTimeEl.textContent = "0.00 min";
