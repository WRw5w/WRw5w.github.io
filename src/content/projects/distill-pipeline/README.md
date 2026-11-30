# distill_pipeline

> **三角色职责解耦 · 141 包双线物理盲读 · 零 LLM 确定性引文与越界核验**

项目源于对跨年度 9 声道日常对话、笔记与 AI 交互归档的结构化整理需求。为保护当事人隐私，所有公开文档、测试与本页示例均经过假名保险箱（如 peer:M04、grp:QGRP03）脱敏处理，仅展示软件工程架构、确定性校验代码与并发调度机制。

## 核心工程指标

| 指标 | 数值 | 说明 |
| :--- | :--- | :--- |
| 独立盲读分片规模 | `141 packs` | A 线 72 个同源包 + B 线 69 个沉默谷时间窗 |
| 零 LLM 确定性校验模块 | `10 modules` | Python 3.13 标准库与流式解析实现 |
| 顶层联络会话语料负载 | `0 tokens` | LIAISON 物理隔离原始语料，压缩后仅 31.5k |
| 合成零隐私回归测试 | `14 / 14 OK` | 全套正反例单测耗时 1.40s |

## 解决的工程问题

在把数十万字跨声道日常对话与笔记交给大模型提炼时，朴素的“主 Agent 派发子 Agent”模式暴露出四个典型的软件工程缺陷：
1. 协调者最先过载：主会话一边阅读语料一边维护状态与派活，接近 190 步（>250k–370k Tokens）时推理锐度显著下降，回复退化为空洞口号。
2. 提示词隔离失效：子代理默认共享同一工作区，“只准读当前那一折”仅停留在自然语言约束，无法阻止跨目录检索或先看结论再凑证据。
3. 阶段间缺乏接口契约：上下游依赖非结构化长文传递，整理角色极易将鲜活细节压缩成千篇一律的温吞套话，甚至张冠李戴把他人发言算作本人观点。
4. 同源审查盲区：写稿与审稿共用同一模型家族时盲区高度重合，且缺少事前封存的留出测试集（Holdout Set）衡量终稿预测力。

## 关键设计与根因修复

### SE-01 · 职责分离与跨会话只增不改文件总线（PROTOCOL.md v2.1）

- **问题定位**：单一长会话同时承担需求沟通、批量任务编排与质量审查，上下文迅速膨胀且压缩（/compact）时易丢失在途状态。
- **工程实现**：将顶层拆分为 LIAISON（唯一与人交互、0 语料进入上下文）、COORD（分波调度盲读与合成）、VERIFY（独立保管留出集并执行异构模型挑刺）。长文档走 agent_channel/NN_发送方_to_接收方_主题.md 只增不改编号落盘，强制标注 [已核实]（亲跑命令验过输出）与 [未核实]，并实时读取 transcript.jsonl Token 读数，在 COORD-v2 达 371k Tokens 时规划 Gate 关卡无缝切换 0 Token 的 COORD-v3。
- **涉及源码**：`agent_channel/PROTOCOL.md`, `agent_channel/LIAISON_STATE.md`, `agent_channel/compact_ledger.json`

### SE-02 · 双线互补切窗与反截断保真策略（s0 / s1）

- **问题定位**：单按时间切窗会割裂同一对话对象的长期脉络，单按来源切分又会丢失同一时期跨声道（如深夜写代码与次日交流）的并发上下文；常规固定字数截断还会破坏长信语义。
- **工程实现**：S0 统一归并多源记录、擦除凭据并导出每日技术活跃度切片；S1 独立打包互不读取的两条盲读线——A 线按来源生成 72 个分片（仅超 120k Tokens 才同源切分），B 线寻找跨 9 声道 >3h 沉默谷切出 69 个时间窗，100% 完整保留本人及私聊长短消息，仅将连续 >=5 条纯表情/单字寒暄折叠为紧凑时间标记。
- **涉及源码**：`distill_pipeline/tools/s0_build_timeline.py`, `distill_pipeline/tools/s1_pack_windows.py`, `distill_pipeline/tools/prune_marginal_peers.py`

### SE-03 · 事后轨迹越界一票否决与 NFKC 引文精确子串核验

- **问题定位**：如何不消耗额外大模型 Token，100% 确定性地证明 141 个盲读子代理没有偷看相邻分片、没有编造原话、也没有泄露真名？
- **工程实现**：audit_isolation.py 直接解析子代理底层 transcript.jsonl（检测到 truncated_fields 自动回读 transcript_full.jsonl 对应步），限制每个 reader 至多 1 次授权文件读取与 1 次写入，任何 shell/grep 探测或审查者偷看作者 transcript 立即否决；verify_quotes.py 提取全部「原话」〔ID〕做 NFKC 去标点精确子串匹配（支持相邻同说话人气泡合并）与说话人归属校验；build_alias_vault.py 以最长匹配优先扫描确保输出 0 真名残留。
- **涉及源码**：`distill_pipeline/tools/audit_isolation.py`, `distill_pipeline/tools/verify_quotes.py`, `distill_pipeline/tools/build_alias_vault.py`, `distill_pipeline/tools/batch_verify_phase2.py`

