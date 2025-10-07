/* ================================
   FRONTEND LOGIC FOR SUMMARIZER
   ================================
   - Connects to /api/summarize backend
   - Updates summary text & statistics
   - Handles copy & download
   - Keeps button active for multiple runs
================================= */

// 🔹 Grabbing DOM elements
const originalInput = document.getElementById("originalInput"); // Text input area
const summaryOutput = document.getElementById("summaryOutput"); // Where summary appears
const summarizeBtn = document.getElementById("summarizeBtn"); // Main summarize button
const lengthSelect = document.getElementById("lengthSelect"); // Short/Medium/Detailed choice

// 🔹 Stats display elements
const originalCountEl = document.getElementById("originalCount"); // Original word count
const summaryCountEl = document.getElementById("summaryCount"); // Summary word count
const compressionEl = document.getElementById("compression"); // Compression %
const readingTimeEl = document.getElementById("readingTime"); // Estimated reading time

// 🔹 Copy & Download buttons
const copyBtn = document.getElementById("copySummary");
const downloadBtn = document.getElementById("downloadSummary");

/* ================================
   FUNCTION: calculateStats()
   Calculates word counts, compression, reading time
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
  const readingTime = (summaryWords / 200).toFixed(2); // ~200 words/min reading speed
  return { originalWords, summaryWords, compression, readingTime };
}

/* ================================
   FUNCTION: setLoading()
   Updates button state while summarizing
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
   FUNCTION: mapLengthToNumber()
   Converts dropdown selection into max summary length
================================= */
function mapLengthToNumber(value) {
  if (value === "short") return 50;
  if (value === "medium") return 120;
  return 250; // detailed
}

/* ================================
   FUNCTION: performSummarize()
   Main function: sends text to backend and updates UI
================================= */
async function performSummarize() {
  const text = originalInput.value.trim();
  if (!text) {
    summaryOutput.textContent = "⚠️ Please enter text to summarize.";
    return;
  }

  // Warn if text is too long
  const approxWords = text.split(/\s+/).length;
  if (approxWords > 2000) {
    const proceed = confirm(
      "⚠️ The text is very long and may take a while to summarize. Continue?"
    );
    if (!proceed) return;
  }

  const maxLength = mapLengthToNumber(lengthSelect.value);

  // Show loading state
  setLoading(true);
  summaryOutput.innerHTML =
    "<div class='loader'></div> Summarizing your text...";

  try {
    // 🔹 Send request to backend API
    const res = await fetch("/api/summarize", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, maxLength }),
    });

    const data = await res.json();

    // 🔹 Handle errors
    if (!res.ok || data.error) {
      summaryOutput.textContent = data.error || "❌ Server error. Try again.";
      setLoading(false);
      return;
    }

    // 🔹 Update summary text
    const summary = data.summary || "⚠️ No summary generated.";
    summaryOutput.textContent = summary; // ✅ Plain text appears again

    // 🔹 Update statistics
    const s = calculateStats(text, summary);
    originalCountEl.textContent = s.originalWords;
    summaryCountEl.textContent = s.summaryWords;
    compressionEl.textContent = s.compression + "%";
    readingTimeEl.textContent = s.readingTime + " min";
  } catch (err) {
    summaryOutput.textContent = "❌ Unable to connect to server.";
    console.error("Summarize error:", err);
  } finally {
    // ✅ Always restore button state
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

// Ctrl + Enter keyboard shortcut to summarize
originalInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
    performSummarize();
  }
});

/* ================================
   INITIAL STATS
================================= */
originalCountEl.textContent = 0;
summaryCountEl.textContent = 0;
compressionEl.textContent = "0%";
readingTimeEl.textContent = "0.00 min";
