// Capture README images of the local Spectral Relief site through headless Chrome (CDP).
// usage (with the site served on :8737): node tools/readme-shots.mjs assets/readme
// writes PNGs; convert them with: for f in assets/readme/*.png; do sips -s format jpeg -s formatOptions 82 -Z 1600 "$f" --out "${f%.png}.jpg" && rm "$f"; done
import { spawn } from "node:child_process";
import { writeFileSync, mkdtempSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";

const out = process.argv[2];
const URL = "http://localhost:8737/";
const PORT = 9339;
const prof = mkdtempSync(join(process.env.TMPDIR || tmpdir(), "srshots-"));
const chrome = spawn("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  ["--headless=new", `--remote-debugging-port=${PORT}`, `--user-data-dir=${prof}`, "--hide-scrollbars",
   "--autoplay-policy=no-user-gesture-required", "--window-size=1440,900", "about:blank"], { stdio: "ignore" });
const sleep = ms => new Promise(r => setTimeout(r, ms));

let ws, id = 0; const pending = new Map();
async function connect() {
  for (let i = 0; i < 50; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${PORT}/json`)).json();
      const page = list.find(t => t.type === "page");
      if (page) { ws = new WebSocket(page.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r); break; }
    } catch {}
    await sleep(200);
  }
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } };
}
const send = (method, params = {}) => new Promise(r => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async expr => { const r = await send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true }); return r.result?.result?.value; };
async function shot(name, clip, scale = 2) {
  const r = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: true, clip: clip ? { ...clip, scale } : undefined });
  writeFileSync(join(out, name), Buffer.from(r.result.data, "base64"));
  console.log("wrote", name);
}
const rectOf = sel => ev(`(() => { const r = document.querySelector(${JSON.stringify(sel)}).getBoundingClientRect(); return { x: r.x + scrollX, y: r.y + scrollY, width: r.width, height: r.height }; })()`);
const pad = (r, p) => ({ x: r.x - p, y: r.y - p, width: r.width + 2 * p, height: r.height + 2 * p });

await connect();
await send("Page.enable");
await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
await send("Page.navigate", { url: URL });
await sleep(4000);
await shot("intro.png", null);

await ev(`document.getElementById("enter").click()`);
await sleep(1500);
const seg = (id, v) => ev(`document.querySelector('#${id} button[data-v="${v}"]').click()`);
const stageShot = async name => { await sleep(3500); await shot(name, pad(await rectOf(".stage-col"), 10), 1.5); };

await stageShot("proof-print.png");
await seg("mode", "fm"); await stageShot("ink-stipple.png");
await seg("mode", "line"); await stageShot("ink-lines.png");
await seg("mode", "am");
await seg("colour", "alpenglow"); await stageShot("colour-alpenglow.png");
await seg("colour", "normal"); await stageShot("colour-normal.png");
await seg("colour", "print"); await sleep(1500);

await ev(`document.getElementById("console").scrollIntoView({ block: "center" })`); await sleep(1200);   // the VU needle only runs on screen
const con = await rectOf("#console svg");
await shot("console.png", pad(con, 16), 2);
// close-up of the synth plate and its meter
await shot("console-detail.png", { x: con.x + con.width * 0.30, y: con.y + con.height * 0.02, width: con.width * 0.69, height: con.height * 0.47 }, 3);
await shot("targets.png", pad(await rectOf(".targets"), 16), 1.5);
await shot("moodboard.png", pad(await rectOf(".board"), 16), 1);

ws.close(); chrome.kill();
