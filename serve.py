"""Run python3 serve.py from the project directory for local previews."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit

redirects = {}
pages = {}
for line in Path("_redirects").read_text().splitlines():
    source, target, status = line.split()
    redirects[source] = (target, int(status))
    pages[target] = source


class Preview(SimpleHTTPRequestHandler):
    def send_head(self):
        url = urlsplit(self.path)
        if url.path in redirects:
            target, status = redirects[url.path]
            self.send_response(status)
            self.send_header("Location", target + ("?" + url.query if url.query else ""))
            self.end_headers()
            return None
        if url.path in pages:
            self.path = pages[url.path]
        elif not url.path.startswith("/") or not Path(url.path[1:]).is_file() or any(
            part.startswith(".") for part in url.path.split("/")
        ):
            self.send_error(404)
            return None
        return super().send_head()


if __name__ == "__main__":
    ThreadingHTTPServer(("127.0.0.1", 8001), Preview).serve_forever()
