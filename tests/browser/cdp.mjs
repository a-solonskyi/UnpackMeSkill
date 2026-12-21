// Minimal Chrome DevTools Protocol client: starts headless Chrome with a throwaway profile.
// Needs Node 22+ (built-in WebSocket) and Google Chrome. Set CHROME=/path/to/chrome if it is not in the default macOS place.
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

let port0 = 9400 + Math.floor(Math.random() * 400); // each browser of a run gets its own port
const sleep = ms => new Promise(r => setTimeout(r, ms));

export async function open({ width = 1440, height = 1000, mobile = false } = {}) {
  const profile = mkdtempSync(join(tmpdir(), 'unpackme-cdp-')), port = port0++;
  const chrome = spawn(process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    ['--headless', '--disable-gpu', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, 'about:blank'], { stdio: 'ignore' });
  let list;
  for (let i = 0; i < 75 && !list; i++) { try { list = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); } catch { await sleep(200); } }
  if (!list) throw new Error('Chrome did not start. Set CHROME to its executable path.');
  const ws = new WebSocket(list.find(t => t.type === 'page').webSocketDebuggerUrl);
  await new Promise(r => ws.onopen = r);
  let id = 0; const pend = {}; const requests = [];
  ws.onmessage = m => { const d = JSON.parse(m.data); if (pend[d.id]) { pend[d.id](d); delete pend[d.id]; } if (d.method === 'Network.requestWillBeSent') requests.push(d.params.request.url); };
  const cmd = (method, params = {}) => new Promise(r => { const i = ++id; pend[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
  await cmd('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile });
  await cmd('Network.enable'); await cmd('Page.enable');
  // collect page errors from the first script on
  await cmd('Page.addScriptToEvaluateOnNewDocument', { source: "window.__errs=[];addEventListener('error',e=>__errs.push(String(e.message)));addEventListener('securitypolicyviolation',e=>__errs.push('CSP '+e.blockedURI))" });
  const page = async (file, wait = 1800) => { requests.length = 0; await cmd('Page.navigate', { url: pathToFileURL(file).href }); await sleep(wait); };
  const shot = async file => { const { result } = await cmd('Page.captureScreenshot', { format: 'png' }); (await import('node:fs')).writeFileSync(file, Buffer.from(result.data, 'base64')); };
  const close = () => { ws.close(); chrome.kill(); setTimeout(() => rmSync(profile, { recursive: true, force: true }), 500); };
  return { cmd, page, shot, close, sleep, requests };
}
