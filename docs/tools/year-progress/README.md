# Year Progress / 今年進度

> 更新日期：2026-12-13
> 狀態：**Year Progress 2.0＝Production Complete／Deployed**。HEAD `69ba812`。Owner Production QA＝PASS。歷史 V2 Theme Layer 已被 2.0 取代。Lab checkpoint＝`eb02123`。

---

## 路由

```text
/en/year-progress/
/zh/year-progress/
```

正式網址：

```text
https://timiva.app/en/year-progress/
https://timiva.app/zh/year-progress/
```

## 分類

```text
Life Progress / 人生進度
```

Timiva V1 第四個核心工具，Life Progress 類別代表。

## 用途

Zero-input、full-bleed 的年度進度工具。打開頁面即可看見今年已走到哪裡、讀一句當月提醒，並以 12 段月份膠囊與當季 Canvas Mesh 感受年度節奏。

## 主要功能

```text
當年整數百分比
Days passed / days remaining
12 monthly pill segments
每月一句提醒（Markdown 遷移完成）
四季 Canvas Mesh（Spring／Summer／Autumn／Winter WRB；B11／17／19／21）
H Early Dark（44dvh → 138dvh；單一 CSS mask）
Flow Subtle（directional ×0.5；80ms 自適應；reduced-motion 靜態）
固定白色系 UI（Theme 已移除；Share URL 不帶 theme）
Share + Download Image（1080×1350 F Refined；點擊後動態載入）
EN / ZH · About / How to / FAQ / JSON-LD · Related Tools
```

## Commit 紀錄

```text
歷史 V2：
  f39f8bc — feat: add Year Progress V2
  20c379d — feat: integrate Year Progress links
2.0：
  583254c — Seasonal Canvas Mesh Lab
  eb02123 — Seasonal Flow Lab
  99976b7 — B1 Static Mesh
  eb8ac46 — B2 Flow Subtle
  37ab564 — B3 Fixed White UI
  dac6617 — B4 Regression QA
  6bdc248 — B5 PNG Download
  69ba812 — B6-B release readiness／Production Complete HEAD
```

## 站內整合

```text
toolsCatalog：year-progress available:true
Home 第四張卡片：year-progress
All Tools：Life Progress 分類下可見
四個正式工具 Related Tools 互連
Countdown Timer 已改為 shared catalog getRelatedTools()
自動化驗證：node scripts/validate-tool-link-integration.mjs
```

## Year Progress 2.0

```text
Production Complete／Deployed。
Release HEAD：69ba812。
push：2496a96..69ba812 Success。
Owner Production QA＝PASS（正式站 iPhone Safari）。
B1–B6 Completed。

B1：四季靜態 Mesh＋H Early Dark。
B2：Flow Subtle 自動播放；80ms 自適應降頻。
B3：Theme 移除；固定白色系；Share 不帶 theme。
B4：Share 線框基準；Mobile Landscape hover:none。
B5：F Refined 1080×1350 PNG；Download 點擊後載入；
    主結果優先；Mesh 180ms fade。
B6-A：Pre-release QA Completed。
B6-B：Production Release Completed。

HTTPS Web Share：Owner iPhone Safari 正式站 PASS。
驗證範圍僅該裝置／瀏覽器。

已知限制（non-blocking）：
  春夏部分白字對比可低於大字 3:1（不宣稱 WCAG AA 完整通過）；
  春夏 PNG TIMIVA 較淡（Owner 已接受）；
  iPhone Safari 偶爾短暫深色首幀（Owner 已接受）；
  iOS 圖片存入照片 App 依系統而異；
  跨午夜／長時間停留未完整實時測試；
  preview-indexability 18 vs 36＝validator 舊契約。
```

視覺基準： [canvas-season-lab.md](./canvas-season-lab.md)

## 相關文件

- [product-spec.md](./product-spec.md) — 現行 production 規格（2.0）＋歷史 V2／計畫紀錄（§3A／§21）
- [canvas-season-lab.md](./canvas-season-lab.md) — Year Progress 2.0 Lab 視覺與動態 checkpoint
- [產品架構](../../core/product-architecture.md)
- [站內連結整合](../../workflow/tool-link-integration.md)
- [專案現況](../../project/current-status.md)
- 計畫與驗收報告：`local-docs/plans/year-progress/`、`local-docs/reports/year-progress/`（local-only）
