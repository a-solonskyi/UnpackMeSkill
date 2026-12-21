"""Build the distribution files from the plugin folder unpackme/ and tests/fictional.json.

Run from anywhere: python3 Distribution/build.py
Writes UnpackMe.txt (plain prompt), UnpackMe.html (offline viewer with the fictional example) unpackme.zip (the skill alone) and unpackme-plugin.zip (the plugin).
"""
import json
import sys
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

root = Path(__file__).resolve().parent.parent
out, skill = root / "Distribution", root / "unpackme/skills/unpackme"
sys.path.insert(0, str(skill / "scripts"))
from render import check  # noqa: E402

source = (skill / "SKILL.md").read_text(encoding="utf-8")
start, header, body = source.split("---\n", 2)
if start or "name: unpackme" not in header.splitlines() or not body.strip():
    raise ValueError("Check the skill header and body before packaging")
(out / "UnpackMe.txt").write_text(body.lstrip(), encoding="utf-8")

sample = json.loads((root / "tests/fictional.json").read_text(encoding="utf-8"))
check(sample)
template, slot = (skill / "assets/report.html").read_text(encoding="utf-8"), '"__UNPACKME_SAMPLE__"'
assert template.count(slot) == 1, "The report template has lost its sample slot"
(out / "UnpackMe.html").write_text(template.replace(slot, json.dumps(sample, ensure_ascii=False).replace("<", "\\u003c")), encoding="utf-8")

def pack(archive, folder, files):
    present = sorted(p.relative_to(folder).as_posix() for p in folder.rglob("*") if p.is_file() and p.name != ".DS_Store" and "__pycache__" not in p.parts)
    assert present == sorted(files), f"Unexpected files in {folder}: {present}"
    with ZipFile(out / archive, "w", ZIP_DEFLATED) as package:
        for name in files:
            package.write(folder / name, f"unpackme/{name}")


files = ["SKILL.md", "assets/report.html", "scripts/render.py"]
assert (root / "LICENSE").read_bytes() == (root / "unpackme/LICENSE").read_bytes(), "The two LICENSE files differ"
pack("unpackme.zip", skill, files)
pack("unpackme-plugin.zip", root / "unpackme", [".claude-plugin/plugin.json", "LICENSE", "README.md", "logo.png", *(f"skills/unpackme/{name}" for name in files)])
print("Built UnpackMe.txt, UnpackMe.html, unpackme.zip and unpackme-plugin.zip in Distribution/")
