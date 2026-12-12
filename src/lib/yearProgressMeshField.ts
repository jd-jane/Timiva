/**
 * Year Progress 2.0 — Mesh Color Field（正式頁＋Canvas Season Lab 共用）
 * 4×5 控制點 + Catmull-Rom 雙三次 + OKLab。春／夏 Anchor 凍結。
 * 正式頁 B1＝靜態；B2＝Flow Subtle（directional × MESH_DIR.subtleAmount）。
 * Lab 仍可切換歷史比較與 Flow Preview／Batch 12。
 * Batch 11：Mode E 依日期在兩張獨立網格之間做 OKLab／節點插值，不改 Anchor。
 * Batch 12：pulse 微動態（色彩混合＋小幅 knots），保留作比較。
 * Batch 13：directional 行進波只動 knots 形狀，不重寫 interpolator。
 * Batch 14–15：Autumn 10/15 靜態 Anchor。獨立網格，不進入春夏日期插值。
 * Winter 1/15：柔霧暖光靜態 Anchor。與春夏秋隔離。
 * Batch 16：四季 Anchor 凍結，全年循環日期插值。春夏段沿用 Batch 11。
 * Batch 17：夏秋段色相改走短弧，避免右下藍→鼠尾草被金色 prefer 拉去紫紅。
 * Batch 18：秋冬 90% 以後局部 knots 起伏＋分區 ease，讓色場重新分布；90% 前與 Winter Anchor 不變。
 * Batch 19：Winter Warm-Right-Bottom。Lab 預設冬季候選；原版 Winter 保留可切換。
 * WRB 秋冬：90% 前沿用原版線性混成；此後線性走向 WRB，不用 Batch 18 knots 起伏。
 * Batch 20：Winter→Spring 空間過渡實驗。單 waypoint 保留可切換比較。
 * Batch 21：雙 waypoint 三段節奏。Lab 預設冬春插值候選；原版線性與 Batch 20 可切回。
 */

export type WinterMeshVariant = "original" | "wrb";
export type WinterSpringSpatialMode = "off" | "b20" | "b21";

export type Rgb = readonly [number, number, number];
export type MeshSeasonId = "spring" | "summer" | "autumn" | "winter";
export type MeshAnchorId = "mix" | "autumn" | "winter";
export type YearMeshSegment = "winter-spring" | "spring-summer" | "summer-autumn" | "autumn-winter";

export type YearMeshProgress = {
	from: MeshSeasonId;
	to: MeshSeasonId;
	t: number;
	segment: YearMeshSegment;
};

function hsl(h: number, s: number, l: number): Rgb {
	const sl = s / 100;
	const ll = l / 100;
	const a = sl * Math.min(ll, 1 - ll);
	const f = (n: number) => {
		const k = (n + h / 30) % 12;
		return Math.round(255 * (ll - a * Math.max(Math.min(k - 3, 9 - k, 1), -1)));
	};
	return [f(0), f(8), f(4)];
}

