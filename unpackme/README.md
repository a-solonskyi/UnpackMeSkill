# UnpackMe

UnpackMe is one skill. It picks concrete moments from your own conversations, sorts them into eight life spheres and reads each through published psychology frameworks. You get a short reply in chat and `UnpackMe.html`, an interactive map that works offline.

In Claude Code, install it with:

```
/plugin install unpackme --marketplace a-solonskyi/UnpackMeSkill
```

## What it reads

The current chat and, when your assistant has a tool for searching past chats and it is turned on, your earlier chats. You can narrow this in the request. Some assistants search chats, saved memories and connected apps with one tool; the instruction tells the assistant to use the results that come from your chats and the memories drawn from them.

## What it runs and sends

It runs one Python script, `skills/unpackme/scripts/render.py`, which checks the result and writes the HTML file. The script uses only the Python standard library and makes no network requests. The HTML file blocks network requests and stores nothing. It holds personal reflections, including anything you said about your health, so share it only if you mean to.

## Example requests

- "Please, @UnpackMe" reviews every chat it can reach.
- "UnpackMe this chat" uses only the current conversation.
- "UnpackMe last month, use HEXACO" narrows the period and changes the personality inventory.
- "UnpackMe raw" returns the JSON result without the report.

## Limits

This is self-reflection, not assessment. It gives no scores, diagnoses or advice, and it declines to analyse other people. An interpretation can be wrong; every point shows what you said so you can check it.

## Links

The report and the chat reply each link to [Anima](https://anima.help/), a separate project. The links carry no tracking.

Report a problem at <https://github.com/a-solonskyi/UnpackMeSkill/issues>. Do not paste your own report there.
