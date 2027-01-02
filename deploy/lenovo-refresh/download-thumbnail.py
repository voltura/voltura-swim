"""Download one bounded public HTTPS photo for the isolated thumbnail encoder."""
import http.client
import ipaddress
import re
import socket
import ssl
import sys
from urllib.parse import urljoin, urlsplit

MAX_BYTES = 12 * 1024 * 1024
IMAGE_ACCEPT = "image/avif,image/webp,image/*"


def photo_accept(target):
    # Helsinki's public Service Map picture endpoint negotiates the API
    # representation, then returns JPEG bytes; an image-only Accept yields 406.
    if (target.hostname == "api.hel.fi" and not target.query
            and re.fullmatch(r"/servicemap/v2/unit/[1-9][0-9]*/picture/", target.path)):
        return "*/*"
    return IMAGE_ACCEPT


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
                                                       "Accept": photo_accept(target)})
            with connection.getresponse() as response:
                if response.status in (301, 302, 303, 307, 308) and response.getheader("Location"):
                    url = urljoin(url, response.getheader("Location"))
                    continue
                if response.status != 200:
                    raise ValueError(f"HTTP {response.status} for {url}")
                if photo_accept(target) == "*/*" and not (response.getheader("Content-Type") or "").lower().startswith("image/"):
                    raise ValueError("Service Map picture endpoint did not return an image")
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


if __name__ == "__main__":
    try:
        sys.stdout.buffer.write(download(sys.argv[1]))
    except (OSError, ValueError, http.client.HTTPException) as error:
        sys.exit(str(error))
