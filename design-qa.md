# Design QA — borderless toolbar groups

## Evidence

- Source visual truth: Browser Comment 2, normalized against the pre-change viewer capture at `/var/folders/x5/fygm197n4zg2k5l0shskngr80000gr/T/codex-annotator-capture-a6336ef1-c5d9-4c1c-864b-b5d9c91fa7b4.jpg`.
- Implementation screenshot: `/var/folders/x5/fygm197n4zg2k5l0shskngr80000gr/T/codex-annotator-capture-60c39fb0-f479-4174-b7ff-c4ab4af716b7.jpg`.
- Full-view comparison: `/private/tmp/codex-annotator-toolbar-borderless-comparison.jpg`.
- Focused toolbar comparison: `/private/tmp/codex-annotator-toolbar-borderless-toolbar-comparison-2x.jpg`.
- Viewport and density: 1280 × 720 CSS pixels at device scale factor 1; source and implementation are both 1280 × 720 JPEGs with no density conversion.
- State: light appearance, empty screenshot stack, `0 / 0`, Full Screenshot selected, light canvas selected.

## Findings

- No actionable P0, P1, or P2 differences remain.
- Fonts and typography: system UI type, sizes, weights, line heights, truncation, and wrapping are unchanged.
- Spacing and layout rhythm: the three segmented toolbar groups keep their previous outer footprint. Replacing the removed 1px border with 1px of additional padding prevents any toolbar shift while preserving the 28px controls.
- Colors and visual tokens: all three groups now rely only on the existing low-contrast control background. The visible outer stroke is removed, while hover, selected, disabled, and focus treatments retain their existing contrast.
- Image quality and asset fidelity: no screenshot rendering or icon assets changed.
- Copy and content: filename, dimensions, annotation instructions, labels, and accessible names are unchanged.

## Interaction and Health Checks

- Confirmed the empty-state toolbar renders all three groups without outlines and retains the existing selected controls.
- The dependency-free Node suite passes on Node 18, 20, and 22; plugin and skill validators pass.
- Focused comparison was required because the requested change is a subtle 1px toolbar treatment that is not reliably judged from the full view alone.

## Comparison History

- Initial comparison: no P0/P1/P2 issues. The revised groups are visibly quieter and match the requested background-only treatment without affecting layout.

## Follow-up Polish

- None for this scoped change.

## Final Result

final result: passed
