import assert from "node:assert/strict";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import sharp from "sharp";
import { loadBookSpec, readCoverFile } from "../src/book-spec.js";

const minimal = { title: "【钟楼】：A1，谜！？", "contract-mode": "serial" };
const synopsis = "这是一句话".repeat(10);

async function folder(t) {
  const path = await mkdtemp(join(tmpdir(), "book-spec-"));
  t.after(() => rm(path, { recursive: true, force: true }));
  return path;
}

async function specFile(dir, value) {
  const path = join(dir, "资料.json");
  await writeFile(path, JSON.stringify(value));
  return path;
}

function image(width, height) {
  return sharp({ create: { width, height, channels: 3, background: "red" } });
}

test("minimal create keeps omitted fields absent and accepts both modes", async () => {
  for (const contractMode of ["serial", "completed"]) {
    const spec = await loadBookSpec(
      { ...minimal, "contract-mode": contractMode },
      "create",
    );
    assert.deepEqual(spec, { title: minimal.title, contractMode });
  }
});

test("checks official title, mode, channel, synopsis and protagonist rules", async () => {
  for (const invalid of ["", "书".repeat(16), " A", "A\n", "章/节", "书：🙂"]) {
    await assert.rejects(
      loadBookSpec({ ...minimal, title: invalid }, "create"),
      /title/,
    );
  }
  for (const [key, value, message] of [
    ["contract-mode", undefined, /contract-mode/],
    ["channel", "other", /channel/],
    ["activity", " ", /activity/],
    ["protagonist", "主".repeat(6), /protagonist/],
    ["synopsis", "字".repeat(49) + "\n", /synopsis/],
    ["synopsis", "字".repeat(501), /synopsis/],
  ]) {
    await assert.rejects(
      loadBookSpec({ ...minimal, [key]: value }, "create"),
      message,
    );
  }
  await assert.rejects(
    loadBookSpec({ protagonist: "楚", protagonist2: "楚 " }, "update"),
    /不同/,
  );
  assert.deepEqual(await loadBookSpec({ synopsis }, "update"), { synopsis });
});

test("accepts grouped tags, legacy CSV, and disjoint file/flag input", async (t) => {
  const dir = await folder(t);
  const readingTags = {
    category: "悬疑",
    plot: ["推理"],
    role: ["记者"],
    theme: ["探案"],
  };
  const contentTags = {
    plot: ["冒险"],
    emotion: ["温馨"],
    worldview: ["未来"],
    character: ["勇敢"],
  };
  const file = await specFile(dir, {
    activity: "秋季征文",
    readingTags,
    contentTags,
  });
  assert.deepEqual(await loadBookSpec({ file, ...minimal }, "create"), {
    activity: "秋季征文",
    readingTags,
    contentTags,
    title: minimal.title,
    contractMode: "serial",
  });
  const spec = await loadBookSpec(
    { ...minimal, "reading-tags": "悬疑， 推理", "content-tags": "记者" },
    "create",
  );
  assert.deepEqual(spec.readingTags, ["悬疑", "推理"]);
  assert.deepEqual(spec.contentTags, ["记者"]);
});

test("rejects unknown, conflicting, blank, and excessive tag fields", async (t) => {
  const dir = await folder(t);
  for (const [obj, pattern] of [
    [{ title: minimal.title }, /重复指定/],
    [{ contract_mode: "serial" }, /不支持/],
    [{ readingTags: { theme: ["探案"] } }, /category/],
    [{ readingTags: { category: "悬疑", role: ["甲", "乙", "丙"] } }, /最多/],
    [{ readingTags: { category: "悬疑", other: [] } }, /未知/],
    [{ contentTags: { worldview: ["现代", "古代"] } }, /最多/],
    [{ contentTags: { emotion: ["温馨", "温馨"] } }, /重复/],
    [{ contentTags: { plot: "冒险" } }, /数组/],
    [{ contentTags: {} }, /至少/],
    [{ readingTags: ["悬疑", " "] }, /非空/],
    [[], /JSON 对象/],
  ]) {
    const file = await specFile(dir, obj);
    await assert.rejects(loadBookSpec({ ...minimal, file }, "create"), pattern);
  }
  await assert.rejects(
    loadBookSpec({ ...minimal, other: "x" }, "create"),
    /未知/,
  );
  await assert.rejects(
    loadBookSpec({ ...minimal, "content-tags": "甲," }, "create"),
    /非空/,
  );
});

test("update accepts a single explicit field and rejects unsupported fields from files", async (t) => {
  const dir = await folder(t);
  assert.deepEqual(await loadBookSpec({ protagonist2: "乙" }, "update"), {
    protagonist2: "乙",
  });
  await assert.rejects(loadBookSpec({}, "update"), /指定/);
  await assert.rejects(loadBookSpec({ synopsis: "" }, "update"), /非空/);
  for (const key of [
    "title",
    "channel",
    "contractMode",
    "activity",
    "__proto__",
  ]) {
    const file = await specFile(dir, { [key]: "value" });
    await assert.rejects(loadBookSpec({ file }, "update"), /不支持/);
  }
});

