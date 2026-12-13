# Timiva V1 Roadmap

> Updated: 2026-12-13
> Main changes: V1.6 Taiwan Local Tools＝closed／Production Complete。Search／Index 全站總檢＝Completed。Search Strategy Decision Gate＝Completed。Date Range ZH／EN First SEO Optimize＝Production Deployed（HEAD `268c11c`）。Year Progress 2.0＝B1–B5 Completed；B6-A Completed；B6-B Pre-push Gate（尚未 push／deploy）。首頁視覺與動態改版在 Year Progress 2.0 正式整合之後。

---

## 1. V1 goal

Timiva V1 should establish:

```text
A clear bilingual product foundation
Three accepted V2 tool baselines
A fourth Life Progress representative
Consistent Header / Footer / Layout
Mobile portrait / landscape quality
SEO / FAQ support without becoming a traditional tool portal
```

Success criteria:

```text
1. Users understand each tool within seconds.
2. Mobile portrait and landscape remain stable.
3. Each tool feels like a small app / widget.
4. SEO supports rather than overwhelms the tool.
5. The site remains low-maintenance and pure-frontend first.
```

---

## 2. Roadmap flow

```mermaid
flowchart TD
    A[Timiva Roadmap] --> B[Phase 0<br/>Foundation]
    B --> C[Phase 1<br/>V1 Core]
    C --> D[Phase 1.5 / V1.5<br/>Search Foundation · Closed]
    D --> D16[Phase 1.6 / V1.6<br/>Taiwan Local Tools]
    D16 --> E[Phase 2 / V2<br/>Category completion]
    E --> F[Phase 3<br/>Later]

    C --> C1[Event Countdown<br/>Deployed]
    C --> C2[Date Range Calculator<br/>Deployed]
    C --> C3[Countdown Timer<br/>Deployed]
    C --> C4[Year Progress<br/>Deployed]

    D --> D1[Age Calculator<br/>Deployed]
    D --> D2[Days Between Dates<br/>Deployed]
    D --> D3[Business Days Calculator<br/>Deployed]
    D --> D4[Date Calculator<br/>Deployed]
    D --> D5[Hours Calculator<br/>Deployed]
    D --> D6[Japanese Era Converter<br/>Deployed]
    D --> D7[Lunar Date Converter<br/>Deployed]

    D16 --> T1[特休試算<br/>Deployed]
    D16 --> T2[台灣年歲對照<br/>Deployed]

    E --> E1[Breathing Timer]
    E --> E2[Fasting / Recovery Timer]
    E --> E3[Stopwatch]
    E --> E4[Fullscreen Timer]
    E --> E5[Pomodoro Timer]
    E --> E6[Month / Milestone / Goal]
    E --> E7[Year Progress 2.0<br/>Next]
```

---

## 3. Current completed foundation

```text
Astro + Tailwind
EN / ZH route structure
Home / All Tools / Tool / Legal page types
Header / Footer / BaseLayout baseline
V2 tool result / drawer / overlay baselines
Task brief / validation report workflow
Four-Agent review model
Owner approval gates
Post-tool Link Integration Gate
```

---

## 4. Phase 1 — V1 core tools（deployed）

| Order | Tool | Category | Current status |
|---:|---|---|---|
| 1 | Event Countdown | Important Dates | Deployed · production baseline |
| 2 | Date Range Calculator | Important Dates | Deployed · production baseline |
| 3 | Countdown Timer | Timers & Focus | Deployed · site-integrated |
| 4 | Year Progress | Life Progress | Deployed · site-integrated |

Phase 1 covers:

```text
Important Dates
Timers & Focus
Life Progress
```

四大分類仍完整保留。Daily Rhythm 的完整工具線補齊延後至 V2，不在 V1.5／V1.6 前段優先開發。

---

## 5. Year Progress status（deployed）

```text
Product specification: Complete
Implementation: Complete
Link integration: Complete
Production: Deployed on timiva.app
```

Year Progress 2.0 為 **Next**：B1–B5 Completed；B6-A Completed；B6-B Pre-push Gate（尚未 push／deploy），**不屬 V1.6 scope**。視覺基準見 [`docs/tools/year-progress/canvas-season-lab.md`](../tools/year-progress/canvas-season-lab.md)。

---

## 5.1 Age Calculator — V1.5 first Search Foundation tool（deployed）

| Item | Status |
|---|---|
| Order | **5** — Timiva fifth tool · V1.5 first Search Foundation tool |
| Category | Important Dates / 重要日子 |
| Routes | `/en/age-calculator/`, `/zh/age-calculator/` |
| Product specification | Complete |
| Implementation | Complete · V1.5 standalone + link integration |
| Production | Deployed on timiva.app |
| Deployed HEAD | `f48df91` feat: integrate Age Calculator links |

