"""Servidor local da arena com suporte ao carregamento parcial de áudio."""
import argparse
import functools
import re
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def byte_range(header, size):
    """Aceita um intervalo HTTP, inclusive sufixos como bytes=-100."""
    match = re.fullmatch(r"bytes=(\d*)-(\d*)", header)
    if not match or not any(match.groups()) or size == 0:
        raise ValueError("Intervalo inválido")
    first, last = match.groups()
    start = int(first) if first else max(0, size - int(last))
    end = min(int(last), size - 1) if first and last else size - 1
    if start >= size or start > end:
        raise ValueError("Intervalo fora do arquivo")
    return start, end


class ArenaHandler(SimpleHTTPRequestHandler):
    def list_directory(self, path):
        self.send_error(404)
        return None

    def send_head(self):
        path = Path(self.translate_path(self.path))
        resolved = path.resolve()
        # A faixa pode ser um link local durante o desenvolvimento.
        allowed_track = path == ROOT / "private/mission.mp3"
        relative = path.relative_to(ROOT)
        allowed = (
            relative == Path("index.html")
            or relative.parts[0] in {"assets", "vendor", "src"}
            or allowed_track
        )
        if not allowed or (not resolved.is_relative_to(ROOT) and not allowed_track):
            self.send_error(404)
            return None
        if not path.is_file():
            self.send_error(404)
            return None
        stream = path.open("rb")
        size = path.stat().st_size
        self.remaining = size
        header = self.headers.get("Range")
        if header and not self.headers.get("If-Range"):
            try:
                start, end = byte_range(header, size)
            except ValueError:
                stream.close()
                self.send_response(416)
                self.send_header("Content-Range", f"bytes */{size}")
                self.send_header("Content-Length", "0")
                self.end_headers()
                return None
            stream.seek(start)
            self.remaining = end - start + 1
            self.send_response(206)
            self.send_header("Content-Range", f"bytes {start}-{end}/{size}")
        else:
            self.send_response(200)
        self.send_header("Content-Type", self.guess_type(str(path)))
        self.send_header("Content-Length", str(self.remaining))
        self.send_header("Accept-Ranges", "bytes")
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        return stream

    def do_GET(self):
        # / entrega o mesmo documento sem expor uma listagem da pasta.
        if self.path.split("?")[0] == "/":
            self.path = "/index.html"
        super().do_GET()

    def do_HEAD(self):
        if self.path.split("?")[0] == "/":
            self.path = "/index.html"
        super().do_HEAD()

    def copyfile(self, source, outputfile):
        while self.remaining > 0:
            data = source.read(min(65536, self.remaining))
            if not data:
                break
            outputfile.write(data)
            self.remaining -= len(data)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, default=3032)
    args = parser.parse_args()
    handler = functools.partial(ArenaHandler, directory=str(ROOT))
    with ThreadingHTTPServer(("127.0.0.1", args.port), handler) as server:
        print(f"Arena local em http://127.0.0.1:{args.port}", flush=True)
        server.serve_forever()
