# AI-Help-Chat

> **微信 1.56 GB 库读取提速 251 倍 · QQ 归档批事务消峰 · 双遍出网隐私脱敏**

项目基于开源桌面沟通辅助工具（202-TM/ai_help_chat，狗头军师桌面端）在 feat/backend-qq-wechat-sync 分支深度重构演进，用于解决日常同学协作、师长联络与社交通讯中“漏看上下文、切窗截屏慢、隐私不敢上云”的实际痛点。本页所有对话与标识均已做合成假名脱敏。

## 核心工程指标

| 指标 | 数值 | 说明 |
| :--- | :--- | :--- |
| 微信 1.56GB 库热读取延迟 | `40.4 ms` | 优化前 10,139.9 ms（实测提速 251x） |
| QQ 归档重连刷盘次数降幅 | `100–150x` | SAVEPOINT + 150 条批提交消除 41–116s 阻塞 |
| 自动化回归测试通过率 | `201 / 201` | 180 项客户端/核心测试 + 21 项归档服务测试 |
| 核心重构代码规模 | `+10,108 lines` | 跨越 8ef6e80 / c092de0 / 3db44cd 三次主提交 |

## 解决的工程问题

桌面即时通讯辅助工具在从“玩具 Demo”走向全天候日常高频使用时，立即撞上三堵硬工程墙：
1. 采集延迟与大库 I/O 停顿：传统方案靠轮询截屏 + OCR，受窗口遮挡限制且无历史记忆；直接对接本地 1.56 GB 微信 SQLCipher 4 数据库与 QQ 历史归档时，Windows 文件尾部预分配全零页导致每次读取回滚卡顿 10.14 秒，而 QQ 重连回填逐行同步 commit() 引发上千次磁盘 fsync，将单线程事件循环直接锁死 41 至 116 秒。
2. 真实社交图谱的出网隐私红线：原始消息中不仅发言人字段带有真名，消息正文还大量内嵌 `@真名`、`[回复 真名「...」]`、手机号、`wxid_*` 与群名称；若仅做表层字段掩码，真实身份仍会随上下文泄露给云端模型接口。
3. 关系语境耦合：早期原型采用单一情感向推理框架，切换到日常同学组队、实验分工或师长请教场景时会出现严重语境错位，且同名会话缺乏复合主键隔离。

## 关键设计与根因修复

### SYS-01 · 1.56 GB 微信 SQLCipher 4 加密库验签与 251 倍热读取优化

- **问题定位**：实测每次调用 read_messages(45) 固定耗时 10,139.9 ms。逐毫秒追踪发现：微信在磁盘上预分配了未写入密文的全零尾部页，严格页级 HMAC 校验撞上全零页即判定损坏并触发整库回退重扫，同时逐页 bytes 切片产生大量内存分配。
- **工程实现**：在 app/wechat_moect.py 中严格保留所有真实密文页的 SQLCipher 4 HMAC-SHA512 校验、WAL 头 (st1..st3, wh1..wh3) 一致性与 blake2b 前缀锚点，精准识别并裁剪文件尾部连续 _ZERO_PAGE；对未发生变更的历史分片直接零拷贝复用快照，用 memoryview 替代逐页切片拷贝，并把 zstd 解压限制在 2 MiB 流式上限内，退出时无条件清理 PID 隔离缓存。
- **涉及源码**：`app/wechat_moect.py`, `tests/test_backend_sync_and_persona.py`

### SYS-02 · SQLite SAVEPOINT 批事务消峰与活跃会话增量水位探针

- **问题定位**：聊天源断线重连触发 backfill() 对账时，store.py 的 journal() 与 server.py 的 _drain_raw_batch() 在循环内逐条执行同步 db.commit()，单次重连引发 1,000+ 次磁盘 fsync，阻塞 aiohttp 事件循环达 41–116 秒，导致新消息延迟 10.4–30.4 秒才可见。
- **工程实现**：将入库排水循环改造为单行 SAVEPOINT sp_raw_row 异常隔离（坏行单独回滚不拖垮整批）配合每 150 条单次 commit()，刷盘次数降低 100–150 倍；对账翻页遇到 page_added == 0 立即短路停翻；桌面端 qq_group.py 对当前活跃窗口每 4.5s 发送轻量 /api/sync-peer 探针，仅当 added > 0 时重拉列表。
- **涉及源码**：`services/qq_chat_archive/store.py`, `services/qq_chat_archive/server.py`, `app/qq_group.py`

