// services/summarizer.js
const axios = require("axios");
require("dotenv").config();

const HF_API_KEY = process.env.HF_API_KEY;

/**
 * Helper function to call the Hugging Face summarization API.
 * @param {string} model - The model name on Hugging Face.
 * @param {string} text - The input text to summarize.
 * @param {number} maxLength - The max output length.
 */
async function queryHuggingFace(model, text, maxLength) {
  try {
    const response = await axios.post(
      `https://api-inference.huggingface.co/models/${model}`,
      {
        inputs: text,
        parameters: {
          max_length: maxLength,
          min_length: Math.floor(maxLength / 2), // keeps summaries balanced
          temperature: 0.7,
        },
      },
      {
        headers: {
          Authorization: `Bearer ${HF_API_KEY}`,
          "Content-Type": "application/json",
        },
        timeout: 30000, // 30 seconds
      }
    );

    // Return the summary text from the response
    return response.data[0]?.summary_text || "No summary generated.";
  } catch (error) {
    console.error(
      "❌ Hugging Face API Error:",
      error.response?.data || error.message
    );
    throw new Error("Failed to summarize text. Please try again.");
  }
}

/**
 * Summarize text using the best model.
 */
async function summarizeText(text, maxLength) {
  // Use the advanced model (context-aware)
  const model = "facebook/bart-large-xsum";
  return await queryHuggingFace(model, text, maxLength);
}

module.exports = { summarizeText };
