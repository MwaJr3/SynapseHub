"""Lab sample: safe equivalents."""
import ast
import json
import subprocess


def calc(expr):
    return ast.literal_eval(expr)


def load(blob):
    return json.loads(blob)


def ping(host):
    subprocess.run(["ping", "-c", "1", host], check=False)
