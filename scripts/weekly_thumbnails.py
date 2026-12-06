"""Find preview evidence for the weekly review and prepare licensed paper images."""

from html.parser import HTMLParser
from io import BytesIO
from pathlib import Path
import re
from urllib.parse import urljoin, urlsplit
from urllib.request import HTTPRedirectHandler, Request, build_opener


PAPER_ID = r"\d{4}\.\d{4,5}(?:v[1-9]\d*)?"
REUSABLE_LICENSE = re.compile(r"https://creativecommons\.org/licenses/(by|by-sa)/4\.0/?")
SOURCE_HOSTS = {"arxiv.org", "github.com", "huggingface.co", "research.nvidia.com", "developer.nvidia.com"}
IMAGE_HOSTS = {"arxiv.org"}
MAX_BYTES = 4 * 1024 * 1024
MEDIA_DIR = Path("site/public/weekly-media")


def allowed(url, hosts):
    parsed = urlsplit(url)
    return (parsed.scheme == "https" and parsed.netloc in hosts
            and not parsed.fragment and not parsed.query)


class SourceRedirects(HTTPRedirectHandler):
    def __init__(self, allowed_hosts):
        self.allowed_hosts = allowed_hosts

    def redirect_request(self, req, fp, code, msg, headers, newurl):
        if not allowed(newurl, self.allowed_hosts):
            raise ValueError("Redirect leaves the approved source")
        return super().redirect_request(req, fp, code, msg, headers, newurl)


def read_source(url, hosts):
    if not allowed(url, hosts):
        raise ValueError("Unsupported source")
    opener = build_opener(SourceRedirects(hosts))
    req = Request(url, headers={"User-Agent": "physical-ai-weekly-preview/1.0"})
    with opener.open(req, timeout=8) as response:
        data = response.read(MAX_BYTES + 1)
    if len(data) > MAX_BYTES:
        raise ValueError("Preview source too large")
    return data


class PreviewPage(HTMLParser):
    def __init__(self, content):
        super().__init__()
        self.authors = []
        self.version = ""
        self.license = ""
        self.figure = ""
        self.figures = []
        self.social_image = ""
        self.feed(content.decode("utf-8"))

    def handle_starttag(self, tag, attrs):
        attr = dict(attrs)
        if tag == "meta":
            name = attr.get("name") or attr.get("property")
            value = attr.get("content") or ""
            if name == "citation_author" and value.strip():
                self.authors.append(value.strip())
            elif name == "citation_arxiv_id":
                self.version = value.removeprefix("arXiv:")
            elif name in {"og:image", "twitter:image"} and not self.social_image:
                self.social_image = value
        if tag == "a" and attr.get("title") == "Rights to this article":
            self.license = (attr.get("href") or "").replace("http://", "https://", 1)
        if tag == "figure":
            self.figure = attr.get("id") or self.figure
        if tag == "img" and "ltx_graphics" in (attr.get("class") or "").split():
            self.figures.append((self.figure, attr.get("src") or ""))

    def handle_endtag(self, tag):
        if tag == "figure":
            self.figure = ""


def paper_preview(record, dest, entry_id):
    from PIL import Image, ImageOps

    paper, terms = ((record["url"], record["terms"]) if record.get("paper")
                    else (record.get("paper_url"), record.get("paper_terms")))
    if not paper or not allowed(paper, IMAGE_HOSTS):
        return None
    match = REUSABLE_LICENSE.fullmatch(terms or "")
    identifier = re.fullmatch(rf"/abs/({PAPER_ID})", urlsplit(paper).path)
    if not match or not identifier:
        return None
    identifier = identifier[1]
    source = read_source(paper, IMAGE_HOSTS)
    abstract = PreviewPage(source)
    active_version = re.search(rb"<strong>\[(v[1-9]\d*)\]</strong>", source)
    current = abstract.version
    if current and "v" not in current and active_version:
        current += active_version[1].decode("ascii")
    if (not re.fullmatch(PAPER_ID, current) or not re.search(r"v[1-9]\d*$", current)
            or not abstract.authors or abstract.license.rstrip("/") != terms.rstrip("/")
            or re.sub(r"v\d+$", "", current) != re.sub(r"v\d+$", "", identifier)
            or ("v" in identifier and identifier != current)):
        return None
    html_url = f"https://arxiv.org/html/{current}"
    page = PreviewPage(read_source(html_url, IMAGE_HOSTS))
    media_root = f"/html/{current}/"
    for anchor, src in page.figures[:12]:
        if not src:
            continue
        url = urljoin(html_url, src)
        if not allowed(url, IMAGE_HOSTS) or not urlsplit(url).path.startswith(media_root):
            continue
        if not re.search(r"\.(?:png|jpe?g|webp)$", url, re.I):
            continue
        try:
            with Image.open(BytesIO(read_source(url, IMAGE_HOSTS)), formats=["PNG", "JPEG", "WEBP"]) as image:
                if image.width < 280 or image.height < 120 or image.width * image.height > 20_000_000:
                    continue
                resized = ImageOps.exif_transpose(image).convert("RGBA")
                resized.thumbnail((672, 460))
                background = Image.new("RGB", resized.size, "white")
                background.paste(resized, mask=resized.getchannel("A"))
                dest.mkdir(parents=True, exist_ok=True)
                filename = f"{entry_id}.webp"
                background.save(dest / filename, format="WEBP", quality=82)
        except (OSError, ValueError, Image.DecompressionBombError):
            continue
        attribution = abstract.authors[0]
        en = attribution + (" et al." if len(abstract.authors) > 1 else "")
        ko = attribution + (" 외" if len(abstract.authors) > 1 else "")
        name = "CC BY 4.0" if match[1] == "by" else "CC BY-SA 4.0"
        figure = html_url + (f"#{anchor}" if re.fullmatch(r"[\w.-]+", anchor) else "")
        return (
            {"file": f"weekly-media/{dest.name}/{filename}", "source": figure,
             "diagram": True, "license": {"name": name, "url": terms}},
            {"caption": f"Paper figure (resized) · {en}", "previewAlt": f"Figure from {record['title']}"},
            {"caption": f"논문 그림 · {ko} (크기 조정)", "previewAlt": f"{record['title']} 논문 그림"},
        )
    return None


def prepare_thumbnail(record, dest, entry_id):
    try:
        result = paper_preview(record, dest, entry_id) if record["kind"] == "research" else None
    except (OSError, ValueError):
        result = None
    if result:
        return result, None

    source = record.get("project_url") or record["url"]
    try:
        page = PreviewPage(read_source(source, SOURCE_HOSTS))
        candidate = urljoin(source, page.social_image)
        if (page.social_image and candidate != source and len(candidate) <= 500
                and re.fullmatch(r"https://[^\s<>]+", candidate)):
            return None, candidate
    except (OSError, ValueError):
        pass
    return None, None
