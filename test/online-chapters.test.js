import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { chromium } from "playwright";
import { listChapters, updateDraft } from "../src/online-chapters.js";

const origin = "http://writer.test";
const book = "9876543210987654321";
const firstVolume = "6789012345678901234";
const secondVolume = "6789012345678901235";
const draftId = "5678901234567890123";
const chapter = { number: 4, title: "新题", body: "新 <诗> & 山\n\n第二段" };
let browser;
before(async () => {
  browser = await chromium.launch();
});
after(async () => browser.close());

async function site(t, alter = () => {}) {
  const page = await browser.newPage();
  t.after(() => page.close());
  const requests = [];
  const state = {
    title: "第4章 旧题",
    content: "<p>旧稿&amp;笔记</p><p></p>",
    version: "9876543210987654323",
    status: 0,
    omitVersion: false,
    skipSave: false,
    conflict: false,
    volumes: [
      { volume_id: firstVolume, volume_name: "第一卷", item_count: 2 },
      { volume_id: secondVolume, volume_name: "第二卷", item_count: 1 },
    ],
    published: {
      [firstVolume]: [
        { item_id: "11", title: "第1章 天", display_status: 1 },
        {
          item_id: "12",
          title: "第2章 山",
          display_status: 10,
          timer_time: "1830297600",
        },
      ],
      [secondVolume]: [{ item_id: "13", title: "番外", display_status: 7 }],
    },
    extras: [{ item_id: "15", title: "未编号" }],
    post: [],
    details: 0,
  };
  await page.route("**/*", async (route) => {
    const req = route.request();
    const url = new URL(req.url());
    const key = url.pathname.split("/").filter(Boolean).at(-2);
    const currentVolume = url.searchParams.get("volume_id");
    const item = url.searchParams.get("item_id");
    const index = Number(url.searchParams.get("page_index"));
    requests.push([req.method(), url.pathname, item, index, currentVolume]);
    if (url.pathname === "/main/writer/chapter-manage/" + book)
      return route.fulfill({
        contentType: "text/html",
        body: "<title>管理</title><script>history.replaceState(null,'',location.pathname+'&测试书名')</script>",
      });
    const answer = (data, code = 0, message = "") =>
      route.fulfill({
        contentType: "application/json",
        // Model the backend serializing 64-bit IDs directly as JSON numbers.
        body: JSON.stringify({ code, data, message }).replace(
          /("(?:book_id|volume_id|item_id|latest_version)":)"(\d+)"/g,
          "$1$2",
        ),
      });
    const overridden = await alter({
      route,
      key,
      state,
      currentVolume,
      index,
      item,
      answer,
    });
    if (overridden) return;
    if (key === "volume_list")
      return answer({ book_id: book, volume_list: state.volumes });
    if (key === "chapter_list" || key === "draft_list") {
      const rows =
        key === "chapter_list"
          ? state.published[currentVolume]
          : [
              { item_id: draftId, title: state.title, volume_id: firstVolume },
              ...state.extras,
            ];
      return answer({
        [key === "chapter_list" ? "item_list" : "draft_list"]: rows.slice(
          index,
          index + 1,
        ),
        total_count: rows.length,
      });
    }
    if (key === "edit_article") {
      state.details++;
      if (item !== draftId) return route.fulfill({ status: 403 });
      return answer({
        title: state.title,
        content: state.content,
        item_id: item,
        book_id: book,
        publish_status: state.status,
        timer_status: 0,
        volume_id: firstVolume,
        volume_data: state.volumes,
        latest_version: state.omitVersion ? undefined : state.version,
      });
    }
    if (key === "cover_article") {
      const form = Object.fromEntries(new URLSearchParams(req.postData()));
      state.post.push(form);
      if (form.item_version !== state.version || state.conflict)
        return answer({}, -8, "版本冲突");
      if (!state.skipSave) {
        state.title = form.title;
        state.content = form.content;
        state.version = String(BigInt(state.version) + 1n);
      }
      return answer({ latest_version: state.version, item_id: draftId });
    }
    return route.fulfill({ status: 500 });
  });
  return { page, state, requests };
}

test("reads every volume and draft page with exact IDs, visible numbers, statuses and Beijing time", async (t) => {
  const { page, state, requests } = await site(t);
  const records = await listChapters(page, origin, book);
  assert.deepEqual(
    records.map((r) => [r.id, r.number, r.title, r.status]),
    [
      ["11", 1, "天", "published"],
      ["12", 2, "山", "scheduled"],
      ["13", null, "番外", "rejected"],
      [draftId, 4, "旧题", "draft"],
      ["15", null, "未编号", "draft"],
    ],
  );
  assert.equal(records[2].volume, "第二卷");
  assert.equal(records[1].scheduledAt, "2028-01-01 08:00");
  assert.equal(state.details, 0);
  const detailed = await listChapters(page, origin, book, {
    includeBody: true,
  });
  assert.equal(detailed.find((r) => r.id === draftId).body, "旧稿&笔记");
  assert.equal(Object.hasOwn(detailed[0], "body"), false);
  assert.ok(
    requests.every(
      ([method, path]) => method === "GET" && !path.includes("/publish/"),
    ),
  );
});

