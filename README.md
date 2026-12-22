# UnpackMe

## Start here: Claude / ChatGPT / any other assistant

**[Open the UnpackMe page](https://claude.ai/artifact/Dz3cdgMa5PG3ucFVwC2B6W)**

1. Choose **Copy instruction**.
2. Paste it into a new chat with your assistant and send it.
3. Copy the code block from the reply, paste it on the same page and choose **Show my map**. If you get a file instead, drop it on the page or use **Choose a file**.

The map covers only the chats your assistant can search. Claude searches past chats only on a paid plan with **Search and reference chats** turned on in Settings. The page saves nothing, so keep the chat if you want to open the map again.

UnpackMe turns your own conversations with an AI assistant into an interactive map of yourself. It picks concrete moments where you made a decision or described an experience, sorts them into eight life spheres and reads each one through established psychology frameworks: possible selves, narrative identity, Self-Determination Theory, the Big Five (or HEXACO), Schwartz's values, RDoC, coping and decision styles. Every point on the map links back to what you actually said, so you can check it, correct it or disagree.

![The Life view of the fictional example](tests/browser/screenshots/01-life.png)

It gives no scores, diagnoses or advice. A missing sphere means it did not come up in your chats, nothing more.

## Install

Installing is optional. With the plugin or skill, your assistant gives you the map as a file, with nothing to paste back.

### Claude (web, desktop, phone)

You need a paid plan for chat history.

1. In Claude, open **Settings → Capabilities** (in newer layouts **Settings → Your Claude**). Turn on **Code execution and file creation** and **Search and reference chats**.
2. Download `unpackme-plugin.zip` from the [releases page](https://github.com/a-solonskyi/UnpackMeSkill/releases).
3. Open [your plugins](https://claude.ai/customize/plugins/yours), choose **Add → Upload plugin** and pick the ZIP.
4. Start a new chat outside any project and write **"Please, @UnpackMe"**. Claude searches your past chats, builds the result and gives you `UnpackMe.html` to download. Open it in any browser.

Add "this chat only" or "last month" to narrow the review. Add "use HEXACO" to switch personality inventories. Add "raw" to get the JSON only. Chats inside a project are searched only within that project, and incognito chats are never searched.

### Claude Code

```
/plugin install unpackme --marketplace a-solonskyi/UnpackMeSkill
```

Claude Code sees only the current session, not your claude.ai history, so the map will be small.

### ChatGPT

OpenAI's help page lists skill uploads for Business, Enterprise, Healthcare and Edu workspaces.

1. Download `unpackme.zip` from the [releases page](https://github.com/a-solonskyi/UnpackMeSkill/releases).
2. In ChatGPT, open **Plugins → Skills**, choose **Add → Upload from your computer** and pick the ZIP.
3. Start a new chat and write **"UnpackMe this chat"**, or **"Please, UnpackMe"** if its memory settings let it refer to your past chats. ChatGPT decides which past chats it looks at, so earlier chats may be covered only in part.

On other plans, use [the UnpackMe page](#start-here-claude--chatgpt--any-other-assistant).

### Codex

```sh
codex plugin marketplace add a-solonskyi/UnpackMeSkill
codex plugin add unpackme@unpackme
```

Codex sees only the current session.

### Any other assistant

Use [the UnpackMe page](https://claude.ai/artifact/Dz3cdgMa5PG3ucFVwC2B6W). To work offline, download the same page, [`Distribution/UnpackMe.html`](Distribution/UnpackMe.html), and open it in a browser. The instruction alone is in [`Distribution/UnpackMe.txt`](Distribution/UnpackMe.txt).

## What the map shows

- **Life:** a globe where each moment sits between its life spheres, labelled with a one-word reading.
- **Self:** two statues made of particles, a discus thrower for the self you said you hope to become and a fighter with a snake for the one you fear. The flow of what you do now runs between them and feeds the one your moments lead to.
- **Mind:** motivation, personality or values, one framework at a time, with its domains orbiting the globe and lines to the moments read through them.
- **Patterns:** the same moments on stacked layers, split into what you did and what you said, and grouped by patterns such as habit, self-knowledge or checking your own work. These follow RDoC, a research framework of the US National Institute of Mental Health. Above them are layers for how you coped with difficulties, how you made decisions, and the repeats and contrasts found between moments.
- **Strengths & Gaps:** the moments regroup into what went well, costs, conditions that made things harder and outside obstacles.

Open any point to read the paraphrase, the framework readings, the comparisons it belongs to (each with another explanation) and a correction you can copy into your next chat. The **?** button at bottom left explains what was reviewed, how to read the map, its limits and privacy. The chat reply ends with one question for you to answer.

## Privacy

Nothing leaves the AI tool you already use. UnpackMe has no server, account or tracking. The HTML file blocks all network requests and stores nothing; the only links are two to [Anima](https://anima.help/), a separate project, and opening one simply visits its website. Your AI provider still processes the chat under its own settings. The file contains your personal reflections, so share it only if you mean to. See [the privacy policy](PRIVACY.md).

## Licence and credits

UnpackMe is released under the [MIT License](LICENSE).

The Self statues are drawn from two photographs on Wikimedia Commons: [Homme combattant un serpent](https://commons.wikimedia.org/wiki/File:Mus%C3%A9e_Camille_Claudel_08092019_Gabriel_Jules_Thomas_1893_Homme_combattant_un_serpent_1_7867.jpg) (Gabriel-Jules Thomas, 1893), photo by Vassil, CC0; and the [Discobolus Lancellotti](https://commons.wikimedia.org/wiki/File:Discobolus_Lancelotti_Massimo.jpg), photo by Marie-Lan Nguyen, public domain. The typefaces are Tektur and a renamed subset of Play, both under the SIL Open Font License 1.1.

## Develop

Read [CLAUDE.md](CLAUDE.md) and [the methodology](METHODOLOGY.md) first. From the repository root:

```sh
python3 Distribution/build.py                 # builds UnpackMe.txt, UnpackMe.html and the two ZIPs
python3 -m unittest discover -s tests         # contract, escaping and code-list checks
node tests/browser/walkthrough.mjs            # the report in headless Chrome; add --shots to refresh screenshots
python3 unpackme/skills/unpackme/scripts/render.py result.json UnpackMe.html   # check and draw any result
```

The browser walkthrough needs Node 22+ and Google Chrome (set `CHROME=/path/to/chrome` if it is not in the default macOS place). This version has not yet been run end to end in a live Claude account.
