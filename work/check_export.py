"""Check the self-contained browser app and local documentation links.

Run after `python -X utf8 work/build_visual.py`. The published page must be the
build output itself: one HTML file with inline code and data, no wrapper and no
network dependencies. External links for reading references are allowed.
"""
import re
from pathlib import Path

root = Path(__file__).resolve().parent.parent
published = (root / "outputs/planetary-positions.html").read_text(encoding="utf-8")
fragment_path = root / "work/planetary-positions.inline.html"
problems = []

if fragment_path.is_file() and fragment_path.read_text(encoding="utf-8").rstrip() not in published:
    problems.append("outputs/planetary-positions.html differs from the build. Run work/build_visual.py.")
if not published.startswith("<!DOCTYPE html>"):
    problems.append("The published page must be a complete HTML document.")
policy = re.search(r'<meta http-equiv="Content-Security-Policy" content="([^"]+)"', published)
if not policy or "default-src 'none'" not in policy.group(1) or re.search(r"https?:|\*", policy.group(1)):
    problems.append("The page must keep a Content-Security-Policy that blocks network access.")
network = {
    "external script": r"<script[^>]*\bsrc\s*=",
    "external stylesheet": r"<link\b[^>]*\bhref\s*=",
    "frame": r"<iframe\b|\bsrcdoc\s*=",
    "dynamic import": r"\bimport\s*\(\s*['\"`]",
    "network request": r"\bfetch\s*\(|\bXMLHttpRequest\b|\bnew\s+(?:WebSocket|EventSource|Worker)\b|\bsendBeacon\b",
    "remote CSS resource": r"@import\b|url\(\s*['\"]?(?:https?:)?//",
    "remote media": r"<(?:img|audio|video|source|embed|object)\b[^>]*\b(?:src|data)\s*=\s*['\"]?(?:https?:)?//",
    "wrapper host API": r"window\.openai|openai:set_globals|oaistatic\.com|unpkg\.com",
}
for label, pattern in network.items():
    if re.search(pattern, published):
        problems.append(f"Found a {label} in outputs/planetary-positions.html.")
for notice in ["MIT License", "Don Cross", "geonames.org", "creativecommons.org/licenses/by/4.0/", "gnu.org/licenses/agpl-3.0"]:
    if notice not in published:
        problems.append(f"Missing notice in the published page: {notice}")

for page in [*root.glob("*.md"), *(root / "docs").glob("*.md")]:
    content = page.read_text(encoding="utf-8")
    for link in re.findall(r'(?:\]\(|src=")([^)"\s]+)', content):
        if link.startswith(("https://", "http://")):
            continue
        name, _, anchor = link.partition("#")
        target = page.parent / name if name else page
        if not target.is_file():
            problems.append(f"{page.name}: missing {link}")
        elif anchor and target.suffix == ".md":
            headings = re.findall(r"^#+ (.+)$", target.read_text(encoding="utf-8"), re.M)
            if anchor not in [re.sub(r"[^\w -]", "", h.lower()).replace(" ", "-") for h in headings]:
                problems.append(f"{page.name}: missing heading {link}")

if problems:
    raise SystemExit("\n".join(problems))
print("Self-contained browser app and documentation links checked.")
