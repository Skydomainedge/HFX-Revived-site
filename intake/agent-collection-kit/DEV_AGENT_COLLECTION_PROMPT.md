# Reference Prompt for HFX-Revived Dev-Side Agent (Parameter-Scenario Collection & Website Alignment)

> Usage: Copy and adapt this prompt when asking the HFX-Revived engineering Dev-Side Agent (working on `https://github.com/Skydomainedge/HFX-Revived`) to run parameter-scenario investigations and produce a truthful delivery packet for the website. Feel free to add or trim objectives to match the active milestone.

---

## Ready-to-Use Prompt (Chinese / Bilingual Context)

```markdown
你现在负责为 **HFX-Revived 官网展示与产品体验验证** 产出一份「真实工程交付采集包（Delivery Packet）」。

### 核心原则（非常重要，切勿僵化）
1. **以工程真实为唯一准绳，不迎合现有网站文案或固定槽位**：
   - 网站当前页面布局和文案**并未锁死**；如果你在升级架构或实测中产生了新的工程目标、更细化的子能力、意外的瓶颈归因或新的传输策略，请直接如实记录并在 `recommendedPageUpdates` 中建议网站如何新增/调整区块或页面。
   - **严禁伪造性能、严禁把推演目标标成实测、严禁虚构或拼贴 App 截图**。未测项明确标 `untested` / `target_unverified`，异常退化项（如慢轨掉速、OS 限速）如实保留。
2. **明确双物理总线拓扑口径**：
   - 记录每条轨道所走的真实物理通道（例如：`Wi-Fi 7 6 GHz` 经路由走 PC 端 `5GbE/10GbE` 网卡，而 `rndis0` / `CDC-NCM` / `ADB` 直连 `USB 3.2 Gen 1/Gen 2`），注明各通道是否触及物理上限。

### 本轮希望你考察与采集的维度（按当前工程进度灵活取舍，可自由扩展）
可参考 `intake/agent-collection-kit/SCENARIO_PARAMETER_MATRIX.md`：
1. **构建与环境基线**：分支、精确 Commit SHA、升级后的主力运行时/语言栈、PC 端 OS/网卡/USB 控制器规格、手机型号/系统版本（如 ColorOS 版本及 USB 驱动状态）。
2. **参数场景实测扫描（Parameter Sweeps）**：
   - 无线单轨（Wi-Fi 7 6 GHz / MLO）：并发流数、块大小、大文件顺序流 vs 海量小文件；
   - 有线直连（USB 3.2 Gen 1/Gen 2）：`rndis0` vs `CDC-NCM` vs `USB ADB` 单独与并存表现，重点核实 ColorOS 下 ADB / 虚拟网卡是否存在系统层制约及瓶颈归因；
   - 多轨合流：双轨/三轨合流总吞吐、各轨实测占比（确保各轨之和与总吞吐自洽）、尾块延迟与慢轨隔离前后的对比数据。
3. **动态特征与可靠性实证**：
   - 列出当前真实可演示的核心能力与细化子特性，每项给出真实状态（`verified` / `in_progress` / `planned` / `experimental`）与对应测试命令/日志路径；
   - 如有 L3 生命周期关闭回收测试（耗时、残留线程数、未关闭句柄数）或 L6 完整性校验/断线恢复测试，请附 1–3 行脱敏真实日志。
4. **实机体验与预览图（若有真实可运行 UI / CLI）**：
   - 若已有真实桌面端或 Android 端界面，提供深色/浅色干净实机截图（PNG/WebP，附截取 Commit SHA 与无敏感路径）及关键交互流程说明；
   - 若 UI 壳尚未成型，明确标明 `interactive_concept`，并描述你希望网站概念壳重点体现哪些真实交互细节。

### 交付物输出格式（参考模板，允许自由扩展字段）
- 请按 `intake/agent-collection-kit/DELIVERY_PACKET_TEMPLATE.json` 的结构输出一份 JSON 交付包（可自由增加新字段或新场景键，不必拘泥于既有 3 个场景），并在文末用自然语言补充：
  1. 本轮最值得官网作为「产品亮点 / 视觉锚点 / 动效展示」的 2–3 个真实工程突破；
  2. 哪些旧描述已经过时、需要网站删改或扩写新区块。
```

---

## Short Prompt Variant (For Quick Mid-Iteration Checkpoints)

```markdown
请基于当前最新提交（附 commit SHA），围绕 HFX-Revived 的真实测试日志输出一份轻量采集增量（参考 `DELIVERY_PACKET_TEMPLATE.json`，不限制字段）：
1. 本轮实测场景参数与双总线（Wi-Fi->NIC 与直连 USB）逐轨吞吐拆解及原始日志摘录；
2. 新增或状态变更的工程目标与细化能力（如实标明 `verified` / `in_progress` / `planned`）；
3. 是否已有可替换概念壳的真实桌面/Android 截图；
4. 建议官网调整或新增的展示区块与动效亮点。
```
