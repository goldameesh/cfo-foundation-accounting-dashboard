import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const index = readFileSync("dist/index.html", "utf8");
const jsPath = index.match(/src="\.\/assets\/([^"]+\.js)"/)?.[1];
const cssPath = index.match(/href="\.\/assets\/([^"]+\.css)"/)?.[1];

if (!jsPath || !cssPath) {
  throw new Error("Could not find built JS/CSS assets in dist/index.html");
}

const css = readFileSync(join("dist", "assets", cssPath), "utf8");
const js = readFileSync(join("dist", "assets", jsPath), "utf8");

const standalone = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Foundation Accounting Dashboard</title>
    <style>
${css}
    </style>
  </head>
  <body>
    <div id="root"></div>
    <script type="module">
${js}
    </script>
  </body>
</html>
`;

writeFileSync("dashboard-standalone.html", standalone);
console.log("Created dashboard-standalone.html");
