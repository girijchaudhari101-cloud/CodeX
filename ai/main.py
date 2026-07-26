import os
import json
import requests
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List

app = FastAPI(title='Resume AI Review Service')

app.add_middleware(
    CORSMiddleware,
    allow_origins=['*'],
    allow_credentials=True,
    allow_methods=['*'],
    allow_headers=['*'],
)

class ReviewRequest(BaseModel):
    name: str = ''
    title: str = ''
    summary: str = ''
    experience: str = ''
    skills: str = ''
    projects: str = ''
    education: str = ''
    achievements: str = ''

class ReviewResponse(BaseModel):
    score: int
    summary: str
    strengths: List[str]
    suggestions: List[str]
    model: str

@app.get('/health')
def health():
    return {'status': 'ok'}


def build_heuristic_review(req: ReviewRequest):
    text = ' '.join([req.summary, req.experience, req.skills, req.projects, req.achievements]).strip()
    score = min(100, max(50, 60 + len(text.split()) // 8))
    strengths = []
    if req.summary:
        strengths.append('Professional summary is present')
    if req.skills:
        strengths.append('Relevant skills are listed')
    if req.achievements:
        strengths.append('Achievements are included')

    suggestions = []
    if not req.experience:
        suggestions.append('Add concrete work experience details')
    if not req.projects:
        suggestions.append('Showcase measurable projects')
    if not req.achievements:
        suggestions.append('Quantify achievements with metrics')

    return ReviewResponse(
        score=score,
        summary='Resume appears structured and role-oriented with room for stronger quantification.',
        strengths=strengths or ['Clear foundational content'],
        suggestions=suggestions or ['Tailor the resume to a specific job target'],
        model='heuristic-fallback',
    )


@app.post('/review', response_model=ReviewResponse)
def review(req: ReviewRequest):
    api_key = os.getenv('OPENAI_API_KEY', '').strip()
    if api_key:
        try:
            prompt = f"""
You are a senior technical recruiter. Review this resume and return JSON with:
- score: integer from 0 to 100
- summary: short explanation
- strengths: array of 3 brief strings
- suggestions: array of 3 brief strings
- model: string

Resume data:
{json.dumps(req.dict(), indent=2)}
"""
            response = requests.post(
                'https://api.openai.com/v1/chat/completions',
                json={
                    'model': 'gpt-4o-mini',
                    'messages': [
                        {'role': 'system', 'content': 'You are an expert recruiter reviewing resumes.'},
                        {'role': 'user', 'content': prompt},
                    ],
                    'temperature': 0.4,
                },
                headers={
                    'Authorization': f'Bearer {api_key}',
                    'Content-Type': 'application/json',
                },
                timeout=20,
            )
            response.raise_for_status()
            content = response.json()['choices'][0]['message']['content']
            payload = json.loads(content)
            return ReviewResponse(
                score=max(0, min(100, int(payload.get('score', 70)))),
                summary=str(payload.get('summary', 'Resume review generated successfully.')),
                strengths=[str(item) for item in payload.get('strengths', [])[:3]],
                suggestions=[str(item) for item in payload.get('suggestions', [])[:3]],
                model=str(payload.get('model', 'openai-gpt-4o-mini')),
            )
        except Exception:
            return build_heuristic_review(req)

    return build_heuristic_review(req)
