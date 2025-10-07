// services/summarizer.js
const axios = require("axios");
require("dotenv").config();

const HF_API_KEY = process.env.HF_API_KEY;

async function summarizeText(text) {
  try {
    const response = await axios.post(
      "https://api-inference.huggingface.co/models/facebook/bart-large-cnn",
      { inputs: text },
      {
        headers: {
          Authorization: `Bearer ${HF_API_KEY}`,
        },
      }
    );

    return response.data[0].summary_text;
  } catch (error) {
    console.error(error.response?.data || error.message);
    throw new Error("Failed to summarize text");
  }
}

module.exports = { summarizeText };
