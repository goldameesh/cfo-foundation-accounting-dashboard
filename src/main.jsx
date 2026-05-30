import React, { useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";

const tabs = [
  "Executive",
  "Close",
  "Record to Report",
  "Payables",
  "Receivables",
  "Cash",
  "Tax",
  "Audit & Controls",
  "Integrations",
  "Data Entry",
  "Background & FAQ"
];

const sourceSystems = [
  { name: "ERP GL", owner: "Controllership", status: "healthy", records: "1.42M", refresh: "May 30, 2026 01:45" },
  { name: "Bank Feed", owner: "Treasury", status: "healthy", records: "84.7K", refresh: "May 30, 2026 01:41" },
  { name: "AP Subledger", owner: "Shared Services", status: "healthy", records: "312K", refresh: "May 30, 2026 01:39" },
  { name: "AR Subledger", owner: "Order to Cash", status: "warning", records: "228K", refresh: "May 29, 2026 22:10" },
  { name: "Tax Engine", owner: "Tax", status: "healthy", records: "18.3K", refresh: "May 30, 2026 00:57" },
  { name: "Excel Upload", owner: "Local Finance", status: "manual", records: "42 files", refresh: "May 29, 2026 18:20" },
  { name: "PowerPoint Upload", owner: "Management Reporting", status: "manual", records: "8 decks", refresh: "May 29, 2026 17:15" },
  { name: "PDF Upload", owner: "Audit / Treasury", status: "manual", records: "126 docs", refresh: "May 29, 2026 16:44" },
  { name: "Word Upload", owner: "Technical Accounting", status: "manual", records: "34 docs", refresh: "May 29, 2026 15:32" },
  { name: "External Dashboard", owner: "BI / Analytics", status: "warning", records: "15 datasets", refresh: "May 29, 2026 21:05" },
  { name: "Manual Entry", owner: "Controllers", status: "healthy", records: "1.9K", refresh: "May 30, 2026 01:12" }
];

const uploadChannels = [
  {
    type: "Excel",
    source: "Excel Upload",
    accepts: ".xlsx, .xls, .csv",
    examples: "Trial balance, AP aging, bank recon, close checklist",
    verification: "Sheet map, row count, control total, file hash"
  },
  {
    type: "PowerPoint",
    source: "PowerPoint Upload",
    accepts: ".pptx, .ppt",
    examples: "Board pack, close review deck, KPI commentary",
    verification: "Slide number, table extraction confidence, file hash"
  },
  {
    type: "PDF",
    source: "PDF Upload",
    accepts: ".pdf",
    examples: "Bank statements, audit confirmations, tax filings, signed approvals",
    verification: "Page number, text coordinates, file hash, OCR confidence"
  },
  {
    type: "Word",
    source: "Word Upload",
    accepts: ".docx, .doc",
    examples: "Accounting memo, policy note, tax memo, audit narrative",
    verification: "Section heading, paragraph id, reviewer, file hash"
  }
];

const auditSeed = [
  {
    eventId: "AUD-20260530-001",
    timestamp: "May 30, 2026 01:45",
    actor: "system.integration",
    action: "Refreshed ERP GL extract",
    sourceSystem: "ERP GL",
    objectType: "Ledger Balance",
    objectId: "TB-2026-05-US",
    before: "$152.1M assets",
    after: "$152.3M assets",
    approvalStatus: "System verified",
    evidenceLink: "ERP job run 8841"
  },
  {
    eventId: "AUD-20260529-118",
    timestamp: "May 29, 2026 18:20",
    actor: "regional.controller",
    action: "Uploaded close checklist workbook",
    sourceSystem: "Excel Upload",
    objectType: "Close Task",
    objectId: "CLOSE-MAY-2026",
    before: "38 / 58 reconciliations",
    after: "42 / 58 reconciliations",
    approvalStatus: "Pending review",
    evidenceLink: "file hash 7f9c-2ab1"
  },
  {
    eventId: "AUD-20260529-103",
    timestamp: "May 29, 2026 16:44",
    actor: "audit.manager",
    action: "Attached bank confirmation PDF",
    sourceSystem: "PDF Upload",
    objectType: "Audit Evidence",
    objectId: "BANK-CONF-US-001",
    before: "Missing evidence",
    after: "Evidence attached",
    approvalStatus: "Approved",
    evidenceLink: "page 2, hash 42bd-9a11"
  }
];

const kpis = [
  { label: "Revenue MTD", value: "$50.4M", delta: "-4.2%", trend: "bad", source: "ERP GL" },
  { label: "Gross Margin YTD", value: "38.6%", delta: "+1.3pp", trend: "good", source: "ERP GL" },
  { label: "Net Income YTD", value: "$6.8M", delta: "-8.7%", trend: "bad", source: "ERP GL" },
  { label: "Cash Balance", value: "$22.7M", delta: "-13.0%", trend: "bad", source: "Bank Feed" },
  { label: "Working Capital", value: "$18.2M", delta: "+6.5%", trend: "good", source: "ERP GL" },
  { label: "Days Cash on Hand", value: "64", delta: "-7 days", trend: "bad", source: "Bank Feed" }
];

const trend = [
  ["Jun 25", 44, 23, 4],
  ["Jul 25", 42, 24, 5],
  ["Aug 25", 43, 24, 11],
  ["Sep 25", 44, 23, 8],
  ["Oct 25", 43, 22, 3],
  ["Nov 25", 43, 24, 5],
  ["Dec 25", 51, 27, 11],
  ["Jan 26", 45, 23, 7],
  ["Feb 26", 42, 22, 9],
  ["Mar 26", 43, 23, 7],
  ["Apr 26", 45, 24, 10],
  ["May 26", 44, 23, 9]
];

const balance = [
  { label: "Cash & Equivalents", value: 22.7, color: "#007c7a", source: "Bank Feed" },
  { label: "Accounts Receivable", value: 31.6, color: "#2f6fde", source: "AR Subledger" },
  { label: "Inventory", value: 24.1, color: "#5bb6c8", source: "ERP GL" },
  { label: "PP&E", value: 45.8, color: "#7663d9", source: "ERP GL" },
  { label: "Other Assets", value: 28.1, color: "#8b8f98", source: "ERP GL" }
];

const closeRows = [
  { task: "Journals Posted", actual: 34, target: 36, source: "ERP GL", owner: "R2R" },
  { task: "Reconciliations Complete", actual: 42, target: 58, source: "ERP GL", owner: "Controllers" },
  { task: "Review & Approval", actual: 3, target: 6, source: "Manual Entry", owner: "Finance Leads" },
  { task: "Financial Statements", actual: 0, target: 3, source: "Excel Upload", owner: "Reporting" }
];

const exceptions = [
  { severity: "High", control: "Journal Approval Limit", area: "General Ledger", entity: "US Operating", date: "May 30, 2026", status: "Open", source: "ERP GL" },
  { severity: "Medium", control: "Bank Recon > 2 Days Old", area: "Cash", entity: "US Operating", date: "May 29, 2026", status: "Open", source: "Bank Feed" },
  { severity: "Medium", control: "AP Duplicate Invoice", area: "Payables", entity: "US Operating", date: "May 29, 2026", status: "Open", source: "AP Subledger" },
  { severity: "Low", control: "AR Credit Balance", area: "Receivables", entity: "EU Subsidiary", date: "May 28, 2026", status: "Open", source: "AR Subledger" },
  { severity: "Low", control: "Missing Tax Code", area: "Tax", entity: "US Operating", date: "May 28, 2026", status: "Open", source: "Tax Engine" }
];

const reconciliations = [
  { account: "1000", name: "Cash - Operating", entity: "US Operating", reconciled: "May 29, 2026", status: "Reconciled", source: "Bank Feed" },
  { account: "1100", name: "Cash - Payroll", entity: "US Operating", reconciled: "May 29, 2026", status: "Reconciled", source: "Bank Feed" },
  { account: "1200", name: "Accounts Receivable", entity: "US Operating", reconciled: "May 28, 2026", status: "Reconciled", source: "AR Subledger" },
  { account: "2000", name: "Accounts Payable", entity: "US Operating", reconciled: "May 28, 2026", status: "Reconciled", source: "AP Subledger" },
  { account: "2100", name: "Accrued Expenses", entity: "US Operating", reconciled: "May 26, 2026", status: "Pending", source: "ERP GL" }
];

const transactions = [
  {
    id: "GL-1000-20260528-000123",
    date: "May 28, 2026",
    amount: "$125,000.00",
    currency: "USD",
    account: "1000 Cash - Operating",
    entity: "US Operating",
    description: "Customer receipt - invoice INV-100245",
    reference: "CR-2026-05-28-4567",
    journal: "CRJ-2026-05-28-089",
    postedBy: "system",
    source: "Bank Feed",
    sourceRecord: "BF-TRX-8845123"
  },
  {
    id: "GL-2000-20260527-000987",
    date: "May 27, 2026",
    amount: "$25,000.00",
    currency: "USD",
    account: "2000 Accounts Payable",
    entity: "US Operating",
    description: "Vendor invoice duplicate candidate",
    reference: "AP-INV-77821",
    journal: "APJ-2026-05-27-021",
    postedBy: "ap.bot",
    source: "AP Subledger",
    sourceRecord: "AP-77821"
  },
  {
    id: "GL-4000-20260526-000765",
    date: "May 26, 2026",
    amount: "$75,000.00",
    currency: "USD",
    account: "4000 Revenue",
    entity: "EU Subsidiary",
    description: "Revenue recognition batch",
    reference: "REV-BATCH-0526",
    journal: "REV-2026-05-26-018",
    postedBy: "system",
    source: "AR Subledger",
    sourceRecord: "AR-REV-6621"
  }
];

const faq = [
  {
    q: "What is the purpose of this dashboard?",
    a: "It is a reusable CFO foundation dashboard for month-end control, record-to-report visibility, cash and working-capital monitoring, subledger health, audit readiness, and source traceability."
  },
  {
    q: "What does truth mode mean here?",
    a: "Every displayed value is tied to an explicit source label and a drilldown object. In production, each metric must be loaded from Excel, manual entry, or a connected ERP/API feed and should not be shown without source metadata."
  },
  {
    q: "Can a company replace the sample data?",
    a: "Yes. The app separates source systems, KPIs, transactions, close tasks, exceptions, reconciliations, and FAQ content so real extracts can replace the sample arrays or feed the same shapes through an API."
  },
  {
    q: "What ERP systems can this support?",
    a: "The connector model is ERP-neutral. It is designed for SAP, Oracle, Microsoft Dynamics, NetSuite, Workday, Sage, QuickBooks, or custom ledgers as long as the source fields can map to the data contract."
  }
];

const tabContent = {
  Close: {
    title: "Close Command Center",
    summary: "Period close status, blockers, approvals, reconciliations, and evidence readiness by entity.",
    rows: closeRows.map((r) => ({ Item: r.task, Owner: r.owner, Completion: `${r.actual} / ${r.target}`, Source: r.source }))
  },
  "Record to Report": {
    title: "Record to Report",
    summary: "Trial balance, journals, consolidation, intercompany, allocations, adjustments, and financial statement readiness.",
    rows: [
      { Item: "Trial Balance Loaded", Owner: "R2R", Completion: "Complete", Source: "ERP GL" },
      { Item: "Manual Journals Pending Approval", Owner: "Controllers", Completion: "7 open", Source: "Manual Entry" },
      { Item: "Intercompany Out of Balance", Owner: "Consolidation", Completion: "$0.8M", Source: "ERP GL" },
      { Item: "Allocation Jobs", Owner: "FP&A", Completion: "11 / 12 complete", Source: "ERP GL" }
    ]
  },
  Payables: {
    title: "Payables",
    summary: "AP aging, duplicate invoices, blocked payments, vendor exposure, payment-run controls, and subledger tie-out.",
    rows: [
      { Item: "AP Subledger to GL Tie-Out", Owner: "AP", Completion: "Matched", Source: "AP Subledger" },
      { Item: "Duplicate Invoice Candidates", Owner: "AP Controls", Completion: "14", Source: "AP Subledger" },
      { Item: "Blocked Payments", Owner: "Treasury", Completion: "$1.2M", Source: "AP Subledger" },
      { Item: "Top Vendor Exposure", Owner: "Procurement", Completion: "$5.4M", Source: "AP Subledger" }
    ]
  },
  Receivables: {
    title: "Receivables",
    summary: "AR aging, unapplied cash, credit balances, collections risk, disputes, and revenue-to-cash lineage.",
    rows: [
      { Item: "AR Subledger to GL Tie-Out", Owner: "O2C", Completion: "Matched", Source: "AR Subledger" },
      { Item: "Unapplied Cash", Owner: "Cash Apps", Completion: "$0.9M", Source: "Bank Feed" },
      { Item: "Credit Balance Review", Owner: "O2C Controls", Completion: "8 accounts", Source: "AR Subledger" },
      { Item: "Over 90 Days Aging", Owner: "Collections", Completion: "$3.7M", Source: "AR Subledger" }
    ]
  },
  Cash: {
    title: "Cash & Treasury",
    summary: "Bank balances, cash position, runway, working capital, bank reconciliations, restricted cash, and liquidity risk.",
    rows: [
      { Item: "Bank Feed Coverage", Owner: "Treasury", Completion: "97%", Source: "Bank Feed" },
      { Item: "Unreconciled Bank Items", Owner: "Controllers", Completion: "22", Source: "Bank Feed" },
      { Item: "Restricted Cash", Owner: "Treasury", Completion: "$2.6M", Source: "ERP GL" },
      { Item: "13-Week Forecast Loaded", Owner: "Treasury", Completion: "Current", Source: "Excel Upload" }
    ]
  },
  Tax: {
    title: "Tax",
    summary: "Tax codes, VAT/GST positions, provisions, deferred tax, jurisdiction status, and return preparation source controls.",
    rows: [
      { Item: "Missing Tax Codes", Owner: "Tax", Completion: "5 open", Source: "Tax Engine" },
      { Item: "VAT Return Data", Owner: "Tax", Completion: "Draft", Source: "Tax Engine" },
      { Item: "Deferred Tax Workpaper", Owner: "Tax", Completion: "Uploaded", Source: "Excel Upload" },
      { Item: "Jurisdiction Exceptions", Owner: "Tax", Completion: "2", Source: "Tax Engine" }
    ]
  },
  "Audit & Controls": {
    title: "Audit & Controls",
    summary: "Control exceptions, approval evidence, segregation-of-duties indicators, audit trail completeness, and remediation status.",
    rows: exceptions.map((r) => ({ Item: r.control, Owner: r.area, Completion: r.status, Source: r.source }))
  },
  Integrations: {
    title: "Integrations",
    summary: "Source availability, API health, file ingestion, mapping coverage, validation failures, and refresh cadence.",
    rows: sourceSystems.map((s) => ({ Item: s.name, Owner: s.owner, Completion: `${s.status} / ${s.records}`, Source: s.refresh }))
  }
};

function App() {
  const [activeTab, setActiveTab] = useState("Executive");
  const [period, setPeriod] = useState("May 2026");
  const [entity, setEntity] = useState("Consolidated");
  const [sourceFilter, setSourceFilter] = useState("Warnings Present");
  const [selectedSource, setSelectedSource] = useState("ERP GL");
  const [viewContext, setViewContext] = useState("Executive view: Consolidated / May 2026");
  const [expanded, setExpanded] = useState({
    performance: true,
    operations: true,
    controls: true,
    lineage: true,
    faq: true
  });
  const [drawerOpen, setDrawerOpen] = useState(() => {
    if (typeof window === "undefined") return true;
    return window.matchMedia("(min-width: 1100px)").matches;
  });
  const [selectedTransaction, setSelectedTransaction] = useState(transactions[0]);
  const [manualRows, setManualRows] = useState([]);
  const [manualForm, setManualForm] = useState({
    type: "Journal Adjustment",
    amount: "",
    source: "Manual Entry",
    description: ""
  });
  const [importLog, setImportLog] = useState([
    { name: "May close mapping template", source: "Excel Upload", status: "Validated", rows: 6420 }
  ]);
  const [auditLog, setAuditLog] = useState(auditSeed);

  const sourceHealth = useMemo(() => {
    const warning = sourceSystems.some((s) => s.status === "warning");
    return warning ? "Warnings Present" : "All Systems Operational";
  }, []);

  function selectSource(sourceName, nextTab = "Integrations") {
    setSelectedSource(sourceName);
    setSelectedTransaction(transactionForSource(sourceName));
    setActiveTab(nextTab);
    setDrawerOpen(true);
    setViewContext(`Source verified: ${sourceName}`);
  }

  function selectTransactionBySource(sourceName, context) {
    setSelectedSource(sourceName);
    setSelectedTransaction(transactionForSource(sourceName));
    setDrawerOpen(true);
    setViewContext(context || `Drilldown opened from ${sourceName}`);
  }

  function toggle(section) {
    setExpanded((current) => ({ ...current, [section]: !current[section] }));
  }

  function submitManualEntry(event) {
    event.preventDefault();
    const amount = manualForm.amount.trim();
    const description = manualForm.description.trim();
    if (!amount || !description) return;
    setManualRows((rows) => [
      {
        id: `MAN-${String(rows.length + 1).padStart(4, "0")}`,
        type: manualForm.type,
        amount,
        description,
        source: manualForm.source,
        status: "Pending approval"
      },
      ...rows
    ]);
    setAuditLog((rows) => [
      createAuditEvent({
        actor: "current.user",
        action: "Created manual finance entry",
        sourceSystem: manualForm.source,
        objectType: manualForm.type,
        objectId: `MAN-${String(manualRows.length + 1).padStart(4, "0")}`,
        before: "No entry",
        after: `${amount} - ${description}`,
        approvalStatus: "Pending approval",
        evidenceLink: "Manual entry form"
      }),
      ...rows
    ]);
    setViewContext(`Manual entry saved and audit event created: ${manualForm.type}`);
    setManualForm({ ...manualForm, amount: "", description: "" });
  }

  function simulateImport(channel = uploadChannels[0]) {
    const event = createAuditEvent({
      actor: "current.user",
      action: `Uploaded ${channel.type} source`,
      sourceSystem: channel.source,
      objectType: "Source File",
      objectId: `${channel.type.toUpperCase()}-${String(importLog.length + 1).padStart(4, "0")}`,
      before: "No imported file",
      after: channel.examples,
      approvalStatus: "Mapped for review",
      evidenceLink: channel.verification
    });
    setImportLog((rows) => [
      {
        name: `${channel.type} source upload ${rows.length + 1}`,
        source: channel.source,
        status: "Mapped for review",
        rows: 1200 + rows.length * 235
      },
      ...rows
    ]);
    setAuditLog((rows) => [event, ...rows]);
    setSelectedSource(channel.source);
    setViewContext(`${channel.type} upload mapped for review; audit event ${event.eventId} created`);
  }

  function registerConnector(name, sourceName = "External Dashboard") {
    const event = createAuditEvent({
      actor: "current.user",
      action: `Started connector mapping: ${name}`,
      sourceSystem: sourceName,
      objectType: "Connector",
      objectId: name,
      before: "Not connected",
      after: "Mapping draft opened",
      approvalStatus: "Draft",
      evidenceLink: "Connector mapping record"
    });
    setAuditLog((rows) => [event, ...rows]);
    setSelectedSource(sourceName);
    setViewContext(`${name} connector mapping opened; audit event ${event.eventId} created`);
  }

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <button className="iconButton" title="Menu">
            <Icon name="menu" />
          </button>
          <strong>Foundation Accounting</strong>
        </div>
        <nav className="nav">
          {tabs.map((tab) => (
            <button
              key={tab}
              className={activeTab === tab ? "active" : ""}
              onClick={() => setActiveTab(tab)}
            >
              <Icon name={iconForTab(tab)} />
              <span>{tab}</span>
              {["Record to Report", "Payables", "Receivables", "Cash", "Tax", "Audit & Controls"].includes(tab) && (
                <Icon name="chevron" />
              )}
            </button>
          ))}
        </nav>
        <SourceRail
          selectedSource={selectedSource}
          sourceFilter={sourceFilter}
          onSelectSource={selectSource}
        />
      </aside>

      <main className="main">
        <TopBar
          period={period}
          entity={entity}
          setPeriod={setPeriod}
          setEntity={setEntity}
          sourceHealth={sourceHealth}
          sourceFilter={sourceFilter}
          setSourceFilter={setSourceFilter}
          simulateImport={simulateImport}
          setActiveTab={setActiveTab}
        />

        <div className="contextBar">
          <strong>{viewContext}</strong>
          <span>Period: {period}</span>
          <span>Entity: {entity}</span>
          <span>Selected source: {selectedSource}</span>
        </div>

        {activeTab === "Executive" && (
          <ExecutiveView
            expanded={expanded}
            toggle={toggle}
            setActiveTab={setActiveTab}
            onSelectSource={selectSource}
            onDrill={selectTransactionBySource}
          />
        )}
        {activeTab === "Data Entry" && (
          <DataEntryView
            manualForm={manualForm}
            setManualForm={setManualForm}
            submitManualEntry={submitManualEntry}
            manualRows={manualRows}
            importLog={importLog}
            simulateImport={simulateImport}
            auditLog={auditLog}
            registerConnector={registerConnector}
          />
        )}
        {activeTab === "Background & FAQ" && <BackgroundView expanded={expanded} toggle={toggle} auditLog={auditLog} onSelectSource={selectSource} />}
        {!["Executive", "Data Entry", "Background & FAQ"].includes(activeTab) && (
          <ProcessView config={tabContent[activeTab]} onDrill={selectTransactionBySource} selectedSource={selectedSource} onSelectSource={selectSource} />
        )}
      </main>

      {drawerOpen && (
        <DrilldownDrawer
          transaction={selectedTransaction}
          selectedSource={selectedSource}
          auditLog={auditLog}
          setDrawerOpen={setDrawerOpen}
          setActiveTab={setActiveTab}
          setSelectedTransaction={setSelectedTransaction}
          onSelectSource={selectSource}
        />
      )}
    </div>
  );
}

