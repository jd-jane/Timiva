/**
 * B1 Stability Fix — 靜態 Mesh 構圖座標不得吃進頁面捲動。
 * Run: node scripts/validate-year-progress-mesh-compose.mjs
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import {
	parseHeaderPullCss,
	resolveYearProgressMeshCompose,
} from "../src/lib/yearProgressMeshCompose.ts";

let passed = 0;
let failed = 0;

function assert(condition, message) {
	if (condition) {
		passed += 1;
		return;
	}
	failed += 1;
	console.error(`FAIL: ${message}`);
}

function sameLayout(a, b) {
	const keys = [
		"composeH",
		"composeOffsetY",
		"destY",
		"destH",
		"destW",
		"canvasWidth",
		"canvasHeight",
		"fieldW",
		"fieldH",
		"dpr",
	];
	return keys.every((key) => a[key] === b[key]);
}

function buggyViewportOffsetDestY(headerPullPx, scrollY, dpr) {
	const rectTop = -headerPullPx - scrollY;
	const composeOffsetY = Math.max(0, Math.round(-rectTop));
	return Math.round(composeOffsetY * dpr);
}

console.log("validate-year-progress-mesh-compose");

function stripComments(source) {
	return source.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");
}

const rendererPath = fileURLToPath(
	new URL("../src/scripts/year-progress-mesh-background.ts", import.meta.url),
);
const composePath = fileURLToPath(
	new URL("../src/lib/yearProgressMeshCompose.ts", import.meta.url),
);
const rendererCode = stripComments(readFileSync(rendererPath, "utf8"));
const composeCode = stripComments(readFileSync(composePath, "utf8"));

assert(
	!/\.top\b/.test(rendererCode),
	"renderer code must not read viewport top for compose",
);
assert(
	!/\.top\b/.test(composeCode),
	"compose helper must not read viewport top",
);
assert(
	!/\bscrollY\b/.test(rendererCode) && !/\bscrollY\b/.test(composeCode),
	"compose path must not use window.scrollY",
);
assert(
	!/\bpageYOffset\b/.test(rendererCode) && !/\bpageYOffset\b/.test(composeCode),
	"compose path must not use pageYOffset",
);
assert(
	!/\bscrollTop\b/.test(rendererCode) && !/\bscrollTop\b/.test(composeCode),
	"compose path must not use scrollTop",
);
assert(
	!/getBoundingClientRect\s*\(/.test(rendererCode) &&
		!/getBoundingClientRect\s*\(/.test(composeCode),
	"compose path must not use getBoundingClientRect for offsets",
);
assert(
	rendererCode.includes("resolveYearProgressMeshCompose"),
	"renderer must compose via the scroll-independent helper",
);
assert(
	rendererCode.includes("readStableHeaderPullPx"),
	"renderer must take destY from stable header-pull geometry",
);

assert(parseHeaderPullCss("3.75rem", 16) === 60, "mobile header-pull 3.75rem → 60px");
assert(parseHeaderPullCss("4.25rem", 16) === 68, "desktop header-pull 4.25rem → 68px");
assert(parseHeaderPullCss("60px", 16) === 60, "px header-pull stays in px");
assert(parseHeaderPullCss("", 16) === 0, "empty header-pull is 0");
assert(parseHeaderPullCss("-4rem", 16) === 0, "negative header-pull is ignored");

const baseInput = {
	cssW: 1280,
	cssH: 1600,
	dpr: 2,
	viewportHeight: 800,
	headerPullPx: 68,
};

const topLayout = resolveYearProgressMeshCompose(baseInput);
const scrolledLayout = resolveYearProgressMeshCompose({
	...baseInput,
	// 捲動不得成為函式輸入；同參數必須同結果。
});
const midLayout = resolveYearProgressMeshCompose({ ...baseInput });
const bottomLayout = resolveYearProgressMeshCompose({ ...baseInput });

assert(sameLayout(topLayout, scrolledLayout), "compose is identical without scroll input");
assert(sameLayout(topLayout, midLayout), "repeat compose is stable");
assert(sameLayout(topLayout, bottomLayout), "repeat compose remains stable");
assert(topLayout.composeOffsetY === 68, "composeOffsetY equals stable header-pull");
assert(topLayout.composeH === 800, "composeH equals viewport height, not stage height");
assert(topLayout.destY === 136, "destY is header-pull × DPR, not viewport top");
assert(topLayout.destY !== buggyViewportOffsetDestY(68, 500, 2), "destY must not match scrolled rect.top formula");
assert(
	buggyViewportOffsetDestY(68, 0, 2) === topLayout.destY,
	"at scroll 0 the old formula coincidentally matched header-pull",
);
assert(
	buggyViewportOffsetDestY(68, 500, 2) === 1136,
	"old formula stretched destY after 500px scroll",
);

for (const scrollY of [0, 240, 500, 1200, 3200]) {
	const layout = resolveYearProgressMeshCompose(baseInput);
	assert(
		layout.destY === topLayout.destY,
		`destY stays ${topLayout.destY} even if caller is conceptually at scrollY=${scrollY}`,
	);
	assert(
		layout.destY !== buggyViewportOffsetDestY(68, scrollY, 2) || scrollY === 0,
		`destY must diverge from scroll-dependent formula at scrollY=${scrollY}`,
	);
}

const resized = resolveYearProgressMeshCompose({
	...baseInput,
	viewportHeight: 640,
	cssH: 1400,
});
assert(resized.composeH === 640, "real viewport resize remaps composeH");
assert(resized.destY === topLayout.destY, "viewport height change does not move destY");
assert(resized.destH !== topLayout.destH, "viewport height change remaps destH");

const mobile = resolveYearProgressMeshCompose({
	cssW: 390,
	cssH: 2200,
	dpr: 3,
	viewportHeight: 844,
	headerPullPx: 60,
});
assert(mobile.composeOffsetY === 60, "mobile dest offset uses 3.75rem pull");
assert(mobile.destY === 120, "mobile destY = 60 × capped dpr 2");
assert(mobile.dpr === 2, "DPR is capped at 2");
assert(mobile.composeH === 844, "mobile composeH follows innerHeight");

const landscape = resolveYearProgressMeshCompose({
	cssW: 844,
	cssH: 980,
	dpr: 2,
	viewportHeight: 390,
	headerPullPx: 60,
});
assert(landscape.composeH === 390, "landscape composeH follows short viewport");
assert(landscape.destY === 120, "landscape destY stays header-pull × dpr");
assert(landscape.destY < landscape.destH, "first-screen mesh is taller than header-pull strip");

const helperArity = resolveYearProgressMeshCompose.length;
assert(helperArity === 1, "compose helper accepts a single input object");
assert(
	!("scrollY" in baseInput) && !("rectTop" in baseInput) && !("viewportTop" in baseInput),
	"canonical compose input has no scroll-dependent fields",
);

if (failed > 0) {
	console.error(`validate-year-progress-mesh-compose: ${failed} failed, ${passed} passed`);
	process.exit(1);
}

console.log(`validate-year-progress-mesh-compose: ${passed} passed`);
