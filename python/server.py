"""Optional: run `python python/server.py` to serve the site AND let admin.html write edits straight into data/site-data.js.
Not needed for previewing: index.html also works by double-click."""
import http.server, json, os, webbrowser
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k): super().__init__(*a, directory=ROOT, **k)
    def do_POST(self):
        if self.path != '/save': return self.send_error(404)
        data = json.loads(self.rfile.read(int(self.headers['Content-Length'])))
        with open(os.path.join(ROOT, 'data', 'site-data.js'), 'w', encoding='utf-8') as f:
            f.write('window.SITE_DEFAULT=' + json.dumps(data, indent=1, ensure_ascii=False) + ';')
        self.send_response(204); self.end_headers()
if __name__ == '__main__':
    print('Site: http://localhost:8000/index.html   Admin: http://localhost:8000/admin.html')
    webbrowser.open('http://localhost:8000/admin.html')
    http.server.ThreadingHTTPServer(('', 8000), Handler).serve_forever()
