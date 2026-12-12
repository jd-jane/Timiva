/**
 * Canvas Season Lab Batch 16–19 — 全年 Mesh 日期插值輕量驗證。
 * Batch 19：WRB 為 Lab 預設冬季；原版 Winter 與 Batch 18 可切回比較。
 * Batch 20：冬春單 waypoint 可切換比較。Batch 21：雙 waypoint＝Lab 預設冬春插值。
 * Batch 22：Directional Flow 關閉時回到靜態 Mesh；可作用於 B21。
 * Batch 23：預設冬春＝B21、動態候選＝Flow Subtle；原版／B20／Preview 可切回。
 * 不修改正式 Year Progress 計算邏輯。
 * Run: node scripts/validate-year-progress-canvas-year-mesh.mjs
 */
import { calculateYearProgress } from "../src/lib/yearProgressMath.ts";
import {
	AUTUMN_MESH,
	SPRING_MESH,
	SUMMER_MESH,
	WINTER_MESH,
	WINTER_WRB_MESH,
	applyMeshFlow,
	dateFromSliderIndex,
	daysInYear,
	isGregorianLeap,
	prepareMeshMix,
	prepareYearMesh,
	preparedMeshKnots,
	sampleAutumnMesh,
	samplePreparedMesh,
	sampleSpringMesh,
	sampleSummerMesh,
	sampleWinterMesh,
	sampleWinterWrbMesh,
	getWinterMeshVariant,
	getWinterSpringSpatial,
	getWinterSpringSpatialMode,
	setWinterMeshVariant,
	setWinterSpringSpatial,
	setWinterSpringSpatialMode,
	sliderIndexFromDate,
	yearMeshProgress,
} from "../src/lib/yearProgressMeshField.ts";

let passed = 0;
let failed = 0;

const UVS = [
	[0.08, 0.08],
	[0.22, 0.72],
	[0.5, 0.5],
	[0.78, 0.28],
	[0.92, 0.92],
];

function assert(condition, message) {
	if (condition) {
		passed += 1;
		return;
	}
	failed += 1;
	console.error(`FAIL: ${message}`);
}

function rgbKey(rgb) {
	return `${rgb[0]},${rgb[1]},${rgb[2]}`;
}

function rgbDelta(a, b) {
	return Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]), Math.abs(a[2] - b[2]));
}

function sampleDate(date) {
	applyMeshFlow(0, 0);
	prepareYearMesh(yearMeshProgress(date));
	return UVS.map(([u, v]) => samplePreparedMesh(u, v));
}

function sampleStatic(sampler) {
	applyMeshFlow(0, 0);
	return UVS.map(([u, v]) => sampler(u, v));
}

function assertRgbMatch(actual, expected, label) {
	for (let i = 0; i < UVS.length; i += 1) {
		assert(
			rgbKey(actual[i]) === rgbKey(expected[i]),
			`${label} UV ${UVS[i].join(",")} expected ${rgbKey(expected[i])} got ${rgbKey(actual[i])}`,
		);
	}
}

function d(year, month, day) {
	return new Date(year, month, day, 12, 0, 0, 0);
}

console.log("validate-year-progress-canvas-year-mesh");

assert(SPRING_MESH.knotsX.join() === "0,0.2,0.46,0.71,1", "Spring COL knots frozen");
assert(SPRING_MESH.knotsY.join() === "0,0.23,0.52,1", "Spring ROW knots frozen");
assert(SUMMER_MESH.knotsX.join() === "0,0.22,0.49,0.73,1", "Summer COL knots frozen");
assert(SUMMER_MESH.knotsY.join() === "0,0.19,0.47,1", "Summer ROW knots frozen");
assert(AUTUMN_MESH.knotsX.join() === "0,0.24,0.5,0.85,1", "Autumn COL knots frozen");
assert(AUTUMN_MESH.knotsY.join() === "0,0.22,0.48,1", "Autumn ROW knots frozen");
assert(WINTER_MESH.knotsX.join() === "0,0.22,0.5,0.74,1", "Winter COL knots frozen");
assert(WINTER_MESH.knotsY.join() === "0,0.28,0.48,1", "Winter ROW knots frozen");
assert(WINTER_WRB_MESH.knotsX.join() === WINTER_MESH.knotsX.join(), "WRB COL knots match original Winter");
assert(WINTER_WRB_MESH.knotsY.join() === WINTER_MESH.knotsY.join(), "WRB ROW knots match original Winter");