Canonical spec: [`docs/tools/age-calculator/product-spec.md`](../tools/age-calculator/product-spec.md)

---

## 5.2 Days Between Dates — V1.5 second Search Foundation tool（deployed）

| Item | Status |
|---|---|
| Order | **6** — Timiva sixth tool · V1.5 second Search Foundation tool |
| Category | Important Dates / 重要日子 |
| Routes | `/en/days-between-dates/`, `/zh/days-between-dates/` |
| Product specification | Complete |
| Implementation | Complete · V1.5 standalone + link integration |
| Production | Deployed on timiva.app |
| Standalone commit | `69ba30b` feat: add Days Between Dates standalone tool |
| Deployed HEAD | `18a262c` feat: integrate Days Between Dates links |
| B7 Production Verification | PASS · No blocking issues found |

Canonical spec: [`docs/tools/days-between-dates/product-spec.md`](../tools/days-between-dates/product-spec.md)

---

## 5.3 Business Days Calculator — V1.5 third Search Foundation tool（deployed）

| Item | Status |
|---|---|
| Order | **7** — Timiva seventh tool · V1.5 third Search Foundation tool |
| Category | Important Dates / 重要日子 |
| Routes | `/en/business-days-calculator/`, `/zh/business-days-calculator/` |
| Product specification | Complete |
| Implementation | Complete · V1.5 standalone + link integration |
| Production | Deployed on timiva.app |
| Product spec commit | `f963a12` docs: add Business Days Calculator product spec |
| Standalone commit | `cc09f32` feat: add Business Days Calculator standalone |
| Deployed HEAD | `8977fe5` feat: integrate Business Days Calculator links |
| Production QA | PASS · No blocking issues found |

Canonical spec: [`docs/tools/business-days-calculator/product-spec.md`](../tools/business-days-calculator/product-spec.md)

---

## 6. Phase 1.5 / V1.5 — Search Foundation／搜尋鋪路期（**closed · Production Complete**）

V1.5 為 **Search Foundation**：優先開發高搜尋意圖、低維護的日期與時間工具。
**2026-09-06：正式 closed／Production Complete。**

這是**開發優先順序策略**，不是分類變更。Timiva 四大分類不變。

依實際 production 順序：

| Order | Tool | Category | Notes |
|---:|---|---|---|
| 5 | Age Calculator | Important Dates | **Deployed** · first Search Foundation tool |
| 6 | Days Between Dates | Important Dates | **Deployed** · second Search Foundation tool |
| 7 | Business Days Calculator | Important Dates | **Deployed** · third Search Foundation tool · MVP：排除週末；不做國定假日資料庫 |
| 8 | Date Calculator / Add or Subtract Days | Important Dates | **Deployed**（Production HEAD：`df2d82b`） |
| 9 | Hours Calculator | Important Dates / time utility | **Deployed**（Production HEAD：`fd2ed68`） |
| 10 | Japanese Era Converter | Important Dates | **Deployed**（Production HEAD：`43796cb`）· Timiva 第十 · 現代年號換算；不做大型歷史年號資料庫 |
| 11 | Lunar Date Converter | Important Dates | **Deployed · Production Complete**（HEAD：`35dadef`）· 國曆農曆轉換；「換日期，不解讀日期」 |

```text
Pet Age Calculator：deferred／future candidate
不屬於 V1.5；不移入 V1.6
```

V1.5 發布節奏（歷史參考；階段已結束）：

```text
單工具開發 → 單工具驗收 → Post-tool Link Integration Gate
→ Link QA → Owner 確認後 deploy
工具頁完成 ≠ 可直接上線
```

Canonical Lunar docs：[`docs/tools/lunar-date-converter/README.md`](../tools/lunar-date-converter/README.md)

---

## 6.1 Phase 1.6 / V1.6 — Taiwan Local Tools（closed／Production Complete）

```text
Status：closed／Production Complete
Scope：固定兩支；皆已 deployed
不含：Pet Age、Japanese Era Converter、Lunar Date Converter、Year Progress 2.0
```

| Order | Tool | Notes |
|---:|---|---|
| 1 | 特休試算／Taiwan Annual Leave Calculator | **Production Complete／Deployed** · HEAD：`e1d0634` · Owner Production QA＝PASS |
| 2 | 台灣年歲對照／Taiwan Year & Age Reference | **Production Complete／Deployed** · HEAD：`47f3c3d` · Link Integration：`c84cc81` · Owner Production Smoke QA＝PASS |

V1.6 完成後正式順序：

```text
1. Timiva Search／Index 全站總檢 — Completed
2. Search Strategy Decision Gate — Completed
3. Year Progress 2.0 — B6-B Pre-push Gate（等待 Owner 明確授權 push origin/main）
4. Homepage Visual／Motion Refresh — after Year Progress 2.0 production integration
5. 後續產品階段依既有 Roadmap 規劃
SEO 觀察為獨立追蹤，不是 Year Progress 2.0 的前置阻擋條件。
```

