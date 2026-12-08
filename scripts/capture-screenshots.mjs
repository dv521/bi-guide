import { spawn } from "node:child_process";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

const chromePath =
  process.env.CHROME_PATH ??
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const port = 9333;
const siteOrigin = "http://127.0.0.1:3000";
const profile = await mkdtemp(join(tmpdir(), "bi-guide-chrome-"));
const outputDir = new URL("../out-shots/", import.meta.url);

await mkdir(outputDir, { recursive: true });

const chrome = spawn(
  chromePath,
  [
    "--headless=new",
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${profile}`,
    "--disable-background-networking",
    "--disable-component-update",
    "--disable-default-apps",
    "--disable-extensions",
    "--disable-sync",
    "--hide-scrollbars",
    "--no-first-run",
    "about:blank",
  ],
  { stdio: "ignore" },
);

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function waitForChrome() {
  let lastError;
  for (let attempt = 0; attempt < 50; attempt += 1) {
    try {
      const response = await fetch(`http://127.0.0.1:${port}/json/version`);
      if (response.ok) return;
    } catch (error) {
      lastError = error;
    }
    await sleep(100);
  }
  throw lastError ?? new Error("Chrome DevTools endpoint did not start");
}

async function waitForServer() {
  let lastError;
  for (let attempt = 0; attempt < 50; attempt += 1) {
    try {
      const response = await fetch(`${siteOrigin}/bi-guide/`);
      if (response.ok) return;
    } catch (error) {
      lastError = error;
    }
    await sleep(100);
  }
  throw lastError ?? new Error("Preview server did not start");
}

async function capture({ name, url, width }) {
  const response = await fetch(
    `http://127.0.0.1:${port}/json/new?about:blank`,
    { method: "PUT" },
  );
  const target = await response.json();
  const socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    socket.addEventListener("open", resolve, { once: true });
    socket.addEventListener("error", reject, { once: true });
  });

  let nextId = 0;
  const pending = new Map();
  const listeners = new Map();

  socket.addEventListener("message", (event) => {
    const message = JSON.parse(event.data);
    if (message.id && pending.has(message.id)) {
      const { resolve, reject } = pending.get(message.id);
      pending.delete(message.id);
      if (message.error) reject(new Error(message.error.message));
      else resolve(message.result);
      return;
    }

    if (message.method && listeners.has(message.method)) {
      for (const listener of listeners.get(message.method)) listener(message.params);
    }
  });

  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const id = (nextId += 1);
      pending.set(id, { resolve, reject });
      socket.send(JSON.stringify({ id, method, params }));
    });

  const once = (method) =>
    new Promise((resolve) => {
      const handler = (params) => {
        listeners.get(method).delete(handler);
        resolve(params);
      };
      if (!listeners.has(method)) listeners.set(method, new Set());
      listeners.get(method).add(handler);
    });

  await send("Page.enable");
  await send("Emulation.setDeviceMetricsOverride", {
    width,
    height: 900,
    deviceScaleFactor: 1,
    mobile: width < 640,
  });

  const loaded = once("Page.loadEventFired");
  await send("Page.navigate", { url });
  await loaded;
  await send("Runtime.evaluate", {
    expression: "document.fonts.ready",
    awaitPromise: true,
  });
  await sleep(250);

  const metrics = await send("Page.getLayoutMetrics");
  const content = metrics.cssContentSize;
  const diagnostic = await send("Runtime.evaluate", {
    expression: `JSON.stringify({
      innerWidth,
      scrollWidth: document.documentElement.scrollWidth,
      bodyFontSize: getComputedStyle(document.body).fontSize,
      resources: performance.getEntriesByType("resource").map((entry) => entry.name)
    })`,
    returnByValue: true,
  });
  const details = JSON.parse(diagnostic.result.value);
  if (details.scrollWidth > details.innerWidth) {
    throw new Error(`${name} overflows horizontally: ${details.scrollWidth}px`);
  }
  const externalResources = details.resources.filter(
    (resource) => new URL(resource).origin !== siteOrigin,
  );
  if (externalResources.length > 0) {
    throw new Error(`${name} loads external resources: ${externalResources.join(", ")}`);
  }

  const screenshot = await send("Page.captureScreenshot", {
    format: "png",
    fromSurface: true,
    captureBeyondViewport: true,
    clip: {
      x: 0,
      y: 0,
      width: Math.ceil(content.width),
      height: Math.ceil(content.height),
      scale: 1,
    },
  });

  await writeFile(new URL(name, outputDir), Buffer.from(screenshot.data, "base64"));
  console.log(
    `${name}: ${details.innerWidth}px viewport, ${details.bodyFontSize} body text, no overflow, no external resources`,
  );
  socket.close();
  await fetch(`http://127.0.0.1:${port}/json/close/${target.id}`);
}

try {
  await waitForChrome();
  await waitForServer();
  await capture({
    name: "home-mobile-375.png",
    url: `${siteOrigin}/bi-guide/`,
    width: 375,
  });
  await capture({
    name: "home-desktop-1280.png",
    url: `${siteOrigin}/bi-guide/`,
    width: 1280,
  });
  await capture({
    name: "article-mobile-375.png",
    url: `${siteOrigin}/bi-guide/merged-cells/`,
    width: 375,
  });
  await capture({
    name: "article-desktop-1280.png",
    url: `${siteOrigin}/bi-guide/merged-cells/`,
    width: 1280,
  });
  await capture({
    name: "volume-mobile-375.png",
    url: `${siteOrigin}/bi-guide/v/modeling/`,
    width: 375,
  });
  await capture({
    name: "search-mobile-375.png",
    url: `${siteOrigin}/bi-guide/search/`,
    width: 375,
  });
  console.log("Captured 6 screenshots in out-shots/");
} finally {
  chrome.kill("SIGTERM");
  await Promise.race([
    new Promise((resolve) => chrome.once("exit", resolve)),
    sleep(2000),
  ]);
  await rm(profile, {
    recursive: true,
    force: true,
    maxRetries: 5,
    retryDelay: 100,
  });
}
