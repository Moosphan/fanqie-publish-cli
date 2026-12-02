import test from "node:test";
import assert from "node:assert/strict";
import { startMock } from "./mock-site.js";
import { openBrowser } from "../src/browser.js";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
test("browser modes and duplicate guard", async (t) => {
  const site = await startMock({ separateDrafts: true });
  const home = await mkdtemp(path.join(tmpdir(), "fq-browser-"));
  const profile = path.join(home, "profile");
  let browser;
  t.after(async () => {
    await browser?.close();
    await site.close();
    await rm(home, { recursive: true, force: true });
  });
  browser = await openBrowser({
    profile,
    origin: site.origin,
    headless: true,
    channel: process.env.FANQIE_BROWSER_CHANNEL,
  });

  for (const [i, mode] of ["fill", "draft", "publish", "schedule"].entries()) {
    let intents = 0;
    const args = {
      book: "123",
      chapter: { number: i + 1, title: "测试" + i, body: "正文" },
      mode,
      ai: "yes",
      scheduledAt: "2027-01-01 11:30",
      onSubmit: async () => {
        intents++;
      },
    };
    assert.equal(
      (await browser.perform(args)).status,
      ["filled", "drafted", "submitted", "scheduled"][i],
    );
    assert.equal(Boolean(intents), mode !== "fill");
    if (mode !== "fill")
      assert.equal((await browser.perform(args)).status, "skipped");
  }
  const scheduled = site.records.find((record) => record.status === "定时发布");
  scheduled.status = "审核中";
  scheduled.scheduledAt = "2027-01-01   11:30:00";
  const args = {
    book: "123",
    chapter: { number: 4, title: "测试3", body: "正文" },
    mode: "schedule",
    ai: "yes",
    scheduledAt: "2027-01-01 11:30",
    onSubmit: () => assert.fail(),
  };
  assert.equal((await browser.perform(args)).status, "skipped");
  await assert.rejects(
    browser.perform({ ...args, scheduledAt: "2027-01-01 11:31" }),
    /状态与目标操作不符/,
  );
  site.records.push({ number: 5, title: "审核中", status: "草稿" });
  await assert.rejects(
    browser.perform({
      book: "123",
      chapter: { number: 5, title: "审核中", body: "正文" },
      mode: "publish",
      ai: "no",
      onSubmit: () => assert.fail(),
    }),
    /状态与目标操作不符/,
  );
});
