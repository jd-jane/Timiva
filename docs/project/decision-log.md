# Timiva Decision Log

> 用途：記錄已確認的產品、設計、技術、SEO、法務與工作流決策。
> 原則：只記錄「之後會影響判斷」的決策，不記錄每個小修改細節。

---

## 2026-12-13 — Year Progress 2.0 Production Complete／Deployed

### 背景

```text
B1–B5 Completed。
B6-A Final Pre-release QA Completed。
B6-A Owner Final Browser Review PASS。
B6-B push 2496a96..69ba812 Success。
正式網站已提供 Year Progress 2.0。
Owner iPhone Safari Production QA PASS。
```

### 決策

```text
Year Progress 2.0＝Production Complete／Deployed。
B1–B6 Completed。
Release HEAD：69ba812。
Owner Production QA＝PASS（iPhone Safari 正式站）。

正式網址：
  https://timiva.app/en/year-progress/
  https://timiva.app/zh/year-progress/

發布範圍＝方案 A（B1–B5 一次上線）：
  四季 Canvas Mesh＋H Early Dark；
  Flow Subtle；固定白色系／Theme 移除；
  Share 線框＋Landscape compact；
  F Refined 1080×1350 PNG；
  首屏主結果優先；180ms Mesh fade。

部署：Cloudflare Pages 自動部署。
無 Cloudflare Dashboard 直接存取證據。
正式部署確認依據＝新版本已在正式網站提供服務，
且 Owner iPhone Safari Production QA＝PASS。

HTTPS Web Share：Owner 於正式站 iPhone Safari 驗證 PASS。
驗證範圍僅該裝置／瀏覽器。

已知限制（non-blocking，不重開 B6）：
- 春夏主結果部分白字對比低於大字 3:1；不宣稱 WCAG AA 完整通過。
- 春夏 F Refined PNG 的 TIMIVA 較淡；Owner 已接受。
- iPhone Safari 偶爾短暫深色首幀；Owner 已接受。
- iOS Safari 圖片存入照片 App 的行為依系統而異。
- 跨午夜／長時間背景恢復未完整實時測試。
- preview-indexability expected 18／actual 36＝validator 舊契約。

Current Next Action：Homepage Visual／Motion Refresh（尚未開始）。
本輪不啟動首頁改版。
```

### 依據

```text
B6-B Production Release & Final Closeout
Owner iPhone Safari Production QA PASS
docs/tools/year-progress/product-spec.md §3A／§21
```

---

## 2026-12-13 — Year Progress 2.0 B6-B Pre-push Gate（尚未 push）

### 背景

```text
B1–B5 Completed。
B6-A Final Pre-release QA Completed。
B6-A Readiness＝READY FOR OWNER FINAL REVIEW。
B6-A Owner Final Browser Review＝PASS。
Owner 確認方案 A：B1–B5 一次發布，Download Image 不延後。
B6-B 授權僅及發布文件與 Pre-push Gate，尚未授權 push／deploy。
```

### 決策

```text
B6-A＝Completed。
Owner Final Browser Review＝PASS。
B6-B＝Pre-push Gate。尚未 push。尚未 deploy。
Year Progress 2.0 尚未正式上線。

發布範圍＝方案 A（B1–B5 全部）：
  四季 Mesh＋H Early Dark；Flow Subtle；固定白色系；
  Share 線框＋Landscape hover:none；F Refined PNG；
  首屏主結果優先；180ms Mesh fade。

待發布 commits（origin/main 2496a96 之後）：
  583254c Lab mesh
  eb02123 Lab flow
  99976b7 B1
  eb8ac46 B2
  37ab564 B3
  dac6617 B4
  6bdc248 B5
  加上本輪 docs-only release-readiness commit

已知限制維持 non-blocking（見 B5 Completed）。
preview-indexability 18 vs 36＝validator 舊契約，正式 sitemap 36、無 Preview。
Cloudflare Pages 於 push origin/main 後可能自動部署。
必須另取得 Owner 明確 push 授權。
```

### 依據

```text
B6-B Production Release & Verification
B6-A QA：local-docs/reports/year-progress/b6-a-pre-release-qa.md
Owner Final Browser Review PASS
```

---

## 2026-12-13 — Year Progress 2.0 B5 Download Image Completed

### 背景

```text
B5-A Visual Design PASS（F Refined Highlight Glass）。
B5-B PNG Export Integration PASS。
Mobile Initial Render PASS with notes。
Mesh Fade-in Refinement PASS with notes。
Owner iPhone Safari Browser Review PASS。
```

### 決策

```text
B5 Download Image＝Completed。
Visual Design＝Owner PASS。
PNG Export Integration＝PASS。
Mobile Initial Render＝PASS with notes。
Mesh Fade-in＝PASS with notes。
Design Assistant Gate＝PASS with notes。
Owner Browser Review＝PASS。

正式 PNG：1080×1350／4:5／F Refined／點擊時當地日期。
正式頁與 Preview 共用 src/lib/yearProgressDownloadImage.ts。
Download 點擊後才動態載入；Share 並列、線框基準不變。
主結果優先顯示；Mesh 180ms fade 先提交 opacity 0 再 ready。
不提供自訂日期、多尺寸、多材質或圖片編輯器。

已知限制（non-blocking，不得寫成全部 PASS）：
- 春夏主結果部分白字對比取樣低於大字 3:1；不宣稱 WCAG AA 完整通過。
- 春夏 TIMIVA 在 Fit 尺寸下相對較淡；Owner 已接受下載圖設計。
- iPhone Safari 偶爾仍有極短暫深色初始畫面；Owner 已接受改善後體驗。
- validate-preview-indexability sitemap expected 18／actual 36（全站既有）。
- HTTPS 原生 Web Share 尚未完整實測。
- iOS Safari 圖片儲存行為依系統而異，不保證直接存入照片 App。
- 跨午夜 hidden／visible 與長時間停留尚未完整實時測試。

B6 尚未開始。Year Progress 2.0 尚未完成、尚未正式上線。
本輪不 push／不 deploy。
```

### 依據

```text
B5 Final Closeout & Checkpoint
Owner iPhone Safari Browser Review PASS
docs/tools/year-progress/product-spec.md §3A Download Image／§21 B5
```

---

## 2026-12-13 — Year Progress 2.0 B5 Targeted Fix：Mesh 180ms fade 需先提交 opacity 0

### 背景

```text
Owner iPhone Safari：主結果已能先顯示，
但四季 Mesh 有時突然跳出，不是自然淡入。
```

### 決策

```text
Root cause：180ms fade 常未觸發（Type B），不是 180ms 太短。
transition 原本只寫在 ready 狀態；Safari 把 opacity 0 與 1
併進同一個可見 paint，跳過 CSS transition。

最小修正：
- transition 寫在初始 canvas（opacity 0）
- ready 只負責 opacity 1
- markMeshReady 等一幀 committed opacity 0 再切 ready
- 維持 180ms；不新增第二套動畫；不改 Mesh／Download 視覺

後續：Owner iPhone Safari Browser Review PASS；見 B5 Completed。
```

### 依據

```text
B5 Targeted Fix｜Mobile Mesh Fade-in Refinement
Owner iPhone Safari：連續重整仍見 Mesh 跳出
```

---

## 2026-12-13 — Year Progress 2.0 B5 Targeted Fix：首屏主結果不再等待 Mesh

### 背景

```text
Owner iPhone Safari：首次開啟先出現深色空白首屏，
Timiva 返回與 Share／Download 已在，主結果與 Mesh 尚未出現，
之後才一起顯示。不是正常淡入，也不是 PNG 下載速度。
```

### 決策

```text
Root cause：
1. is-pending 隱藏主結果，直到 JS 寫入正確當地數字。
2. 同一輪同步執行 Mesh sampling，瀏覽器無法先畫主結果。
3. B5 Download Image 靜態 import 把匯出模組綁在首屏模組圖上。

最小修正：
- year-progress-boot 先 reveal 正確數字並解除 pending
- Mesh runtime 延後載入；首次 Mesh 等到下一幀
- Download Image 改為點擊後 dynamic import
- 不顯示錯誤百分比；不新增 skeleton／spinner
- Flow 仍為單一 tickSession；額外 rAF 僅用於首幀 Mesh defer

後續：Owner iPhone Safari Browser Review PASS；見 B5 Completed。
```

### 依據

```text
B5 Targeted Fix｜Mobile Initial Render / Dark Blank First Screen
Owner iPhone Safari 實機觀察
```

---

## 2026-12-13 — Year Progress 2.0 B5-B PNG Export submitted for Owner Browser Review

### 背景

```text
B5-A Owner Visual Design PASS：F Refined Highlight Glass、1080×1350、
Owner 已確認文字字級與位置。
Owner 授權 B5-B 正式 PNG Download 整合。
```

### 決策

```text
後續：B5 Completed（Owner Browser Review PASS）。

正式輸出鎖定 B5-A F Refined；Preview 與正式 PNG
共用 src/lib/yearProgressDownloadImage.ts。
Download 與 Share 並列，左到右為 Share、Download。
沿用 Event Countdown 線框 Utility Control。
英文單複數：1 day passed／1 day remaining。
檔名：timiva-year-progress-YYYY-MM-DD.png。
字體未就緒或 toBlob 失敗時顯示 Download failed，不輸出錯誤字型。
```

### 依據

```text
B5-B PNG Export Integration
docs/tools/year-progress/product-spec.md §3A Download Image／§21 B5
```

---

## 2026-12-12 — Year Progress 2.0 B4 Regression QA Completed

### 背景

```text
B1／B2／B3 checkpoints 完整：99976b7／eb8ac46／37ab564。
B4 技術 QA、Targeted Agent Review、Design Assistant Gate
均 PASS with notes。
Owner Final Browser Review PASS。
```

### 決策

```text
B4 Full Regression QA＝Completed。
Implementation／Regression＝PASS with notes。
Validators／Build＝PASS；另有已知全站 validator failure。
Targeted Agent Review＝PASS with notes。
Design Assistant Gate＝PASS with notes（Share 線框＋RWD 兩項）。
Owner Browser Review＝PASS。

B4 兩項 Targeted Fix 納入本 checkpoint：
1. Share 對齊 Event Countdown 線框基準
   （Default bg-white/5 · border-white/10；Desktop 44px；
    Mobile Landscape 32px；單顆置中；URL 不含 theme）。
2. Mobile Landscape compact 增加 hover: none
   （layout-system §6.0.3；寬桌面低高度維持 Desktop；
    真機橫式維持 compact；直式不變）。

已知限制（non-blocking，不得寫成已通過）：
- 春夏白色主結果部分取樣低於 3:1；Owner Visual Acceptance PASS；
  不可宣稱 WCAG AA 完整通過。
- validate-preview-indexability sitemap count expected 18 / actual 36
  （全站既有問題；B4 不處理）。
- HTTPS 原生 Web Share 尚未實際驗證。
- 跨午夜 hidden／visible、長時間停留尚未完整實時測試。

B5 Download Image 尚未開始。
B6 尚未開始。
Year Progress 2.0 尚未完成、尚未正式上線。
本 checkpoint 不 push、不 deploy。
```

### 依據

```text
B4 Final Closeout & Checkpoint
Owner Final Browser Review PASS
  （手機直式／橫式、Share 線框、寬桌面低高度 RWD）
docs/tools/year-progress/product-spec.md §3A／§21 B4
local-docs/reports/year-progress/b4-regression-qa.md
```

---

## 2026-12-12 — Year Progress Mobile Landscape 對齊 §6.0.3 hover: none

### 背景

```text
Owner B4 Browser Review：寬桌面高度約 700px 以下時，
Year Progress 誤進手機橫式精簡版面（百分比縮小、月誌／膠囊隱藏、Share 32px）。
原因是 tool-local compact MQ 使用 bare
orientation + max-height:700 + max-width:1200，缺少 hover: none。
```

### 決策

```text
Year Progress 精簡 compact 改用 Timiva 已確認的 Mobile Landscape gate：
orientation:landscape + max-height:700px + max-width:1200px + hover: none。
對齊 Date Range V2／layout-system §6.0.3；不新增工具專屬 breakpoint。
寬桌面短高度維持 Desktop；允許捲動，不隱藏內容。
真機 hover:none 橫式維持既有精簡。
B4 仍等待 Owner Browser Review；尚未 Completed。
```

### 依據

```text
Owner B4 Targeted Fix｜Wide Desktop / Short Viewport RWD
docs/standards/layout-system.md §6.0.3
Date Range V2 canonical landscape MQ
```

---

## 2026-12-12 — Year Progress Share 對齊 Event Countdown 線框膠囊

### 背景

```text
Owner B4 Browser Review：Share 仍有深色填色。
來源是 B3 留下的 Mist tool-local tokens，不是共用 baseline。
```

### 決策

```text
Year Progress Share 採用 Event Countdown 已確認的線框膠囊視覺。
Default：border-white/10 · bg-white/5 · text-slate-300 · backdrop-blur-sm。
Hover／Focus-visible 使用與 Event Countdown 相同的色值。
不複製 Event Countdown 全部 tool-local CSS。
不修改 shared Utility Capsule baseline。
保留 Year Progress 單顆置中與既有尺寸／橫式 compact 幾何。
B4 仍等待 Owner Browser Review；尚未 Completed。
```

### 依據

```text
Owner B4 Targeted Fix｜Share Button Visual Baseline Alignment
```

---

## 2026-12-12 — Year Progress 2.0 B4 Full Regression QA submitted for Owner Browser Review

### 背景

```text
B1／B2／B3 checkpoints 完整：99976b7／eb8ac46／37ab564。
Owner 授權開始 B4。B4 是 QA，不是新功能。
```

### 決策

```text
B4 技術 QA 完成，無 blocking issue。
尚未標記 B4 Completed。尚未建立 B4 checkpoint。
提交 Owner Final Browser Review。
本輪不改產品規格；不暗化、不補季節文字配色、不採用 Contrast Compare B。
已知限制維持：春夏部分白色主結果取樣可低於大字 3:1；非 WCAG AA 宣稱。
既有 validate-preview-indexability sitemap URL count 18 vs 36
  為全站歷史問題，B4 不修正。
B5／B6 尚未開始。不 commit／不 push／不 deploy。
```

### 依據

```text
B4 Full Regression QA
local-docs/reports/year-progress/b4-regression-qa.md
docs/tools/year-progress/product-spec.md §3A／§21 B4
```

---

## 2026-12-12 — Year Progress 2.0 B3 Theme Removal & Fixed White UI Completed

### 背景

```text
B1／B2 已 Completed（99976b7／eb8ac46）。
Owner Browser Review 接受固定白色系與單顆 Share 置中。
Contrast Compare：採用 A Current；不採用 B Subtle。
```

### 決策

```text
B3 Theme Removal & Fixed White UI＝Completed。
Implementation／Validators／Build／Design Assistant Gate PASS with notes／
Owner Browser Review PASS。
只移除 Year Progress 專屬 Theme；不改 Event Countdown 或其他工具 Theme。
舊 ?theme= 靜默忽略；不讀寫、不清除 timiva.yearProgress.state。
Share URL 不再附帶 ?theme=；單顆 Share 過渡版面接受。
固定白色系：主結果 rgb(248 250 252)；不加入局部 Canvas 暗化。
Contrast Compare 選 A；不採用 B 的 sRGB multiply。
Owner Visual Acceptance＝PASS。
WCAG Contrast Conformance＝尚未完整驗證，不得宣稱 PASS。
已知限制：春夏部分背景區域的白色主結果取樣
  （特定 viewport／日期／Flow 相位；非完整頁面判定）
  可低於大字 3:1 參考門檻（Spring A 最低約 2.35:1；Summer A 最低約 2.34:1）。
後續正式無障礙檢查須保留此項；本次不另做背景處理。
B4／B5／B6 尚未開始。Year Progress 2.0 尚未完成、尚未上線。
```

### 依據

```text
B3 Final Closeout & Checkpoint
Owner 確認：固定白色系、單顆 Share、Contrast Compare 選 A
docs/tools/year-progress/product-spec.md §3A／§21 B3
```

---

## 2026-12-12 — Year Progress 2.0 B2 Flow Subtle Completed

### 背景

```text
B2 Flow Subtle 已接入正式 EN／ZH。
Owner Browser Review 視覺 PASS（緩慢流動、無跳色閃爍、與 B1 靜態基準一致）。
效能策略先前停在 Performance Decision Gate。
```

### 決策

```text
B2 Flow Subtle＝Completed。
Implementation／Validators／Build／Design Assistant Gate PASS with notes／
Owner Browser Review／Performance Decision 均 PASS。
正式效能策略：80ms 自適應降頻；
  lastSampleMs > 22 → interval = clamp(85, 200, round(ms × 4))；最大 200ms。
A／B 靜態退回暫緩採用，保留候選與測試證據，不接入正式 rAF。
本機 Chromium CPU 模擬不是低階真機測試。
H Early Dark、Mesh 核心、Stability Fix 不變。
B3／B5 尚未開始。Year Progress 2.0 尚未完成、尚未上線。
```

### 依據

```text
B2 Final Closeout & Checkpoint
Owner 確認：採用既有自適應降頻；暫緩 A／B
```

---

## 2026-12-06 — Year Progress 2.0 B2 Flow Subtle Integration

### 背景

```text
B1 Static Mesh Integration 已完成（checkpoint 99976b7）。
Owner 授權將 Lab 已確認的 Flow Subtle 接入正式 EN／ZH。
```

