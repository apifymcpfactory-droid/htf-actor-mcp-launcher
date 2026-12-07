# HTF Actor MCP Launcher

Choose HTF Actors for an MCP client without copying long tool-selection URLs. This small open-source launcher generates native remote configurations or starts the official Apify Model Context Protocol (MCP) server over local stdio with explicit Actor selection. Howth Technology Factory supplies the presets and launcher; Apify supplies the MCP runtime and hosts the Actors.

This launcher provides 36 presets for the official Apify MCP runtime. Apify hosts the Actors and handles execution and billing.

Verification on 30 November 2026: the launcher initialized the official Apify runtime 0.23.0 over stdio and listed the EU VAT Validator Actor tool plus Apify's supporting run/result tools. No Actor tool was executed. Offline selection, argument and environment-isolation checks also pass. Cline installation and Docker gateway compatibility have not been verified.

## Evaluate a workflow before connecting

- **Domain Health Audit** (`domain-health-audit`). [Review a fictional website migration handoff](https://howthtechnologyfactory.pro/insights/website-migration-batch-signoff.html?utm_source=github&utm_medium=referral&utm_campaign=htf-20261207-hol-launcher-001&utm_content=hol-launcher-domain-example-01&htf_campaign=HTF-20261207-HOL-LAUNCHER-001&htf_product=domain-health-audit&htf_post=hol-launcher-domain-example-01) and see what DNS, certificate and email-routing evidence a client can review.
- **PDF Toolkit** (`pdf-toolkit`). [Estimate the cost of a planned PDF batch](https://howthtechnologyfactory.pro/products/pdf-toolkit.html?utm_source=github&utm_medium=referral&utm_campaign=htf-20261207-hol-launcher-001&utm_content=hol-launcher-pdf-example-01&htf_campaign=HTF-20261207-HOL-LAUNCHER-001&htf_product=pdf-toolkit&htf_post=hol-launcher-pdf-example-01#pdf-batch-cost) before choosing a sample or running your own files.
- **Jobs API All Sources** (`jobs-api-all-sources`). [Inspect a sample across three supported employer boards](https://howthtechnologyfactory.pro/products/jobs-api-all-sources.html?utm_source=github&utm_medium=referral&utm_campaign=htf-20261207-hol-launcher-001&utm_content=hol-launcher-jobs-example-01&htf_campaign=HTF-20261207-HOL-LAUNCHER-001&htf_product=jobs-api-all-sources&htf_post=hol-launcher-jobs-example-01#evaluate-mixed-job-boards) and check the proposed input and current marketplace pricing.

The [buyer catalogue in JSON](https://howthtechnologyfactory.pro/insights/apify-buyer-offers.json) records more evaluation, pricing and connection routes. Check that the Actor you select appears in this launcher's `--list` output before using `--config`. Review the proposed inputs and charge before authorising any run.

## Choose a connection

Node.js 22 or later is required. The remote configuration generator has no dependency installation step:

```text
git clone https://github.com/apifymcpfactory-droid/htf-actor-mcp-launcher.git
cd htf-actor-mcp-launcher
node bin/htf-actors.cjs --list
node bin/htf-actors.cjs --config eu-vat-validator
node bin/htf-actors.cjs --config legal-entity-identity-review website-business-contact-review
```

Copy the generated `mcpServers` entries into a compatible client's configuration. The native URL supports Apify's OAuth flow; the client asks you to sign in. Configuration generation is offline and does not modify a client file.

For a client requiring local stdio, install the pinned official runtime in this package or an isolated runtime directory. `HTF_MCP_RUNTIME_ROOT` can point to that directory's package root. It must contain `node_modules/@apify/actors-mcp-server` version 0.23.0.

```text
npm ci --ignore-scripts --no-audit --no-fund
node bin/htf-actors.cjs --stdio eu-vat-validator
```

Set `APIFY_TOKEN` through your MCP client's environment settings. Do not put it in arguments, URLs, source control or public screenshots. The stdio process passes only necessary operating-system environment fields and this token to Apify's runtime. It does not automatically download packages.

Example stdio client entry, after installation:

```json
{
  "mcpServers": {
    "htf-eu-vat-validator": {
      "command": "node",
      "args": ["/absolute/path/to/htf-actor-mcp-launcher/bin/htf-actors.cjs", "--stdio", "eu-vat-validator"],
      "env": {"APIFY_TOKEN": "<YOUR_APIFY_TOKEN>"}
    }
  }
}
```

Use a real absolute path on your system. On Windows, escape backslashes in JSON. For an isolated runtime, add `HTF_MCP_RUNTIME_ROOT` to the same `env` object. The launcher requests only the chosen Actors; Apify may also expose supporting run/result tools. This selection is not an account permission boundary.

## Charges, verification and support

The launcher source is free. Apify bills Actor execution to the connecting account according to each Actor's linked pricing. `actors.json` contains direct product pages. Connecting and listing tool metadata does not execute an Actor. Do not call Actor tools merely to verify installation; ordinary calls can incur charges.

Run `node --test test/launcher.test.cjs` for offline selection, argument and environment checks. Those checks do not certify Cline, Docker or other client compatibility. A real client test must initialize the pinned runtime, list tools, find the selected Actor tool and disconnect without running it.

For Cline marketplace submission, Cline must successfully install/configure this source using only this README or `llms-install.md`; the marketplace's required checkbox remains unchecked until that observation exists. A public repository and 400×400 PNG are also required. Editorial acceptance is separate.

[HTF support](https://howthtechnologyfactory.pro/contact.html) · [Apify MCP documentation](https://docs.apify.com/mcp) · [Official runtime source](https://github.com/apify/apify-mcp-server)

The root MIT license applies to the launcher source and presets in this repository. The hosted Actors retain their own terms. The upstream runtime is a separate MIT-licensed Apify project, installed as a dependency and subject to its own notices. This package is not published to npm. See `manifest.json` for the public file inventory and verified scope.
