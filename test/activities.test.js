import test from "node:test";
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { setActivity } from "../src/activities.js";

test("activity selection honours the named event and can clear a platform default", async (t) => {
  const browser = await chromium.launch();
  t.after(() => browser.close());
  const page = await browser.newPage();
  const card = (title, selected) => `<div class="essay-activity-item">
    <span class="essay-activity-item-info-link-name">${title}</span>
    <span class="essay-activity-item-radio" onclick="this.firstChild.className=this.firstChild.className.endsWith('-selected')?'essay-activity-item-radio-icon-unselect':'essay-activity-item-radio-icon-selected'"><i class="essay-activity-item-radio-icon-${selected ? "selected" : "unselect"}"></i>选择</span>
  </div>`;
  await page.setContent(
    '<div class="create-activity">' +
      card("新春", true) +
      card("新春悬疑", false) +
      "</div>",
  );
  await (
    await setActivity(page)
  )();
  assert.equal(
    await page.locator(".essay-activity-item-radio-icon-selected").count(),
    0,
  );
  const verify = await setActivity(page, "新春悬疑");
  await verify();
  await page.locator(".essay-activity-item-radio").last().click();
  await assert.rejects(verify(), /征文活动/);
  await assert.rejects(setActivity(page, "未知活动"), /征文活动/);
});