### 決策

```text
B2 重用 Lab Flow Subtle：Batch 13 directional × MESH_DIR.subtleAmount 0.5。
時間節奏與 Lab 相同（80ms、fadeTau 0.9、降頻公式）。
正式頁與 Lab 共用 applyMeshFlow，不另寫位移演算法。
prefers-reduced-motion／hidden／offscreen 停止 rAF；恢復不重設 elapsed（跨日除外）。
H Early Dark、Mesh 核心、Stability Fix 不改。
Owner Browser Review 視覺其後 PASS。效能策略見 2026-12-12。
```

### 依據

```text
B2｜Flow Subtle Production Integration
docs/tools/year-progress/product-spec.md §3A／§21 B2
src/lib/yearProgressMeshFlow.ts
src/scripts/year-progress-mesh-background.ts
src/scripts/year-progress.ts
```

---

## 2026-12-06 — Year Progress 2.0 B1 Static Mesh Integration Completed

### 背景

```text
正式 EN／ZH Year Progress 已接入靜態四季 Mesh 與 H Early Dark。
Owner 完成 Browser Review，確認正式頁視覺可接受。
```

### 決策

```text
B1 Static Mesh Integration：Completed。
Implementation PASS · Validators PASS · Design Assistant Gate PASS with notes
Owner Browser Review PASS。
H Early Dark 為正式背景過渡（單一 CSS mask，無 Canvas 深色 overlay）。
四季 Mesh Anchor／knots／插值未變。Stability Fix 保留。
A～G 為未採用的研究方案。
B2 Flow Subtle、B3、B5 尚未開始。
Year Progress 2.0 尚未完成、尚未上線。
```

### 依據

```text
B1 Final Checkpoint｜Static Mesh Integration
Owner Browser Review PASS（正式 /en/year-progress/ · /zh/year-progress/）
```

---

## 2026-12-06 — Year Progress 2.0 B1 H Early Dark Integration

### 背景

```text
Fade Compare A～G 均未消除水平分界，也不值得採用。
D Medium 曾作明暗基準。H 在 Preview 通過 Owner 視覺確認：
上半屏保留四季、下半屏提早收斂、Related 不再過亮。
```

### 決策

```text
H Early Dark 為正式 B1 背景過渡方向。
單一 CSS mask，完整沿用 Preview H 曲線（44dvh 起至 138dvh）。
取消 Canvas 尾段深色 overlay。保留 Mesh bitmap、最後一列延伸、Stability Fix。
不改四季 Anchor／knots／插值。A～G 不採用。
B1 仍須正式頁 Owner Browser Review。B2 尚未開始。
```

### 依據

```text
B1 Final Integration｜H Early Dark Integration
src/styles/tools/year-progress-v2.css
src/scripts/year-progress-mesh-background.ts
/preview/year-progress-fade-compare/?fade=h
```

---

## 2026-12-05 — Year Progress 2.0 B1 First-screen Fade

### 背景

```text
Stability Fix 後背景不再隨捲動變色。Owner 確認仍有水平色帶，
且 You may also need 偏亮。根因是最底列整段延伸＋mask 到首屏底
才開始淡、中段停在 0.42。
```

### 決策

```text
保留 Canvas 本地 destY／header-pull／innerHeight 構圖。
尾段最後一列仍延伸以保留少量季節色，再用頁面底色做本地 overlay。
正式頁 mask 從約 88dvh 開始收斂，Related 前降到低不透明，約 138dvh 結束。
不改 Mesh Anchor／插值。停在 Owner Browser Review。
```

### 依據

```text
B1 Visual Polish｜首屏至深色背景的自然過渡
src/styles/tools/year-progress-v2.css
src/scripts/year-progress-mesh-background.ts
```

---

## 2026-12-05 — Year Progress 2.0 B1 Static Mesh Compose Coordinates

### 背景

```text
B1 Visual Polish 用 window.innerHeight 對齊 Lab 首屏構圖，但 destY 取自
-getBoundingClientRect().top。正式 Canvas 是文件中的 absolute stage，
捲動後再 resize 會把 scrollY 寫進繪圖偏移，第一列暖色被垂直拉長。
```

### 決策

```text
靜態 Mesh destY 只使用 Canvas／stage 本地座標。
v=0＝穩定 header-pull（CSS --ypv2-page-backdrop-header-pull）。
v=1＝當下 innerHeight。不得使用 rect.top／scrollY。
真正 viewport 尺寸改變仍重繪；捲動不得改變像素。
不改 Mesh 色彩、mask、Theme／Share。停在 Owner Browser Review。
```

### 依據

```text
B1 Stability Fix task（Owner 確認最小修正）
src/scripts/year-progress-mesh-background.ts
scripts/validate-year-progress-mesh-compose.mjs
```

---

## 2026-12-04 — Year Progress 2.0 B1 Static Seasonal Mesh

### 背景

```text
B0 規格已通過 Owner Review。本輪把 Lab checkpoint eb02123 的四季 Mesh
接入正式 /en/year-progress/ 與 /zh/year-progress/。
不開啟動畫、不改 UI 色彩、不移除 Theme、不實作 Download Image。
```

### 決策

```text
Mesh 核心抽出至 src/lib/yearProgressMeshField.ts。
Lab 由 year-progress-canvas-mesh-field.ts re-export，比較 UI 保留。
正式頁只載入靜態 renderer（amount=0、無 rAF、無 Flow Subtle）。
日期與既有 year-progress.ts 當地日期生命週期相同；不用 Lab 2026 模擬年。
背景沿用 Theme Layer 180dvh 淡出；Mesh 就緒後關掉 Theme 漸層圖。
Theme 按鈕／storage／URL／Share 暫留（B3 再移除）。
Canvas 失敗或無 JS 時保留既有深色底＋Theme 漸層。
B1 已知過渡：季節 Mesh 背景＋舊 Theme UI 色彩。
push／deploy 未授權；完成後停在 Owner Browser Review；不得開始 B2。
```

### 依據

```text
docs/tools/year-progress/product-spec.md（§3A、§21 B1）
docs/tools/year-progress/canvas-season-lab.md
```

---

## 2026-11-29 — Year Progress 2.0 B0 Formal Integration Spec

### 背景

```text
Lab checkpoint eb02123 已完成四季 Mesh、B21、Flow Subtle 候選。
Read-only Audit 指出舊 product-spec 仍列 Theme 為 MVP、Download Image 不納入。
Owner 確認 2.0 正式整合規格。本輪 docs-only，不開始 B1。
```

### 決策

```text
現行 production 仍為 V2 Theme Layer，直到 2.0 部署。
2.0 目標（尚未實作、非正式上線）：
  Mesh：Lab eb02123 四季 Anchor＋B11／17／19／21；當地日期
  動態：Flow Subtle 自動播放；先靜態再 fadeIn；無 Play／Pause
  背景：首屏完整 Mesh，沿用 Theme Layer 淡出至深色；FAQ 保持可讀
  UI：移除 Theme；固定白色系；reuse 既有 capsule 基準
  Share：位置與 Web Share／clipboard 不變；URL 不帶 ?theme=
  舊 ?theme= 靜默忽略；localStorage Theme 不再使用、不主動清除
  Download Image：B5 獨立；PNG 1080×1350；靜態 Mesh；原 Theme 位置
  B3 過渡只留 Share，不放假按鈕
  文案於正式整合時一次改為 2.0，不公告 Theme 移除
  不改 yearProgressMath、月誌、Related Tools、SEO 架構、Header／Frame

整合批次：B1 靜態 Mesh → B2 Flow → B3 Theme／白色系／Share／文案
  → B4 回歸 QA → B5 Download → B6 上線準備
效能門檻不在 B0 鎖定，列為 B2 技術確認。
push／deploy 須另授權。
```

### 依據

```text
docs/tools/year-progress/product-spec.md（§3A、§21）
docs/tools/year-progress/canvas-season-lab.md
```

---

## 2026-11-29 — Year Progress 2.0 Canvas Season Lab Seasonal Flow Checkpoint

### 背景

```text
Canvas Season Lab 已完成四季 Anchor、全年日期插值與 Directional Flow 實驗（Batch 1–22）。
Owner 已視覺確認 Batch 21 冬春雙 waypoint，以及 Flow Subtle 比 Preview 自然。
正式 /en/year-progress/ · /zh/year-progress/ 仍為 V2 Theme Layer，未整合 Canvas。
本輪只把已確認候選設為 Lab 預設並記錄 checkpoint，不改配色、knots、waypoint 或動畫演算法。
```

### 決策

```text
Lab 視覺／動態候選（非正式採用、非正式上線）：
  Spring 4/15、Summer 7/15、Autumn 10/15 靜態 Anchor
  Winter 1/15 WRB（暖色右下）＝Lab 預設冬季
  春夏＝Batch 11；夏秋＝Batch 17 短弧；秋冬＝Batch 19 WRB
  冬春＝Batch 21 雙 waypoint（2/15 Mid A、3/15 Mid B）＝Lab 預設
  Flow Subtle＝Lab 預設動態候選；開啟時不自動播放
  Lab 開啟日期仍為既有控制（預設 4/15）

歷史比較（保留可切換，非候選）：
  Winter 1/15 原版（暖色右上）與 Batch 18 秋冬 bump
  冬春原版線性、Batch 20 單 waypoint
  Flow Preview（部分日期會放大 Mesh 折角，不作主方案）
  Batch 12 pulse

尚未開始：
  正式頁整合、正式頁 QA、部署
  正式頁是否自動播放

保護：
  不再改四季配色、knots、Batch 21 waypoint、Flow 幅度
  不補丁修現有畫面
  不改正式 Year Progress、共用元件、其他 Lab
  不 push／deploy，除非 Owner 另授權
  Lab 階段性視覺確認 ≠ 正式產品驗收 ≠ Year Progress 2.0 已上線
```

### 依據

```text
docs/tools/year-progress/canvas-season-lab.md
src/scripts/lab/year-progress-canvas-mesh-field.ts
```

---

## 2026-11-28 — Year Progress 2.0 Canvas Season Lab Visual Checkpoint

### 背景

```text
Year Progress 2.0 在 preview Lab 完成四季 Mesh 實驗（Batch 1–19）。
正式 /en/year-progress/ · /zh/year-progress/ 仍為 V2，未整合 Canvas。
本輪只記錄視覺 checkpoint，不改配色、knots、插值或動畫。
```

### 決策

```text
Lab 視覺候選（非正式採用）：
  Spring 4/15、Summer 7/15、Autumn 10/15 靜態 Anchor
  Winter 1/15 WRB（暖色右下）＝Lab 預設冬季 Anchor 與秋冬插值
  全年日期插值（Batch 16；春夏＝Batch 11）
  Batch 17 夏秋短弧
  Batch 19 秋冬：90% 凍結後線性走向 WRB
  Lab 開啟日期仍為既有控制（預設 4/15），不強制 1/15

歷史比較（保留可切換，非候選）：
  Winter 1/15 原版（暖色右上）
  Batch 18 秋冬 knots 起伏（95%／99% 水平色帶）

尚未確認：
  Batch 12 pulse、Batch 13 directional
  全年動畫視覺與效能
  正式頁整合

保護：
  不再改四季配色與控制點
  不補丁修現有畫面
  不改正式 Year Progress、共用元件、其他 Lab
  不 push／deploy，除非 Owner 另授權
  Lab checkpoint 可本機 commit；Winter WRB 為預設冬季候選
```

### 依據

```text
docs/tools/year-progress/canvas-season-lab.md
src/scripts/lab/year-progress-canvas-mesh-field.ts
```

---

## 2026-10-23 — Search / Index Audit Closeout & First SEO Optimize

### 背景

```text
V1.6 Taiwan Local Tools 已 closed／Production Complete。
Owner 完成 Search／Index 全站總檢與 Search Strategy Decision Gate。
Date Range ZH／EN 第一輪 SEO metadata 優化已 Production Deployed（268c11c）。
本輪記錄檢查快照與策略決策；不開始 Year Progress 2.0。
```

### 決策

```text
A. Search／Index Audit 結果（2026 年 10 月中旬 GSC 檢查快照；
   期間：過去三個月，約 2026/7～2026/10。非永久狀態。）

全站 Search Performance：
  Impressions：2,115
  Clicks：3
  Average CTR：約 0.1%
  Average Position：36.1

Index Coverage：
  Indexed：30
  Not indexed：8
    其中 4 個為根網址相關 noindex 紀錄
    另外 4 個為 Lunar Date Converter、Taiwan Annual Leave Calculator 的 EN／ZH 網址

Sitemap：
  sitemap-index.xml：Success
  sitemap-0.xml：Success
  Discovered URLs：34
  13 支正式工具的 EN／ZH 網址均列入 Sitemap

近期工具中文版（Lunar Date Converter、Taiwan Annual Leave Calculator、
Taiwan Year & Age Reference）均完成 GSC Live URL Test，顯示符合基本索引條件。
Live URL Test 通過 ≠ 已正式建立索引。
部分 GSC 單頁篩選明細無資料，不能據此確認完整搜尋查詢。

B. Search Strategy Decision Gate

WAIT：
  近期工具的索引狀態先持續觀察。
  目前沒有充分證據顯示存在全站技術 SEO 故障。
  不因新頁面短期未收錄就全面修改網站架構。

OPTIMIZE：
  對已取得曝光的工具進行有限度 SEO 優化。
  優先改善搜尋標題、Meta Description、搜尋意圖表達。
  修改前先確認實際問題，避免無依據的大幅修改。

REPOSITION：本輪不進行。
  不因競品整合日期功能，就合併 Timiva 的獨立工具。

RETHINK：本輪不進行。
  Timiva 繼續以 Owner 的興趣、實際需求與時間主題為產品出發點。
  SEO 是協助使用者找到工具的方法，不主導所有工具選題。

補充產品原則：
  Mobile First · Widget-like · Clear and focused · Low maintenance
  SEO should support the product, not override its identity

C. First SEO Optimize（Date Range ZH／EN）

Routes：/zh/date-range-calculator/ · /en/date-range-calculator/
僅改 SEO Title 與 Meta Description，更準確描述可計算總天數、工作日與週末天數。
未改 H1／canonical／hreflang／JSON-LD／Related Tools／UI／計算邏輯／其他工具。
validate-seo-head PASS · validate-sitemap PASS · npm run build PASS · git diff --check PASS
Commit：268c11c
Push：Success · Cloudflare Pages auto-deploy · Production metadata Verified
無 manual deploy
此修改不代表已證實提高搜尋排名。

D. SEO Observation Plan（獨立追蹤；非 Year Progress 2.0 前置阻擋）

Date Range 修改前三個月 GSC 基準：
  ZH：Impressions 390 · Clicks 1 · Average Position 8.2
  EN：Impressions 559 · Clicks 0 · Average Position 35.4

建議檢查節點（非自動提醒）：
  2026-11-20：約 4 週後第一次觀察
  2026-12-18：約 8 週後第二次觀察
追蹤：Impressions／Clicks／CTR／Average Position
不保證 SEO 修改一定提升排名。
觀察時需注意時間區間、搜尋需求波動與 GSC 資料限制。
不要求每天檢查 GSC。

下一步產品階段：Year Progress 2.0（尚未開始實作）。
首頁視覺與動態改版仍安排在 Year Progress 2.0 之後。
Production verified commit／origin/main：268c11c
```

### 影響

```text
docs/project/current-status.md
docs/project/decision-log.md
docs/core/roadmap.md
docs/project/seo-technical-audit.md（僅後續追蹤參照，不覆寫 2026-07 結案）
```

---

## 2026-10-11 — TYAR Production Complete／Deployed · Close V1.6

### 背景

```text
台灣年歲對照／Taiwan Year & Age Reference（V1.6 第二支）
已 push 至 origin/main（47f3c3d）並完成 Cloudflare Pages auto-deploy。
Owner Production Smoke QA＝PASS。
V1.6 固定兩支均已 deployed。
```

### 決策

```text
1. TYAR＝Production Complete／Deployed。
   Production verified HEAD：47f3c3d
   Link Integration commit：c84cc81
   Routes：/en/taiwan-year-age-reference/ · /zh/taiwan-year-age-reference/
   Owner Production Smoke QA：PASS
     EN／ZH routes · Desktop Exact 1930 · Reverse zodiac
     Reverse 前後年份可點 · Portrait／Landscape AME
     All Tools · Related · Home Featured · canonical／hreflang
   Cloudflare Pages auto-deploy；無 manual deploy。
2. Home Featured 維持原本 4 張；TYAR 不加入 Featured。
3. All Tools dates-events：… → JEC → Lunar → TALC → TYAR → Age。
4. Related final：
   TYAR outbound：JEC → Age → Lunar
   JEC：TYAR → Age → Lunar
   Lunar：JEC → Age → TYAR
   Age／TALC inbound 不變
   Related Tools 原則仍是最多 3 個，不要求湊滿。
5. V1.6 Taiwan Local Tools＝closed／Production Complete。
   1) 特休天數試算／TALC
   2) 台灣年歲對照／TYAR
   不再有「V1.6 in progress」「TYAR＝Next／尚未開始」。
6. 下一步不是新工具，也不是立刻開始 Year Progress 2.0。
   Current Next Action：
     1. Timiva Search／Index 全站總檢
     2. Search Strategy Decision Gate（WAIT／OPTIMIZE／REPOSITION／RETHINK）
     3. Year Progress 2.0
     4. 首頁動態
     5. 作品集
     6. 下一階段工具
7. Search／Index 總檢驗證 V1.5 Search Foundation 實際結果
   （impressions／clicks、query 意圖、ranking、EN／ZH、未起來的頁、
    title／description、internal links、sitemap／indexed 異常、
    Google 是否理解各工具搜尋意圖）。本輪不開始 audit、不改 SEO。
8. AME contract 既有 7 個 protected-hash known failures 保留紀錄，本輪不處理。
9. main＝origin/main＝47f3c3d。
```