function TopBar({ period, entity, setPeriod, setEntity, sourceHealth, sourceFilter, setSourceFilter, simulateImport, setActiveTab }) {
  return (
    <header className="topbar">
      <label>
        <span>Period</span>
        <select value={period} onChange={(event) => setPeriod(event.target.value)}>
          <option>May 2026</option>
          <option>Apr 2026</option>
          <option>Q2 2026</option>
          <option>YTD 2026</option>
        </select>
      </label>
      <label>
        <span>Entity</span>
        <select value={entity} onChange={(event) => setEntity(event.target.value)}>
          <option>Consolidated</option>
          <option>US Operating</option>
          <option>EU Subsidiary</option>
          <option>APAC Group</option>
        </select>
      </label>
      <label className="sourceSelect">
        <span>Source Health</span>
        <select value={sourceFilter || sourceHealth} onChange={(event) => setSourceFilter(event.target.value)}>
          <option>{sourceHealth}</option>
          <option>Show warnings only</option>
          <option>Show manual sources</option>
        </select>
      </label>
      <div className="topActions">
        <button className="secondary" onClick={() => simulateImport(uploadChannels[0])}>
          <Icon name="upload" />
          Import Data
        </button>
        <button className="primary" onClick={() => setActiveTab("Integrations")}>
          Connect ERP
        </button>
      </div>
      <div className="refresh">
        <span>Last Refresh</span>
        <strong>May 30, 2026 01:45</strong>
      </div>
    </header>
  );
}

