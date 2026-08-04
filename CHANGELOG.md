# Changelog

All notable changes to Codex Screenshot Annotator are documented here.

## [0.3.3] - 2026-08-04

### Added

- Preload up to 12 ordered local screenshots through repeated `--image`
  arguments and reconstruct the complete review whenever its durable URL is
  reopened.
- Verify the expected screen count, screen names, Browser visibility, and
  Codex-panel handoff before reporting that a review is open.

### Changed

- Preserve completed review tabs as Browser `deliverable` output instead of an
  in-progress `handoff`.
- Treat localhost `EPERM` errors as sandbox-permission failures with an exact
  retry path and explicit cleanup when launch or panel presentation fails.

### Fixed

- Prevent Codex from claiming that a screenshot review is visible when only
  background navigation succeeded or when a released tab no longer exists.
- Prevent additional preloaded screenshots from disappearing when a review tab
  must be recreated.

## [0.3.2] - 2026-08-02

### Changed

- Removed the visible outlines from all three toolbar control groups while preserving their neutral backgrounds, dimensions, and interaction states.
- Set the toolbar and annotation hint surface to pure white in light appearance and `#181818` in dark appearance.
- Softened inactive toolbar icons to `#8E8F90` in light appearance and `#8B8B8B` in dark appearance.

## [0.3.1] - 2026-08-02

### Added

- Select multiple PNG, JPEG, or WebP images in either native picker and append them in source order.
- Append multiple images from one drag-and-drop operation with per-file validation and a concise result summary.

### Changed

- The review toolbar and annotation hint now use quieter type, spacing, borders, and neutral surfaces that blend more naturally with Codex Browser chrome.
- Batch ingestion activates and scrolls to the last successfully added screenshot once, without disturbing existing annotation targets.

## [0.3.0] - 2026-08-01

### Added

- Review up to 12 screenshots in one vertically scrolling local session.
- Use a compact numbered dropdown to jump between screens and follow the active screen while scrolling.
- Append local images with the `+` control, drag and drop, or paste from the pasteboard.
- Remove the active screen with the `−` control while keeping remaining annotation targets stable.

### Changed

- Fit, full-screenshot, actual-size, and canvas-background controls now apply across the complete screen stack.
- Plugin guidance and metadata now describe multi-screen review.

### Security and privacy

- Multi-screen sessions remain memory-only with no upload endpoint, persistence, account, analytics, or remote service.

## [0.2.0] - 2026-07-31

### Added

- Capture the visible viewport or full page of an identified in-app Browser tab.
- Open one local PNG, JPEG, or WebP screenshot in a local-only review viewer.
- Return native Browser element and area comments directly to the active Codex task.
- Fit, fill, actual-size, and canvas-background controls.
- Dismissible annotation instructions and accessible icon-only image-size controls.
- Git-backed LitSquare marketplace distribution for Codex.

### Security and privacy

- The viewer binds only to `127.0.0.1`, uses an unguessable session URL, and expires after 60 minutes.
- Screenshots stay local; the viewer has no upload endpoint, account, analytics, or remote service.

[0.2.0]: https://github.com/thierryc/codex-screenshot-annotator/releases/tag/v0.2.0
[0.3.0]: https://github.com/thierryc/codex-screenshot-annotator/releases/tag/v0.3.0
[0.3.1]: https://github.com/thierryc/codex-screenshot-annotator/releases/tag/v0.3.1
[0.3.3]: https://github.com/thierryc/codex-screenshot-annotator/releases/tag/v0.3.3
[0.3.2]: https://github.com/thierryc/codex-screenshot-annotator/releases/tag/v0.3.2
