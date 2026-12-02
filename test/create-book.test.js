import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import sharp from "sharp";
import { chromium } from "playwright";
import { createBook, updateBook } from "../src/create-book.js";

const origin = "http://fixture.localhost";
const spec = {
  title: "深海",
  contractMode: "completed",
  channel: "female",
  protagonist: "余音",
  protagonist2: "白泽",
  synopsis: "在海底发现来信。",
  readingTags: ["悬疑"],
  contentTags: ["海洋"],
};
const rows = [
  ["selectRow", "阅读标签", "悬疑"],
  ["activitySelectRow", "内容标签", "海洋"],
];

function form() {
  return `<input placeholder="请输入作品名称"><input placeholder="请输入主角名1"><input placeholder="请输入主角名2"><textarea></textarea>
    <label><input type="radio" name="signPattern" value="0" checked>连载模式</label><label><input type="radio" name="signPattern" value="1">完本模式</label>
    <label><input type="radio" name="pindao">男频</label><label><input type="radio" name="pindao">女频</label>
    ${rows
      .map(
        ([
          id,
          label,
          tag,
        ]) => `<div id="${id}"><button class="select-view" onclick="this.parentElement.nextElementSibling.hidden=false">请选择</button></div>
      <div class="arco-modal" hidden><h2 class="arco-modal-title">${label}</h2><button class="category-choose-item" onclick="this.classList.add('active')"><span>${tag}</span></button>
      <button onclick="this.parentElement.hidden=true;this.parentElement.previousElementSibling.firstElementChild.innerHTML='<span>${tag}</span>'">确认</button></div>`,
      )
      .join("")}
    <button onclick="fetch('/api/author/book/create/v0/',{method:'POST'})">立即创建</button>`;
}
test("verified book form and exact creation receipt", async (t) => {
  const browser = await chromium.launch({
    channel: process.env.FANQIE_BROWSER_CHANNEL,
  });
  t.after(() => browser.close());
  for (const scenario of [
    "success",
    "missing id",
    "platform error",
    "changed field",
    "changed mode",
    "redirect",
  ]) {
    await t.test(scenario, async (t) => {
      const page = await browser.newPage();
      t.after(() => page.close());
      page.setDefaultTimeout(2000);
      const calls = [];
      await page.route(origin + "/**", async (route) => {
        const path = new URL(route.request().url()).pathname;
        if (path === "/main/writer/create" && scenario === "redirect")
          return route.fulfill({
            contentType: "text/html",
            body: "<script>history.replaceState(null, '', '/login')</script>",
          });
        if (path === "/api/author/book/create/v0/") {
          calls.push(route.request().method());
          return route.fulfill({
            contentType: "application/json",
            body:
              scenario === "missing id"
                ? '{"data":{}}'
                : scenario === "platform error"
                  ? '{"code":1,"data":{"book_id":"42"}}'
                  : '{"code":0,"data":{"book_id":7288888888888888889}}',
          });
        }
        const html =
          form() +
          (scenario === "changed field"
            ? "<script>document.querySelector('textarea').oninput=()=>document.querySelector('input').value='别的作品'</script>"
            : scenario === "changed mode"
              ? '<script>document.querySelector("textarea").oninput=()=>document.querySelector("input[name=signPattern]").click()</script>'
              : "");
        await route.fulfill({
          contentType: "text/html; charset=utf-8",
          body: html,
        });
      });
      if (scenario === "success")
        assert.deepEqual(await createBook(page, origin, spec), {
          id: "7288888888888888889",
          title: spec.title,
        });
      else
        await assert.rejects(
          createBook(page, origin, spec),
          /未确认|回读不符|地址不符/,
        );
      assert.deepEqual(
        calls,
        ["changed field", "changed mode", "redirect"].includes(scenario)
          ? []
          : ["POST"],
      );
    });
  }
});

test("grouped tags are checked within the named platform group", async (t) => {
  const browser = await chromium.launch({
    channel: process.env.FANQIE_BROWSER_CHANNEL,
  });
  t.after(() => browser.close());
  for (const group of ["category", "plot"]) {
    const page = await browser.newPage();
    page.setDefaultTimeout(1000);
    const html = form()
      .replaceAll(
        '<button class="category-choose-item"',
        '<div class="category-choose-section"><span class="category-choose-section-title">主分类</span><button class="category-choose-item"',
      )
      .replaceAll(
        "</span></button>\n      <button",
        "</span></button></div>\n      <button",
      );
    let calls = 0;
    await page.route(origin + "/**", (route) => {
      if (route.request().method() === "POST") {
        calls++;
        return route.fulfill({ json: { code: 0, data: { book_id: "42" } } });
      }
      return route.fulfill({
        contentType: "text/html; charset=utf-8",
        body: html,
      });
    });
    const create = createBook(page, origin, {
      ...spec,
      readingTags: { [group]: ["悬疑"] },
      contentTags: [],
    });
    if (group === "plot") await assert.rejects(create, /情节.*悬疑/);
    else assert.equal((await create).id, "42");
    assert.equal(calls, group === "plot" ? 0 : 1);
    await page.close();
  }
});

