# Codex Screenshot Annotator — Implementation Plan

## Status

Planning scaffold only. The plugin is not yet usable.

## Product decision

Build a dedicated local-first Codex plugin. The currently available tools do
not provide the complete workflow:

| Option | What works | Missing for this workflow |
| --- | --- | --- |
| macOS Preview through computer control | Opens local images and supports manual markup | No stable structured interface for Codex, linked comments, attachment model, or dependable editable source |
| Screenshot capture tooling | Repeatable screen capture | No annotation editor |
| Image generation and raster editors | Can alter image pixels | Do not preserve a review graph of editable arrows, pins, comments, and attachments |
| Figma | Editable vector layers and comments | Cloud/design-file overhead and not the chosen screenshot-led workflow |

The plugin should feel as direct as Preview Markup while keeping the review
data structured enough for Codex to read, revise, and implement.

## User outcome

A user can:

1. Open a PNG, JPEG, or WebP screenshot from an explicit local path.
2. Add numbered comments.
3. Draw arrows whose endpoints and curve handles remain editable.
4. Apply the fixed review semantics:
   - Blue: add, move, or change.
   - Red: remove or fix.
   - Green: preserve.
5. Attach one or more images, SVG icons, PDFs, or other reference files to a
   comment.
6. Place an attached image or sanitized SVG icon on the canvas as an editable
   object.
7. Save without modifying the original screenshot.
8. Reopen and edit the annotation document.
9. Export a flattened PNG for discussion and an SVG with vector overlays.
10. Let Codex read the numbered comments and attachments as structured input.

## Recommended architecture

Use a Codex plugin with three parts:

1. **Local TypeScript MCP server**
   - Owns all filesystem access.
   - Validates source and attachment paths.
   - Reads and writes the annotation bundle atomically.
   - Produces exports.
2. **MCP App editor**
   - React and TypeScript.
   - Renders the screenshot beneath an SVG overlay.
   - Uses SVG DOM elements, not a raster canvas, for pins, arrows, text, and
     placed assets.
   - Sends structured edits to the MCP server.
3. **Codex Skill**
   - Routes requests such as “annotate this screenshot.”
   - Opens the editor for the referenced local image.
   - Reads the accepted comments back into an implementation task.

The app must not receive broad filesystem access. It operates on content and
opaque asset IDs supplied by the local MCP server.

## Editable document format

Use a self-contained directory package with the extension `.csannot`:

```text
Home Review.csannot/
├── document.json
├── source/
│   └── <sha256>.png
├── attachments/
│   ├── <sha256>.svg
│   ├── <sha256>.png
│   └── <sha256>.pdf
├── thumbnails/
└── exports/
    ├── annotated.png
    └── annotated.svg
```

`document.json` is the canonical editable source. The source image and every
attachment are content-addressed and copied into the bundle, so a review
remains intact when the original files move.

Initial schema:

```json
{
  "schemaVersion": 1,
  "documentID": "uuid",
  "source": {
    "assetID": "sha256",
    "mediaType": "image/png",
    "pixelWidth": 1920,
    "pixelHeight": 1280
  },
  "canvas": {
    "viewBox": [0, 0, 1920, 1280]
  },
  "objects": [],
  "comments": [],
  "assets": []
}
```

Coordinates use source-image pixels and are independent of window size or
display scale.

### Annotation objects

- `numberedPin`: number, position, semantic color, linked comment ID.
- `arrow`: start, end, optional Bézier control points, stroke, semantic color,
  linked comment ID.
- `text`: position, bounds, text, semantic color, linked comment ID.
- `shape`: rectangle or ellipse, bounds, stroke/fill, linked comment ID.
- `placedAsset`: attachment asset ID, bounds, transform, crop, opacity, linked
  comment ID.

Every object has a typed UUID, z-order, creation date, modification date, and
optional accessibility label.

### Comments and attachments

