import { readCoverFile } from "./book-spec.js";

const tagRows = [
  {
    key: "readingTags",
    row: "#selectRow .select-view",
    label: "阅读标签",
    groups: { category: "主分类", theme: "主题", role: "角色", plot: "情节" },
  },
  {
    key: "contentTags",
    row: "#activitySelectRow .select-view",
    label: "内容标签",
    groups: {
      plot: "情节",
      emotion: "情感",
      character: "人设",
      worldview: "世界观",
    },
  },
];

export async function chooseTags(page, spec) {
  const selected = [];
  for (const { key, row: selector, label, groups } of tagRows) {
    const tags = spec[key];
    const entries = Array.isArray(tags)
      ? tags.map((tag) => [null, tag])
      : Object.entries(tags || {}).flatMap(([key, values]) => {
          if (!Object.hasOwn(groups, key)) throw Error("未知标签组 " + key);
          return [values].flat().map((tag) => [groups[key], tag]);
        });
    if (!entries.length) continue;
    const row = page.locator(selector);
    await row.click();
    const modal = page.locator(".arco-modal:visible").filter({
      has: page.locator(".arco-modal-title").getByText(label, { exact: true }),
    });
    const choices = [];
    const counts = new Map();
    for (const [group, tag] of entries) {
      const scope = group
        ? modal.locator(".category-choose-section").filter({
            has: page
              .locator(".category-choose-section-title")
              .and(page.getByText(group, { exact: true })),
          })
        : modal;
      const choice = scope.locator(".category-choose-item").filter({
        has: page.getByText(tag, { exact: true }),
      });
      await choice.waitFor().catch(() => {
        throw Error(
          label + "找不到唯一选项 " + [group, tag].filter(Boolean).join(" / "),
        );
      });
      if (!(await choice.evaluate((el) => el.classList.contains("active"))))
        await choice.click();
      choices.push([choice, tag]);
      counts.set(tag, (counts.get(tag) || 0) + 1);
    }
    selected.push([row, counts]);
    for (const [choice, tag] of choices)
      if (!(await choice.evaluate((el) => el.classList.contains("active"))))
        throw Error(label + "选中状态不符 " + tag);
    await modal.getByRole("button", { name: "确认", exact: true }).click();
    await modal.waitFor({ state: "hidden" });
  }
  return async () => {
    for (const [row, counts] of selected) {
      for (const [tag, count] of counts) {
        const displayed = row
          .getByText(tag, { exact: true })
          .filter({ visible: true });
        if ((await displayed.count()) < count)
          throw Error("标签回读不符 " + tag);
      }
    }
  };
}

const coverSelector = ".cover-image > img[alt=cover]";
export async function chooseCover(page, path) {
  const file = await readCoverFile(path);
  const before = await page
    .locator(coverSelector)
    .evaluateAll(([img]) => img?.src || "");
  await page.getByRole("button", { name: "选择封面", exact: true }).click();
  const panel = page.locator(".ai-cover-enter:visible, .cover-modal:visible");
  await panel.waitFor();
  const localTab = panel.getByText("本地上传", { exact: true });
  if (await localTab.isVisible()) await localTab.click();
  const local = panel.locator(".ai-cover-local:visible");
  const cropRequired = await local.isVisible();
  const scope = cropRequired
    ? local
    : panel.locator(".cover-modal-upload:visible");
  await scope.locator("input[type=file]").setInputFiles(file);
  if (cropRequired)
    await local.getByRole("button", { name: "确认上传", exact: true }).click();
  await (cropRequired ? local : panel)
    .getByRole("button", { name: "确定", exact: true })
    .click();
  const preview = await page.waitForFunction(
    ({ selector, before }) => {
      const img = document.querySelector(selector);
      return (
        img?.complete && img.naturalWidth > 0 && img.src !== before && img.src
      );
    },
    { selector: coverSelector, before },
  );
  const expected = await preview.jsonValue();
  await preview.dispose();
  return async () => {
    if (
      (await page.locator(coverSelector).evaluate((img) => img.src)) !==
      expected
    )
      throw Error("封面回读不符");
  };
}

export function fields(page) {
  const placeholder = (name) => page.getByPlaceholder(name, { exact: true });
  return {
    title: placeholder("请输入作品名称"),
    protagonist: placeholder("请输入主角名1"),
    protagonist2: placeholder("请输入主角名2"),
    synopsis: page.locator("textarea:visible"),
  };
}
