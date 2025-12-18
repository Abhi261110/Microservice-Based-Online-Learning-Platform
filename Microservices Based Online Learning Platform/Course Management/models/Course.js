const mongoose = require('mongoose');


const courseSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  instructor: String,
  contents: [{ type: mongoose.Schema.Types.ObjectId}],
  quizzes: [{
    title: { type: String, required: true },
    questions: [{
      text: { type: String, required: true },
      options: [{ type: String, required: true }],
      correctAnswer: { type: Number, required: true } // Index of correct option (0-based)
    }]
  }]
}, { timestamps: true });
module.exports = mongoose.model("Course", courseSchema);