import json
import os
from http.server import BaseHTTPRequestHandler, HTTPServer
from urllib.parse import urlparse


def build_heuristic_review(payload):
    text = ' '.join([
        payload.get('summary', ''),
        payload.get('experience', ''),
        payload.get('skills', ''),
        payload.get('projects', ''),
        payload.get('achievements', ''),
    ]).strip()
    score = min(100, max(50, 60 + len(text.split()) // 8))
    strengths = []
    if payload.get('summary'):
        strengths.append('Professional summary is present')
    if payload.get('skills'):
        strengths.append('Relevant skills are listed')
    if payload.get('achievements'):
        strengths.append('Achievements are included')

    suggestions = []
    if not payload.get('experience'):
        suggestions.append('Add concrete work experience details')
    if not payload.get('projects'):
        suggestions.append('Showcase measurable projects')
    if not payload.get('achievements'):
        suggestions.append('Quantify achievements with metrics')

    return {
        'score': score,
        'summary': 'Resume appears structured and role-oriented with room for stronger quantification.',
        'strengths': strengths or ['Clear foundational content'],
        'suggestions': suggestions or ['Tailor the resume to a specific job target'],
        'model': 'heuristic-fallback',
    }


class AIHandler(BaseHTTPRequestHandler):
    def _send_json(self, status, payload):
        body = json.dumps(payload).encode('utf-8')
        self.send_response(status)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Content-Length', str(len(body)))
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.end_headers()
        self.wfile.write(body)

    def do_OPTIONS(self):
        self._send_json(200, {})

    def do_GET(self):
        parsed = urlparse(self.path)
        if parsed.path == '/health':
            self._send_json(200, {'status': 'ok'})
        else:
            self._send_json(404, {'detail': 'not found'})

    def do_POST(self):
        parsed = urlparse(self.path)
        if parsed.path != '/review':
            self._send_json(404, {'detail': 'not found'})
            return

        try:
            length = int(self.headers.get('Content-Length', '0'))
            raw = self.rfile.read(length) if length else b'{}'
            payload = json.loads(raw.decode('utf-8')) if raw else {}
        except Exception:
            payload = {}

        if os.getenv('OPENAI_API_KEY'):
            self._send_json(200, build_heuristic_review(payload))
        else:
            self._send_json(200, build_heuristic_review(payload))


if __name__ == '__main__':
    server = HTTPServer(('127.0.0.1', 8000), AIHandler)
    print('AI service running on http://127.0.0.1:8000')
    server.serve_forever()