### 影響

```text
docs/project/current-status.md
docs/project/decision-log.md
docs/core/roadmap.md
docs/core/product-architecture.md
docs/tools/taiwan-year-age-reference/README.md
docs/README.md
```

---

## 2026-09-28 — Mobile Bottom Sheet Visual Baseline

### 背景

```text
AME／MSB production 的 field value 字級分裂（20／17／16／15／14px），
label 也有 Hours 15px drift。AME chrome 寫死英文 Reset／Done，
部分工具再用 querySelector 改字，造成 ZH footer 中英混用。
```

### 決策（最終結果）

```text
1. Mobile field label 全站 12px / 500 / 16px。
2. Mobile field value 全站 16px / 500 / 20px。
   input／select／keypad 顯示值／年／月／生肖同一套。
   不以 control type 或欄位角色另開 value 字級。
3. Numeric keypad 按鍵 typography 獨立；不等於 field value。
4. ZH AME footer＝重設／完成；EN＝Reset／Done。
   從 shared AME chrome／i18n 解決，禁止各工具 DOM patch。
5. Hours「清除」／Clear 為 Reset 文案產品例外（resetLabel prop）。
   Age 無 AME footer，不加。
6. Desktop compound field 不得進 Mobile Bottom Sheet／AME。
   Standard Pill Field 是 Desktop-only。
7. tool-local field typography override 必須有 Owner 決策，否則不允許。
8. 不遷移 Age 到 AME。不改 TYAR Landscape／Foundation geometry／AME DOM。
```

### 影響

```text
Canonical：docs/standards/mobile-sheet.md §18。
Shared：adaptive-mobile-editor.css、tool-mobile-sheet-v2-baseline.css、
AdaptiveMobileEditor.astro、i18n ameChrome。
Validators：scripts/validate-mobile-sheet-visual-baseline.mjs。
Design Assistant：B1B／Gate B 引用 §18，不複製數值到 skill。
```

---

## 2026-09-27 — Shared stage geometry 改為 fluid max-640

### 背景

```text
Foundation Investigation 確認 general 448（max-w-md）與 512（md:max-w-lg）
沒有獨立產品理由，是 Tailwind scaffold 延續。640 才是正式 Desktop 主 stage。
三階造成 900→899（640→512）與 768→767（512→448）geometry jump。
768 仍是 composition boundary，不應同時切 stage。
```

### 決策（最終結果）

```text
1. General stage = width:100% + max-width:640px。
   外層 px-6（24+24）下：viewport ≥688 → 640；不足才縮小。
2. 移除 general 448／512 stage tier。
3. 768 + hover:hover composition KEEP（Desktop controls／capsule）。
   stage geometry 不再跟 768 綁定。
4. 640 max KEEP。stage 寬度仍不依賴 min-height:700。
5. 本決策取代 2026-09-20 第 2–3 點的「640 = 900+hover」與「768–899 走 512 fallback」。
   height 與 horizontal 拆分仍然有效。
6. Mobile Landscape L2：僅完整 capability gate
   （landscape + max-height:700 + max-width:1200 + hover:none）
   使用 compact cap max-width:min(100%, 32rem)＝512px。
   這是 landscape compact cap，不是 general 512 tier、不是 768 fallback。
7. TALC／Age／DBD／Date Range 等 tool-local landscape 480 繼續優先。
8. Child width 自管（420 cluster、20rem capsule、DC duration 512）。
9. TYAR B1B 維持暫停；不在本輪改 TYAR typography／landscape result。
```

### 影響

```text
Canonical：layout-system.md §6.0.2／§6.0.3 signal roles。
Shared：ToolPageFrame markup／CSS。
Hours／JEC／DC duplicate stage 最小對齊。
Validators 改鎖產品 contract，不再鎖 max-w-md／md:max-w-lg／900+hover 640。
```

---

## 2026-09-20 — Desktop horizontal stage 640 與 vertical spacious polish 拆分

### 背景

```text
TYAR B1B Visual Review 發現：相同 Desktop 寬度下，viewport height 掉到 700px 以下，
ToolPageFrame stage 從 640px 退回 md:max-w-lg（512px）。
這不是 Mobile Landscape 誤判（Desktop controls 仍在；hover:none gate 未觸發）。
根因：horizontal stage 640 與 spacious vertical polish 綁在同一條 900×700+hover gate。
```

### 決策（最終結果）

```text
1. Desktop 就是 Desktop。有足夠水平空間時，不得只因 height 變矮就把 stage 從 640 縮成 512。
2. Desktop horizontal stage 640px = min-width:900px AND hover:hover。
   不再要求 min-height:700。
3. 768–899 Desktop 保留既有較窄 fallback（markup md:max-w-lg＝512px）。
4. Spacious Desktop vertical polish 可繼續用 900×700+hover
  （vertical padding／gaps／first-screen vertical rhythm／spacious typography）。
   但不得控制 horizontal stage max-width。
5. Mobile Landscape capability gate 不變
  （Mobile-style + landscape + max-height:700 + max-width:1200 + hover:none）。
6. hover:none 裝置不得因本修正誤拿 Desktop 640 geometry。
7. 釐清 2026-08-26 決策第 6 點：900×700+hover 仍是 vertical spacious polish／ResultSummary；
   不再把 stage 640 算進同一條不可拆的 rule。
```

### 影響

```text
Canonical：layout-system.md §6.0.2／§6.0.3 signal roles。
Shared：tool-page-frame.css Desktop 640 MQ。
Pre-Frame production copies（Hours／JEC／DC stage 640）同步 horizontal gate。
Frame adopters（Lunar／TALC／TYAR）吃 shared Frame，不另建 640 duplicate。
Lunar／DC／DRC 等既有 900×700 vertical／typography polish 維持原 gate。
```

---

## 2026-09-13 — TALC Production Complete／Deployed · V1.6 第一支上線

### 背景

```text
特休天數試算／Taiwan Annual Leave Calculator（V1.6 第一支）
已 push 至 origin/main（e1d0634）並完成 Cloudflare Pages 部署。
Owner Production QA＝PASS。
```

### 決策

```text
1. TALC＝Production Complete／Deployed。
   Production HEAD：e1d0634
   Routes：/en/taiwan-annual-leave-calculator/ · /zh/taiwan-annual-leave-calculator/
   Owner Production QA：PASS（EN／ZH · Desktop／Mobile Portrait／Landscape ·
     週年制／曆年制 · ⓘ · Numeric Keypad · Reset／Done · All Tools · Related · Home Featured）
2. Home Featured 維持 4 張；TALC 不加入 Featured。
3. V1.6 第一支正式完成並上線；下一支仍為「民國西元／年歲對照」（尚未開始）。
4. Year Progress 2.0 順位不變（V1.6 之後；非 V1.6 scope）。
5. Deploy note：首次 Cloudflare auto-deploy 於 initialize 暫時失敗（未進 clone／build）；
   Retry 同一 commit e1d0634 後成功。判定為 deployment-side transient failure，
   非程式 build regression。
6. main＝origin/main＝e1d0634。
```

### 影響

```text
docs/project/current-status.md
docs/project/decision-log.md
docs/core/roadmap.md
docs/tools/taiwan-annual-leave-calculator/README.md
```

---

## 2026-09-13 — TALC Production Ready · V1.6 第一支完成

### 背景

```text
特休天數試算／Taiwan Annual Leave Calculator（V1.6 第一支）
B2B Desktop、B2C Mobile、B2D Catalog／Link Integration 均完成並通過 Owner Review。
Final Release checks＋四代理人 review 無 Blocking；當時尚未 push／deploy
（後續已由 Production Complete／Deployed entry 取代）。
```

### 決策

```text
1. TALC＝Production Ready（local release readiness；當時尚未 deploy）。
2. V1.6 第一支工具完成：Desktop／Mobile／Catalog integration complete。
3. Home Featured 維持 4 張；TALC 不加入 Featured。
4. Outbound Related：date-range → business-days-calculator（exactly 2）。
5. Inbound：僅 Business Days 以 TALC 替換 Hours；Date Range Related 不變。
6. All Tools dates-events：… → Lunar → taiwan-annual-leave-calculator → Age。
7. 下一支 V1.6 工具＝民國西元／年歲對照（尚未開始；不提前宣稱已開始）。
8. Year Progress 2.0 順位不變（V1.6 之後；非 V1.6 scope）。
9. push／deploy 仍需 Owner 另授權（其後已完成；見上方 Deployed entry）。
```

### 影響

```text
docs/project/current-status.md
docs/project/decision-log.md
docs/core/roadmap.md
docs/tools/taiwan-annual-leave-calculator/
```

---

## 2026-09-06 — Lunar Production Complete · Close V1.5 · Open V1.6 Taiwan Local Tools

### 背景

```text
Lunar Date Converter／國曆農曆轉換已 Production Complete。
latest production corrective／repo HEAD：35dadef。
V1.5 Search Foundation 至此正式收尾；Pet Age 不納入 V1.5。
2026-09 起進入 V1.6 Taiwan Local Tools。
```

### 決策

```text
1. Lunar Date Converter／國曆農曆轉換＝Production Complete。
   Routes：/en/lunar-date-converter/ · /zh/lunar-date-converter/
   Category：Important Dates／重要日子
   Canonical boundary：「換日期，不解讀日期。」
   Link Integration 完成；All Tools：JEC → Lunar → Age
   Lunar Related：JEC＋Age；JEC Related：Date Calculator＋Age＋Lunar
   Home Featured 不含 Lunar
   EN／ZH production smoke PASS
   Latest production corrective：35dadef
2. V1.5 Search Foundation 正式 closed／Production Complete。
   Production 順序含：Hours、Japanese Era Converter、Lunar Date Converter（皆 deployed）。
3. Pet Age Calculator＝deferred／future candidate；不屬於 V1.5；不移入 V1.6。
4. 2026-09 進入 V1.6 Taiwan Local Tools。
5. V1.6 固定兩支（不加第三支；不含 JEC／Lunar／Pet Age）：
   1) 特休試算
   2) 民國西元／年歲對照
6. V1.6 後已知方向：Year Progress 2.0（非 V1.6 scope）。
7. Current phase＝V1.6 preparation；Next tool＝特休試算。
8. Repo production HEAD：35dadef；main＝origin/main。
9. Protected HEAD 既有 3 項 Validation drift 保留紀錄；本輪不改 fixture。
```

### 影響

```text
docs/project/current-status.md
docs/project/decision-log.md
docs/core/roadmap.md
docs/core/product-architecture.md
docs/README.md
docs/tools/lunar-date-converter/（README · product-spec）
```

---

## 2026-08-29 — AME Constrained Viewport Full-screen（presentation policy）

### 背景

```text
Owner 在 clean Desktop Chrome（hover:hover）確認：短高度下 Page 正確維持
Mobile Default，但 AME Bottom Sheet 幾乎佔滿視窗仍保留 sheet chrome，體驗不佳。
產品方向：Page composition 與 AME presentation 分離；不恢復 bare landscape+max-height
作為 Mobile Landscape；也不把 Constrained 稱為 Mobile Landscape。
```

### 決策

```text
1. Page Responsive Composition（§6.0.3）不變。
2. AME Full-screen 兩條獨立 trigger（共用同一套 shell presentation；CSS-only）：
   A) Mobile Landscape：landscape + max-h 700 + max-w 1200 + hover:none
   B) Constrained Viewport：max-w 767 + landscape + max-h 700 + hover:hover
3. 正式 threshold = 700px；Constrained 僅 landscape（portrait short → Bottom Sheet）。
4. 749×701 hover:hover → Page Mobile Default + AME Bottom Sheet。
   749×700 hover:hover → Page Mobile Default + AME Constrained Full-screen。
5. Desktop ≥768 + hover:hover 不得進 Constrained（max-width:767）。
6. 不改 AME JS state machine；不改 production adopter layout-contract LANDSCAPE_MQ。
```

### 影響

```text
adaptive-mobile-editor.css／lab CSS／AME validators／Browser QA／layout-system
AME Presentation Policy／tool-page-qa。
```

---

## 2026-08-26 — Responsive Composition Contract Foundation（Batch 0 docs lock）

### 背景

```text
Lunar B2C 發現 shared responsive contract 易讓 Desktop viewport（拖窄／矮窗）
誤套 Mobile Landscape UI。Owner 確認正式 Composition hierarchy 與 Mobile Landscape gate。
本 entry = Batch 0 Contract lock（docs-only）；不改 CSS／JS／validators。
```

### 決策（最終結果）

```text
1. Layer 1 = Desktop composition／Mobile-style composition。
2. Layer 2（僅在 Mobile-style 內）：
   - Mobile Landscape = 完整 opt-in gate 成立時。
   - Mobile Default / Portrait-style = 其餘所有 Mobile-style（安全 fallback；
     不要求 orientation: portrait）。
3. Mobile Landscape 是明確 opt-in；未過 gate 的 Mobile-style 一律 Default／Portrait-style。
4. orientation: landscape 不得單獨觸發 Mobile Landscape UI。
5. Desktop continuity = min-width: 768px AND hover: hover。
   矮窗、width <900、landscape ratio 皆不得因此把 Desktop 改判成 Mobile Landscape。
6. 900×700 + hover = Spacious Desktop／ResultSummary／layout polish gate；
   不是 Desktop／Mobile composition gate。
7. Shared Mobile Landscape gate =
   Mobile-style + orientation:landscape + max-height:700px
   + max-width:1200px + hover: none。
8. 824×650／900×650／1280×650 + hover:hover → Desktop。
   844×390／667×375 + hover:none → Mobile Landscape。
   390×844 + hover:none → Mobile Default / Portrait-style。
   700×500 + hover:hover → Mobile Default / Portrait-style
   （不得套 Mobile Landscape compact）。viewport 變窄 ≠ 手機橫式。
9. pointer:coarse 不納入 shared baseline；特殊工具可另有更嚴 exception。
10. DR／BDC 823／824–899 = legacy tool-local only；不升格 shared composition。
11. 新 adopter 不得自創 768–899 intermediate、「<900 = mobile」、bare landscape composition。
12. Lunar B2C tool-local responsive guard = workaround；shared foundation 完成後另批移除。
13. Foundation roadmap：
    Batch 0 docs → Batch 1 ToolPageFrame + Capsule + validators
    → Batch 2 AME → Batch 3 adopters（CSS+layout-contract 配對）
    → Batch 4 Lunar workaround removal → 之後才 Lunar B2D Mobile AME。
14. Implementation self-check／validator PASS ≠ Project Design Assistant PASS。
15. 產品文案可稱常見真機直式為「Mobile Portrait」；canonical composition 名稱用
    Mobile Default / Portrait-style。
```
### 影響

```text
Canonical：layout-system.md §6.0.3／§11；design-system.md Primary Capsule；
tool-page-qa.md Composition QA；new-tool-development.md B0；
shared-component-reuse-gate.md §9 交叉引用。
Batch 1 起 shared MQ／validators 必須對齊本 contract；本批不改程式碼。
```

### 取代／釐清

```text
2026-08-23 Primary Entry Capsule entry 的「landscape gate = orientation + max-h 700
+ max-w 1200」幾何條件仍成立，但 Tool Page 必須再加上：
已屬 Mobile-style composition + hover: none。
不得再把 bare 1200 landscape MQ 解讀成 Desktop 矮窗也可進 Mobile Landscape。
823／824–899 legacy 決策維持不變。
```

---

## 2026-08-22 — Component Style Baseline Batch 1（docs-first）

### 背景

```text
Inventory（2026-08-21）與 Canonicalization Plan 完成後，Owner 確認 A1／B3／C，
並授權 Batch 1：只更新既有 canonical docs，建立新工具預設視覺／semantic contract。
不修改 production CSS／components；不 migration 舊工具；不開始 Lunar／Batch 2。
```

### 決策（最終結果）

```text
1. Decision A = A1：Tool title → result standard gap = mobile 1.5rem／desktop 2rem。
2. DRC compact exception 正式保留（mobile 1.5rem／desktop 0）；因 DesktopCalendar inline-large。
3. Compact 必須有明確 layout constraint；不得工具自由新增 spacing。Lunar（popover-compact）用 standard。
4. Decision B = B3：Textual Primary Result defaults = Desktop 5rem／Portrait 4.75rem／Landscape 3.75rem；EN＝ZH。
5. JEC Desktop 8.5rem = 特殊 override，不是 general default；numeric RS ladder 不重開。
6. Decision C = Yes：Pattern B supporting message 採 JEC production values as-is。
7. Pattern A／B 皆正式；.ame-error 不同 semantic。
8. Supporting Result Text 16px／400／slate-400／1.45；Textual Result Support Divider 48×1／white 0.2／24px。
9. Standard Pill Field + Desktop form cluster 420px；Frame stage 640px；不建 512 general tier。
10. Muted Text Action default；Accent Action Link 為 exception（Hours Add break reference）。
11. JEC mode switch = reusable recipe；Lunar = 第二 adopter candidate；暫不抽 component。
12. Utility Capsule：visual shell ≠ .tool-utility-control interaction；Included sync Hours／JEC。
13. Semantic color map docs-first；本輪不建 CSS vars／token architecture（T1／T2 留後）。
14. Docs-first strategy：更新 design-system／layout-system／interactive-controls／decision-log；不新建平行 guideline。
15. 舊工具不 migration；Lunar = first new-tool adopter for this baseline。
```

