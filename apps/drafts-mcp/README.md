# Write Placid's AI draft connection

This optional connection lets a compatible AI assistant create or update private drafts in Write Placid Studio. MCP is the standard used to connect the assistant to the draft tool.

It uses approved private access. The [demo Studio](https://write-placid-studio.maxpfennighaus.workers.dev/) is not an open registration service, and its publishing remains disabled.

## Working on a draft

Before replacing a draft, compare the proposed text with the current version in Studio. A chat can hold an earlier copy even after someone has cut a paragraph in the editor.

Ask the assistant to save a new piece with its title and full body. To revise an existing draft, identify it by its exact current title or its saved short name, called a slug. To rename a draft, identify the existing one and supply the new title.

The tool saves the whole body supplied for that revision. It does not apply an instruction such as “change paragraph two” by itself; the assistant first prepares the complete revised draft.

An optional one-line summary can be included. Leaving it out keeps the existing summary; supplying an empty summary clears it.

If the draft cannot be identified, the name is ambiguous, the piece has publishing history or another edit conflicts, the connection refuses the update. Check the draft in Studio before trying again.

This connection cannot publish or delete writing. Saving here creates or updates a private draft, not a live page.

## Setup and tool details

The [technical reference](TECHNICAL.md) gives the connection address, sign-in setup, exact tool arguments and checks. The tool is named `save_write_placid_draft`. Read the [Studio guide](../studio/README.md) for the editor and its separate publishing process.
