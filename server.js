require("dotenv").config();
const express = require("express");
const summarizeRoute = require("./routes/summarize");

const app = express();

app.use(express.json());
app.use("/api", summarizeRoute);

app.use(express.static("public"));

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
