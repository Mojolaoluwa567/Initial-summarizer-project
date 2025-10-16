// routes/summarizer.js
const express = require("express");
const router = express.Router();
const { summarizeText } = require("../services/summarizer");

router.post("/summarize", async (req, res) => {
  try {
    const { text, maxLength } = req.body;
    console.log("Received text:", text);

    if (!text) {
      return res.status(400).json({ error: "Text is required" });
    }

    // 🧠 Convert user's length choice to number
    let finalLength;
    if (maxLength === "short") finalLength = 60;
    else if (maxLength === "medium") finalLength = 120;
    else finalLength = 250;

    // 🧩 Skip summarization if text is too short
    if (text.split(" ").length <= 50) {
      return res.json({
        summary: text,
        message: "Text is short enough; no summarization needed.",
      });
    }

    const summary = await summarizeText(text, finalLength);
    console.log("✅ Summary generated:", summary);

    res.json({ summary });
  } catch (error) {
    console.error("Error in /summarize route:", error);
    res.status(500).json({
      error: "Message is too long or summarization failed.",
    });
  }
});

router.get("/ping", (req, res) => {
  res.json({ message: "Ping route works ✅" });
});

module.exports = router;