function hex(value: string): Rgb {
	const n = Number.parseInt(value.slice(1), 16);
	return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function srgbToLin(c: number): number {
	const x = c / 255;
	return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
}

function linToSrgb(x: number): number {
	const y = x <= 0.0031308 ? 12.92 * x : 1.055 * Math.pow(Math.max(0, x), 1 / 2.4) - 0.055;
	return Math.round(Math.min(255, Math.max(0, y * 255)));
}

type Lab = readonly [number, number, number];

function rgbToOklab(rgb: Rgb): Lab {
	const lr = srgbToLin(rgb[0]);
	const lg = srgbToLin(rgb[1]);
	const lb = srgbToLin(rgb[2]);
	const l = 0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb;
	const m = 0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb;
	const s = 0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb;
	const l_ = Math.cbrt(l);
	const m_ = Math.cbrt(m);
	const s_ = Math.cbrt(s);
	return [
		0.2104542553 * l_ + 0.793617785 * m_ - 0.0040720468 * s_,
		1.9779984951 * l_ - 2.428592205 * m_ + 0.4505937099 * s_,
		0.0259040371 * l_ + 0.7827717662 * m_ - 0.808675766 * s_,
	];
}

function oklabToRgb(lab: Lab): Rgb {
	const l_ = lab[0] + 0.3963377774 * lab[1] + 0.2158037573 * lab[2];
	const m_ = lab[0] - 0.1055613458 * lab[1] - 0.0638541728 * lab[2];
	const s_ = lab[0] - 0.0894841775 * lab[1] - 1.291485548 * lab[2];
	const l = l_ * l_ * l_;
	const m = m_ * m_ * m_;
	const s = s_ * s_ * s_;
	const lr = 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s;
	const lg = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s;
	const lb = -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s;
	return [linToSrgb(lr), linToSrgb(lg), linToSrgb(lb)];
}

/**
 * Mode A 春季色相。Batch 10：右側青綠 hue 小幅偏綠（面積／S／L 維持 Batch 9）。
 */
const SPRING = {
	fill: hsl(76, 44, 50),
	well: hsl(88, 38, 40),
	base: hsl(86, 42, 42),
	leftYg: hsl(70, 56, 48),
	deepGreen: hsl(98, 34, 44),
	rightYg: hsl(76, 46, 50),
	yellow: hsl(48, 82, 64),
	apricot: hsl(20, 74, 66),
	cream: hsl(44, 48, 66),
	blue: hsl(162, 44, 54),
	ygMist: hsl(64, 62, 54),
	veil: hsl(42, 50, 68),
	veil2: hsl(24, 46, 66),
	paleYellow: hsl(48, 58, 64),
	softApricot: hsl(20, 56, 68),
	softBlue: hsl(160, 40, 54),
} as const;

const SPRING_COL_KNOTS = [0, 0.2, 0.46, 0.71, 1] as const;
const SPRING_ROW_KNOTS = [0, 0.23, 0.52, 1] as const;

const SPRING_RGB: Rgb[][] = [
	[SPRING.veil, SPRING.paleYellow, SPRING.cream, SPRING.apricot, SPRING.veil2],
	[SPRING.yellow, SPRING.ygMist, SPRING.fill, SPRING.softApricot, SPRING.softBlue],
	[SPRING.leftYg, SPRING.base, SPRING.well, SPRING.rightYg, SPRING.blue],
	[SPRING.deepGreen, SPRING.fill, SPRING.base, SPRING.rightYg, SPRING.fill],
];

const SPRING_LAB: Lab[][] = SPRING_RGB.map((row) => row.map(rgbToOklab));

export const SPRING_MESH = {
	rows: SPRING_ROW_KNOTS.length,
	cols: SPRING_COL_KNOTS.length,
	knotsX: SPRING_COL_KNOTS,
	knotsY: SPRING_ROW_KNOTS,
	interpolation: "catmull-rom-bicubic-oklab",
	colorSpace: "oklab",
} as const;

/**
 * Mode A 夏季色盤。獨立空間分布，不是春季改色。
 * 主色彈珠汽水／水藍；黃與黃綠面積小於春季。
 * 本輪：黃從左上移到左下偏中；左上改偏藍黃綠。well／水藍結構維持。
 */
const SUMMER = {
	ramune: hsl(166, 52, 44),
	fill: hsl(174, 42, 48),
	midTeal: hsl(176, 44, 44),
	well: hsl(174, 46, 42),
	deepBlue: hsl(208, 44, 42),
	water: hsl(198, 54, 56),
	sky: hsl(202, 56, 64),
	greenCyan: hsl(160, 56, 58),
	yellow: hsl(54, 64, 58),
	yg: hsl(78, 52, 54),
	paleWater: hsl(188, 40, 80),
	veil: hsl(190, 34, 96),
	veilWarm: hsl(96, 42, 58),
	paleYellow: hsl(112, 40, 56),
	softWater: hsl(198, 44, 68),
	brightRamune: hsl(174, 48, 54),
} as const;

const SUMMER_COL_KNOTS = [0, 0.22, 0.49, 0.73, 1] as const;
const SUMMER_ROW_KNOTS = [0, 0.19, 0.47, 1] as const;

const SUMMER_RGB: Rgb[][] = [
	[SUMMER.veilWarm, SUMMER.paleYellow, SUMMER.water, SUMMER.sky, SUMMER.sky],
	[SUMMER.yg, SUMMER.greenCyan, SUMMER.brightRamune, SUMMER.water, SUMMER.sky],
	[SUMMER.ramune, SUMMER.midTeal, SUMMER.well, SUMMER.fill, SUMMER.softWater],
	[SUMMER.yg, SUMMER.yellow, SUMMER.midTeal, SUMMER.deepBlue, SUMMER.water],
];

const SUMMER_LAB: Lab[][] = SUMMER_RGB.map((row) => row.map(rgbToOklab));

export const SUMMER_MESH = {
	rows: SUMMER_ROW_KNOTS.length,
	cols: SUMMER_COL_KNOTS.length,
	knotsX: SUMMER_COL_KNOTS,
	knotsY: SUMMER_ROW_KNOTS,
	interpolation: "catmull-rom-bicubic-oklab",
	colorSpace: "oklab",
} as const;

/**
 * Batch 15 秋季色盤。獨立空間分布，不是春／夏改色。
 * 主色暖咖啡（well 略提亮降彩）；鼠尾草為霧感灰綠；霧藍只作右下角輔助。
 * 鄰點色相差控制在約 95° 內，避免咖啡直鄰霧藍走髒灰。
 */
const AUTUMN = {
	coffee: hsl(18, 28, 40),
	caramel: hex("#AD7452"),
	gold: hex("#D99B51"),
	amber: hex("#E5BB70"),
	sage: hsl(92, 16, 58),
	mistTeal: hex("#88B5BB"),
	mistBlue: hex("#6999AD"),
	well: hsl(18, 28, 34),
	sageFresh: hsl(86, 16, 54),
	sageDeep: hsl(96, 16, 46),
	sageBridge: hsl(90, 16, 42),
} as const;

const AUTUMN_COL_KNOTS = [0, 0.24, 0.5, 0.85, 1] as const;
const AUTUMN_ROW_KNOTS = [0, 0.22, 0.48, 1] as const;

const AUTUMN_RGB: Rgb[][] = [
	[AUTUMN.sage, AUTUMN.caramel, AUTUMN.gold, AUTUMN.gold, AUTUMN.amber],
	[AUTUMN.sage, AUTUMN.sageFresh, AUTUMN.coffee, AUTUMN.gold, AUTUMN.sage],
	[AUTUMN.sage, AUTUMN.coffee, AUTUMN.well, AUTUMN.sageBridge, AUTUMN.sage],
	[AUTUMN.sageDeep, AUTUMN.caramel, AUTUMN.sage, AUTUMN.sage, AUTUMN.mistBlue],
];

const AUTUMN_LAB: Lab[][] = AUTUMN_RGB.map((row) => row.map(rgbToOklab));

export const AUTUMN_MESH = {
	rows: AUTUMN_ROW_KNOTS.length,
	cols: AUTUMN_COL_KNOTS.length,
	knotsX: AUTUMN_COL_KNOTS,
	knotsY: AUTUMN_ROW_KNOTS,
	interpolation: "catmull-rom-bicubic-oklab",
	colorSpace: "oklab",
} as const;

/**
 * 冬季色盤。柔暖霧感，不是深藍冬天。
 * 霧藍／灰藍／淡灰紫仍在；暖米杏、灰粉、米色提高存在感，作冬日薄霧暖陽。
 * 中央 well 維持柔灰藍，只略降冷硬，保留白字對比。
 */
const WINTER = {
	ivory: hsl(36, 14, 74),
	champagne: hsl(34, 16, 71),
	apricotPink: hsl(18, 15, 67),
	grayPink: hsl(14, 11, 66),
	mistBlue: hsl(204, 14, 66),
	grayBlue: hsl(210, 12, 52),
	well: hsl(210, 12, 40),
	lilac: hsl(270, 8, 62),
	sageMist: hsl(100, 8, 56),
	sand: hsl(30, 14, 68),
	coolGray: hsl(200, 8, 58),
} as const;

const WINTER_COL_KNOTS = [0, 0.22, 0.5, 0.74, 1] as const;
const WINTER_ROW_KNOTS = [0, 0.28, 0.48, 1] as const;

const WINTER_RGB: Rgb[][] = [
	[WINTER.champagne, WINTER.champagne, WINTER.ivory, WINTER.apricotPink, WINTER.mistBlue],
	[WINTER.champagne, WINTER.apricotPink, WINTER.grayBlue, WINTER.grayPink, WINTER.lilac],
	[WINTER.coolGray, WINTER.grayBlue, WINTER.well, WINTER.grayBlue, WINTER.mistBlue],
	[WINTER.sand, WINTER.sand, WINTER.sand, WINTER.lilac, WINTER.grayBlue],
];

const WINTER_LAB: Lab[][] = WINTER_RGB.map((row) => row.map(rgbToOklab));

export const WINTER_MESH = {
	rows: WINTER_ROW_KNOTS.length,
	cols: WINTER_COL_KNOTS.length,
	knotsX: WINTER_COL_KNOTS,
	knotsY: WINTER_ROW_KNOTS,
	interpolation: "catmull-rom-bicubic-oklab",
	colorSpace: "oklab",
} as const;

/**
 * Batch 19 WRB 試驗：暖杏色從右上改到右下。
 * 右上 apricotPink → 暖灰米；右下 lilac → 柔杏，右下角以低彩灰沙銜接霧藍。
 * 中央 well、左側清透、knots 與原版相同。不取代 WINTER_RGB。
 */
const WINTER_WRB_TINT = {
	grayBeige: hsl(38, 8, 70),
	ashSand: hsl(30, 8, 60),
} as const;

const WINTER_WRB_RGB: Rgb[][] = [
	[WINTER.champagne, WINTER.champagne, WINTER.ivory, WINTER_WRB_TINT.grayBeige, WINTER.mistBlue],
	[WINTER.champagne, WINTER.apricotPink, WINTER.grayBlue, WINTER.coolGray, WINTER.lilac],
	[WINTER.coolGray, WINTER.grayBlue, WINTER.well, WINTER.grayBlue, WINTER.mistBlue],
	[WINTER.sand, WINTER.sand, WINTER.sand, WINTER.apricotPink, WINTER_WRB_TINT.ashSand],
];

const WINTER_WRB_LAB: Lab[][] = WINTER_WRB_RGB.map((row) => row.map(rgbToOklab));

export const WINTER_WRB_MESH = {
	rows: WINTER_ROW_KNOTS.length,
	cols: WINTER_COL_KNOTS.length,
	knotsX: WINTER_COL_KNOTS,
	knotsY: WINTER_ROW_KNOTS,
	interpolation: "catmull-rom-bicubic-oklab",
	colorSpace: "oklab",
	variant: "warm-right-bottom",
} as const;

let winterVariant: WinterMeshVariant = "wrb";
let winterSpringSpatialMode: WinterSpringSpatialMode = "b21";

function clampIndex(i: number, max: number): number {
	if (i < 0) return 0;
	if (i > max) return max;
	return i;
}

function span(knots: readonly number[], t: number): { i: number; u: number } {
	const last = knots.length - 2;
	if (t <= knots[0]) return { i: 0, u: 0 };
	for (let i = 0; i <= last; i += 1) {
		if (t <= knots[i + 1]) {
			const a = knots[i];
			const b = knots[i + 1];
			return { i, u: (t - a) / Math.max(1e-6, b - a) };
		}
	}
	return { i: last, u: 1 };
}

function catmullRom(p0: number, p1: number, p2: number, p3: number, t: number): number {
	const t2 = t * t;
	const t3 = t2 * t;
	return (
		0.5 *
		(2 * p1 +
			(-p0 + p2) * t +
			(2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 +
			(-p0 + 3 * p1 - 3 * p2 + p3) * t3)
	);
}

function sampleLab(lab: Lab[][], row: number, col: number): Lab {
	const r = clampIndex(row, lab.length - 1);
	const c = clampIndex(col, lab[0].length - 1);
	return lab[r][c];
}

function interpLab(p0: Lab, p1: Lab, p2: Lab, p3: Lab, t: number): Lab {
	return [
		Math.min(1, Math.max(0, catmullRom(p0[0], p1[0], p2[0], p3[0], t))),
		catmullRom(p0[1], p1[1], p2[1], p3[1], t),
		catmullRom(p0[2], p1[2], p2[2], p3[2], t),
	];
}

function sampleMeshField(
	lab: Lab[][],
	knotsX: readonly number[],
	knotsY: readonly number[],
	u: number,
	v: number,
): Rgb {
	const x = span(knotsX, Math.min(1, Math.max(0, u)));
	const y = span(knotsY, Math.min(1, Math.max(0, v)));
	const cols: Lab[] = [];
	for (let k = -1; k <= 2; k += 1) {
		const r = y.i + k;
		const c0 = sampleLab(lab, r, x.i - 1);
		const c1 = sampleLab(lab, r, x.i);
		const c2 = sampleLab(lab, r, x.i + 1);
		const c3 = sampleLab(lab, r, x.i + 2);
		cols.push(interpLab(c0, c1, c2, c3, x.u));
	}
	const out = interpLab(cols[0], cols[1], cols[2], cols[3], y.u);
	return oklabToRgb(out);
}

/** 以網格參數空間取樣春季 Mesh。u／v 為畫面正規化座標。 */
export function sampleSpringMesh(u: number, v: number): Rgb {
	return sampleMeshField(SPRING_LAB, SPRING_COL_KNOTS, SPRING_ROW_KNOTS, u, v);
}

/** 以網格參數空間取樣夏季 Mesh。與春季 Anchor 分離。 */
export function sampleSummerMesh(u: number, v: number): Rgb {
	return sampleMeshField(SUMMER_LAB, SUMMER_COL_KNOTS, SUMMER_ROW_KNOTS, u, v);
}

/** 以網格參數空間取樣秋季 Mesh。與春／夏 Anchor 分離。 */
export function sampleAutumnMesh(u: number, v: number): Rgb {
	return sampleMeshField(AUTUMN_LAB, AUTUMN_COL_KNOTS, AUTUMN_ROW_KNOTS, u, v);
}

/** 以網格參數空間取樣冬季 Mesh。與春／夏／秋 Anchor 分離。 */
export function sampleWinterMesh(u: number, v: number): Rgb {
	return sampleMeshField(WINTER_LAB, WINTER_COL_KNOTS, WINTER_ROW_KNOTS, u, v);
}

/** Batch 19 WRB 試驗網格。不取代 sampleWinterMesh。 */
export function sampleWinterWrbMesh(u: number, v: number): Rgb {
	return sampleMeshField(WINTER_WRB_LAB, WINTER_COL_KNOTS, WINTER_ROW_KNOTS, u, v);
}

export function sampleSeasonMesh(season: MeshSeasonId, u: number, v: number): Rgb {
	if (season === "summer") return sampleSummerMesh(u, v);
	if (season === "autumn") return sampleAutumnMesh(u, v);
	if (season === "winter") return sampleWinterMesh(u, v);
	return sampleSpringMesh(u, v);
}

/** 4/15→7/15 日期進度。t=0 春季 Anchor，t=1 夏季 Anchor。Batch 16 仍用於春夏段長度。 */
export const MESH_BLEND = {
	year: 2026,
	startMonth: 3,
	startDay: 15,
	endMonth: 6,
	endDay: 15,
} as const;

export function isGregorianLeap(year: number): boolean {
	return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function daysInYear(year: number): number {
	return isGregorianLeap(year) ? 366 : 365;
}

function utcDay(year: number, month: number, day: number): number {
	return Date.UTC(year, month, day);
}

function daysBetweenUtc(a: number, b: number): number {
	return Math.round((b - a) / 86_400_000);
}

/** 0＝1/1，最後一格＝12/31。平年 0–364，閏年 0–365。 */
export function sliderIndexFromDate(date: Date): number {
	const y = date.getFullYear();
	return daysBetweenUtc(utcDay(y, 0, 1), utcDay(y, date.getMonth(), date.getDate()));
}

export function dateFromSliderIndex(year: number, index: number): Date {
	const max = daysInYear(year) - 1;
	const i = Math.min(max, Math.max(0, Math.round(index)));
	return new Date(year, 0, 1 + i);
}

/**
 * 依曆日算出所在插值段。t=0 為 from Anchor 當天。
 * Autumn 10/15 → Winter 1/15 跨年：12/31 與隔年 1/1 為連續兩天。
 */
export function yearMeshProgress(date: Date): YearMeshProgress {
	const y = date.getFullYear();
	const now = utcDay(y, date.getMonth(), date.getDate());
	const winter = utcDay(y, 0, 15);
	const spring = utcDay(y, 3, 15);
	const summer = utcDay(y, 6, 15);
	const autumn = utcDay(y, 9, 15);
	if (now < winter) {
		const prevAutumn = utcDay(y - 1, 9, 15);
		const span = daysBetweenUtc(prevAutumn, winter);
		const t = span === 0 ? 1 : daysBetweenUtc(prevAutumn, now) / span;
		return { from: "autumn", to: "winter", t, segment: "autumn-winter" };
	}
	if (now === winter) {
		return { from: "winter", to: "spring", t: 0, segment: "winter-spring" };
	}
	if (now < spring) {
		const span = daysBetweenUtc(winter, spring);
		return {
			from: "winter",
			to: "spring",
			t: daysBetweenUtc(winter, now) / span,
			segment: "winter-spring",
		};
	}
	if (now === spring) {
		return { from: "spring", to: "summer", t: 0, segment: "spring-summer" };
	}
	if (now < summer) {
		const span = daysBetweenUtc(spring, summer);
		return {
			from: "spring",
			to: "summer",
			t: daysBetweenUtc(spring, now) / span,
			segment: "spring-summer",
		};
	}
	if (now === summer) {
		return { from: "summer", to: "autumn", t: 0, segment: "summer-autumn" };
	}
	if (now < autumn) {
		const span = daysBetweenUtc(summer, autumn);
		return {
			from: "summer",
			to: "autumn",
			t: daysBetweenUtc(summer, now) / span,
			segment: "summer-autumn",
		};
	}
	if (now === autumn) {
		return { from: "autumn", to: "winter", t: 0, segment: "autumn-winter" };
	}
	const nextWinter = utcDay(y + 1, 0, 15);
	const span = daysBetweenUtc(autumn, nextWinter);
	return {
		from: "autumn",
		to: "winter",
		t: daysBetweenUtc(autumn, now) / span,
		segment: "autumn-winter",
	};
}

function lerp(a: number, b: number, t: number): number {
	return a + (b - a) * t;
}

function hueDelta(h0: number, h1: number): number {
	let d = h1 - h0;
	const tau = Math.PI * 2;
	while (d > Math.PI) d -= tau;
	while (d < -Math.PI) d += tau;
	return d;
}

function wrapHue(h: number): number {
	const tau = Math.PI * 2;
	let x = h;
	while (x > Math.PI) x -= tau;
	while (x < -Math.PI) x += tau;
	return x;
}

/** prefer：靠近 prefer 的弧（Batch 11）。short：永遠走較短弧。 */
type HueArcMode = "prefer" | "short";

/**
 * OKLab 控制點混色：L／彩度線性，色相依 arcMode 選弧。
 * 春夏段 prefer＝春季 well，與 Batch 11 相同。
 * 夏秋段用 short：藍色往鼠尾草／金色若走 prefer＝金的長弧，會穿過紫紅。
 */
function mixLab(a: Lab, b: Lab, t: number, preferLab: Lab, arcMode: HueArcMode = "prefer"): Lab {
	if (t <= 0) return a;
	if (t >= 1) return b;
	const c0 = Math.hypot(a[1], a[2]);
	const c1 = Math.hypot(b[1], b[2]);
	const L = lerp(a[0], b[0], t);
	if (c0 < 1e-4 && c1 < 1e-4) {
		return [L, lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
	}
	const h0 = Math.atan2(a[2], a[1]);
	const h1 = Math.atan2(b[2], b[1]);
	const short = hueDelta(h0, h1);
	const long = short >= 0 ? short - Math.PI * 2 : short + Math.PI * 2;
	let delta = short;
	if (arcMode === "prefer") {
		const prefer = Math.atan2(preferLab[2], preferLab[1]);
		const dist = (h: number) => {
			const d = hueDelta(h, prefer);
			return d * d;
		};
		const midShort = wrapHue(h0 + short * 0.5);
		const midLong = wrapHue(h0 + long * 0.5);
		delta = dist(midShort) <= dist(midLong) ? short : long;
	}
	const h = wrapHue(h0 + delta * t);
	const C = lerp(c0, c1, t);
	return [Math.min(1, Math.max(0, L)), C * Math.cos(h), C * Math.sin(h)];
}

function mixKnots(a: readonly number[], b: readonly number[], t: number): number[] {
	return a.map((value, i) => lerp(value, b[i], t));
}

/**
 * 秋冬 90% 凍結點：2026/11/28＝Oct 15 起第 44 天，t=44/92。
 * 此前維持線性混成。此後 knots 做歸零起伏，控制點用不同剩餘 ease。
 */
const AW_HOLD_T = 44 / 92;
const AW_BUMP_X = [0, 0.036, -0.055, -0.125, 0] as const;
const AW_BUMP_Y = [0, 0.095, -0.048, 0] as const;
const AW_CELL_EASE: readonly (readonly number[])[] = [
	[1.5, 1.45, 1.25, 0.75, 0.7],
	[1.2, 1.15, 1.1, 0.8, 0.72],
	[1.15, 1.25, 1.4, 0.88, 0.75],
	[0.85, 0.82, 0.9, 0.78, 0.8],
];

function smoothstep(u: number): number {
	const x = u <= 0 ? 0 : u >= 1 ? 1 : u;
	return x * x * (3 - 2 * x);
}

function easePow(u: number, p: number): number {
	const s = smoothstep(u);
	return s ** p;
}

function bumpAmp(u: number): number {
	if (u <= 0 || u >= 1) return 0;
	return Math.sin(Math.PI * u);
}

function orderKnots(values: number[]): number[] {
	const out = values.slice();
	out[0] = 0;
	out[out.length - 1] = 1;
	const gap = 0.05;
	for (let i = 1; i < out.length - 1; i += 1) {
		out[i] = Math.max(out[i], out[i - 1] + gap);
	}
	for (let i = out.length - 2; i >= 1; i -= 1) {
		out[i] = Math.min(out[i], out[i + 1] - gap);
	}
	return out;
}

function mixAutumnWinterLate(t: number): { lab: Lab[][]; knotsX: number[]; knotsY: number[] } {
	const prefer = AUTUMN_LAB[0][0];
	if (t <= AW_HOLD_T) {
		return {
			lab: mixLabGrid(AUTUMN_LAB, WINTER_LAB, t, prefer, "prefer"),
			knotsX: mixKnots(AUTUMN_COL_KNOTS, WINTER_COL_KNOTS, t),
			knotsY: mixKnots(AUTUMN_ROW_KNOTS, WINTER_ROW_KNOTS, t),
		};
	}
	const u = (t - AW_HOLD_T) / (1 - AW_HOLD_T);
	const amp = bumpAmp(u);
	const lab = AUTUMN_LAB.map((row, r) =>
		row.map((from, c) => {
			const tt = AW_HOLD_T + easePow(u, AW_CELL_EASE[r][c]) * (1 - AW_HOLD_T);
			return mixLab(from, WINTER_LAB[r][c], tt, prefer, "prefer");
		}),
	);
	const knotsX = orderKnots(
		mixKnots(AUTUMN_COL_KNOTS, WINTER_COL_KNOTS, t).map((value, i) => value + AW_BUMP_X[i] * amp),
	);
	const knotsY = orderKnots(
		mixKnots(AUTUMN_ROW_KNOTS, WINTER_ROW_KNOTS, t).map((value, i) => value + AW_BUMP_Y[i] * amp),
	);
	return { lab, knotsX, knotsY };
}

/**
 * Batch 20 冬春空間試驗中點。兩端仍是 Winter WRB／Spring。
 * 黃從下左偏中升起；左上暖米先收斂；R2 提早偏春季 well，讓核心重心左下移。
 * 只用現有冬／春色，不做 Batch 18 式 knots 壓縮。
 */
const WS_WAYPOINT_COL = [0, 0.16, 0.44, 0.8, 1] as const;
const WS_WAYPOINT_ROW = [0, 0.3, 0.56, 1] as const;

const WS_WAYPOINT_RGB: Rgb[][] = [
	[WINTER.champagne, WINTER.ivory, SPRING.cream, WINTER_WRB_TINT.grayBeige, WINTER.mistBlue],
	[WINTER.champagne, SPRING.ygMist, SPRING.fill, SPRING.softApricot, SPRING.softBlue],
	[SPRING.leftYg, SPRING.base, SPRING.well, SPRING.rightYg, SPRING.blue],
	[WINTER.sand, SPRING.yellow, SPRING.fill, WINTER.apricotPink, WINTER_WRB_TINT.ashSand],
];

const WS_WAYPOINT_LAB: Lab[][] = WS_WAYPOINT_RGB.map((row) => row.map(rgbToOklab));

/**
 * Batch 21 Mid A＝2/15。仍偏冬季：下左只改暖奶油，不提早鋪黃綠。
 * Mid B＝3/15。黃綠在左下／中左展開，右側冷色與頂列暖米仍在；不是提早的 Spring Anchor。
 */
const WS21_A_T = 31 / 90;
const WS21_B_T = 59 / 90;

const WS21_A_COL = [0, 0.21, 0.5, 0.75, 1] as const;
const WS21_A_ROW = [0, 0.28, 0.48, 1] as const;
const WS21_B_COL = [0, 0.18, 0.46, 0.77, 1] as const;
const WS21_B_ROW = [0, 0.26, 0.54, 1] as const;

const WS21_A_RGB: Rgb[][] = [
	[WINTER.champagne, WINTER.champagne, WINTER.ivory, WINTER_WRB_TINT.grayBeige, WINTER.mistBlue],
	[WINTER.champagne, WINTER.apricotPink, WINTER.grayBlue, WINTER.coolGray, WINTER.lilac],
	[WINTER.coolGray, WINTER.grayBlue, WINTER.well, WINTER.grayBlue, WINTER.mistBlue],
	[SPRING.cream, WINTER.sand, WINTER.sand, WINTER.apricotPink, WINTER_WRB_TINT.ashSand],
];

const WS21_B_RGB: Rgb[][] = [
	[WINTER.champagne, WINTER.ivory, SPRING.cream, WINTER_WRB_TINT.grayBeige, WINTER.mistBlue],
	[WINTER.champagne, SPRING.ygMist, WINTER.grayBlue, WINTER.coolGray, WINTER.lilac],
	[WINTER.coolGray, SPRING.base, SPRING.well, WINTER.grayBlue, WINTER.mistBlue],
	[WINTER.sand, SPRING.yellow, SPRING.fill, WINTER.apricotPink, WINTER_WRB_TINT.ashSand],
];

const WS21_A_LAB: Lab[][] = WS21_A_RGB.map((row) => row.map(rgbToOklab));
const WS21_B_LAB: Lab[][] = WS21_B_RGB.map((row) => row.map(rgbToOklab));

function mixSpatialStep(
	fromLab: Lab[][],
	fromX: readonly number[],
	fromY: readonly number[],
	toLab: Lab[][],
	toX: readonly number[],
	toY: readonly number[],
	u: number,
	prefer: Lab,
): { lab: Lab[][]; knotsX: number[]; knotsY: number[] } {
	// Mid A 近似冬季：prefer 弧會讓同色控制點走長弧，2/1 中央井變暖褐。B21 改短弧。
	return {
		lab: mixLabGrid(fromLab, toLab, u, prefer, "short"),
		knotsX: mixKnots(fromX, toX, u),
		knotsY: mixKnots(fromY, toY, u),
	};
}

function mixWinterSpringSpatialB21(t: number): { lab: Lab[][]; knotsX: number[]; knotsY: number[] } {
	const winter = seasonGrid("winter");
	const prefer = SPRING_LAB[2][2];
	if (t <= 0) {
		return { lab: winter.lab, knotsX: [...winter.knotsX], knotsY: [...winter.knotsY] };
	}
	if (t >= 1) {
		return {
			lab: SPRING_LAB,
			knotsX: [...SPRING_COL_KNOTS],
			knotsY: [...SPRING_ROW_KNOTS],
		};
	}
	if (t <= WS21_A_T) {
		return mixSpatialStep(
			winter.lab,
			winter.knotsX,
			winter.knotsY,
			WS21_A_LAB,
			WS21_A_COL,
			WS21_A_ROW,
			t / WS21_A_T,
			prefer,
		);
	}
	if (t <= WS21_B_T) {
		return mixSpatialStep(
			WS21_A_LAB,
			WS21_A_COL,
			WS21_A_ROW,
			WS21_B_LAB,
			WS21_B_COL,
			WS21_B_ROW,
			(t - WS21_A_T) / (WS21_B_T - WS21_A_T),
			prefer,
		);
	}
	return mixSpatialStep(
		WS21_B_LAB,
		WS21_B_COL,
		WS21_B_ROW,
		SPRING_LAB,
		SPRING_COL_KNOTS,
		SPRING_ROW_KNOTS,
		(t - WS21_B_T) / (1 - WS21_B_T),
		prefer,
	);
}

function mixWinterSpringSpatial(t: number): { lab: Lab[][]; knotsX: number[]; knotsY: number[] } {
	const winter = seasonGrid("winter");
	const prefer = SPRING_LAB[2][2];
	if (t <= 0) {
		return { lab: winter.lab, knotsX: [...winter.knotsX], knotsY: [...winter.knotsY] };
	}
	if (t >= 1) {
		return {
			lab: SPRING_LAB,
			knotsX: [...SPRING_COL_KNOTS],
			knotsY: [...SPRING_ROW_KNOTS],
		};
	}
	if (t <= 0.5) {
		const u = t / 0.5;
		return {
			lab: mixLabGrid(winter.lab, WS_WAYPOINT_LAB, u, prefer, "prefer"),
			knotsX: mixKnots(winter.knotsX, WS_WAYPOINT_COL, u),
			knotsY: mixKnots(winter.knotsY, WS_WAYPOINT_ROW, u),
		};
	}
	const u = (t - 0.5) / 0.5;
	return {
		lab: mixLabGrid(WS_WAYPOINT_LAB, SPRING_LAB, u, prefer, "prefer"),
		knotsX: mixKnots(WS_WAYPOINT_COL, SPRING_COL_KNOTS, u),
		knotsY: mixKnots(WS_WAYPOINT_ROW, SPRING_ROW_KNOTS, u),
	};
}

/** WRB 秋冬：90% 前混向原版 Winter；此後線性走向 WRB，無 Batch 18 起伏。 */
function mixAutumnWinterWrb(t: number): { lab: Lab[][]; knotsX: number[]; knotsY: number[] } {
	const prefer = AUTUMN_LAB[0][0];
	if (t <= AW_HOLD_T) {
		return {
			lab: mixLabGrid(AUTUMN_LAB, WINTER_LAB, t, prefer, "prefer"),
			knotsX: mixKnots(AUTUMN_COL_KNOTS, WINTER_COL_KNOTS, t),
			knotsY: mixKnots(AUTUMN_ROW_KNOTS, WINTER_ROW_KNOTS, t),
		};
	}
	const u = (t - AW_HOLD_T) / (1 - AW_HOLD_T);
	const hold = mixAutumnWinterLate(AW_HOLD_T);
	return {
		lab: mixLabGrid(hold.lab, WINTER_WRB_LAB, u, prefer, "prefer"),
		knotsX: mixKnots(hold.knotsX, WINTER_COL_KNOTS, u),
		knotsY: mixKnots(hold.knotsY, WINTER_ROW_KNOTS, u),
	};
}

function mixLabGrid(
	from: Lab[][],
	to: Lab[][],
	t: number,
	preferLab: Lab,
	arcMode: HueArcMode = "prefer",
): Lab[][] {
	return from.map((row, r) => row.map((lab, c) => mixLab(lab, to[r][c], t, preferLab, arcMode)));
}

type PreparedMesh = {
	key: string;
	lab: Lab[][];
	knotsX: readonly number[];
	knotsY: readonly number[];
};

type SeasonGrid = {
	lab: Lab[][];
	knotsX: readonly number[];
	knotsY: readonly number[];
};

function seasonGrid(id: MeshSeasonId): SeasonGrid {
	if (id === "summer") {
		return { lab: SUMMER_LAB, knotsX: SUMMER_COL_KNOTS, knotsY: SUMMER_ROW_KNOTS };
	}
	if (id === "autumn") {
		return { lab: AUTUMN_LAB, knotsX: AUTUMN_COL_KNOTS, knotsY: AUTUMN_ROW_KNOTS };
	}
	if (id === "winter") {
		if (winterVariant === "wrb") {
			return { lab: WINTER_WRB_LAB, knotsX: WINTER_COL_KNOTS, knotsY: WINTER_ROW_KNOTS };
		}
		return { lab: WINTER_LAB, knotsX: WINTER_COL_KNOTS, knotsY: WINTER_ROW_KNOTS };
	}
	return { lab: SPRING_LAB, knotsX: SPRING_COL_KNOTS, knotsY: SPRING_ROW_KNOTS };
}

/** 春夏段固定春季 well，與 Batch 11 相同。秋冬走鼠尾草弧，避免咖啡直穿紫灰。 */
function preferLabFor(segment: YearMeshSegment): Lab {
	if (segment === "autumn-winter") return AUTUMN_LAB[0][0];
	if (segment === "summer-autumn") return AUTUMN_LAB[0][2];
	return SPRING_LAB[2][2];
}

/** 夏秋強制短弧：右下 sky／softWater／deepBlue／water 若依金色 prefer 會長弧穿紫紅。 */
function hueArcFor(segment: YearMeshSegment): HueArcMode {
	return segment === "summer-autumn" ? "short" : "prefer";
}

function progressKey(progress: YearMeshProgress): string {
	const variant = winterVariant;
	const spatial = winterSpringSpatialMode;
	if (progress.t <= 0) return `${variant}:${spatial}:${progress.from}`;
	if (progress.t >= 1) return `${variant}:${spatial}:${progress.to}`;
	return `${variant}:${spatial}:${progress.segment}:${progress.t.toFixed(8)}`;
}

let preparedMesh: PreparedMesh = {
	key: "spring",
	lab: SPRING_LAB,
	knotsX: SPRING_COL_KNOTS,
	knotsY: SPRING_ROW_KNOTS,
};

/** 全年循環混成。t=0／1 直接使用凍結 Anchor。春夏段與 prepareMeshMix 相同。 */
export function prepareYearMesh(progress: YearMeshProgress): void {
	const key = progressKey(progress);
	if (preparedMesh.key === key) return;
	if (progress.t <= 0) {
		const grid = seasonGrid(progress.from);
		preparedMesh = { key, lab: grid.lab, knotsX: grid.knotsX, knotsY: grid.knotsY };
		return;
	}
	if (progress.t >= 1) {
		const grid = seasonGrid(progress.to);
		preparedMesh = { key, lab: grid.lab, knotsX: grid.knotsX, knotsY: grid.knotsY };
		return;
	}
	if (progress.segment === "autumn-winter") {
		const mixed =
			winterVariant === "wrb" ? mixAutumnWinterWrb(progress.t) : mixAutumnWinterLate(progress.t);
		preparedMesh = { key, lab: mixed.lab, knotsX: mixed.knotsX, knotsY: mixed.knotsY };
		return;
	}
	if (progress.segment === "winter-spring" && winterSpringSpatialMode === "b20") {
		const mixed = mixWinterSpringSpatial(progress.t);
		preparedMesh = { key, lab: mixed.lab, knotsX: mixed.knotsX, knotsY: mixed.knotsY };
		return;
	}
	if (progress.segment === "winter-spring" && winterSpringSpatialMode === "b21") {
		const mixed = mixWinterSpringSpatialB21(progress.t);
		preparedMesh = { key, lab: mixed.lab, knotsX: mixed.knotsX, knotsY: mixed.knotsY };
		return;
	}
	const from = seasonGrid(progress.from);
	const to = seasonGrid(progress.to);
	const prefer = preferLabFor(progress.segment);
	preparedMesh = {
		key,
		lab: mixLabGrid(from.lab, to.lab, progress.t, prefer, hueArcFor(progress.segment)),
		knotsX: mixKnots(from.knotsX, to.knotsX, progress.t),
		knotsY: mixKnots(from.knotsY, to.knotsY, progress.t),
	};
}

/** Batch 11 春夏插值入口。t=0 Spring 4/15，t=1 Summer 7/15。 */
export function prepareMeshMix(t: number): void {
	const x = t <= 0 ? 0 : t >= 1 ? 1 : t;
	prepareYearMesh({
		from: "spring",
		to: "summer",
		t: x,
		segment: "spring-summer",
	});
}

export function prepareAutumnMesh(): void {
	prepareYearMesh({ from: "autumn", to: "winter", t: 0, segment: "autumn-winter" });
}

export function prepareWinterMesh(): void {
	prepareYearMesh({ from: "winter", to: "spring", t: 0, segment: "winter-spring" });
}

export function getWinterMeshVariant(): WinterMeshVariant {
	return winterVariant;
}

export function setWinterMeshVariant(id: WinterMeshVariant): void {
	winterVariant = id === "wrb" ? "wrb" : "original";
	preparedMesh = {
		key: "",
		lab: preparedMesh.lab,
		knotsX: preparedMesh.knotsX,
		knotsY: preparedMesh.knotsY,
	};
}

export function getWinterSpringSpatialMode(): WinterSpringSpatialMode {
	return winterSpringSpatialMode;
}

export function setWinterSpringSpatialMode(mode: WinterSpringSpatialMode): void {
	winterSpringSpatialMode = mode === "b20" || mode === "b21" ? mode : "off";
	preparedMesh = {
		key: "",
		lab: preparedMesh.lab,
		knotsX: preparedMesh.knotsX,
		knotsY: preparedMesh.knotsY,
	};
}

export function getWinterSpringSpatial(): boolean {
	return winterSpringSpatialMode === "b20";
}

export function setWinterSpringSpatial(on: boolean): void {
	setWinterSpringSpatialMode(on ? "b20" : "off");
}

export function preparedMeshKnots(): { knotsX: number[]; knotsY: number[] } {
	return {
		knotsX: [...preparedMesh.knotsX],
		knotsY: [...preparedMesh.knotsY],
	};
}

export type MeshFlowKind = "pulse" | "directional";

/**
 * Batch 12 pulse：零均值正弦。t=0 與 amount=0 都回到原始構圖。
 * 節點位移只動內部 knots；色彩只與四鄰做有限 OKLab 交融。
 */
export const MESH_FLOW = {
	normalAmount: 1,
	debugAmount: 1.85,
	knotAmpCol: [0, 0.03, 0.016, 0.028, 0],
	knotAmpRow: [0, 0.026, 0.014, 0],
	knotPeriodCol: [1, 26, 21, 32.5, 1],
	knotPeriodRow: [1, 24, 29.5, 1],
	colorAmp: 0.26,
	lightnessAmp: 0.022,
	chromaCap: 0.07,
	lightnessCap: 0.02,
	minKnotGap: 0.04,
} as const;

/**
 * Batch 13 directional：tensor-product 限制下，用相鄰 knots 的相位差
 * 讓色界沿網格行進。不改控制點顏色，避免原地明暗呼吸。
 * 中央 col／row 幅度較小；黃所在 col 中等，避免色塊當物件平移。
 */
export const MESH_DIR = {
	previewAmount: 1,
	subtleAmount: 0.5,
	fadeTau: 0.9,
	minKnotGap: 0.035,
	dispAmpU: 0.11,
	dispAmpV: 0.09,
} as const;

type KnotOsc = {
	amp: number;
	period: number;
	phase: number;
	amp2: number;
	period2: number;
	phase2: number;
};

const DIR_COL: KnotOsc[] = [
	{ amp: 0, period: 1, phase: 0, amp2: 0, period2: 1, phase2: 0 },
	{ amp: 0.085, period: 16.5, phase: 0.35, amp2: 0.022, period2: 27.5, phase2: 2.15 },
	{ amp: 0.032, period: 19.5, phase: 3.45, amp2: 0.012, period2: 31, phase2: 0.7 },
	{ amp: 0.12, period: 17.2, phase: 1.85, amp2: 0.028, period2: 24.8, phase2: 3.4 },
	{ amp: 0, period: 1, phase: 0, amp2: 0, period2: 1, phase2: 0 },
];

const DIR_ROW: KnotOsc[] = [
	{ amp: 0, period: 1, phase: 0, amp2: 0, period2: 1, phase2: 0 },
	{ amp: 0.1, period: 17.6, phase: 0.75, amp2: 0.024, period2: 28.2, phase2: 2.55 },
	{ amp: 0.028, period: 21.4, phase: 2.9, amp2: 0.01, period2: 33.5, phase2: 1.15 },
	{ amp: 0, period: 1, phase: 0, amp2: 0, period2: 1, phase2: 0 },
];

type MutLab = [number, number, number];

const FLOW_ROWS = 4;
const FLOW_COLS = 5;
const TWO_PI = Math.PI * 2;

const flowLab: MutLab[][] = Array.from({ length: FLOW_ROWS }, () =>
	Array.from({ length: FLOW_COLS }, () => [0, 0, 0] as MutLab),
);
const flowKnotsX = [0, 0, 0, 0, 0];
const flowKnotsY = [0, 0, 0, 0];
const flowDu: number[][] = Array.from({ length: FLOW_ROWS }, () =>
	Array.from({ length: FLOW_COLS }, () => 0),
);
const flowDv: number[][] = Array.from({ length: FLOW_ROWS }, () =>
	Array.from({ length: FLOW_COLS }, () => 0),
);
let flowActive = false;
let flowUseBaseLab = false;

function cellScale(r: number, c: number): number {
	const d = Math.hypot((c - 2) / 2, (r - 2) / 2);
	const fromCenter = 0.18 + 0.82 * Math.min(1, d / 1.2);
	const accent =
		(r === 0 && (c === 1 || c === 2 || c === 3)) ||
		(r === 1 && (c === 0 || c === 3)) ||
		(r === 3 && c === 1);
	return fromCenter * (accent ? 0.78 : 1);
}

function periodH(r: number, c: number): number {
	return 18.5 + ((r * 5 + c) * 3.73) % 15.5;
}

function periodV(r: number, c: number): number {
	return 22 + ((r * 5 + c) * 5.17) % 13;
}

function sampleBaseLab(r: number, c: number): Lab {
	const grid = preparedMesh.lab;
	const rr = clampIndex(r, grid.length - 1);
	const cc = clampIndex(c, grid[0].length - 1);
	return grid[rr][cc];
}

function offsetKnots(
	base: readonly number[],
	amps: readonly number[],
	periods: readonly number[],
	timeSec: number,
	amount: number,
	out: number[],
): void {
	const n = base.length;
	for (let i = 0; i < n; i += 1) {
		if (i === 0 || i === n - 1 || amps[i] === 0) {
			out[i] = base[i];
			continue;
		}
		out[i] = base[i] + amps[i] * amount * Math.sin((TWO_PI * timeSec) / periods[i]);
	}
	out[0] = 0;
	out[n - 1] = 1;
	const gap = MESH_FLOW.minKnotGap;
	for (let i = 1; i < n; i += 1) {
		if (out[i] < out[i - 1] + gap) out[i] = out[i - 1] + gap;
	}
	for (let i = n - 2; i >= 0; i -= 1) {
		if (out[i] > out[i + 1] - gap) out[i] = out[i + 1] - gap;
	}
	out[0] = 0;
	out[n - 1] = 1;
}

function fadeIn(timeSec: number): number {
	return 1 - Math.exp(-timeSec / MESH_DIR.fadeTau);
}

function knotOsc(timeSec: number, spec: KnotOsc, amount: number): number {
	if (spec.amp === 0 && spec.amp2 === 0) return 0;
	const fade = fadeIn(timeSec);
	const a = spec.amp * amount * fade * Math.sin((TWO_PI * timeSec) / spec.period - spec.phase);
	const b = spec.amp2 * amount * fade * Math.sin((TWO_PI * timeSec) / spec.period2 - spec.phase2);
	return a + b;
}

function enforceKnots(out: number[]): void {
	const n = out.length;
	const gap = MESH_DIR.minKnotGap;
	out[0] = 0;
	out[n - 1] = 1;
	for (let i = 1; i < n; i += 1) {
		if (out[i] < out[i - 1] + gap) out[i] = out[i - 1] + gap;
	}
	for (let i = n - 2; i >= 0; i -= 1) {
		if (out[i] > out[i + 1] - gap) out[i] = out[i + 1] - gap;
	}
	out[0] = 0;
	out[n - 1] = 1;
}

function dirCellScale(r: number, c: number): number {
	if (r === 2 && c === 2) return 0.25;
	if (r >= 1 && r <= 2 && c >= 1 && c <= 3) return 0.5;
	if (r === 3 && c === 1) return 0.7;
	return 1;
}

function fillDisplacement(timeSec: number, amount: number): void {
	const fade = fadeIn(timeSec);
	const au = MESH_DIR.dispAmpU * amount * fade;
	const av = MESH_DIR.dispAmpV * amount * fade;
	for (let r = 0; r < FLOW_ROWS; r += 1) {
		for (let c = 0; c < FLOW_COLS; c += 1) {
			const s = dirCellScale(r, c);
			flowDu[r][c] =
				au *
				s *
				Math.sin((TWO_PI * timeSec) / 16.8 - c * 0.95 - r * 0.32);
			flowDv[r][c] =
				av *
				s *
				Math.sin((TWO_PI * timeSec) / 19.4 - r * 1.05 - c * 0.38);
		}
	}
}

function sampleDisplacement(u: number, v: number): { du: number; dv: number } {
	const x = span(preparedMesh.knotsX, Math.min(1, Math.max(0, u)));
	const y = span(preparedMesh.knotsY, Math.min(1, Math.max(0, v)));
	const c0 = x.i;
	const c1 = Math.min(FLOW_COLS - 1, c0 + 1);
	const r0 = y.i;
	const r1 = Math.min(FLOW_ROWS - 1, r0 + 1);
	const s = x.u;
	const t = y.u;
	const mix = (a: number, b: number, w: number) => a + (b - a) * w;
	const du0 = mix(flowDu[r0][c0], flowDu[r0][c1], s);
	const du1 = mix(flowDu[r1][c0], flowDu[r1][c1], s);
	const dv0 = mix(flowDv[r0][c0], flowDv[r0][c1], s);
	const dv1 = mix(flowDv[r1][c0], flowDv[r1][c1], s);
	return { du: mix(du0, du1, t), dv: mix(dv0, dv1, t) };
}

function applyDirectionalKnots(timeSec: number, amount: number): void {
	const xs = preparedMesh.knotsX;
	const ys = preparedMesh.knotsY;
	for (let i = 0; i < xs.length; i += 1) {
		flowKnotsX[i] = xs[i] + knotOsc(timeSec, DIR_COL[i], amount);
	}
	for (let i = 0; i < ys.length; i += 1) {
		flowKnotsY[i] = ys[i] + knotOsc(timeSec, DIR_ROW[i], amount);
	}
	enforceKnots(flowKnotsX);
	enforceKnots(flowKnotsY);
	fillDisplacement(timeSec, amount);
	flowUseBaseLab = true;
	flowActive = true;
}

/** amount=0 關閉動態，取樣改走凍結 Mesh。pulse 為 Batch 12；directional 為 Batch 13。 */
export function applyMeshFlow(
	timeSec: number,
	amount: number,
	kind: MeshFlowKind = "pulse",
): void {
	if (amount <= 0) {
		flowActive = false;
		flowUseBaseLab = false;
		return;
	}
	const t = timeSec < 0 ? 0 : timeSec;
	if (kind === "directional") {
		applyDirectionalKnots(t, amount);
		return;
	}
	flowUseBaseLab = false;
	const grid = preparedMesh.lab;
	const ampC = MESH_FLOW.colorAmp * amount;
	const ampL = MESH_FLOW.lightnessAmp * amount;
	const capC = MESH_FLOW.chromaCap * amount;
	const capL = MESH_FLOW.lightnessCap * amount;

	for (let r = 0; r < FLOW_ROWS; r += 1) {
		for (let c = 0; c < FLOW_COLS; c += 1) {
			const self = grid[r][c];
			const scale = cellScale(r, c);
			const e = Math.sin((TWO_PI * t) / periodH(r, c));
			const s = Math.sin((TWO_PI * t) / periodV(r, c));
			const horiz = e >= 0 ? sampleBaseLab(r, c + 1) : sampleBaseLab(r, c - 1);
			const vert = s >= 0 ? sampleBaseLab(r + 1, c) : sampleBaseLab(r - 1, c);
			const ae = Math.abs(e) * (e >= 0 ? (c < FLOW_COLS - 1 ? 1 : 0) : c > 0 ? 1 : 0);
			const as = Math.abs(s) * (s >= 0 ? (r < FLOW_ROWS - 1 ? 1 : 0) : r > 0 ? 1 : 0);
			const wSum = ae + as;
			if (wSum < 1e-8) {
				flowLab[r][c][0] = self[0];
				flowLab[r][c][1] = self[1];
				flowLab[r][c][2] = self[2];
				continue;
			}
			const inv = 1 / wSum;
			const we = ae * inv;
			const ws = as * inv;
			let dL = ((horiz[0] - self[0]) * we + (vert[0] - self[0]) * ws) * ampL * scale;
			let da = ((horiz[1] - self[1]) * we + (vert[1] - self[1]) * ws) * ampC * scale;
			let db = ((horiz[2] - self[2]) * we + (vert[2] - self[2]) * ws) * ampC * scale;
			if (dL > capL) dL = capL;
			else if (dL < -capL) dL = -capL;
			const chroma = Math.hypot(da, db);
			if (chroma > capC) {
				const k = capC / chroma;
				da *= k;
				db *= k;
			}
			flowLab[r][c][0] = Math.min(1, Math.max(0, self[0] + dL));
			flowLab[r][c][1] = self[1] + da;
			flowLab[r][c][2] = self[2] + db;
		}
	}

	offsetKnots(
		preparedMesh.knotsX,
		MESH_FLOW.knotAmpCol,
		MESH_FLOW.knotPeriodCol,
		t,
		amount,
		flowKnotsX,
	);
	offsetKnots(
		preparedMesh.knotsY,
		MESH_FLOW.knotAmpRow,
		MESH_FLOW.knotPeriodRow,
		t,
		amount,
		flowKnotsY,
	);
	flowActive = true;
}

export function samplePreparedMesh(u: number, v: number): Rgb {
	if (!flowActive) {
		return sampleMeshField(preparedMesh.lab, preparedMesh.knotsX, preparedMesh.knotsY, u, v);
	}
	if (flowUseBaseLab) {
		const d = sampleDisplacement(u, v);
		return sampleMeshField(
			preparedMesh.lab,
			flowKnotsX,
			flowKnotsY,
			Math.min(1, Math.max(0, u + d.du)),
			Math.min(1, Math.max(0, v + d.dv)),
		);
	}
	return sampleMeshField(flowLab, flowKnotsX, flowKnotsY, u, v);
}
