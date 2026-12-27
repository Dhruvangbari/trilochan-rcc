import fs from "node:fs";
import path from "node:path";
import { createInitialDemoDatabase, type DemoDatabase } from "./demo-seed";

const DEMO_DIR = path.join(process.cwd(), ".data");
const DEMO_FILE = path.join(DEMO_DIR, "demo-store.json");

let memoryFallback: DemoDatabase | null = null;

/**
 * Local demonstration JSON store used ONLY when Supabase credentials are
 * not yet configured. Keeps local development CRUD workflows functional
 * without pretending remote persistence is connected.
 */
export function readDemoDb(): DemoDatabase {
  try {
    if (fs.existsSync(DEMO_FILE)) {
      const raw = fs.readFileSync(DEMO_FILE, "utf-8");
      const parsed = JSON.parse(raw) as DemoDatabase;
      if (parsed && parsed.site_settings && Array.isArray(parsed.products)) {
        memoryFallback = parsed;
        return parsed;
      }
    }
  } catch {
    if (memoryFallback) return memoryFallback;
  }

  const seeded = createInitialDemoDatabase();
  writeDemoDb(seeded);
  return seeded;
}

export function writeDemoDb(next: DemoDatabase): void {
  memoryFallback = next;
  try {
    fs.mkdirSync(DEMO_DIR, { recursive: true });
    const tmpFile = `${DEMO_FILE}.${process.pid}.tmp`;
    fs.writeFileSync(tmpFile, JSON.stringify(next, null, 2), "utf-8");
    fs.renameSync(tmpFile, DEMO_FILE);
  } catch {
    // Read-only filesystem (e.g., serverless preview without Supabase).
  }
}
