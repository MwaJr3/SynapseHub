"""Tests: intake, custody, provenance, bounded document extraction, security guards, and signed reports."""
from __future__ import annotations

import json
import zipfile

import pytest

from app.cli import main as cli_main
from app.intake import IntakeError, hash_file
from app.services import EvidenceError, EvidenceStore


@pytest.fixture()
def store(tmp_path):
    return EvidenceStore(str(tmp_path / "e.db"))


def test_collect_and_custody_log_with_provenance(store, tmp_path):
    f = tmp_path / "doc.txt"
    f.write_text("important", encoding="utf-8")
    r = store.add_evidence(
        str(f),
        "analyst-a",
        notes="case-42",
        source="workstation-07",
        acquisition_method="logical-copy",
    )
    assert r["duplicate_of"] is None
    assert r["source"] == "workstation-07"
    assert r["acquisition_method"] == "logical-copy"
    rows = store.conn.execute("SELECT * FROM custody_log").fetchall()
    assert rows[0]["action"] == "collected" and rows[0]["actor"] == "analyst-a"


def test_duplicate_detection_by_content(store, tmp_path):
    a = tmp_path / "a.bin"
    a.write_bytes(b"same content")
    b = tmp_path / "copy.bin"
    b.write_bytes(b"same content")
    r1 = store.add_evidence(str(a), "analyst")
    r2 = store.add_evidence(str(b), "analyst")
    assert r2["duplicate_of"] == r1["id"]


def test_hash_verification_match_and_mismatch(store, tmp_path):
    f = tmp_path / "doc.txt"
    f.write_text("original", encoding="utf-8")
    r = store.add_evidence(str(f), "analyst")
    ok = store.verify_hash(r["id"], "analyst")
    assert ok["match"] is True and "NOT prove" in ok["note"]
    f.write_text("tampered!", encoding="utf-8")
    bad = store.verify_hash(r["id"], "analyst")
    assert bad["match"] is False
    actions = [a["result"] for a in store.report()["actions"]]
    assert any("MISMATCH" in a for a in actions)


def test_source_evidence_read_only_and_symlink_rejected(store, tmp_path):
    f = tmp_path / "doc.txt"
    f.write_text("original", encoding="utf-8")
    store.add_evidence(str(f), "analyst")
    assert f.read_text(encoding="utf-8") == "original"

    link = tmp_path / "link.txt"
    link.symlink_to(f)
    with pytest.raises(IntakeError):
        store.add_evidence(str(link), "analyst")


def test_timeline_is_metadata_labelled(store, tmp_path):
    f = tmp_path / "doc.txt"
    f.write_text("x", encoding="utf-8")
    r = store.add_evidence(str(f), "analyst")
    store.log_action(r["id"], "review", "analyst", "opened in viewer")
    report = store.report()
    assert len(report["timeline"]) == 2
    assert any("not proof of chronology" in lim for lim in report["limitations"])


def test_errors(store, tmp_path):
    with pytest.raises(IntakeError):
        store.add_evidence(str(tmp_path / "missing"), "x")
    with pytest.raises(EvidenceError):
        store.verify_hash(999, "x")
    with pytest.raises(EvidenceError):
        store.log_action(999, "x", "y")
    f = tmp_path / "d.txt"
    f.write_text("x", encoding="utf-8")
    r = store.add_evidence(str(f), "x")
    assert store.search("d.txt")[0]["id"] == r["id"]
    assert hash_file(f) == r["sha256"]


def test_search_includes_supported_text_content_and_line_numbers(store, tmp_path):
    f = tmp_path / "incident.txt"
    f.write_text("ordinary note\nindicator=DEMO-IOC-742\nsecond occurrence DEMO-IOC-742\n", encoding="utf-8")
    evidence = store.add_evidence(str(f), "analyst")

    matches = store.search("demo-ioc-742")

    assert len(matches) == 1
    assert matches[0]["id"] == evidence["id"]
    assert {"field": "content", "line_numbers": [2, 3]} in matches[0]["matches"]


