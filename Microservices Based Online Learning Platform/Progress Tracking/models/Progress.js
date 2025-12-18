// progress-service/models/Progress.js
const mongoose = require('mongoose');

const progressSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  registeredCourses: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Course' }],
  courses: [{
    courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course' },
    completedContents: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Content' }],
    quizScores: [{
      quizId: { type: mongoose.Schema.Types.ObjectId },
      score: { type: Number, default: 0 }
    }]
  }]
}, { timestamps: true });

module.exports = mongoose.model('Progress', progressSchema);