function ExecutiveView({ expanded, toggle, setActiveTab, onSelectSource, onDrill }) {
  return (
    <div className="content">
      <section className="kpis">
        {kpis.map((kpi) => (
          <button className="kpi" key={kpi.label} onClick={() => onDrill(kpi.source, `${kpi.label} drilldown opened from ${kpi.source}`)}>
            <span>{kpi.label}</span>
            <strong>{kpi.value}</strong>
            <em className={kpi.trend}>{kpi.delta}</em>
            <small>Source: {kpi.source}</small>
          </button>
        ))}
      </section>

      <Accordion title="Performance" open={expanded.performance} onToggle={() => toggle("performance")} source="ERP GL">
        <div className="grid two">
          <Panel title="P&L Trend" action="Monthly" source="ERP GL">
            <BarLineChart data={trend} onPoint={() => onDrill("ERP GL", "P&L trend point selected")} />
          </Panel>
          <Panel title="Balance Sheet Composition" action="As of May 2026" source="ERP GL + Subledgers">
            <DonutChart data={balance} onSegment={(item) => onDrill(item.source, `${item.label} balance sheet source opened`)} />
          </Panel>
        </div>
      </Accordion>

      <Accordion title="Operations" open={expanded.operations} onToggle={() => toggle("operations")} source="Bank Feed + Close Checklist">
        <div className="grid two">
          <Panel title="Cash Runway & Working Capital" action="12 Months" source="Bank Feed">
            <CashChart onPoint={() => onDrill("Bank Feed", "Cash runway month selected")} />
          </Panel>
          <Panel title="Close Status" action="View checklist" source="ERP GL" onAction={() => setActiveTab("Close")}>
            <CloseStatus onSelectSource={onSelectSource} />
          </Panel>
        </div>
      </Accordion>

      <Accordion title="Controls & Reconciliations" open={expanded.controls} onToggle={() => toggle("controls")} source="Controls Register">
        <div className="grid two">
          <TablePanel
            title="Control Exceptions"
            rows={exceptions}
            columns={["severity", "control", "area", "entity", "date", "status", "source"]}
            onRow={(row) => {
              onDrill(row.source, `${row.control} control exception selected`);
            }}
          />
          <TablePanel
            title="Reconciliations"
            rows={reconciliations}
            columns={["account", "name", "entity", "reconciled", "status", "source"]}
            onRow={(row) => {
              onDrill(row.source, `${row.name} reconciliation selected`);
            }}
          />
        </div>
      </Accordion>

      <Accordion title="Source Lineage & Data Flow" open={expanded.lineage} onToggle={() => toggle("lineage")} source="Integration Registry">
        <Lineage onSelectSource={onSelectSource} />
      </Accordion>
    </div>
  );
}

