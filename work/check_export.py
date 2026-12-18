"""Check the self-contained browser app and local documentation links.

The committed page must be exactly what the current sources build. This script
rebuilds the app into a temporary folder with `work/build_visual.py --out` and
compares every byte with outputs/planetary-positions.html, so an edit to the
template, any embedded module (work/*.js, work/*.cjs) or the bundled JSON data
fails the check until the app is rebuilt. Modification times are not used:
checkouts reset them, and the byte comparison already covers every input the
build reads. The page must also be one HTML file with inline code and data, no
wrapper and no network dependencies. External links for reading references are
allowed.
"""
import re
import subprocess
import sys
import tempfile
from pathlib import Path

root = Path(__file__).resolve().parent.parent
published_path = root / "outputs/planetary-positions.html"
published_bytes = published_path.read_bytes()
published = published_bytes.decode("utf-8")
fragment_path = root / "work/planetary-positions.inline.html"
problems = []


def first_difference(a, b):
    """Byte offset and line of the first difference between two byte strings."""
    offset = next((i for i, (x, y) in enumerate(zip(a, b)) if x != y), min(len(a), len(b)))
    return offset, a[:offset].count(b"\n") + 1


with tempfile.TemporaryDirectory(prefix="nakshatra-lens-build-") as folder:
    build = subprocess.run([sys.executable, "-X", "utf8", str(root / "work/build_visual.py"), "--out", folder],
                           capture_output=True, text=True, encoding="utf-8")
    if build.returncode:
        raise SystemExit("Could not rebuild the app for comparison:\n" + build.stdout + build.stderr)
    rebuilt = (Path(folder) / "planetary-positions.html").read_bytes()
    rebuilt_fragment = (Path(folder) / "planetary-positions.inline.html").read_bytes()

if rebuilt != published_bytes:
    offset, line = first_difference(rebuilt, published_bytes)
    problems.append(
        f"outputs/planetary-positions.html is stale: it differs from a fresh build at byte {offset} (line {line}); "
        f"fresh build {len(rebuilt)} bytes, committed {len(published_bytes)} bytes. Run work/build_visual.py.")
# The local preview fragment is untracked, but a stale one would mislead previews.
if fragment_path.is_file() and fragment_path.read_bytes() != rebuilt_fragment:
    problems.append("work/planetary-positions.inline.html is stale. Run work/build_visual.py.")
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
engine = root / "work/node_modules/astronomy-engine/astronomy.browser.min.js"
if engine.read_text(encoding="utf-8") not in published:
    problems.append("The bundled Astronomy Engine must retain the complete upstream file and notice.")
for notice in ["MIT License", "Don Cross", "geonames.org", "selected and reformatted",
               "Swiss Ephemeris by Astrodienst", "creativecommons.org/licenses/by/4.0/",
               "gnu.org/licenses/agpl-3.0", "github.com/manishnaryal/nakshatra-lens"]:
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
