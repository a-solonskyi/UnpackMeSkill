import json
import re
import tempfile
import unittest
from pathlib import Path

from unpackme.skills.unpackme.scripts.render import CODES, check, render

ROOT = Path(__file__).resolve().parent.parent

EMPTY = {"figure": "neutral", "desired": "", "feared": "", "present": ""}


class ContractTest(unittest.TestCase):
    def setUp(self):
        self.data = json.loads((ROOT / "tests/fictional.json").read_text(encoding="utf-8"))
        self.ep = self.data["episodes"][0]

    def bad(self, /, **change):
        with self.assertRaises(ValueError):
            check(dict(self.data, **change))

    def test_fictional_result(self):
        check(self.data)

    def test_no_examples(self):
        check(dict(self.data, self=EMPTY, episodes=[], comparisons=[]))

    def test_unknown_turn(self):
        check(dict(self.data, episodes=[dict(self.ep, turn=0)], comparisons=[], self=EMPTY))
        self.bad(episodes=[dict(self.ep, turn=-1)], comparisons=[], self=EMPTY)

    def test_prompt_is_the_skill_with_a_json_reply(self):
        prompt = (ROOT / "Distribution/UnpackMe.txt").read_text(encoding="utf-8")
        skill = (ROOT / "unpackme/skills/unpackme/SKILL.md").read_text(encoding="utf-8")
        self.assertIn(prompt.split("## 6. Reply")[0], skill)
        self.assertNotRegex(prompt, "UnpackMe|Anima|render.py|HEXACO")

    def test_bad_episode(self):
        for change in ({"chat": "c11"}, {"turn": True}, {"spheres": ["unknown"]}, {"spheres": [["career"]]},
                       {"word": "Very curious"}, {"word": ""}, {"lenses": {"traits": "Open-mindedness"}},
                       {"lenses": {"traits": {"code": "honesty", "text": "x"}}},
                       {"lenses": {"traits": {"code": "sincerity", "text": "HEXACO facet in a Big Five result"}}},
                       {"lenses": {"rdoc": {"code": "cognitive", "text": "x"}}}, {"lenses": {"motivation": {"code": ["interest"], "text": "x"}}},
                       {"patterns": {}}, {"patterns": [{"code": "cognitive", "text": "x"}]}, {"patterns": [{"code": "habit", "text": ""}]},
                       {"patterns": [{"code": "habit", "text": "x"}] * 2},
                       {"patterns": [{"code": c, "text": "x"} for c in ("habit", "loss", "arousal", "language", "attention")]},
                       {"effects": {"cost": "No word"}}, {"effects": {"risk": {"word": "High", "text": "x"}}}):
            with self.subTest(change=change):
                self.bad(episodes=[dict(self.ep, **change)], comparisons=[])

    def test_hexaco_facets_need_hexaco_model(self):
        episode = dict(self.ep, lenses={"traits": {"code": "sincerity", "text": "Said what I meant."}})
        check(dict(self.data, model="hexaco", episodes=[episode], comparisons=[], self=EMPTY))

    def test_bad_comparison(self):
        pattern = self.data["comparisons"][0]
        for change in ({"episodes": ["e1", "e1"]}, {"episodes": ["e1", "e2"]}, {"episodes": ["e1", {"id": "e5"}]},
                       {"lens": "narrative"}, {"alternative": ""}, {"title": "x" * 81}, {"relation": "trend"}):
            with self.subTest(change=change):
                self.bad(comparisons=[dict(pattern, **change)])

    def test_self_needs_support(self):
        me = self.data["self"]
        for change in ({"figure": "woman"}, {"desired": ""}, {"feared": "x" * 161}, {"present": None}):
            with self.subTest(change=change):
                self.bad(self=dict(me, **change))
        for code in ("hoped", "feared"):  # a direction or a summary without the self it refers to
            episodes = [dict(e, lenses={k: v for k, v in e["lenses"].items() if v["code"] != code}) for e in self.data["episodes"]]
            with self.subTest(removed=code):
                self.bad(episodes=episodes, comparisons=[])
                self.bad(episodes=episodes, comparisons=[], self=dict(me, **{"desired" if code == "hoped" else "feared": ""}))

    def test_pattern_repeat_needs_a_shared_code(self):
        pattern = next(c for c in self.data["comparisons"] if c["lens"] == "patterns")
        self.bad(comparisons=[dict(pattern, episodes=["e1", "e2"])])
        check(dict(self.data, comparisons=[dict(pattern, episodes=["e1", "e2"], relation="contrast")]))

    def test_render_keeps_data_inert(self):
        episode = dict(self.ep, context="</script><script>alert(1)</script>")
        with tempfile.TemporaryDirectory() as folder:
            out = Path(folder) / "report.html"
            render(dict(self.data, episodes=[episode], comparisons=[], self=EMPTY), out)
            page = out.read_text(encoding="utf-8")
        self.assertNotIn("__UNPACKME_DATA__", page)
        self.assertNotIn("</script><script>alert", page)
        self.assertIn("\\u003c/script>", page)

    def test_codes_match_skill_and_report(self):
        skill = (ROOT / "unpackme/skills/unpackme/SKILL.md").read_text(encoding="utf-8")
        report = (ROOT / "unpackme/skills/unpackme/assets/report.html").read_text(encoding="utf-8")
        table = report[report.index("const DOM = {"):report.index("const reduced")]
        heads = list(re.finditer(r"^  (\w+): \[", table, re.M))
        for head, nxt in zip(heads, heads[1:] + [None]):
            block = table[head.end():nxt.start() if nxt else None]
            listed = {code for group in re.findall(r"\['\w+', '[^']*', '[^']*', \[([^\]]*)\]", block) for code in re.findall(r"'([a-z-]+)'", group)}
            self.assertEqual(listed, CODES[head.group(1)], head.group(1))
        for name, codes in CODES.items():
            for code in codes:
                with self.subTest(lens=name, code=code):
                    self.assertRegex(skill, rf"(?<![a-z-]){re.escape(code)}(?![a-z-])")


if __name__ == "__main__":
    unittest.main()