function ProcessView({ config, onDrill, selectedSource, onSelectSource }) {
  return (
    <div className="content process">
      <div className="pageHeader">
        <div>
          <h1>{config.title}</h1>
          <p>{config.summary}</p>
        </div>
        <button className="primary" onClick={() => onDrill(selectedSource, `${config.title} drilldown opened`)}>Open drilldown</button>
      </div>
      <div className="grid two">
        <Panel title="Process Health" source="Mapped control model">
          <MiniScorecards />
        </Panel>
        <Panel title="Source Coverage" source="Integration Registry">
          <Lineage compact onSelectSource={onSelectSource} />
        </Panel>
      </div>
      <TablePanel
        title={`${config.title} Worklist`}
        rows={config.rows}
        columns={["Item", "Owner", "Completion", "Source"]}
        onRow={(row) => {
          onDrill(resolveSourceName(row.Source), `${config.title} worklist row selected`);
        }}
      />
    </div>
  );
}

function DataEntryView({ manualForm, setManualForm, submitManualEntry, manualRows, importLog, simulateImport, auditLog, registerConnector }) {
  return (
    <div className="content">
      <div className="pageHeader">
        <div>
          <h1>Data Entry & Upload</h1>
          <p>Reusable paths for Excel import, manual adjustment capture, and ERP/API connection readiness.</p>
        </div>
        <button className="primary" onClick={() => simulateImport(uploadChannels[0])}>
          <Icon name="upload" />
          Simulate Upload
        </button>
      </div>
      <div className="grid two">
        <Panel title="Document Uploads" source="Excel, PowerPoint, PDF, Word">
          <div className="uploadMatrix">
            {uploadChannels.map((channel) => (
              <button className="uploadCard" key={channel.type} onClick={() => simulateImport(channel)}>
                <div>
                  <Icon name="file" />
                  <strong>{channel.type}</strong>
                  <Badge value={channel.source} />
                </div>
                <span>{channel.examples}</span>
                <small>Verify: {channel.verification}</small>
                <em>{channel.accepts}</em>
              </button>
            ))}
          </div>
        </Panel>
        <Panel title="Manual Entry" source="Controller input">
          <form className="entryForm" onSubmit={submitManualEntry}>
            <label>
              Type
              <select value={manualForm.type} onChange={(event) => setManualForm({ ...manualForm, type: event.target.value })}>
                <option>Journal Adjustment</option>
                <option>Close Comment</option>
                <option>Control Remediation</option>
                <option>Tax Workpaper Update</option>
              </select>
            </label>
            <label>
              Amount / Count
              <input value={manualForm.amount} onChange={(event) => setManualForm({ ...manualForm, amount: event.target.value })} placeholder="$0.00 or count" />
            </label>
            <label>
              Description
              <textarea value={manualForm.description} onChange={(event) => setManualForm({ ...manualForm, description: event.target.value })} placeholder="Reason, evidence, and expected approval path" />
            </label>
            <button className="primary" type="submit">Save entry</button>
          </form>
        </Panel>
      </div>
      <div className="grid two">
        <Panel title="ERP / API Connector" source="External system">
          <div className="connector">
            {["SAP / S4HANA", "Oracle Fusion", "Dynamics 365", "NetSuite", "Workday", "Sage", "QuickBooks", "Custom API"].map((name) => (
              <button className="connectorRow" key={name} onClick={() => registerConnector(name, "ERP GL")}>
                <span>{name}</span>
                <small>Map chart of accounts, entities, periods, journal ids</small>
              </button>
            ))}
          </div>
        </Panel>
        <Panel title="External Dashboard Sources" source="BI / reporting systems">
          <div className="connector">
            {["Power BI", "Tableau", "Looker", "Qlik", "Anaplan", "Adaptive", "Custom dashboard URL"].map((name) => (
              <button className="connectorRow" key={name} onClick={() => registerConnector(name, "External Dashboard")}>
                <span>{name}</span>
                <small>Capture dataset id, report id, refresh time, metric owner</small>
              </button>
            ))}
          </div>
        </Panel>
      </div>
      <div className="grid two">
        <TablePanel title="Import Log" rows={importLog} columns={["name", "source", "status", "rows"]} />
        <TablePanel title="Manual Entries" rows={manualRows.length ? manualRows : [{ id: "No entries yet", type: "Awaiting input", amount: "-", description: "Use the form above", source: "Manual Entry", status: "Draft" }]} columns={["id", "type", "amount", "description", "source", "status"]} />
      </div>
      <TablePanel title="Audit Log" rows={auditLog} columns={["eventId", "timestamp", "actor", "action", "sourceSystem", "objectType", "objectId", "before", "after", "approvalStatus", "evidenceLink"]} />
    </div>
  );
}

