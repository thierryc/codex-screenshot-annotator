# Design QA — light and dark header surfaces

## Evidence

- Source visual truth: the submitted Browser comments requesting pure white in light appearance and `#181818` in dark appearance, normalized against the pre-change light capture at `/var/folders/x5/fygm197n4zg2k5l0shskngr80000gr/T/codex-annotator-capture-60c39fb0-f479-4174-b7ff-c4ab4af716b7.jpg`.
- Implementation screenshot: `/var/folders/x5/fygm197n4zg2k5l0shskngr80000gr/T/codex-annotator-capture-f75167b6-19b4-4b55-b040-de0ffdbf1ca5.jpg`.
- Full-view comparison: `/private/tmp/codex-annotator-header-theme-comparison.jpg`.
- Focused toolbar comparison: `/private/tmp/codex-annotator-header-theme-toolbar-comparison-2x.jpg`.
- Viewport and density: 1280 × 720 CSS pixels at device scale factor 1; source and implementation are both 1280 × 720 JPEGs with no density conversion.
- State: light appearance, empty screenshot stack, `0 / 0`, Full Screenshot selected, light canvas selected. The dark reference is the submitted Browser-comment capture; its requested `#181818` value is enforced by the stylesheet regression test.

## Findings

- No actionable P0, P1, or P2 differences remain.
- Fonts and typography: system UI type, sizes, weights, line heights, truncation, and wrapping are unchanged.
- Spacing and layout rhythm: header height, padding, borders, segmented-control geometry, and alignment are unchanged.
- Colors and visual tokens: the shared header/instruction surface is now exactly `#ffffff` in light appearance and `#181818` in dark appearance. Existing foreground, border, hover, selected, disabled, and focus tokens remain unchanged.
- Image quality and asset fidelity: no screenshot rendering or icon assets changed.
- Copy and content: filename, dimensions, annotation instructions, labels, and accessible names are unchanged.

## Interaction and Health Checks

- Confirmed the light empty-state header renders as pure white in the in-app Browser.
- Confirmed both exact theme values are served by the local viewer and covered by the dependency-free regression test.
- The complete suite passes on Node 18, 20, and 22; plugin and skill validators pass.
- Focused comparison was required because the light-theme change from `#fbfbfc` to `#ffffff` is too subtle to judge reliably from the full view alone.

## Comparison History

- Initial comparison: no P0/P1/P2 issues. The light surface is visibly neutral and the dark value exactly matches the submitted specification.

## Follow-up Polish

- None for this scoped change.

## Final Result

final result: passed
