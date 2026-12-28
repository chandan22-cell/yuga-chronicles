import { execFileSync, spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const DEFAULT_ROOT = path.resolve(__dirname, "..");

const REQUIRED_ASSETS = [
  "rama_portrait.png",
  "hanuman_portrait.png",
  "indrajit_portrait.png",
  "ravana_portrait.png",
  "arjuna_portrait.png",
  "krishna_portrait.png",
  "bhishma_portrait.png",
  "karna_portrait.png",
  "treta_scene.png",
  "dvapara_scene.png"
];

export function auditYugaChronicles(root = DEFAULT_ROOT) {
  const docsDir = path.join(root, "docs");
  const srcDir = path.join(docsDir, "src");
  const assetsDir = path.join(docsDir, "assets");
  const errors = [];
  const warnings = [];

  // 1. Check required game files & portraits
  const missingAssets = REQUIRED_ASSETS.filter((f) => !fs.existsSync(path.join(assetsDir, f)));
  if (missingAssets.length > 0) {
    errors.push(`Missing assets under docs/assets/: ${missingAssets.join(", ")}`);
  }

  // 2. Validate PWA manifest
  const manifestPath = path.join(docsDir, "manifest.json");
  if (!fs.existsSync(manifestPath)) {
    errors.push("Missing docs/manifest.json");
  } else {
    try {
      const m = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
      if (m.display !== "standalone") warnings.push("manifest.json display is not 'standalone'");
    } catch (err) {
      errors.push(`Invalid manifest.json: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  // 3. Syntax check JS modules
  const jsFiles = [];
  if (fs.existsSync(path.join(root, "server.js"))) jsFiles.push("server.js");
  if (fs.existsSync(srcDir)) {
    for (const entry of fs.readdirSync(srcDir)) {
      if (entry.endsWith(".js")) jsFiles.push(`docs/src/${entry}`);
    }
  }
  for (const rel of jsFiles) {
    try {
      execFileSync(process.execPath, ["--check", path.join(root, rel)], { stdio: "pipe" });
    } catch (err) {
      errors.push(`Syntax check failed for ${rel}: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  // 4. Advisory scan for external CDN dependencies in HTML shells
  for (const page of ["index.html", "arena.html"]) {
    const p = path.join(docsDir, page);
    if (!fs.existsSync(p)) {
      warnings.push(`Missing docs/${page}`);
      continue;
    }
    const html = fs.readFileSync(p, "utf8");
    const externalMatches = html.match(/https?:\/\/(?:fonts\.googleapis\.com|cdn\.|unpkg\.com|jsdelivr\.net)[^"'\s>]*/gi) || [];
    for (const url of externalMatches) {
      warnings.push(`External dependency in docs/${page}: ${url}`);
    }
  }

  // 5. Strict path-separator hardening advisory on server.js
  const serverPath = path.join(root, "server.js");
  if (fs.existsSync(serverPath)) {
    const serverSrc = fs.readFileSync(serverPath, "utf8");
    if (serverSrc.includes("filePath.startsWith(DOCS_DIR)") && !serverSrc.includes("DOCS_DIR + path.sep")) {
      warnings.push("server.js path guard uses startsWith(DOCS_DIR) without path.sep boundary");
    }
  }

  return {
    ok: errors.length === 0,
    checkedJsFiles: jsFiles.length,
    checkedAssets: REQUIRED_ASSETS.length,
    missingAssets,
    errors,
    warnings
  };
}

async function runPlaywrightSmoke(root, artifactsDir) {
  const port = 4079;
  const child = spawn(process.execPath, [path.join(root, "server.js")], {
    env: { ...process.env, PORT: String(port) },
    stdio: "ignore"
  });
  await new Promise((r) => setTimeout(r, 1200));

  const consoleErrors = [];
  const screenshots = [];
  try {
    const { chromium } = await import("playwright");
    const browser = await chromium.launch({ headless: true });
    try {
      for (const vp of [
        { name: "desktop", width: 1280, height: 720 },
        { name: "mobile", width: 390, height: 844 }
      ]) {
        const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height } });
        page.on("pageerror", (e) => consoleErrors.push(`${vp.name}: ${e.message}`));
        page.on("console", (msg) => {
          if (msg.type() === "error") consoleErrors.push(`${vp.name}: ${msg.text()}`);
        });
        await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: "domcontentloaded", timeout: 20000 });
        await page.waitForTimeout(800);
        const outFile = path.join(artifactsDir, `yuga-chronicles-${vp.name}.png`);
        await page.screenshot({ path: outFile, fullPage: false });
        screenshots.push(path.basename(outFile));
        await page.close();
      }
    } finally {
      await browser.close();
    }
    return { ran: true, screenshots, consoleErrors };
  } catch (err) {
    return { ran: false, screenshots, consoleErrors, reason: err instanceof Error ? err.message : String(err) };
  } finally {
    child.kill();
  }
}

function writeReports(root, result, smoke) {
  const brainDir = path.join(root, "brain");
  const artifactsDir = path.join(root, "artifacts", "brain-qa");
  fs.mkdirSync(brainDir, { recursive: true });
  fs.mkdirSync(artifactsDir, { recursive: true });

  const now = new Date().toISOString();
  const status = {
    brain: "Uranium's Brain (chandan22-cell/dharmaverse)",
    game: "Yuga Chronicles",
    updatedAt: now,
    ok: result.ok && (smoke.consoleErrors?.length || 0) === 0,
    audit: result,
    playwright: smoke
  };
  fs.writeFileSync(path.join(brainDir, "status.json"), JSON.stringify(status, null, 2) + "\n", "utf8");

  const lines = [
    "# Uranium's Brain — Yuga Chronicles Health Report",
    "",
    `- **Updated:** ${now.slice(0, 16).replace("T", " ")} UTC`,
    `- **Overall Status:** ${status.ok ? "HEALTHY" : "NEEDS ATTENTION"}`,
    `- **JS Modules Verified:** ${result.checkedJsFiles}`,
    `- **Required Assets Verified:** ${result.checkedAssets - result.missingAssets.length}/${result.checkedAssets}`,
    `- **Playwright Smoke QA:** ${smoke.ran ? `ran (${smoke.screenshots.length} screenshots, ${smoke.consoleErrors.length} errors)` : `skipped (${smoke.reason || "disabled"})`}`,
    "",
    "## Errors",
    ...(result.errors.length ? result.errors.map((e) => `- ${e}`) : ["- None"]),
    "",
    "## Advisories / Next Brain Tickets",
    ...(result.warnings.length ? result.warnings.map((w) => `- ${w}`) : ["- None"])
  ];
  fs.writeFileSync(path.join(brainDir, "HEALTH_REPORT.md"), lines.join("\n") + "\n", "utf8");
  fs.writeFileSync(path.join(artifactsDir, "HEALTH_REPORT.md"), lines.join("\n") + "\n", "utf8");
  return status;
}

const isCli = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
if (isCli) {
  const result = auditYugaChronicles(DEFAULT_ROOT);
  const artifactsDir = path.join(DEFAULT_ROOT, "artifacts", "brain-qa");
  fs.mkdirSync(artifactsDir, { recursive: true });
  const shouldPlaywright = process.env.EYES_PLAYWRIGHT === "true";
  const smoke = shouldPlaywright
    ? await runPlaywrightSmoke(DEFAULT_ROOT, artifactsDir)
    : { ran: false, screenshots: [], consoleErrors: [], reason: "EYES_PLAYWRIGHT != true" };
  const status = writeReports(DEFAULT_ROOT, result, smoke);
  console.log(JSON.stringify(status, null, 2));
  if (!result.ok) process.exit(1);
}