### 影響

```text
Batch 2 才實作 result-summary.css defaults／必要 recipe CSS。
新工具 B1B 必須從本 baseline 開始，不得任意 spacing／undersized textual first paint。
```

---

## 2026-08-17 — Tool Page Frame productionize（F0–F2）

### 背景

```text
Timiva 重做時已定義 Tool Page page-type baseline，並在 /preview/tool 完成版型與實機驗證。
Production 工具後來以複製 Hours／JEC／DC composition CSS 的方式落地，缺少可重用的 shared Frame。
JEC 初版 B0 曾漏套 page-type RWD，根因是沒有真正的 production Frame。
本次是補完當初缺少的 production reusable implementation，不是重新設計 Tool Page，
也不是「因為 DC／Hours／JEC 重複所以新抽一個 shared pattern」。
```

### 決策（最終結果）

```text
1. 將已驗證的 Tool Page baseline 正式 productionize 成 shared ToolPageFrame。
2. Production Frame 主要來源＝Hours Calculator + rebuilt Japanese Era Converter。
3. Date Calculator 只作 regression comparator，不當 Frame 來源，本次不遷移。
4. portrait padding-block: 1.5rem 1.25rem 納入新 baseline。
5. Shared CSS 必須 scoped 在 Frame root；不 import preview CSS；工具不得覆寫 .tpf-*。
6. Frame 必須自己保證 capsule geometry，不能依賴 adopter 記得補尺寸。
7. 不新增通用 exceptionFirstScreen；Frame 不擁有 Header／Footer。
8. 本次只做 F0–F2（Frame + validator + canonical docs）。不開始 Lunar B0，不遷移既有工具。
9. Lunar Date Converter 為 first adopter（尚未開始）。Baseline 建立期須完整驗證一次 Frame。
10. Validated shared baseline 的目的是消除重複 Owner QA。Baseline 成立後，一般新工具只要使用 Frame、validator PASS、且無 Frame override，就不必重測 768px／20rem／56px／640px gate／portrait 沉底等固定事項。
```

### 影響

```text
新工具 B0 必須使用 ToolPageFrame。
DC／Hours／JEC production 維持現況，直到未來另立遷移任務。
/preview/tool 與 preview CSS 維持 preview-only 歷史來源。
```

---

## 2026-08-16 — Japanese Era Converter production deployment

### 背景

```text
Japanese Era Converter 完成 standalone（78903bc）、AME protected baseline（c47bab0）、
Link Integration（43796cb），以及 main fast-forward push。
Cloudflare Pages 由 main push 自動部署；Owner Production QA＝PASS。
```

### 決策（最終結果）

```text
1. Japanese Era Converter／日本年號換算正式上線（Timiva 第十個正式工具）。
2. Owner Production QA＝PASS。
3. EN／ZH production routes live：
   /en/japanese-era-converter/ · /zh/japanese-era-converter/
4. Catalog：available:true · featured:false · icon:calendar。
5. Home Featured 不含 JEC；維持既有 4 張
   （Date Range → Age → Event Countdown → Year Progress）。
6. All Tools dates-events：
   EC → DRC → DBD → BDC → DC → Hours → JEC → Age。
7. Outbound Related：Date Calculator → Age Calculator（2 個）。
8. Related Tools 原則：最多 3 個，不要求一定滿 3 個。
9. Inbound Related：僅 Age Calculator
   （Date Range → Days Between Dates → Japanese Era Converter）。
10. Deployed／Production HEAD：43796cb。
11. Cloudflare Pages auto-deploy；未 manual deploy。
12. ToolAdSlot 維持 is-disabled。
```

### 影響

```text
current-status／本 log／roadmap／product-architecture／JEC README
以 production deployed（HEAD 43796cb）為準。
```

---

## 2026-08-16 — Japanese Era Converter Link Integration（local）

### 背景

```text
Japanese Era Converter standalone 已完成（78903bc）＋ AME protected baseline（c47bab0）。
Owner 確認 Plan-first Audit 後進入站內連結整合。
本輪實作完成後停在 Owner Browser Review；當時尚未 commit／push／deploy。
```

### 決策

```text
1. JEC catalog：available:true · featured:false · icon 維持 calendar。
2. Home Featured 不加入 JEC；維持既有 4 張
   （Date Range → Age → Event Countdown → Year Progress）。
3. All Tools dates-events 排序沿用 catalog：
   EC → DRC → DBD → BDC → DC → Hours → JEC → Age。
4. JEC outbound Related 維持 2 個：
   Date Calculator → Age Calculator。
5. Related Tools 正式規則：
   最多 3 個，不要求一定滿 3 個；優先相關性，不為湊數加入低相關工具。
6. Inbound Related 只做一條：
   Age Calculator：Date Range → Days Between Dates → Japanese Era Converter
   （第三槽由 Event Countdown 換成 JEC）。
7. 不修改 Date Calculator／Hours／DBD／BDC／DRC 的 Related graph。
8. 不修改 shared getRelatedTools()；JEC 頁維持 tool-local 2-tool filter。
9. ToolAdSlot 維持 is-disabled。
10. 當時尚未 commit／push／deploy；上線狀態以 production deployment 為準。
```

### 影響

```text
上線狀態以「Japanese Era Converter production deployment」為準。
```

---

## 2026-08-09 — Hours Calculator production deployment

### 背景

```text
Hours Calculator 完成 B4 standalone、B5 Link Integration、rebase onto origin/main、
AME protected baseline sync，以及 B6 fast-forward push。
Cloudflare Pages 由 main push 自動部署；Owner Production QA＝PASS。
```

### 決策（最終核准結果）

```text
1. Hours Calculator／時數計算正式上線（Timiva 第九個工具）。
2. Owner Production QA＝PASS。
3. EN／ZH production routes live：
   /en/hours-calculator/ · /zh/hours-calculator/
4. Catalog：available:true · featured:false · icon:calendar。
5. Home Featured 不含 Hours；維持既有 4 張。
6. All Tools dates-events：
   EC → DRC → DBD → BDC → DC → Hours → Age。
7. Outbound Related：DBD → BDC → Date Calculator。
8. Inbound Related：僅 BDC（DBD → DRC → Hours）。
9. Deployed／Production HEAD：fd2ed68。
10. Cloudflare Pages auto-deploy；未 manual deploy。
11. ToolAdSlot 維持 is-disabled。
```

### 影響

```text
current-status／本 log／roadmap／product-architecture／Hours README
以 production deployed（HEAD fd2ed68）為準。
```

---

## 2026-08-09 — Hours Calculator B5 Link Integration（local）

### 背景

```text
Hours Calculator standalone 已完成；Owner 核准 B5 Plan-first 決策後進入站內連結整合。
B5 Owner Browser QA＝PASS；B5 commit 已建立。
（後續已由同日 production deployment 取代「尚未上線」狀態。）
```

### 決策

```text
1. Hours catalog：available:true · featured:false · icon 維持 calendar。
2. Home Featured 不加入 Hours；維持既有 4 張
   （Date Range → Age → Event Countdown → Year Progress）。
3. All Tools dates-events 排序沿用 catalog：
   EC → DRC → DBD → BDC → DC → Hours → Age。
4. Hours outbound Related 維持：
   Days Between Dates → Business Days Calculator → Date Calculator。
5. Inbound Related 只做一條：
   Business Days Calculator：DBD → DRC → Hours
   （第三槽由 Date Calculator 換成 Hours）。
6. 不修改 Days Between Dates／Date Calculator 的 Related graph。
7. 不擴充 shared icon set。
8. ToolAdSlot 維持 is-disabled。
```

### 影響

```text
Link Integration 規則與 Related graph 決策仍有效；
上線狀態以「Hours Calculator production deployment」為準。
```

---

## 2026-08-05 — Date Calculator production deployment＋Desktop Hotfix

### 背景

```text
Date Calculator 已完成 Owner Production QA 與 Desktop Hotfix Verification。
Cloudflare Pages 由 main push 自動部署；未 manual deploy。
```

### 決策（最終核准結果）

```text
1. Date Calculator／日期加減計算正式上線。
2. Owner Production QA＝PASS。
3. Desktop Hotfix Verification＝PASS
   （duration guard／paste／Add／Subtract／Clear／?＋!／ZH result layout；
    EN／ZH · Desktop／Mobile 無回歸）。
4. Standalone＝3d9600e。
5. Link Integration＝ae1c751。
6. Initial release HEAD＝4545121。
7. Desktop hotfix＝adf34be＋df2d82b。
8. Deployed／Production HEAD＝df2d82b。
9. Home Featured 維持 4 張、不含 DC。
10. 下一支產品工具：Hours Calculator。
11. astro.config.mjs 與 Phase C tool-mobile-sheet-v2-baseline.css
    不屬於本次 release，仍獨立保留 dirty。
```

### 影響

```text
current-status／本 log／date-calculator README／product-architecture／roadmap／docs README
以 production deployed（HEAD df2d82b）為準。
```

---

## 2026-08-04 — Date Calculator release readiness（local）＋AME／MSB archive chain

### 背景

```text
Date Calculator／AME／Legacy MSB 路徑已於 local main 完成多段 checkpoint。
Owner 核准 docs closure 寫回現況；當時尚未授權 push／deploy。
（後續 production deployment 見上方 2026-08-05 entry。）
```

### 決策（最終核准結果）

```text
1. Legacy MSB Option B Archive-in-Place＝COMPLETE（5f244af）；Option C 未授權。
2. AME foundation＋Lab＝2e096e0；AME validators＝d1e3ebd。
3. Date Calculator standalone＝3d9600e。
4. Link Integration＝ae1c751；Owner Link Integration QA＝PASS。
5. DC canonical adopter validator＝d09dce2。
6. Release validators（SEO／sitemap／category）＝6d1ce1c。
7. DC／AME／MSB／SEO／sitemap／category／link validators與 build＝PASS。
8. Home Featured 維持 4 張、不含 DC。
9. All Tools dates-events：EC → DRC → DBD → BDC → DC → Age。
10. Date Calculator＝implementation＋site integration COMPLETE（local；當日）；
    當時尚未 push／deploy（已由 2026-08-05 deployment 取代）。
11. 下一支產品工具：Hours Calculator。
12. 獨立 dirty 不納入本 closure：astro.config.mjs、Phase C tool-mobile-sheet-v2-baseline.css。
```

### 影響

```text
current-status／本 log／date-calculator README／product-architecture／roadmap
以當時 local complete＋awaiting Push Gate 為準（歷史）。
```

---

## 2026-08-02 — Adaptive Mobile Editor B9 Decision＋B9.1 Canonical Docs

### 背景

```text
AME 已完成 Lab hardening（B7）、Date Calculator First Adopter（B8／B8.1／B8.2）、
以及 B9 Decision Plan／Targeted Review。Owner 核准 scoped canonical 與 D1／MSB Option B。
B9.1 僅更新 tracked canonical docs；不修改 runtime；不執行 cleanup。
```

### 決策（最終核准結果）

```text
1. B8.1 Shared Visual Contract Gate＝PASS。
2. Shared Shell Focus Outline Gate＝PASS。
3. B8.2 Live Update Lifecycle Gate＝PASS。
4. B8 Date Calculator First Adopter＝COMPLETE。
5. B9 Decision Gate＝PASS。
6. AME＝scoped canonical Mobile Editor foundation（適合的新工具優先；非強制所有手機輸入）。
7. 既有工具不做全面遷移；僅在確有問題或功能更新時個別評估。
8. D1／MSB fate＝Option B：
   - 舊 MSB Lab／D1 Portal／Registry／visualViewport 路線標記為歷史／已被 AME 取代；
   - 保留 tool-mobile-sheet-v2-baseline.css、msb-*、msb-scroll-lock 與 Age／DBD／BDC／CT tool-local sheets。
9. Option D（全部刪除 D1／MSB）明確否決。
10. B9.1 Canonical Docs Adoption＝authorized；Owner Docs Gate＝**PASS**；B9.1＝**COMPLETE**。
11. B9.2 cleanup、B9.3 next adopter＝尚未授權。
12. Docs-only checkpoint commit 已授權；未授權 push／deploy。
```

### 影響

```text
Canonical：shared-component-reuse-gate.md §8、new-tool-development.md §22、
mobile-sheet.md §0／§17、本 log、current-status。
新工具多欄 mobile edit 必須先做 AME fit review。
Lifecycle 僅 submit（default）｜live（opt-in）；Date Calculator 為 live reference。
```

---

## 2026-07-25 — Date Calculator B1B Visual QA PASS

### 背景

```text
Date Calculator（Timiva 第八個工具／V1.5 Search Foundation 第四個）已完成
B0 scaffold、B1A lower content、Shared ResultSummary Compatibility Gate，
以及 B1B 上方靜態視覺。Owner 完成 Desktop／Portrait／Landscape 實機 Visual QA。
```

### 決策（最終核准結果）

```text
1. B1B Visual QA：PASS（Owner 實機核准）。
2. Desktop 最終版型：
   Result stage 640px；controls group 512px 置中；
   三列：Start date → Add／Subtract segmented → Years／Months／Weeks／Days grouped input；
   Start date 與 duration group 同寬；
   Initial「?」；Valid EN primary 5.5rem／ZH 5rem；
   Initial weekday 無文字但保留垂直空槽。
3. Mobile Portrait：
   Initial「?」單行、下方自然 flow 收縮；
   ZH Valid primary 4.125rem、兩行日期（NBSP 綁定單位）；
   Bottom Sheet direction：EN「＋ Add／－ Subtract」、ZH「＋ 加上／－ 減去」、240px 連體等寬。
4. Mobile Landscape：
   EN Valid primary 3.75rem／ZH 3.375rem；
   Valid＝Primary＋Weekday 同列；
   Initial「?」單欄水平置中（不預留 weekday slot）；
   Panel compact；direction 維持純「＋／－」。
5. Valid fixture 保留供 B2 regression；Initial 為預設靜態畫面。
6. Shared ResultSummary 五檔本輪未再修改；tool CSS 無 .rs-*。
7. Catalog 維持 available:false；不得開始 Link Integration。
8. 下一步：B2.1 Math（尚未開始、本輪未授權實作）。
9. 未授權 commit／push／deploy。
```

### 影響

```text
B1B 視覺 baseline 鎖定；後續 B2 不得重開已核准版型，
除非 Owner 明確授權視覺變更。Standalone 仍在 working tree。
```

---

## 2026-07-24 — Formal tool category display names aligned

### 背景

```text
正式產品文件已使用 Important Dates／Timers & Focus／Daily Rhythm／Life Progress，
但 All Tools UI i18n 仍顯示舊名稱（Dates & Events／Productivity／Body & Flow／Momentum 等）。
Owner 核准採用 label-only 修正顯示名稱，不遷移 internal category IDs。
```

### 決策

```text
1. 正式四分類顯示名稱鎖定：
   Important Dates / 重要日子
   Timers & Focus / 計時與專注
   Daily Rhythm / 日常節奏
   Life Progress / 人生進度
2. 本次採用 label-only：只更新 allTools.categories EN／ZH 與 preview 標題。
3. 不遷移 existing internal IDs：
   dates-events／productivity／body-flow／momentum
4. Internal IDs 是既有穩定 technical identifiers，不代表產品顯示名稱。
5. 新 UI、active canonical 文件與未來新資料命名，不得再使用舊分類語彙作為顯示名稱。
6. All Tools 空分類繼續隱藏（Daily Rhythm 無 available 工具時不顯示）。
7. Preview／all-tools 顯示四分類，供 layout fixture 使用。
8. Home marketing chips 不屬於四大分類標題；本輪不改（含 ZH「重要日期」）。
9. 不改工具歸屬、排序、routes、slugs、Related mapping、SEO 或視覺 baseline。
10. Implementation commit：e02e48f fix: align tool category display labels
11. Docs checkpoint：0fe3e1f docs: record tool category label alignment
12. Canonical validator：scripts/validate-tool-category-labels.mjs（65 passed／0 failed）
```

### Production status

```text
已 push 並由 Cloudflare Pages auto-deploy（pushed range：5c55672..0fe3e1f）
Production HEAD：0fe3e1f
Owner Production Verification：PASS
EN／ZH All Tools（/en/tools/、/zh/tools/）顯示正常
正式分類標題正確
Daily Rhythm 無 available 工具時仍隱藏
main = origin/main
working tree clean
未 manual deploy
label-only、internal IDs 保留等原決策不變
```

### 影響

```text
正式 All Tools 與 preview 分類標題對齊產品語彙，並已成為 production baseline。
後續分類顯示必須走 i18n allTools.categories＋validator；
不得再把舊 UI 名稱寫成現行顯示名稱。
```

---

## 2026-07-24 — Shared Desktop Calendar production deployment complete

### 背景

```text
BDC、DRC Desktop、Age Birth／As-of 原本存在重複 Desktop Calendar pattern。
Phase A–E 已完成 foundation、三工具遷移、canonical validator 與正式文件化。
本輪 push 至 origin/main，由 Cloudflare Pages 自動部署；Owner 完成正式網域 Production QA。
```

### 正式決策／現況

