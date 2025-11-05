import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());

// DB Connection
mongoose.connect(process.env.MONGO_URL)
  .then(() => console.log("✅ Connected to MongoDB"))
  .catch((e) => console.log("❌ Error connecting:", e));

// Question Schema
const questionSchema = new mongoose.Schema({
  question: String,
  options: [String],
  answer: Number
});
const Question = mongoose.model("Question", questionSchema);

// Score Schema
const scoreSchema = new mongoose.Schema({
  username: String, // user identifier
  score: Number,
  total: Number,
  date: { type: Date, default: Date.now }
});
const Score = mongoose.model("Score", scoreSchema);

/* =======================
   Question Routes (Admin)
   ======================= */
app.get("/questions", async (req, res) => {
  const questions = await Question.find();
  res.json(questions);
});

app.post("/questions", async (req, res) => {
  const { question, options, answer } = req.body;
  const newQ = new Question({ question, options, answer });
  await newQ.save();
  res.json({ message: "Question added" });
});

app.put("/questions/:id", async (req, res) => {
  const { id } = req.params;
  const { question, options, answer } = req.body;
  await Question.findByIdAndUpdate(id, { question, options, answer });
  res.json({ message: "Question updated" });
});

app.delete("/questions/:id", async (req, res) => {
  const { id } = req.params;
  await Question.findByIdAndDelete(id);
  res.json({ message: "Question deleted" });
});

/* =======================
   Score Routes (User)
   ======================= */
app.post("/scores", async (req, res) => {
  const { username, score, total } = req.body;
  const newScore = new Score({ username, score, total });
  await newScore.save();
  res.json({ message: "Score saved" });
});

app.get("/scores/:username", async (req, res) => {
  const { username } = req.params;
  const scores = await Score.find({ username }).sort({ date: -1 });
  res.json(scores);
});

app.listen(5000, () => {
  console.log("🚀 Server running on port 4000");
});
