import { Router } from 'express';
import Resume from '../models/Resume.js';
import { reviewResume } from '../services/aiReviewService.js';

const router = Router();

router.post('/', async (req, res) => {
  try {
    const resume = await Resume.create(req.body);
    res.status(201).json(resume);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.get('/', async (_req, res) => {
  try {
    const resumes = await Resume.find().sort({ createdAt: -1 });
    res.json(resumes);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const resume = await Resume.findById(req.params.id);
    if (!resume) return res.status(404).json({ message: 'Resume not found' });
    res.json(resume);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/:id/review', async (req, res) => {
  try {
    const resume = await Resume.findById(req.params.id);
    if (!resume) return res.status(404).json({ message: 'Resume not found' });

    const review = await reviewResume(resume.toObject());
    resume.review = review;
    await resume.save();
    res.json({ resume, review });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
