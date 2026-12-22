"""Check an UnpackMe result and put it into the offline report.

    python3 render.py result.json               check only
    python3 render.py result.json UnpackMe.html check, then write the report

Checks structure, codes and references, never the truth of the prose. Standard library only.
"""
import json
import re
import sys
from pathlib import Path

TEMPLATE = Path(__file__).resolve().parent.parent / "assets" / "report.html"
SLOT = '"__UNPACKME_DATA__"'
SPHERES = set("career health family community romance growth meaning creativity".split())
EFFECTS = set("benefit cost vulnerability threat".split())
# Keep these codes in step with SKILL.md and the DOM table in assets/report.html (tests check this).
CODES = {name: set(codes.split()) for name, codes in {
    "motivation": "interest purpose pressure",
    "big5": "intellectual-curiosity aesthetic-sensitivity creative-imagination organization productiveness responsibility "
            "sociability assertiveness energy-level compassion respectfulness trust anxiety depression emotional-volatility",
    "hexaco": "sincerity fairness greed-avoidance modesty fearfulness anxiety dependence sentimentality social-self-esteem "
              "social-boldness sociability liveliness forgiveness gentleness flexibility patience organization diligence "
              "perfectionism prudence aesthetic-appreciation inquisitiveness creativity unconventionality",
    "values": "self-direction-thought self-direction-action stimulation hedonism achievement power-dominance power-resources "
              "face security-personal security-societal tradition conformity-rules conformity-interpersonal humility "
              "benevolence-caring benevolence-dependability universalism-concern universalism-nature universalism-tolerance",
    "narrative": "agency communion redemption contamination meaning",
    "present": "toward-desired toward-feared elsewhere",
    "selves": "hoped expected feared",
    "patterns": "acute-threat potential-threat sustained-threat loss frustrative-nonreward reward-responsiveness reward-learning "
              "reward-valuation habit attention perception declarative-memory working-memory language goal-maintenance "
              "response-inhibition performance-monitoring affiliation-attachment social-communication self-knowledge "
              "understanding-others arousal circadian-rhythms sleep-wakefulness motor-actions agency-ownership active-coping "
              "planning support-seeking positive-reframing acceptance humor self-distraction venting disengagement self-blame "
              "decide-rational decide-intuitive decide-dependent decide-avoidant decide-spontaneous",
}.items()}
LENSES = {"motivation", "traits", "values", "narrative", "present", "selves"}


def require(condition, message):
    if not condition:
        raise ValueError(message)


def fields(obj, names, where):
    require(isinstance(obj, dict) and set(obj) == set(names.split()), f"{where} needs exactly these fields: {names}")


def prose(value):
    return isinstance(value, str) and bool(value.strip())


def short(value, words, where):
    require(prose(value) and len(value) <= 24 and len(value.split()) <= words,
            f"{where} must be {'one word' if words == 1 else 'one or two words'} of at most 24 characters")


