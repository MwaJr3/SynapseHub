"""Optional `.secretscan.json`. Invalid config is an error (exit 2), never silently ignored."""
from __future__ import annotations

import fnmatch
import json
import re
from dataclasses import dataclass, field
from pathlib import Path

from .rules import DEFAULT_RULES, Rule

CONFIG_NAME = ".secretscan.json"
INLINE_IGNORE = "secretscan:ignore"
MAX_PATTERN_LEN = 300
KNOWN_KEYS = {"ignore_paths", "disable_rules", "extra_rules", "extensions"}


class ConfigError(ValueError):
    pass


@dataclass
class Config:
    ignore_paths: list[str] = field(default_factory=list)
    disable_rules: set[str] = field(default_factory=set)
    extra_rules: list[Rule] = field(default_factory=list)
    extensions: set[str] | None = None

    def rules(self) -> tuple[Rule, ...]:
        base = tuple(r for r in DEFAULT_RULES if r.code not in self.disable_rules)
        return base + tuple(self.extra_rules)

    def ignored(self, rel: str) -> bool:
        return any(fnmatch.fnmatch(rel, g) or fnmatch.fnmatch(rel.split("/")[-1], g) for g in self.ignore_paths)


def load(path: str | Path | None) -> Config:
    if path is None:
        return Config()
    p = Path(path)
    try:
        data = json.loads(p.read_text(encoding="utf-8"))
    except (OSError, ValueError) as exc:
        raise ConfigError(f"cannot read config {p}: {exc}") from exc
    if not isinstance(data, dict):
        raise ConfigError("config must be a JSON object")
    unknown = set(data) - KNOWN_KEYS
    if unknown:
        raise ConfigError(f"unknown config keys: {sorted(unknown)}")
    cfg = Config()
    ip = data.get("ignore_paths", [])
    dr = data.get("disable_rules", [])
    if not (isinstance(ip, list) and all(isinstance(x, str) for x in ip)):
        raise ConfigError("ignore_paths must be a list of strings")
    if not (isinstance(dr, list) and all(isinstance(x, str) for x in dr)):
        raise ConfigError("disable_rules must be a list of strings")
    known = {r.code for r in DEFAULT_RULES}
    bad = set(dr) - known
    if bad:
        raise ConfigError(f"disable_rules names unknown rules: {sorted(bad)}")
    cfg.ignore_paths, cfg.disable_rules = ip, set(dr)
    if "extensions" in data:
        ex = data["extensions"]
        if not (isinstance(ex, list) and all(isinstance(x, str) and x.startswith(".") for x in ex)):
            raise ConfigError("extensions must be a list of strings starting with '.'")
        cfg.extensions = {x.lower() for x in ex}
    for i, r in enumerate(data.get("extra_rules", [])):
        if not isinstance(r, dict) or not {"code", "pattern"} <= set(r):
            raise ConfigError(f"extra_rules[{i}] needs 'code' and 'pattern'")
        code, pat = str(r["code"]), str(r["pattern"])
        if code in known or any(code == e.code for e in cfg.extra_rules):
            raise ConfigError(f"extra_rules[{i}]: duplicate rule code {code!r}")
        if len(pat) > MAX_PATTERN_LEN:
            raise ConfigError(f"extra_rules[{i}]: pattern longer than {MAX_PATTERN_LEN} characters")
        try:
            rx = re.compile(pat)
        except re.error as exc:
            raise ConfigError(f"extra_rules[{i}]: invalid regex: {exc}") from exc
        if rx.search(""):
            raise ConfigError(f"extra_rules[{i}]: pattern matches the empty string")
        cfg.extra_rules.append(Rule(code, str(r.get("title", code)), rx,
                                    str(r.get("remediation", "Review and rotate if live."))))
    return cfg
