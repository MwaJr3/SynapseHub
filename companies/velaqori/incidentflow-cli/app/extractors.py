"""Safe, bounded, read-only text extraction for supported forensic document formats.

Supported formats (stdlib-only, never executes macros/scripts or follows symlinks):
  - Plain text / logs / configs (.txt, .log, .md, .yaml, .yml, .py, .js, .ts, .sql, .ini, .cfg, .toml, .sh)
  - CSV (.csv) and JSON (.json)
  - HTML (.html, .htm) via stdlib HTMLParser
  - RFC 5322 email (.eml) via stdlib email.parser (headers + text/plain & text/html parts)
  - OpenXML Word (.docx) and OpenDocument Text (.odt) via bounded ZipFile + ElementTree
    with strict zip-bomb uncompressed size and expansion-ratio guards
  - Uncompressed / FlateDecode PDF text streams (.pdf) via bounded literal-string extraction
"""
from __future__ import annotations

from dataclasses import dataclass
import email
from email import policy
from html.parser import HTMLParser
import io
import json
import os
from pathlib import Path
import re
import stat
import xml.etree.ElementTree as ET
import zipfile
import zlib

PLAIN_TEXT_EXTENSIONS = {
    ".txt", ".log", ".csv", ".md", ".yaml", ".yml", ".py",
    ".js", ".ts", ".sql", ".ini", ".cfg", ".toml", ".sh",
}
STRUCTURED_EXTENSIONS = {".json", ".html", ".htm", ".xml", ".eml", ".docx", ".odt", ".pdf"}
SUPPORTED_EXTENSIONS = PLAIN_TEXT_EXTENSIONS | STRUCTURED_EXTENSIONS

MAX_ARCHIVE_ENTRIES = 250
MAX_COMPRESSION_RATIO = 25.0


@dataclass(frozen=True)
class ExtractionResult:
    supported: bool
    format: str
    lines: list[str]
    truncated: bool = False
    warning: str = ""