function BackgroundView({ expanded, toggle, auditLog, onSelectSource }) {
  return (
    <div className="content background">
      <div className="pageHeader">
        <div>
          <h1>Background & FAQ</h1>
          <p>Operating model, design principles, source ownership, control philosophy, and reusable implementation guide.</p>
        </div>
      </div>
      <div className="grid two">
        <Panel title="Dashboard Foundation" source="CFO operating model">
          <div className="principles">
            {[
              ["Source first", "Each number requires a system, record id, timestamp, and owner."],
              ["Drilldown by default", "Metrics link to transaction, source, and audit trail context."],
              ["Reusable by design", "Excel, PowerPoint, PDF, Word, manual entry, ERP/API, and external dashboards feed the same data contract."],
              ["Control aware", "Close, reconciliations, approvals, and exceptions sit beside financial outcomes."]
            ].map(([title, text]) => (
              <div key={title}>
                <strong>{title}</strong>
                <span>{text}</span>
              </div>
            ))}
          </div>
        </Panel>
        <Panel title="Source Map" source="Integration Registry">
          <Lineage compact onSelectSource={onSelectSource} />
        </Panel>
        <Panel title="Verification Rules" source="Data governance">
          <div className="verificationList">
            {[
              "No metric without source system and source record id",
              "No uploaded document without file hash, uploader, timestamp, and extraction confidence",
              "No manual change without actor, reason, approval status, and audit event",
              "No ERP/API value without refresh timestamp and source health status",
              "No external dashboard metric without dataset/report id and owner"
            ].map((rule) => (
              <div key={rule}><Icon name="controls" /><span>{rule}</span></div>
            ))}
          </div>
        </Panel>
      </div>
      <Accordion title="FAQ Form" open={expanded.faq} onToggle={() => toggle("faq")} source="Dashboard documentation">
        <div className="faqList">
          {faq.map((item) => (
            <details key={item.q} open>
              <summary>{item.q}</summary>
              <p>{item.a}</p>
            </details>
          ))}
        </div>
      </Accordion>
      <TablePanel title="Latest Audit Events" rows={auditLog} columns={["eventId", "timestamp", "actor", "action", "sourceSystem", "approvalStatus"]} />
    </div>
  );
}

