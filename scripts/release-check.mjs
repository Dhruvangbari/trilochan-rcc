import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const IGNORED_DIRS = new Set([
  "node_modules",
  ".next",
  ".git",
  ".data",
  "assets",
  "uploads",
]);
const CHECK_EXTENSIONS = new Set([
  ".ts",
  ".tsx",
  ".js",
  ".mjs",
  ".json",
  ".sql",
  ".md",
  ".yml",
  ".yaml",
]);

const SECRET_PATTERNS = [
  /SUPABASE_SERVICE_ROLE_KEY\s*=\s*["']?[A-Za-z0-9._-]{20,}/,
  /eyJhbGciOiJIUzI1NiIs[A-Za-z0-9._-]+/,
  /sk-[A-Za-z0-9]{20,}/,
  /ghp_[A-Za-z0-9]{20,}/,
  /github_pat_[A-Za-z0-9_]{20,}/,
  /BEGIN PRIVATE KEY/,
  /AKIA[0-9A-Z]{16}/,
];

function walk(dir, results = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (IGNORED_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, results);
    else if (CHECK_EXTENSIONS.has(path.extname(entry.name))) results.push(full);
  }
  return results;
}

function scanSecrets() {
  console.log("\n==> 1/5 Secret scan...");
  const hits = [];
  for (const file of walk(ROOT)) {
    const rel = path.relative(ROOT, file).replace(/\\/g, "/");
    if (rel === "scripts/release-check.mjs") continue;
    const content = fs.readFileSync(file, "utf-8");
    for (const pattern of SECRET_PATTERNS) {
      if (pattern.test(content)) {
        hits.push(`${path.relative(ROOT, file)} matched ${pattern}`);
      }
    }
  }
  if (hits.length > 0) {
    console.error("SECRET SCAN FAILED:\n" + hits.join("\n"));
    process.exit(1);
  }
  console.log("    OK — no hardcoded secrets detected.");
}

function runNpm(label, args) {
  console.log(`\n==> ${label}...`);
  const cmd = process.platform === "win32" ? "npm.cmd" : "npm";
  const res = spawnSync(cmd, args, { stdio: "inherit", shell: true });
  if (res.status !== 0) {
    console.error(`FAILED: ${label} (exit ${res.status ?? 1})`);
    process.exit(res.status ?? 1);
  }
}

scanSecrets();
runNpm("2/5 TypeScript check", ["run", "typecheck"]);
runNpm("3/5 ESLint check", ["run", "lint"]);
runNpm("4/5 Unit & integration tests", ["test"]);
runNpm("5/5 Production build", ["run", "build"]);

console.log("\nAll release checks PASSED! Ready to review git status, commit, and push.");
