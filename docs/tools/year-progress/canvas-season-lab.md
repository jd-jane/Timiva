# Year Progress 2.0 — Canvas Season Lab Visual Checkpoint

> 日期：2026-11-29
> 範圍：`/preview/year-progress-canvas-season-lab/`（noindex · 不進 sitemap）
> 狀態：**Lab 階段性視覺與動態 checkpoint**。非正式頁面整合，不代表 Year Progress 2.0 完成、上線或正式 QA 通過。

來源：`src/lib/yearProgressMeshField.ts`（正式頁＋Lab 共用）。Lab 相容路徑：`src/scripts/lab/year-progress-canvas-mesh-field.ts` re-export。Mode E＝4×5 Catmull-Rom 雙三次、OKLab。

---

## 1. 採用狀態（務必區分）

| 類別 | 項目 | 說明 |
|---|---|---|
| **Lab 視覺候選** | Spring 4/15、Summer 7/15、Autumn 10/15 | 靜態 Anchor 已暫定接受 |
| **Lab 視覺候選** | Winter 1/15 **WRB**（暖色右下） | **Lab 預設**冬季 Anchor 與秋冬插值 |
| **Lab 視覺候選** | 全年日期插值 | Batch 16 循環；春夏沿用 Batch 11 |
| **Lab 視覺候選** | Batch 17 夏秋短弧 | 避免 60–70% 紫紅 |
| **Lab 視覺候選** | Batch 19 秋冬過渡 | 90% 凍結後線性走向 WRB，**不用** Batch 18 knots 起伏 |
| **Lab 視覺候選** | Batch 21 冬春雙 waypoint | **Lab 預設**冬春插值；Owner 已完成視覺確認 |
| **Lab 動態候選** | Flow Subtle（Batch 13 Directional × 0.5） | **Lab 預設**動態強度；開啟時不自動播放 |
| **歷史比較** | Winter 1/15 原版（暖色右上） | Lab 可切回；含 Batch 18 秋冬 bump |
| **歷史比較** | Batch 18 秋冬 late bump | 原版插值路徑；95%／99% 水平色帶 |
| **歷史比較** | 冬春原版線性 | 同格混色；構圖接近原地換色 |
| **歷史比較** | Batch 20 冬春單 waypoint | 16% 已接近春構圖；可切換比較 |
| **歷史比較** | Flow Preview | 部分日期會放大 Mesh 折角，不作主方案 |
| **歷史比較** | Batch 12 pulse | Normal／Debug 保留作歷史實驗 |
| **B1 Completed** | 正式 `/en/year-progress/`、`/zh/year-progress/` 靜態 Mesh＋H Early Dark | 當地日期、amount=0；單一 CSS mask；Owner Browser Review PASS；尚未 push／deploy |
| **B2 Completed** | 正式頁 Flow Subtle 自動播放 | directional ×0.5；80ms 自適應降頻；A／B 暫緩；尚未 push／deploy |

Lab 預設：Winter WRB、冬春 Batch 21、動態 Flow Subtle。開啟 Lab 仍停在既有日期（預設 4/15），Play／Pause 初始為 Pause。歷史比較請切對應按鈕。

本檔記錄的是 **Lab 視覺確認**，不是正式產品驗收。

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
| 冬春 · **預設 B21** | `mixWinterSpringSpatialB21` | Mid A＝2/15、Mid B＝3/15；Owner 已視覺確認 |
| 冬春 · 原版 | OKLab + prefer 弧；knots 線性 | 可切換比較 |
| 冬春 · B20 | `mixWinterSpringSpatial` | 單 waypoint 於 50%；可切換比較 |
| 春夏 | OKLab + prefer 弧；knots 線性 | prefer 春季 well（Batch 11） |
| 夏秋 | **短弧**（Batch 17） | prefer 金色會長弧穿紫紅 |
| 秋冬 · 原版 | `mixAutumnWinterLate` | 90% 前線性；之後 Batch 18 bump |
| 秋冬 · **WRB 預設** | `mixAutumnWinterWrb` | 90% 前與原版相同；之後線性走向 WRB、無 bump |

百分比對照（2026）：90%≈11/26、95%≈12/15、99%=12/31。秋冬跨度 Oct 15→Jan 15＝92 天；90% 凍結 `t=44/92`。

正式百分比／天數仍走 `src/lib/yearProgressMath.ts`，本 Lab 不改。

---

## 4. 已知不佳方案（不要再走）

```text
Mode A 橢圓 IDW：色塊呈橢圓，已由 Mode E Mesh 取代。
夏秋長弧 prefer：60–70% 右下出現紫紅。
Batch 18 上下壓縮 knots：95%／99% 呈水平兩層漸層。
繼續加大 Batch 18 變形：不改善構圖，只加深色帶。
Flow Preview 作主方案：部分日期會放大 Mesh 折角、折線或機械式色界。
加大 Flow 幅度：不需要；Subtle 已足夠自然。
```

---

## 5. 動態（Lab 候選）

```text
Flow Subtle：目前採用的 Lab 動態候選（Batch 13 Directional × 0.5）。
  Owner 觀看多個日期後，確認比 Preview 自然，較不易出現直角／折線。
  Lab 預設選中 Subtle；Play／Pause 初始仍為 Pause，不自動播放。
  正式頁目標（B0 已確認）：預設自動播放 Subtle；不顯示 Play／Pause。B2 Completed。
Flow Preview：保留測試與比較。部分日期會放大 Mesh 折角，不作主方案。
Batch 12 pulse：零均值正弦；t=0 回到靜態構圖。易呈原地呼吸。歷史實驗。
Batch 13 directional：只動內部 knots 相位，不改控制點顏色。演算法凍結。
Pause／amount=0：回到該日期靜態 Mesh。Flow 不改日期插值。
prefers-reduced-motion：停用自動動畫，維持靜態。
```

---

## 6. 未完成（正式產品，非 Lab）

```text
B0 規格已確認：docs/tools/year-progress/product-spec.md §3A／§21
B1 正式頁：Completed（靜態 Mesh＋H Early Dark；Owner Browser Review PASS）
B2 正式頁：Completed（80ms 自適應降頻；A／B 暫緩；尚未 push／deploy）
B3：Completed（正式頁 Theme 移除／固定白色系；Contrast Compare 選 A；非正式上線）
B4：Completed（正式頁回歸 QA；Owner Browser Review PASS）
B5：Completed（F Refined PNG；Owner Browser Review PASS）
B6-A：Completed（Owner Final Browser Review PASS）
B6-B：Pre-push Gate。尚未 push／deploy
部署（須另取得 Owner 明確 push 授權；checkpoint 不代表上線）
首頁視覺與動態改版（排在 Year Progress 2.0 正式整合之後）
```

保護：不改四季配色與 knots；不改 Batch 21 waypoint 與 Flow 幅度；保留原版／WRB、冬春原版／B20、Preview／B12 比較；不補丁修畫面；不改正式頁與其他 Lab。

Lab：`/preview/year-progress-canvas-season-lab/`（preview · noindex）
