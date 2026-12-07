# 成片验收与审片记录 — Gemini 4 Neon 立体书宣传短片

## 第 1 轮（最终交付版 `out/final.mp4`）

### 1. 技术检查（`inspect.mjs qa`）
规格：`1080×1080 · 30fps · 14.00s · audio required`
- `file decodes`：**PASS**（420 帧，14.00s）
- `size`：**PASS**（1080×1080）
- `fps`：**PASS**（30.00 fps）
- `duration`：**PASS**（14.000s）
- `frame count matches duration × fps`：**PASS**（420 vs 420）
- `audio track present`：**PASS**（yes）
- `no black frames`：**PASS**（none）
- `loudness −14 ± 1.5 LUFS`：**PASS**（-14.2 LUFS）
- `true peak ≤ −1 dBTP`：**PASS**（-1.4 dBTP）
- `render.mjs --determinism`：**PASS**（6 组乱序帧逐像素一致）
- `inspect.mjs motion`：`dead air: none`，`black frames: none`，`flash frames: none`；各镜 `still ~60–64%` 精确匹配 12fps 不规则定格抽帧在 30fps 容器中的设计预期。
- `render.mjs --text-check`：无 DOM/Canvas 裁切或重叠告警（WebGL 纹理内嵌双语文案均已通过 24 格抽帧图与手机尺寸图人工逐帧目视复核）。
- 渲染用时：55.6s（3 workers，平均 132 ms/帧）。

### 2. 制作方自审观察（基于 `qa/final-sheet.png`、`qa/final-phone.png`、`qa/strip-9.5.png`、`out/poster.png`、`qa/music-wave.png`、`qa/music-spectrum.png`）
- **开场**：0.0–2.0s 暖光胡桃木桌与散落灰白单页环绕深蓝布面烫金硬壳书《GEMINI 4 · NEON》，0.45s 起优雅翻开 90°，材质辨识度与抓人度强。
- **节奏与密度**：14 秒严格对齐 7 小节 120 BPM，三根拉条按 2.15s / 5.50s / 8.75s 依次展开，第 9.25–9.50s 留出清晰的 250ms 静默呼吸凹陷（-21.5 dB），结尾 12.0–14.0s 刻意定格 2.0s（已声明于 `HOLDS`）。
- **运动质感**：全程遵循 12fps 不规则定格抽帧 + 手作微抖动 + 弹性过冲弹起，Shot 2 折纸指针摆动定格、Shot 3 瓦楞双齿轮转动与 4 联纸风琴波浪折展、Shot 4 6 道拱门多米诺弹起连贯自然，无闪帧、无穿模。
- **内容变化与镜头承接**：全片一镜到底共用同一本胡桃木桌立体书舞台，空间承接连续；前层退场与新机关立起过渡干净。
- **构图与可读**：1:1 方形构图饱满，手机尺寸图（`qa/final-phone.png`）下「NEON / 主力均衡」「快而深 · SPEED × DEPTH」「1M CONTEXT · 百万上下文」「GEMINI 4 NEON」均清晰可读，无溢出或重叠；仅纸风琴卡片内的小号副词（PARSE/PLAN/VERIFY/SOLVE）及拱门肩部微字（`1,000,000 TOKENS`）在极小缩略图下属细节纹理级辅助字。
- **内容与数字口径**：仅使用经核实的 Gemini 4 Neon 定位（Hydrogen / Neon / Carbon 家族定位、兼顾速度与近前沿编程推理、统一 1M 上下文窗口），未编造任何跑分数字。
- **记忆点**：第 9.50s 纸雕背板镂空灯箱通电绽放电光青蓝与星芒紫背光，6 道 1M 拱门与 3D 折纸四芒星在光柱中升起，`strip-9.5.png` 验证切入利落干净。
- **风格一致与反俗套**：完整守住手作定格立体书工艺，翻掉「海浪/山峦」与「结尾合书」俗套，未踩中任何禁止清单项。
- **音画关系**：`audio.mjs check` 全项通过（-14.1 LUFS / 真峰值 -1.4 dBFS / 9.50s 呼吸凹陷 -21.5 dB、抬升 +7.5 dB），尾音自然收束；受限于无扬声器试听条件，最终听感仍需用户本人开声终审。
- **完成度**：无黑帧、无闪帧、无穿帮，敞开发光落版收束完整。

