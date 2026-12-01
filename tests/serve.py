"""Local test server: serves ../src like InfinityFree would for the tests.
Sends the Content-Security-Policy and other headers from src/.htaccess and answers
unknown URLs with 404.html, so CSP problems and AC-10 are caught locally too.
Usage: python3 serve.py [port]"""
import http.server, os, re, sys
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "src")
HEADERS = re.findall(r'Header always set (\S+) "([^"]*)"', open(os.path.join(ROOT, ".htaccess"), encoding="utf-8").read())
HEADERS = [(k, v) for k, v in HEADERS if k != "Strict-Transport-Security"]  # HSTS only makes sense over HTTPS

class H(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **kw): super().__init__(*a, directory=ROOT, **kw)
    def end_headers(self):
        for k, v in HEADERS: self.send_header(k, v)
        super().end_headers()
    def send_error(self, code, message=None, explain=None):
        if code == 404:
            body = open(os.path.join(ROOT, "404.html"), "rb").read()
            self.send_response(404); self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Length", str(len(body))); self.end_headers(); self.wfile.write(body)
        else: super().send_error(code, message, explain)
    def log_message(self, *a): pass

http.server.ThreadingHTTPServer(("127.0.0.1", int(sys.argv[1]) if len(sys.argv) > 1 else 8080), H).serve_forever()