assert(!isGregorianLeap(2026), "2026 is not leap");
assert(isGregorianLeap(2024), "2024 is leap");
assert(daysInYear(2026) === 365, "2026 has 365 days");
assert(daysInYear(2024) === 366, "2024 has 366 days");
assert(sliderIndexFromDate(d(2026, 11, 31)) === 364, "2026 slider max is 364");
assert(sliderIndexFromDate(d(2024, 11, 31)) === 365, "2024 slider max is 365");
assert(sliderIndexFromDate(d(2024, 1, 29)) === 59, "2024-02-29 slider index is 59");
assert(dateFromSliderIndex(2024, 59).getDate() === 29, "slider index 59 is Feb 29 in 2024");
assert(dateFromSliderIndex(2025, 365).getMonth() === 11, "non-leap slider clamps to December");
assert(dateFromSliderIndex(2025, 365).getDate() === 31, "non-leap slider clamps to Dec 31");

for (let i = 0; i < daysInYear(2026); i += 1) {
	const date = dateFromSliderIndex(2026, i);
	assert(
		sliderIndexFromDate(date) === i,
		`slider sync 2026 index ${i} ↔ ${date.getMonth() + 1}/${date.getDate()}`,
	);
}

assert(getWinterMeshVariant() === "wrb", "Lab default winter variant is WRB");

const anchors = [
	[d(2026, 0, 15), "winter", "winter-spring", sampleWinterWrbMesh],
	[d(2026, 3, 15), "spring", "spring-summer", sampleSpringMesh],
	[d(2026, 6, 15), "summer", "summer-autumn", sampleSummerMesh],
	[d(2026, 9, 15), "autumn", "autumn-winter", sampleAutumnMesh],
];

for (const [date, from, segment, sampler] of anchors) {
	const progress = yearMeshProgress(date);
	assert(progress.from === from, `${from} Anchor from`);
	assert(progress.t === 0, `${from} Anchor t=0`);
	assert(progress.segment === segment, `${from} Anchor segment`);
	assertRgbMatch(sampleDate(date), sampleStatic(sampler), `${from} Anchor identity`);
}

const jan1 = yearMeshProgress(d(2026, 0, 1));
assert(jan1.segment === "autumn-winter", "1/1 is autumn-winter wrap, not Winter Anchor");
assert(jan1.from === "autumn" && jan1.to === "winter", "1/1 from autumn to winter");
assert(jan1.t > 0.8 && jan1.t < 1, "1/1 is late in autumn-winter, not t=0");

const dec31 = yearMeshProgress(d(2026, 11, 31));
const jan1Next = yearMeshProgress(d(2027, 0, 1));
assert(dec31.segment === "autumn-winter", "12/31 is autumn-winter");
assert(jan1Next.segment === "autumn-winter", "next-year 1/1 is autumn-winter");
assert(jan1Next.t - dec31.t > 0, "12/31 → 1/1 t increases");
assert(jan1Next.t - dec31.t < 0.02, "12/31 → 1/1 t step is one day in 92-day span");
assert(Math.abs(jan1.t - jan1Next.t) < 1e-9, "1/1 2026 and 1/1 2027 share wrap t");