def check(data):
    fields(data, "version scope chats model self episodes comparisons question", "The result")
    require(type(data["version"]) is int and data["version"] == 4, "version must be 4")
    require(prose(data["scope"]) and prose(data["question"]), "scope and question must be text")
    require(data["model"] in ("big5", "hexaco"), "model must be big5 or hexaco")
    chats = data["chats"]
    require(type(chats) is int and chats > 0, "chats must be a positive whole number")
    require(isinstance(data["episodes"], list) and isinstance(data["comparisons"], list), "episodes and comparisons must be lists")
    seen = {}
    for episode in data["episodes"]:
        key = episode.get("id") if isinstance(episode, dict) else None
        fields(episode, "id chat turn kind spheres word context evidence lenses patterns effects", f"Episode {key}")
        require(isinstance(key, str) and re.fullmatch(r"e[1-9][0-9]*", key) and key not in seen, f"Episode id {key!r} is invalid or repeated")
        chat = episode["chat"]
        require(isinstance(chat, str) and re.fullmatch(r"c[1-9][0-9]*", chat) and int(chat[1:]) <= chats, f"{key} chat must be c1 to c{chats}")
        require(type(episode["turn"]) is int and episode["turn"] >= 0, f"{key} turn must be a whole number, 0 when unknown")
        require(episode["kind"] in ("account", "choice"), f"{key} kind must be account or choice")
        spheres = episode["spheres"]
        require(isinstance(spheres, list) and spheres and all(isinstance(k, str) for k in spheres) and len(set(spheres)) == len(spheres) and set(spheres) <= SPHERES, f"{key} spheres must be distinct known sphere keys")
        short(episode["word"], 1, f"{key} word")
        require(prose(episode["context"]) and prose(episode["evidence"]), f"{key} needs context and evidence")
        lenses, effects = episode["lenses"], episode["effects"]
        require(isinstance(lenses, dict) and set(lenses) <= LENSES, f"{key} lenses must use the six lens keys")
        for lens, reading in lenses.items():
            fields(reading, "code text", f"{key} {lens}")
            allowed = CODES[data["model"] if lens == "traits" else lens]
            require(isinstance(reading["code"], str) and reading["code"] in allowed, f"{key} {lens} code {reading['code']!r} is not in the {data['model'] if lens == 'traits' else lens} list")
            require(prose(reading["text"]), f"{key} {lens} needs text")
        readings = episode["patterns"]
        require(isinstance(readings, list) and len(readings) <= 4, f"{key} patterns must be a list of at most four readings")
        for item in readings:
            fields(item, "code text", f"{key} pattern")
            require(isinstance(item["code"], str) and item["code"] in CODES["patterns"], f"{key} pattern code {item['code']!r} is not in the patterns list")
            require(prose(item["text"]), f"{key} pattern needs text")
        codes = {item["code"] for item in readings}
        require(len(codes) == len(readings), f"{key} repeats a pattern")
        require(isinstance(effects, dict) and set(effects) <= EFFECTS, f"{key} effects must use benefit, cost, vulnerability or threat")
        for name, effect in effects.items():
            fields(effect, "word text", f"{key} {name}")
            short(effect["word"], 2, f"{key} {name} word")
            require(prose(effect["text"]), f"{key} {name} needs text")
        seen[key] = {**lenses, **({"patterns": codes} if codes else {})}
    me, used = data["self"], {(lens, e["lenses"][lens]["code"]) for e in data["episodes"] for lens in ("present", "selves") if lens in e["lenses"]}
    fields(me, "figure desired feared present", "self")
    require(me["figure"] in ("female", "male", "neutral"), "self figure must be female, male or neutral")
    now = {("selves", "expected"), *(("present", code) for code in CODES["present"])}
    for name, sources in {"desired": {("selves", "hoped")}, "feared": {("selves", "feared")}, "present": now}.items():
        require(isinstance(me[name], str) and len(me[name]) <= 160, f"self {name} must be text of at most 160 characters")
        require(prose(me[name]) == bool(used & sources), f"self {name} needs text when an episode supports it and must be empty when none does")
    for code, needs in (("toward-desired", "hoped"), ("toward-feared", "feared")):
        require(("present", code) not in used or ("selves", needs) in used, f"{code} needs an episode with the {needs} self")
    for pattern in data["comparisons"]:
        fields(pattern, "title lens episodes relation observation alternative", "Each comparison")
        ids, lens = pattern["episodes"], pattern["lens"]
        require(prose(pattern["title"]) and len(pattern["title"]) <= 80, "Each comparison needs a title of at most 80 characters")
        require(isinstance(ids, list) and len(ids) >= 2 and all(isinstance(i, str) for i in ids) and len(set(ids)) == len(ids), "A comparison needs two or more distinct episode ids")
        require(isinstance(lens, str) and lens in LENSES | {"patterns"} and all(lens in seen.get(i, {}) for i in ids), f"Comparison {pattern['title']!r}: every episode must exist and carry {lens}")
        require(pattern["relation"] in ("repeat", "contrast"), "relation must be repeat or contrast")
        if lens == "patterns" and pattern["relation"] == "repeat":
            require(set.intersection(*(seen[i]["patterns"] for i in ids)), f"Comparison {pattern['title']!r}: a repeat needs one pattern that every episode carries")
        require(prose(pattern["observation"]) and prose(pattern["alternative"]), "A comparison needs an observation and an alternative")


def render(data, out):
    check(data)
    page = TEMPLATE.read_text(encoding="utf-8")
    require(page.count(SLOT) == 1, "The report template has lost its data slot")
    safe = json.dumps(data, ensure_ascii=False).replace("<", "\\u003c")  # data can never close its <script> tag
    Path(out).write_text(page.replace(SLOT, safe), encoding="utf-8")


if __name__ == "__main__":
    if len(sys.argv) not in (2, 3):
        sys.exit(__doc__)
    try:
        result = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
        if len(sys.argv) == 3:
            render(result, sys.argv[2])
            print(f"Wrote {sys.argv[2]}. It opens offline in any browser. The prose itself still needs the reader's check.")
        else:
            check(result)
            print("Valid UnpackMe result. The prose itself still needs the reader's check.")
    except (ValueError, OSError) as exc:
        sys.exit(f"Cannot use this result: {exc}")
