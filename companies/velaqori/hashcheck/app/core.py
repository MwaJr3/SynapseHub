"""Hash computation and verification. Streaming reads; constant-time comparison; weak algorithms opt-in."""
from __future__ import annotations

import hashlib
import hmac
import re
from dataclasses import dataclass
from pathlib import Path

STRONG = ("sha256", "sha384", "sha512", "sha3_256", "blake2b")
WEAK = ("md5", "sha1")   # fine for accidental-corruption checks, not for adversarial integrity
HEX_LEN = {"sha256": 64, "sha384": 96, "sha512": 128, "sha3_256": 64, "blake2b": 128, "md5": 32, "sha1": 40}


class HashError(ValueError):
    pass


def digest_file(path: str | Path, algo: str = "sha256", allow_weak: bool = False, chunk: int = 1 << 20) -> str:
    if algo in WEAK and not allow_weak:
        raise HashError(f"{algo} is not collision-resistant; pass --allow-weak only for non-adversarial checks.")
    if algo not in STRONG and algo not in WEAK:
        raise HashError(f"unsupported algorithm {algo!r}")
    p = Path(path)
    if not p.is_file():
        raise HashError(f"not a regular file: {path}")
    h = hashlib.new(algo)
    with p.open("rb") as fh:
        while block := fh.read(chunk):
            h.update(block)
    return h.hexdigest()


def infer_algo(expected: str) -> str | None:
    """Infer from hex length only when unambiguous (64 hex could be sha256 or sha3_256 -> default sha256)."""
    for algo in ("sha256", "sha512", "sha384", "sha1", "md5"):
        if HEX_LEN[algo] == len(expected):
            return algo
    return None


@dataclass
class Result:
    path: str
    status: str      # match | mismatch | error
    algo: str = ""
    expected: str = ""
    actual: str = ""
    detail: str = ""


def verify(path: str, expected: str, algo: str | None = None, allow_weak: bool = False) -> Result:
    expected = expected.strip().lower()
    if not re.fullmatch(r"[0-9a-f]+", expected):
        return Result(path, "error", detail="expected value is not hexadecimal")
    algo = algo or infer_algo(expected)
    if algo is None:
        return Result(path, "error", detail=f"cannot infer algorithm from a {len(expected)}-hex-digit value")
    if len(expected) != HEX_LEN.get(algo, -1):
        return Result(path, "error", algo, expected, detail=f"{algo} digests are {HEX_LEN.get(algo)} hex digits")
    try:
        actual = digest_file(path, algo, allow_weak)
    except (HashError, OSError) as exc:
        return Result(path, "error", algo, expected, detail=str(exc))
    ok = hmac.compare_digest(actual, expected)
    return Result(path, "match" if ok else "mismatch", algo, expected, actual)


_LINE = re.compile(r"^([0-9a-fA-F]{32,128})\s+\*?(.+)$")


def verify_manifest(manifest: str | Path, base: str | Path | None = None, algo: str | None = None,
                    allow_weak: bool = False) -> list[Result]:
    """Verify a `sha256sum`-format manifest. Entries may not escape the base directory."""
    mpath = Path(manifest)
    root = Path(base) if base else mpath.parent
    results: list[Result] = []
    for n, line in enumerate(mpath.read_text(encoding="utf-8").splitlines(), 1):
        if not line.strip() or line.startswith("#"):
            continue
        m = _LINE.match(line.strip())
        if not m:
            results.append(Result(f"line {n}", "error", detail="unparseable manifest line"))
            continue
        digest, name = m.groups()
        target = (root / name).resolve()
        try:
            target.relative_to(root.resolve())
        except ValueError:
            results.append(Result(name, "error", detail="path escapes the manifest directory (refused)"))
            continue
        results.append(verify(str(target), digest, algo, allow_weak))
    return results
