#!/usr/bin/env python3
"""Local server for the living room.  python3 serve.py [port]   (binds to 127.0.0.1 only)"""
import http.server, os, re, sys
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'dist'); PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8461
SHOTS = os.environ.get('SHOTS')          # development only: where test captures go
class H(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, '.js': 'text/javascript', '.bin': 'application/octet-stream'}
    def __init__(self, *a, **k): super().__init__(*a, directory=ROOT, **k)
    def end_headers(self): self.send_header('Cache-Control', 'no-store'); super().end_headers()
    def log_message(self, *a): pass
    def do_POST(self):
        m = re.fullmatch(r'/(save|shot)/([\w.-]+)', self.path)
        if self.headers.get('Origin') not in (None, f'http://localhost:{PORT}', f'http://127.0.0.1:{PORT}') or not m or not SHOTS: return self.send_error(403)
        d = os.path.join(ROOT, 'data') if m[1] == 'save' else SHOTS
        b = self.rfile.read(int(self.headers['Content-Length']))
        with open(os.path.join(d, m[2]), 'wb') as f: f.write(b)
        self.send_response(200); self.end_headers(); self.wfile.write(b'ok')
if __name__ == '__main__':
    print(f'Living room: http://localhost:{PORT}'); http.server.ThreadingHTTPServer(('127.0.0.1', PORT), H).serve_forever()