```text
1. Shared DesktopCalendar 已正式上線至 timiva.app。
2. Production／Deployed HEAD：5c55672。
3. main 與 origin/main 同步。
4. Cloudflare Pages auto-deploy：成功；未執行 manual deploy。
5. 僅允許兩種 variant：inline-large｜popover-compact。
6. BDC visual language 為 shared baseline。
7. BDC：popover-compact。
8. DRC Desktop：inline-large。
9. Age Birth／As-of：各一 popover-compact。
10. 未來 Date Calculator 必須使用 popover-compact。
11. 工具不得自行複製 Calendar DOM／controller／CSS。
12. 工具 CSS 不得覆寫 .sdc-* internals。
13. Canonical validator：scripts/validate-desktop-calendar.mjs（63 passed／0 failed）。
14. Shared Desktop Calendar 正式視為 production baseline。
15. Commit chain：
    3c37d7a feat: add shared DesktopCalendar foundation
    6f7ab99 feat: migrate Business Days Calculator to DesktopCalendar
    9ce6c35 feat: migrate Date Range Calculator desktop calendar to DesktopCalendar
    f25d107 feat: migrate Age Calculator desktop calendars to DesktopCalendar
    5c55672 chore: formalize DesktopCalendar reuse gate
```

### Production verification

```text
BDC／DRC／Age EN／ZH HTTP／signature：PASS
Desktop runtime smoke：PASS
Mobile Owner QA：PASS
Age Birth／As-of 互斥：PASS
DRC Mobile transitional legacy path：無回歸
Cloudflare Pages auto-deploy：PASS
未 manual deploy
Owner Production QA Desktop／Mobile：Final PASS
```

### 保留邊界

```text
DRC Mobile legacy Calendar 仍保留；未來需另立 Mobile Calendar 任務。
不得把此例外擴大為第二套 Desktop Calendar。
新 variant 預設拒絕；需要時須另開 L 層 Plan 並取得 Owner 核准。
Date Calculator 尚未開始。
下一項維護工作為工具分類名稱修正（另串），但不在本筆決策中定義新分類名稱。
```

### 影響

```text
後續工具 Desktop Calendar 必須走 Shared DesktopCalendar＋Reuse Gate。
不得複製 BDC／DRC／Age calendar DOM／controller／CSS。
Production baseline 以 origin/main＝5c55672 為準。
```

---

## 2026-07-24 — Shared DesktopCalendar Phase A–E formalized（Reuse Gate／validator）

### 背景

```text
第二次以上 Desktop Calendar pattern（BDC／DRC／Age）觸發 Reuse Gate。
Phase A–D 完成 shared foundation 與三工具 Desktop migration；
Owner Gate B／C／D Final PASS；Phase E 建立 canonical validator 與文件收尾。
（後續 production deploy 見同日「Shared Desktop Calendar production deployment complete」。）
```

### 決策

```text
1. 正式命名：DesktopCalendar、data-desktop-calendar、data-sdc-*、.sdc-*。
2. 架構：Astro component＋base controller＋shared CSS＋thin adapters。
3. Shared ownership：day grid、month 3×4、year input＋scroll list、
   Esc／outside／focus、popover／inline chrome。
4. Adapter ownership：selection、min／max、selectable、close policy、
   input／結果同步、placement／nudge／avoidRects。
5. Variant 僅兩種：inline-large（DRC Desktop）、popover-compact（BDC、Age、未來 Date Calculator）。
6. 視覺 baseline：以 BDC Desktop Calendar 語彙為準；差異只走 variant tokens。
7. yearList.mode full｜nearby 是資料策略，不是 variant。
   DRC Desktop：nearby ±10；BDC／Age：full（各自 min／max）。
8. DRC Clear 留在工具外層，不進 Shared Calendar。
9. Age Birth／As-of 互斥：Shared DesktopCalendarRegistry＋adapter onBeforeOpen。
10. Dynamic positioning：shared 使用 CSS variables（--sdc-pos-*）；
    工具只提供 anchor／placement／nudge／avoidRects／resolvePopoverPosition。
11. Tool CSS 不得覆寫 .sdc-* 或 [data-desktop-calendar] internals；
    僅允許核准的 root stacking／composition。
12. DRC Mobile／Intermediate／Landscape legacy data-drv2-* calendar
    為核准 transitional exception；不代表可新增第二套 Desktop Calendar。
    未來 Mobile Calendar 共用化須另立任務。
13. Canonical validator：scripts/validate-desktop-calendar.mjs
    （與 compile-check-desktop-calendar.mjs 分離）。
14. Commit chain（後已 push／deploy；見同日 production deployment entry）：
    3c37d7a feat: add shared DesktopCalendar foundation
    6f7ab99 feat: migrate Business Days Calculator to DesktopCalendar
    9ce6c35 feat: migrate Date Range Calculator desktop calendar to DesktopCalendar
    f25d107 feat: migrate Age Calculator desktop calendars to DesktopCalendar
    5c55672 chore: formalize DesktopCalendar reuse gate
15. Date Calculator 尚未開始；未來只能接 popover-compact；
    需要新 variant → L 層 Plan＋Owner 核准（預設拒絕）。
```

### 影響

```text
後續工具 Desktop Calendar 必須走 Shared DesktopCalendar＋Reuse Gate。
不得複製 BDC／DRC／Age calendar DOM／controller／CSS。
Reuse Gate 與 canonical validator 自此正式文件化。
```

---

## 2026-07-22 — ResultSummary Phase A–I production deploy

### 背景

```text
ResultSummary Phase A–I（shared foundation、DRC／BDC migration、Reuse Gate、canonical validator）
已完成並通過 Owner Gates；本輪 push 至 main，由 Cloudflare Pages 自動部署。
Owner 完成正式網域 production visual QA。
```

### 決策／現況

```text
1. ResultSummary Phase A–I 已完成、push、deploy。
2. Production HEAD：c1aea32。
3. DRC 使用 variant=standard；BDC 使用 variant=spacious。
4. DRC／BDC 共用 shared DOM／controller／CSS、三 layout、digit behavior、accessibility。
5. Reuse Gate（docs/workflow/shared-component-reuse-gate.md）與
   canonical validator（scripts/validate-result-summary.mjs）已正式啟用。
6. 正式網域 EN／ZH × Desktop／Mobile Portrait／Mobile Landscape Owner QA：PASS。
7. 首次載入、首次計算、位數字級、欄距、Sheet／Panel：PASS。
8. Blocking issue：無。
9. Production deployed baseline 與 local main／origin/main 已同步。
10. 下一個獨立任務：Age Calculator Desktop calendar 月份／年份下拉樣式修正。
11. Date Calculator 尚未開始。
```

### 影響

```text
ResultSummary 已成為 production shared baseline。
後續工具結果摘要必須走 ResultSummary＋Reuse Gate；不得複製 DRC／BDC 結果 DOM／CSS。
```

---

## 2026-07-19 — Business Days Calculator 正式上線與 Calendar interaction 決策

### 背景

```text
Business Days Calculator／工作日計算完成 standalone、站內連結整合與 Production QA。
需鎖定上線事實、Home／All Tools／Related 整合規則，以及 Desktop Calendar 最終互動，
供後續工具與 Age Calculator 相關修正參考。
```

### 決策

```text
1. BDC 成為 Timiva 第七個工具、V1.5 Search Foundation 第三個工具；已正式上線。
2. 工具只排除週六、週日；起訖皆計入；不維護國定假日資料庫。
3. Home Featured 不加入 BDC；維持既有 4 張：
   Date Range Calculator → Age Calculator → Event Countdown → Year Progress。
4. All Tools dates-events 排序：
   Event Countdown → Date Range Calculator → Days Between Dates → Business Days Calculator → Age Calculator。
5. Inbound Related：
   Days Between Dates：Date Range Calculator → Business Days Calculator → Age Calculator
   Date Range Calculator：Days Between Dates → Business Days Calculator → Event Countdown
6. BDC outbound Related：
   Days Between Dates → Date Range Calculator → Event Countdown
7. Desktop Calendar 最終互動：
   - Calendar 關閉時，日期欄只做 Smart Date 快速輸入（不自動開日曆）
   - Calendar icon 開啟完整 range 模式
   - Calendar 已開啟時，點開始／結束欄切換單端修改（edit-start / edit-end）
   - range 完成後自動關閉
   - edit 模式選日後保持開啟，由使用者自行關閉
8. 不採用原生月份／年份超長 <select>；BDC 使用月份 3×4 grid＋固定高度可捲年份面板（1900–2100）＋4 位輸入。
9. Age Calculator 仍有相同原生 select 問題，留待獨立 regression fix；不視為本次 BDC 上線阻塞。
10. Production QA PASS；Deployed HEAD：8977fe5。
11. 下一支開發工具：Date Calculator／日期加減計算；接續 Hours Calculator。
```

### 影響

```text
BDC 視為已上線 stable tool；未授權不得改寫已驗收核心邏輯。
後續日期工具可沿用 BDC Calendar 月份／年份面板模式，避免原生超長 select。
```

---

## 2026-07-13 — Chinese Calculator tool names standardized

### 背景

```text
Owner 發現中文工具名稱不一致，同時出現「計算機」「計算器」「計算」。
需要建立可長期套用的中文 Calculator 命名規則。
```

### 決策

```text
英文 Calculator 名稱不變。
中文 Calculator 類工具統一使用「○○計算」。
不加「器」，也不使用「計算機」。
非 Calculator 類工具不受影響（例如倒數計時器保留「器」）。
route / slug / tool ID / 英文名 / 排序 / 核心邏輯不變。
Event Countdown 的「事件倒數／事件倒數計時器」現況本輪不統一。
```

### 正式對照

```text
Date Range Calculator → 日期區間計算
Age Calculator → 年齡計算
Days Between Dates → 日期差計算
Business Days Calculator → 工作日計算
Date Calculator / Add or Subtract Days → 日期加減計算
Hours Calculator → 時數計算
```

### 長期規則位置

```text
docs/core/product-principles.md §4.1 中文 Calculator 工具命名
```

---

## 2026-07-13 — Business Days Calculator moved ahead of Date Calculator

### 背景

```text
Date Calculator / Add or Subtract Days 的產品功能規則已大致討論完成，
但預期實作、邊界測試與視覺調整所需時間較多。

Business Days Calculator 的功能較單純，
且 Desktop / Mobile 日期輸入、日期區間選擇、Bottom Sheet、
Smart Date Input 與 RWD 結構可高度沿用 Days Between Dates 已驗證基礎。
```

### 決策

```text
這是開發與實作優先順序調整，不是分類變更、產品方向變更、
Date Calculator 取消／重做，也不是 V1.5 Search Foundation 策略變更。

Business Days Calculator 成為 Timiva 第七個工具與下一支開發工具。
Date Calculator / Add or Subtract Days 改為第八個工具。
Hours Calculator 維持第九個工具。

因此 Owner 決定先完成 Business Days Calculator，
再接續 Date Calculator / Add or Subtract Days。
```

### 原因

```text
Business Days 可較快沿用 Days Between Dates 已驗證的日期輸入與區間 UI 基礎。
Date Calculator 規則雖已大致討論完成，但實作與測試成本較高，延後可降低並行風險。
```

### 更新後順序

```text
5. Age Calculator — 已完成 · 已上線
6. Days Between Dates — 已完成 · 已上線
7. Business Days Calculator — 下一支開發工具
8. Date Calculator / Add or Subtract Days — 接續開發
9. Hours Calculator
```

### 不變邊界

```text
V1.5 仍為 Search Foundation／搜尋鋪路期
四大產品分類不變
Date Calculator 規則討論成果保留，但暫不進入實作
Business Days Calculator MVP 維持：
  只排除星期六與星期日
  不做國定假日完整資料庫
  不做國家／地區假日選擇
  不做自訂工作週或自訂假日
不因本決策修改 production 工具、routes、catalog 或程式碼
```

---

## 2026-07-11 — Days Between Dates production complete

### 背景

```text
Days Between Dates standalone + Post-tool Link Integration 已完成並 push。
B7 Production Verification 於 timiva.app 通過。
```

### 決策／現況

```text
Days Between Dates 已正式上線於 https://timiva.app。
視為 V1.5 Search Foundation 第二個工具 · Timiva 第六個工具。
standalone + link integration complete。
B7 Production Verification：PASS · No blocking issues found。
Standalone commit：69ba30b feat: add Days Between Dates standalone tool
Link Integration commit / Deployed HEAD：18a262c feat: integrate Days Between Dates links
```

### 站內整合結果

```text
Home：不加入 Days Between Dates；維持固定 4 張 Featured
  Date Range → Age Calculator → Event Countdown → Year Progress
All Tools：加入 Days Between Dates
  dates-events：Event Countdown → Date Range → Days Between Dates → Age Calculator
Inbound Related Tools：
  Date Range Calculator includes Days Between Dates
  Age Calculator includes Days Between Dates
  Event Countdown / Year Progress / Countdown Timer：未加入 DBD inbound
```

### 邊界

```text
不得在未授權任務中改寫已驗收 Days Between Dates 核心邏輯。
文件以 docs/tools/days-between-dates/ 與 docs/project/current-status.md 為準。
```

---

## 2026-07-11 — Days Between Dates Post-tool Link Integration

### 背景

```text
Days Between Dates standalone 已完成並 commit：
69ba30b939980b40a438f1d2016a641e2502d958（feat: add Days Between Dates standalone tool）
Owner 批准進入 Post-tool Link Integration。
```

### 決策

```text
Home：不加入 Days Between Dates（維持固定 4 張 Featured）
All Tools：加入 Days Between Dates
dates-events 排序：
  event-countdown → date-range → days-between-dates → age-calculator
Inbound Related Tools：
  Date Range：[days-between-dates, event-countdown, age-calculator]
    （替換 countdown-timer）
  Age Calculator：[date-range, days-between-dates, event-countdown]
    （替換 year-progress）
  Event Countdown / Year Progress / Countdown Timer：本輪不加 DBD
DBD outbound：改用 catalog getRelatedTools
  [date-range, age-calculator, event-countdown]
Icon：calendar（不用 plus-square）
```

### 狀態邊界

```text
Link Integration 已完成並上線（見「Days Between Dates production complete」）。
Deployed HEAD：18a262c。
```

---

## 2026-07-10 — V1.5 redefined as Search Foundation

### 背景

```text
Age Calculator 已正式上線於 https://timiva.app。
Owner 希望 V1.5 先鋪高搜尋、高流量、低維護的日期與時間工具，
再補齊 Daily Rhythm 等品牌差異化工具線。
```

### 決策

```text
V1.5 改為 Search Foundation／搜尋鋪路期。
先做高搜尋意圖、低維護日期與時間工具。
四大分類完整補齊（含 Daily Rhythm）延後至 V2。
這是開發優先順序策略，不改變 Timiva 四大分類。
```

### 暫定順序

```text
5. Age Calculator — 已完成 · 已上線
6. Days Between Dates — 已完成 · 已上線
7. Date Calculator / Add or Subtract Days
8. Business Days Calculator
9. Hours Calculator
10. Lunar Date Converter — optional
11. Pet Age Calculator — optional
12. Japanese Era Converter — optional
```

> 註：此暫定順序已於 2026-07-13 調整，最新順序以後續決策「Business Days Calculator moved ahead of Date Calculator」為準。

### 邊界

```text
不做大型資料庫
不做健康建議
不做農民曆 / 宜忌 / 吉日 / 沖煞
不做國定假日完整資料庫
不改變 Timiva 四大分類
Business Days MVP：排除週末即可
Japanese Era：只做現代年號換算
```

### 發布節奏

```text
V1.5 搜尋型工具採：
單工具開發 → 單工具驗收 → 單工具站內整合 → 單工具 release check
→ Owner 確認後 deploy
工具頁完成 ≠ 可直接上線
仍需 Post-tool Link Integration Gate
```

---

## 2026-07-10 — Age Calculator 正式上線（V1.5 + B7 Production Verification）

### 背景

```text
Age Calculator 完成 standalone、Post-tool Link Integration、Home Featured reorder、
Home copy alignment，並經 B5 pre-push QA、B6 push、B7 production verification。
```

### 決策／現況

```text
Age Calculator 已正式上線於 https://timiva.app。
視為 V1.5：standalone + link integration 完成。
Deployed HEAD：f48df91 feat: integrate Age Calculator links。
Cloudflare Pages 自動部署成功。
main 與 origin/main 同步 · working tree clean。
B7 Deploy / Production Verification：Pass · No blocking issues found。
```

### Home Featured Tools（固定 4 張）

```text
1. Date Range Calculator
2. Age Calculator
3. Event Countdown
4. Year Progress
Countdown Timer 不在首頁 Featured；仍保留 All Tools / 路由 / Related / 核心功能。
```

### Production QA 摘要

```text
Home EN / ZH — Pass
All Tools EN / ZH — Pass（含 Age Calculator 與 Countdown Timer）
Age Calculator EN / ZH · Desktop / Mobile — Pass
Related Tools — Pass
Existing tools quick check — Pass
```

### 邊界

```text
不得在未授權任務中改寫已驗收 Age Calculator 核心邏輯。
文件以 docs/tools/age-calculator/ 與 docs/project/current-status.md 為準。
```

---

## 2026-07-10 — Age Calculator standalone 完成與 B3D Final QA Re-check

### 背景

```text
Age Calculator 完成 B1B / B2A / B2B / B2C 與 B3C invalid birth reset bugfix，
並通過 B3D Final QA Re-check。
```

### 決策／現況