### SEC-03 · 双遍出网假名脱敏（redact_dossier）与凭据端点指纹强绑定

- **问题定位**：在 gpt-6.2-astra 对抗代码审计中排查出两类高危风险：一是消息正文中的回复引用与关系概括接口仍可能带出真实备注或群名；二是用户在设置页把 Base URL 改为第三方中转地址时若未重填密码框，旧官方 API Key 会被发往新地址。
- **工程实现**：core/privacy.py 实现两遍扫描假名映射器，统一替换发言人字段与正文内嵌 @真名、[回复 真名「...」]、手机号、身份证、银行卡、wxid_*、@chatroom 及 QQ 号，所有概括/解释/改写接口默认开启 redact_sensitive=True；app/settings.py 将密钥与 (provider, base_url) 的 SHA-256 指纹绑定，指纹失配立即阻断复用。
- **涉及源码**：`core/privacy.py`, `app/settings.py`, `app/overlay.py`, `tests/test_privacy.py`

## 表 1 — 数据库与消息同步关键路径实测性能基准（提交 3db44cd 实盘对比）

| 关键路径与测量操作 | 优化前实测 | 优化后实测 | 根因修复机制与收益 |
| :--- | :--- | :--- | :--- |
| 微信会话列表热刷新 list_conversations(30) | 31.4 ms | 19.7 ms | 复用未变更 Moect 分片快照与轻量元数据索引（1.6x） |
| 微信消息热读取 read_messages(45)（1.56 GB 库） | 10,139.9 ms | 40.4 ms | 裁剪预分配尾部 _ZERO_PAGE 消除整库回滚 + memoryview 零拷贝（251x） |
| QQ 归档重连 backfill 对账期间事件循环阻塞 | 阻塞 41s – 116s | 秒级完成 · 无锁死 | SAVEPOINT 单行隔离 + 150 条批提交 + page_added==0 短路停翻 |
| QQ 会话列表轮询 /api/conversations?limit=30 | 受阻塞拖延 10s – 40s | ~39.0 ms | WAL 读写并发 + 消除循环内千次同步磁盘 fsync（减少 100–150x 刷盘） |
| 停留同一 QQ 私聊窗口的漏推自动拉齐延迟 | 需手动切窗刷新（10.4s – 30.4s+） | 1.5s – 4.5s 自动拉齐 | 4.5s 周期轻量 /api/sync-peer 水位探针，空闲 added==0 时零重查开销 |

## 脱敏数据流示例：日常协作对话经过 redact_dossier() 双遍脱敏前后的出网载荷

以下为合成课程实验协作对话，展示本地客户端如何在保留完整语境关系的同时擦除一切真实身份标识再请求远端模型。

**本地数据库读取的原始内存结构（仅驻留本机内存，严禁直接出网）**

```text
peer_profile: { platform: "qq", peer_id: "2644000000", remark: "张明远-计网实验", relation: "colleagues" }
messages: [
  { sender: "张明远", text: "@张程晰 昨晚抓包脚本跑出来的延迟尖峰定位到了吗？手机 13800138000 随时联系" },
  { sender: "我", text: "[回复 张明远「昨晚抓包脚本...」] 定位到了，是重连回填逐行 commit 卡住了事件循环，下午发你补丁。" }
]
```

**经 privacy.redact_dossier(redact_sensitive=True) 净化后的实际出网载荷**

```text
peer_profile: { relation: "colleagues", context_summary: "课程实验协作同伴，近期围绕脚本延迟排查与补丁交接沟通" }
messages: [
  { sender: "[联系人_A]", text: "@[我] 昨晚抓包脚本跑出来的延迟尖峰定位到了吗？手机 [PHONE_REDACTED] 随时联系" },
  { sender: "[我]", text: "[回复 [联系人_A]「昨晚抓包脚本...」] 定位到了，是重连回填逐行 commit 卡住了事件循环，下午发你补丁。" }
]
```

## 工程边界与已知限制

- Windows 端草稿自动填入依赖目标聊天窗口坐标定位，无法像浏览器 DOM 那样读回校验输入控件句柄，因此界面强提示填入前人工核对当前会话收件人。
- 微信本地 SQLCipher 实时读取依赖本机已授权的 Moect 运行环境与平台版本适配，跨大版本客户端升级后需重新校验页偏移与密钥导出兼容性。

---
*快照版本：`feat/backend-qq-wechat-sync @ 3db44cd` · 自动化校验：`180 Client + 21 Archive Tests OK` · 架构说明由 `personal-os/dossiers` 单一事实源同步生成。*
