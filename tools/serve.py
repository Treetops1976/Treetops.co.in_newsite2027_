#!/usr/bin/env python3
"""Local preview of site/ on http://localhost:4321 (works on any computer or cloud session)."""
import functools, http.server, pathlib

site = pathlib.Path(__file__).resolve().parent.parent / "site"

class Handler(http.server.SimpleHTTPRequestHandler):
    def send_error(self, code, message=None, explain=None):
        if code != 404:
            return super().send_error(code, message, explain)
        body = (site / "404.html").read_bytes()
        self.send_response(404)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(body)

http.server.ThreadingHTTPServer(("127.0.0.1", 4321), functools.partial(Handler, directory=str(site))).serve_forever()
