# Installation for MCP clients

Read README.md first. This is a local launcher for the official Apify MCP runtime, not a new remote service.

1. Check Node.js 22+ and choose a preset from `node bin/htf-actors.cjs --list`.
2. Prefer native remote configuration when the client supports it: run `--config <actor>` and add the resulting entry without replacing unrelated servers. Authenticate with the user's own Apify OAuth flow.
3. For stdio, install package.json's pinned dependency in this checkout or an isolated runtime folder. Do not install global packages. Do not change the pinned version as part of installation.
4. Add an MCP entry invoking Node with the absolute launcher path, `--stdio` and the selected Actor. Supply the user's APIFY_TOKEN through supported secret/environment settings, never source/arguments. Set HTF_MCP_RUNTIME_ROOT if the dependency is in a separate folder.
5. Initialize and list tools. Confirm `apifmcpfactory--<actor>` or the precise current Actor tool name shown by Apify. Do not execute an Actor to test setup; execution may be charged.
6. Record the actual client version, package version, selected Actor, initialization and tool-list result. Installation failures remain failures; do not mark the Cline test complete from offline tests.

On errors, stop after one focused correction. Preserve unrelated client configuration and never print credentials.
