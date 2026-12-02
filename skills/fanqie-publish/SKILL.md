---
name: fanqie-publish
description: 使用 fanqie-publish-cli 操作番茄作家长篇后台。适用于查看本人作品、新建作品、补封面和简介，以及把本地稿件存草稿、立即提交或定时发布。
---

# 番茄长篇发布

调用已安装的 `fanqie-publish-cli`，通过 `--json` 读取结果。以字符串保存书号。CLI 若缺失，引导用户按项目 README 安装。切换作者时复用其指定的 `FANQIE_HOME`；首次登录让作者在 `login` 打开的浏览器完成认证。

**定位作品。** 用 `books list --json` 在当前账号下匹配书名或书号。遇到多个匹配先让作者选定。区分预览、存草稿、立即发布和定时发布，沿用作者明确给出的操作与范围。

**建书与补录。** 直接建书可运行 `books create --title 书名 --contract-mode completed --json`（签约模式取作者选择），分组标签如 `--reading-category`、`--content-plot`。单项补录可用 `books update --book ID --protagonist2 姓名 --json`。已有资料文件时用 `books create --file book.json --json` 或 `books update --book ID --file patch.json --json`。创建资料须有 `title` 和 `contractMode`（`serial` 或 `completed`），后者创建后锁定，请取作者明确选择。需要时加入 `channel`、`protagonist`、`protagonist2`、`synopsis`、`cover` 和 `activity`。阅读标签对象的键为 `category/theme/role/plot`，内容标签为 `plot/emotion/character/worldview`；主分类写字符串，其他分组写数组。补录文件仅填写本次要变更的封面、简介、第一或第二主角。用 JSON 序列化写资料文件，保存在本地；相对封面路径从该文件所在目录解析。核对预览及目标账号，只有用户已授权该项实际操作时，才为相同参数加 `--confirm`。

**章节。** 用 `plan INPUT --book ID --mode MODE --out JOB --json` 创建任务，根据请求添加 `--from`、`--to`。定时提交使用北京时间，参数为 `--date YYYY-MM-DD --times HH:mm,HH:mm`。发布和排期需要按作者的实际声明传 `--ai yes|no`，缺失就询问。用 `report JOB --json` 核对章节、目标和排期。按用户授权执行 `run JOB`（草稿、立即发布和定时提交追加 `--confirm`）。从报告读取逐章结果；“已提交”表示已送达平台，审核结果由作家后台显示。

**中断。** 同一任务用原账号目录续跑。章节进入 `uncertain` 或 `submitting` 时，先核对平台，再根据实际情况运行 `resolve JOB --chapter N --as done|retry`。建书回执缺失先查作品列表，补录回执缺失先查该书的资料和审核状态。
