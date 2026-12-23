"""Serve the game on this computer only: python3 serve.py [port], then open http://localhost:8768/"""
import sys
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path


class Handler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8768
    with ThreadingHTTPServer(("127.0.0.1", port), partial(Handler, directory=str(Path(__file__).resolve().parent / "web"))) as s:
        print(f"http://localhost:{port}/", flush=True)
        try:
            s.serve_forever()
        except KeyboardInterrupt:
            pass