class _HTMLTextExtractor(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self._skip_depth = 0
        self.chunks: list[str] = []

    def handle_starttag(self, tag: str, attrs) -> None:
        if tag.lower() in {"script", "style"}:
            self._skip_depth += 1

    def handle_endtag(self, tag: str) -> None:
        if tag.lower() in {"script", "style"} and self._skip_depth > 0:
            self._skip_depth -= 1
        elif tag.lower() in {"p", "div", "br", "li", "tr", "h1", "h2", "h3"}:
            self.chunks.append("\n")

    def handle_data(self, data: str) -> None:
        if self._skip_depth == 0 and data:
            self.chunks.append(data)


def _strip_html(raw_html: str) -> list[str]:
    parser = _HTMLTextExtractor()
    parser.feed(raw_html)
    text = "".join(parser.chunks)
    return [line.strip() for line in text.splitlines() if line.strip()]


def _safe_open_bytes(path: Path, max_bytes: int) -> bytes | None:
    if path.is_symlink():
        return None
    flags = os.O_RDONLY | getattr(os, "O_BINARY", 0) | getattr(os, "O_NOFOLLOW", 0)
    try:
        fd = os.open(path, flags)
        with os.fdopen(fd, "rb") as stream:
            meta = os.fstat(stream.fileno())
            if not stat.S_ISREG(meta.st_mode) or meta.st_size > max_bytes:
                return None
            return stream.read(max_bytes)
    except OSError:
        return None


def _extract_xml_bytes(xml_bytes: bytes) -> list[str]:
    text_str = xml_bytes.decode("utf-8", errors="replace")
    if "<!ENTITY" in text_str.upper() or "<!DOCTYPE" in text_str.upper():
        return []
    try:
        root = ET.fromstring(xml_bytes)
    except ET.ParseError:
        return []
    paragraphs: list[str] = []
    buf: list[str] = []
    for elem in root.iter():
        local = elem.tag.rsplit("}", 1)[-1]
        if elem.text and elem.text.strip():
            buf.append(elem.text.strip())
        if local in {"p", "h", "br", "tr"} and buf:
            paragraphs.append(" ".join(buf))
            buf = []
        if elem.tail and elem.tail.strip():
            buf.append(elem.tail.strip())
    if buf:
        paragraphs.append(" ".join(buf))
    return paragraphs


def _extract_zip_xml(raw: bytes, member_name: str, max_uncompressed_bytes: int) -> ExtractionResult:
    fmt = "docx" if member_name.startswith("word/") else "odt"
    try:
        with zipfile.ZipFile(io.BytesIO(raw)) as zf:
            infos = zf.infolist()
            if len(infos) > MAX_ARCHIVE_ENTRIES:
                return ExtractionResult(False, fmt, [], warning="archive entry limit exceeded")
            total_uncompressed = sum(i.file_size for i in infos)
            total_compressed = max(1, sum(max(1, i.compress_size) for i in infos))
            if total_uncompressed > max_uncompressed_bytes:
                return ExtractionResult(False, fmt, [], warning="archive uncompressed size exceeds safety cap")
            if (total_uncompressed / total_compressed) > MAX_COMPRESSION_RATIO and total_uncompressed > 65536:
                return ExtractionResult(False, fmt, [], warning="archive compression ratio exceeds zip-bomb guard")
            if member_name not in zf.namelist():
                return ExtractionResult(False, fmt, [], warning=f"missing {member_name}")
            info = zf.getinfo(member_name)
            if info.file_size > max_uncompressed_bytes:
                return ExtractionResult(False, fmt, [], warning="document XML exceeds safety cap")
            with zf.open(info, "r") as handle:
                xml_bytes = handle.read(max_uncompressed_bytes + 1)
                if len(xml_bytes) > max_uncompressed_bytes:
                    return ExtractionResult(False, fmt, [], warning="document stream exceeded declared size")
    except (zipfile.BadZipFile, KeyError, RuntimeError, OSError):
        return ExtractionResult(False, fmt, [], warning="corrupt or encrypted document archive")

    return ExtractionResult(True, fmt, _extract_xml_bytes(xml_bytes))


def _extract_eml(raw: bytes) -> ExtractionResult:
    msg = email.message_from_bytes(raw, policy=policy.default)
    lines: list[str] = []
    for hdr in ("From", "To", "Cc", "Subject", "Date", "Message-ID"):
        val = msg.get(hdr)
        if val:
            lines.append(f"{hdr}: {val}")
    if msg.is_multipart():
        for part in msg.walk():
            ctype = part.get_content_type()
            if part.get_content_disposition() == "attachment":
                fname = part.get_filename()
                if fname:
                    lines.append(f"[attachment: {fname}]")
                continue
            if ctype == "text/plain":
                payload = part.get_payload(decode=True) or b""
                lines.extend(
                    ln for ln in payload.decode(part.get_content_charset() or "utf-8", errors="replace").splitlines()
                    if ln
                )
            elif ctype == "text/html":
                payload = part.get_payload(decode=True) or b""
                lines.extend(_strip_html(payload.decode(part.get_content_charset() or "utf-8", errors="replace")))
    else:
        payload = msg.get_payload(decode=True)
        body = (
            payload.decode(msg.get_content_charset() or "utf-8", errors="replace")
            if isinstance(payload, bytes)
            else str(msg.get_payload())
        )
        if msg.get_content_type() == "text/html":
            lines.extend(_strip_html(body))
        else:
            lines.extend(ln for ln in body.splitlines() if ln)
    return ExtractionResult(True, "eml", lines)


_PDF_STREAM_RE = re.compile(rb"stream\r?\n(.*?)\r?\nendstream", re.DOTALL)
_PDF_LITERAL_RE = re.compile(rb"\(([^()\\]*(?:\\.[^()\\]*)*)\)")


def _extract_pdf(raw: bytes, max_uncompressed_bytes: int) -> ExtractionResult:
    if not raw.startswith(b"%PDF-"):
        return ExtractionResult(False, "pdf", [], warning="invalid PDF header")
    candidates: list[bytes] = [raw]
    budget = max_uncompressed_bytes
    for match in _PDF_STREAM_RE.finditer(raw):
        chunk = match.group(1)
        try:
            decomp = zlib.decompressobj()
            inflated = decomp.decompress(chunk, budget)
            if inflated and not decomp.unconsumed_tail:
                candidates.append(inflated)
                budget = max(0, budget - len(inflated))
                if budget == 0:
                    break
        except zlib.error:
            continue
    lines: list[str] = []
    seen: set[str] = set()
    for block in candidates:
        for m in _PDF_LITERAL_RE.finditer(block):
            txt = (
                m.group(1)
                .replace(rb"\(", b"(")
                .replace(rb"\)", b")")
                .replace(rb"\\", b"\\")
                .decode("latin-1", errors="replace")
                .strip()
            )
            if len(txt) >= 2 and txt not in seen:
                seen.add(txt)
                lines.append(txt)
    return ExtractionResult(True, "pdf", lines)


def extract_document_lines(path: Path, *, max_bytes: int = 1_048_576) -> ExtractionResult:
    suffix = path.suffix.lower()
    if suffix not in SUPPORTED_EXTENSIONS:
        return ExtractionResult(False, "unsupported", [], warning="unsupported file extension")
    raw = _safe_open_bytes(path, max_bytes)
    if raw is None:
        return ExtractionResult(False, suffix.lstrip("."), [], warning="unreadable, symlink, or exceeds max_bytes")

    max_uncompressed = min(max_bytes * 4, 8 * 1024 * 1024)
    if suffix in PLAIN_TEXT_EXTENSIONS:
        return ExtractionResult(True, suffix.lstrip("."), raw.decode("utf-8", errors="replace").splitlines())
    if suffix == ".json":
        try:
            parsed = json.loads(raw.decode("utf-8", errors="replace"))
            pretty = json.dumps(parsed, indent=2, ensure_ascii=False).splitlines()
            return ExtractionResult(True, "json", pretty)
        except json.JSONDecodeError:
            return ExtractionResult(True, "json", raw.decode("utf-8", errors="replace").splitlines())
    if suffix in {".html", ".htm"}:
        return ExtractionResult(True, "html", _strip_html(raw.decode("utf-8", errors="replace")))
    if suffix == ".xml":
        return ExtractionResult(True, "xml", _extract_xml_bytes(raw))
    if suffix == ".eml":
        return _extract_eml(raw)
    if suffix == ".docx":
        return _extract_zip_xml(raw, "word/document.xml", max_uncompressed)
    if suffix == ".odt":
        return _extract_zip_xml(raw, "content.xml", max_uncompressed)
    if suffix == ".pdf":
        return _extract_pdf(raw, max_uncompressed)
    return ExtractionResult(False, "unsupported", [])