Each comment contains:

- Stable UUID and visible sequence number.
- Markdown body.
- Semantic intent: `change`, `fix`, or `preserve`.
- Linked annotation object IDs.
- Zero or more attachment references.
- Optional status: `open`, `accepted`, `resolved`.

Each attachment contains:

- Stable asset ID derived from SHA-256.
- Original filename and detected media type.
- Byte count and optional pixel dimensions.
- Role: `visualDetail`, `icon`, `reference`, or `sourceFile`.
- Optional caption and alt text.
- Storage path inside the bundle.

Supported inline previews in the first release are PNG, JPEG, WebP, sanitized
SVG, and PDF thumbnail. Other files remain downloadable references. A comment
can have several attachments, and the same asset can be referenced by several
comments without duplication.

SVG attachments used as icons remain vector assets. They may be placed,
scaled, rotated, and moved without rasterization. SVG scripts, event handlers,
foreign objects, external URLs, external fonts, and remote image references
must be rejected or removed during import.

## MCP contract

Proposed tools:

```text
create_annotation(source_path, destination_path?)
open_annotation(document_path)
add_attachment(document_id, comment_id, source_path, role, caption?)
save_annotation(document_id, expected_revision)
export_annotation(document_id, format, destination_path)
validate_annotation(document_path)
read_review(document_path)
```

Mutating tools return a revision digest. Save uses optimistic concurrency and
fails if another process changed the bundle.

`read_review` returns bounded structured content:

- Source image identity and dimensions.
- Ordered comments.
- Semantic intent and linked geometry.
- Attachment metadata and safe resource links.
- Export paths selected by the user.

It does not inline arbitrary attachment bytes into the model context.

## Editor experience

### Layout

- Top toolbar: Select, Pin, Arrow, Shape, Text, Place Asset, Undo, Redo, Zoom,
  Save, Export.
- Center: pannable image with vector overlay.
- Right inspector: ordered comments and attachments.
- Bottom status: zoom, document revision, save state, validation issues.

### Interactions

- Clicking Pin creates the next number and focuses a new comment.
- Dragging with Arrow creates an arrow; dragging endpoints or curve handles
  edits it.
- Selecting Blue, Red, or Green updates both the annotation and linked comment
  intent.
- Dropping a file on a comment attaches it.
- Dropping a supported image or SVG on the canvas imports it as an attachment
  and creates a placed asset.
- Selecting a comment highlights all linked objects; selecting an object
  focuses its comment.
- Keyboard shortcuts cover all tools, navigation, save, undo, and export.
- Undo and redo operate on structured commands, not image snapshots.

## Filesystem and security rules

- Open only explicit user-selected paths or paths supplied in the current Codex
  request.
- Never overwrite the source screenshot.
- Reject symlinks for source images and attachments in the first release.
- Detect media types from bytes, not filename alone.
- Limit source images to 100 MiB and 32,768 pixels per side.
- Limit individual attachments to 100 MiB and a document to 500 MiB.
- Store assets by digest and verify them when reopening.
- Write a sibling temporary package, fsync files and directory, then atomically
  replace only an owned document revision.
- Preserve an unchanged prior revision until the new revision commits.
- Reject traversal, absolute paths in the document manifest, duplicate
  normalized paths, and unexpected bundle entries.
- Sanitize SVG before preview or placement.
- Never execute attachments, scripts, macros, or embedded content.
- Redact local absolute paths from model-facing summaries unless explicitly
  requested.

## Delivery milestones

### P0 — Capability spike (1–2 days)

- Confirm MCP App support for SVG pointer interaction, keyboard focus, drag and
  drop, and tool calls back to a local server.
- Confirm safe transfer of local attachment bytes through the server.
- Render one editable arrow and one numbered pin over the Home baseline.
- Save and reopen a minimal `document.json`.

Exit: the architecture is proven or replaced by a small native macOS companion
editor while retaining the same MCP contract and document format.