```text
Age Calculator standalone 視為實作完成（尚未 Post-tool Link Integration）。
B3D Final QA Re-check：Pass · No blocking issues found。
HEAD：f5416b6（fix: reset Age Calculator invalid birth state）。
尚未 push / deploy。
下一步：Owner 授權後執行 Post-tool Link Integration。
```

### 最終規格摘要（影響後續判斷）

```text
Desktop birth：單一智慧 input + calendar popover（month / year select）
Mobile birth：Year / Month / Day 三欄 + auto-advance
As-of 預設 today
Desktop As-of：calendar popover；非 today 顯示 back icon；與 birth calendar 互斥
Mobile As-of：原生 date picker；不顯示 back icon
出生年份：1900 ～ today
empty / incomplete → 結果 0，無 invalid icon
complete invalid birth → 結果 0 + invalid icon（不保留上一個 valid 結果）
as-of earlier than birth → 結果 0 + as-of invalid
As-of 不可未來；範圍 1900-01-01 ～ today
leap day 2/29：閏年 2/29；非閏年週年 3/1
Day 0 規則；自然日曆年／月／日
```

### Commits

```text
cb09fc6 — feat: add Age Calculator B1B
72c3d58 — feat: add Age Calculator B2A
fb2d21f — feat: add Age Calculator B2B
cc31c79 — feat: add Age Calculator B2C
f5416b6 — fix: reset Age Calculator invalid birth state
```

### B3D 驗證摘要

```text
npm run build — Pass
validate-seo-head — Pass（460）
validate-sitemap — Pass（375）
validate-age-calculator-math — Pass（130）
git diff --check — Pass
Desktop EN / ZH · Mobile portrait / landscape EN / ZH — Pass
Content / SEO / Related Tools — Pass
```

### 邊界

```text
不得在未授權任務中改寫已驗收 Age Calculator 核心邏輯。
不得自行開始 Post-tool Link Integration / push / deploy。
文件以 docs/tools/age-calculator/ 與 docs/project/current-status.md 為準。
```

---

## 2026-06-30 — Official-domain V1 smoke test passed

### 背景

```text
timiva.app 已連接 Cloudflare Pages，DNS / HTTPS / www redirect / email forwarding 完成後，
Owner 在正式網域進行 V1 production smoke test。
```

### 決策

```text
Timiva V1 視為已在正式網域 timiva.app 提供服務。
V1 production smoke test：PASS（非 exhaustive QA；不代表所有瀏覽器、裝置與 edge cases 均已完整覆蓋）。
```

### 驗證範圍（Owner 實測摘要）

```text
網域與 HTTPS
EN / ZH
首頁與 Legal 頁
四個 V1 工具主要流程
全站導覽與語系切換
Desktop · mobile portrait · mobile landscape
Chrome mobile · Safari Private Browsing
Consent / GA4 on timiva.app
Legal mobile-landscape meta hotfix（40761d3）已部署並通過
```

### Safari 快取 QA note

```text
Safari 一般瀏覽模式曾出現異常舊版畫面；
Chrome mobile 與 Safari Private Browsing 均正常。
清除 timiva.app 的 Safari 網站資料後恢復正常。
確認為舊 cache / website data，未新增 Safari-specific workaround 或 production code。
```

---

## 2026-06-30 — www redirects to apex domain

### 決策

```text
Canonical host 採 timiva.app（apex）。
www.timiva.app 使用 Cloudflare 301 redirect 至 timiva.app。
Redirect 保留 path 與 query string。
```

### 實作摘要

```text
移除 Porkbun pixie 舊 www 與 wildcard *.timiva.app DNS records。
```

### 驗證範例

```text
https://www.timiva.app/ → https://timiva.app/
https://www.timiva.app/zh/ → https://timiva.app/zh/
```

---

## 2026-06-29 — timiva.app connected to Cloudflare Pages

### 決策

```text
timiva.app 採 Cloudflare 作為 authoritative DNS。
Porkbun 保留為 domain registrar 與 email forwarding provider。
Cloudflare Pages 使用 timiva.app 作為正式主網域。
HTTPS / SSL 啟用完成。
```

### 驗證

```text
Cloudflare zone：Active
Pages custom domain：Active
HTTPS / SSL：PASS
正式主網域：https://timiva.app
MX / SPF records 保留（Porkbun email forwarding）
hello@timiva.app 寄信測試成功；郵件轉寄正常
```

---

## 2026-06-28 — GA4 採 privacy-first Basic Consent

### 背景

```text
Timiva 需要了解網站與工具使用情況以改善產品，但必須在使用者明確同意前避免載入 Google tag 或傳送 Analytics 資料。
廣告（AdSense）仍屬未來範圍，不可與 Analytics consent 混為一談。
```

### 決策

```text
使用 Google Analytics 4 direct Google tag（gtag.js）
不使用 Google Tag Manager
未取得明確同意前不載入 Google tag
unknown / rejected 不傳送 Analytics
accepted 才允許 analytics_storage = granted
ad_storage、ad_user_data、ad_personalization 永遠 denied
Consent 儲存於 LocalStorage（timiva.analytics.consent，v:1）
使用者可從 Footer Analytics settings / 分析設定變更選擇
consentSaved 與 tagLoaded 必須分離（Save 成功不等於 tag 已載入）
localhost 可保存 consent，但不得載入 tag（零 googletagmanager request）
Google Signals 與 user-provided data collection 關閉
不使用 Google Ads 或廣告個人化（透過此 analytics 設定）
Measurement ID 只能由 PUBLIC_GA_MEASUREMENT_ID 提供
無 env 時 Consent UI、Footer 分析設定、script 引用必須完全停用
Privacy / Terms（EN / ZH）必須與實作同步
scripts/validate-analytics-consent.mjs 為正式防回歸 validator
```

### 邊界

```text
廣告仍屬未來可能範圍；Legal 已分開描述，未啟用 AdSense 或廣告追蹤。
不在 repo 內硬編碼 Measurement ID。
不在 localhost / 無 env build 輸出 Consent 或載入 tag。
```

### 驗證

```text
Batch A–D 完成
Owner 實機 QA（本地）：通過
validate-analytics-consent.mjs：disabled 179/0 · placeholder enabled 172/0
runtime harness：50/0
validate-tool-link-integration.mjs：176/0
```

### 線上驗證（timiva.pages.dev · post-deploy）

```text
Cloudflare Production 已設定 PUBLIC_GA_MEASUREMENT_ID（僅 env，未寫入 Git）
設定 env 後重新部署完成
Online Consent / Network QA：PASS
GA4 Realtime：PASS（1 active user · 4 page views；/en/ · /en/countdown-timer/ · /en/event-countdown/ · /en/privacy/）

Consent 實測摘要：
- unknown：Banner 顯示 · 0 GA requests
- Necessary only：consent 保存 · 0 googletagmanager / collect requests
- Allow analytics：gtag.js 200 · collect 204 · accepted 狀態保留
- Allow → Necessary only：切換後無新 GA requests · rejected 狀態保留
```

### 正式網域驗證（timiva.app · post-domain cutover）

```text
Official-domain Consent / Network QA：PASS

unknown：Consent Banner 顯示 · 0 GA requests
Necessary only：consent 正常保存 · 0 googletagmanager / collect requests
Allow analytics：gtag.js 正常載入 · collect 正常送出 · consent 刷新後保留
Allow analytics → Necessary only：停止後續 GA requests · rejected 狀態保留

GA4 Realtime：成功收到 timiva.app 頁面瀏覽資料（smoke-test 驗證；非正式流量統計）
```

---

## 2026-06-28 — Countdown Timer 完成提示音改用本地音檔

### 背景

```text
原本使用 Web Audio API 三音 chime。
桌機低系統音量下過小聲。
iPhone 靜音模式會使 Web Audio 無聲。
Owner 平常長期使用靜音模式與低媒體音量。
```

### 決策

```text
使用原創本地 WAV（public/audio/countdown-complete.wav）
搭配 HTMLAudioElement 作為主要完成提示音。
既有 Web Audio chime 保留為 fallback。
```

### 原因

```text
提高低音量下的可辨識度
改善 iPhone 靜音模式的真實使用情境
不新增外部套件
不依賴遠端音訊資源
維持既有 UI、狀態機與 Sound preference（timiva-countdown-timer-sound-enabled）
```

### 邊界

```text
只保證頁面位於前景時的提示音。
不承諾背景、鎖屏或原生鬧鐘能力。
```

### 驗證

```text
Owner 已完成桌機與 iPhone 實機驗收。
iPhone 靜音模式開啟與關閉皆可播放。
低媒體音量下可辨識。
npm run build 通過。
已 push 至 origin/main（5ee7613）。
Cloudflare Pages 線上驗收通過。
```

規格：`docs/tools/countdown-timer/product-spec.md` §7.4、不可回歸條件

---

## 2026-06-27 — Global Interactive Cursor Baseline

Decision:

```text
Promote cursor behavior to a global semantic base rule in src/styles/global.css.
Remove cursor ownership from Utility Capsule baseline.
```

Context:

```text
Initial Owner finding appeared limited to Year Progress and Event Countdown.
A temporary cursor:pointer was added to .tool-utility-control.
Broader review showed Tailwind v4 button cursor behavior affected the whole site.
```

Result:

```text
Global baseline: cursor for enabled semantic interactive elements
Utility Capsule baseline: transition, hover lift, shadow, active reset only
```

Validator：`node scripts/validate-global-interactive-cursor-baseline.mjs`

Follow-up (same day):

```text
Redundant local cursor:pointer and cursor-pointer removed from ordinary semantic controls.
Global base layer is the sole ordinary pointer source.
Later-loaded local pointer rules must not override disabled / aria-disabled default.
```

---

## 2026-06-27 — Global Interactive Cursor + Utility Capsule Owner approval

Decision:

```text
Global Interactive Cursor Baseline and Shared Utility Capsule Control Baseline
passed automated validation and Owner real-device verification (2026-06-27).

Global base layer is the sole ordinary semantic pointer source.
Utility Capsule baseline owns motion only.
Year Progress B3 final standalone approval passed.

Next gate: standalone commit.
```

Owner verification covered:

```text
Desktop fine pointer, mobile portrait, mobile landscape, EN, ZH
Enabled / disabled / text-input cursor states
EC and YP Utility Capsule hover
Date Range and Countdown Timer regression checks
```

---

## 2026-06-27 — Shared Utility Capsule Control interaction baseline

Decision:

```text
Centralize V2 Utility Capsule Control interaction in tool-utility-control-v2-baseline.css.
Semantic opt-in class: .tool-utility-control
```

Triggered during:

```text
Year Progress B3 Owner final review — Theme / Share hover inconsistency vs Event Countdown
```

Actions:

```text
Event Countdown interaction promoted from local reference to shared baseline
Year Progress local duplicate hover / transition removed
Shared semantic role chosen instead of styling all .preview-tool-control-btn controls
Date Range and Countdown Timer explicitly excluded
```

Included controls:

```text
Event Countdown: Edit, Theme, Share
Year Progress: Theme, Share
```

Excluded examples:

```text
Date Range date trigger (primary task entry)
Countdown Timer Sound (functionally secondary, not a Utility Capsule Control)
Countdown Timer primary row, Quick Start, sheet actions, drawer toggles
```

Canonical rule:

```text
docs/standards/interactive-controls.md
```

當時完成共用互動基準規劃與驗證；現行長期規則已整理至互動控制規範。

---

## 2026-06-10 — Project workflow becomes file-driven

Decision:

```text
Timiva 後續不再依賴每次複製長 prompt。
改成 AGENTS.md + current-status + task brief + validation report 的文件驅動工作流。
```

Reason:

```text
降低 ChatGPT / Cursor 之間貼來貼去的負擔。
讓 Cursor 每次讀固定規則與任務檔。
讓新討論串可以快速接續狀態。
```

Implementation:

```text
AGENTS.md
docs/project/current-status.md
docs/project/decision-log.md
local-docs/tasks/
local-docs/reports/
```

---

## 2026-06-10 — Current recommended next task

Decision:

```text
Event Countdown V2 中文版、Legal Pages、Footer 語系切換完成後，下一步優先做 Pre Deploy Final Check。
```

Reason:

```text
目前可視為收尾的範圍已包含：
1. Event Countdown V2 中文正式切換
2. Legal Pages 正式內容與 Markdown 架構
3. Footer 語系切換體驗補強
```

---

## 2026-06-10 — Legal pages architecture

Decision:

```text
Legal / Text Pages 正式採用獨立 Markdown 內容檔 + Astro route entry + LegalTextLayout。
```

Rules:

```text
正式長文放在 src/content/legal/{locale}/*.md。
Route 只負責載入 Markdown、套用 LegalTextLayout、設定 metadata。
不把正式長文直接寫死在 .astro。
不使用 MDX。
不新增新的 LegalLayout。
純文字頁不放廣告。
```

---

## 2026-06-10 — Legal naming

Decision:

```text
中文正式命名使用「使用條款」，不使用「使用規範」。
英文 Footer 使用 Terms；英文頁面正式標題使用 Terms of Use。
```

English naming:

```text
Footer: Terms
Page H1: Terms of Use
Meta title: Terms of Use | Timiva
Route: /en/terms/
File: terms.md
```

---

## 2026-06-10 — Footer language switch behavior

Decision:

```text
Footer language switch should preserve the corresponding route instead of sending users back to language home.
```

Examples:

```text
/zh/privacy/ → /en/privacy/
/en/terms/ → /zh/terms/
/zh/contact/ → /en/contact/
/zh/event-countdown/ → /en/event-countdown/
```

---

## 2026-06-10 — Event Countdown V2 Chinese production route

Decision:

```text
/zh/event-countdown/ uses EventCountdownV2 in production mode.
```

Protected scope:

```text
Do not modify /en/event-countdown/ unless explicitly asked.
Do not modify /preview/event-countdown-v2 unless explicitly asked.
Do not go back to V1 unless a critical rollback is requested.
```


---

## 2026-06-13 — Date Range Calculator V2 production migration completed

Decision:

```text
Date Range Calculator 正式遷移到新版工具頁 V2 layout。
EN / ZH 路由皆切換至 DateRangeCalculatorV2。
```

Confirmed scope:

```text
/en/date-range-calculator/
/zh/date-range-calculator/
Desktop
Desktop → mobile intermediate breakpoints
Mobile portrait
Mobile landscape
Opened date panel
Overlay / scroll lock
FAQ JSON-LD
Tool Drawer
ToolAdSlot
```

Rules:

```text
Date Range V2 is now treated as the production baseline.
Do not return to the old DateRangeCalculator layout unless a rollback is explicitly requested.
Old DateRangeCalculator component can remain as rollback reference.
Do not rewrite Date Range calculation logic unless a future task explicitly targets calculation behavior.
```

---

## 2026-06-13 — Tool page V2 result rhythm baseline

Decision:

```text
新版工具頁需要共用結果區視覺節奏，而不是每個工具單獨微調。
```

Confirmed baseline:

```text
Desktop tool title → main result gap: 8px.
Tool stage → lower content spacing: at least 48px.
Main result number colors should stay consistent across tools.
Result label / meta colors should stay consistent across tools.
Result number size may vary per tool type and breakpoint.
```

Rules:

```text
Tool title style should remain consistent across tools.
Tool title → result spacing should be treated as shared rhythm.
Only position / size may be adjusted per tool when content type requires it.
Do not reduce shared spacing in order to force everything into the first screen.
```

Historical note:

```text
此 entry 的 Desktop title → result 8px rhythm 已由
2026-08-22 Component Style Baseline Decision A1 取代。

現行新工具 standard：
Mobile 1.5rem
Desktop 2rem

DRC Desktop 因 DesktopCalendar inline-large 為 formal compact exception：
Mobile 1.5rem
Desktop 0

8px 不再作為新工具 canonical reference。
現行規則見 docs/standards/layout-system.md §6.0.1。
```

---

## 2026-06-13 — Date Range V2 responsive mode rules

Decision:

```text
Date Range V2 must use mutually exclusive RWD modes.
Desktop, mobile portrait, and mobile landscape compact rules must not appear at the same time.
```

Rules:

```text
Desktop / tablet-wide can use inline control and inline calendar.
Mobile portrait uses first-screen result + Start date — End date capsule + bottom sheet calendar.
Mobile landscape compact uses compact result layout and compact opened panel.
Intermediate widths must not be misclassified as mobile landscape compact.
824–899px uses portrait-level capsule size.
True compact button sizing is only allowed for real mobile landscape / low-height conditions.
```

Avoid:

```text
Duplicate Start date — End date controls.
Inline calendar appearing in the wrong RWD mode.
Mobile landscape rules being triggered by width alone.
Desktop and mobile controls visible at the same time.
```

---

## 2026-06-13 — Date Range V2 mobile landscape layout

Decision:

```text
Date Range V2 mobile landscape uses a dedicated compact layout rather than the mobile portrait result stack.
```

First-screen structure:

```text
Back Timiva button
Tool title + result row as one centered visual group
Start date — End date capsule pinned to the first-screen bottom area
```

Result row:

```text
Total Days / Workdays / Weekends are shown as three equal columns.
All three numbers use the same size in mobile landscape.
All three labels use the same size, color, and spacing.
The number size may align with Event Countdown V2 mobile landscape compact result number.
```

Opened panel:

```text
Start date and End date are shown as two side-by-side fields.
Fields follow Event Countdown V2 sheet input visual language.
Label stays inside the field and does not disappear.
Clear dates is a left-aligned plain text button on the second row.
Clear dates should not be a capsule button.
```

