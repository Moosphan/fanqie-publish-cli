import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { promisify } from "node:util";

const exec = promisify(execFile);
const cli = fileURLToPath(new URL("../bin/fanqie.js", import.meta.url));

test("installed help and both editable JSON templates work outside the project directory", async (t) => {
  const cwd = await mkdtemp(join(tmpdir(), "fanqie-json-help-"));
  t.after(() => rm(cwd, { recursive: true, force: true }));
  const run = async (...args) =>
    (await exec(process.execPath, [cli, ...args], { cwd })).stdout;
  const guide = await readFile(
    new URL("../docs/json.md", import.meta.url),
    "utf8",
  );
  assert.equal(await run("help", "json"), guide);
  for (const action of ["create", "update"]) {
    const template = await run("books", action, "--example");
    assert.ok((await run("books", action, "--help")).includes(template.trim()));
    const file = action + ".json";
    await writeFile(join(cwd, file), template);
    const target = action === "update" ? ["--book", "123"] : [];
    const preview = JSON.parse(
      await run("books", action, ...target, "--file", file, "--json"),
    );
    assert.deepEqual(preview.book, JSON.parse(template));
    assert.equal(preview.status, "preview");
    await assert.rejects(
      run("books", action, "--example", "--confirm"),
      /单独使用/,
    );
  }
});
