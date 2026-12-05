"""Lab sample: deliberately unsafe patterns for the passive scanner. Never run this file."""
import pickle
import subprocess


def calc(expr):
    return eval(expr)


def load(blob):
    return pickle.loads(blob)


def ping(host):
    subprocess.run(f"ping -c 1 {host}", shell=True)
