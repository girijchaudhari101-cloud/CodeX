import { Router } from 'express';
import Resume from '../models/Resume.js';
import { reviewResume } from '../services/aiReviewService.js';
import { isDBReady } from '../config/db.js';

const router = Router();
const memoryResumes = [];
let idCounter = 1;

const createResumeRecord = async (payload) => {
  if (!isDBReady()) {
    const record = {
      _id: `local-${idCounter++}`,
      ...payload,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    memoryResumes.unshift(record);
    return record;
  }

  const created = await Resume.create(payload);
  return created;
};

const getAllResumes = async () => {
  if (!isDBReady()) {
    return memoryResumes;
  }

  return Resume.find().sort({ createdAt: -1 });
};

const getResumeById = async (id) => {
  if (!isDBReady()) {
    return memoryResumes.find((item) => item._id === id) || null;
  }

  return Resume.findById(id);
};

router.post('/', async (req, res) => {
  try {
    const resume = await createResumeRecord(req.body);
    res.status(201).json(resume);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.get('/', async (_req, res) => {
  try {
    const resumes = await getAllResumes();
    res.json(resumes);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const resume = await getResumeById(req.params.id);
    if (!resume) return res.status(404).json({ message: 'Resume not found' });
    res.json(resume);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/:id/review', async (req, res) => {
  try {
    const resume = await getResumeById(req.params.id);
    if (!resume) return res.status(404).json({ message: 'Resume not found' });

    const review = await reviewResume(resume);
    if (isDBReady()) {
      resume.review = review;
      await resume.save();
      res.json({ resume, review });
      return;
    }

    resume.review = review;
    res.json({ resume, review });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
