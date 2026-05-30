# CFO Foundation Accounting Dashboard

Reusable, source-verifiable accounting dashboard for CFO, controllership, audit, tax, treasury, and shared-services teams.

## What It Includes

- Executive accounting dashboard with KPI cards, charts, accordions, drilldowns, and source lineage.
- Tabs for close, record-to-report, payables, receivables, cash, tax, audit and controls, integrations, data entry, and FAQ.
- Source verification for ERP GL, bank feeds, AP/AR subledgers, tax engine, Excel, PowerPoint, PDF, Word, external dashboards, and manual entry.
- Interactive drawer with transaction details, source verification, audit trail, source preview, and related transactions.
- Upload/manual/connector actions that update visible logs and audit events.
- Responsive desktop and mobile layouts.

## Local Run

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
```

## Standalone File

`dashboard-standalone.html` is generated as a single-file fallback that can be opened directly without a local server.

```bash
node scripts/create-standalone.mjs
```

## Data Contract

See `docs/data-contract.md` for the source verification and audit-log model.
