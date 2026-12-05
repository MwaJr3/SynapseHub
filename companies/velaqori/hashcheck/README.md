# HashCheck

Compute and verify file hashes (project 2 of the 20-tool cybersecurity portfolio).

```
python -m app.cli digest file1 file2
python -m app.cli verify file <expected-hash>
python -m app.cli manifest SHA256SUMS --base ./downloads
```

Design notes: streaming reads, `hmac.compare_digest`, weak algorithms (MD5/SHA-1) opt-in, manifest entries cannot
escape the base directory, and every failure (unreadable file, malformed hash, empty manifest) is an *error*, never a
match. A matching digest only proves integrity relative to where the expected value came from; it does not prove
authenticity — verify signatures for that.
