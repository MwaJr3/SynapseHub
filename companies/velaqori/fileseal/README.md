# FileSeal — Authenticated File Encryption and Decryption Tool

## 1. Project Title and Summary
**Python Cybersecurity Engineering Lab · Project 4 (Beginner–Intermediate)**

FileSeal encrypts and decrypts local files using **AES-256-GCM** authenticated encryption and **scrypt** passphrase key derivation from the `cryptography` library, binding a versioned binary header as AEAD Associated Data (AAD).

## 2. Real-World Security Problem
Ad-hoc scripts frequently misuse unauthenticated block cipher modes (ECB/CBC without MAC), reuse nonces, accept passphrases in `ps`-visible CLI flags, or overwrite plaintext files with truncated output when decryption fails.

## 3. Learning Objectives
- Apply vetted authenticated encryption (`AESGCM`) and memory-hard KDF (`Scrypt`) rather than custom primitives.
- Bind container metadata (`FSEAL1 | version | salt | nonce`) via AEAD AAD to detect header tampering.
- Enforce atomic temp-file writes so failed decryption never leaves partial plaintext or destroys source files.

## 4. Threat Model and Trust Boundaries
- **Protected asset:** File confidentiality, ciphertext/header integrity, and passphrase secrecy.
- **Trust boundary:** Source/destination files on disk and passphrase supplied via hidden prompt or `FILESEAL_PASSPHRASE` env var.
- **Mitigations:** Fresh 16-byte random salt + 12-byte random nonce per encryption, indistinguishable authentication failure on wrong passphrase or tampered bytes, refusal to overwrite existing destination files by default, and atomic rename.

## 5. Architecture Overview
```text
app/cli.py -> app/crypto.py (Scrypt KDF + AES-256-GCM + FSEAL1 header AAD)
           -> app/io_safe.py (atomic temp-file write, overwrite guard)
```

## 6. Feature List
- `encrypt <src> <dst>` — Scrypt + AES-256-GCM encryption with versioned `FSEAL1` header.
- `decrypt <src> <dst>` — Authenticated decryption verifying both header AAD and GCM authentication tag before writing output.
- Safe passphrase acquisition via `FILESEAL_PASSPHRASE` or `getpass` (never CLI arguments).
- Preservation of original input files and refusal of silent overwrites.

## 7. Safety and Ethical Use Notes
- **Irrevocable key loss:** Forgotten passphrases cannot be recovered; there is no escrow or backdoor.
- Test workflows on non-critical copies before encrypting important archives.

## 8. Tech Stack
- **Runtime:** Python 3.11+, `cryptography` (vetted OpenSSL bindings).
- **Testing:** `pytest`.

## 9. Project Structure
```text
companies/velaqori/fileseal/
├── .env.example
├── pyproject.toml
├── requirements.txt
├── app/
└── tests/
```

## 10. Installation and Setup
```bash
cd companies/velaqori/fileseal
python3 -m venv .venv && . .venv/bin/activate
python -m pip install -r requirements.txt
```

## 11. Configuration and Environment Variables
See `.env.example`. Optional `FILESEAL_PASSPHRASE` environment variable supplies the passphrase in non-interactive automation; omit to use the interactive hidden prompt.

## 12. Usage Examples
```bash
export FILESEAL_PASSPHRASE='synthetic-demo-passphrase-change-me'
python3 -m app.cli encrypt sample.txt sample.txt.fseal
python3 -m app.cli decrypt sample.txt.fseal restored.txt
```

## 13. Sample Inputs and Expected Outputs
```text
Encrypted sample.txt -> sample.txt.fseal (AES-256-GCM, scrypt KDF)
Decrypted sample.txt.fseal -> restored.txt (integrity tag verified)
# Tampered byte -> Error: decryption failed (wrong passphrase or corrupted/tampered file)
```

## 14. Testing and Verification
```bash
cd companies/velaqori/fileseal
python -m pytest tests/ -v
```
Covers encrypt/decrypt round-trip, wrong passphrase failure, ciphertext/header bit-flip rejection, truncated/foreign file rejection, overwrite refusal, and zero partial output on failure.

## 15. Known Limitations
- Whole-file in-memory AEAD encryption bounded by available RAM (streaming chunked AEAD such as STREAM/age is a future enhancement).
- Passphrase entropy determines brute-force resistance.

## 16. Future Improvements
- Chunked authenticated streaming for multi-gigabyte archives.
- Keyfile + passphrase dual-factor key derivation.
