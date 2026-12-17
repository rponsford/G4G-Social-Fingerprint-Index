# Social Fingerprint Index

Gateway for Good's interactive card sort. People discover the causes they care about most and the strengths they bring, then get a personal Social Fingerprint.

This repository holds one central copy of the experience. Any web page (Kajabi or another site) shows it by adding a two line snippet, so a change made here updates every page at once.

## Add it to a page

In Kajabi, add a **Custom Code** section to the page and paste:

```html
<div id="social-fingerprint" data-index="g4g"></div>
<script src="https://tools.gatewayforgood.com/sfi.js" defer></script>
```

`data-index` picks which organization's settings to use. `g4g` is the Gateway for Good version.

Optional extras:

- `data-group="rotary-sd-north"` tags every response from that page with a group code. A link can do the same: `...?group=rotary-sd-north`.
- `data-debug="true"` shows a "what we'd record" table on the results screen for testing.

## What's in here

| File | What it is |
|---|---|
| `content.json` | Every word in the experience: cards, card backs, questions, videos, and organization settings. Edit text here. |
| `sfi.js` | The program. Rarely needs changing. |
| `images/` | Card art, one file per card, named by card id. |
| `index.html` | A test page that imitates a Kajabi page. |

## Common edits (all in `content.json`)

- **Change card text:** find the card under `cards` by its `name` and edit `tag` (the one line description) or `items` (the bullets on the back).
- **Change a question:** find it under `questions` and edit `prompt` or `opts`.
- **Change a video:** replace the YouTube id under `videos`. Leave it blank (`""`) to hide that video.
- **Add an organization version:** copy the `g4g` block under `indexes`, give it a new id (for example `rotary-sd`), and change the name, subscribe wording, Kajabi tag, and next step options. Then use `data-index="rotary-sd"` in that page's snippet.
- **Turn on saving responses:** put the Google script address in `endpoint`. While it's blank, the experience runs in test mode and saves nothing.

Changes reach live pages within about 10 minutes.

## Version 2 preview: Causes → Strengths → Mission → Actions (Dec 2026)

**Preview:** https://tools.gatewayforgood.com/v2/ · **Script:** `v2/sfi.js` · **Settings and wording:** the `v2` block at the end of `content.json`.
The live page (`sfi.js`, gatewayforgood.com/social-fingerprint) is unchanged until we switch.

