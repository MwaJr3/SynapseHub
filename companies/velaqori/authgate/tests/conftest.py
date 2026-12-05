import os
import sys
from pathlib import Path

os.environ.setdefault("AUTHGATE_INSECURE_COOKIES", "1")  # TestClient speaks http
os.environ.setdefault("AUTHGATE_SCRYPT_N", "1024")       # fast hashing in tests
os.environ.setdefault("AUTHGATE_DB", ":memory:")
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
