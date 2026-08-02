# Design QA — toolbar theme refinement

## Evidence

- Source visual truth: the submitted Browser comments requesting borderless groups, light/dark header surfaces, and softer inactive icons, normalized against the pre-icon-change light capture at `/var/folders/x5/fygm197n4zg2k5l0shskngr80000gr/T/codex-annotator-capture-f75167b6-19b4-4b55-b040-de0ffdbf1ca5.jpg`.
- Implementation screenshot: `/var/folders/x5/fygm197n4zg2k5l0shskngr80000gr/T/codex-annotator-capture-3fd67d6a-5877-4490-8e49-b8c8a7feba62.jpg`.
- Full-view comparison: `/private/tmp/codex-annotator-inactive-icon-comparison.jpg`.
- Focused toolbar comparison: `/private/tmp/codex-annotator-inactive-icon-toolbar-comparison-2x.jpg`.
- Viewport and density: 1280 × 720 CSS pixels at device scale factor 1; source and implementation are both 1280 × 720 JPEGs with no density conversion.
- State: light appearance, empty screenshot stack, `0 / 0`, Full Screenshot selected, light canvas selected. Dark-theme values are enforced by the stylesheet regression test against the submitted dark reference.

## Findings

- No actionable P0, P1, or P2 differences remain.
- Fonts and typography: system UI type, sizes, weights, line heights, truncation, and wrapping are unchanged.
- Spacing and layout rhythm: header height, padding, borders, borderless group geometry, and alignment are unchanged.
- Colors and visual tokens: the shared header/instruction surface remains `#ffffff` in light and `#181818` in dark. Inactive icon buttons now use `#8E8F90` in light and `#8B8B8B` in dark; selected icons retain the existing high-contrast foreground.
- Image quality and asset fidelity: no screenshot rendering or icon assets changed.
- Copy and content: filename, dimensions, annotation instructions, labels, and accessible names are unchanged.

## Interaction and Health Checks

- Confirmed inactive `+`, `−`, image-size, and canvas-background icons share the softened token while selected controls remain visually dominant.
- Confirmed disabled opacity, hover surfaces, focus rings, and pressed states retain their existing behavior.
- The complete suite passes on Node 18, 20, and 22; plugin and skill validators pass.
- Focused comparison was required because the icon-color adjustment is too subtle to judge reliably from the full view alone.

## Comparison History

- Initial comparison: no P0/P1/P2 issues. Inactive icons are visibly quieter without weakening selected-state hierarchy or changing layout.

## Follow-up Polish

- None for this scoped change.

## Final Result

final result: passed
