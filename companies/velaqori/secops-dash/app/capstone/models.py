"""Domain model. `RunStatus` keeps 'clean' strictly separate from every non-success outcome."""
from __future__ import annotations

import hashlib
import json
from dataclasses import asdict, dataclass, field
from enum import Enum

SEVERITIES = ("critical", "high", "medium", "low", "info")
SEV_RANK = {s: i for i, s in enumerate(SEVERITIES)}


class RunStatus(str, Enum):
    CLEAN = "clean"                  # completed successfully, zero findings
    FINDINGS = "findings"            # completed successfully, findings present
    PARTIAL = "partial"              # completed but coverage incomplete (e.g. nothing parsed, files skipped)
    FAILED = "failed"                # crashed, timed out, produced unparseable output
    CANCELLED = "cancelled"
    UNAVAILABLE = "unavailable"      # module code/interpreter not found
    SKIPPED = "skipped"              # disabled, unconfigured or scope not authorised
    RUNNING = "running"

    @property
    def is_trustworthy_clean(self) -> bool:
        return self is RunStatus.CLEAN


@dataclass
class Finding:
    """Common finding schema shared by every module."""
    tool: str
    rule_id: str
    severity: str
    title: str
    location: str = ""
    evidence: str = ""        # already redacted by the source tool; never raw secrets
    remediation: str = ""
    source_ref: dict = field(default_factory=dict)  # original observation, preserved verbatim

    def __post_init__(self) -> None:
        if self.severity not in SEV_RANK:
            self.severity = "info"

    @property
    def fingerprint(self) -> str:
        """Stable identity used for de-duplication and cross-run comparison."""
        raw = "|".join((self.tool, self.rule_id, self.location))
        return hashlib.sha256(raw.encode()).hexdigest()[:16]

    def to_dict(self) -> dict:
        d = asdict(self)
        d["fingerprint"] = self.fingerprint
        return d


@dataclass
class AdapterResult:
    status: RunStatus
    findings: list[Finding] = field(default_factory=list)
    message: str = ""
    coverage: dict = field(default_factory=dict)

    def finalize(self) -> "AdapterResult":
        if self.status in (RunStatus.CLEAN, RunStatus.FINDINGS):
            self.status = RunStatus.FINDINGS if self.findings else RunStatus.CLEAN
        return self


def dumps(obj) -> str:
    return json.dumps(obj, sort_keys=True, default=str)