- **Four stages**, shown on a journey trail (Start → Causes → Strengths → Mission → Actions → Report). The pawn moves along the road as people answer.
- **Milestone after Causes, Strengths and Mission:** a badge, then *Share my causes / strengths / Giving Statement* (an image), *Invite others to discover their Social Fingerprint* (a link), and *Continue*. No report until the end.
- **Mission (Stage 3)** is the giving statement from My Mission Part 1, inside the Index: notes, three drafts from Gigi (`/draft`), refine. "I'd rather write it myself" skips the AI. Under 13: no AI, write it yourself, nothing sent.
- **Actions (Stage 4):** barriers, open to, belief, next steps, "Which will you do first?", then **Invite others** on its own screen (or "No, I don't want to invite others"), then the optional note, email, and the report.
- **Tracking:** each stage's start and finish time is saved (`sfi_responses.stages_json`, `sfi_version = 2`). The admin page shows the drop-off table. Invites and shares are kept in the answers (`invites`, `shares`, `invite_choice`). GA4 events carry `sfi_v: 2` and `stage`.
- **Report:** wording is "Actions You Selected" and "Your first action". "Find organizations" goes to My Mission Part 2 (`/social-fingerprint-mission?step=involved`), since the statement is already written. On screens 980 px and wider the report sits beside a column with the trail, PDF, share and invite.
- **PDF:** a real, printable PDF (US Letter) built by the Worker (`cloudflare/sfi-pdf.js`, no libraries). It's attached to the emailed report and served by `POST /sfi/pdf` for "Download my report (PDF)". Card pictures for the PDF are small copies in `images/pdf/`. To attach the PDF to version 1 emails too, set `SFI_PDF_FOR_ALL = true` in `cloudflare/worker.js`.
- **Videos:** any screen can have one. Put a YouTube id in `content.json` → `v2.videos` (`mission`, `milestone_cause`, `milestone_strength`, `milestone_mission`, `invite`); the existing `welcome`, `causes`, `strengths` and `wrap` videos still apply. A blank id shows nothing.
- **Save and finish later:** a "Progress saved on this device · Finish later" line on every screen (card sorts included) and a "Need a break?" button on the milestones. It asks for an email and sends a link back to that exact spot, good on any device for 30 days (`POST /sfi/pause`, `POST /sfi/resume`, `cloudflare/sfi-pause.js`, table `sfi_resume`; only a hash of the link's token is stored). Optional: one reminder after 3 days (18+ only, daily cron at 17:07 UTC) and the keep-me-informed box (hidden for 13–17). Not offered under 13. The email is added to the response, so pausers count as contacts; the email screen at the end is prefilled. Admin: "Saved to finish later" line under the drop-off table.
- **To go live:** point the Kajabi page's code block at `https://tools.gatewayforgood.com/v2/sfi.js` (or copy `v2/sfi.js` over `sfi.js`). Saved progress uses a new key (`sfi_progress_v2`), so nobody resumes into the wrong version.

## Charity Analyzer (Analyze, Step 1: The Numbers)

The Charity Analyzer (nonprofit 990 ratios, organization search, Form 990-EZ, PDF report) lives in the `analyzer/` folder. It replaced GivingLens in October 2026. Kajabi page: gatewayforgood.com/charity-analyzer.

```html
<div id="charity-analyzer"></div>
<script src="https://tools.gatewayforgood.com/analyzer/charity-analyzer.js" defer></script>
```

Edit `analyzer/charity-analyzer.src.html`, then rebuild with `python3 givinglens/build.py analyzer/charity-analyzer.src.html analyzer/charity-analyzer.js charity-analyzer "Charity Analyzer" analyzer`. Test page: `analyzer/index.html` (the organization search only answers on gatewayforgood.com).

Saves go to the Worker's `/analysis` route (emailed report); the organization search uses `/org-search` and `/org`. Keep the ratio labels and questions in sync between the tool's `RATIOS` list and the Worker's `BANDS`.

## Shared files kept from retired tools

GivingLens and PurposeLens were retired in October 2026 (replaced by the Charity Analyzer and My Mission). Their scripts were removed, but these stay because live tools and already-sent emails use them:

- `givinglens/build.py`: the build script every tool uses.
- `givinglens/img/`: card icons and the email logo (report emails, Social Fingerprint report).
- `purposelens/img/g4g-logo.png`: logo used by the Social Fingerprint share image.

## Cloudflare Worker

`cloudflare/worker.js` is a copy of the code running at `g4gminion1.team-a92.workers.dev` (drafting, saving, emailed reports). It holds no keys; those live in Cloudflare Secrets. The Worker is connected to this repo through Cloudflare Workers Builds (root directory `cloudflare`, settings in `cloudflare/wrangler.jsonc`): every push to `main` redeploys it. Don't edit the Worker in the Cloudflare editor, because the next push overwrites it.

## My Mission (Social Fingerprint Index, Step 3)

My Mission is Step 3 of the Social Fingerprint Index (My Causes → My Strengths → My Mission). Part 1 writes the Giving Statement (AI drafting via the Worker's `/draft`). Part 2, "How you want to get involved," is six tile screens; the person's top strengths pre-select matching tiles (`STRENGTH_TILES`). The result screen builds the "Get My Search Prompt" text. Answers are kept in the shared workbook as `involvement`.

```html
<div id="mission"></div>
<script src="https://tools.gatewayforgood.com/mission/mission.js" defer></script>
```

Edit `mission/mission.src.html`, then rebuild with `python3 givinglens/build.py mission/mission.src.html mission/mission.js mission "My Mission" mission`. Test page: `mission/index.html` (tools.gatewayforgood.com/mission/).

My Mission posts to the Worker's `/mission` route, which saves the statement and answers (statements table, plus the person's sfi_responses row when the browser has their Index response id) and emails their UPDATED Social Fingerprint report: Giving Statement at the top, search prompt, and the giving path moved to Analyze. Set `COMMUNITY_URL` in `mission/mission.src.html` to show the community share button.

### Group mode ("Our group")

The toggle at the top of My Mission switches between **Myself** and **Our group**. A link can open it already in group mode: `gatewayforgood.com/social-fingerprint-mission?mode=group` (the book's group QR code uses this). `?mode=me` forces Myself; `data-mode="group"` on the embed does the same as the link.

- Group mode keeps its own notes, statement, causes, strengths and Part 2 answers in `gfg_workbook_v1` under `group`, so a person's own Social Fingerprint and Giving Statement are never overwritten.
- Group setup: name, kind of group, size, ages. Causes and strengths are entered by hand from everyone's results: either just the focus causes (up to 3) or all the group's causes with up to 3 starred as focus (no stars = the most-picked three). Each cause and strength can carry an optional "how many of us" count.
- Wording switches to we/our everywhere, Gigi drafts in group voice (with the group's kind, size and other causes as context, never its name), Part 2 skips "Who will you do this with?", and the search prompt is written for a group.
- `/mission` and `/mission/report` take a `group` object and send a **Group Social Fingerprint report**: Our Giving Statement, group snapshot, focus causes and strengths with counts, the rest of the group's causes and strengths, and the giving path. Saved as `statements.tool = "mission-group"` with `group_json`; the person's `sfi_responses` row is not touched. Kajabi tags: `Tool: My Mission`, `Tool: My Mission (Group)` and the focus causes.
- GA4 events: `mission_mode` (mode, source = link or toggle), `mission_group_report`, and `mission_pdf` now carries `mode`.
- Later (full community report): group codes fill `group.causes` / `group.strengths` automatically in the same shape, so the report doesn't change.

### Group statement QR code (MAD Guidebook)

`qr/group-statement-qr.svg` (print, vector) and `qr/group-statement-qr.png` (2415 px). Link in `qr/group-statement-qr-link.txt`: `?mode=group&utm_source=mad_guidebook&utm_medium=qr_code&utm_content=group`. Error correction H, version 11, icon `icons/group-statement.svg` at 21% width (scan-tested with zbar and OpenCV down to 180 px, plus blurred, rotated and angled captures). Print at least 1.25 in (32 mm) wide with the white border.

## Download my report (PDF)

Both the Social Fingerprint results screen and My Mission's last screen have a "Download my report (PDF)" button. It opens the report as its own clean page and brings up the print window, where "Save as PDF" makes the file (Mac: Save as PDF in the print dialog; iPhone/iPad: Share, then Save to Files). If pop-ups are blocked it prints from a hidden frame instead. The helper (`pdfDoc` / `reportPdf`) is copied in `sfi.js` and `mission/mission.src.html`; change both together.

- Social Fingerprint: prints the on-screen report it already has (from `/sfi/report`). Not offered on the simple view (under 13, or if the report can't load).
- My Mission: calls the Worker's `/mission/report`, which builds the same updated report `/mission` emails but stores and sends nothing.
- GA4 events: `sfi_pdf`, `mission_pdf`.
