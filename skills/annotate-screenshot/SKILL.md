---
name: annotate-screenshot
description: Capture an explicitly identified in-app Browser tab or open local PNG, JPEG, or WebP screenshots in the built-in Codex Browser so the user can review up to 12 screens and return native element or area comments directly to the active task. Use when the user asks Codex to capture the current or mentioned Browser tab for annotation, or wants to annotate, mark up, visually review, or give spatial feedback on screenshots. Requires the OpenAI Browser plugin in the ChatGPT desktop app.
---

# Annotate Screenshot

Use the built-in in-app Browser and its native Annotation mode. Do not open the
viewer in Chrome, use web search, create a custom annotation document, or
translate Browser comments into another format.

## Resolve the screenshot

1. Confirm that the in-app Browser skill is available. If it is unavailable,
   stop and tell the user to install **Browser** from the Plugins Directory.
   Do not substitute another browser.
2. Choose exactly one initial source:
   - Use a local PNG, JPEG, or WebP path only when it is genuinely available.
     Never invent a path for a conversation attachment.
   - When the user explicitly asks to capture an in-app Browser tab, follow the
     Browser skill and resolve only an exact mentioned tab or an unambiguous
     controlled tab for the current task. Never guess between tabs, switch
     browsers, or capture an app window, desktop, or browser chrome.
   - If neither source is usable, open the viewer without an image so the user
     can choose, drop, or paste the file.

## Capture a Browser tab

1. Treat the user's explicit capture request as authorization for the resolved
   tab. If the target is missing, stale, inaccessible, or ambiguous, stop and
   ask the user to mention the intended tab.
2. Capture page content with the Browser tab screenshot API. Capture the
   visible viewport by default; use a full-page capture only when the user
   explicitly requests it.
3. While still in the Browser's Node session, import
   `scripts/write-capture.mjs` from this skill directory and call its exported
   `writeCapture(bytes, nodeRepl.tmpDir)` helper. Browser screenshots are not
   guaranteed to use one encoding; the helper validates PNG, JPEG, or WebP
   bytes and writes a uniquely named file with the correct extension. Do not
   pass image bytes through shell output, write the capture into the workspace,
   or expose its path to the user.
4. Use that temporary path as the local source below. If capture or saving
   fails, report the specific error and do not fall back to another surface.

## Open the review

1. Start `scripts/serve-review.mjs` from this skill directory in a retained,
   long-running terminal session:

   ```bash
   node <this-skill-directory>/scripts/serve-review.mjs --image <quoted-path>
   ```

   If no usable path exists, omit `--image`; the user will choose the file in
   the viewer. Retain the process handle so it can be stopped later.
2. Read the `REVIEW_URL=` line. For an agent capture, delete the temporary PNG
   after this line appears because the server has loaded the image into memory.
3. Open the exact URL in a new in-app Browser tab. Do not navigate the captured
   source tab away.
4. Tell the user that the viewer can hold up to 12 screens. They can use `+` or
   drag and drop to append one or more local images at a time, paste one image
   from the pasteboard, use the numbered dropdown to jump between screens, and
   use `−` to remove the active screen. Then tell them to turn on **Annotation
   mode**, click an element or drag over an area, save each comment, and send
   “Address these browser comments” in the current task.

## Complete the handoff

When the user returns with Browser comments, stop the retained viewer process
before addressing the feedback. Treat the native comments and their target
context as the source of truth. Do not ask for a JSON export or recreate the
comments in project files.

If the user has not yet saved or submitted the comments, keep the viewer alive
and explain the missing step. If the launcher fails after starting, stop its
process before reporting the error.

## Fallbacks and boundaries

- If Node.js is unavailable, ask the user to manually open
  `assets/viewer.html` from this skill directory as a file-backed page and use
  its picker. Do not try to automate a `file://` navigation. If the host also
  blocks user-opened local pages, explain that Node.js is required.
- If the launcher rejects a missing, unsupported, empty, or oversized file,
  report the exact error and offer the manual picker. Do not weaken validation.
- Start a viewer with at most one agent-supplied screenshot. The user may append
  local images in the viewer, up to 12 screens total; additional Browser-tab
  captures still require a new review session.
- Agent capture supports in-app Browser page content only. Visible viewport is
  the default; full page requires an explicit request.
- The viewer has no upload endpoint or external network dependency. Submitting
  Browser comments still sends those comments through the existing Codex task.
