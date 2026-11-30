# token-weather: a weather forecast for your conversation with Claude

| Reviewed by ASAI |  |
| --- | --- |
| Mod | token-weather (the author's original, with no ASAI changes) |
| Author | Claude Code DevRel, at Anthropic ([anthropics/claude-code-playground](https://github.com/anthropics/claude-code-playground)) · Apache-2.0 license |
| Version | 0.1.0 |
| Reviewed commit | <code>569c5283d9a0a7ee7938df85bb32e4f48cbb8c86</code> |
| Review date | October 25, 2026 |
| Verdict | Reviewed, ready (without replay-theater next to it) |
| Scope | Mac, with the Claude desktop app and Claude Code 2.1.308 |
| Status | Current |

## What it is

token-weather is a mod for Claude Code (a mod, or plugin, is an add-on that gives Claude Code a new feature). Above the prompt it draws how full the conversation is: a weather icon, the share of the context window you have used, the tokens used and a chart of the last 12 turns.

The context window is what Claude can keep in mind during a session. When it fills up, Claude has to summarize or start over. With this mod you see it coming at a glance, the way you see rain coming.

In our live test, the band showed from the start with "☀ Clear 0% of context 0 / 1M" and at the end of the turn it read 4%, 38.9k of 1M, with the chart.

## What it does for you

- <b>Know how much room is left without asking.</b> The number is the same one Claude Code's status line shows: the mod asks Claude Code for it and only rounds it.
- <b>See how it grows.</b> The chart shows the last 12 turns and, if the window is wide, how much the last turn added.
- <b>A forecast per range.</b> The icon and the word change with the percentage:

| Used | Forecast |
| --- | --- |
| under 25% | ☀ Clear |
| 25 to 49% | ☁ Cloudy |
| 50 to 74% | ☂ Showers |
| 75 to 89% | ☇ Storm |
| 90% or more | ↯ Compact soon |

## What we don't promise

- <b>It measures against the full window, not against your handoff point.</b> If you use an automatic handoff, such as our auto-handoff mod, the handoff comes before the band looks full. Example: with the handoff at 400,000 tokens and a 1M window, the handoff comes at 40% and the band does not mark it.
- <b>It takes the band above the prompt, and only one mod can use that band at a time.</b> With replay-theater next to it, it covers replay-theater's notice: we saw it in the test even with a wide window. With blast-radius, in a narrow window, the blast-radius box is drawn in that same band and its buttons may not show. That's why the verdict says "without replay-theater next to it".
- <b>It updates once per turn</b>, at the end, not while Claude works. Subagent turns don't count.
- <b>The chart is cleared</b> every time a session starts.
- <b>The chart bars are relative</b> to the fullest turn shown: they show how it grows, not how full the window is. The absolute figure is the percentage.
- <b>It does not match Claude Code's context warning.</b> That warning counts against the auto-compaction point, which comes before the full window. In the author's test the band read 81% when the warning read 90%.
- <b>It may not show in the app's Code tab.</b> We tested it in the Terminal panel; the author's README says the band is drawn only in the terminal.
- <b>In a narrow window</b> the chart and the last turn's increase don't show (they need 60 columns), and in our test the text wrapped onto two lines. It's cosmetic.

## What you need before you start

- <b>A Mac.</b> We tested it live on a Mac, with Claude Code 2.1.308.
- <b>The Claude desktop app with Claude Code 2.1.287 or later.</b> The app shipped 2.1.308 during our review. Claude does the installation from a Claude Code session. In our review, the Terminal's <code>claude</code> was on 2.1.77 and did not load mods.
- <b>Working in a terminal</b>, such as the app's Terminal panel. We did not check the Code tab.
- <b>Not having replay-theater installed</b>, and not combining it with blast-radius if you work in a narrow window.

## Installation from Claude Code

You won't type commands. You'll give Claude a message with the exact steps; Claude runs them, shows you the result of each one and stops if something fails.

### Step 1 · Download the package

Download it with the button on this page. It lands in your Downloads folder as a <code>.zip</code> file (or, if you use Safari, already as an <code>asai-mods-token-weather</code> folder). You don't need to open it: Claude does.

Inside there are three things: the mod's code exactly as the author published it, the checksum list to confirm nobody changed the code, and the file that registers the package with Claude Code. The checksum list is the one from ASAI's full release and has lines for other mods that are not in this package; step 3 checks only the 9 token-weather lines.

### Step 2 · Open a Claude Code session in the app

Open the Claude desktop app and start a new Claude Code session, in any folder.

### Step 3 · Paste this message and send it

Copy the whole box, paste it into the session and send it.

```txt
Install the token-weather 0.1.0 mod reviewed by ASAI. Run these commands one by one, in this order and without changing them. Show me the result of each one. If any fails, or a result is not the one I describe, stop and explain what happened; do not try another way. Do not touch any other file.

1. Check there is no earlier installation. If it says "YA EXISTE", stop and ask me:
test -e ~/asai-mods-token-weather && echo "YA EXISTE ~/asai-mods-token-weather" || echo "libre"

2. Put the package in my home folder:
if [ -d ~/Downloads/asai-mods-token-weather ]; then mv ~/Downloads/asai-mods-token-weather ~/asai-mods-token-weather; else Z=$(ls -t ~/Downloads/*asai-mods*token-weather*.zip | head -1) && mkdir -p ~/Downloads/asai-mods-token-weather-descomprimido && unzip -q -o "$Z" -d ~/Downloads/asai-mods-token-weather-descomprimido && mv ~/Downloads/asai-mods-token-weather-descomprimido/asai-mods-token-weather ~/asai-mods-token-weather && rmdir ~/Downloads/asai-mods-token-weather-descomprimido; fi

3. Check the checksums. There must be 9 OK lines and "HUELLAS CORRECTAS" at the end. If you see FAILED or "did NOT match", stop and install nothing:
cd ~/asai-mods-token-weather && grep ' plugins/token-weather/' SHA256SUMS.txt | shasum -a 256 -c && echo "HUELLAS CORRECTAS"

4. Register ASAI's marketplace for this mod:
"${CLAUDE_CODE_EXECPATH:-claude}" plugin marketplace add ~/asai-mods-token-weather

5. Install the mod:
"${CLAUDE_CODE_EXECPATH:-claude}" plugin install token-weather@asai-mods-token-weather --scope user

6. Confirm the installation. token-weather@asai-mods-token-weather must appear with Version 0.1.0 and Status enabled:
"${CLAUDE_CODE_EXECPATH:-claude}" plugin list

When you finish, tell me in one line whether everything went well and remind me to quit the Claude app completely (Cmd + Q) and open it again.
```

### Step 4 · Accept the permissions

Claude Code may ask for permission before each command. Check that it's the one for the current step and accept it.

### Step 5 · Read what Claude tells you

If everything went well, Claude tells you the mod is installed with version 0.1.0. If it stopped, it explains at which step and why. The most common cases:

- <b>"YA EXISTE \~/asai-mods-token-weather" (step 1):</b> you had already installed it or started before. Ask Claude to show you what is in that folder before deciding.
- <b>Checksums with FAILED (step 3):</b> the code is not the one we reviewed. Stop and write to us.
- <b>"command not found: claude" (step 4):</b> the session did not find the Claude Code program. Write to us and we'll give you the installation from the Terminal.

### Step 6 · Restart the app

Quit the Claude app completely (Cmd + Q, not just the window) and open it again. The Claude Code sessions you open from now on load the mod.

<b>Important:</b> don't move or delete the <code>asai-mods-token-weather</code> folder in your home folder. Claude Code reads the mod from there.

## How to know it works

Open Claude Code in a terminal (our test ran in the app's Terminal panel). Above the prompt you should see the band, for example "☀ Clear 0% of context". Before the first response it reads 0%, because there is nothing to measure yet; after each turn it updates.

<b>To be honest:</b> our live test ran in the app's Terminal panel. We did not check the app's Code tab, and the author's README says that band is drawn only in the terminal: if you only work in that tab, you may not see it.

## How to turn it off or remove it

<b>Turn it off or on:</b> in a Claude Code session type <code>/plugin</code>, go to the Installed tab and turn it off or on there.

<b>Remove it completely</b>: ask Claude to run these two commands, in this order, then restart the app.

```txt
"${CLAUDE_CODE_EXECPATH:-claude}" plugin uninstall token-weather@asai-mods-token-weather --scope user
```

```txt
"${CLAUDE_CODE_EXECPATH:-claude}" plugin marketplace remove asai-mods-token-weather
```

After that you can move the <code>asai-mods-token-weather</code> folder in your home folder to the Trash.

## Findings and mitigations

This is what we found while reviewing the code and testing it, with what we recommend.

| # | Finding | Risk | Mitigation |
| --- | --- | --- | --- |
| 1 | It takes the band above the prompt, which only one mod can use at a time. In the test it covered replay-theater's notice, even with a wide window. | Low | Don't load it together with replay-theater. |
| 2 | In a narrow window, the blast-radius box is drawn in that same band. If token-weather has it, the buttons may not show and the command is refused. | Low | In a narrow window, don't combine it with blast-radius. |
| 3 | It measures against the full window, not against the point where an automatic handoff ends the session. | Informational | If you use auto-handoff or another handoff, keep in mind the handoff comes before the band looks full. |
| 4 | It needs Claude Code 2.1.287 or later. | Informational | Use the desktop app or update the Terminal's <code>claude</code>. |
| 5 | Young project: one author, 3 commits, shared as-is with no support. Coming from Anthropic does not change our rule. | Informational | This review only holds for the commit shown. We review every new version. |

## Why ASAI

A mod runs code on your computer, inside your Claude sessions. That's why we don't recommend one just because someone published it: <b>we review every version before recommending it.</b>

<b>What we checked, specifically:</b>

- We read the code of an <b>exact version</b> line by line (commit <code>569c528</code>, a fixed snapshot of the code on GitHub). It is 122 lines, with no third-party dependencies or install scripts.
- The only thing it reads is the session's usage (<code>$.session.usage</code>, the same figures the status line shows) and the only thing it does is draw the band (<code>$.ui</code>). No network, no processes, no files and no environment variables. The readings stay in memory and nothing leaves your machine.
- Claude Code's validator (<code>claude plugin validate</code>, version 2.1.308) passed the mod. Its only warning is that it has no icon, with no effect on security.
- We tested it live on a Mac, in the app's Terminal panel.
- We wrote down every finding with its risk and mitigation, and we state in writing <b>what we did not verify.</b> For this version: how it looks in the app's Code tab, installation by pasting the message into the app on a new Mac, Windows, Linux and any version after the one shown.

<b>What we adjusted:</b> nothing. You install the author's code as-is; ASAI's part is the review, the packaging and these instructions. The package carries SHA-256 checksums so you can confirm it's the one we reviewed (step 3 of the message).

<b>Our commitment:</b> when a new version of the original comes out, we review it before changing this page. The seal only holds for the version shown. Next review: when a new version comes out and, at the latest, in January 2027.

<b>Last review:</b> October 25, 2026 · version 0.1.0 · on commit <code>569c528</code>.

## Credit and license

token-weather is the work of <b>Claude Code DevRel</b>, at Anthropic, in the repository [github.com/anthropics/claude-code-playground](https://github.com/anthropics/claude-code-playground). The author shares it as-is, as an example, with no support, and states it is not an official Anthropic product. It is distributed under the <b>Apache-2.0</b> license; the full text is in the package, at <code>plugins/token-weather/LICENSE</code>. The mod is its author's work; ASAI's part is the review and these instructions. The package's <code>README.md</code> is the author's.
