# 作品分类与标签代号对照表

先选频道，再在对应分组中按中文名查代号。女频用 `--channel female`，男频用 `--channel male`。两个频道共用内容标签。同一个名称出现在不同分组时，请复制目标分组下的代号。

| 适用范围 | 分组（条目数） |
| --- | --- |
| 女频 | [主分类（21）](#女频主分类) · [主题（25）](#女频主题) · [角色（41）](#女频角色) · [情节（95）](#女频情节) |
| 男频 | [主分类（19）](#男频主分类) · [主题（33）](#男频主题) · [角色（22）](#男频角色) · [情节（80）](#男频情节) |
| 共用内容 | [情节（144）](#共用内容情节) · [情感（58）](#共用内容情感) · [人设（94）](#共用内容人设) · [世界观（60）](#共用内容世界观) |

例如，创建女频悬疑作品时填写主分类和主题。已有女频作品也可以单独替换主题组。以下命令均为离线预览。

```sh
fanqie-publish-cli books create --title 钟楼来信 --contract-mode completed --channel female --reading-category fr-category-001 --reading-theme fr-theme-013
fanqie-publish-cli books update --book 123 --reading-theme fr-theme-002
```

本表随 CLI 发布。平台新增选项、账号可参加的征文活动及其代号，可在登录后用 `fanqie-publish-cli books options --channel female --category fr-category-001` 实时查询。更新时可编辑的分类由作品当前状态决定。

## 女频主分类

命令行参数 `--reading-category`，JSON 字段 `readingTags.category`。

| 中文名称 | CLI 代号 |
| --- | --- |
| 女频悬疑 | `fr-category-001` |
| 古风世情 | `fr-category-002` |
| 科幻末世 | `fr-category-003` |
| 女频衍生 | `fr-category-004` |
| 民国言情 | `fr-category-005` |
| 悬疑脑洞 | `fr-category-006` |
| 青春甜宠 | `fr-category-007` |
| 双男主 | `fr-category-008` |
| 古言脑洞 | `fr-category-009` |
| 现言脑洞 | `fr-category-010` |
| 玄幻言情 | `fr-category-011` |
| 宫斗宅斗 | `fr-category-012` |
| 豪门总裁 | `fr-category-013` |
| 动漫衍生 | `fr-category-014` |
| 星光璀璨 | `fr-category-015` |
| 游戏体育 | `fr-category-016` |
| 职场婚恋 | `fr-category-017` |
| 双女主 | `fr-category-018` |
| 年代 | `fr-category-019` |
| 种田 | `fr-category-020` |
| 快穿 | `fr-category-021` |

## 女频主题

命令行参数 `--reading-theme`，JSON 字段 `readingTags.theme`。

| 中文名称 | CLI 代号 |
| --- | --- |
| 古言权谋 | `fr-theme-001` |
| 悬疑恋爱 | `fr-theme-002` |
| 纯爱 | `fr-theme-003` |
| 衍生 | `fr-theme-004` |
| 仕途 | `fr-theme-005` |
| 综影视 | `fr-theme-006` |
| 天灾 | `fr-theme-007` |
| 第一人称 | `fr-theme-008` |
| 赛博朋克 | `fr-theme-009` |
| 规则怪谈 | `fr-theme-010` |
| 搞笑轻松 | `fr-theme-011` |
| 古代 | `fr-theme-012` |
| 悬疑 | `fr-theme-013` |
| 谍战 | `fr-theme-014` |
| 职场商战 | `fr-theme-015` |
| 虐恋情深 | `fr-theme-016` |
| 日久生情 | `fr-theme-017` |
| 豪门世家 | `fr-theme-018` |
| 综漫 | `fr-theme-019` |
| 异世穿越 | `fr-theme-020` |
| 独宠 | `fr-theme-021` |
| 现代言情 | `fr-theme-022` |
| 古代言情 | `fr-theme-023` |
| 武侠 | `fr-theme-024` |
| 幻想言情 | `fr-theme-025` |

## 女频角色

命令行参数 `--reading-role`，JSON 字段 `readingTags.role`。

| 中文名称 | CLI 代号 |
| --- | --- |
| 位尊权重 | `fr-role-001` |
| 总裁 | `fr-role-002` |
| 忠犬 | `fr-role-003` |
| 全能 | `fr-role-004` |
| 白切黑 | `fr-role-005` |
| 双学霸 | `fr-role-006` |
| 作精 | `fr-role-007` |
| 大佬 | `fr-role-008` |
| 大小姐 | `fr-role-009` |
| 游戏主播 | `fr-role-010` |
| 神探 | `fr-role-011` |
| 贵族 | `fr-role-012` |
| 将军 | `fr-role-013` |
| 毒医 | `fr-role-014` |
| 厨娘 | `fr-role-015` |
| 律师 | `fr-role-016` |
| 医生 | `fr-role-017` |
| 明星 | `fr-role-018` |
| 替身 | `fr-role-019` |
| 双面 | `fr-role-020` |
| 冰山 | `fr-role-021` |
| 古灵精怪 | `fr-role-022` |
| 天作之合 | `fr-role-023` |
| 可盐可甜 | `fr-role-024` |
| 无CP | `fr-role-025` |
| 病娇 | `fr-role-026` |
| 反派 | `fr-role-027` |
| 萌宝 | `fr-role-028` |
| 宠妻 | `fr-role-029` |
| 学霸 | `fr-role-030` |
| 公主 | `fr-role-031` |
| 皇后 | `fr-role-032` |
| 王妃 | `fr-role-033` |
| 女强 | `fr-role-034` |
| 皇叔 | `fr-role-035` |
| 嫡女 | `fr-role-036` |
| 精灵 | `fr-role-037` |
| 天才 | `fr-role-038` |
| 腹黑 | `fr-role-039` |
| 扮猪吃虎 | `fr-role-040` |
| 团宠 | `fr-role-041` |

## 女频情节

命令行参数 `--reading-plot`，JSON 字段 `readingTags.plot`。

| 中文名称 | CLI 代号 |
| --- | --- |
| 男二上位 | `fr-plot-001` |
| 代嫁代娶 | `fr-plot-002` |
| 攻略反派 | `fr-plot-003` |
| 风水秘术 | `fr-plot-004` |
| 斩神衍生 | `fr-plot-005` |
| 十日衍生 | `fr-plot-006` |
| 西游衍生 | `fr-plot-007` |
| 公版衍生 | `fr-plot-008` |
| 红楼衍生 | `fr-plot-009` |
| 甄嬛衍生 | `fr-plot-010` |
| 如懿衍生 | `fr-plot-011` |
| 惊悚游戏 | `fr-plot-012` |
| 追夫 | `fr-plot-013` |
| 山海经 | `fr-plot-014` |
| 胎穿 | `fr-plot-015` |
| 捉鬼 | `fr-plot-016` |
| 剑修 | `fr-plot-017` |
| 相互救赎 | `fr-plot-018` |
| 宠夫 | `fr-plot-019` |
| 无脑爽 | `fr-plot-020` |
| 魂穿 | `fr-plot-021` |
| 黑化 | `fr-plot-022` |
| 养崽 | `fr-plot-023` |
| 年龄差 | `fr-plot-024` |
| 真假千金 | `fr-plot-025` |
| 久别重逢 | `fr-plot-026` |
| 发家致富 | `fr-plot-027` |
| 养成 | `fr-plot-028` |
| 互宠 | `fr-plot-029` |
| 1v1 | `fr-plot-030` |
| 灵魂互换 | `fr-plot-031` |
| 科举 | `fr-plot-032` |
| 年下 | `fr-plot-033` |
| 婚恋 | `fr-plot-034` |
| 封神 | `fr-plot-035` |
| 四合院 | `fr-plot-036` |
| 电竞 | `fr-plot-037` |
| 双重生 | `fr-plot-038` |
| 前世今生 | `fr-plot-039` |
| 双洁 | `fr-plot-040` |
| 追妻火葬场 | `fr-plot-041` |
| 乡村 | `fr-plot-042` |
| 逃荒 | `fr-plot-043` |
| 同人 | `fr-plot-044` |
| 打脸 | `fr-plot-045` |
| 破案 | `fr-plot-046` |
| 囤物资 | `fr-plot-047` |
| 钓鱼 | `fr-plot-048` |
| HE | `fr-plot-049` |
| 相爱相杀 | `fr-plot-050` |
| 暗恋 | `fr-plot-051` |
| 逃婚 | `fr-plot-052` |
| 带球跑 | `fr-plot-053` |
| 强强 | `fr-plot-054` |
| 一见钟情 | `fr-plot-055` |
| 双向奔赴 | `fr-plot-056` |
| 破镜重圆 | `fr-plot-057` |
| 契约婚姻 | `fr-plot-058` |
| 隐婚 | `fr-plot-059` |
| 闪婚 | `fr-plot-060` |
| 今穿古 | `fr-plot-061` |
| 古穿今 | `fr-plot-062` |
| 群穿 | `fr-plot-063` |
| 护短 | `fr-plot-064` |
| 虐渣 | `fr-plot-065` |
| 情有独钟 | `fr-plot-066` |
| 马甲 | `fr-plot-067` |
| 先婚后爱 | `fr-plot-068` |
| 医术 | `fr-plot-069` |
| 女扮男装 | `fr-plot-070` |
| 青梅竹马 | `fr-plot-071` |
| 无敌 | `fr-plot-072` |
| 民国 | `fr-plot-073` |
| 穿书 | `fr-plot-074` |
| 职场 | `fr-plot-075` |
| 家庭 | `fr-plot-076` |
| 末世 | `fr-plot-077` |
| 直播 | `fr-plot-078` |
| 无限流 | `fr-plot-079` |
| 兽世 | `fr-plot-080` |
| 清穿 | `fr-plot-081` |
| 星际 | `fr-plot-082` |
| 美食 | `fr-plot-083` |
| 盗墓 | `fr-plot-084` |
| 虐文 | `fr-plot-085` |
| 甜宠 | `fr-plot-086` |
| 灵异 | `fr-plot-087` |
| 校园 | `fr-plot-088` |
| 系统 | `fr-plot-089` |
| 重生 | `fr-plot-090` |
| 穿越 | `fr-plot-091` |
| 二次元 | `fr-plot-092` |
| 娱乐圈 | `fr-plot-093` |
| 空间 | `fr-plot-094` |
| 推理 | `fr-plot-095` |

## 男频主分类

命令行参数 `--reading-category`，JSON 字段 `readingTags.category`。

| 中文名称 | CLI 代号 |
| --- | --- |
| 西方奇幻 | `mr-category-001` |
| 东方仙侠 | `mr-category-002` |
| 科幻末世 | `mr-category-003` |
| 男频衍生 | `mr-category-004` |
| 都市高武 | `mr-category-005` |
| 悬疑灵异 | `mr-category-006` |
| 悬疑脑洞 | `mr-category-007` |
| 抗战谍战 | `mr-category-008` |
| 历史古代 | `mr-category-009` |
| 历史脑洞 | `mr-category-010` |
| 都市种田 | `mr-category-011` |
| 都市脑洞 | `mr-category-012` |
| 都市日常 | `mr-category-013` |
| 玄幻脑洞 | `mr-category-014` |
| 战神赘婿 | `mr-category-015` |
| 动漫衍生 | `mr-category-016` |
| 游戏体育 | `mr-category-017` |
| 传统玄幻 | `mr-category-018` |
| 都市修真 | `mr-category-019` |

## 男频主题

命令行参数 `--reading-theme`，JSON 字段 `readingTags.theme`。

| 中文名称 | CLI 代号 |
| --- | --- |
| 衍生 | `mr-theme-001` |
| 仕途 | `mr-theme-002` |
| 综影视 | `mr-theme-003` |
| 天灾 | `mr-theme-004` |
| 第一人称 | `mr-theme-005` |
| 赛博朋克 | `mr-theme-006` |
| 第四天灾 | `mr-theme-007` |
| 规则怪谈 | `mr-theme-008` |
| 搞笑轻松 | `mr-theme-009` |
| 古代 | `mr-theme-010` |
| 悬疑 | `mr-theme-011` |
| 克苏鲁 | `mr-theme-012` |
| 都市异能 | `mr-theme-013` |
| 末日求生 | `mr-theme-014` |
| 灵气复苏 | `mr-theme-015` |
| 高武世界 | `mr-theme-016` |
| 异世大陆 | `mr-theme-017` |
| 东方玄幻 | `mr-theme-018` |
| 谍战 | `mr-theme-019` |
| 清朝 | `mr-theme-020` |
| 宋朝 | `mr-theme-021` |
| 断层 | `mr-theme-022` |
| 武将 | `mr-theme-023` |
| 国运 | `mr-theme-024` |
| 综漫 | `mr-theme-025` |
| 开局 | `mr-theme-026` |
| 架空 | `mr-theme-027` |
| 奇幻仙侠 | `mr-theme-028` |
| 都市 | `mr-theme-029` |
| 玄幻 | `mr-theme-030` |
| 历史 | `mr-theme-031` |
| 体育 | `mr-theme-032` |
| 武侠 | `mr-theme-033` |

## 男频角色

命令行参数 `--reading-role`，JSON 字段 `readingTags.role`。

| 中文名称 | CLI 代号 |
| --- | --- |
| 多女主 | `mr-role-001` |
| 赘婿 | `mr-role-002` |
| 全能 | `mr-role-003` |
| 大佬 | `mr-role-004` |
| 大小姐 | `mr-role-005` |
| 特工 | `mr-role-006` |
| 游戏主播 | `mr-role-007` |
| 神探 | `mr-role-008` |
| 贵族 | `mr-role-009` |
| 皇帝 | `mr-role-010` |
| 单女主 | `mr-role-011` |
| 校花 | `mr-role-012` |
| 无女主 | `mr-role-013` |
| 女帝 | `mr-role-014` |
| 特种兵 | `mr-role-015` |
| 反派 | `mr-role-016` |
| 神医 | `mr-role-017` |
| 奶爸 | `mr-role-018` |
| 学霸 | `mr-role-019` |
| 天才 | `mr-role-020` |
| 腹黑 | `mr-role-021` |
| 扮猪吃虎 | `mr-role-022` |

## 男频情节

命令行参数 `--reading-plot`，JSON 字段 `readingTags.plot`。

| 中文名称 | CLI 代号 |
| --- | --- |
| 都市江湖 | `mr-plot-001` |
| 风水秘术 | `mr-plot-002` |
| 斩神衍生 | `mr-plot-003` |
| 十日衍生 | `mr-plot-004` |
| 西游衍生 | `mr-plot-005` |
| 公版衍生 | `mr-plot-006` |
| 红楼衍生 | `mr-plot-007` |
| 甄嬛衍生 | `mr-plot-008` |
| 如懿衍生 | `mr-plot-009` |
| 惊悚游戏 | `mr-plot-010` |
| 卡牌 | `mr-plot-011` |
| 山海经 | `mr-plot-012` |
| 捉鬼 | `mr-plot-013` |
| 剑修 | `mr-plot-014` |
| 废土 | `mr-plot-015` |
| 副本 | `mr-plot-016` |
| 黑科技 | `mr-plot-017` |
| 无脑爽 | `mr-plot-018` |
| 魂穿 | `mr-plot-019` |
| 高手下山 | `mr-plot-020` |
| 黑化 | `mr-plot-021` |
| 迪化 | `mr-plot-022` |
| 发家致富 | `mr-plot-023` |
| 无后宫 | `mr-plot-024` |
| 争霸 | `mr-plot-025` |
| 1v1 | `mr-plot-026` |
| 升级流 | `mr-plot-027` |
| 灵魂互换 | `mr-plot-028` |
| 科举 | `mr-plot-029` |
| 封神 | `mr-plot-030` |
| 四合院 | `mr-plot-031` |
| 电竞 | `mr-plot-032` |
| 双重生 | `mr-plot-033` |
| 乡村 | `mr-plot-034` |
| 同人 | `mr-plot-035` |
| 打脸 | `mr-plot-036` |
| 破案 | `mr-plot-037` |
| 囤物资 | `mr-plot-038` |
| 钓鱼 | `mr-plot-039` |
| 网游 | `mr-plot-040` |
| 奥特同人 | `mr-plot-041` |
| 求生 | `mr-plot-042` |
| 无敌 | `mr-plot-043` |
| 民国 | `mr-plot-044` |
| 九叔 | `mr-plot-045` |
| 穿书 | `mr-plot-046` |
| 聊天群 | `mr-plot-047` |
| 大秦 | `mr-plot-048` |
| 龙珠 | `mr-plot-049` |
| 漫威 | `mr-plot-050` |
| 神奇宝贝 | `mr-plot-051` |
| 海贼 | `mr-plot-052` |
| 火影 | `mr-plot-053` |
| 职场 | `mr-plot-054` |
| 明朝 | `mr-plot-055` |
| 家庭 | `mr-plot-056` |
| 三国 | `mr-plot-057` |
| 末世 | `mr-plot-058` |
| 直播 | `mr-plot-059` |
| 无限流 | `mr-plot-060` |
| 诸天万界 | `mr-plot-061` |
| 大唐 | `mr-plot-062` |
| 宠物 | `mr-plot-063` |
| 外卖 | `mr-plot-064` |
| 星际 | `mr-plot-065` |
| 美食 | `mr-plot-066` |
| 剑道 | `mr-plot-067` |
| 盗墓 | `mr-plot-068` |
| 灵异 | `mr-plot-069` |
| 鉴宝 | `mr-plot-070` |
| 系统 | `mr-plot-071` |
| 神豪 | `mr-plot-072` |
| 重生 | `mr-plot-073` |
| 穿越 | `mr-plot-074` |
| 二次元 | `mr-plot-075` |
| 海岛 | `mr-plot-076` |
| 娱乐圈 | `mr-plot-077` |
| 空间 | `mr-plot-078` |
| 推理 | `mr-plot-079` |
| 洪荒 | `mr-plot-080` |

## 共用内容情节

命令行参数 `--content-plot`，JSON 字段 `contentTags.plot`。

| 中文名称 | CLI 代号 |
| --- | --- |
| 互撩 | `ct-plot-001` |
| 和亲 | `ct-plot-002` |
| 独宠 | `ct-plot-003` |
| 攻略反派 | `ct-plot-004` |
| 寄人篱下 | `ct-plot-005` |
| 冷宫 | `ct-plot-006` |
| 恋爱日常 | `ct-plot-007` |
| 流放 | `ct-plot-008` |
| 门阀斗争 | `ct-plot-009` |
| 男二上位 | `ct-plot-010` |
| 女扮男装 | `ct-plot-011` |
| 强强 | `ct-plot-012` |
| 深情错付 | `ct-plot-013` |
| 失忆 | `ct-plot-014` |
| 双向奔赴 | `ct-plot-015` |
| 逃婚 | `ct-plot-016` |
| 天作之合 | `ct-plot-017` |
| 休夫 | `ct-plot-018` |
| 休妻 | `ct-plot-019` |
| 修罗场 | `ct-plot-020` |
| 选秀入宫 | `ct-plot-021` |
| 追妻火葬场 | `ct-plot-022` |
| 双穿 | `ct-plot-023` |
| 随军 | `ct-plot-024` |
| 召唤流 | `ct-plot-025` |
| 隐居 | `ct-plot-026` |
| 异族入侵 | `ct-plot-027` |
| 基因改造 | `ct-plot-028` |
| 记忆篡改 | `ct-plot-029` |
| 觉醒天赋 | `ct-plot-030` |
| 时间循环 | `ct-plot-031` |
| 封地 | `ct-plot-032` |
| 古武传承 | `ct-plot-033` |
| 争霸 | `ct-plot-034` |
| 赶山赶海 | `ct-plot-035` |
| 黑科技 | `ct-plot-036` |
| 角色扮演 | `ct-plot-037` |
| 家人曝光 | `ct-plot-038` |
| 财运亨通 | `ct-plot-039` |
| 变身 | `ct-plot-040` |
| 经营建设 | `ct-plot-041` |
| 挂机 | `ct-plot-042` |
| 无后宫 | `ct-plot-043` |
| 修改背景 | `ct-plot-044` |
| 百鬼夜行 | `ct-plot-045` |
| 抱大腿 | `ct-plot-046` |
| 保家卫国 | `ct-plot-047` |
| 爆装备 | `ct-plot-048` |
| 避难所 | `ct-plot-049` |
| 抄家 | `ct-plot-050` |
| 吃瓜 | `ct-plot-051` |
| 抽卡 | `ct-plot-052` |
| 带货直播 | `ct-plot-053` |
| 代嫁代娶 | `ct-plot-054` |
| 古墓探秘 | `ct-plot-055` |
| 打怪升级 | `ct-plot-056` |
| 电竞 | `ct-plot-057` |
| 第四天灾 | `ct-plot-058` |
| 囤物资 | `ct-plot-059` |
| 夺嫡 | `ct-plot-060` |
| 读心 | `ct-plot-061` |
| 发育 | `ct-plot-062` |
| 捉鬼 | `ct-plot-063` |
| 风水秘术 | `ct-plot-064` |
| 分家 | `ct-plot-065` |
| 复仇 | `ct-plot-066` |
| 父凭子贵 | `ct-plot-067` |
| 附身 | `ct-plot-068` |
| 赶尸 | `ct-plot-069` |
| 高考 | `ct-plot-070` |
| 黑化 | `ct-plot-071` |
| 黄昏恋 | `ct-plot-072` |
| 欢喜冤家 | `ct-plot-073` |
| 化身 | `ct-plot-074` |
| 捡漏 | `ct-plot-075` |
| 家长里短 | `ct-plot-076` |
| 假结婚 | `ct-plot-077` |
| 锦鲤 | `ct-plot-078` |
| 基建 | `ct-plot-079` |
| 绝不原谅 | `ct-plot-080` |
| 绝症 | `ct-plot-081` |
| 科举 | `ct-plot-082` |
| 慢穿 | `ct-plot-083` |
| 胎穿 | `ct-plot-084` |
| 群穿 | `ct-plot-085` |
| 古穿今 | `ct-plot-086` |
| 两界穿梭 | `ct-plot-087` |
| 恋综 | `ct-plot-088` |
| 聊天群 | `ct-plot-089` |
| 灵魂互换 | `ct-plot-090` |
| 灵气复苏 | `ct-plot-091` |
| 历劫 | `ct-plot-092` |
| 历史直播 | `ct-plot-093` |
| 美食 | `ct-plot-094` |
| 民国传奇 | `ct-plot-095` |
| 宝物秘境 | `ct-plot-096` |
| 密室逃脱 | `ct-plot-097` |
| 末世基建 | `ct-plot-098` |
| 逆袭 | `ct-plot-099` |
| 虐渣 | `ct-plot-100` |
| 破案 | `ct-plot-101` |
| 气运之子 | `ct-plot-102` |
| 全民觉醒 | `ct-plot-103` |
| 全民领主 | `ct-plot-104` |
| 全民转职 | `ct-plot-105` |
| 权谋 | `ct-plot-106` |
| 全球灾变 | `ct-plot-107` |
| 全员恶人 | `ct-plot-108` |
| 全员火葬场 | `ct-plot-109` |
| 驱魔降妖 | `ct-plot-110` |
| 入魔 | `ct-plot-111` |
| 商战 | `ct-plot-112` |
| 升学 | `ct-plot-113` |
| 收徒 | `ct-plot-114` |
| 双修 | `ct-plot-115` |
| 双重生 | `ct-plot-116` |
| 逃荒 | `ct-plot-117` |
| 推理 | `ct-plot-118` |
| 无限流 | `ct-plot-119` |
| 无限物资 | `ct-plot-120` |
| 一夜情 | `ct-plot-121` |
| 游戏入侵 | `ct-plot-122` |
| 越狱 | `ct-plot-123` |
| 致富 | `ct-plot-124` |
| 转职 | `ct-plot-125` |
| 追夫火葬场 | `ct-plot-126` |
| 宗门大比 | `ct-plot-127` |
| 末世种田 | `ct-plot-128` |
| 退婚 | `ct-plot-129` |
| 直播 | `ct-plot-130` |
| 直播穿越 | `ct-plot-131` |
| 鉴宝 | `ct-plot-132` |
| 荒岛求生 | `ct-plot-133` |
| 海洋求生 | `ct-plot-134` |
| 豪门世家 | `ct-plot-135` |
| 群像 | `ct-plot-136` |
| 大逃杀 | `ct-plot-137` |
| 多宝 | `ct-plot-138` |
| 全民神祇 | `ct-plot-139` |
| 公路求生 | `ct-plot-140` |
| 全员重生 | `ct-plot-141` |
| 游戏制作 | `ct-plot-142` |
| 开局辞退 | `ct-plot-143` |
| 旁门左道 | `ct-plot-144` |

## 共用内容情感

命令行参数 `--content-emotion`，JSON 字段 `contentTags.emotion`。

| 中文名称 | CLI 代号 |
| --- | --- |
| 追夫 | `ct-emotion-001` |
| 死对头 | `ct-emotion-002` |
| 年龄差 | `ct-emotion-003` |
| 暗恋 | `ct-emotion-004` |
| 暗恋无果 | `ct-emotion-005` |
| 宠妻 | `ct-emotion-006` |
| 祈福联姻 | `ct-emotion-007` |
| 破镜不重圆 | `ct-emotion-008` |
| 奉子成婚 | `ct-emotion-009` |
| 破镜重圆 | `ct-emotion-010` |
| 青梅竹马 | `ct-emotion-011` |
| 闪婚 | `ct-emotion-012` |
| 双向暗恋 | `ct-emotion-013` |
| 相爱相杀 | `ct-emotion-014` |
| 先婚后爱 | `ct-emotion-015` |
| 隐婚 | `ct-emotion-016` |
| 一见钟情 | `ct-emotion-017` |
| 智性恋 | `ct-emotion-018` |
| 双宠 | `ct-emotion-019` |
| 年上 | `ct-emotion-020` |
| 老夫少妻 | `ct-emotion-021` |
| 水仙 | `ct-emotion-022` |
| 宠夫 | `ct-emotion-023` |
| 双洁 | `ct-emotion-024` |
| 救赎 | `ct-emotion-025` |
| 单箭头 | `ct-emotion-026` |
| 久别重逢 | `ct-emotion-027` |
| 无固定cp | `ct-emotion-028` |
| 无CP | `ct-emotion-029` |
| 1v1 | `ct-emotion-030` |
| 单女主 | `ct-emotion-031` |
| 无女主 | `ct-emotion-032` |
| 师徒 | `ct-emotion-033` |
| 病态依赖 | `ct-emotion-034` |
| 错位爱情 | `ct-emotion-035` |
| 姐弟恋 | `ct-emotion-036` |
| 浪子回头 | `ct-emotion-037` |
| 强娶豪夺 | `ct-emotion-038` |
| 日久生情 | `ct-emotion-039` |
| 家族联姻 | `ct-emotion-040` |
| 网恋 | `ct-emotion-041` |
| 人外恋 | `ct-emotion-042` |
| 替身 | `ct-emotion-043` |
| 白月光 | `ct-emotion-044` |
| 初恋 | `ct-emotion-045` |
| 多CP | `ct-emotion-046` |
| 和离 | `ct-emotion-047` |
| 离婚 | `ct-emotion-048` |
| 虐恋情深 | `ct-emotion-049` |
| 女追男 | `ct-emotion-050` |
| 前任 | `ct-emotion-051` |
| 未婚夫 | `ct-emotion-052` |
| 未婚妻 | `ct-emotion-053` |
| 追妻 | `ct-emotion-054` |
| 道侣 | `ct-emotion-055` |
| 夫管严 | `ct-emotion-056` |
| 妻管严 | `ct-emotion-057` |
| 妾室 | `ct-emotion-058` |

## 共用内容人设

命令行参数 `--content-character`，JSON 字段 `contentTags.character`。

| 中文名称 | CLI 代号 |
| --- | --- |
| 马甲 | `ct-character-001` |
| 女主萌宝 | `ct-character-002` |
| 对照组 | `ct-character-003` |
| 太奶奶 | `ct-character-004` |
| 农女 | `ct-character-005` |
| 商女 | `ct-character-006` |
| 穿成女配 | `ct-character-007` |
| 老太太 | `ct-character-008` |
| 灰姑娘 | `ct-character-009` |
| 真假千金 | `ct-character-010` |
| 豪门千金 | `ct-character-011` |
| 金丝雀 | `ct-character-012` |
| 宠妃 | `ct-character-013` |
| 团宠 | `ct-character-014` |
| 佛子 | `ct-character-015` |
| 夫郎 | `ct-character-016` |
| 鬼夫 | `ct-character-017` |
| 精灵 | `ct-character-018` |
| 九千岁 | `ct-character-019` |
| 名媛 | `ct-character-020` |
| 王妃 | `ct-character-021` |
| 弃妃 | `ct-character-022` |
| 丫鬟 | `ct-character-023` |
| 主母 | `ct-character-024` |
| 总裁 | `ct-character-025` |
| 医妃 | `ct-character-026` |
| 非穿越重生 | `ct-character-027` |
| 皇叔 | `ct-character-028` |
| 位尊权重 | `ct-character-029` |
| 继室 | `ct-character-030` |
| 神豪 | `ct-character-031` |
| 勇者 | `ct-character-032` |
| 战神 | `ct-character-033` |
| 赘婿 | `ct-character-034` |
| 高手下山 | `ct-character-035` |
| 奶爸 | `ct-character-036` |
| 神医 | `ct-character-037` |
| 天才 | `ct-character-038` |
| 师尊 | `ct-character-039` |
| 娇妻 | `ct-character-040` |
| 真假少爷 | `ct-character-041` |
| 废材 | `ct-character-042` |
| 海后 | `ct-character-043` |
| 海王 | `ct-character-044` |
| 萌宝 | `ct-character-045` |
| 高智商 | `ct-character-046` |
| 富二代 | `ct-character-047` |
| 孤儿 | `ct-character-048` |
| 落魄千金 | `ct-character-049` |
| 养女 | `ct-character-050` |
| 暴君 | `ct-character-051` |
| 超凡者 | `ct-character-052` |
| 大魔王 | `ct-character-053` |
| 师兄 | `ct-character-054` |
| 嫡福晋 | `ct-character-055` |
| 恶毒女配 | `ct-character-056` |
| 反派 | `ct-character-057` |
| 高智反派 | `ct-character-058` |
| 贵妃 | `ct-character-059` |
| 后妈 | `ct-character-060` |
| 狐妖 | `ct-character-061` |
| 奸臣 | `ct-character-062` |
| 间谍特工 | `ct-character-063` |
| 老祖宗 | `ct-character-064` |
| 领主 | `ct-character-065` |
| 满级大佬 | `ct-character-066` |
| 美人鱼 | `ct-character-067` |
| 冥王 | `ct-character-068` |
| 魔尊 | `ct-character-069` |
| 女帝 | `ct-character-070` |
| 炮灰 | `ct-character-071` |
| 兽人 | `ct-character-072` |
| 网红 | `ct-character-073` |
| 王爷 | `ct-character-074` |
| 仙尊 | `ct-character-075` |
| 校霸 | `ct-character-076` |
| 邪神 | `ct-character-077` |
| 邪修 | `ct-character-078` |
| 修仙者 | `ct-character-079` |
| 吸血鬼 | `ct-character-080` |
| 玄学大佬 | `ct-character-081` |
| 阴妻 | `ct-character-082` |
| 知青 | `ct-character-083` |
| 阎王 | `ct-character-084` |
| 主神 | `ct-character-085` |
| 宗主 | `ct-character-086` |
| 双学霸 | `ct-character-087` |
| 学霸 | `ct-character-088` |
| 军嫂 | `ct-character-089` |
| 奶妈 | `ct-character-090` |
| 傻女 | `ct-character-091` |
| 职工 | `ct-character-092` |
| 非人类 | `ct-character-093` |
| 网红雇佣兵 | `ct-character-094` |

## 共用内容世界观

命令行参数 `--content-worldview`，JSON 字段 `contentTags.worldview`。

| 中文名称 | CLI 代号 |
| --- | --- |
| 女尊 | `ct-worldview-001` |
| 兽世 | `ct-worldview-002` |
| 都市江湖 | `ct-worldview-003` |
| 军旅 | `ct-worldview-004` |
| 诸天万界 | `ct-worldview-005` |
| 洪荒 | `ct-worldview-006` |
| 乡村 | `ct-worldview-007` |
| 九叔 | `ct-worldview-008` |
| 规则怪谈 | `ct-worldview-009` |
| 惊悚游戏 | `ct-worldview-010` |
| 虫族 | `ct-worldview-011` |
| 仕途 | `ct-worldview-012` |
| 穿剧 | `ct-worldview-013` |
| 穿书 | `ct-worldview-014` |
| 位面 | `ct-worldview-015` |
| 港圈 | `ct-worldview-016` |
| 截教 | `ct-worldview-017` |
| 70年代 | `ct-worldview-018` |
| 80年代 | `ct-worldview-019` |
| 90年代 | `ct-worldview-020` |
| 港综 | `ct-worldview-021` |
| 韩娱 | `ct-worldview-022` |
| 机甲 | `ct-worldview-023` |
| 抗战 | `ct-worldview-024` |
| 历史演义 | `ct-worldview-025` |
| 赛博朋克 | `ct-worldview-026` |
| 丧尸 | `ct-worldview-027` |
| 神话复苏 | `ct-worldview-028` |
| 文娱 | `ct-worldview-029` |
| 综武 | `ct-worldview-030` |
| 宋朝 | `ct-worldview-031` |
| 清朝 | `ct-worldview-032` |
| 大秦 | `ct-worldview-033` |
| 三国 | `ct-worldview-034` |
| 大唐 | `ct-worldview-035` |
| 明朝 | `ct-worldview-036` |
| 宝可梦 | `ct-worldview-037` |
| 奥特曼 | `ct-worldview-038` |
| 火影 | `ct-worldview-039` |
| 西游衍生 | `ct-worldview-040` |
| 封神 | `ct-worldview-041` |
| 海贼王 | `ct-worldview-042` |
| 废土 | `ct-worldview-043` |
| 山海经 | `ct-worldview-044` |
| 综漫 | `ct-worldview-045` |
| 综影视 | `ct-worldview-046` |
| 星际 | `ct-worldview-047` |
| 四合院 | `ct-worldview-048` |
| 如懿衍生 | `ct-worldview-049` |
| 甄嬛衍生 | `ct-worldview-050` |
| 红楼衍生 | `ct-worldview-051` |
| 公版衍生 | `ct-worldview-052` |
| 十日衍生 | `ct-worldview-053` |
| 斩神衍生 | `ct-worldview-054` |
| 漫威 | `ct-worldview-055` |
| 龙珠 | `ct-worldview-056` |
| 龙族 | `ct-worldview-057` |
| 王者荣耀 | `ct-worldview-058` |
| 儒道 | `ct-worldview-059` |
| 末世冰封 | `ct-worldview-060` |

<!-- 维护：修改内置字典后运行 npm run docs:catalog 重新生成此页。 -->
