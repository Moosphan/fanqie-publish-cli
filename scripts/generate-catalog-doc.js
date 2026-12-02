import { writeFile } from "node:fs/promises";
import { tagRows, groupOptions } from "../src/catalog-codes.js";
import { groupedTagFlags } from "../src/book-spec.js";

const sections = [
  { title: "女频", channel: "female", field: "readingTags" },
  { title: "男频", channel: "male", field: "readingTags" },
  { title: "共用内容", channel: "female", field: "contentTags" },
];
const index = [];
const tables = [];
for (const { title, channel, field } of sections) {
  const { groups } = tagRows.find((row) => row.key === field);
  const links = [];
  for (const [flag, [key, group]] of Object.entries(groupedTagFlags)) {
    if (key !== field) continue;
    const options = groupOptions(channel, key, group);
    const heading = title + groups[group];
    links.push(`[${groups[group]}（${options.length}）](#${heading})`);
    tables.push(
      "## " + heading,
      "",
      `命令行参数 \`--${flag}\`，JSON 字段 \`${key}.${group}\`。`,
      "",
      "| 中文名称 | CLI 代号 |",
      "| --- | --- |",
      ...options.map(
        ({ code, name }) => `| ${name.replaceAll("|", "\\|")} | \`${code}\` |`,
      ),
      "",
    );
  }
  index.push(`| ${title} | ${links.join(" · ")} |`);
}

const lines = [
  "# 作品分类与标签代号对照表",
  "",
  "先选频道，再在对应分组中按中文名查代号。女频用 `--channel female`，男频用 `--channel male`。两个频道共用内容标签。同一个名称出现在不同分组时，请复制目标分组下的代号。",
  "",
  "| 适用范围 | 分组（条目数） |",
  "| --- | --- |",
  ...index,
  "",
  "例如，创建女频悬疑作品时填写主分类和主题。已有女频作品也可以单独替换主题组。以下命令均为离线预览。",
  "",
  "```sh",
  "fanqie-publish-cli books create --title 钟楼来信 --contract-mode completed --channel female --reading-category fr-category-001 --reading-theme fr-theme-013",
  "fanqie-publish-cli books update --book 123 --reading-theme fr-theme-002",
  "```",
  "",
  "本表随 CLI 发布。平台新增选项、账号可参加的征文活动及其代号，可在登录后用 `fanqie-publish-cli books options --channel female --category fr-category-001` 实时查询。更新时可编辑的分类由作品当前状态决定。",
  "",
  ...tables,
  "<!-- 维护：修改内置字典后运行 npm run docs:catalog 重新生成此页。 -->",
  "",
];

await writeFile(
  new URL("../docs/catalog.md", import.meta.url),
  lines.join("\n"),
);