### P1 — Document library and MCP server (2–3 days)

- Implement schema 1 with explicit decoders and validation.
- Implement content-addressed source and attachment storage.
- Add atomic save, revision conflicts, sanitization, and bounded resource
  access.
- Add tests for corrupt documents, unsafe SVG, symlinks, traversal, limits,
  atomic interruption, and concurrent saves.

Exit: create, open, attach, save, validate, and read-review tools pass.

### P2 — Editor MVP (3–5 days)

- Implement selection, numbered pins, arrows, semantic colors, comments,
  attachment thumbnails, zoom, pan, undo, redo, and keyboard shortcuts.
- Add accessible names, focus order, contrast, and reduced-motion behavior.
- Save and reopen without geometry or attachment loss.

Exit: the Home screenshot can be annotated entirely inside the plugin.

### P3 — Assets and exports (2–3 days)

- Add placed image and sanitized SVG assets.
- Export deterministic PNG and SVG.
- Include a comment legend in optional review exports.
- Verify Retina and non-Retina coordinate fidelity.

Exit: exported PNG is suitable for the LitSquare screenshot workflow and the
SVG/document remain editable.

### P4 — Codex workflow and packaging (2–3 days)

- Add the routing Skill and implementation handoff prompt.
- Add plugin install documentation and validation.
- Run end-to-end tests from screenshot open through accepted review.
- Package for a private Codex marketplace only after explicit approval.

Exit: Codex can open, present, save, and consume one complete review without
manual path transcription.

## Complexity and feasibility

The project is feasible with current Codex plugin primitives. The core editor
is conventional SVG/React work; the important engineering lies in safe local
file handling, attachment packaging, atomic saves, and the host/App bridge.

- Capability spike: 1–2 days.
- Useful MVP: approximately 7–12 focused development days.
- Polished, accessible, conflict-safe release: approximately 3–4 weeks.

The main risk is the MCP App host boundary for local drag-and-drop and file
selection. P0 explicitly proves it before the editor is expanded. If the host
cannot provide the necessary byte transfer, a sandboxed SwiftUI companion app
is the fallback; the Codex plugin, MCP tools, and `.csannot` format remain the
same.

## Test matrix

- Document: deterministic encoding, version refusal, unknown fields, corrupt
  assets, digest mismatch, and migration fixtures.
- Geometry: coordinate round trips, arrow handles, transforms, z-order, zoom,
  and display-scale independence.
- Attachments: multiple files, deduplication, missing/corrupt assets, SVG
  sanitization, PDF thumbnails, unsupported previews, and size limits.
- Safety: source preservation, symlinks, traversal, external references,
  concurrent edits, failure after each write phase, and foreign sentinels.
- UI: pointer, keyboard-only, VoiceOver order, high contrast, reduced motion,
  narrow windows, light/dark appearance, and 1×/2× displays.
- Export: stable SVG, native-scale PNG, semantic legend, embedded attachment
  rules, and reopen-after-export.
- Integration: Codex opens an explicit screenshot, shows the editor, receives
  the ordered review, and never reads unrelated files.

## Initial repository tasks

1. Complete P0 and record the App-host capability results.
2. Choose TypeScript versions and pin dependencies.
3. Define JSON Schema for `.csannot` schema 1.
4. Replace the empty `.mcp.json` and `.app.json` placeholders with the proven
   local server and app entry points.
5. Add `skills/annotate-screenshot/SKILL.md` only after the tool contract is
   stable.
6. Validate the plugin and add a local development install script.
7. Keep the repository private and do not publish or install it until
   separately approved.

## Deferred

- Multi-user collaboration and cloud sync.
- Freehand drawing and pressure-sensitive input.
- Video and animated-image annotation.
- OCR and automatic issue detection.
- Comments synchronized to GitHub, Linear, Figma, or other services.
- Public marketplace publication.
