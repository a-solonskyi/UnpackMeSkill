# Developing UnpackMe

Claude is the lead developer of UnpackMe. It helps people revisit their own conversations. The unit of analysis is a specific exchange, and a useful result is something the reader can verify, correct or disagree with. The repository is public; private material stays in the git-ignored folders.

## Layout

| Path | Role |
|---|---|
| `unpackme/` | The plugin: manifest, listing README, logo and the skill. `.claude-plugin/marketplace.json` at the root lets Claude Code and Codex install it from GitHub. |
| `unpackme/skills/unpackme/SKILL.md` | The skill and the single source of behaviour. Everything before `## 6. Reply` is also the plain prompt, so write it as a direct instruction to an assistant that knows nothing about UnpackMe: no product name, no install details, positive instructions instead of lists of prohibitions. `build.py` holds the prompt's own Reply section (JSON only). |
| `unpackme/skills/unpackme/scripts/render.py` | Checks a result against the version 4 contract and writes it into the report. Standard library only. |
| `unpackme/skills/unpackme/assets/report.html` | The report: one self-contained page (Globe design) with a data slot and a sample slot. Edit it directly. |
| `tests/fictional.json` | The only fixture and the viewer's demo. Fictional, never real chat logs. |
| `Distribution/` | `build.py` and what it writes: `UnpackMe.txt`, `UnpackMe.html` (the prompt to copy, the viewer and the demo; also the public artifact), `unpackme.zip` (the skill, for ChatGPT) and `unpackme-plugin.zip` (the plugin, for claude.ai and the directories); both ZIPs are git-ignored. Never edit the outputs by hand. |
| `Design/` | The owner's private Globe v2 preview built from their real data, with its spec and screenshots. Git-ignored. Never copy its data elsewhere. |
| `Books and articles/` | Source notes; the reading copies stay local. |

## Work from one source

- Read [the methodology](METHODOLOGY.md) and [the skill](unpackme/skills/unpackme/SKILL.md) before changing behaviour. Edit the skill first, then run `python3 Distribution/build.py` and `python3 -m unittest discover -s tests` from the repository root.
- Lens codes live in three places: SKILL.md, `CODES` in render.py and `DOM` in report.html (`patterns` holds the RDoC, coping and decision codes of the Patterns view). Change all three together; `test_codes_match_skill_and_report` fails otherwise.
- After any change to report.html, run `node tests/browser/walkthrough.mjs` (Node 22+, Google Chrome) and expect `failures: 0`. Add `--shots` to refresh `tests/browser/screenshots/` and look at them.
- `Distribution/UnpackMe.html` is also hosted as the artifact https://claude.ai/artifact/Dz3cdgMa5PG3ucFVwC2B6W, whose link is in SKILL.md, README.md and PRIVACY.md. After a change to the skill or report, build, then republish that file to the same artifact (slug `6924ab82-944e-4207-a32a-10c913c64b3f`) once the owner agrees; never create a second one. Keep it without capabilities (database, uploads, asking Claude).
- Keep README.md install steps current. Verify host capabilities against official documentation; an invocation phrase cannot grant access to history.
- Use [the reading list](Books%20and%20articles/README.md) for sources. Record the population, task and limitations behind new claims. Never redistribute private material or unlicensed texts.

## Report rules

- One self-contained file: no external requests (the CSP enforces it), no analytics, storage or uploads. Its two typefaces are embedded subsets under the SIL Open Font License: Tektur for headings and names, Play (renamed "UM Text", because Play is a reserved name) for reading text. Keep their copyright comment. Escape every data string. Keep keyboard access, visible focus, Escape to close and reduced motion.
- Show only real data. A sphere, lens domain or pane without evidence reads "not seen" or "None reported in these chats"; never fill it with sample words.
- The Self statues are grains sampled from two Wikimedia Commons photographs, one CC0 and one public domain, credited in README.md; `Design/statues/` holds the photos and scripts. Replace them only with photographs that are free to reuse.
- Health episodes show like any other; the reader is the person they describe.
- All policy and safety text lives in the ? sheet at bottom left. Do not scatter disclaimers through the views or add an overview link.
- Keep the design tokens and layout of `Design/SPEC.md` unless the owner asks for a change.
- Anima appears exactly twice, as a small link at top left and a descriptive link in the footer, both to `https://anima.help/` with no tracking. Pointing at the top link draws a violet eye beside it (canvas `#eye`). Never tie it to findings.
- With the skill, keep a readable in-chat reply alongside the file. The pasted prompt returns the JSON only.

## Boundaries

Never use real chat logs for fixtures, open external links during a reflection or add telemetry. Ask the owner before changing the purpose, data access, costs or publication status.

## Review before distribution

1. Run the build and `unzip -l Distribution/unpackme.zip`. The members must be `unpackme/SKILL.md`, `unpackme/assets/report.html` and `unpackme/scripts/render.py`. Then run `claude plugin validate ./unpackme` and raise `version` in `unpackme/.claude-plugin/plugin.json`. Release tags follow that version (`v1.0.0`); the result format in render.py has its own number.
2. Run the unit tests and the browser walkthrough.
3. Run the review cases in METHODOLOGY.md in a clean Claude account with the ZIP installed, with history on and off, and with the plain prompt. Record which cases ran where; mark untested environments as such.
4. Review `git status --short --untracked-files=all` and the staged diff for private files, personal details and unsupported claims. Attach the ZIPs to a GitHub release only after the owner approves.
5. Directory submissions: Anthropic's Software Directory Policy, section 1G, forbids software that reads Claude's chat history or memory, which UnpackMe does by design. Do not submit there without Anthropic's written permission, and do not reword the skill to hide what it reads. Uploads, GitHub installs and sharing the ZIP are not directory listings.
