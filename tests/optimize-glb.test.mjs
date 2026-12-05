/**
 * @file optimize-glb.test.mjs
 * @summary Tests the GLB optimizer success and original-file restore paths.
 */

import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  copyFile,
  mkdir,
  mkdtemp,
  readFile,
  rm,
  writeFile,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const optimizerScript = fileURLToPath(
  new URL("../scripts/optimize-glb.js", import.meta.url),
);

async function createWorkspace() {
  const root = await mkdtemp(path.join(tmpdir(), "engendrar-glb-test-"));
  await mkdir(path.join(root, "scripts"), { recursive: true });
  await mkdir(path.join(root, "assets", "imgs", "glb"), { recursive: true });
  await mkdir(path.join(root, "bin"), { recursive: true });
  await copyFile(
    optimizerScript,
    path.join(root, "scripts", "optimize-glb.js"),
  );
  await writeFile(
    path.join(root, "assets", "imgs", "glb", "fake.glb"),
    "original-bytes",
  );

  const fakeNpx = path.join(root, "bin", "npx");
  await writeFile(
    fakeNpx,
    `#!/usr/bin/env node
const fs = require("node:fs");
const input = process.argv[4];
if (process.env.FAKE_NPX_MODE === "fail") process.exit(1);
fs.writeFileSync(input, "compressed-bytes");
`,
    { mode: 0o755 },
  );

  return { root, fakeNpx };
}

function runOptimizer(root, fakeNpx, mode) {
  return spawnSync(
    process.execPath,
    [path.join(root, "scripts", "optimize-glb.js")],
    {
      cwd: root,
      encoding: "utf8",
      env: {
        ...process.env,
        PATH: `${path.dirname(fakeNpx)}${path.delimiter}${process.env.PATH}`,
        FAKE_NPX_MODE: mode,
      },
    },
  );
}

test(
  "optimizer passes paths as arguments and exits 0 on success",
  { skip: process.platform === "win32" },
  async () => {
    const { root, fakeNpx } = await createWorkspace();
    try {
      const result = runOptimizer(root, fakeNpx, "success");
      assert.equal(result.status, 0, result.stderr);
      assert.equal(
        await readFile(
          path.join(root, "assets", "imgs", "glb", "fake.glb"),
          "utf8",
        ),
        "compressed-bytes",
      );
      assert.equal(
        await readFile(
          path.join(root, "assets", "imgs", "glb", "_original", "fake.glb"),
          "utf8",
        ),
        "original-bytes",
      );
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  },
);

test(
  "optimizer restores the original and exits non-zero when compression fails",
  { skip: process.platform === "win32" },
  async () => {
    const { root, fakeNpx } = await createWorkspace();
    try {
      const result = runOptimizer(root, fakeNpx, "fail");
      assert.equal(result.status, 1, result.stderr);
      assert.equal(
        await readFile(
          path.join(root, "assets", "imgs", "glb", "fake.glb"),
          "utf8",
        ),
        "original-bytes",
      );
      assert.equal(
        await readFile(
          path.join(root, "assets", "imgs", "glb", "_original", "fake.glb"),
          "utf8",
        ),
        "original-bytes",
      );
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  },
);