def test_extract_and_search_eml_docx_odt_html_and_pdf_with_redaction(store, tmp_path):
    # 1. RFC 5322 .eml
    eml = tmp_path / "alert.eml"
    eml.write_text(
        "From: soc@example.test\n"
        "To: ir@example.test\n"
        "Subject: Triage CASE-8841\n"
        "Content-Type: text/plain; charset=utf-8\n\n"
        "Observed indicator CASE-8841 with api_key=SYNTHETIC-LEAKED-KEY-001\n",
        encoding="utf-8",
    )
    ev_eml = store.add_evidence(str(eml), "analyst")
    ext_eml = store.extract_text(ev_eml["id"], "analyst")
    assert ext_eml["supported"] is True
    assert any("CASE-8841" in ln for ln in ext_eml["lines"])
    assert all("SYNTHETIC-LEAKED-KEY-001" not in ln for ln in ext_eml["lines"])

    # 2. .docx (OpenXML)
    docx = tmp_path / "handoff.docx"
    with zipfile.ZipFile(docx, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        zf.writestr(
            "word/document.xml",
            '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">'
            "<w:body><w:p><w:r><w:t>Forensic marker DOCX-9912</w:t></w:r></w:p></w:body></w:document>",
        )
    ev_docx = store.add_evidence(str(docx), "analyst")
    assert store.search("docx-9912")[0]["id"] == ev_docx["id"]

    # 3. .odt (OpenDocument)
    odt = tmp_path / "notes.odt"
    with zipfile.ZipFile(odt, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        zf.writestr(
            "content.xml",
            '<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0" '
            'xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0">'
            "<office:body><office:text><text:p>Artifact ODT-3310</text:p></office:text></office:body>"
            "</office:document-content>",
        )
    ev_odt = store.add_evidence(str(odt), "analyst")
    assert store.search("odt-3310")[0]["id"] == ev_odt["id"]

    # 4. .html (strips script tags)
    html_file = tmp_path / "page.html"
    html_file.write_text(
        "<html><script>alert('EVIL-SCRIPT-99')</script><body><p>Visible HTML-5521</p></body></html>",
        encoding="utf-8",
    )
    ev_html = store.add_evidence(str(html_file), "analyst")
    assert store.search("html-5521")[0]["id"] == ev_html["id"]
    assert store.search("evil-script-99") == []

    # 5. .pdf (uncompressed text stream)
    pdf = tmp_path / "summary.pdf"
    pdf.write_bytes(b"%PDF-1.4\n1 0 obj\n<< /Length 44 >>\nstream\nBT (Incident PDF-7744) Tj ET\nendstream\n%%EOF\n")
    ev_pdf = store.add_evidence(str(pdf), "analyst")
    assert store.search("pdf-7744")[0]["id"] == ev_pdf["id"]


def test_zip_bomb_and_xxe_doctype_rejected_safely(store, tmp_path):
    # High compression ratio archive (> 25x over > 64 KiB) rejected by zip-bomb guard
    bomb = tmp_path / "bomb.docx"
    with zipfile.ZipFile(bomb, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        zf.writestr("word/document.xml", "<p>" + ("A" * 200_000) + "</p>")
    ev_bomb = store.add_evidence(str(bomb), "analyst")
    res = store.extract_text(ev_bomb["id"], "analyst")
    assert res["supported"] is False
    assert "bomb" in res["warning"] or "ratio" in res["warning"]

    # XML with DOCTYPE/ENTITY rejected without expansion
    xxe = tmp_path / "xxe.xml"
    xxe.write_text('<!DOCTYPE foo [<!ENTITY xxe "boom">]><root>&xxe;</root>', encoding="utf-8")
    ev_xxe = store.add_evidence(str(xxe), "analyst")
    res_xxe = store.extract_text(ev_xxe["id"], "analyst")
    assert res_xxe["lines"] == []


def test_search_skips_oversized_and_unsupported_files(store, tmp_path):
    large = tmp_path / "large.txt"
    large.write_text("needle " * 100, encoding="utf-8")
    binary = tmp_path / "archive.bin"
    binary.write_bytes(b"needle")
    store.add_evidence(str(large), "analyst")
    store.add_evidence(str(binary), "analyst")

    assert store.search("needle", max_bytes=16) == []


def test_search_rejects_empty_query_and_invalid_limits(store):
    with pytest.raises(EvidenceError):
        store.search("  ")
    with pytest.raises(ValueError):
        store.search("needle", max_bytes=0)


def test_cli_collect_extract_and_hmac_signed_report(tmp_path, monkeypatch, capsys):
    db_path = tmp_path / "cli.db"
    sample = tmp_path / "note.txt"
    sample.write_text("Forensic CLI check", encoding="utf-8")
    monkeypatch.setenv("IFLOW_HMAC_SECRET", "synthetic-forensic-hmac-key")

    assert cli_main(["--db", str(db_path), "collect", str(sample), "--actor", "ir-lead", "--source", "srv-1"]) == 0
    collected = json.loads(capsys.readouterr().out)
    assert cli_main(["--db", str(db_path), "extract", str(collected["id"]), "--actor", "ir-lead"]) == 0
    capsys.readouterr()
    assert cli_main(["--db", str(db_path), "report", "--hmac-key-env", "IFLOW_HMAC_SECRET"]) == 0
    rep = json.loads(capsys.readouterr().out)
    assert len(rep["hmac_sha256"]) == 64