function SourceRail({ selectedSource, sourceFilter, onSelectSource }) {
  const sources = sourceSystems.filter((source) => {
    if (sourceFilter === "Show warnings only") return source.status === "warning";
    if (sourceFilter === "Show manual sources") return source.status === "manual";
    return true;
  });
  return (
    <div className="sourceRail">
      <span className="railTitle">Source Status</span>
      {sources.map((source) => (
        <button key={source.name} className={`sourceItem ${selectedSource === source.name ? "selected" : ""}`} onClick={() => onSelectSource(source.name)}>
          <Icon name="database" />
          <span>{source.name}</span>
          <StatusDot status={source.status} />
        </button>
      ))}
    </div>
  );
}

function Accordion({ title, source, open, onToggle, children }) {
  return (
    <section className="accordion">
      <button className="accordionHeader" onClick={onToggle}>
        <span>
          <Icon name="chevron" className={open ? "down" : ""} />
          <strong>{title}</strong>
          <small>Source: {source}</small>
        </span>
        <em>{open ? "Collapse" : "Expand"}</em>
      </button>
      {open && <div className="accordionBody">{children}</div>}
    </section>
  );
}

function Panel({ title, source, action, onAction, children }) {
  return (
    <section className="panel">
      <header>
        <div>
          <h2>{title}</h2>
          <span>Source: {source}</span>
        </div>
        {action && <button className="miniButton" onClick={onAction}>{action}</button>}
      </header>
      {children}
    </section>
  );
}

