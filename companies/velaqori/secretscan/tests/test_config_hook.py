import subprocess

import pytest

from app.cli import main
from app.config import ConfigError, load
from app.gitstaged import GitError, install_hook, scan_staged
from app.scanner import scan

KEY = "ghp_" + "a" * 36


def git(repo, *a):
    subprocess.run(["git", "-C", str(repo), *a], check=True, capture_output=True)


def test_ignore_paths_disable_rules_and_inline_marker(tmp_path):
    (tmp_path / "a.md").write_text(f"{KEY}\n")
    (tmp_path / "fixtures").mkdir(); (tmp_path / "fixtures" / "b.md").write_text(f"{KEY}\n")
    (tmp_path / "c.md").write_text(f"{KEY}  # secretscan:ignore\n")
    (tmp_path / ".secretscan.json").write_text('{"ignore_paths": ["fixtures/*"]}')
    r = scan(tmp_path, config=load(tmp_path / ".secretscan.json"))
    assert [f.file for f in r.findings] == ["a.md"] and r.suppressed == 1
    assert any("fixtures/b.md" in s and "ignored by config" in s for s in r.skipped)   # visible, not silent
    (tmp_path / "d.json").write_text('{"disable_rules": ["github-token"]}')
    assert not scan(tmp_path, config=load(tmp_path / "d.json")).findings


def test_extra_rule_works_and_bad_config_is_rejected(tmp_path):
    p = tmp_path / "c.json"
    p.write_text('{"extra_rules": [{"code": "acme", "pattern": "ACME-[0-9]{6}"}]}')
    (tmp_path / "x.txt").write_text("id ACME-123456")
    assert [f.rule for f in scan(tmp_path, config=load(p)).findings] == ["acme"]
    for bad in ['{"nope": 1}', '[]', 'not json', '{"disable_rules": ["ghost"]}',
                '{"extra_rules": [{"code": "x", "pattern": "("}]}',
                '{"extra_rules": [{"code": "x", "pattern": "a*"}]}',
                '{"extra_rules": [{"code": "github-token", "pattern": "z"}]}']:
        p.write_text(bad)
        with pytest.raises(ConfigError):
            load(p)


def test_bad_config_exits_2_not_clean(tmp_path):
    (tmp_path / ".secretscan.json").write_text("{broken")
    assert main([str(tmp_path)]) == 2


def test_staged_scans_index_not_working_tree(tmp_path):
    git(tmp_path, "init", "-q")
    (tmp_path / "s.md").write_text(f"{KEY}\n")
    git(tmp_path, "add", "s.md")
    (tmp_path / "s.md").write_text("clean now\n")          # working tree cleaned after staging
    (tmp_path / "unstaged.md").write_text(f"{KEY}\n")       # never staged
    r = scan_staged(tmp_path, load(None))
    assert [(f.file, f.rule) for f in r.findings] == [("s.md", "github-token")]
    assert main([str(tmp_path), "--staged", "--fail-on-findings"]) == 1


def test_staged_outside_repo_is_error(tmp_path):
    assert main([str(tmp_path), "--staged"]) == 2


def test_install_hook_refuses_to_clobber(tmp_path):
    git(tmp_path, "init", "-q")
    hook = install_hook(tmp_path)
    assert hook.exists() and hook.stat().st_mode & 0o111
    install_hook(tmp_path)                                   # idempotent for our own hook
    hook.write_text("#!/bin/sh\necho mine\n")
    with pytest.raises(GitError):
        install_hook(tmp_path)
    assert "mine" in hook.read_text()


def test_installed_hook_blocks_a_real_commit(tmp_path):
    git(tmp_path, "init", "-q")
    git(tmp_path, "config", "user.email", "t@t"); git(tmp_path, "config", "user.name", "t")
    install_hook(tmp_path)
    (tmp_path / "s.md").write_text(f"{KEY}\n"); git(tmp_path, "add", "s.md")
    r = subprocess.run(["git", "-C", str(tmp_path), "commit", "-qm", "x"], capture_output=True, text=True)
    assert r.returncode != 0 and "GitHub token candidate" in r.stdout + r.stderr
    (tmp_path / "s.md").write_text("ok\n"); git(tmp_path, "add", "s.md")
    git(tmp_path, "commit", "-qm", "clean")
