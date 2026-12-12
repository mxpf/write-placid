# Write Placid

A website template for publishing your own writing, with an optional private editor.

Start with a public site for essays, pages and shorter updates. Replace the sample writing with your own. If you want to write from a phone or keep drafts online, you can add Studio, the private editor. Reading reports and an AI draft connection are separate options.

[Use this template](https://github.com/mxpf/write-placid/generate) · [Set up your site and Studio](docs/SETUP.md) · [Read the public demo](https://maxpfennig.haus/write-placid/)

The template includes both the website and Studio. You host your own copy and choose who can sign in. [Thinkinghaus](https://thinking.haus/) uses the same publishing and editing code with its own design, manuscripts and private Studio.

![Write Placid publication](docs/site-desktop.png)

## Choose the parts you need

- [**Site**](apps/site/README.md) turns your writing into public web pages. It includes essays, standalone pages, a feed that readers can subscribe to and a `/now` page for your latest update.
- [**Studio**](apps/studio/README.md) is the optional private editor. It saves drafts, works on phones and can publish through GitHub when that connection is enabled. kDrive storage and Google Docs sync are optional.
- [**Drafts MCP**](apps/drafts-mcp/README.md) lets a compatible AI assistant create or update private Studio drafts. MCP is a standard for connecting assistants to other tools. This connection cannot publish or delete writing.
- [**Trackinghaus**](apps/trackinghaus/README.md) is an optional public report of weekly page-view counts.

The public site is made of finished web files. Readers can still visit it when the editor is offline.

| Private editor | Weekly reading report |
| --- | --- |
| ![Write Placid Studio](docs/studio-editor.png) | ![Trackinghaus weekly reading](docs/trackinghaus-desktop.png) |

## Trying the editor

The [demo Studio](https://write-placid-studio.maxpfennighaus.workers.dev/) requires an approved sign-in. It is not an open account-registration service. Publishing is disabled in that demo.

Once signed in, choose **New piece** to create a private draft. Changes save automatically; wait for **Saved online** before closing the tab. You can add an optional one-line summary below the title. Deleting a draft removes it from the library while retaining a private recovery copy.

The demo's AI draft connection uses the same approved access. Its [guide](apps/drafts-mcp/README.md) explains how it finds the right draft and handles competing edits.

## Building your own publication

This is source code you can adapt, rather than a hosted publishing subscription. Your writing is stored in Markdown, a plain-text format with simple marks for headings, emphasis and links. The public website can run on its own; online editing requires additional hosting and sign-in setup.

The [setup guide](docs/SETUP.md) covers installation, publishing and upgrades. The [technical reference](TECHNICAL.md) gives local preview commands and development checks.

## Design and ownership

The design uses simple typography, underlined links and generous spacing. Make Placid and Write Placid are the foundations behind [my portfolio](https://maxpfennig.haus) and [Thinkinghaus](https://thinking.haus), with those sites keeping their own content and design choices.

The code uses the [MIT License](LICENSE). The included Instrument Sans font uses the [SIL Open Font License](docs/Instrument-Sans-OFL.txt). Your writing remains yours.
