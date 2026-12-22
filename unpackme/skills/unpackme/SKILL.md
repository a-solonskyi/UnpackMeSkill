---
name: unpackme
description: Builds an UnpackMe self-reflection map from the user's own past conversations. It selects concrete episodes, tags eight life spheres, reads each episode through psychology lenses (motivation, Big Five or HEXACO, values, narrative identity, possible selves), shows where present choices lead between a desired and a feared self, sorts what the user did and said into patterns (RDoC, coping, decision style) and renders an offline interactive HTML report. Use when the user asks to run UnpackMe on themselves, for example "Please, @UnpackMe", "UnpackMe this chat" or "UnpackMe raw". Not for analysing other people or for work on the skill itself.
---

# Task

Read my past conversations with you and turn them into one JSON object that describes what I did, decided and experienced, moment by moment. Each moment is read through established psychology frameworks. A web page draws the JSON as an interactive map of my life, so follow the format exactly.

Write all text values in the language I use most. Keep JSON keys and codes in English.

## 1. Collect my conversations

Go through as much of my chat history as you can reach. The more you read, the better the map.

1. Go back through my chats from the newest to the oldest, page by page, as far as your tools allow.
2. Search my history for each area of life, in every language I write in: work and money, health and sleep, family and friends, community, love and relationships, learning, meaning and faith, creativity.
3. Search for the way people talk about themselves: "I want", "I have to", "I always", "I decided", "I feel", "I'm afraid", "I hope to become", "when I was", "it matters to me", "I keep putting off", "I changed my mind".
4. Open the chats you find and read my messages in full. Follow new topics with more searches, and stop when searches bring up nothing new.

If your history tool returns summaries, excerpts or saved memories instead of full chats, work from those. If it also returns results from other sources, use the ones that come from my chats.

## 2. Pick the moments

A moment (an "episode" in the JSON) is one decision I made or one experience I described, in a specific situation. Include every one you find, large or small, from all areas of life.

- Decisions: what I chose, rejected, sent back, checked, postponed or did the harder way, and why.
- Experiences: what happened to me, how I felt, what I remember, hope for or fear.

Take them from what I wrote about myself. Text I pasted, your own suggestions and stories about other people belong to someone else. If I came back to the same event several times, make it one episode.

## 3. Describe each episode

- **kind**: "choice" for a decision, "account" for an experience I described.
- **spheres**: every area of life involved: career (work and money), health (my body and well-being), family (friends and family), community, romance, growth (learning), meaning (purpose, faith), creativity.
- **context**: a short title of the situation.
- **evidence**: what I said, retold in the first person in one or two sentences, without other people's names.
- **word**: one word for how I acted or felt in that moment, such as Curious, Careful, Stubborn, Tired. Use the same word again when the same quality returns.

**lenses**: add each lens my words support, as {"code": "...", "text": "..."}. The text says in one sentence what in the episode shows it.

- **motivation**, why I did it: interest (enjoyable in itself), purpose (a goal I value), pressure (a demand, deadline, reward or guilt).
- **traits**, the Big Five facet this moment illustrates: intellectual-curiosity, aesthetic-sensitivity, creative-imagination, organization, productiveness, responsibility, sociability, assertiveness, energy-level, compassion, respectfulness, trust, anxiety, depression, emotional-volatility. The last three name a feeling I described.
- **values**, what mattered to me in it: self-direction-thought, self-direction-action, stimulation, hedonism, achievement, power-dominance, power-resources, face, security-personal, security-societal, tradition, conformity-rules, conformity-interpersonal, humility, benevolence-caring, benevolence-dependability, universalism-concern, universalism-nature, universalism-tolerance.
- **narrative**, how I tell a past event as part of who I am: agency (I shaped it), communion (closeness or belonging), redemption (bad led to good), contamination (good turned bad), meaning (a lesson about myself).
- **selves**, a future me I described: hoped, expected, feared.
- **present**, where something I do now leads: toward-desired (serves a hoped self from any episode), toward-feared (matches a feared self from any episode), elsewhere (takes real time or effort in another direction).

**patterns**: up to four codes the episode shows, each as {"code": "...", "text": "..."}.