---

## 7. Phase 2 / V2 — Category completion and brand differentiation

補齊四大分類與品牌差異化（含 Daily Rhythm）：

| Order | Tool | Category | Purpose |
|---:|---|---|---|
| — | Year Progress 2.0 | Life Progress | **Next** · B1–B5 Completed；B6-A Completed；B6-B Pre-push Gate |
| 13 | Breathing Timer | Daily Rhythm | Calm rhythm / rest use case |
| 14 | Fasting / Recovery Timer | Daily Rhythm | Time tracking only; no health advice |
| 15 | Stopwatch | Timers & Focus | Complete basic timer line |
| 16 | Fullscreen Timer | Timers & Focus | Large low-distraction display |
| 17 | Pomodoro Timer | Timers & Focus | Common focus cycle use case |
| 18 | Month Progress | Life Progress | Shorter-term time awareness |
| 19 | Milestone Progress (working name) | Life Progress | Single-milestone progress |
| 20 | Goal Countdown | Life Progress | Distance to a goal deadline |
| 21 | Circadian Energy Planner | Daily Rhythm | Differentiation with careful health boundary |

---

## 8. Phase 3 — Later

```text
Birthday Countdown
Holiday Countdown
Anniversary Countdown
Break Timer
Focus Flow Timer
Habit Streak Counter
Interval Timer
Meeting Timer
Life Timeline
Pet Age Calculator（deferred · future candidate）
```

Rules:

```text
Do not create a high-maintenance holiday database early.
Do not turn goals or habits into a large productivity platform.
Do not depend on background notifications or sync early.
```

---

## 9. V1 completion standard

Each V1 / V1.5 tool needs:

```text
Tool core experience
Mobile portrait
Mobile landscape
Desktop
EN / ZH
Related Tools
FAQ
FAQ JSON-LD
Metadata / canonical / hreflang
ToolAdSlot disabled
Build pass
Agent Reviews
Owner real-device approval
Standalone-tool commit
Post-tool Link Integration
Link QA and integration commit
Owner-confirmed deploy
```

---

## 10. V1 release status

```text
V1 four tools + Year Progress: deployed on timiva.app
V1.5 Search Foundation: closed / Production Complete
  Age → DBD → BDC → DC → Hours → JEC → Lunar: deployed
Pet Age Calculator: deferred
V1.6 Taiwan Local Tools: closed / Production Complete
  1) 特休試算／TALC：Production Complete／Deployed（HEAD：e1d0634）
  2) 台灣年歲對照／TYAR：Production Complete／Deployed（HEAD：47f3c3d）
Search / Index 全站總檢: Completed
Search Strategy Decision Gate: Completed
Date Range ZH／EN First SEO Optimize: Production Deployed（HEAD：268c11c）
Repo production HEAD: 2496a96
V1 SEO technical closeout: complete
Current Next Action: Year Progress 2.0 B6-B Pre-push Gate（B6-A PASS；尚未 push／deploy）
```

Post–Year Progress optional follow-up:

```text
Year Progress HTTPS Share verification（non-blocking）
```

No further push or deploy occurs without Owner approval.

---

## 11. Deferred scope

```text
Live AdSense
Member system
Backend / database
Cloud sync
Social features
Large programmatic SEO
Complex reports
Push backend
PWA until core tool release timing is confirmed
國定假日完整資料庫
農民曆 / 宜忌 / 吉日 / 沖煞
健康 / 醫療 / 照護建議
大型歷史年號資料庫
Pet Age Calculator（deferred／future candidate）
```

---

## 12. Current next action

```text
V1.5 Search Foundation：closed／Production Complete
V1.6 Taiwan Local Tools：closed／Production Complete
TALC／特休天數試算：Production Complete／Deployed（HEAD：e1d0634）
TYAR／台灣年歲對照：Production Complete／Deployed（HEAD：47f3c3d）
Pet Age：deferred
Search／Index 全站總檢：Completed
Search Strategy Decision Gate：Completed
Date Range ZH／EN First SEO Optimize：Production Deployed（HEAD：268c11c）
Current Next Action：Year Progress 2.0 B6-B Pre-push Gate（B6-A PASS；尚未 push／deploy）
Homepage Visual／Motion Refresh：Year Progress 2.0 正式整合之後
SEO 觀察：獨立追蹤，非 Year Progress 2.0 前置阻擋
B1 Completed。B2 Completed。B3 Completed。B4 Completed。B5 Completed。B6-A Completed。B6-B Pre-push Gate。Year Progress 2.0 尚未 push／deploy、尚未上線。
```
