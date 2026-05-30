import { spawn } from "node:child_process";
import { createReadStream, existsSync, mkdirSync, statSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, resolve } from "node:path";

const chromePaths = [
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe"
];

const chromePath = chromePaths.find((candidate) => existsSync(candidate));
if (!chromePath) {
  throw new Error("No Chrome or Edge executable found for verification.");
}

const outputDir = resolve("output/screenshots");
mkdirSync(outputDir, { recursive: true });

const root = resolve("dist");
const appPort = 4174;
const debugPort = 9333;
const url = `http://127.0.0.1:${appPort}/`;
const mime = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png"
};

const server = createServer((req, res) => {
  const requestUrl = new URL(req.url || "/", `http://${req.headers.host}`);
  const requested = decodeURIComponent(requestUrl.pathname);
  const filePath = resolve(join(root, requested === "/" ? "index.html" : requested));
  const target = filePath.startsWith(root) && existsSync(filePath) && statSync(filePath).isFile()
    ? filePath
    : join(root, "index.html");
  res.writeHead(200, { "Content-Type": mime[extname(target)] || "application/octet-stream" });
  createReadStream(target).pipe(res);
});

await new Promise((resolveListen) => server.listen(appPort, "127.0.0.1", resolveListen));

const browser = spawn(chromePath, [
  "--headless=new",
  `--remote-debugging-port=${debugPort}`,
  "--disable-gpu",
  "--no-first-run",
  "--no-default-browser-check",
  "--user-data-dir=C:\\tmp\\codex-dashboard-verify",
  "--window-size=1440,1000",
  url
], { stdio: "ignore" });

async function waitForEndpoint() {
  const started = Date.now();
  while (Date.now() - started < 15000) {
    try {
      const response = await fetch(`http://127.0.0.1:${debugPort}/json`);
      if (response.ok) return await response.json();
    } catch {
      await new Promise((resolveDelay) => setTimeout(resolveDelay, 250));
    }
  }
  throw new Error("Chrome debugging endpoint did not become ready.");
}

function messageText(data) {
  if (typeof data === "string") return Promise.resolve(data);
  if (data instanceof ArrayBuffer) return Promise.resolve(Buffer.from(data).toString("utf8"));
  if (data && typeof data.arrayBuffer === "function") {
    return data.arrayBuffer().then((buffer) => Buffer.from(buffer).toString("utf8"));
  }
  return Promise.resolve(String(data));
}

