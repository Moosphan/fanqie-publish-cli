![fanqie-publish-cli · 番茄小说章节发布工具](docs/banner.jpg)

# fanqie-publish-cli

在终端管理番茄作家账号下的长篇作品。用命令行参数或 JSON 文件准备建书资料，用本地稿件生成发布计划，核对后再提交到作家后台。支持交互式浏览器登录，无需安装 Chrome 扩展。

## 安装与试用

需要 Node.js 22+ 和 npm。以下命令从源码安装工具，在终端直接预览建书资料。

```sh
git clone https://github.com/Moosphan/fanqie-publish-cli.git
cd fanqie-publish-cli
npm ci
npm link
npx playwright install chromium
fanqie-publish-cli books create --title 钟楼来信 --contract-mode completed
```

也可以从 [GitHub Releases](https://github.com/Moosphan/fanqie-publish-cli/releases) 下载安装包，用 `npm install -g ./fanqie-publish-cli-0.4.0.tgz` 安装。使用本机 Chrome 时可设置 `FANQIE_BROWSER_CHANNEL=chrome`。

## 功能与命令

| 用途 | 命令示例 |
| --- | --- |
| 登录与列书 | `fanqie-publish-cli login`、`fanqie-publish-cli books list --json` |
| 创建长篇 | `fanqie-publish-cli books create --title 钟楼来信 --contract-mode completed` |
| 补封面、简介或主角 | `fanqie-publish-cli books update --book BOOK_ID --cover ./封面.jpg` |
| 导入稿件并规划章节 | `fanqie-publish-cli plan examples/chapters --book BOOK_ID --mode draft --out serial.job.json` |
| 执行或续跑 | `fanqie-publish-cli run serial.job.json --confirm` |
| 查报告、导出 CSV | `fanqie-publish-cli report serial.job.json --json`、`fanqie-publish-cli report serial.job.json --format csv > report.csv` |
| 记录人工核对结果 | `fanqie-publish-cli resolve serial.job.json --chapter 2 --as done` |
| 查参数与版本 | `fanqie-publish-cli --help`、`fanqie-publish-cli --version` |

### 直接传字段

以下两条命令都可离线预览。提交时先登录，用自己的书号替换示例书号 `123`，在原命令末尾加 `--confirm`。

```sh
fanqie-publish-cli books create --title 钟楼来信 --contract-mode completed \
  --channel female --protagonist 陈音 --reading-category 女频悬疑 \
  --reading-theme 悬疑 --content-plot 推理

fanqie-publish-cli books update --book 123 --protagonist2 林舟
```

建书可追加 `--cover ./封面.jpg`、`--synopsis '作品简介'` 或 `--activity '活动全名'`。补录支持封面、简介、第一主角和第二主角，可以一次传多项。阅读标签的四组参数是 `--reading-category`、`--reading-theme`、`--reading-role`、`--reading-plot`；内容标签对应 `--content-plot`、`--content-emotion`、`--content-character`、`--content-worldview`。主分类只选一个；其他分组支持逗号分隔或重复传参，如 `--reading-theme 悬疑 --reading-theme 古代`。

### 用 JSON 复用资料

需要保存或复用同一套资料时，可以选择 JSON 文件。全局安装后，在任意目录运行以下命令即可拿到模板并离线预览：

```sh
fanqie-publish-cli books create --example > book.json
fanqie-publish-cli books create --file book.json --json

fanqie-publish-cli books update --example > patch.json
fanqie-publish-cli books update --book 123 --file patch.json --json
```

最简建书文件是 `{"title":"钟楼来信","contractMode":"completed"}`。只改第二主角的文件是 `{"protagonist2":"林舟"}`。示例书号 `123` 用于预览，提交时换成自己的书号。

章节任务文件由 `plan --out serial.job.json` 自动生成，供 `run`、`report` 和 `resolve` 读取。`--json` 让命令以 JSON 打印结果。每个字段的类型、必填条件、分组标签写法及各命令返回示例见 [JSON 格式手册](docs/json.md)，也可在终端运行 `fanqie-publish-cli help json`。

### 登录与切换账号

运行 `login`，在番茄登录页扫码或输入验证码。登录后运行 `books list` 获取作品 ID。没有作品的账号也可登录。单账号默认复用 `~/.fanqie-publish-cli`；多账号可在 macOS / Linux 终端为每位作者选择独立目录。

```sh
export FANQIE_HOME="$HOME/.fanqie-accounts/author-a"
fanqie-publish-cli login
export FANQIE_HOME="$HOME/.fanqie-accounts/author-b"
fanqie-publish-cli login
```

切回时重新设置对应的 `FANQIE_HOME`；执行 `unset FANQIE_HOME` 可切回默认目录。任务首次执行后绑定账号目录。已登录的会话可用 `--headless` 运行。

### 建书与资料补录

```sh
# 先核对资料、封面与签约模式
fanqie-publish-cli books create --file examples/book.json --cover ./封面.jpg

# 确认后提交，成功时返回作品 ID
fanqie-publish-cli books create --file examples/book.json --cover ./封面.jpg --confirm

# 已有作品只补本次提供的字段。可用 --file patch.json 批量补录
fanqie-publish-cli books update --book BOOK_ID --protagonist2 林舟 --confirm
```

| 资料文件字段 | 填写方式 |
| --- | --- |
| `title`、`contractMode` | 建书时指定。书名最多 15 字；签约模式为 `serial`（连载）或 `completed`（完本）。后台会按账号开放选项，建书后锁定模式。可用 `--title`、`--contract-mode` 单独传入。 |
| `channel`、`protagonist`、`protagonist2`、`synopsis` | 频道为 `male` 或 `female`。主角名各最多 5 字。提供简介时写 50–500 字。表单按账号和作品状态校验。 |
| `cover` | JPEG 或 PNG，600 × 800 像素，最多 5 MiB，图上应有正确的书名和笔名。文件中相对路径从 JSON 所在目录解析，命令行路径从当前目录解析。 |
| `readingTags` | 按频道填写。对象中 `category` 是一个主分类名称；`theme`、`role`、`plot` 是主题、角色、情节数组，各最多 2 项。 |
| `contentTags` | `plot`、`emotion`、`character`、`worldview` 分别是情节、情感、人设、世界观数组，上限依次为 4、2、4、1。选项须匹配当前后台。 |
| `activity` | 参赛时填页面显示的征文活动全名。未指定时清除建书表单中的预选活动。 |

完整分组示例见 [examples/book.json](examples/book.json)。也可用 `--reading-tags` 和 `--content-tags` 传逗号分隔的标签；遇到同名标签可通过分组参数或 JSON 分组指定。文件和参数可提供不同字段。更新仅接受封面、简介和两个主角名，具体可编辑范围由后台决定。0.2 用户升级后，创建作品需明确传入签约模式。建书回执缺失时先查作品列表，补录结果不明时先查作品信息。

### 章节发布

支持 TXT、Markdown、稿件目录和 ZIP，一文件一章。支持中文章号、章号和空正文检查。将 `BOOK_ID` 换成作品列表返回的书号，日期换成未来日期。

```sh
fanqie-publish-cli plan ./chapters --book BOOK_ID --from 10 --to 19 \
  --mode schedule --date YYYY-MM-DD --times 08:30,20:30 --ai yes --out serial.job.json
fanqie-publish-cli report serial.job.json
fanqie-publish-cli run serial.job.json --confirm
```

`fill` 试填并截图，`draft` 存草稿，`publish` 立即提交，`schedule` 按北京时间排期。立即或定时提交需按稿件实际情况指定 `--ai yes|no`。出现 `submitting` 或 `uncertain` 时，先查后台，再用 `resolve --as done` 或 `resolve --as retry` 记录核对结果。

### 用自然语言发布

安装 CLI 后，将仓库的 [fanqie-publish Skill](skills/fanqie-publish/SKILL.md) 文件夹复制到 Codex 的技能目录，例如从仓库根目录执行：

```sh
mkdir -p ~/.codex/skills
cp -R skills/fanqie-publish ~/.codex/skills/
```

新会话中可以说：“用 $fanqie-publish 查看这个账号的作品，把 ./chapters 的第 1 至 3 章给《钟楼来信》做成草稿计划，先给我看。” Skill 会调用 CLI，生成可核对的计划。

## 架构与流程

```mermaid
flowchart LR
    User["终端 / 自然语言 Skill"] --> CLI["命令行"]
    CLI --> Meta["作品资料与封面校验"]
    CLI --> Plan["稿件解析与排期"]
    Plan --> Job["本地任务文件"]
    CLI --> Run["章节执行与恢复"]
    Run <--> Job
    Meta --> Browser["Playwright · 账号独立浏览器"]
    Run --> Browser --> Site["番茄作家后台"]
```

```mermaid
flowchart LR
    Login["登录"] --> Book["选书或建书"]
    Book --> Preview["预览章节计划"]
    Preview --> Submit["执行"] --> Result{"后台核对"}
    Result -->|匹配| Next["记录结果，继续下一章"]
    Result -->|结果不明| Verify["人工核对并登记"] --> Submit
```

**开发自测**　在源码目录执行 `npm test`。端到端用例使用 Chromium 和本地模拟作家后台；线上表单或账号权限变化可能影响提交。

本项目由社区独立维护，代码使用 [MIT 许可证](LICENSE)。番茄小说名称与标识归其权利人所有。
