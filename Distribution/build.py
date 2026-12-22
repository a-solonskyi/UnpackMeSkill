"""Build the distribution files from the plugin folder unpackme/ and tests/fictional.json.

Run from anywhere: python3 Distribution/build.py
Writes UnpackMe.txt (plain prompt), UnpackMe.html (the page published as an artifact: the prompt to copy, the viewer and the fictional example), unpackme.zip (the skill alone) and unpackme-plugin.zip (the plugin).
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
# The pasted prompt shares everything with the skill except the last section: a chat has no script to run, so the reply is the JSON itself.
common, reply = body.lstrip().split("## 6. Reply\n")
prompt = common + """## 6. Reply

Reply with the complete JSON and nothing else, in one code block I can copy. If it is too long for one reply, give it to me as a .json file.
"""
(out / "UnpackMe.txt").write_text(prompt, encoding="utf-8")

sample = json.loads((root / "tests/fictional.json").read_text(encoding="utf-8"))
check(sample)
page = (skill / "assets/report.html").read_text(encoding="utf-8")
about = "UnpackMe turns a person's own AI chats into an interactive self-reflection map. Copy the instruction, send it to Claude or ChatGPT, paste the code block from the reply and explore the map. Dark page with a particle globe and a fictional example."
for slot, value in {
    '"__UNPACKME_SAMPLE__"': json.dumps(sample, ensure_ascii=False).replace("<", "\\u003c"),
    '"__UNPACKME_PROMPT__"': json.dumps({"text": prompt}, ensure_ascii=False).replace("<", "\\u003c"),
    "<title>UnpackMe</title>": f'<title>UnpackMe</title>\n<meta name="claude:search" content="{about}">',
}.items():
    assert page.count(slot) == 1, f"The report template has lost {slot}"
    page = page.replace(slot, value)
(out / "UnpackMe.html").write_text(page, encoding="utf-8")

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
