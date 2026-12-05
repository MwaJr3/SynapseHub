"""Configuration with safe defaults: nothing is enabled and no scope is authorised until configured."""
from __future__ import annotations

import json
from dataclasses import asdict, dataclass, field
from pathlib import Path

DEFAULTS = {
    "enabled_modules": [],            # explicit opt-in per module
    "allowed_roots": [],              # a module may only touch paths under these roots
    "excluded_paths": [],
    "module_scopes": {},              # module id -> {"path": "..."}; validated against allowed_roots
    "timeout_seconds": 60,
    "max_output_bytes": 2_000_000,
    "retention_runs": 200,
    "report_dir": "reports",
    "external_integrations": {},      # disabled by default; none are implemented without a key
    "schedule": {"enabled": False, "interval_minutes": 0},
}


@dataclass
class Config:
    data: dict = field(default_factory=lambda: json.loads(json.dumps(DEFAULTS)))

    @classmethod
    def load(cls, path: str | Path) -> "Config":
        p = Path(path)
        cfg = cls()
        if p.exists():
            cfg.update(json.loads(p.read_text()))
        return cfg

    def update(self, patch: dict) -> None:
        unknown = set(patch) - set(DEFAULTS)
        if unknown:
            raise ValueError(f"unknown config keys: {sorted(unknown)}")
        for key, value in patch.items():
            if key in ("timeout_seconds", "max_output_bytes", "retention_runs"):
                if not isinstance(value, int) or value <= 0:
                    raise ValueError(f"{key} must be a positive integer")
            if key in ("enabled_modules", "allowed_roots", "excluded_paths") and not all(isinstance(v, str) for v in value):
                raise ValueError(f"{key} must be a list of strings")
            self.data[key] = value

    def save(self, path: str | Path) -> None:
        Path(path).write_text(json.dumps(self.data, indent=2))

    def __getitem__(self, key: str):
        return self.data[key]

    def as_dict(self) -> dict:
        return asdict(self)["data"]


def within(path: str, roots: list[str]) -> bool:
    """True only if the resolved path sits under a resolved allowed root (blocks ../ and symlink escapes)."""
    try:
        resolved = Path(path).resolve()
    except OSError:
        return False
    for root in roots:
        try:
            resolved.relative_to(Path(root).resolve())
            return True
        except ValueError:
            continue
    return False