test("dry run is read-only, guarded save updates only the exact existing draft and rerun is idempotent", async (t) => {
  const { page, state, requests } = await site(t);
  const preview = await updateDraft(page, origin, book, chapter, {
    confirm: false,
  });
  assert.deepEqual(preview, {
    status: "preview",
    id: draftId,
    before: { number: 4, title: "旧题", body: "旧稿&笔记" },
    after: chapter,
  });
  assert.equal(state.post.length, 0);
  assert.equal(
    (await updateDraft(page, origin, book, chapter, { confirm: true })).status,
    "updated",
  );
  assert.deepEqual(state.post, [
    {
      aid: "2503",
      app_name: "muye_novel",
      book_id: book,
      item_id: draftId,
      item_version: "9876543210987654323",
      title: "第4章 新题",
      volume_id: firstVolume,
      volume_name: "第一卷",
      content: "<p>新 &lt;诗&gt; &amp; 山</p><p></p><p>第二段</p><p></p>",
    },
  ]);
  assert.equal(
    (await updateDraft(page, origin, book, chapter, { confirm: true })).status,
    "unchanged",
  );
  assert.equal(requests.filter(([verb]) => verb === "POST").length, 1);
});

test("refuses duplicate number across stores, wrong identity and overlapping pagination", async (t) => {
  const { page, state } = await site(t);
  state.published[secondVolume][0].title = "第4章 同号";
  await assert.rejects(
    updateDraft(page, origin, book, chapter, { confirm: true }),
    /唯一/,
  );
  state.published[secondVolume][0].book_id = "1";
  await assert.rejects(listChapters(page, origin, book), /book_id/);
  delete state.published[secondVolume][0].book_id;
  state.published[firstVolume][1].item_id = "11";
  await assert.rejects(listChapters(page, origin, book), /重复/);
  assert.equal(state.post.length, 0);
});

test("fails closed if another editor changes status, content or version before save", async (t) => {
  const { page, state } = await site(t, ({ key, state }) => {
    if (key === "edit_article" && state.details === 1) state.status = 1;
  });
  await assert.rejects(
    updateDraft(page, origin, book, chapter, { confirm: true }),
    /详情状态/,
  );
  state.status = 0;
  state.omitVersion = true;
  await assert.rejects(
    updateDraft(page, origin, book, chapter, { confirm: true }),
    /版本/,
  );
  assert.equal(state.post.length, 0);
  state.omitVersion = false;
  state.conflict = true;
  await assert.rejects(
    updateDraft(page, origin, book, chapter, { confirm: true }),
    /版本冲突/,
  );
  assert.equal(state.title, "第4章 旧题");
  state.conflict = false;
  state.skipSave = true;
  await assert.rejects(
    updateDraft(page, origin, book, chapter, { confirm: true }),
    /保存未确认/,
  );
});

test("rejects rich content for plain text updates and a truncated list", async (t) => {
  let truncated = false;
  const { page, state } = await site(t, async ({ key, index, answer }) => {
    if (truncated && key === "draft_list" && index === 1) {
      await answer({ total_count: 2, draft_list: [] });
      return true;
    }
  });
  state.content = '<p>插图<img src="https://example.invalid/pixel"></p>';
  await assert.rejects(
    updateDraft(page, origin, book, chapter, { confirm: true }),
    /无法完整回读/,
  );
  assert.equal(state.post.length, 0);
  truncated = true;
  await assert.rejects(listChapters(page, origin, book), /分页不完整/);
});

test("a concurrent edit to the same draft between reads never reaches the write endpoint", async (t) => {
  const { page, state } = await site(t, ({ key, state }) => {
    if (key === "edit_article" && state.details === 1) {
      state.content = "<p>并发编辑</p><p></p>";
      state.version = String(BigInt(state.version) + 1n);
    }
  });
  await assert.rejects(
    updateDraft(page, origin, book, chapter, { confirm: true }),
    /保存前发生变化/,
  );
  assert.equal(state.post.length, 0);
});

test("unexpected save response ID is never acknowledged, even if the HTTP request succeeded", async (t) => {
  const { page, requests } = await site(t, async ({ key, answer }) => {
    if (key === "cover_article") {
      await answer({ item_id: "999" });
      return true;
    }
  });
  await assert.rejects(
    updateDraft(page, origin, book, chapter, { confirm: true }),
    /保存未确认.*item_id/,
  );
  assert.equal(requests.filter(([verb]) => verb === "POST").length, 1);
});

test("diff reads a body only for a unique matching number and title, keeping all other catalog rows", async (t) => {
  const { page, state, requests } = await site(t);
  state.extras.push({ item_id: "16", title: "第2章 异卷重号" });
  const rows = await listChapters(page, origin, book, {
    bodyFor: [
      { number: 4, title: "旧题" },
      { number: 2, title: "山" },
      { number: 1, title: "标题不同" },
      { number: 100, title: "仅本地" },
    ],
  });
  assert.equal(rows.length, 6);
  assert.equal(rows.find((r) => r.id === draftId).body, "旧稿&笔记");
  assert.deepEqual(
    requests
      .filter(([, path]) => path.includes("edit_article"))
      .map((r) => r[2]),
    [draftId],
  );
  assert.ok(page.url().includes("&"));
});

test("offline book retains its read-only preview but the disabled edit operation is refused", async (t) => {
  const { page, state } = await site(t, async ({ key, answer, state }) => {
    if (key === "draft_list") {
      await answer({
        book_status: 3,
        total_count: 1,
        draft_list: [{ item_id: draftId, title: state.title }],
      });
      return true;
    }
  });
  assert.equal(
    (await updateDraft(page, origin, book, chapter)).status,
    "preview",
  );
  await assert.rejects(
    updateDraft(page, origin, book, chapter, { confirm: true }),
    /已下架/,
  );
  assert.equal(state.post.length, 0);
});
