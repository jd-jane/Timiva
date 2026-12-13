# Year Progress / 今年進度

> 更新日期：2026-12-13
> 狀態：**V2 正式頁已部署**。Year Progress 2.0＝**B1–B5 Completed；B6-A Completed；B6-B Pre-push Gate**（尚未 push／deploy）。Lab checkpoint＝`eb02123`。

---

## 路由

```text
/en/year-progress/
/zh/year-progress/
```

## 分類

```text
Life Progress / 人生進度
```

Timiva V1 第四個核心工具，Life Progress 類別代表。

## 用途

Zero-input、full-bleed 的年度進度工具。打開頁面即可看見今年已走到哪裡、讀一句當月提醒，並以 12 段月份膠囊感受年度節奏。

## 主要功能

```text
當年整數百分比
Days passed / days remaining
12 monthly pill segments
每月一句提醒（Markdown 遷移完成）
Share（2.0 B3：URL 不帶 theme；舊 ?theme= 靜默忽略）
Download Image（B5 Completed：1080×1350 PNG／F Refined）
固定白色系 UI（B3 Completed）
EN / ZH · About / How to / FAQ / JSON-LD · Related Tools
B0–B3 standalone QA 完成
```

## Commit 紀錄（rebuild/main）

```text
f39f8bc — feat: add Year Progress V2（工具本體）
20c379d — feat: integrate Year Progress links（站內連結整合）
```

## 站內整合（本地已完成，待 push）

```text
toolsCatalog：year-progress available:true
Home 第四張卡片：year-progress
All Tools：Life Progress 分類下可見
四個正式工具 Related Tools 互連
Countdown Timer 已改為 shared catalog getRelatedTools()
自動化驗證：node scripts/validate-tool-link-integration.mjs
```

## 待辦（非 blocking）

```text
Owner 授權後 push / deploy
HTTPS 環境下 Share 成功驗證
```

## Year Progress 2.0

```text
現行 production：V2 Theme Layer（Theme 切換＋Share ?theme=）。
已確認目標（B0）：當天季節 Mesh、Flow Subtle 自動播放、
  固定白色系 UI、移除 Theme、Share 不帶 theme、Download Image（B5）。
Lab checkpoint eb02123：春夏秋 Anchor、Winter WRB、B11／17／19／21、Flow Subtle。
比較模式仍留在 Lab：Winter 原版、B18、冬春原版、B20、Flow Preview、B12。
B1：Completed。正式頁靜態季節 Mesh；H Early Dark 單一 CSS mask。
B2：Completed。Flow Subtle directional ×0.5；80ms 自適應降頻；A／B 暫緩。
B3：Completed。Theme 已移除；固定白色系；Share 不帶 theme；Contrast Compare 選 A。
B4：Completed。Owner Browser Review PASS。
  Share 對齊 Event Countdown 線框；Mobile Landscape 已加 hover: none。
已知限制：春夏部分白色主結果取樣可低於 3:1（非 WCAG 完整判定）；
  HTTPS Web Share 未實測；跨午夜／長時間停留未完整實時測試。
B5：Completed。
  Visual Design Owner PASS（F Refined Highlight Glass）。
  PNG Export Integration PASS。
  Mobile Initial Render PASS with notes。
  Mesh Fade-in PASS with notes。
  Design Assistant Gate PASS with notes。
  Owner iPhone Safari Browser Review PASS。
  1080×1350 PNG；Download 點擊後載入；主結果優先；Mesh 180ms fade。
  已知：iPhone 偶爾極短暫深色首屏；Owner 已接受。
B6-A：Completed。READY FOR OWNER FINAL REVIEW。Owner Final Browser Review PASS。
B6-B：Pre-push Gate。方案 A 一次發布。尚未 push／deploy。非正式上線。
```

視覺基準： [canvas-season-lab.md](./canvas-season-lab.md)

## 相關文件

- [product-spec.md](./product-spec.md) — 現行 production 規格＋Year Progress 2.0 目標（§3A）與 B1–B6（§21）
- [canvas-season-lab.md](./canvas-season-lab.md) — Year Progress 2.0 Lab 階段性視覺與動態 checkpoint
- [產品架構](../../core/product-architecture.md)
- [站內連結整合](../../workflow/tool-link-integration.md)
- [專案現況](../../project/current-status.md)
- 計畫與驗收報告：`local-docs/plans/year-progress/`、`local-docs/reports/year-progress/`（local-only）
