// Renders public/og.png (1200x630) with Playwright. Run: node scripts/og.mjs
// Re-run when the headline or brand colors change; the PNG is committed.
import { chromium } from "@playwright/test";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
// Inline as data: URLs; a setContent() page cannot load file:// fonts.
const font = (p) =>
  `data:font/woff2;base64,${readFileSync(`${root}node_modules/geist/dist/fonts/${p}`).toString("base64")}`;

const html = `<!doctype html><html><head><style>
@font-face{font-family:G;src:url(${font("geist-sans/Geist-Variable.woff2")})}
@font-face{font-family:M;src:url(${font("geist-mono/GeistMono-Variable.woff2")})}
*{margin:0;box-sizing:border-box}
body{width:1200px;height:630px;background:#121212;color:#ededed;font-family:G;position:relative;overflow:hidden}
.grid{position:absolute;inset:0;background-image:linear-gradient(to right,#2e2e2e66 1px,transparent 1px),linear-gradient(to bottom,#2e2e2e66 1px,transparent 1px);background-size:56px 56px;-webkit-mask-image:radial-gradient(ellipse 80% 70% at 50% 0%,#000 30%,transparent 100%)}
.glow{position:absolute;left:50%;top:-260px;width:900px;height:520px;transform:translateX(-50%);border-radius:50%;background:#3ecf8e22;filter:blur(80px)}
.wrap{position:relative;padding:84px 88px}
.logo{display:flex;align-items:center;gap:14px;font-family:M;font-size:28px}
h1{margin-top:84px;font-size:72px;font-weight:500;letter-spacing:-0.035em;line-height:1.02}
h1 span{color:#3ecf8e}
p{margin-top:36px;font-family:M;font-size:24px;color:#8f8f8f}
</style></head><body><div class="grid"></div><div class="glow"></div><div class="wrap">
<div class="logo"><svg width="30" height="30" viewBox="0 0 20 20"><path d="M2 3h5l3 7 3-7h5l-8 14z" fill="#3ecf8e"/></svg>vertex_chaos</div>
<h1>Senior infrastructure engineering,<br><span>without the full-time hire.</span></h1>
<p>Active Directory · Microsoft 365 · Automation · CI/CD</p>
</div></body></html>`;

const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
await page.setContent(html, { waitUntil: "load" });
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: `${root}public/og.png`, type: "png" });
await browser.close();
console.log("wrote public/og.png");