---

## 2026-06-13 — Shared tool overlay / backdrop baseline

Decision:

```text
All new tool-page mobile sheets / panels should share one overlay, backdrop, and scroll-lock baseline.
```

Rules:

```text
Opening a tool operation sheet / panel should show a semi-transparent dark backdrop.
Background page scroll should be locked while the sheet / panel is open.
Clicking the backdrop should close the active sheet / panel.
Closing the sheet / panel should remove backdrop and scroll lock.
Mobile portrait and mobile landscape use the same overlay visual language.
Panel height / position may differ between portrait and landscape.
```

Implementation note:

```text
Shared baseline file: tool-overlay-v2-baseline.css.
Shared scroll lock class: tool-operation-open.
Event Countdown V2 overlay may be teleported to document.body, so body-level selectors may be required.
Do not break Event Countdown V2 overlay behavior while sharing the baseline.
```

---

## 2026-06-13 — Tool ad placeholders stay disabled before live ads

Decision:

```text
ToolAdSlot placeholders exist for future monetization planning, but live tool pages should not show reserved ad boxes in production state yet.
```

Rules:

```text
Event Countdown V2 main and sidebar ToolAdSlot use is-disabled.
Date Range V2 main and sidebar ToolAdSlot use is-disabled.
is-disabled should not render visible dashed boxes or ad-size labels.
The tool stage → lower content spacing should remain stable even when ads are disabled.
Do not add live AdSense, adsbygoogle, publisher IDs, or ad slot IDs until a future ad integration task explicitly approves it.
```

---


## 2026-06-14 — Countdown Timer V1 product specification finalized

Decision:

```text
Countdown Timer is Timiva V1's third tool.
The product / interaction / layout specification is mostly finalized.
This is not a production implementation task yet.
```

Scope:

```text
Countdown Timer is a general countdown timer.
It is not Pomodoro, Stopwatch, Fullscreen Timer, floating timer, or PWA in V1.
```

Core interaction decisions:

```text
Quick Start buttons are one-tap starts, not additive settings.
Last duration appears as the first Quick Start option after a duration has actually been started.
Mobile tapping the central time opens Custom time bottom sheet.
Desktop tapping the central time enters inline edit.
Sound defaults to off and can be toggled during countdown.
Active countdown uses target end time for accurate recalculation after returning from background.
Refreshing does not restore an active countdown; only Last duration and sound preference may persist.
```

Layout decisions:

```text
Mobile portrait keeps all main operations in the first screen.
Mobile landscape hides Quick Start and uses a three-column compact layout: Cancel left, ring/time center, primary control right.
Desktop keeps the same main visual structure, shows Quick Start in one row, and uses standard Timiva capsule controls near the timer instead of bottom-fixed controls.
```

Custom sheet decision:

```text
Custom time bottom sheet uses Hours / Minutes / Seconds inputs with fixed labels and no default focus.
The sheet primary action is Apply and start / 套用並開始.
The sheet Cancel uses a plain text-button style, referencing the Clear button inside the Date Range Calculator sheet.
This sheet Cancel style does not apply to the main timer Cancel control.
```

---

## 2026-06-14 — Mobile Sheet Shared Style should precede Countdown Timer implementation

Decision:

```text
Before implementing Countdown Timer, Timiva should define and preview a shared Mobile Sheet style baseline.
```

Reason:

```text
Countdown Timer will introduce a Custom time bottom sheet.
A shared baseline should be defined first so the new tool does not create another one-off sheet style.
```

Task order:

```text
1. Mobile Sheet Shared Style spec + preview baseline
2. Countdown Timer implementation task
3. Later, optionally align existing sheets if Owner starts a cleanup task
```

Shared style decisions:

```text
Mobile sheet titles are not default.
Use a short title only when the sheet has multiple option groups or the function would otherwise be unclear.
Portrait and landscape fields should use compact inline field language: label on / inside the left side and always visible.
No floating labels and no disappearing labels.
Portrait usually uses one field per row.
Landscape can use 2-column or 3-column rows.
Countdown Timer H / M / S may use three columns even in portrait because time input is a natural group.
```

Button decisions:

```text
Sheet primary actions use the current Timiva capsule button style.
Sheet secondary actions use plain text-button style.
Cancel / Clear-style sheet actions reference the Clear button inside the Date Range Calculator sheet.
```

Protected scope:

```text
Do not modify Event Countdown V2 production behavior in the Mobile Sheet Shared Style task.
Do not modify Date Range Calculator V2 production behavior in the Mobile Sheet Shared Style task.
Do not modify Header, Footer, BaseLayout, or global background.
Do not commit or deploy without Owner approval.
```

---

## 2026-06-14 — Mobile Sheet Shared Style baseline completed

Decision:

```text
Mobile Sheet Shared Style preview baseline is completed and Owner real-device verified.
It is now ready to inform the Countdown Timer Custom time sheet task.
```

Final preview route:

```text
/preview/mobile-sheet-shared-style/
```

Final implementation decisions:

```text
The preview uses the validated /preview/tool shared tool page shell.
The preview adds only an Open sheet test button inside the shared tool page environment.
The task tests only the Mobile Sheet body, overlay, fields, action row, portrait bottom sheet, and landscape compact panel.
It does not create a custom preview-only outer shell.
```

Final landscape decision:

```text
In mobile landscape, only the action row is fixed.
Cancel / Apply and start remain visible.
All inputs live inside one scrollable sheet body:
H / M / S
Name
Start / End
H / M / S do not need to remain fixed in landscape.
Avoid tiny nested scroll areas on iPhone Safari / Chrome.
The first visible input row must not be clipped.
```

Files / architecture:

```text
src/styles/preview/tool-preview-first-screen.css
src/pages/preview/tool.astro
src/pages/preview/mobile-sheet-shared-style/index.astro
src/components/preview/MobileSheetSharedStylePreview.astro
src/styles/tools/tool-mobile-sheet-v2-baseline.css
public/scripts/mobile-sheet-shared-style-preview.js
```

Validation:

```text
Owner real-device testing passed.
Mobile portrait passed.
Mobile landscape passed.
npm run build passed.
Validation report accepted after correcting report date to 2026-06-14.
No production Event Countdown V2 / Date Range Calculator V2 behavior was modified.
No Header / Footer / BaseLayout / global background changes.
```

Minor notes:

```text
Preview msb-scroll-lock is not yet the same as production tool-operation-open.
Portal overlay rules may later be consolidated with tool-overlay-v2-baseline.css.
Landscape height token should be rechecked when integrated into a production tool.
iOS keyboard / interactive-widget behavior still needs tool-level QA during Countdown Timer implementation.
```

---

## 2026-06-14 — Shared component previews must use validated tool page shell

Decision:

```text
Shared tool components should be preview-tested inside the already validated shared tool page shell.
Do not create a separate preview-specific viewport / safe-area / landscape outer shell to test shared components.
```

Reason:

```text
The Mobile Sheet task initially spent unnecessary time re-testing preview outer shell behavior such as viewport-fit, safe-area, Header stacking, and mobile landscape first-screen alignment.
Those behaviors had already been validated in the shared tool page layout.
Future component previews should reuse the common tool page environment so the task tests only the component under review.
```

Rule:

```text
共用工具元件要放在共用工具頁版型中測試。
外層用已驗收的，不重新測；本輪只驗元件本體。
```

---

## 2026-06-14 — New tool implementation order becomes layout-first

Decision:

```text
Timiva 後續新增工具時，正式採用「版型 → 下方內容 → 上方靜態工具畫面 → 互動與動態」的實作順序。
```

Standard order:

```text
1. 建立正確工具頁版型
   先建立 route、V2 tool page shell、Header / Footer、first-screen container、lower content area、drawer / ToolAdSlot disabled 結構。

2. 補下方靜態內容
   先完成 About、How to use、FAQ、FAQ JSON-LD、Related Tools、EN / ZH 文案。

3. 做上方工具靜態畫面
   先不寫互動，確認 mobile portrait、mobile landscape、desktop 的整體視覺、比例、節奏。

4. 最後才加互動與動態
   再做 JS state machine、使用者操作、LocalStorage、bottom sheet、動畫、音效等。
```

Reason:

```text
先建立正確版型與內容，可以避免工具尚未成形時就把時間花在複雜 JS、互動狀態或動態效果上。
這個順序能讓 Owner 先確認頁面是否像 Timiva 工具，再進入高風險互動開發。
也能降低 layout drift、減少回頭重修版型與測試環境的成本。
```

Rules:

```text
B0 scaffold 必須使用既有 V2 工具頁共用版型，不是只有 Header / Footer + 空白內容。
下方 About / How to use / FAQ / Related Tools 可以在上方工具靜態畫面之前先完成。
上方工具靜態畫面完成並經 Owner 視覺確認後，才開始工具互動程式。
不要在同一批次混做版型、內容、靜態 UI、state machine 與動態效果，除非 Owner 明確批准。
```

Application:

```text
Countdown Timer 開始採用此順序：
B0：V2 工具頁版型 scaffold
B1A：下方內容層（About / How to use / FAQ / Related Tools）
B1B：上方工具靜態畫面
B2+：互動程式、state machine、sheet、音效與動態效果
```

---

## Standing decision — Product direction

Decision:

```text
Timiva is a mobile-first, Widget-like time and daily rhythm tool site.
```

Core principle:

```text
少工具，但每個都超舒服。
```

Avoid:

```text
Traditional tool site
Dense SEO portal
Large productivity app
Feature-heavy dashboard
Backend/database-heavy service
```

---

## Standing decision — Owner approval

Decision:

```text
Timiva is currently in Phase A: Owner-led confirmation.
```

Rules:

```text
Agents passing does not mean automatic launch.
Cursor finishing does not mean commit is allowed.
Build passing does not mean deploy is allowed.
Owner must explicitly approve next step, commit, or deploy.
```

---

## 2026-06-21 — Countdown Timer final accepted product decisions

Status: Accepted · Owner real-device confirmed · Final QA passed · Committed `77c6aa8` · Not pushed · Not deployed

Decision:

```text
Countdown Timer V2 is complete on Desktop, Mobile portrait, Mobile landscape, EN, and ZH.
The accepted implementation is now frozen except for explicit regression tasks.
```

Final rules:

```text
Desktop tick ring is decorative and non-interactive.
Mobile portrait uses a 60-tick interactive ring with 1-minute snap.
Initial untouched ring state is 0; after interaction, 12 o'clock represents 60 minutes.
Selection modifies existing tick elements; no dot or overlay radial line.
Mobile portrait and landscape share one Custom time sheet implementation.
Mobile landscape hides ring, Sound UI, Quick Start, and Last UI.
Refresh does not restore active countdown.
Only Last duration and Sound preference persist.
```

Commit:

```text
77c6aa8 — feat: add Countdown Timer V2
23 files changed
Build passed
Working tree clean after commit
```

Release state:

```text
Tool implementation committed.
Post-tool Link Integration later completed by Owner confirmation.
The integration commit hash was not provided in this discussion.
Push / deploy status after integration was not provided.
```

---

## 2026-06-21 — Shared drawer baseline consolidation

Status: Accepted · Regression spot-check PASS

Decision:

```text
Related Tools drawer hover suppression is centralized in tool-drawer-v2-baseline.css.
Event Countdown V2, Date Range Calculator V2, and Countdown Timer V2 share the same no-translate drawer card behavior.
```

---

## 2026-06-21 — Post-tool Link Integration Gate adopted

Status: Accepted workflow decision

Decision:

```text
A tool is not considered fully integrated when its standalone implementation is complete.
After Owner real-device verification and the tool implementation commit, every new tool must pass a separate Post-tool Link Integration Gate.
```

Standard flow:

```text
Tool implementation complete
→ Owner real-device confirmation
→ Tool implementation commit
→ Post-tool Link Integration
→ Link Integration QA
→ Link Integration commit
→ Push / Deploy Readiness
```

Required integration scope:

```text
Canonical tool catalog / data source
All Tools inclusion for every published tool
Inbound Related Tools links from relevant existing tools
Home integration only when a card already exists or Owner selects the tool as featured
EN / ZH locale-preserving routes
Alternate paths, canonical, hreflang, sitemap, and ItemList checks where applicable
Build, broken-link, and regression QA
```

Rules:

```text
Do not redesign ToolCard or Related Tools during link integration.
Do not modify the completed tool's core functionality.
Do not hard-code duplicate tool data across Home, All Tools, and Related Tools.
Link Integration should use a separate QA checkpoint and normally a separate commit.
```

Documents:

```text
docs/workflow/tool-link-integration.md
local-docs/tasks/_tool-link-integration-task-template.md
```

First application:

```text
Countdown Timer is the first formal application of this Gate.
Its tool implementation is committed as 77c6aa8.
Completed by Owner confirmation:
- connected the existing Home card
- added Countdown Timer to All Tools
- added Countdown Timer inbound cards to Event Countdown and Date Range Calculator
```

Release state:

```text
Countdown Timer implementation committed.
Link Integration completed by Owner confirmation.
Link Integration commit hash not provided in this discussion.
Push / deploy status after integration not provided.
```

---

## 2026-06-21 — Countdown Timer Post-tool Link Integration completed

Status: Owner confirmed complete

Decision:

```text
Countdown Timer is fully implemented and integrated into site discovery.
The previous “Link Integration pending” status is closed.
```

Completed scope:

```text
Home formal EN / ZH links
All Tools availability
Event Countdown inbound Related Tools link
Date Range Calculator inbound Related Tools link
Locale-aware route behavior
```

Record boundary:

```text
Countdown Timer tool implementation commit remains 77c6aa8.
The Link Integration commit hash was not provided in this discussion.
Do not invent or infer the missing commit identifier.
```

---

## 2026-06-21 — V1 fourth tool changed to Year Progress

Status: Product decision confirmed

Decision:

```text
Timiva V1’s fourth tool is Year Progress / 今年進度.
It replaces the earlier V1 plan for a multi-mode Life Progress Bar.
```

Routes:

```text
/en/year-progress/
/zh/year-progress/
```

Category:

```text
Life Progress / 人生進度
```

Reason:

```text
Year Progress is clearer, zero-input, lower-maintenance, easier to understand in seconds, and better aligned with Timiva’s “few tools, each very comfortable” principle.
```

Future rule:

```text
Do not place Year / Month / Milestone / Life / Goal modes inside one Life Progress Bar tool.
Create focused standalone tools when those concepts are developed.
```

Potential future tools:

```text
Month Progress
Milestone Progress（working name）
Life Timeline
Goal Countdown
```

---

## 2026-06-21 — Year Progress MVP and visual hierarchy confirmed

Status: Product specification confirmed

MVP:

```text
Current-year integer percentage
Days passed / days remaining
One monthly note
12 monthly pill segments
Theme
Share
EN / ZH
About / How to / FAQ / JSON-LD / Related Tools
```

Main visual:

```text
Full-bleed and immersive
No literal card shell
Large percentage is primary
Monthly note is the emotional layer
12 segments provide quiet annual rhythm
```

Responsive:

```text
Mobile portrait and desktop show the full hierarchy.
Mobile landscape hides the monthly note and 12-segment progress.
Mobile landscape keeps the main result and controls compact.
```

Not included:

```text
Life mode
Custom timeline
Milestones
Birth date
Goal date
Habit tracking
Multi-mode switching
Image export
Backend / CMS / database
```

---

## 2026-06-21 — Year Progress calculation and content rules confirmed

Status: Product behavior confirmed; exact code formula must be proposed in Plan-first

Decision:

```text
Use the user device’s local date and local time.
Normal year uses 365 days.
Leap year uses 366 days.
The active year must not display 100% early on Dec 31.
At rollover, the page switches to the new year.
```

12-segment rule:

```text
Always 12 segments.
Past months fully filled.
Current month partially filled using actual month length.
Future months low contrast.
Leap-year February uses 29 days and does not create a 13th segment.
```

Days rule:

```text
Days passed means fully elapsed calendar days before today.
Days remaining includes the current day.
```

Monthly notes:

```text
Use one independent EN / ZH content data file.
One confirmed note per calendar month.
No CMS, backend, daily randomization, AI generation, or user-uploaded notes.
```

---

## 2026-06-21 — Year Progress theme and shared Tool Theme Layer confirmed

Status: Product and architecture boundary confirmed

Decision:

```text
Year Progress extends Event Countdown’s visual language.
Add Mist / 霧光 and Forest / 森光.
Mist is the default Year Progress feeling.
Forest is a low-saturation natural forest theme.
```

Forest boundaries:

```text
Deep green / gray green
Soft forest-like glow
No literal forest image
No leaf pattern
No bright or neon green
```

Shared architecture decision:

```text
Create a reusable Tool Theme Layer for tool-specific first-screen gradients, glows, progress active colors, and control accents.
```

Protected boundary:

```text
The Tool Theme Layer is not the global background.
Do not modify BaseLayout, global background, Header, or Footer.
Year Progress uses the shared layer first.
Do not refactor Event Countdown themes in the same task.
A later Event Countdown migration requires a separate Owner-approved task.
```

---

## 2026-06-21 — Year Progress is ready for Plan-first

Status: Ready

Decision:

```text
Year Progress product discussion is complete enough to begin a repository-aware Plan-first task.
```

Plan-first must determine:

```text
Actual reusable V2 tool shell and component patterns
Actual theme file / token architecture
Actual Event Countdown share reuse
Actual theme persistence alignment
Exact desktop dimensions
Implementation batches and QA gates
```

