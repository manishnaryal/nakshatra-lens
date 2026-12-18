"""Check the browser export and local documentation links without the Codex plugin."""
import argparse
import html
import re
from pathlib import Path

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--refresh", action="store_true", help="Replace the app inside the existing export")
args = parser.parse_args()
root = Path(__file__).resolve().parent.parent
fragment = (root / "work/planetary-positions.inline.html").read_text(encoding="utf-8")
destination = root / "outputs/planetary-positions.html"
export = destination.read_text(encoding="utf-8")
if args.refresh:
    start = html.escape('<div id="planetary-compass">')
    end = html.escape("\n<script>\n[wrapper boundary removed from history]")
    if export.count(start) != 1 or export.count(end) != 1:
        raise SystemExit("Unknown browser wrapper. Re-export using the Visualize plugin.")
    a, b = export.index(start), export.index(end)
    if a >= b or not html.escape(fragment).startswith(start) or not fragment.rstrip().endswith("</script>"):
        raise SystemExit("Invalid fragment or wrapper. Export left unchanged.")
    export = export[:a] + html.escape(fragment) + export[b:]
    destination.write_text(export, encoding="utf-8")
if export.count(html.escape(fragment)) != 1:
    raise SystemExit("The browser copy differs from the build. See CONTRIBUTING.md.")

for page in [*root.glob("*.md"), *(root / "docs").glob("*.md")]:
    content = page.read_text(encoding="utf-8")
    for link in re.findall(r'(?:\]\(|src=")([^)"\s]+)', content):
        if link.startswith(("https://", "http://")):
            continue
        name, _, anchor = link.partition("#")
        target = page.parent / name if name else page
        if not target.is_file():
            raise SystemExit(f"{page.name}: missing {link}")
        if anchor and target.suffix == ".md":
            headings = re.findall(r"^#+ (.+)$", target.read_text(encoding="utf-8"), re.M)
            if anchor not in [re.sub(r"[^\w -]", "", h.lower()).replace(" ", "-") for h in headings]:
                raise SystemExit(f"{page.name}: missing heading {link}")
print("Browser copy and documentation links match.")