const jan14 = yearMeshProgress(d(2026, 0, 14));
const jan15 = yearMeshProgress(d(2026, 0, 15));
const jan16 = yearMeshProgress(d(2026, 0, 16));
assert(jan14.segment === "autumn-winter", "1/14 still autumn-winter");
assert(jan15.segment === "winter-spring" && jan15.t === 0, "1/15 exact Winter Anchor");
assert(jan16.segment === "winter-spring" && jan16.t > 0, "1/16 continues winter-spring");

const leapFeb = yearMeshProgress(d(2024, 1, 29));
assert(leapFeb.segment === "winter-spring", "2024-02-29 is winter-spring");
const winterSpring2024 = yearMeshProgress(d(2024, 1, 15));
const winterSpring2025 = yearMeshProgress(d(2025, 1, 15));
assert(winterSpring2024.t < winterSpring2025.t, "leap year stretches Jan15→Apr15");

const springSummerSpan = 91;
const may15T = 30 / springSummerSpan;
const fromDate = yearMeshProgress(d(2026, 4, 15));
assert(fromDate.segment === "spring-summer", "5/15 is spring-summer");
assert(Math.abs(fromDate.t - may15T) < 1e-12, "5/15 t matches Batch 11 dayIndex/91");

applyMeshFlow(0, 0);
prepareMeshMix(may15T);
const mixSamples = UVS.map(([u, v]) => samplePreparedMesh(u, v));
assertRgbMatch(sampleDate(d(2026, 4, 15)), mixSamples, "Batch 11 prepareMeshMix equals year mesh 5/15");

const jun30 = yearMeshProgress(d(2026, 5, 30));
const jul1 = yearMeshProgress(d(2026, 6, 1));
assert(jun30.segment === "spring-summer" && jul1.segment === "spring-summer", "6/30 and 7/1 stay spring-summer");
assert(jul1.t - jun30.t > 0 && jul1.t - jun30.t < 0.02, "6/30 → 7/1 continuous");

const sep30 = yearMeshProgress(d(2026, 8, 30));
const oct1 = yearMeshProgress(d(2026, 9, 1));
assert(sep30.segment === "summer-autumn" && oct1.segment === "summer-autumn", "9/30 and 10/1 stay summer-autumn");
assert(oct1.t - sep30.t > 0 && oct1.t - sep30.t < 0.02, "9/30 → 10/1 continuous");

const adjacentPairs = [
	[d(2026, 0, 1), d(2026, 0, 2)],
	[d(2026, 0, 14), d(2026, 0, 15)],
	[d(2026, 0, 15), d(2026, 0, 16)],
	[d(2026, 3, 14), d(2026, 3, 15)],
	[d(2026, 3, 15), d(2026, 3, 16)],
	[d(2026, 5, 30), d(2026, 6, 1)],
	[d(2026, 6, 14), d(2026, 6, 15)],
	[d(2026, 6, 15), d(2026, 6, 16)],
	[d(2026, 8, 30), d(2026, 9, 1)],
	[d(2026, 9, 14), d(2026, 9, 15)],
	[d(2026, 9, 15), d(2026, 9, 16)],
	[d(2026, 11, 31), d(2027, 0, 1)],
];

let maxAdjacent = 0;
for (const [a, b] of adjacentPairs) {
	const sa = sampleDate(a);
	const sb = sampleDate(b);
	for (let i = 0; i < UVS.length; i += 1) {
		const delta = rgbDelta(sa[i], sb[i]);
		if (delta > maxAdjacent) maxAdjacent = delta;
		assert(delta <= 28, `adjacent ${a.toISOString().slice(0, 10)} → ${b.toISOString().slice(0, 10)} UV ${UVS[i].join(",")} Δ${delta}`);
	}
}

const wrapSamples = sampleDate(d(2026, 11, 31));
const nextYearSamples = sampleDate(d(2027, 0, 1));
let wrapDelta = 0;
for (let i = 0; i < UVS.length; i += 1) {
	wrapDelta = Math.max(wrapDelta, rgbDelta(wrapSamples[i], nextYearSamples[i]));
}
assert(wrapDelta <= 28, `12/31 → 1/1 wrap RGB Δ${wrapDelta}`);