Plan-first remains no-edit:

```text
Cursor inspects the repository and outputs a plan.
Owner reviews the plan.
No implementation begins before Owner approval.
```

---

## 2026-06-27 — Year Progress Link Integration completed

Status: Committed (commit hash reported at finalize gate; not embedded in this log entry)

Decisions:

```text
- Year Progress replaces the Life Progress placeholder as the fourth V1 Home tool.
- Year Progress uses approved messages.tools.yearProgress copy on Home.
- Explicit fourth-tool Life Progress references on Home were updated to Year Progress.
- toolsCatalog.ts remains the source of truth for Related Tools.
- Countdown Timer now consumes getRelatedTools("countdown-timer").
- Each of the four available tools recommends the other three.
- Legacy ToolRelatedTools.astro remained unchanged because it is not used by production V2 routes.
- Footer tagline wording was shortened without CSS or layout changes.
```

Outcome:

```text
year-progress available:true
Home fourth card: Year Progress
All Tools: Year Progress under Momentum
Related Tools: full four-tool internal-link graph
Link integration validator added
Owner real-device QA passed
Footer tagline EN/ZH refinement passed
Push not performed
Deploy not performed
HTTPS Share verification pending after HTTPS preview/deploy
```

> **歷史備註（2026-06-27）：** 上述 entry 記錄 link integration 完成當下尚未 push。Year Progress 與四工具現已 production deployed。

---

## 2026-07-04 — V1 SEO Technical Closeout

### 背景

```text
2026-07-01 SEO technical audit 找到 3 個 B 級問題。
三批 implementation（Batch 1–3）已完成並通過 production 驗證。
Owner 核准進行 canonical documentation closeout。
```

### 決策 — Formal pages

```text
正式 EN / ZH 頁面使用 self canonical
提供 en、zh-Hant、x-default alternates
Formal page canonical / hreflang 為正式 baseline
18 個正式頁可索引；在 Sitemap
```

### 決策 — Preview routes

```text
Preview routes 保留 HTTP 200，供 internal preview 使用
robots = noindex, nofollow
不提供 canonical
不提供 hreflang
不進 Sitemap
未來是否刪除 Preview routes 另案決定
```

六個 Preview routes：

```text
/preview/home/
/preview/all-tools/
/preview/tool/
/preview/text/
/preview/mobile-sheet-shared-style/
/preview/event-countdown-v2/
```

### 決策 — Custom 404

```text
使用單一 static 404.html（src/pages/404.astro）
不新增 /en/404/ 或 /zh/404/
不使用 Worker / Function / _redirects
Unknown URL 保持原網址並回 HTTP 404
pathname 僅用於 locale content（非 redirect）
/en/ unknown → 英文內容與連結
/zh/ unknown → 中文內容與連結
Root unknown → preferredLocale → navigator.language → EN fallback
robots = noindex, follow
不輸出 canonical / hreflang / JSON-LD
404 不在 Sitemap
404 不顯示 Footer
Header 與 CTA 依 locale 連到正確正式頁
```

### 決策 — BaseLayout

```text
新增 showFooter?: boolean
default = true
為向後相容 additive prop
只有 404 使用 showFooter={false}
Header / Footer component 視覺未修改
```

### 延後決策（Deferred · Non-blocking）

```text
Open Graph / Twitter Card metadata
WebApplication / SoftwareApplication schema
Root HTTP 301（目前 noindex + JS redirect）
Preview legacy cleanup
```

原因：

```text
不屬於 A / B 級問題
不阻擋 V1 SEO technical closeout
避免在 closeout 批次擴張 scope
```

### Evidence

```text
Batch 1 — 9c10f39 — canonical / hreflang — Production verified
Batch 2 — f7629de — Preview noindex — Production verified
Batch 3 — b5b150f — localized custom 404 — Production verified
Production baseline：b5b150f
```

Canonical audit baseline：[`docs/project/seo-technical-audit.md`](seo-technical-audit.md)

---

## 2026-07-05 — Age Calculator product specification confirmed

### 背景

```text
Timiva 四個 V1 工具與 Year Progress 已上線。
Owner 完成 Age Calculator 產品規格討論，核准納入 canonical 文件系統。
Age Calculator 為 Timiva 第五個工具，下一步為 repository-aware Plan-first。
```

### 決策

```text
- Age Calculator 成為 Timiva 第五個工具
- Category：Important Dates／重要日子
- Routes：/en/age-calculator/、/zh/age-calculator/
- MVP 主結果：完整歲數、精準年／月／日、已走過總天數
- 初始狀態顯示 0 歲
- 出生日期：單一智慧日期欄位；支援 8 位連續輸入（如 19950812）；自動格式化 YYYY / MM / DD；支援常見完整日期貼上；保留日期選擇器
- 計算日期預設今天；Desktop 原位置修改；Mobile 使用既有 Mobile Sheet
- 2 月 29 日出生者在非閏年以 3 月 1 日作為生日週年
- 自然日曆算法：完整年數、完整月數、剩餘實際天數；出生當天為 Day 0
- MVP 不使用 LocalStorage
- MVP 不加入分享、距離下次生日、星座、生肖或生命統計
- Ready for Plan-first；Implementation not started
```

### Canonical spec

```text
docs/tools/age-calculator/product-spec.md
docs/tools/age-calculator/README.md
```

### 狀態

```text
Not committed · Not pushed · Not deployed
Implementation not started
```

---

## 2026-07-07 — Tool page sidebar and lower content consistency rules

### 背景

```text
Age Calculator B1A 完成後，Owner 實際瀏覽器檢查再次發現工具頁 sidebar / lower content regression：
右側 Related Tools hover lift、drawer 收合按鈕缺失、FAQ 使用 generic 標題、缺少 common uses / tags 區、
Related Tools 數量與選擇原則未在 canonical docs 中明確記錄。
類似問題曾在先前工具修正，需升格為全站工具頁標準。
```

### 決策

```text
All new Timiva tool pages must preserve the approved production tool-page sidebar and lower-content structure.
```

### 規則

```text
- Sidebar related cards do not use hover lift.
- Sidebar related cards must not reuse homepage ToolCard hover translate behavior.
- Desktop drawer collapse / expand control must remain visible and functional.
- Lower content FAQ heading uses {Tool Name} FAQ.
- Lower content includes a common uses / tags section unless explicitly excluded by product spec.
- Related Tools are capped at 3 per tool page unless Owner explicitly approves more.
- Related Tools should be chosen by closest user intent, not by newest tools or automatic all-to-all linking.
```

### 原因

```text
The same sidebar / lower-content regression occurred again during Age Calculator B1A after similar issues
had been corrected in prior tools. The rule must be elevated from per-tool feedback into canonical tool-page standards.
```

### 影響

```text
Future B1A tasks, tool-page QA, and Post-tool Link Integration must check these rules before moving forward.
Canonical references: docs/standards/layout-system.md §6.6, docs/workflow/tool-page-qa.md §11A,
docs/workflow/tool-link-integration.md §8.2.1.
```

---

## 2026-07-08 — 手機第一屏控制區與 bottom sheet 狀態基準

### 背景

```text
Age Calculator B1B 實作與 Owner 瀏覽器檢查中，再次出現手機第一屏控制區不一致問題：
底部主要按鈕被做成 viewport fixed、按鈕樣式偏離既有工具控制按鈕、
手機橫式誤用桌機 inline input、bottom sheet 開啟時背景縮放對象錯誤、
手機直式與橫式 sheet 版面未分開規劃。
需將一般工具的手機 first-screen baseline 升格為 canonical docs，避免新工具重複發生。
```

### 決策

```text
一般工具的手機第一屏控制區與 bottom sheet 開啟狀態，必須遵循統一的 mobile first-screen baseline。
```

### 規則

```text
- 一般工具的手機第一屏主要操作按鈕屬於 first-screen tool stage，不是 viewport fixed。
- 「底部」指第一屏工具區底部；使用者往下滑時，主要操作按鈕要跟著頁面一起滑動。
- 按鈕位置、按鈕樣式、按鈕與下方內容標題距離需維持一致，作為 mobile first-screen baseline 的一部分。
- 手機主要按鈕樣式沿用 Event Countdown 的 Edit / Theme / Share；Date Range 手機日期按鈕為同型（可含 icon）。
- 不得新增滿版大 CTA 或 fixed bottom action bar。
- 手機橫式仍採 mobile pattern；結果區與按鈕需整理進第一屏 compact layout，不得誤用 desktop inline input（除非 product spec 明確指定）。
- 手機直式 bottom sheet 內容可上下排列；手機橫式 bottom sheet 內容可一列兩欄，不可把直式 sheet 直接壓扁套到橫式。
- bottom sheet 開啟時，背景結果內容區整組縮放，但不包含底部主要操作按鈕。
- 特殊互動工具可例外，但必須在 product spec 或任務提詞中明確指定；Cursor 不得自行判斷。
```

### 原因

```text
手機第一屏控制區是 Timiva 工具頁的核心體驗節奏。
若各工具自行發明 fixed CTA、不同按鈕樣式或錯誤的 sheet 縮放邊界，會破壞 Widget-like 一致性，
並在 B1B / B2 階段造成難以回歸的 layout drift。
```

### 影響

```text
未來 B1B、B2 任務與 tool-page QA 必須在進入互動實作前檢查四種手機狀態：
mobile portrait closed / sheet-open、mobile landscape closed / sheet-open。
Canonical references: docs/standards/layout-system.md §6.7,
docs/workflow/tool-page-qa.md §7、§11B,
docs/workflow/new-tool-development.md §8.2.
（Current reference：mobile first-screen baseline 現位於 layout-system.md §6.6 F。）
```

---

## 2026-07-08 — 手機 bottom sheet 開啟狀態的位置與高度補強

### 背景

```text
Age Calculator B1B regression fix 與 Owner 瀏覽器檢查中，再次發現 sheet-open 狀態的兩類問題：
只做 scale 但結果區位置錯誤（過度貼近 header 或 sheet 上方大空白）；
手機橫式 sheet 直接沿用直式高度，撐出大面積空白 panel。
既有 §6.7 已規範縮放對象，但尚未明確寫入定位基準與 landscape compact panel 高度基準。
```

### 決策

```text
一般工具的手機 bottom sheet 開啟狀態，除縮放群組邊界外，必須同時遵守結果區定位基準與 landscape sheet 高度基準。
```

### 規則

```text
- bottom sheet 開啟時，背景結果內容區整組縮放後，須重新定位在 sheet 上方可視區域中，於 Header 與 sheet 頂部之間保持視覺平衡。
- 不可只做 scale，導致結果區過度貼近 header，或 sheet 上方出現不自然大空白。
- 手機橫式 bottom sheet / panel 高度應採內容驅動 compact layout，不得直接沿用直式 sheet 高度。
- 若內容只有一列兩欄，不得撐出大面積空白 panel。
- 新工具 sheet-open 驗收需對照 Event Countdown、Date Range 等已核准工具。
```

### 原因

```text
縮放與定位是兩個獨立驗收點；只做 scale 無法保證 sheet-open 狀態的視覺平衡。
橫式 viewport 高度有限，沿用直式 sheet 高度會破壞 compact panel 基準並浪費可視空間。
```

### 影響

```text
B1B / B2 前 QA 必須在 mobile portrait sheet-open 與 mobile landscape sheet-open 狀態檢查定位與高度。
Canonical references: docs/standards/layout-system.md §6.7 F.6、F.7、F.7A,
docs/workflow/tool-page-qa.md §7、§11B,
docs/workflow/new-tool-development.md §8.2.
（Current reference：對應規則現位於 layout-system.md §6.6 F.6、F.7、F.7A。）
```

---

## 2026-07-10 — Mobile bottom sheet keyboard-open composition baseline

### 背景

```text
Age Calculator B2A 與 Owner 真機檢查中，再次出現 mobile portrait keyboard-open 問題：
只移動 bottom sheet，result group 停在一般 sheet-open 位置，
導致 sheet 被夾在結果區與 keyboard 中間，並露出背景結果內容。
另曾出現以大面積 ::after 延伸底色遮空隙、以及 landscape 被 portrait keyboard lift 影響的偏差。
需將 keyboard-open composition 升格為全站共用規則，避免後續有 sheet input focus 的工具重複發生。
```

### 決策

```text
一般工具的 mobile bottom sheet，在 keyboard-open 時必須把 result group 與 bottom sheet
視為同一個 composition，一起為鍵盤讓位。
```

### 規則

```text
- mobile portrait keyboard-open 時，result group 與 bottom sheet 要作為同一個 composition 一起為鍵盤讓位。
- 不可只移動 sheet，導致 sheet 被夾在結果區與鍵盤中間。
- result group 應依同一組 keyboard inset / shift 重新定位；keyboard 關閉後立即回到一般 sheet-open 狀態。
- 不使用大面積延伸底色（例如大面積 ::after）遮空隙；sheet 本體維持正常 panel 高度。
- sheet 開啟與 input focus 時維持 scroll lock；不可因 Safari input focus / visualViewport 把背景捲到 You may also need 或下方內容。
- mobile landscape 不直接套用 portrait keyboard lift，應維持 compact panel。
- landscape 若需例外，必須在該工具 product spec 或任務提詞明確指定。
- 此規則用於後續有 mobile bottom sheet 與 input focus 的一般工具。
```

### 原因

```text
keyboard-open 是 sheet 互動的核心狀態之一。
若只抬 sheet、不重定位 result group，會破壞結果區與操作區的連續視覺組合，
並在 iPhone Safari 上露出背景內容，造成明顯 layout drift。
portrait 與 landscape 的 keyboard 行為必須分開規範，避免 compact panel 被直式 lift 破壞。
```

### 影響

```text
B1B / B2 與含 sheet input 的工具 QA，必須檢查 portrait keyboard-open composition、
keyboard 關閉恢復、scroll lock，以及 landscape 不被 portrait keyboard lift 影響。
Canonical references: docs/standards/layout-system.md §6.7 F.7B,
docs/workflow/tool-page-qa.md §7、§11B,
docs/workflow/new-tool-development.md §8.2、§20.
（Current reference：對應規則現位於 layout-system.md §6.6 F.7B。）
```

---

## 2026-07-22 — ResultSummary shared foundation＋Reuse Gate

### 決策

```text
ResultSummary 成為正式 shared 結果摘要元件。
Date Range Calculator（standard）與 Business Days Calculator（spacious）已遷移。
三 layout 的 typography／grid／gap／digits／accessibility 由 shared 擁有。
Tool CSS 只做外部 composition；不得選 .rs-* 或接管 ResultSummary 內部 grid／gap。
Shared Component Reuse Gate 正式啟用（canonical：docs/workflow/shared-component-reuse-gate.md）。
Canonical validator：scripts/validate-result-summary.mjs。
```

### 原因

```text
DRC／BDC 第二次出現相同結果摘要 pattern；複製改名會造成兩套 digit／typography 漂移。
必須以 shared DOM／controller／CSS + 工具 layout contract 形成可复用架構。
```

### 影響

```text
後續工具若需結果摘要，必須使用 ResultSummary。
第二次相同 UI pattern 的 Plan 必須先做 Reuse Review。
Phase A–I 完成（含 Owner Gate I PASS）；canonical validator 與 Reuse Gate 已就緒。
```

> **歷史備註：** 本 entry 寫於 Phase I docs checkpoint 當下，當時尚未 push／deploy。
> 後續已 push／deploy（Production HEAD：`c1aea32`）；見上方「2026-07-22 — ResultSummary Phase A–I production deploy」。

---

## 2026-08-23 — Primary Entry Capsule shared baseline

Decision:

```text
Primary Entry Capsule 採單一 shared visual shell（opt-in `.tool-primary-entry-capsule`）。
text-only 與 icon+text 為同一 shell 的 content variant。
Primary Entry ≠ `.tool-utility-control`。
```

Rules:

```text
Shared shell（tool-primary-entry-capsule-baseline.css）：
  border／bg／radius／blur／text／focus／disabled／nowrap／icon contract
  content-driven：min-width 88px（5.5rem）；portrait padding-inline 20px
  landscape compact：min-height 32px；padding 6px×16px；font 12px；min-width 88px
  landscape geometry bounds：orientation:landscape + max-height:700px + max-width:1200px
  （2026-08-26 升格）Tool Page Mobile Landscape 另需：已屬 Mobile-style + hover: none
  → 見 decision-log「2026-08-26 — Responsive Composition Contract」

ToolPageFrame：placement、portrait wide（20rem／56px）、landscape layout mode
Tool content：label、icon、ARIA、dynamic inner content

Portrait wide（單一 primary entry）：max-width 20rem、min-height 56px
Portrait content-driven：width auto、padding-inline 20px、min-width 88px
Landscape：content-driven width；不維持 portrait wide

823px + 824–899px（DR／BDC）：legacy responsive policy；保留；不納入新 baseline
900–1200：不新增第三 button tier
Hours／JEC `.tool-utility-control` on primary：legacy；本輪不 migration
```

> **後續釐清（2026-08-26）：** bare `orientation + max-height:700 + max-width:1200` 不足作為 Tool Page Mobile Landscape composition selector；必須先進入 Mobile-style 且含 `hover: none`。幾何尺寸（32px／6×16／12px）不變。
Validators:

```text
scripts/validate-primary-entry-capsule-baseline.mjs
scripts/validate-tool-page-frame-adopters.mjs
```

B0 Foundation Gate：geometry PASS + shell FAIL => BLOCK。
