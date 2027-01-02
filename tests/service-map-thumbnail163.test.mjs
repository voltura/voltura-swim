import assert from "node:assert/strict";
import {spawnSync} from "node:child_process";
import {fileURLToPath} from "node:url";
import test from "node:test";

const downloader = fileURLToPath(new URL("../deploy/lenovo-refresh/download-thumbnail.py", import.meta.url));
test("Service Map picture negotiation is exact and rejects non-image responses", t => {
  const script = String.raw`
import importlib.util
import sys
from urllib.parse import urlsplit
spec = importlib.util.spec_from_file_location("photo_downloader", sys.argv[1])
m = importlib.util.module_from_spec(spec)
spec.loader.exec_module(m)
good = "https://api.hel.fi/servicemap/v2/unit/73337/picture/"
assert m.photo_accept(urlsplit(good)) == "*/*"
for other in [good + "?other=1", good.replace("api.hel.fi", "api.hel.fi.example.org"), good.replace("/picture/", "/"), good.replace("73337", "abc"), "https://example.org/image.jpg"]:
    assert m.photo_accept(urlsplit(other)) == m.IMAGE_ACCEPT
calls = []
class Response:
    status = 200
    def __init__(self, content_type): self.content_type = content_type
    def __enter__(self): return self
    def __exit__(self, *args): pass
    def getheader(self, name): return self.content_type if name == "Content-Type" else None
    def read(self, size): return b"bounded-photo-bytes"
class Connection:
    content_type = "image/jpeg"
    def __init__(self, *args, **kwargs): pass
    def request(self, method, path, headers): calls.append(headers["Accept"])
    def getresponse(self): return Response(self.content_type)
    def close(self): pass
m.PublicHTTPSConnection = Connection
assert m.download(good) == b"bounded-photo-bytes"
assert calls[-1] == "*/*"
assert m.download("https://example.org/image.jpg") == b"bounded-photo-bytes"
assert calls[-1] == m.IMAGE_ACCEPT
Connection.content_type = "application/json"
try: m.download(good)
except ValueError as e: assert "did not return an image" in str(e)
else: raise AssertionError("nonimage response accepted")
`;
  const result = spawnSync(process.platform === "win32" ? "python" : "python3", ["-B", "-c", script, downloader], {encoding:"utf8", timeout:15000});
  if (result.error?.code === "ENOENT") return t.skip("Python thumbnail runtime unavailable");
  assert.ifError(result.error);
  assert.equal(result.status, 0, result.stderr);
});