async function main() {
  const tabs = await waitForEndpoint();
  const page = tabs.find((item) => item.type === "page") || tabs[0];
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolveOpen, rejectOpen) => {
    const timer = setTimeout(() => rejectOpen(new Error("WebSocket open timeout")), 10000);
    ws.addEventListener("open", () => {
      clearTimeout(timer);
      resolveOpen();
    }, { once: true });
  });

  let id = 0;
  function send(method, params = {}) {
    id += 1;
    const current = id;
    ws.send(JSON.stringify({ id: current, method, params }));
    return new Promise((resolveSend, rejectSend) => {
      const timer = setTimeout(() => {
        ws.removeEventListener("message", handler);
        rejectSend(new Error(`CDP timeout: ${method}`));
      }, 20000);

      async function handler(event) {
        const text = await messageText(event.data);
        const data = JSON.parse(text);
        if (data.id !== current) return;
        clearTimeout(timer);
        ws.removeEventListener("message", handler);
        if (data.error) rejectSend(new Error(JSON.stringify(data.error)));
        else resolveSend(data.result || {});
      }

      ws.addEventListener("message", handler);
    });
  }

  async function evaluate(expression) {
    const result = await send("Runtime.evaluate", {
      expression,
      returnByValue: true,
      awaitPromise: true
    });
    return result.result?.value;
  }

  await send("Page.enable");
  await send("Runtime.enable");
  await send("Page.navigate", { url });
  await new Promise((resolveDelay) => setTimeout(resolveDelay, 1200));

  const desktop = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: true });
  const desktopPath = resolve(outputDir, "dashboard-desktop.png");
  writeFileSync(desktopPath, Buffer.from(desktop.data, "base64"));

  const executive = await evaluate(`({
    title: document.title,
    active: document.querySelector('.nav .active span')?.textContent,
    tabs: document.querySelectorAll('.nav button').length,
    kpis: document.querySelectorAll('.kpi').length,
    accordions: document.querySelectorAll('.accordion').length,
    drawer: !!document.querySelector('.drawer'),
    sourceLabels: [...document.body.innerText.matchAll(/Source:/g)].length
  })`);

  await evaluate(`document.querySelector('.kpi').click(); true`);
  await new Promise((resolveDelay) => setTimeout(resolveDelay, 300));
  await evaluate(`document.querySelectorAll('.drawerTabs button')[1].click(); true`);
  await new Promise((resolveDelay) => setTimeout(resolveDelay, 300));
  const interactive = await evaluate(`({
    contextChanged: document.querySelector('.contextBar')?.textContent.includes('Revenue MTD'),
    drawerSourceTab: [...document.querySelectorAll('h2')].some(h => h.textContent.includes('Source Verification')),
    drawerTabs: document.querySelectorAll('.drawerTabs button').length
  })`);

  await evaluate(`const select = document.querySelector('.sourceSelect select'); select.value = 'Show manual sources'; select.dispatchEvent(new Event('change', { bubbles: true })); true`);
  await new Promise((resolveDelay) => setTimeout(resolveDelay, 300));
  interactive.filteredSourceRows = await evaluate(`document.querySelectorAll('.sourceRail .sourceItem').length`);

  await evaluate(`document.querySelectorAll('.nav button')[9].click(); true`);
  await new Promise((resolveDelay) => setTimeout(resolveDelay, 500));
  const dataEntry = await evaluate(`({
    heading: document.querySelector('h1')?.textContent,
    uploadCards: document.querySelectorAll('.uploadCard').length,
    connectorRows: document.querySelectorAll('.connectorRow').length,
    auditVisible: [...document.querySelectorAll('h2')].some(h => h.textContent.includes('Audit Log'))
  })`);

  await evaluate(`document.querySelector('.uploadCard').click(); true`);
  await new Promise((resolveDelay) => setTimeout(resolveDelay, 500));
  const dataEntryShot = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: true });
  const dataEntryPath = resolve(outputDir, "dashboard-data-entry.png");
  writeFileSync(dataEntryPath, Buffer.from(dataEntryShot.data, "base64"));
  const afterImport = await evaluate(`({
    importRows: [...document.querySelectorAll('h2')].find(h => h.textContent.includes('Import Log')).closest('.panel').querySelectorAll('tbody tr').length,
    auditRows: [...document.querySelectorAll('h2')].find(h => h.textContent.includes('Audit Log')).closest('.panel').querySelectorAll('tbody tr').length
  })`);

  await evaluate(`document.querySelectorAll('.nav button')[10].click(); true`);
  await new Promise((resolveDelay) => setTimeout(resolveDelay, 500));
  const faq = await evaluate(`({
    heading: document.querySelector('h1')?.textContent,
    rules: document.querySelectorAll('.verificationList div').length,
    faqItems: document.querySelectorAll('.faqList details').length,
    auditVisible: [...document.querySelectorAll('h2')].some(h => h.textContent.includes('Latest Audit Events'))
  })`);

  await send("Emulation.setDeviceMetricsOverride", {
    width: 390,
    height: 844,
    deviceScaleFactor: 2,
    mobile: true
  });
  await send("Page.navigate", { url });
  await new Promise((resolveDelay) => setTimeout(resolveDelay, 1000));
  const mobile = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: true });
  const mobilePath = resolve(outputDir, "dashboard-mobile.png");
  writeFileSync(mobilePath, Buffer.from(mobile.data, "base64"));

  const mobileCheck = await evaluate(`({
    width: innerWidth,
    scrollWidth: document.documentElement.scrollWidth,
    overflow: document.documentElement.scrollWidth > innerWidth + 2,
    navButtons: document.querySelectorAll('.nav button').length,
    kpis: document.querySelectorAll('.kpi').length
  })`);

  ws.close();
  browser.kill();
  server.close();
  const result = { executive, interactive, dataEntry, afterImport, faq, mobileCheck, desktopPath, dataEntryPath, mobilePath };
  writeFileSync(resolve(outputDir, "verification.json"), JSON.stringify(result, null, 2));
  console.log(JSON.stringify(result, null, 2));
}

main().catch((error) => {
  browser.kill();
  server.close();
  console.error(error);
  process.exit(1);
});
