# Codex Screenshot Annotator

> [!NOTE]
> **This project was archived on August 12, 2026.** The screenshot annotation
> workflow it explored is now available directly in Codex, so this plugin is no
> longer needed or maintained.

![Codex Screenshot Annotator showing a webpage in the local review viewer](assets/social-preview.png)

Codex Screenshot Annotator was a small, local-first experiment by
[Thierry Charbonnel](https://github.com/thierryc) and
[LitSquare](https://github.com/thierryc). It made it possible to open or capture
screenshots, annotate exact elements or areas, and return those comments to the
same Codex task.

The best possible ending for a utility like this is for the platform to make it
unnecessary. Codex now provides this workflow natively, with the reach and
integration that a small independent plugin could not offer. I do not know
whether anyone at OpenAI saw this project, and I am not claiming that it
influenced the product. I am simply happy to see the same problem solved for
everyone.

Thank you to the OpenAI Codex product and design teams for continuing to make
visual collaboration with coding agents feel more natural.

## Project timeline

- **July 26, 2026** — Development began.
- **July 31, 2026** — The first public version, `v0.2.0`, was released.
- **August 4, 2026** — The final version, `v0.3.3`, was released.
- **August 12, 2026** — The repository was archived after the workflow became
  available directly in Codex.

## What the experiment explored

- Opening local PNG, JPEG, and WebP screenshots in a review surface.
- Capturing the visible viewport or a complete scrollable page.
- Reviewing and navigating multiple screens in one session.
- Attaching comments to precise elements or selected areas.
- Returning visual feedback to the original Codex task.
- Keeping screenshots local, without a hosted service, account, analytics, or
  telemetry.

These capabilities are now better served by the native Codex experience. This
repository remains online as an open-source reference, but it will not receive
compatibility, support, or security updates. Please use the functionality built
into Codex for new work.

## The two posts

- [Introducing the open-source experiment — August 6, 2026](https://www.linkedin.com/posts/thierrycharbonnel_openaicodex-aiagents-opensource-ugcPost-7491091932647989248-3iGf/)
- [A happy ending: the plugin is now obsolete — August 12, 2026](https://www.linkedin.com/posts/thierrycharbonnel_openai-codex-aiagents-share-7493267401632014336-Vfwh/)

## License

The source code and documentation remain available under the
[MIT License](LICENSE). The LitSquare name, logo, icon and glyph designs, and
related visual assets are excluded from that license and remain all rights
reserved. See the [LitSquare Brand and Artwork License](BRAND-LICENSE.md) for
the exact scope, including the private-use glyphs `U+E000` through `U+E004`.

Thank you to everyone who tried the plugin, shared feedback, or simply followed
the experiment. Onward to the next small problem worth solving.
