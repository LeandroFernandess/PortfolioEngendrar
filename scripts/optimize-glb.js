#!/usr/bin/env node
/**
 * @file optimize-glb.js
 * @summary Batch-compresses .glb files with Draco through @gltf-transform/cli.
 *          Preserves the original files in an `_original` directory.
 */

const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const inputDir = path.resolve(__dirname, "../assets/imgs/glb");
const originalDir = path.join(inputDir, "_original");
const npxCommand = process.platform === "win32" ? "npx.cmd" : "npx";

const files = fs
  .readdirSync(inputDir)
  .filter((f) => f.toLowerCase().endsWith(".glb"));

if (files.length === 0) {
  console.log("No .glb files found in", inputDir);
  process.exit(0);
}

fs.mkdirSync(originalDir, { recursive: true });

const results = [];
let hasFailure = false;

for (const file of files) {
  if (!file || path.basename(file) !== file) {
    hasFailure = true;
    console.error(`✗ Invalid file name: ${file}`);
    results.push({ file, error: "invalid file name" });
    continue;
  }

  const inputPath = path.join(inputDir, file);
  const originalPath = path.join(originalDir, file);

  fs.copyFileSync(inputPath, originalPath);

  const beforeSize = fs.statSync(inputPath).size;

  try {
    execFileSync(
      npxCommand,
      [
        "gltf-transform",
        "draco",
        inputPath,
        inputPath,
        "--method",
        "sequential",
        "--quantize-position",
        "14",
      ],
      { stdio: "inherit", cwd: path.resolve(__dirname, "..") },
    );
    const afterSize = fs.statSync(inputPath).size;
    const reduction = ((1 - afterSize / beforeSize) * 100).toFixed(1);
    results.push({
      file,
      before: beforeSize,
      after: afterSize,
      reduction,
    });
    console.log(
      `✓ ${file}: ${formatBytes(beforeSize)} → ${formatBytes(afterSize)} (${reduction}% smaller)`,
    );
  } catch (err) {
    hasFailure = true;
    console.error(`✗ Failed to compress ${file}:`, err.message);
    fs.copyFileSync(originalPath, inputPath);
    results.push({ file, error: err.message });
  }
}

console.log("\n=== Compression summary ===");
for (const r of results) {
  if (r.error) {
    console.log(`${r.file}: ERROR - ${r.error}`);
  } else {
    console.log(
      `${r.file}: ${formatBytes(r.before)} → ${formatBytes(r.after)} (${r.reduction}% smaller)`,
    );
  }
}

if (hasFailure) process.exitCode = 1;

/**
 * Formats bytes into a human-readable string.
 * @param {number} bytes
 * @returns {string}
 */
function formatBytes(bytes) {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
}
