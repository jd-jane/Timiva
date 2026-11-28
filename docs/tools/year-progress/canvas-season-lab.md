# Year Progress 2.0 — Canvas Season Lab Visual Checkpoint

> 日期：2026-11-28
> 範圍：`/preview/year-progress-canvas-season-lab/`（noindex · 不進 sitemap）
> 狀態：**Lab 四季 Mesh 視覺 checkpoint**。非正式頁面整合，不代表 Year Progress 2.0 完成。

來源：`src/scripts/lab/year-progress-canvas-mesh-field.ts`。Mode E＝4×5 Catmull-Rom 雙三次、OKLab。

---

## 1. 採用狀態（務必區分）

| 類別 | 項目 | 說明 |
|---|---|---|
| **Lab 視覺候選** | Spring 4/15、Summer 7/15、Autumn 10/15 | 靜態 Anchor 已暫定接受 |
| **Lab 視覺候選** | Winter 1/15 **WRB**（暖色右下） | **Lab 預設**冬季 Anchor 與秋冬插值 |
| **Lab 視覺候選** | 全年日期插值 | Batch 16 循環；春夏沿用 Batch 11 |
| **Lab 視覺候選** | Batch 17 夏秋短弧 | 避免 60–70% 紫紅 |
| **Lab 視覺候選** | Batch 19 秋冬過渡 | 90% 凍結後線性走向 WRB，**不用** Batch 18 knots 起伏 |
| **歷史比較** | Winter 1/15 原版（暖色右上） | Lab 可切回；含 Batch 18 秋冬 bump |
| **歷史比較** | Batch 18 秋冬 late bump | 原版插值路徑；95%／99% 水平色帶 |
| **尚未確認** | Batch 12 pulse、Batch 13 directional | 實驗保留；未過全年視覺與效能 |
| **未開始** | 正式 `/en/year-progress/`、`/zh/year-progress/` 整合 | 正式頁仍為 V2 Theme Layer |

Lab 預設 `Winter 右下暖色`（WRB）。開啟 Lab 仍停在既有日期（預設 4/15），不是強制 1/15。歷史比較請切 **Winter 原版**。

---

## 2. 四季 Anchor

日期皆為曆日當天 `t=0`。控制點與 knots **凍結**，本 checkpoint 後不因畫面微調再改。

| 季節 | 日期 | knots COL | knots ROW | 色彩方向 | 中央 well |
|---|---|---|---|---|---|
| Spring | 4/15 | `0, 0.2, 0.46, 0.71, 1` | `0, 0.23, 0.52, 1` | 黃綠主調；左上黃；右側青綠 | `hsl(88, 38, 40)` |
| Summer | 7/15 | `0, 0.22, 0.49, 0.73, 1` | `0, 0.19, 0.47, 1` | 彈珠汽水／水藍；黃在左下偏中 | `hsl(174, 46, 42)` |
| Autumn | 10/15 | `0, 0.24, 0.5, 0.85, 1` | `0, 0.22, 0.48, 1` | 暖咖啡；鼠尾草霧綠；霧藍只在右下 | `hsl(18, 28, 34)` |
| Winter 原版 | 1/15 | `0, 0.22, 0.5, 0.74, 1` | `0, 0.28, 0.48, 1` | 霧藍／灰藍；暖杏在**右上** | `hsl(210, 12, 40)` |
| Winter WRB | 1/15 | 同原版 | 同原版 | 同色盤精神；暖杏改**右下** | 同原版 |

WRB 相對原版只改四點：R0C3 灰米、R1C3 冷灰、R3C3 柔杏、R3C4 灰沙。左側與中央不變。

---

## 3. 全年插值

循環：Winter 1/15 → Spring 4/15 → Summer 7/15 → Autumn 10/15 → 翌年 Winter 1/15。
12/31 與 1/1 同屬秋冬段相鄰兩天。平年 slider 0–364；閏年 0–365。

| 段 | 混色 | 備註 |
|---|---|---|
| 冬春、春夏 | OKLab + prefer 弧；knots 線性 | 春夏 prefer 春季 well（Batch 11） |
| 夏秋 | **短弧**（Batch 17） | prefer 金色會長弧穿紫紅 |
| 秋冬 · 原版 | `mixAutumnWinterLate` | 90% 前線性；之後 Batch 18 bump |
| 秋冬 · WRB | `mixAutumnWinterWrb` | 90% 前與原版相同；之後線性走向 WRB、無 bump |

百分比對照（2026）：90%≈11/26、95%≈12/15、99%=12/31。秋冬跨度 Oct 15→Jan 15＝92 天；90% 凍結 `t=44/92`。

正式百分比／天數仍走 `src/lib/yearProgressMath.ts`，本 Lab 不改。

---

## 4. 已知不佳方案（不要再走）

```text
Mode A 橢圓 IDW：色塊呈橢圓，已由 Mode E Mesh 取代。
夏秋長弧 prefer：60–70% 右下出現紫紅。
Batch 18 上下壓縮 knots：95%／99% 呈水平兩層漸層。
繼續加大 Batch 18 變形：不改善構圖，只加深色帶。
```

---

## 5. 動態（尚未確認）

```text
Batch 12 pulse：零均值正弦；t=0 回到靜態構圖。易呈原地呼吸。
Batch 13 directional：只動內部 knots 相位，不改控制點顏色。
限制：tensor-product 無法發明第三種空間布局；未做全年日期＋動態聯驗；
      未做低階手機效能與 reduced-motion 全年驗收。
Lab 仍可 Play／Pause、B12 Normal／Debug、Flow Preview／Subtle。
```

---

## 6. 未完成

```text
全年動畫視覺與效能（含 Batch 13 Directional Flow）
正式 Year Progress 頁整合（Theme Layer／Canvas 背景）
首頁視覺與動態改版（排在 Year Progress 2.0 正式整合之後）
```

保護：不改四季配色與 knots；不改已確認插值；保留原版／WRB 與 Batch 18／19 比較；不補丁修畫面；不改正式頁與其他 Lab。

Lab：`/preview/year-progress-canvas-season-lab/`（preview · noindex）