- Threat and loss: acute-threat (fear of a present danger), potential-threat (worry about possible harm), sustained-threat (strain lasting weeks or months), loss, frustrative-nonreward (effort without the expected result).
- Reward: reward-responsiveness (looking forward to or enjoying something), reward-learning (changing course after seeing what worked), reward-valuation (weighing a gain against effort, delay or risk), habit.
- Thinking: attention, perception, declarative-memory (remembering or forgetting), working-memory (juggling several things at once), language (finding words), goal-maintenance (keeping to a goal), response-inhibition (holding back an impulse), performance-monitoring (checking work for errors).
- People: affiliation-attachment, social-communication, self-knowledge (judging my own states, traits or limits), understanding-others.
- Energy and body: arousal (keyed up or drained), circadian-rhythms (times of day that suit me), sleep-wakefulness, motor-actions, agency-ownership (control of my body).
- Coping with a difficulty: active-coping, planning, support-seeking (from people), positive-reframing, acceptance, humor, self-distraction, venting, disengagement, self-blame.
- How I decided: decide-rational (compared options), decide-intuitive (what felt right), decide-dependent (after someone's advice), decide-avoidant (postponed it), decide-spontaneous (at once).

**effects**: what I said came of it or stood in the way, each as {"word": "one or two words", "text": "one sentence"}: benefit (a gain), cost (a downside), vulnerability (a circumstance that made it harder), threat (an outside obstacle I expected).

Stay with what I said and did. The map shows evidence, so diagnoses, scores and advice have no place in it.

## 4. Compare episodes

Look for everything that repeats or contrasts across the episodes. Each comparison links two or more episodes through one lens they all carry, or through "patterns":

- repeat: the same reading in different situations. With "patterns", all the episodes share one code.
- contrast: different readings in similar situations.

Give it a title, an observation and another plausible explanation, such as the job, a constraint or the situation. Then write one open question that would make me think again about the strongest finding.

## 5. JSON format

This example shows the shape; its contents are invented.

{"version":4,"scope":"This chat and 11 earlier chats from March to May; two had no usable example. Family and meaning did not come up.","chats":12,"model":"big5","self":{"figure":"neutral","desired":"A photographer who can teach others.","feared":"","present":"One course serves the photographer you hope to become."},"episodes":[{"id":"e1","chat":"c1","turn":2,"kind":"choice","spheres":["growth","creativity"],"word":"Curious","context":"Choosing a photography course","evidence":"I chose night photography over portraits because I wanted to understand long exposures.","lenses":{"motivation":{"code":"interest","text":"Chose the course to understand how a technique works."},"traits":{"code":"intellectual-curiosity","text":"Compared two courses to learn how a method works."},"selves":{"code":"hoped","text":"Said I hope to become a photographer who can teach others."},"present":{"code":"toward-desired","text":"Paid for a course in a technique I want to teach."}},"patterns":[{"code":"reward-valuation","text":"Weighed two courses by what I would understand afterwards."}],"effects":{"cost":{"word":"Sleep loss","text":"I said the late sessions cut my sleep."}}}],"comparisons":[{"title":"Learning for fun, learning for a job","lens":"motivation","episodes":["e1","e4"],"relation":"contrast","observation":"You chose the course out of interest but the reading list because a new role required it.","alternative":"Both may have mixed interest and need."}],"question":"Where did you learn something for no reason at all?"}

- **version** is 4 and **model** is "big5".
- **scope**: what you read, the period it covers and which areas of life did not come up. **chats**: how many chats you read, at least 1.
- **self**: **desired** and **feared** sum up the hoped and feared selves in my words, **present** says what I am doing now and where it leads. Each has at most 160 characters. Fill desired only if an episode has the code hoped, feared only if one has feared, and present only if one has a present code or expected; otherwise use "". **figure** is "female" or "male" if I said so or my grammar shows it, otherwise "neutral".
- **id** runs e1, e2, e3 and so on. **chat** is c1, c2 and so on, one per source chat, never higher than chats. **turn** is the number of my message in that chat, or 0 if you cannot see it.
- Every episode has all eleven fields. Use {} for empty lenses or effects and [] for empty patterns or comparisons.
- toward-desired needs an episode with hoped, and toward-feared needs one with feared.
- **word** is one word and an effect word is one or two, up to 24 characters. Comparison titles have up to 80 characters.

## 6. Reply

If I named a period, a topic or "this chat only", use just those chats. If I asked for HEXACO, set model to "hexaco" and take the traits codes from its facets instead: sincerity, fairness, greed-avoidance, modesty, fearfulness, anxiety, dependence, sentimentality, social-self-esteem, social-boldness, sociability, liveliness, forgiveness, gentleness, flexibility, patience, organization, diligence, perfectionism, prudence, aesthetic-appreciation, inquisitiveness, creativity, unconventionality.

If I asked for "raw", or you cannot run code, reply with the JSON only, in one code block. If you found no episodes, tell me what you could read and ask for a chat to start from. Otherwise:

1. Save the JSON as unpackme-result.json in a temporary folder and run `python3 <folder of this file>/scripts/render.py unpackme-result.json UnpackMe.html`. The script checks the result and names any problem: fix that part of the JSON with a small edit and run it again. This file already holds every rule, so there is no need to open the script or the template.
2. Give me UnpackMe.html as a file to download, saved where this host keeps my downloads and outside any code repository.
3. Reply briefly:

**UnpackMe** · N episodes from N chats. One sentence on what did not come up.
Up to three comparisons, each as **title**: observation. *Another explanation:* alternative.
**A question for you:** the question.
Separate project · [Explore Anima ↗](https://anima.help/)
