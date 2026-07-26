import { useEffect, useState } from 'react';
import axios from 'axios';
import { jsPDF } from 'jspdf';

const initialForm = {
  name: '',
  email: '',
  title: '',
  summary: '',
  experience: '',
  skills: '',
  projects: '',
  education: '',
  achievements: '',
};

const API_BASE = 'http://localhost:5000/api';
const AI_API_BASE = 'http://localhost:8000';

function App() {
  const [form, setForm] = useState(initialForm);
  const [resumeId, setResumeId] = useState('');
  const [review, setReview] = useState(null);
  const [message, setMessage] = useState('');
  const [isReviewing, setIsReviewing] = useState(false);
  const [history, setHistory] = useState([]);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const loadHistory = async () => {
    try {
      const response = await axios.get(`${API_BASE}/resumes`);
      setHistory(response.data);
    } catch (error) {
      setMessage('Unable to load saved resumes.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post(`${API_BASE}/resumes`, form);
      setResumeId(response.data._id);
      setMessage('Resume saved successfully.');
      await loadHistory();
    } catch (error) {
      setMessage('Failed to save resume.');
    }
  };

  const handleReview = async () => {
    setIsReviewing(true);
    try {
      const response = await axios.post(`${AI_API_BASE}/review`, form);
      setReview(response.data);
      setMessage('AI review generated.');
    } catch (error) {
      setMessage('Unable to reach the AI review service.');
    } finally {
      setIsReviewing(false);
    }
  };

  const handleExport = () => {
    const doc = new jsPDF();
    const lines = [
      `Resume for ${form.name || 'Candidate'}`,
      `Email: ${form.email || ''}`,
      `Title: ${form.title || ''}`,
      '',
      'Professional Summary',
      form.summary || 'Not provided',
      '',
      'Experience',
      form.experience || 'Not provided',
      '',
      'Skills',
      form.skills || 'Not provided',
      '',
      'Projects',
      form.projects || 'Not provided',
      '',
      'Education',
      form.education || 'Not provided',
      '',
      'Achievements',
      form.achievements || 'Not provided',
    ];

    doc.setFontSize(16);
    doc.text(lines[0], 14, 20);
    let y = 32;
    doc.setFontSize(11);
    lines.slice(1).forEach((line) => {
      if (y > 270) {
        doc.addPage();
        y = 20;
      }
      doc.text(line, 14, y);
      y += 7;
    });

    doc.save(`${(form.name || 'resume').replace(/\s+/g, '_')}.pdf`);
    setMessage('Resume exported as a PDF.');
  };

  useEffect(() => {
    const saved = localStorage.getItem('resumeBuilderDraft');
    if (saved) setForm(JSON.parse(saved));
    loadHistory();
  }, []);

  useEffect(() => {
    localStorage.setItem('resumeBuilderDraft', JSON.stringify(form));
  }, [form]);

  const loadResume = (resume) => {
    setForm({
      name: resume.name || '',
      email: resume.email || '',
      title: resume.title || '',
      summary: resume.summary || '',
      experience: resume.experience || '',
      skills: resume.skills || '',
      projects: resume.projects || '',
      education: resume.education || '',
      achievements: resume.achievements || '',
    });
    setResumeId(resume._id);
    setMessage(`Loaded ${resume.name || 'resume'}.`);
  };

  return (
    <div className="app-shell">
      <header>
        <h1>Resume Builder + AI Review</h1>
        <p>Create resumes, save them, and get AI-backed feedback.</p>
      </header>

      <main className="layout">
        <section className="panel">
          <form onSubmit={handleSubmit}>
            <input name="name" value={form.name} onChange={handleChange} placeholder="Full name" />
            <input name="email" value={form.email} onChange={handleChange} placeholder="Email" />
            <input name="title" value={form.title} onChange={handleChange} placeholder="Job title" />
            <textarea name="summary" value={form.summary} onChange={handleChange} placeholder="Professional summary" />
            <textarea name="experience" value={form.experience} onChange={handleChange} placeholder="Experience" />
            <textarea name="skills" value={form.skills} onChange={handleChange} placeholder="Skills" />
            <textarea name="projects" value={form.projects} onChange={handleChange} placeholder="Projects" />
            <textarea name="education" value={form.education} onChange={handleChange} placeholder="Education" />
            <textarea name="achievements" value={form.achievements} onChange={handleChange} placeholder="Achievements" />
            <div className="actions">
              <button type="submit">Save Resume</button>
              <button type="button" onClick={handleReview} disabled={isReviewing}>
                {isReviewing ? 'Reviewing…' : 'AI Review'}
              </button>
              <button type="button" onClick={handleExport}>Export PDF</button>
            </div>
          </form>
          {message && <p className="message">{message}</p>}
        </section>

        <section className="panel review-panel">
          <h2>Saved Resumes</h2>
          {history.length > 0 ? (
            <ul className="history-list">
              {history.map((item) => (
                <li key={item._id}>
                  <button type="button" className="history-item" onClick={() => loadResume(item)}>
                    <strong>{item.name || 'Untitled Resume'}</strong>
                    <span>{item.title || 'No title'}</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p>No saved resumes yet.</p>
          )}

          <h2 style={{ marginTop: '20px' }}>AI Review</h2>
          {review ? (
            <div>
              <h3>Score: {review.score}/100</h3>
              <p className="review-model">Model: {review.model}</p>
              <p>{review.summary}</p>
              <h4>Strengths</h4>
              <ul>{review.strengths?.map((item) => <li key={item}>{item}</li>)}</ul>
              <h4>Suggestions</h4>
              <ul>{review.suggestions?.map((item) => <li key={item}>{item}</li>)}</ul>
            </div>
          ) : (
            <p>Save a resume and click AI Review to get feedback.</p>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;