test("partial updates, book-bound receipts, and cover confirmation", async (t) => {
  const browser = await chromium.launch({
    channel: process.env.FANQIE_BROWSER_CHANNEL,
  });
  t.after(() => browser.close());
  const dir = await mkdtemp(join(tmpdir(), "fanqie-cover-test-"));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const cover = join(dir, "cover.png");
  await sharp({
    create: { width: 600, height: 800, channels: 3, background: "orange" },
  })
    .png()
    .toFile(cover);
  const id = "7288888888888888889";
  for (const scenario of [
    "text",
    "unchanged",
    "wrong request",
    "wrong response",
    "lost response",
    "changed tag",
    "cover",
    "crop",
    "missing preview",
  ]) {
    await t.test(scenario, async (t) => {
      const page = await browser.newPage();
      t.after(() => page.close());
      page.setDefaultTimeout(1500);
      const calls = [];
      const isCover = ["cover", "crop", "missing preview"].includes(scenario);
      let changed = {
        synopsis: scenario === "unchanged" ? "原简介" : "新简介",
      };
      if (isCover) changed = { cover };
      const isCrop = scenario === "crop";
      const html = `<button onclick="editor.hidden=false">修改</button>
        <div id=editor hidden><input placeholder="请输入作品名称" value="书名"><input placeholder="请输入主角名1" value="原主角"><textarea>原简介</textarea>
        <div id="selectRow"><span class="select-view">悬疑</span></div>
        <div class="cover-image"><img alt="cover"></div>
        <button onclick="panel.hidden=false">选择封面</button>
        <div hidden id=panel class="${isCrop ? "ai-cover-enter" : "cover-modal arco-modal"}"><div class="${isCrop ? "ai-cover-local" : "cover-modal-upload"}">
          <input id=file type=file onchange="${isCrop ? "crop.hidden=false" : ""}">
          ${isCrop ? '<button id=crop hidden onclick="confirmCover.disabled=false">确认上传</button>' : ""}
          <button id=confirmCover ${isCrop ? "disabled" : ""} onclick="panel.hidden=true;${scenario === "missing preview" ? "" : "document.querySelector('img').src=window.URL.createObjectURL(file.files[0])"}">确定</button>
        </div></div>
        <button onclick="fetch('/api/author/book/modify_book/v0/',{method:'POST',body:JSON.stringify({book_id:'${scenario === "wrong request" ? "41" : id}', content:document.querySelector('textarea').value, name:document.querySelector('input').value, tag:document.querySelector('.select-view').textContent, file:file.files[0]?.name})})">立即修改</button>
        </div>${scenario === "changed tag" ? "<script>document.querySelector('textarea').oninput=()=>document.querySelector('.select-view').textContent='玄幻'</script>" : ""}`;
      await page.route(origin + "/**", (route) => {
        if (route.request().method() === "POST") {
          calls.push(JSON.parse(route.request().postData()));
          if (scenario === "lost response") return route.abort();
          return route.fulfill({
            json: {
              code: 0,
              data: { book_id: scenario === "wrong response" ? "43" : id },
            },
          });
        }
        return route.fulfill({
          contentType: "text/html; charset=utf-8",
          body: html,
        });
      });
      const result = updateBook(page, origin, id, changed);
      if (
        ["wrong request", "wrong response", "lost response"].includes(scenario)
      )
        await assert.rejects(result, /修改结果未确认/);
      else if (scenario === "changed tag")
        await assert.rejects(result, /标签回读不符/);
      else if (scenario === "missing preview")
        await assert.rejects(result, /timeout/i);
      else assert.equal((await result).id, id);
      assert.equal(
        calls.length,
        ["unchanged", "missing preview", "changed tag"].includes(scenario)
          ? 0
          : 1,
      );
      if (calls.length) {
        assert.equal(calls[0].name, "书名");
        assert.equal(calls[0].tag, "悬疑");
        assert.equal(calls[0].content, isCover ? "原简介" : "新简介");
        if (isCover) assert.equal(calls[0].file, "cover.png");
      }
    });
  }
});

test("completed-only form requires explicitly requested completed mode", async (t) => {
  const browser = await chromium.launch({
    channel: process.env.FANQIE_BROWSER_CHANNEL,
  });
  t.after(() => browser.close());
  for (const [mode, formError] of [
    ["serial", false],
    ["completed", false],
    ["completed", true],
  ]) {
    const page = await browser.newPage();
    page.setDefaultTimeout(2000);
    let calls = 0;
    const html = form().replace(
      /<label><input type="radio" name="signPattern".*?<\/label><label>.*?<\/label>/,
      '<div class="input-hint text-form-item"><div>签约模式</div><div class="edit-name">完本模式</div></div>',
    );
    await page.route(origin + "/**", (route) => {
      if (route.request().method() === "POST") {
        calls++;
        return route.fulfill({ json: { code: 0, data: { book_id: "66" } } });
      }
      return route.fulfill({
        contentType: "text/html; charset=utf-8",
        body: formError
          ? html.replace(
              "fetch('/api/author/book/create/v0/',{method:'POST'})",
              "this.insertAdjacentHTML('afterend','<p class=arco-message-info>请选择频道</p>')",
            )
          : html,
      });
    });
    const result = createBook(page, origin, {
      contractMode: mode,
      title: "书名",
    });
    if (mode === "serial") await assert.rejects(result, /指定模式不符/);
    else if (formError) await assert.rejects(result, /平台提示：请选择频道/);
    else assert.equal((await result).id, "66");
    assert.equal(calls, mode === "completed" && !formError ? 1 : 0);
    await page.close();
  }
});