function TablePanel({ title, rows, columns, onRow }) {
  return (
    <Panel title={title} source="Row-level source labels">
      <div className="tableWrap">
        <table>
          <thead>
            <tr>{columns.map((col) => <th key={col}>{labelize(col)}</th>)}</tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={index} onClick={() => onRow?.(row)} className={onRow ? "clickable" : ""}>
                {columns.map((col) => (
                  <td key={col}>
                    {isStatus(col) ? <Badge value={row[col]} /> : isSeverity(col) ? <Severity value={row[col]} /> : row[col]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Panel>
  );
}

function DrilldownDrawer({ transaction, selectedSource, auditLog, setDrawerOpen, setActiveTab, setSelectedTransaction, onSelectSource }) {
  const [drawerTab, setDrawerTab] = useState("Details");
  const source = sourceSystems.find((item) => item.name === transaction.source) || sourceSystems.find((item) => item.name === selectedSource) || sourceSystems[0];
  const sourceAudit = auditLog.filter((event) => event.sourceSystem === source.name || event.sourceSystem === transaction.source);
  const fields = [
    ["Transaction ID", transaction.id],
    ["Date", transaction.date],
    ["Amount", transaction.amount],
    ["Currency", transaction.currency],
    ["Account", transaction.account],
    ["Entity", transaction.entity],
    ["Description", transaction.description],
    ["Reference", transaction.reference],
    ["Journal ID", transaction.journal],
    ["Posted By", transaction.postedBy],
    ["Source System", transaction.source],
    ["Source Record ID", transaction.sourceRecord]
  ];

  return (
    <aside className="drawer">
      <header>
        <div>
          <h2>Transaction Drilldown</h2>
          <span>GL Account / Transaction / Source</span>
        </div>
        <button className="iconButton" onClick={() => setDrawerOpen(false)} title="Close drilldown">
          <Icon name="close" />
        </button>
      </header>
      <div className="drawerTabs">
        {["Details", "Source", "Audit Trail"].map((tab) => (
          <button key={tab} className={drawerTab === tab ? "selected" : ""} onClick={() => setDrawerTab(tab)}>{tab}</button>
        ))}
      </div>
      {drawerTab === "Details" && (
        <>
          <dl className="fieldList">
            {fields.map(([key, value]) => (
              <React.Fragment key={key}>
                <dt>{key}</dt>
                <dd>{key === "Source System" ? <Badge value={value} /> : value}</dd>
              </React.Fragment>
            ))}
          </dl>
          <Panel title="Source Record Preview" source={transaction.source}>
            <table className="miniTable">
              <tbody>
                <tr><td>Value Date</td><td>2026-05-28</td></tr>
                <tr><td>Counterparty</td><td>ACME Corporation</td></tr>
                <tr><td>Bank Account</td><td>OPERATING - 1234</td></tr>
                <tr><td>Reference</td><td>{transaction.sourceRecord}</td></tr>
              </tbody>
            </table>
          </Panel>
        </>
      )}
      {drawerTab === "Source" && (
        <Panel title="Source Verification" source={source.name}>
          <dl className="fieldList compactFields">
            <dt>Owner</dt><dd>{source.owner}</dd>
            <dt>Status</dt><dd><Badge value={source.status} /></dd>
            <dt>Records</dt><dd>{source.records}</dd>
            <dt>Last Refresh</dt><dd>{source.refresh}</dd>
            <dt>Record ID</dt><dd>{transaction.sourceRecord}</dd>
            <dt>Rule</dt><dd>Every metric needs source, owner, timestamp, and source record id.</dd>
          </dl>
          <button className="secondary wide inlineWide" onClick={() => onSelectSource(source.name)}>Open source map</button>
        </Panel>
      )}
      {drawerTab === "Audit Trail" && (
        <TablePanel
          title="Audit Events"
          rows={sourceAudit.length ? sourceAudit : auditLog.slice(0, 3)}
          columns={["eventId", "timestamp", "actor", "action", "sourceSystem", "approvalStatus"]}
        />
      )}
      <Panel title="Related Transactions" source="ERP GL">
        <div className="related">
          {transactions.map((item) => (
            <button key={item.id} onClick={() => setSelectedTransaction(item)}>
              <span>{item.id}</span>
              <strong>{item.amount}</strong>
              <Badge value={item.source} />
            </button>
          ))}
        </div>
      </Panel>
      <button className="secondary wide" onClick={() => setActiveTab("Data Entry")}>
        <Icon name="download" />
        Export / add evidence
      </button>
    </aside>
  );
}

function BarLineChart({ data, onPoint }) {
  const max = 60;
  const width = 760;
  const height = 250;
  const gap = width / data.length;
  const y = (value) => height - (value / max) * 205 - 20;
  const line = data.map((d, index) => `${index * gap + 30},${y(d[3])}`).join(" ");
  return (
    <svg className="chart" viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Revenue, gross profit, and net income trend">
      {[0, 15, 30, 45, 60].map((tick) => (
        <g key={tick}>
          <line x1="28" x2="744" y1={y(tick)} y2={y(tick)} className="gridLine" />
          <text x="0" y={y(tick) + 4}>{tick}</text>
        </g>
      ))}
      {data.map((d, index) => {
        const x = index * gap + 36;
        return (
          <g key={d[0]}>
            <rect className="chartMark" x={x - 12} y={y(d[1])} width="12" height={height - y(d[1]) - 20} fill="#007c7a" onClick={onPoint} />
            <rect className="chartMark" x={x + 4} y={y(d[2])} width="12" height={height - y(d[2]) - 20} fill="#2f6fde" onClick={onPoint} />
            <text x={x - 21} y="245">{d[0]}</text>
          </g>
        );
      })}
      <polyline points={line} fill="none" stroke="#5bb6c8" strokeWidth="3" />
      {data.map((d, index) => <circle className="chartMark" key={d[0]} cx={index * gap + 30} cy={y(d[3])} r="4" fill="#fff" stroke="#5bb6c8" strokeWidth="3" onClick={onPoint} />)}
    </svg>
  );
}

function DonutChart({ data, onSegment }) {
  const total = data.reduce((sum, item) => sum + item.value, 0);
  let start = 0;
  const segments = data.map((item) => {
    const angle = (item.value / total) * 360;
    const path = describeArc(110, 110, 86, start, start + angle);
    start += angle;
    return { ...item, path, percent: Math.round((item.value / total) * 1000) / 10 };
  });
  return (
    <div className="donutLayout">
      <svg viewBox="0 0 220 220" className="donut" role="img" aria-label="Balance sheet composition">
        {segments.map((item) => <path className="chartMark" key={item.label} d={item.path} stroke={item.color} onClick={() => onSegment?.(item)} />)}
        <circle cx="110" cy="110" r="47" />
        <text x="110" y="104">Total Assets</text>
        <text x="110" y="124">$152.3M</text>
      </svg>
      <div className="legend">
        {segments.map((item) => (
          <button className="legendRow" key={item.label} onClick={() => onSegment?.(item)}>
            <i style={{ background: item.color }} />
            <span>{item.label}</span>
            <strong>${item.value}M</strong>
            <em>{item.percent}%</em>
          </button>
        ))}
      </div>
    </div>
  );
}

function CashChart({ onPoint }) {
  const data = [40, 42, 37, 41, 39, 35, 31, 24, 22, 25, 24, 29];
  return (
    <svg className="chart cash" viewBox="0 0 720 230" role="img" aria-label="Cash balance by month">
      {[0, 15, 30, 45, 60].map((tick) => (
        <line key={tick} x1="26" x2="705" y1={200 - tick * 3} y2={200 - tick * 3} className="gridLine" />
      ))}
      {data.map((value, index) => (
        <g key={index}>
          <rect className="chartMark" x={42 + index * 54} y={200 - value * 3} width="26" height={value * 3} fill="#007c7a" onClick={onPoint} />
          <circle className="chartMark" cx={55 + index * 54} cy={80 + Math.sin(index) * 18} r="4" fill="#2f6fde" onClick={onPoint} />
        </g>
      ))}
      <polyline points={data.map((_, index) => `${55 + index * 54},${80 + Math.sin(index) * 18}`).join(" ")} fill="none" stroke="#2f6fde" strokeWidth="2" />
    </svg>
  );
}

function CloseStatus({ onSelectSource }) {
  return (
    <div className="closeList">
      <div className="progressRow">
        <span>Close Progress</span>
        <div><i style={{ width: "78%" }} /></div>
        <strong>78%</strong>
      </div>
      {closeRows.map((row) => (
        <button className="closeRow rowButton" key={row.task} onClick={() => onSelectSource(row.source, "Close")}>
          <span>{row.task}</span>
          <strong>{row.actual} / {row.target}</strong>
          <Badge value={row.source} />
        </button>
      ))}
      <div className="targetDate">
        <span>Target Close Date</span>
        <strong>Jun 5, 2026 (6 days left)</strong>
      </div>
    </div>
  );
}

function Lineage({ compact = false, onSelectSource }) {
  return (
    <div className={compact ? "lineage compact" : "lineage"}>
      {sourceSystems.map((source, index) => (
        <React.Fragment key={source.name}>
          <button className="lineageNode" onClick={() => onSelectSource?.(source.name)}>
            <div>
              <Icon name="database" />
              <strong>{source.name}</strong>
            </div>
            <span><StatusDot status={source.status} /> {labelize(source.status)}</span>
            {!compact && <small>{source.refresh}<br />{source.records} records</small>}
          </button>
          {index < sourceSystems.length - 1 && <div className="connectorLine" />}
        </React.Fragment>
      ))}
    </div>
  );
}

function MiniScorecards() {
  return (
    <div className="miniScores">
      {[
        ["Completeness", "96%", "healthy"],
        ["Timeliness", "91%", "healthy"],
        ["Exceptions", "5", "warning"],
        ["Manual Overrides", "12", "manual"]
      ].map(([label, value, status]) => (
        <div key={label}>
          <StatusDot status={status} />
          <span>{label}</span>
          <strong>{value}</strong>
        </div>
      ))}
    </div>
  );
}

function Badge({ value }) {
  return <span className={`badge ${String(value).toLowerCase().replaceAll(" ", "-")}`}>{value}</span>;
}

function createAuditEvent({ actor, action, sourceSystem, objectType, objectId, before, after, approvalStatus, evidenceLink }) {
  const stamp = new Date();
  return {
    eventId: `AUD-${stamp.getFullYear()}${String(stamp.getMonth() + 1).padStart(2, "0")}${String(stamp.getDate()).padStart(2, "0")}-${String(stamp.getTime()).slice(-4)}`,
    timestamp: stamp.toLocaleString("en-US", {
      month: "short",
      day: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    }),
    actor,
    action,
    sourceSystem,
    objectType,
    objectId,
    before,
    after,
    approvalStatus,
    evidenceLink
  };
}

function Severity({ value }) {
  return <span className={`severity ${String(value).toLowerCase()}`}>{value}</span>;
}

function StatusDot({ status }) {
  return <i className={`statusDot ${status}`} aria-label={status} />;
}

function Icon({ name, className = "" }) {
  const paths = {
    menu: "M4 7h16M4 12h16M4 17h16",
    executive: "M5 19V9m7 10V5m7 14v-7M3 19h18",
    close: "M6 6l12 12M18 6L6 18",
    document: "M7 3h7l5 5v13H7zM14 3v6h5",
    payables: "M6 3h12v18H6zM9 8h6M9 12h6M9 16h4",
    receivables: "M5 4h14v16H5zM8 8h8M8 12h8M8 16h5",
    cash: "M4 7h16v10H4zM8 12h8M6 9h.01M18 15h.01",
    tax: "M12 3l8 4v5c0 5-3.2 8-8 9-4.8-1-8-4-8-9V7z",
    controls: "M12 3l8 4v5c0 5-3.2 8-8 9-4.8-1-8-4-8-9V7zM9 12l2 2 4-5",
    integrations: "M8 12a4 4 0 118 0 4 4 0 01-8 0zM2 12h6M16 12h6M12 2v6M12 16v6",
    edit: "M4 20h4L19 9l-4-4L4 16zM13 7l4 4",
    faq: "M12 18h.01M9.5 9a2.5 2.5 0 115 0c0 2.5-2.5 2.3-2.5 5",
    chevron: "M9 6l6 6-6 6",
    upload: "M12 16V4m0 0L7 9m5-5l5 5M4 20h16",
    download: "M12 4v12m0 0l-5-5m5 5l5-5M4 20h16",
    database: "M5 6c0-2 14-2 14 0v12c0 2-14 2-14 0zM5 6c0 2 14 2 14 0M5 12c0 2 14 2 14 0",
    file: "M7 3h7l5 5v13H7zM14 3v6h5"
  };
  return (
    <svg className={`icon ${className}`} viewBox="0 0 24 24" aria-hidden="true">
      <path d={paths[name] || paths.document} />
    </svg>
  );
}

function iconForTab(tab) {
  const map = {
    Executive: "executive",
    Close: "close",
    "Record to Report": "document",
    Payables: "payables",
    Receivables: "receivables",
    Cash: "cash",
    Tax: "tax",
    "Audit & Controls": "controls",
    Integrations: "integrations",
    "Data Entry": "edit",
    "Background & FAQ": "faq"
  };
  return map[tab];
}

function labelize(value) {
  return String(value)
    .replace(/([A-Z])/g, " $1")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase())
    .trim();
}

function transactionForSource(sourceName) {
  return transactions.find((transaction) => transaction.source === sourceName) || transactions[0];
}

function resolveSourceName(value) {
  const text = String(value || "");
  return sourceSystems.find((source) => text.includes(source.name))?.name || "ERP GL";
}

function isStatus(col) {
  return ["status", "Source", "source"].includes(col);
}

function isSeverity(col) {
  return col === "severity";
}

function polarToCartesian(cx, cy, r, angle) {
  const rad = ((angle - 90) * Math.PI) / 180.0;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function describeArc(cx, cy, r, startAngle, endAngle) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";
  return ["M", start.x, start.y, "A", r, r, 0, largeArcFlag, 0, end.x, end.y].join(" ");
}

createRoot(document.getElementById("root")).render(<App />);