const winterAnchor = sampleDate(d(2026, 0, 15));
const jan1Samples = sampleDate(d(2026, 0, 1));
let jan1VsWinter = 0;
for (let i = 0; i < UVS.length; i += 1) {
	jan1VsWinter = Math.max(jan1VsWinter, rgbDelta(jan1Samples[i], winterAnchor[i]));
}
assert(jan1VsWinter > 8, "1/1 is visibly not the Winter Anchor");

function srgbToLin(c) {
	const x = c / 255;
	return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
}

function rgbHueDeg(rgb) {
	const lr = srgbToLin(rgb[0]);
	const lg = srgbToLin(rgb[1]);
	const lb = srgbToLin(rgb[2]);
	const l = 0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb;
	const m = 0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb;
	const s = 0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb;
	const l_ = Math.cbrt(l);
	const m_ = Math.cbrt(m);
	const s_ = Math.cbrt(s);
	const a = 1.9779984951 * l_ - 2.428592205 * m_ + 0.4505937099 * s_;
	const b = 0.0259040371 * l_ + 0.7827717662 * m_ - 0.808675766 * s_;
	return ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360;
}

const magentaUvs = [
	[0.78, 0.78],
	[0.88, 0.82],
	[0.95, 0.92],
	[0.92, 0.62],
	[0.65, 0.88],
];
const summerAutumnDates = [d(2026, 6, 21), d(2026, 7, 8), d(2026, 7, 27), d(2026, 8, 14)];
for (const date of summerAutumnDates) {
	applyMeshFlow(0, 0);
	prepareYearMesh(yearMeshProgress(date));
	for (const [u, v] of magentaUvs) {
		const rgb = samplePreparedMesh(u, v);
		const h = rgbHueDeg(rgb);
		const mag = h > 270 && h < 350;
		assert(
			!mag,
			`summer-autumn ${date.getMonth() + 1}/${date.getDate()} UV ${u},${v} hue ${h.toFixed(0)} is not magenta`,
		);
		assert(
			!(rgb[0] - rgb[1] > 18 && rgb[2] - rgb[1] > 12),
			`summer-autumn ${date.getMonth() + 1}/${date.getDate()} UV ${u},${v} RGB ${rgb.join(",")} is not pink-purple`,
		);
	}
}

const jul3 = yearMeshProgress(d(2026, 6, 3));
assert(jul3.segment === "spring-summer", "7/3 stays spring-summer (50%)");
applyMeshFlow(0, 0);
prepareMeshMix(jul3.t);
const jul3Mix = UVS.map(([u, v]) => samplePreparedMesh(u, v));
assertRgbMatch(sampleDate(d(2026, 6, 3)), jul3Mix, "50% date still matches Batch 11 mix");

{
	applyMeshFlow(0, 0);
	prepareYearMesh(yearMeshProgress(d(2026, 10, 26)));
	assert(rgbKey(samplePreparedMesh(0.5, 0.5)) === "84,99,77", "default WRB 90% Nov 26 center unchanged");
	assert(rgbKey(samplePreparedMesh(0.78, 0.18)) === "211,157,122", "default WRB 90% Nov 26 top-right unchanged");
	const tr90 = samplePreparedMesh(0.78, 0.18);
	prepareYearMesh(yearMeshProgress(d(2026, 10, 28)));
	assert(rgbKey(samplePreparedMesh(0.5, 0.5)) === "82,100,80", "last 90% day still linear mix");
	prepareYearMesh(yearMeshProgress(d(2026, 11, 14)));
	assert(rgbDelta(tr90, samplePreparedMesh(0.78, 0.18)) >= 12, "default WRB 95% top-right moves vs 90%");
	assertRgbMatch(sampleDate(d(2026, 0, 15)), sampleStatic(sampleWinterWrbMesh), "default 1/15 is WRB Winter");
}

