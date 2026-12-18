"""Review tracked files, staged data and optionally all reachable Git history.

No matching values are printed. Pair this focused check with a secrets scanner
and a manual review of images and commit metadata before publication.
"""
import argparse
import html
import re
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--history", action="store_true", help="Include all locally reachable commits")
parser.add_argument("--messages-since", help="Check new commit messages after this base SHA for session links")
args = parser.parse_args()


def git(*parts):
    return subprocess.check_output(["git", *parts], cwd=ROOT)


forbidden = re.compile(
    r"(^|/)(\.env(?:\..*)?|node_modules|pythonlibs|__pycache__|profiles|\.venv)(/|$)"
    r"|\.(pem|pfx|key|p12|pyc)$|(^|/)(birth[-_]?profiles?|saved[-_]?profiles?)\.",
    re.I,
)
patterns = {
    "private session reference": r"(?im)^\s*Claude-Session\s*:|https?://(?:www\.)?claude\.ai/(?:code|chat)/[\w-]+",
    # A quoted OS user-directory root alone does not identify a user.
    # Require a component for that case, while still flagging other drive paths.
    "personal path": r"""(?i)(?:\b[a-z]:[\\/](?!/|Users[\\/]['"])(?=[^\s'"])|/(?:Users|home)/[^/\s'"]+)""",
    "email address": r"(?i)\b[\w.+-]+@(?!users\.noreply\.github\.com\b)[\w.-]+\.[a-z]{2,}\b",
    "embedded birth details": r"""(?i)\b(?:birthDate|birthTime|birthPlace|dateOfBirth)["']?\s*[:=]\s*["'][^'"]+['"]""",
    "populated profiles": r"""(?i)\bprofiles["']?\s*:\s*\[\s*[\[{'"]""",
    "private key": r"-----BEGIN (?:[A-Z0-9]+ )*PRIVATE KEY-----",
    "access token": r"\b(?:gh[pousr]_[a-zA-Z0-9]{36,}|github_pat_[\w]{50,}|AKIA[A-Z0-9]{16}|sk-[\w-]{32,})",
}
findings = set()
seen = set()


def scan(name, contents, revision):
    if forbidden.search(name):
        findings.add((revision, name, "excluded file"))
    if contents in seen:
        return
    seen.add(contents)
    if b"\0" in contents:
        return
    text = html.unescape(contents.decode(errors="replace"))
    # Retain the upstream MIT attribution verbatim in the app. Only the
    # complete copyright line is exempt from the email check.
    if name == "outputs/planetary-positions.html":
        text = re.sub(r"(?m)^\s*Copyright \(c\) 2019-2023 Don Cross <cosinekitty[@]gmail\.com>\s*$", "", text)
    for label, pattern in patterns.items():
        if re.search(pattern, text):
            findings.add((revision, name, label))


for line in git("ls-files", "-s", "-z").decode().split("\0"):
    if not line:
        continue
    info, name = line.split("\t", 1)
    oid = info.split()[1]
    scan(name, git("cat-file", "blob", oid), "index")
    path = ROOT / name
    if path.is_file() and not path.is_symlink():
        scan(name, path.read_bytes(), "working tree")

if args.messages_since:
    if not re.fullmatch(r"[0-9a-fA-F]{40}", args.messages_since):
        parser.error("--messages-since requires a full commit SHA")
    for rev in git("rev-list", args.messages_since + "..HEAD").decode().splitlines():
        message = git("show", "-s", "--format=%B", rev).decode(errors="replace")
        if re.search(patterns["private session reference"], message):
            findings.add((rev[:9], "commit message", "private session reference"))

if args.history:
    checked = set()
    for rev in git("rev-list", "--all").decode().splitlines():
        meta = git("show", "-s", "--format=%ae%n%ce%n%B", rev).decode()
        author, committer, message = meta.split("\n", 2)
        if any(not address.endswith("@users.noreply.github.com") for address in (author, committer)):
            findings.add((rev[:9], "commit metadata", "review email"))
        scan("commit message", message.encode(), rev[:9])
        for line in git("ls-tree", "-rz", rev).decode().split("\0"):
            if not line:
                continue
            info, name = line.split("\t", 1)
            _, kind, oid = info.split()
            if kind == "blob" and (name, oid) not in checked:
                checked.add((name, oid))
                scan(name, git("cat-file", "blob", oid), rev[:9])

for finding in sorted(findings):
    print(" | ".join(finding))
print(f"Reviewed {len(seen)} unique file or message versions. Flags: {len(findings)}")
raise SystemExit(1 if findings else 0)
