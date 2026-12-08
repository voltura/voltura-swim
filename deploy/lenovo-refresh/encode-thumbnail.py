"""Read one public photo and encode a 400 px card thumbnail."""
import http.client
import io
import ipaddress
import socket
import ssl
import sys
from urllib.parse import urljoin, urlsplit

from PIL import Image, ImageOps

MAX_BYTES = 12 * 1024 * 1024
MAX_DECODED_PIXELS = 24_000_000
Image.MAX_IMAGE_PIXELS = 40_000_000


class PublicHTTPSConnection(http.client.HTTPSConnection):
    def connect(self):
        for family, kind, protocol, _, address in socket.getaddrinfo(self.host, 443, type=socket.SOCK_STREAM):
            ip = ipaddress.ip_address(address[0])
            if not ip.is_global or ip.is_multicast or ip.is_reserved:
                continue
            with socket.socket(family, kind, protocol) as raw:
                raw.settimeout(self.timeout)
                try:
                    raw.connect(address)
                except OSError:
                    continue
                self.sock = ssl.create_default_context().wrap_socket(raw, server_hostname=self.host)
                return
        raise OSError("No reachable public address")


def download(url):
    for _ in range(4):
        target = urlsplit(url)
        if (target.scheme != "https" or not target.hostname or "." not in target.hostname
                or target.username is not None or target.password is not None or target.port not in (443, None)):
            raise ValueError(f"Invalid public HTTPS photo URL: {url}")
        connection = PublicHTTPSConnection(target.hostname, timeout=6)
        try:
            path = target.path or "/"
            if target.query:
                path += "?" + target.query
            connection.request("GET", path, headers={"User-Agent": "Voltura-Swim-Photo-Publisher/1",
                                                       "Accept": "image/avif,image/webp,image/*"})
            with connection.getresponse() as response:
                if response.status in (301, 302, 303, 307, 308) and response.getheader("Location"):
                    url = urljoin(url, response.getheader("Location"))
                    continue
                if response.status != 200:
                    raise ValueError(f"HTTP {response.status} for {url}")
                length = response.getheader("Content-Length")
                if length and int(length) > MAX_BYTES:
                    raise ValueError(f"Photo exceeds {MAX_BYTES} bytes")
                raw = response.read(MAX_BYTES + 1)
                if len(raw) > MAX_BYTES:
                    raise ValueError(f"Photo exceeds {MAX_BYTES} bytes")
                return raw
        finally:
            connection.close()
    raise ValueError(f"Too many photo redirects: {url}")


def encode(raw):
    with Image.open(io.BytesIO(raw), formats=("JPEG", "PNG", "WEBP", "AVIF", "GIF")) as source:
        pixels = source.width * source.height
        if source.format == "JPEG" and MAX_DECODED_PIXELS < pixels <= Image.MAX_IMAGE_PIXELS:
            source.draft(source.mode, (800, 800))
        if source.width * source.height > MAX_DECODED_PIXELS:
            raise ValueError("Photo exceeds the pixel limit")
        oriented = ImageOps.exif_transpose(source)
        mode = "RGBA" if "A" in oriented.getbands() or "transparency" in oriented.info else "RGB"
        image = oriented.convert(mode)
    thumb = ImageOps.fit(image, (400, 300), method=Image.Resampling.LANCZOS)
    output = io.BytesIO()
    thumb.save(output, "WEBP", quality=78, method=4)
    return output.getvalue()


if __name__ == "__main__":
    try:
        raw = sys.stdin.buffer.read(MAX_BYTES + 1) if sys.argv[1] == "-" else download(sys.argv[1])
        if len(raw) > MAX_BYTES:
            raise ValueError(f"Photo exceeds {MAX_BYTES} bytes")
        sys.stdout.buffer.write(encode(raw))
    except (OSError, ValueError, Image.DecompressionBombError) as error:
        sys.exit(str(error))