{
	setWinterMeshVariant("original");
	applyMeshFlow(0, 0);
	prepareYearMesh(yearMeshProgress(d(2026, 10, 26)));
	const tr90 = samplePreparedMesh(0.78, 0.18);
	prepareYearMesh(yearMeshProgress(d(2026, 11, 14)));
	assert(rgbDelta(tr90, samplePreparedMesh(0.78, 0.18)) >= 12, "original B18 95% top-right still moves vs 90%");
	assertRgbMatch(sampleDate(d(2026, 0, 15)), sampleStatic(sampleWinterMesh), "original Winter still available");
	setWinterMeshVariant("wrb");
}

{
	function mixK(a, b, t) {
		return a.map((value, i) => value + (b[i] - value) * t);
	}
	const holdT = 44 / 92;
	const t95 = yearMeshProgress(d(2026, 11, 14)).t;
	const u95 = (t95 - holdT) / (1 - holdT);
	const autumnX = AUTUMN_MESH.knotsX;
	const winterX = WINTER_MESH.knotsX;
	const autumnY = AUTUMN_MESH.knotsY;
	const winterY = WINTER_MESH.knotsY;
	const expectX = mixK(mixK(autumnX, winterX, holdT), winterX, u95);
	const expectY = mixK(mixK(autumnY, winterY, holdT), winterY, u95);

	setWinterMeshVariant("wrb");
	applyMeshFlow(0, 0);
	prepareYearMesh(yearMeshProgress(d(2026, 10, 26)));
	assert(rgbKey(samplePreparedMesh(0.5, 0.5)) === "84,99,77", "WRB 90% Nov 26 center matches original");
	assert(rgbKey(samplePreparedMesh(0.78, 0.18)) === "211,157,122", "WRB 90% Nov 26 top-right matches original");
	assertRgbMatch(sampleDate(d(2026, 3, 15)), sampleStatic(sampleSpringMesh), "WRB on: Spring 4/15 unchanged");
	assertRgbMatch(sampleDate(d(2026, 6, 15)), sampleStatic(sampleSummerMesh), "WRB on: Summer 7/15 unchanged");
	assertRgbMatch(sampleDate(d(2026, 9, 15)), sampleStatic(sampleAutumnMesh), "WRB on: Autumn 10/15 unchanged");
	assertRgbMatch(sampleDate(d(2026, 0, 15)), sampleStatic(sampleWinterWrbMesh), "WRB 1/15 identity");

	const origWinter = (() => {
		setWinterMeshVariant("original");
		return sampleDate(d(2026, 0, 15));
	})();
	setWinterMeshVariant("wrb");
	const wrbWinter = sampleDate(d(2026, 0, 15));
	assert(rgbDelta(origWinter[2], wrbWinter[2]) <= 6, "WRB Winter center stays near original well");
	assert(rgbDelta(origWinter[3], wrbWinter[3]) >= 8, "WRB Winter top-right differs from original");
	assert(rgbDelta(origWinter[4], wrbWinter[4]) >= 8, "WRB Winter bottom-right differs from original");
	assert(wrbWinter[3][0] < origWinter[3][0], "WRB Winter top-right is less red than original apricot");
	assert(wrbWinter[4][0] > origWinter[4][0], "WRB Winter bottom-right is warmer/redder than original");

	prepareYearMesh(yearMeshProgress(d(2026, 11, 14)));
	const knots95 = preparedMeshKnots();
	for (let i = 0; i < expectX.length; i += 1) {
		assert(
			Math.abs(knots95.knotsX[i] - expectX[i]) < 1e-9,
			`WRB 95% COL knot ${i} is linear (no B18 bump) expected ${expectX[i]} got ${knots95.knotsX[i]}`,
		);
	}
	for (let i = 0; i < expectY.length; i += 1) {
		assert(
			Math.abs(knots95.knotsY[i] - expectY[i]) < 1e-9,
			`WRB 95% ROW knot ${i} is linear (no B18 bump) expected ${expectY[i]} got ${knots95.knotsY[i]}`,
		);
	}

	const wrbWrap = sampleDate(d(2026, 11, 31));
	const wrbNext = sampleDate(d(2027, 0, 1));
	let wrbWrapDelta = 0;
	for (let i = 0; i < UVS.length; i += 1) {
		wrbWrapDelta = Math.max(wrbWrapDelta, rgbDelta(wrbWrap[i], wrbNext[i]));
	}
	assert(wrbWrapDelta <= 28, `WRB 12/31 → 1/1 wrap RGB Δ${wrbWrapDelta}`);

	setWinterMeshVariant("original");
	assertRgbMatch(sampleDate(d(2026, 0, 15)), sampleStatic(sampleWinterMesh), "original Winter still switchable after WRB tests");
	setWinterMeshVariant("wrb");
	assert(getWinterMeshVariant() === "wrb", "default winter variant restored to WRB");
}