## 表 1 — distill_pipeline 零 LLM 确定性工程模块清单与职责契约

| 模块文件 | 阶段 | 输入契约 | 确定性门禁 / 输出保证 |
| :--- | :--- | :--- | :--- |
| `common_safety.py` | 全局基座 | 任意待访问路径与文本块 | 拦截黑名单目录与 Windows Junction 重解析点穿透；双轨擦除密钥凭据 |
| `build_alias_vault.py` | S0 前置 | 档案标识与多源联系人元数据 | 生成本地隔离代号映射（peer:M.. / grp:QGRP..），提供最长匹配脱敏与零 PII 校验 |
| `s0_build_timeline.py` | S0 归并 | 多源导出 JSONL / ZIP / TSV | 排除模型内部 thought 字段，校准时区，输出脱敏总时间线与 tech_intensity.csv |
| `prune_marginal_peers.py` | S0.5 过滤 | S0 时间线 + 阈值白名单配置 | 剔除单向广播与极低频边缘会话，保留核心互动并输出脱敏裁剪回执 |
| `apply_holdout_exclusion.py` | S1 前置 | VERIFY 密封留出规则清单 | 按来源/代号/时间段/ID 四种模式物理剥离盲测样本，防止训练期数据污染 |
| `s1_pack_windows.py` | S1 切窗 | 剥离后时间线 + 沉默谷切点表 | 生成 A 线 72 包与 B 线 69 窗；本人与私聊原文零截断，插入 >3h 沉默间隔标记 |
| `verify_quotes.py` | S2/S3 核验 | 蒸馏稿 Markdown + 授权分片记录 | NFKC 精确子串核对「原话」〔ID〕、说话人归属、<=4 字碎引告警与 B 线底稿防篡改 |
| `audit_isolation.py` | S2/S3 审计 | 子代理 transcript(.full).jsonl | 校验读写白名单（reader <=1 读 <=1 写），拦截探测工具与跨会话偷看一票否决 |
| `batch_verify_phase2.py` | Wave 门禁 | 整波 12 代理产物与会话 ID | 串联隔离审查、引文核验、<=2600 汉字预算与零 PII 门禁，终端零语料回显 |
| `restore_aliases_local.py` | 离线阅读 | 脱敏终稿 + 本地保险箱映射 | 仅允许输出带 .local.md 后缀的受 gitignore 保护文件，严禁标准输出打印 |

## 脱敏单测链路示例：从原始多源片段到门禁放行回执

以下为合成结构演示（对应 test_pipeline_units.py 验证逻辑），展示确定性工具链如何在不暴露任何真实身份的前提下拦截越界与伪造引文。

**脱敏并切窗后的授权输入片段（inputs/line_b/win_12/window_12.md 合成示例）**

```text
[2026-09-14 23:18] 〔MSG_0481〕 ch=qq_priv peer=peer:M04 speaker=peer:M04
明天组会前能把状态机压测脚本跑完吗？
[2026-09-14 23:21] 〔MSG_0482〕 ch=qq_priv peer=peer:M04 speaker=self
先把单行提交改成批处理事务，测完吞吐再睡。
—— 沉默 8.4h ——
[2026-09-15 07:46] 〔MSG_0483〕 ch=qq_priv peer=peer:M04 speaker=self
跑通了，刷盘次数降了两个数量级，报告已放仓库。
```

**batch_verify_phase2.py 确定性门禁回执（stdout 零原文输出）**

```json
{
  "window_id": "win_12",
  "isolation_audit": { "status": "PASS", "reads": 1, "writes": 1, "probing_calls": 0 },
  "quote_verifier": { "status": "PASS", "verified_citations": 9, "fabricated": 0, "short_fragments": 0 },
  "pii_gate": { "status": "PASS", "residual_pii_hits": 0, "credential_hits": 0 },
  "budget": { "cjk_chars": 2180, "limit": 2600, "within_budget": true }
}
```

## 工程边界与已知限制

- 当前管线面向本机 Antigravity 多会话日志格式（transcript.jsonl）与离线归档批处理定制，尚未封装为脱离宿主目录约定的通用 PyPI 库。
- verify_quotes.py 能 100% 拦截字面编造与跨说话人误引，但对“原话字面真实、上下文解读过度延伸”的深层语义偏差仍需依赖 VERIFY 阶段的异构模型（Claude + GPT-6.2）交叉挑刺与留出集盲测把关。

---
*快照版本：`main @ se-v2.1-141packs` · 自动化校验：`14 / 14 Suites (1.40s)` · 架构说明由 `personal-os/dossiers` 单一事实源同步生成。*
