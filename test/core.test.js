import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm, writeFile, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { importChapters, scheduleTimes } from "../src/manuscript.js";

test("directory import preserves text, orders Chinese chapter numbers, strips duplicate heading", async (t) => {
  const dir = await mkdtemp(join(tmpdir(), "fanqie-import-"));
  t.after(() => rm(dir, { recursive: true, force: true }));
  await writeFile(
    join(dir, "第二十章.md"),
    "# 第二十章 晚风\n\n**正文**\n下一段",
  );
  await writeFile(join(dir, "001 起航.txt"), "这是正文第一句话。\n第二段。");
  const chapters = await importChapters(dir);
  assert.deepEqual(
    chapters.map((c) => [c.number, c.title, c.body]),
    [
      [1, "起航", "这是正文第一句话。\n第二段。"],
      [20, "晚风", "正文\n下一段"],
    ],
  );
  await writeFile(join(dir, "第1章 重号.txt"), "正文");
  await assert.rejects(() => importChapters(dir), /重复/);
});

test("schedule validates the calendar and sorts daily Shanghai slots across year boundaries", () => {
  assert.deepEqual(scheduleTimes(3, "2032-12-31", "18:00,08:00", 0), [
    "2032-12-31 08:00",
    "2032-12-31 18:00",
    "2033-01-01 08:00",
  ]);
  assert.throws(() => scheduleTimes(1, "2031-02-29", "08:00", 0));
  assert.throws(() => scheduleTimes(1, "2020-01-01", "08:00", Date.now()));
});

test("CLI plans offline, reports metadata, refuses collision and unconfirmed submission", async (t) => {
  const dir = await mkdtemp(join(tmpdir(), "fanqie-cli-"));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const file = join(dir, "第1章 回家.txt");
  const job = join(dir, "job.json");
  await writeFile(file, "正文第一段。");
  const cli = (...args) =>
    spawnSync(process.execPath, ["bin/fanqie.js", ...args], {
      encoding: "utf8",
    });
  let r = cli(
    "plan",
    file,
    "--book",
    "12345",
    "--mode",
    "publish",
    "--ai",
    "yes",
    "--out",
    job,
    "--json",
  );
  assert.equal(r.status, 0, r.stderr);
  assert.equal(JSON.parse(r.stdout).chapters[0].status, "pending");
  assert.ok(!r.stdout.includes("正文第一段"));
  const before = await readFile(job, "utf8");
  assert.notEqual(cli("plan", file, "--book", "12345", "--out", job).status, 0);
  assert.notEqual(cli("run", job).status, 0);
  assert.equal(await readFile(job, "utf8"), before);
  r = cli("report", job, "--format", "csv");
  assert.match(r.stdout, /number,title,status/);
});

test("ZIP supports legacy Chinese and UTF-16 chapters without extraction", async () => {
  const chapters = await importChapters("test/fixtures/manuscripts.zip");
  assert.deepEqual(
    chapters.map((c) => [c.title, c.body]),
    [
      ["出门", "旧稿。"],
      ["门外", "风起。"],
    ],
  );
});

test("reject conflicting number in heading and select the exact numbered title in filenames", async (t) => {
  const dir = await mkdtemp(join(tmpdir(), "fanqie-heading-"));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const file = join(dir, "001 第1章 风声.md");
  await writeFile(file, "风声\n\n> 雨落。");
  const [chapter] = await importChapters(file);
  assert.equal(chapter.title, "风声");
  assert.equal(chapter.body, "雨落。");
  await writeFile(file, "# 第2章 风声\n\n第一段。");
  await assert.rejects(importChapters(file), /冲突/);
});

test("a combined manuscript must be split before submission", async (t) => {
  const dir = await mkdtemp(join(tmpdir(), "fanqie-combined-"));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const file = join(dir, "01.md");
  await writeFile(file, "# 第一章 离家\n第一段\n\n# 第二章 抵达\n第二段");
  await assert.rejects(importChapters(file), /一文件一章/);
});

test("version matches the installable package", async () => {
  const { version } = JSON.parse(await readFile("package.json", "utf8"));
  const cli = spawnSync(process.execPath, ["bin/fanqie.js", "--version"], {
    encoding: "utf8",
  });
  assert.equal(cli.stdout.trim(), version);
});

test("an active job can only have one writer, and a changed plan is rejected", async (t) => {
  const { locked, newJob, loadJob } = await import("../src/jobs.js");
  const dir = await mkdtemp(join(tmpdir(), "fanqie-state-"));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const file = join(dir, "serial.job.json");
  const chapters = (await importChapters("examples/chapters")).map((c) => ({
    ...c,
    scheduledAt: null,
    status: "pending",
    evidence: "",
  }));
  await newJob(
    file,
    { book: "123", mode: "fill", ai: null, origin: "https://fanqienovel.com" },
    chapters,
  );
  await locked(file, async () => {
    await assert.rejects(
      locked(file, () => assert.fail("second writer acquired the lock")),
      { code: "ELOCKED" },
    );
  });
  await locked(file, () => loadJob(file));
  const modified = JSON.parse(await readFile(file, "utf8"));
  modified.chapters[0].body += "changed";
  await writeFile(file, JSON.stringify(modified));
  await assert.rejects(loadJob(file), /计划内容已改变/);
});
