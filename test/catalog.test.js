import assert from "node:assert/strict";
import test from "node:test";
import { chromium } from "playwright";
import { options, offlineOptions } from "../src/catalog.js";
import { activityCode } from "../src/catalog-codes.js";
import { createBook, updateBook } from "../src/create-book.js";
import { loadBookSpec } from "../src/book-spec.js";
import { startMock } from "./mock-site.js";

test("persistent catalog codes are unique across all channel and group dictionaries", () => {
  const female = offlineOptions("female", { category: "fr-category-001" });
  const male = offlineOptions("male");
  assert.deepEqual(female.readingTags.category[0], {
    code: "fr-category-001",
    name: "女频悬疑",
  });
  assert.equal(female.category, "fr-category-001");
  assert.equal(female.activities, null);
  assert.deepEqual(female.contentTags, male.contentTags);
  const all = [female.readingTags, male.readingTags, male.contentTags].flatMap(
    (tags) => Object.values(tags).flat(),
  );
  assert.equal(all.length, 692);
  assert.equal(new Set(all.map((option) => option.code)).size, all.length);
  assert.throws(
    () => offlineOptions("male", { category: "fr-category-001" }),
    /主分类/,
  );
  assert.throws(() => offlineOptions("other"), /channel/);
});

test("read-only live options, scoped creation and verified classification patch", async (t) => {
  const site = await startMock();
  t.after(() => site.close());
  const browser = await chromium.launch({
    channel: process.env.FANQIE_BROWSER_CHANNEL,
  });
  t.after(() => browser.close());
  const page = await browser.newPage();
  page.setDefaultTimeout(2200);
  let writes = 0;
  page.on("request", (request) => {
    if (request.method() === "POST") writes++;
  });
  // Account-specific activity only appears after the matching main category is chosen.
  await page.route("**/main/writer/create", async (route) => {
    const response = await route.fetch();
    await route.fulfill({
      response,
      body:
        (await response.text()) +
        `
      <div hidden id="campaign" class="create-activity"><div class="essay-activity-item">
      <span class="essay-activity-item-info-link-name">女频征文</span><button class="essay-activity-item-radio"
      onclick="this.firstElementChild.className='essay-activity-item-radio-icon-selected'"><i class="essay-activity-item-radio-icon-unselect"></i></button></div></div>
      <script>
      const original=confirmTags;
      confirmTags=function(modal){original(modal);campaign.hidden=!document.querySelector('#selectRow').textContent.includes('女频悬疑')};
      fetch('/essay_activity_list').then(r=>r.json())
      </script>`,
    });
  });
  await page.route("**/essay_activity_list", (route) =>
    route.fulfill({ json: { code: 0, data: { activity_list: [] } } }),
  );
  const bare = await options(page, site.origin, "female");
  assert.deepEqual(bare.activities, []);
  const live = await options(page, site.origin, "female", {
    category: "fr-category-001",
  });
  assert.equal(writes, 0);
  assert.deepEqual(
    live.contractModes.map((mode) => mode.code),
    ["serial", "completed"],
  );
  assert.deepEqual(live.activities, [
    { code: activityCode("女频征文"), name: "女频征文" },
  ]);
  const theme = live.readingTags.theme[0].code;
  const otherTheme = live.readingTags.theme[1].code;
  assert.match(otherTheme, /^fr-theme-x/);
  const created = await createBook(page, site.origin, {
    title: "深海",
    contractMode: "completed",
    channel: "female",
    activity: live.activities[0].code,
    readingTags: {
      category: "fr-category-001",
      theme: [theme],
      role: ["fr-role-017"],
    },
    contentTags: { plot: ["ct-plot-118"] },
  });
  const before = site.metadata.get(created.id);
  const patch = await loadBookSpec({ "reading-theme": otherTheme }, "update");
  await updateBook(page, site.origin, created.id, patch);
  const after = site.metadata.get(created.id);
  assert.deepEqual(after.readingTags, {
    ...before.readingTags,
    theme: ["都市"],
  });
  assert.deepEqual(after.contentTags, before.contentTags);
  await updateBook(page, site.origin, created.id, patch);
  assert.equal(site.updateCount, 1);
  for (const invalid of [
    { readingTags: { category: "mr-category-001" } },
    { contentTags: { plot: [theme] } },
    { readingTags: { theme: [otherTheme, "都市"] } },
  ])
    await assert.rejects(
      updateBook(page, site.origin, created.id, invalid),
      /找不到唯一|重复/,
    );
  await updateBook(page, site.origin, created.id, {
    readingTags: { theme: [] },
  });
  assert.deepEqual(site.metadata.get(created.id).readingTags, {
    ...before.readingTags,
    theme: [],
  });
  await page.route("**/main/writer/book-info/**", async (route) => {
    const response = await route.fetch();
    await route.fulfill({
      response,
      body: (await response.text()).replaceAll(
        'class="select-view"',
        'class="cate-wrap-tag"',
      ),
    });
  });
  await assert.rejects(
    updateBook(page, site.origin, created.id, patch),
    /不可编辑/,
  );
  assert.equal(site.updateCount, 2);
});