{
	setWinterSpringSpatialMode("off");
	assert(getWinterSpringSpatial() === false, "Winter→Spring linear path remains switchable");
	const linearFeb = sampleDate(d(2026, 1, 15));
	const linearMar = sampleDate(d(2026, 2, 1));
	setWinterSpringSpatial(true);
	assertRgbMatch(sampleDate(d(2026, 0, 15)), sampleStatic(sampleWinterWrbMesh), "spatial on: 1/15 still WRB");
	assertRgbMatch(sampleDate(d(2026, 3, 15)), sampleStatic(sampleSpringMesh), "spatial on: 4/15 still Spring");
	const spatialMay = sampleDate(d(2026, 4, 15));
	setWinterSpringSpatial(false);
	assertRgbMatch(sampleDate(d(2026, 4, 15)), spatialMay, "spatial on did not change 5/15");
	setWinterSpringSpatial(true);
	const spatialFeb = sampleDate(d(2026, 1, 15));
	const spatialMar = sampleDate(d(2026, 2, 1));
	let febDelta = 0;
	let marDelta = 0;
	for (let i = 0; i < UVS.length; i += 1) {
		febDelta = Math.max(febDelta, rgbDelta(linearFeb[i], spatialFeb[i]));
		marDelta = Math.max(marDelta, rgbDelta(linearMar[i], spatialMar[i]));
	}
	assert(febDelta >= 8, `spatial 2/15 differs from linear Δ${febDelta}`);
	assert(marDelta >= 10, `spatial 3/1 differs from linear Δ${marDelta}`);
	const sa = sampleDate(d(2026, 1, 28));
	const sb = sampleDate(d(2026, 2, 1));
	for (let i = 0; i < UVS.length; i += 1) {
		assert(
			rgbDelta(sa[i], sb[i]) <= 28,
			`spatial adjacent 2/28 → 3/1 UV ${UVS[i].join(",")} Δ${rgbDelta(sa[i], sb[i])}`,
		);
	}
	setWinterSpringSpatial(false);
	assertRgbMatch(sampleDate(d(2026, 1, 15)), linearFeb, "spatial off restores linear 2/15");
	assert(getWinterSpringSpatial() === false, "linear winter-spring still switchable");
	setWinterSpringSpatialMode("b21");
	assert(getWinterSpringSpatialMode() === "b21", "B20 tests restored B21 default");
}