### 3. 独立审片（子 Agent）意见
独立审片人（未接触任何源码与制作过程，仅审阅 6 份成片材料 `final-sheet.png`、`final-phone.png`、`strip-9.5.png`、`poster.png`、`music-wave.png`、`music-spectrum.png`）结论摘要：
- **总评**：无致命硬伤，整体创意辨识度与手工立体书美术完成度很高，基本达到一句话目标；可验证项均未踩中禁止清单；核心主标题与主卡在手机端清晰抓眼。
- **记录在案的可选精修观察（交付时如实同步给用户）**：
  1. **[中] 转场空舞台间隙与 9.5s 起势紧凑度**：开书后 `1.2–2.1s`、`5.6–5.9s` 及 `9.0–9.5s` 存在短暂空舞台过渡（其中 `9.25–9.50s` 为刻意留白呼吸）；如追求更紧凑节奏，可让拉条与机关起势略微重叠。
  2. **[中] 场景二高度与小字**：`6.1–8.5s` 代码卡与四折风琴高度偏低且二级小字（`PARSE/PLAN/VERIFY/SOLVE`）在手机极小缩略图下主要起质感装饰作用。
  3. **[中] 结尾四芒星材质反差与顶牌间距**：`10.2–14.0s` 亮青四芒星与亮青灯箱背光色相接近，若希望纸雕实体感更强，可将星体材质调向暖白卡纸配青蓝边缘光，并微调顶牌上沿留白。
  4. **[轻] 局部微对比度**：`Carbon` 暗棕卡辅助字、拱门内层被前柱部分遮挡的 `100K` 微标、拉条底部 `▼ PULL ▼` 在手机小图下可读性有限；前排拱门脚柱与底页可增加柔和接触阴影。
  5. **[轻] 音频呼吸与尾音斜率**：`9.18–9.45s` 接近完全数字静音（配合 DROP 呼吸设计），`13.45s` 尾音收窄偏快。
- **需用户亲看实听确认的 3 处**：
  1. `9.15–9.90s` 静音抽气与开关咔嗒、灯箱通电及拱门弹起的真实声画咬合体感；
  2. 全片 12fps 手作定格缓动、场景二齿轮咬转生动度及 `11.5s` 前景牌退场顺滑度；
  3. D Lydian 八音盒/木琴与霓虹合成音色的真实听感，以及 `13.45–14.0s` 收尾是否利落自然。


---

## 第 2 轮（v2 60fps 丝滑动画 + 全优势微距特写版 `out/final.mp4`）

### 1. 改版改动摘要
- 彻底去除 12fps 抽帧步进、每帧微抖动、边缘沸腾与曝光闪烁，升级为 **60fps 连续丝滑弹簧/缓动动画 + 动态微距浅景深**。
- 书本打开后，为每一项优势设计专属微距特写摄影机运动：
  1. `1.75–5.20s` 推近至 `NEON 主力均衡` + `THE SWEET SPOT · 平衡之选` 机械指针完整特写，伴柔和 3D 视差环绕；
  2. `5.20–8.65s` 先给左侧 `</> CODE · 疾速编码` + 顺滑旋转卡纸双齿轮微距特写，再丝滑横摇至右侧 4 联 Z 折风琴（`STEP 01–04`）完整大特写；
  3. `8.65–11.45s` 低机位中轴探入 1M 纸雕拱门隧道 + 暖白折纸四芒星 + `1M CONTEXT · 百万上下文` 灯箱通电特写；
  4. `11.45–14.00s` 丝滑拉远回归 1:1 精装立体书英雄全景定格。
- 同步采纳第 1 轮独立审片优化项：收紧空舞台转场间隙、9.50s 亮灯与第一道拱门瞬时同步起势、提升 Carbon 卡片对比度、将四芒星改为暖白折叠卡纸配青蓝边缘光以拉开背光材质反差、清除内层拱门遮挡微字、补足前排拱门落地阴影条、抬升顶牌留白并柔化尾音衰减。

### 2. 技术检查（`inspect.mjs qa`）
规格：`1080×1080 · 60fps · 14.00s · audio required`
- `file decodes`：**PASS**（840 帧，14.00s）
- `size`：**PASS**（1080×1080）
- `fps`：**PASS**（60.00 fps）
- `duration`：**PASS**（14.000s）
- `frame count matches duration × fps`：**PASS**（840 vs 840）
- `audio track present`：**PASS**（yes）
- `no black frames`：**PASS**（none）
- `loudness −14 ± 1.5 LUFS`：**PASS**（-14.2 LUFS）
- `true peak ≤ −1 dBTP`：**PASS**（-1.4 dBTP）
- `render.mjs --determinism --fps 60`：**PASS**（6 组乱序帧逐像素一致）
- `inspect.mjs motion`：`dead air: none`、`black frames: none`、`hard cuts: 0`（全片 14.00s 一镜到底）、`flash frames: none`；活跃特写段 `still` 降至 6%–21%，落版定格保持 65%。
- 渲染用时：110.5s（3 workers，840 帧，平均 132 ms/帧）。

### 3. 成片复核观察（基于 `qa/final-v2-sheet.png`、`qa/final-v2-phone.png`、`qa/strip-v2-9.5.png`、`out/poster.png`）
- 手机信息流 6 格图（`qa/final-v2-phone.png`）每一格核心文案与二级步骤字（`PARSE/PLAN/VERIFY/SOLVE`、`</> CODE · 疾速编码`、`1,000,000 TOKENS`、`1M CONTEXT · 百万上下文`、`GEMINI 4 NEON`）均清晰锐利、零裁切、零重叠。
- `qa/strip-v2-9.5.png` 验证第 9.50s 亮灯即同步弹起第一道拱门，暖白折纸四芒星在青蓝背光中立体折痕分明。
- 音频 `audio.mjs check` 零警告通过（-14.1 LUFS / 真峰值 -1.4 dBFS / 9.50s 呼吸凹陷 -21.6 dB、抬升 +7.3 dB）；实际听感仍请用户开声终审。
