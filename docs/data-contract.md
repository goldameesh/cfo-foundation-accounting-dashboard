# Foundation Accounting Dashboard Data Contract

This dashboard is intentionally source-led. Every metric, row, exception, and drilldown should carry:

- `sourceSystem`: e.g. ERP GL, Bank Feed, AP Subledger, AR Subledger, Tax Engine, Excel Upload, Manual Entry.
- `sourceRecordId`: immutable source key or import row id.
- `period`: accounting period in `YYYY-MM`.
- `entity`: legal entity, business unit, or consolidation node.
- `currency`: transaction or reporting currency.
- `lastUpdated`: timestamp from the source or ingestion job.
- `confidence`: `system`, `manual`, `estimated`, `pending`, or `reconciled`.

Recommended load paths:

1. **Excel Upload**: map workbook sheets to ledger, AP, AR, bank, tax, controls, and close tables. Save mappings by template.
2. **PowerPoint Upload**: extract management reporting packs, board decks, close review slides, and commentary tables. Preserve slide number, file hash, uploader, and extraction confidence.
3. **PDF Upload**: extract bank statements, vendor statements, audit confirmations, tax filings, and signed approvals. Preserve page number, text coordinates where available, file hash, and extraction confidence.
4. **Word Upload**: extract accounting memos, policy notes, audit narratives, tax memos, and close sign-offs. Preserve section heading, paragraph id, file hash, and reviewer.
5. **Manual Entry**: capture adjustment, reason code, attachment/reference, preparer, approver, and audit trail.
6. **ERP/API Connector**: connect read-only first, then schedule period/entity extracts and source-health checks.
7. **External Dashboard / BI Source**: connect read-only to Power BI, Tableau, Looker, Qlik, or custom dashboards where the dashboard is the downstream source of a metric. Preserve dataset/report id and refresh timestamp.

No metric should be displayed without a visible source label or a drilldown path.

Audit-log minimum fields:

- `eventId`
- `timestamp`
- `actor`
- `action`
- `sourceSystem`
- `objectType`
- `objectId`
- `before`
- `after`
- `reason`
- `approvalStatus`
- `evidenceLink`
- `hash`

The audit log should be append-only. Production deployments should store it outside the browser in a controlled database or immutable event log.