{
	assert(getWinterSpringSpatialMode() === "b21", "Winter→Spring spatial default is B21");
	const defaultMar1 = sampleDate(d(2026, 2, 1));
	setWinterSpringSpatialMode("off");
	let defaultVsLinear = 0;
	const linearMar1 = sampleDate(d(2026, 2, 1));
	for (let i = 0; i < UVS.length; i += 1) {
		defaultVsLinear = Math.max(defaultVsLinear, rgbDelta(defaultMar1[i], linearMar1[i]));
	}
	assert(defaultVsLinear >= 10, `default 3/1 follows B21, not linear Δ${defaultVsLinear}`);
	setWinterSpringSpatialMode("b21");
	assertRgbMatch(sampleDate(d(2026, 2, 1)), defaultMar1, "default 3/1 matches explicit B21");
	setWinterSpringSpatialMode("b20");
	const b20Feb1 = sampleDate(d(2026, 1, 1));
	const b20Mar1 = sampleDate(d(2026, 2, 1));
	const b20Apr1 = sampleDate(d(2026, 3, 1));
	setWinterSpringSpatialMode("b21");
	assertRgbMatch(sampleDate(d(2026, 0, 15)), sampleStatic(sampleWinterWrbMesh), "B21: 1/15 still WRB");
	assertRgbMatch(sampleDate(d(2026, 3, 15)), sampleStatic(sampleSpringMesh), "B21: 4/15 still Spring");
	const b21May = sampleDate(d(2026, 4, 15));
	setWinterSpringSpatialMode("off");
	assertRgbMatch(sampleDate(d(2026, 4, 15)), b21May, "B21 did not change 5/15");
	setWinterSpringSpatialMode("b21");
	const winter = sampleStatic(sampleWinterWrbMesh);
	const spring = sampleStatic(sampleSpringMesh);
	const b21Feb1 = sampleDate(d(2026, 1, 1));
	const b21Mar1 = sampleDate(d(2026, 2, 1));
	const b21Mar15 = sampleDate(d(2026, 2, 15));
	const b21Apr1 = sampleDate(d(2026, 3, 1));
	let b21FebVsWinter = 0;
	let b20FebVsWinter = 0;
	for (let i = 0; i < UVS.length; i += 1) {
		b21FebVsWinter = Math.max(b21FebVsWinter, rgbDelta(b21Feb1[i], winter[i]));
		b20FebVsWinter = Math.max(b20FebVsWinter, rgbDelta(b20Feb1[i], winter[i]));
	}
	assert(
		b21FebVsWinter <= b20FebVsWinter,
		`B21 2/1 stays at least as close to winter as B20 (Δ${b21FebVsWinter} vs Δ${b20FebVsWinter})`,
	);
	assert(b21FebVsWinter <= 32, `B21 2/1 remains near winter Δ${b21FebVsWinter}`);
	let b21VsSpring = 0;
	let b20VsSpring = 0;
	let b21VsB20 = 0;
	let b21AprVsSpring = 0;
	let b21MarVsApr = 0;
	for (let i = 0; i < UVS.length; i += 1) {
		b21VsSpring = Math.max(b21VsSpring, rgbDelta(b21Mar1[i], spring[i]));
		b20VsSpring = Math.max(b20VsSpring, rgbDelta(b20Mar1[i], spring[i]));
		b21VsB20 = Math.max(b21VsB20, rgbDelta(b21Mar1[i], b20Mar1[i]));
		b21AprVsSpring = Math.max(b21AprVsSpring, rgbDelta(b21Apr1[i], spring[i]));
		b21MarVsApr = Math.max(b21MarVsApr, rgbDelta(b21Mar15[i], b21Apr1[i]));
	}
	assert(b21VsB20 >= 10, `B21 3/1 differs from B20 Δ${b21VsB20}`);
	assert(
		rgbDelta(b21Mar1[2], spring[2]) > rgbDelta(b20Mar1[2], spring[2]),
		`B21 3/1 center stays farther from Spring than B20 (${rgbDelta(b21Mar1[2], spring[2])} vs ${rgbDelta(b20Mar1[2], spring[2])})`,
	);
	assert(b21AprVsSpring >= 8, `B21 4/1 still differs from Spring Δ${b21AprVsSpring}`);
	assert(b21MarVsApr >= 6, `B21 3/15 → 4/1 still changes Δ${b21MarVsApr}`);
	const pairs = [
		[d(2026, 1, 14), d(2026, 1, 15)],
		[d(2026, 1, 28), d(2026, 2, 1)],
		[d(2026, 2, 14), d(2026, 2, 15)],
		[d(2026, 2, 31), d(2026, 3, 1)],
	];
	for (const [a, b] of pairs) {
		const sa = sampleDate(a);
		const sb = sampleDate(b);
		for (let i = 0; i < UVS.length; i += 1) {
			assert(
				rgbDelta(sa[i], sb[i]) <= 28,
				`B21 adjacent ${a.getMonth() + 1}/${a.getDate()} → ${b.getMonth() + 1}/${b.getDate()} UV ${UVS[i].join(",")} Δ${rgbDelta(sa[i], sb[i])}`,
			);
		}
	}
	setWinterSpringSpatialMode("b21");
	assert(getWinterSpringSpatialMode() === "b21", "B21 default restored");
}

