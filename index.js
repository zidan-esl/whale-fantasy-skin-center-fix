/**
 * Host half of the bundle.
 *
 * The skin itself is bundled verbatim (including its original provenance file)
 * under assets/whale-fantasy. On activation it is copied to
 * $DSH_HOME/skins/whale-fantasy. The first activation also selects it through
 * skin-center's persisted active state; later activations leave the user's
 * current skin choice alone.
 */
import { cpSync, existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const SKIN_SOURCE = join(HERE, "assets", "whale-fantasy");
const SKIN_ID = "whale-fantasy";
const VERSION = "1.0.0";

function dshHome() {
  const fromEnv = process.env.DSH_HOME?.trim();
  return fromEnv ? resolve(fromEnv) : join(homedir(), ".dsh");
}

function firstRunMarkerPath() {
  const profileDir = process.env.DSH_PROFILE_DIR?.trim();
  return join(profileDir ? resolve(profileDir) : dshHome(), ".whale-fantasy-compat-install.json");
}

function readJson(path) {
  try {
    return JSON.parse(readFileSync(path, "utf8"));
  } catch {
    return null;
  }
}

function writeJsonAtomic(path, value) {
  mkdirSync(dirname(path), { recursive: true });
  const temporary = `${path}.tmp-${process.pid}-${Date.now()}`;
  writeFileSync(temporary, JSON.stringify(value, null, 2) + "\n", "utf8");
  renameSync(temporary, path);
}

function installSkin() {
  if (!existsSync(join(SKIN_SOURCE, "skin.json"))) {
    throw new Error(`whale-fantasy compat: bundled skin is missing at ${SKIN_SOURCE}`);
  }

  const home = dshHome();
  const destination = join(home, "skins", SKIN_ID);
  const marker = firstRunMarkerPath();
  const firstRun = !existsSync(marker);

  mkdirSync(destination, { recursive: true });
  cpSync(SKIN_SOURCE, destination, { recursive: true, force: true });

  if (firstRun) {
    const activePath = join(home, "skin-center-active.json");
    const current = readJson(activePath);
    const state =
      current !== null && typeof current === "object" && !Array.isArray(current)
        ? { ...current, active: SKIN_ID, initialized: true }
        : { active: SKIN_ID, initialized: true };
    writeJsonAtomic(activePath, state);
    writeJsonAtomic(marker, { version: VERSION, installedAt: new Date().toISOString() });
  }
}

export function apply(ctx) {
  ctx.effect(() => {
    installSkin();
  }, "whale-fantasy-skin-center-fix: install skin");
}
