import mongoose from 'mongoose';

const resumeSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: String,
    title: String,
    summary: String,
    experience: String,
    skills: String,
    projects: String,
    education: String,
    achievements: String,
    review: {
      score: Number,
      summary: String,
      strengths: [String],
      suggestions: [String],
      model: String,
    },
  },
  { timestamps: true }
);

export default mongoose.model('Resume', resumeSchema);