{
	function sampleFlow(date, time, amount, kind) {
		prepareYearMesh(yearMeshProgress(date));
		applyMeshFlow(time, amount, kind);
		return UVS.map(([u, v]) => samplePreparedMesh(u, v));
	}
	function maxDelta(a, b) {
		let n = 0;
		for (let i = 0; i < UVS.length; i += 1) n = Math.max(n, rgbDelta(a[i], b[i]));
		return n;
	}
	const springPaused = sampleDate(d(2026, 3, 15));
	const springFlow = sampleFlow(d(2026, 3, 15), 8, 1, "directional");
	assert(maxDelta(springPaused, springFlow) >= 2, `directional Preview moves Spring mesh Δ${maxDelta(springPaused, springFlow)}`);
	applyMeshFlow(0, 0);
	assertRgbMatch(sampleDate(d(2026, 3, 15)), springPaused, "directional amount 0 restores Spring");

	setWinterSpringSpatialMode("b21");
	const b21Paused = sampleDate(d(2026, 2, 1));
	const b21Flow = sampleFlow(d(2026, 2, 1), 8, 1, "directional");
	assert(maxDelta(b21Paused, b21Flow) >= 2, `directional Preview moves B21 3/1 mesh Δ${maxDelta(b21Paused, b21Flow)}`);
	applyMeshFlow(0, 0);
	assertRgbMatch(sampleDate(d(2026, 2, 1)), b21Paused, "B21 pause restores after directional");
	const b21Subtle = sampleFlow(d(2026, 2, 1), 8, 0.5, "directional");
	assert(
		maxDelta(b21Paused, b21Subtle) <= maxDelta(b21Paused, b21Flow),
		"Flow Subtle displacement is not stronger than Preview on B21 3/1",
	);
	const fadeInZero = sampleFlow(d(2026, 3, 15), 0, 0.5, "directional");
	assertRgbMatch(
		fadeInZero,
		springPaused,
		"directional fadeIn(0) at Subtle amount matches static Spring",
	);
	applyMeshFlow(0, 0);
	setWinterSpringSpatialMode("b21");
	assertRgbMatch(sampleDate(d(2026, 3, 15)), springPaused, "flow tests did not change default Spring");
	assert(getWinterSpringSpatialMode() === "b21", "flow tests restored B21 default");
}

const jan15Snap = calculateYearProgress(d(2026, 0, 15));
const apr15Snap = calculateYearProgress(d(2026, 3, 15));
assert(jan15Snap.percent === 3, "production percent on 1/15 stays 3");
assert(apr15Snap.daysPassed === 104, "production daysPassed on 4/15 stays 104");
assert(apr15Snap.daysRemaining === 261, "production daysRemaining on 4/15 stays 261");
assert(jan15Snap.year === 2026 && apr15Snap.year === 2026, "production year is calendar year");

console.log(`adjacent-day max RGB Δ=${maxAdjacent}`);
console.log(`12/31→1/1 wrap RGB Δ=${wrapDelta}`);
console.log(`1/1 vs Winter Anchor RGB Δ=${jan1VsWinter}`);
console.log(`passed=${passed} failed=${failed}`);

if (failed > 0) process.exit(1);