test("resolves cover relative to its source and returns genuine decoded upload bytes", async (t) => {
  const dir = await folder(t);
  for (const format of ["jpeg", "png"]) {
    const filename = "封面." + format;
    const path = join(dir, filename);
    const bytes = await image(600, 800).toFormat(format).toBuffer();
    await writeFile(path, bytes);
    const file = await specFile(dir, { cover: filename });
    assert.deepEqual(await loadBookSpec({ file }, "update"), { cover: path });
    assert.deepEqual(await readCoverFile(path), {
      name: filename,
      mimeType: "image/" + format,
      buffer: bytes,
    });
  }
});

test("rejects size, dimensions, renamed text, and plausible headers with truncated image data", async (t) => {
  const path = join(await folder(t), "cover.png");
  const jpeg = await image(600, 800).jpeg().toBuffer();
  const png = await image(600, 800).png().toBuffer();
  for (const [bytes, pattern] of [
    [Buffer.alloc(5 * 1024 * 1024 + 1), /5 MiB/],
    [await image(800, 600).png().toBuffer(), /600×800/],
    [Buffer.from("placeholder"), /JPEG/],
    [jpeg.subarray(0, Math.floor(jpeg.length / 2)), /解码|损坏/],
    [png.subarray(0, Math.floor(png.length / 2)), /解码|损坏/],
  ]) {
    await writeFile(path, bytes);
    await assert.rejects(loadBookSpec({ cover: path }, "update"), pattern);
  }
});

test("pure field flags preserve all tag groups and share JSON validation", async (t) => {
  const fields = {
    ...minimal,
    "reading-category": ["女频悬疑"],
    "reading-theme": ["悬疑，古代"],
    "reading-role": ["记者", "医生"],
    "reading-plot": ["破案"],
    "content-plot": ["推理"],
    "content-emotion": ["救赎"],
    "content-character": ["记者"],
    "content-worldview": ["现代"],
  };
  const spec = await loadBookSpec(fields, "create");
  assert.deepEqual(spec.readingTags, {
    category: "女频悬疑",
    theme: ["悬疑", "古代"],
    role: ["记者", "医生"],
    plot: ["破案"],
  });
  assert.deepEqual(spec.contentTags, {
    plot: ["推理"],
    emotion: ["救赎"],
    character: ["记者"],
    worldview: ["现代"],
  });
  await assert.rejects(
    loadBookSpec({ ...fields, "reading-tags": "悬疑" }, "create"),
    /readingTags/,
  );
  await assert.rejects(
    loadBookSpec({ ...fields, "reading-category": ["甲", "乙"] }, "create"),
    /reading-category/,
  );
  await assert.rejects(
    loadBookSpec({ ...fields, "content-worldview": ["甲,乙"] }, "create"),
    /最多/,
  );
  const dir = await folder(t);
  const file = await specFile(dir, { contentTags: { plot: ["推理"] } });
  await assert.rejects(
    loadBookSpec({ ...fields, file }, "create"),
    /contentTags/,
  );
});

test("offline preview checks code existence, field, group and channel in grouped and flat tags", async (t) => {
  const dir = await folder(t);
  const invalid = [
    { contentTags: ["ct-plot-999"] },
    { readingTags: ["fr-category-999"] },
    { readingTags: { category: "fr-theme-013" } },
    { contentTags: { emotion: ["ct-plot-118"] } },
    { readingTags: ["ct-plot-118"] },
    { contentTags: ["fr-category-001"] },
    { readingTags: ["fr-theme-013", "mr-category-001"] },
    { readingTags: { category: "fr-category-001", theme: ["mr-theme-001"] } },
    { readingTags: ["fr-unknown-x0123456789abcdef"] },
    { readingTags: ["fr-theme-x01234"] },
    { readingTags: ["fr-theme-x0123456789abcdeg"] },
    { activity: "act-1234" },
    { activity: "ct-plot-118" },
    { readingTags: ["act-0123456789abcdef"] },
  ];
  for (const fields of invalid) {
    const file = await specFile(dir, fields);
    await assert.rejects(
      loadBookSpec({ ...minimal, file }, "create"),
      /代号|频道/,
    );
  }
  for (const value of ["fr-category-001", "fr-category-x0123456789abcdef"]) {
    await assert.rejects(
      loadBookSpec(
        { ...minimal, channel: "male", "reading-category": value },
        "create",
      ),
      /频道/,
    );
  }
  await assert.rejects(
    loadBookSpec({ "reading-tags": "fr-role-017,mr-category-001" }, "update"),
    /频道/,
  );
});

test("accepts scoped live codes and legacy names with no implicit channel change", async () => {
  const spec = await loadBookSpec(
    {
      ...minimal,
      channel: "female",
      activity: "act-0123456789abcdef",
      "reading-tags": "fr-category-001,fr-theme-x0123456789abcdef,旧名称",
      "content-plot": ["ct-plot-118", "ct-plot-x0123456789abcdef"],
    },
    "create",
  );
  assert.deepEqual(spec.readingTags, [
    "fr-category-001",
    "fr-theme-x0123456789abcdef",
    "旧名称",
  ]);
  assert.deepEqual(spec.contentTags.plot, [
    "ct-plot-118",
    "ct-plot-x0123456789abcdef",
  ]);
  assert.deepEqual(
    await loadBookSpec({ "reading-role": ["mr-role-001"] }, "update"),
    {
      readingTags: { role: ["mr-role-001"] },
    },
  );
});
