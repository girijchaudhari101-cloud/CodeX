import axios from 'axios';

export const reviewResume = async (resume) => {
  try {
    const response = await axios.post('http://localhost:8000/review', resume, { timeout: 10000 });
    return response.data;
  } catch (error) {
    console.error('AI review failed:', error.message);
    return {
      score: 68,
      summary: 'Fallback review generated because the AI service is unavailable.',
      strengths: ['Solid resume foundation'],
      suggestions: ['Start the FastAPI service', 'Add more quantified achievements'],
      model: 'fallback',
    };
  }
};
