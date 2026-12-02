import test from "node:test";
import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { getProfileContext, runProfileCommand } from "../src/profiles.js";
import { startMock } from "./mock-site.js";

const execute = promisify(execFile);
const novel = { id: "7288888888888888889", title: "归途" };

async function home(t) {
  const dir = await mkdtemp(join(tmpdir(), "fanqie-profiles-"));
  t.after(() => rm(dir, { recursive: true, force: true }));
  return dir;
}

test("profile switches preserve all aliases during concurrent writes and isolate origins and homes", async (t) => {
  const dir = await home(t);
  const settings = {
    profile: join(dir, "browser"),
    origin: "https://fanqienovel.com",
  };
  const initial = await getProfileContext(settings);
  assert.equal(initial.profile, settings.profile);
  const use = (name) => runProfileCommand("account use", name, initial);
  const names = ["张三", "李四", "Another", "constructor", "ToString"];
  await Promise.all(names.map(use));
  await use(names[0]);
  const saved = await getProfileContext(settings);
  assert.notEqual(saved.profile, initial.profile);
  const list = await runProfileCommand("account list", null, saved);
  assert.deepEqual(
    list.accounts.map((row) => row.name).sort(),
    ["default", ...names].sort(),
  );
  assert.equal(
    (await getProfileContext({ ...settings, origin: "http://localhost:8000" }))
      .account,
    "default",
  );
  assert.equal(
    (
      await getProfileContext({
        ...settings,
        profile: join(dir, "other", "browser"),
      })
    ).account,
    "default",
  );
  for (const name of ["../outside", "a/b", "x\ny", ".", "__proto__"])
    await assert.rejects(use(name), /别名/);
  await use("default");
  assert.equal((await getProfileContext(settings)).profile, initial.profile);
});

test("book selection verifies ownership, handles duplicate titles and rejects a concurrent account switch", async (t) => {
  const dir = await home(t);
  const settings = {
    profile: join(dir, "browser"),
    origin: "http://localhost:3001",
  };
  const config = await getProfileContext(settings);
  const duplicate = { ...novel, id: "2" };
  const attempt = (value) =>
    runProfileCommand("books use", value, config, async () => [
      novel,
      duplicate,
    ]);
  await assert.rejects(attempt("归"), /没有该作品/);
  await assert.rejects(attempt(novel.title), /同名/);
  await assert.rejects(attempt("9000"), /没有该作品/);
  await attempt(novel.id);
  assert.deepEqual((await getProfileContext(settings)).currentBook, novel);
  await assert.rejects(
    runProfileCommand("books use", novel.title, config, async () => {
      await runProfileCommand("account use", "作者二", config);
      return [novel];
    }),
    /切换账号/,
  );
  assert.equal((await getProfileContext(settings)).currentBook, null);
  await runProfileCommand("account use", "default", config);
  assert.deepEqual((await getProfileContext(settings)).currentBook, novel);
});

test("CLI selects the current account and book across invocations", async (t) => {
  const dir = await home(t);
  const site = await startMock({ requireLogin: true });
  t.after(() => site.close());
  site.books.push({ book_id: novel.id, book_name: novel.title });
  const cli = async (...args) =>
    JSON.parse(
      (
        await execute(process.execPath, ["bin/fanqie.js", ...args, "--json"], {
          env: {
            ...process.env,
            FANQIE_HOME: dir,
            FANQIE_TEST_ORIGIN: site.origin,
          },
        })
      ).stdout,
    );
  assert.equal((await cli("account", "current")).account, "default");
  await cli("account", "use", "作者一");
  site.approveLogin();
  await cli("login", "--headless");
  assert.deepEqual(
    (await cli("books", "use", novel.title, "--headless")).currentBook,
    novel,
  );
  assert.equal(
    (await cli("books", "update", "--protagonist", "丁一")).id,
    novel.id,
  );
  assert.equal(
    (await cli("books", "update", "--protagonist", "丁一", "--book", "222")).id,
    "222",
  );
  const manuscript = join(dir, "第一章 初见.txt");
  await writeFile(manuscript, "第一章 初见\n两个人在桥头碰面。");
  const job = join(dir, "job.json");
  assert.equal((await cli("plan", manuscript, "--out", job)).book, novel.id);
  await cli("account", "use", "作者二");
  const beforeRun = site.requests;
  await assert.rejects(cli("run", job, "--headless"), /账号/);
  assert.equal(site.requests, beforeRun);
  await assert.rejects(cli("books", "use", novel.id, "--headless"), /login/);
  assert.equal((await cli("books", "current")).currentBook, null);
  await assert.rejects(cli("books", "update", "--protagonist", "丁一"));
  await cli("account", "use", "作者一");
  assert.deepEqual((await cli("books", "current")).currentBook, novel);
  assert.deepEqual((await cli("books", "list", "--headless")).books, [novel]);
});
