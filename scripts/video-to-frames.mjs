#!/usr/bin/env node
/**
 * Convert a video (.mp4 / .mov / .webm) into an optimized WebP frame sequence
 * plus manifest.json for HeroSequence.
 *
 * Usage:
 *   node scripts/video-to-frames.mjs <inputVideo> <outDir> [fps=24] [width=1280] [quality=80]
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

function fail(message) {
  console.error(`[video-to-frames] Error: ${message}`);
  process.exit(1);
}

function parsePositiveInt(raw, fallback, name, max = Number.MAX_SAFE_INTEGER) {
  if (raw === undefined) return fallback;
  const parsed = Number(raw);
  if (!Number.isInteger(parsed) || parsed <= 0 || parsed > max) {
    fail(`${name} must be a positive integer <= ${max} (received "${raw}").`);
  }
  return parsed;
}

function ensureTool(toolName) {
  try {
    execFileSync(toolName, ["-version"], { stdio: "ignore" });
  } catch (err) {
    fail(
      `${toolName} is not available on PATH. Install ffmpeg (including ffprobe) and retry. (${err instanceof Error ? err.message : String(err)})`,
    );
  }
}

const [inputArg, outDirArg, fpsArg, widthArg, qualityArg] = process.argv.slice(2);

if (!inputArg || !outDirArg) {
  console.error(
    "Usage: node scripts/video-to-frames.mjs <inputVideo> <outDir> [fps=24] [width=1280] [quality=80]",
  );
  process.exit(1);
}

const inputVideo = path.resolve(inputArg);
const outDir = path.resolve(outDirArg);
const fps = parsePositiveInt(fpsArg, 24, "fps", 60);
const width = parsePositiveInt(widthArg, 1280, "width", 3840);
const quality = parsePositiveInt(qualityArg, 80, "quality", 100);

if (!fs.existsSync(inputVideo) || !fs.statSync(inputVideo).isFile()) {
  fail(`Input video not found: ${inputVideo}`);
}

ensureTool("ffmpeg");
ensureTool("ffprobe");

fs.mkdirSync(outDir, { recursive: true });

// Remove stale frames before regenerating
for (const entry of fs.readdirSync(outDir)) {
  if (/^frame_\d+\.webp$/.test(entry)) {
    fs.unlinkSync(path.join(outDir, entry));
  }
}

const outputPattern = path.join(outDir, "frame_%03d.webp");

try {
  execFileSync(
    "ffmpeg",
    [
      "-y",
      "-i",
      inputVideo,
      "-vf",
      `fps=${fps},scale=${width}:-2:flags=lanczos`,
      "-c:v",
      "libwebp",
      "-lossless",
      "0",
      "-q:v",
      String(quality),
      "-preset",
      "picture",
      "-an",
      outputPattern,
    ],
    { stdio: "inherit" },
  );
} catch (err) {
  fail(`ffmpeg conversion failed: ${err instanceof Error ? err.message : String(err)}`);
}

const frames = fs
  .readdirSync(outDir)
  .filter((name) => /^frame_\d+\.webp$/.test(name))
  .sort();

if (frames.length === 0) {
  fail("ffmpeg produced zero frames.");
}

let probedWidth = width;
let probedHeight = Math.round((width * 9) / 16);

try {
  const probeRaw = execFileSync(
    "ffprobe",
    [
      "-v",
      "error",
      "-select_streams",
      "v:0",
      "-show_entries",
      "stream=width,height",
      "-of",
      "json",
      path.join(outDir, frames[0]),
    ],
    { encoding: "utf8" },
  );
  const parsed = JSON.parse(probeRaw);
  const stream = parsed?.streams?.[0];
  if (typeof stream?.width === "number" && typeof stream?.height === "number") {
    probedWidth = stream.width;
    probedHeight = stream.height;
  }
} catch (err) {
  fail(`ffprobe failed to inspect output frame: ${err instanceof Error ? err.message : String(err)}`);
}

const totalBytes = frames.reduce((sum, name) => {
  return sum + fs.statSync(path.join(outDir, name)).size;
}, 0);

const manifest = {
  count: frames.length,
  width: probedWidth,
  height: probedHeight,
  pattern: "frame_%03d.webp",
  fps,
  source: path.basename(inputVideo),
  totalBytes,
};

const manifestPath = path.join(outDir, "manifest.json");
fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + "\n", "utf8");

const mb = (totalBytes / (1024 * 1024)).toFixed(2);
console.log(
  `[video-to-frames] Wrote ${frames.length} frames (${probedWidth}x${probedHeight}, ${mb} MB) + manifest.json to ${outDir}`,
);
