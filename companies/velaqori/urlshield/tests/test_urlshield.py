"""Tests: feature extraction, training/evaluation, honesty framing."""
from __future__ import annotations

import numpy as np
import pytest

from app.dataset import generate
from app.features import extract
from app.model import ModelError, load, save, train


def test_features_are_structural_and_offline():
    f = extract("https://secure-1234.verify-account.tk/login?id=99")
    d = f.as_dict()
    assert d["has_suspicious_tld"] == 1.0
    assert d["has_ip_host"] == 0.0
    f2 = extract("http://192.168.0.1/admin")
    assert f2.as_dict()["has_ip_host"] == 1.0


def test_empty_url_rejected():
    with pytest.raises(ValueError):
        extract("   ")


def test_dataset_is_deterministic_and_labelled():
    u1, l1 = generate(60, seed=7)
    u2, l2 = generate(60, seed=7)
    assert u1 == u2 and l1 == l2
    assert set(l1) == {0, 1}


def test_train_eval_and_predict_with_honesty(tmp_path):
    urls, labels = generate(300)
    feats = np.array([extract(u).values for u in urls])
    model = train(feats, np.array(labels), threshold=0.5)
    assert model.evaluation.f1 > 0.8        # synthetic separable data
    assert "SYNTHETIC" in model.dataset_note
    result = model.predict("https://verify-9999.bank-confirm.ga/login")
    assert result["label"] in ("flagged-suspicious", "not-flagged")
    assert "NOT proof" in result["disclaimer"] and "NOT a safety guarantee" in result["disclaimer"]


def test_threshold_gates_flagging():
    urls, labels = generate(300)
    feats = np.array([extract(u).values for u in urls])
    model = train(feats, np.array(labels), threshold=0.5)
    strict = model.predict("http://login-verify.top/confirm", threshold=0.99)
    assert strict["threshold"] == 0.99


def test_model_round_trip(tmp_path):
    urls, labels = generate(300)
    feats = np.array([extract(u).values for u in urls])
    model = train(feats, np.array(labels))
    path = str(tmp_path / "m.model")
    save(path, model)
    restored = load(path)
    assert restored.predict("https://example.org/docs")["label"] == \
        model.predict("https://example.org/docs")["label"]


def test_small_dataset_rejected():
    with pytest.raises(ModelError):
        train(np.zeros((5, 12)), np.zeros(5))


# ---- safe model format + leakage ---------------------------------------------------------------
import json
import pickle

from app.cli import main
from app.features import domain_group
from app.model import _grouped_split


def _trained(grouped=True):
    urls, labels = generate(300)
    feats = np.array([extract(u).values for u in urls])
    return urls, labels, train(feats, np.array(labels), urls=urls if grouped else None)


def test_pickle_model_is_refused_and_never_loaded(tmp_path):
    ran = tmp_path / "pwned"

    class Evil:
        def __reduce__(self):
            return (open, (str(ran), "w"))
    p = tmp_path / "evil.model"
    p.write_bytes(pickle.dumps(Evil()))
    with pytest.raises(ModelError, match="never unpickles"):
        load(str(p))
    assert not ran.exists()


def test_saved_model_is_plain_json_and_round_trips(tmp_path):
    _, _, model = _trained()
    p = str(tmp_path / "m.json")
    save(p, model)
    doc = json.loads(open(p).read())
    assert doc["format"] == "urlshield-model" and len(doc["params"]["coef"]) == 12
    a, b = model.predict("http://login-verify.top/confirm"), load(p).predict("http://login-verify.top/confirm")
    assert a["phishing_probability_estimate"] == b["phishing_probability_estimate"]


@pytest.mark.parametrize("mutate", [
    lambda d: d["params"].update(coef=[1.0]),                       # wrong length
    lambda d: d["params"].update(scale=[0.0] * 12),                 # divide by zero
    lambda d: d["params"].update(mean=[float("nan")] * 12),         # non-finite
    lambda d: d.update(feature_names=["a"]),                        # different feature set
    lambda d: d.update(version=99),
    lambda d: d.pop("params"),
])
def test_tampered_model_rejected(tmp_path, mutate):
    _, _, model = _trained()
    p = tmp_path / "m.json"; save(str(p), model)
    doc = json.loads(p.read_text()); mutate(doc); p.write_text(json.dumps(doc))
    with pytest.raises(ModelError):
        load(str(p))


def test_grouped_split_keeps_sites_apart_and_reports_it():
    urls, labels, model = _trained(grouped=True)
    assert model.evaluation.leakage["split"] == "grouped-by-domain"
    assert model.evaluation.leakage["shared_domains"] == 0
    assert model.evaluation.leakage["train_test_duplicate_urls"] == 0
    split = _grouped_split([domain_group(u) for u in urls], np.array(labels), 42)
    tr, te = split
    assert not {domain_group(urls[i]) for i in tr} & {domain_group(urls[i]) for i in te}


def test_random_split_is_labelled_as_leaky():
    _, _, model = _trained(grouped=False)
    assert model.evaluation.leakage["split"] == "random"
    assert any("inflates" in n for n in model.evaluation.notes)


def test_cli_train_then_check_and_legacy_error(tmp_path, capsys):
    m = str(tmp_path / "u.model")
    assert main(["train", "--model", m]) == 0
    assert main(["check", "http://verify-1234.login-verify.top/login", "--model", m]) == 0
    legacy = tmp_path / "old.model"; legacy.write_bytes(pickle.dumps({"x": 1}))
    assert main(["check", "http://a.b", "--model", str(legacy)]) == 2
