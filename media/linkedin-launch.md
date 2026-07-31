# LinkedIn launch kit

## Post copy

I wanted a tighter way to give Codex visual feedback: point at the exact element, explain the change, and keep the whole handoff in the same task.

So I built **Codex Screenshot Annotator**, an open-source, local-first Codex plugin.

- Capture the visible Browser viewport or a complete page
- Open local PNG, JPEG, and WebP screenshots
- Leave native element or area comments in Browser Annotation mode
- Return those comments and their target context directly to Codex

There is no upload service, account, database, analytics, or custom review format. The screenshot viewer runs only on `127.0.0.1`.

The GitHub beta is available here:
https://github.com/thierryc/codex-screenshot-annotator

I would especially value feedback on two things: whether the installation is clear, and whether the screenshot-to-code loop feels natural in real work.

#Codex #OpenSource #DeveloperTools

## Video specification

- Native MP4, 1080 × 1350, 30 fps, approximately 36 seconds
- Upload `linkedin-demo.srt` or review LinkedIn's generated captions
- Use `linkedin-thumbnail.png` as the custom 1080 × 1350 thumbnail
- Keep the title, captions, logo, and install commands inside the 8% safe area

## Storyboard

1. **0–5 s — Hook:** “Precise visual feedback for Codex—without uploading screenshots.”
2. **5–10 s — Capture:** show the current Browser page and the capture prompt.
3. **10–16 s — Review:** reveal the local screenshot viewer.
4. **16–22 s — Annotate:** highlight an element and an area with saved comment markers.
5. **22–28 s — Return:** show both native comments arriving in the same Codex task.
6. **28–32 s — Apply:** confirm the requested UI changes were applied.
7. **32–36 s — Install:** show the GitHub repository and two Codex marketplace commands.

## Accessibility text

Product demo showing Codex Screenshot Annotator capture a Browser page, open it in a local review viewer, add element and area comments, return those comments to Codex, and apply the requested interface changes. The final frame shows the GitHub repository and Codex marketplace installation commands.
