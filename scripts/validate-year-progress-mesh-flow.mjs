/**
 * B2 Flow Subtle — 正式頁必須重用 Lab 已確認的 directional ×0.5 與時間節奏。
 * Run: node scripts/validate-year-progress-mesh-flow.mjs
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import {
	FLOW_ADAPT_MAX_MS,
	FLOW_ADAPT_MULT,
	FLOW_ADAPT_SAMPLE_MS,
	FLOW_DT_CAP_SEC,
	FLOW_FALLBACK_FAST_FRAMES,
	FLOW_FALLBACK_FAST_MS,
	FLOW_FALLBACK_SLOW_FRAMES,
	FLOW_FALLBACK_SLOW_MS,
	FLOW_FRAME_MS_DIR,
	FLOW_FRAME_MS_MIN,
	createFlowFallbackState,
	flowFrameDeltaSec,
	nextFlowFallbackState,
	resolveAdaptiveFlowInterval,
	shouldFreezeFlow,
} from "../src/lib/yearProgressMeshFlow.ts";
import {
	applyMeshFlow,
	MESH_DIR,
	prepareYearMesh,
	samplePreparedMesh,
	setWinterMeshVariant,
	setWinterSpringSpatialMode,
	yearMeshProgress,
} from "../src/lib/yearProgressMeshField.ts";
import { resolveYearProgressMeshCompose } from "../src/lib/yearProgressMeshCompose.ts";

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

function read(relPath) {
	return readFileSync(new URL(relPath, import.meta.url), "utf8");
}

console.log("validate-year-progress-mesh-flow");

assert(MESH_DIR.subtleAmount === 0.5, "Flow Subtle amount is Lab Directional ×0.5");
assert(MESH_DIR.previewAmount === 1, "Flow Preview amount stays 1");
assert(MESH_DIR.fadeTau === 0.9, "fadeIn tau stays Lab 0.9");
assert(FLOW_FRAME_MS_DIR === 80, "target interval is Lab 80ms");
assert(FLOW_FRAME_MS_MIN === 85, "adapt floor is Lab 85ms");
assert(FLOW_ADAPT_SAMPLE_MS === 22, "adapt trigger is Lab lastSampleMs > 22");
assert(FLOW_ADAPT_MAX_MS === 200, "adapt cap is 200ms");
assert(FLOW_ADAPT_MULT === 4, "adapt multiplier is ×4");
assert(FLOW_DT_CAP_SEC === 0.2, "elapsed jump cap is 0.2s");
assert(FLOW_FALLBACK_FAST_MS === 40 && FLOW_FALLBACK_FAST_FRAMES === 3, "candidate A is 3× >40ms");
assert(FLOW_FALLBACK_SLOW_MS === 28 && FLOW_FALLBACK_SLOW_FRAMES === 5, "candidate B is 5× >28ms at 200ms");

assert(resolveAdaptiveFlowInterval(10, 80) === 80, "fast sample keeps Subtle 80ms");
assert(resolveAdaptiveFlowInterval(30, 80) === 120, "30ms sample → 120ms interval");
assert(resolveAdaptiveFlowInterval(80, 80) === 200, "slow sample caps at 200ms");
assert(flowFrameDeltaSec(1000, 0) === 0, "first resume frame does not advance elapsed");
assert(flowFrameDeltaSec(1000, 900) === 0.1, "100ms gap advances 0.1s");
assert(flowFrameDeltaSec(1000, 100) === 0.2, "long pause is capped at 0.2s");

let fallback = createFlowFallbackState();
fallback = nextFlowFallbackState(fallback, 41, 80);
fallback = nextFlowFallbackState(fallback, 41, 80);
assert(!shouldFreezeFlow(fallback), "two slow-fast frames do not freeze");
fallback = nextFlowFallbackState(fallback, 41, 80);
assert(shouldFreezeFlow(fallback), "three consecutive >40ms frames freeze");

fallback = createFlowFallbackState();
fallback = nextFlowFallbackState(fallback, 41, 80);
fallback = nextFlowFallbackState(fallback, 10, 80);
fallback = nextFlowFallbackState(fallback, 41, 80);
fallback = nextFlowFallbackState(fallback, 41, 80);
assert(!shouldFreezeFlow(fallback), "candidate A requires consecutive frames");

fallback = createFlowFallbackState();
fallback = nextFlowFallbackState(fallback, 30, 200);
fallback = nextFlowFallbackState(fallback, 30, 200);
fallback = nextFlowFallbackState(fallback, 30, 200);
fallback = nextFlowFallbackState(fallback, 30, 200);
assert(!shouldFreezeFlow(fallback), "four 200ms/>28ms frames do not freeze");
fallback = nextFlowFallbackState(fallback, 30, 200);
assert(shouldFreezeFlow(fallback), "five 200ms/>28ms frames freeze");

assert(resolveAdaptiveFlowInterval(23, 80) === 92, "23ms sample → 92ms interval");
assert(resolveAdaptiveFlowInterval(50, 80) === 200, "50ms sample caps at 200ms");

function timeFieldSample(fieldW, fieldH, frames) {
	setWinterMeshVariant("wrb");
	setWinterSpringSpatialMode("b21");
	prepareYearMesh(yearMeshProgress(new Date(2026, 11, 12)));
	const times = [];
	for (let frame = 0; frame < frames; frame += 1) {
		applyMeshFlow(1 + frame * 0.08, MESH_DIR.subtleAmount, "directional");
		const wMinus = Math.max(1, fieldW - 1);
		const hMinus = Math.max(1, fieldH - 1);
		const started = performance.now();
		let checksum = 0;
		for (let y = 0; y < fieldH; y += 1) {
			const v = y / hMinus;
			for (let x = 0; x < fieldW; x += 1) {
				checksum += samplePreparedMesh(x / wMinus, v)[0];
			}
		}
		times.push(performance.now() - started);
		if (checksum < 0) throw new Error("unreachable checksum");
	}
	times.sort((a, b) => a - b);
	return {
		median: times[Math.floor(times.length / 2)],
		max: times[times.length - 1],
		min: times[0],
	};
}

const desktopLayout = resolveYearProgressMeshCompose({
	cssW: 1280,
	cssH: 1380,
	dpr: 2,
	viewportHeight: 800,
	headerPullPx: 60,
});
const mobileLayout = resolveYearProgressMeshCompose({
	cssW: 390,
	cssH: 1380,
	dpr: 2,
	viewportHeight: 844,
	headerPullPx: 60,
});
const desktopSample = timeFieldSample(desktopLayout.fieldW, desktopLayout.fieldH, 5);
const mobileSample = timeFieldSample(mobileLayout.fieldW, mobileLayout.fieldH, 5);
const heavySample = timeFieldSample(320, 180, 3);
const desktopInterval = resolveAdaptiveFlowInterval(desktopSample.median, FLOW_FRAME_MS_DIR);
const heavyInterval = resolveAdaptiveFlowInterval(heavySample.median, FLOW_FRAME_MS_DIR);

console.log(
	`node sample (this machine, not a device): desktop ${desktopLayout.fieldW}×${desktopLayout.fieldH} median ${desktopSample.median.toFixed(1)}ms → interval ${desktopInterval}ms`,
);
console.log(
	`node sample (this machine, not a device): mobile ${mobileLayout.fieldW}×${mobileLayout.fieldH} median ${mobileSample.median.toFixed(1)}ms`,
);
console.log(
	`node sample (synthetic heavy 320×180): median ${heavySample.median.toFixed(1)}ms → interval ${heavyInterval}ms`,
);

assert(desktopSample.median > 0 && mobileSample.median > 0, "node field sampling produces measurable lastSampleMs");
assert(desktopSample.max < 5000 && heavySample.max < 5000, "node sampling stays within sanity bound");
assert(
	heavySample.median > FLOW_ADAPT_SAMPLE_MS ? heavyInterval >= FLOW_FRAME_MS_MIN : heavyInterval === FLOW_FRAME_MS_DIR,
	"adaptive interval reacts to measured sample cost",
);

const renderer = read("../src/scripts/year-progress-mesh-background.ts");
const boot = read("../src/scripts/year-progress.ts");
const css = read("../src/styles/tools/year-progress-v2.css");
const lab = read("../src/scripts/lab/year-progress-canvas-season-lab.ts");

assert(renderer.includes("applyMeshFlow"), "production renderer uses shared applyMeshFlow");
assert(renderer.includes("kind: \"directional\"") || boot.includes('"directional"'), "production uses directional Flow");
assert(boot.includes("MESH_DIR.subtleAmount"), "production uses Lab Subtle amount");
assert(boot.includes("resolveAdaptiveFlowInterval"), "production uses shared adaptive interval");
assert(!boot.includes("shouldFreezeFlow"), "production loop does not adopt deferred static freeze");
assert(!boot.includes("createFlowFallbackState"), "production loop does not track deferred freeze counters");
assert(boot.includes("IntersectionObserver"), "production stops offscreen rAF");
assert(boot.includes("prefers-reduced-motion"), "production honors reduced-motion");
assert(boot.includes("pagehide"), "production cleans up on page leave");
assert(!renderer.includes("addColorStop"), "production renderer has no Canvas overlay");
assert(!renderer.includes("getBoundingClientRect"), "flow paint still avoids rect.top compose");
assert(!boot.includes("requestAnimationFrame(tick") || boot.includes("tickSession"), "production has a single named rAF tick");
assert(boot.includes("tickSession"), "Flow still uses a single named rAF loop");
assert(boot.includes("deferMesh"), "first Mesh paint can defer to the next frame");
assert(boot.includes("markMeshReady"), "first Mesh reveal still uses markMeshReady");
assert(boot.includes("getComputedStyle"), "ready waits for committed opacity 0 before fading");
assert(
	(boot.match(/requestAnimationFrame/g) || []).length <= 5,
	"production has first-frame Mesh defer, committed-frame fade rAF, and one Flow loop",
);
assert(css.includes("transition: opacity 180ms ease"), "Mesh fade remains 180ms");
assert(
	css.includes("[data-year-progress-v2] .ypv2-mesh-canvas") &&
		css.indexOf("transition: opacity 180ms ease") < css.indexOf('[data-ypv2-mesh="ready"] .ypv2-mesh-canvas'),
	"fade transition is on the hidden canvas, not only the ready state",
);
assert(css.includes("min(44dvh, 44vh)"), "H Early Dark mask start is unchanged");
assert(css.includes("min(138dvh, 138vh)"), "H Early Dark mask end is unchanged");
assert(css.includes("rgb(0 0 0 / 0.4)"), "H mask 100dvh stop is unchanged");
assert(lab.includes("resolveAdaptiveFlowInterval"), "Lab loop uses the same adaptive interval helper");
assert(lab.includes("FLOW_FRAME_MS_DIR"), "Lab Subtle frame time comes from shared constants");

const flowLibPath = fileURLToPath(new URL("../src/lib/yearProgressMeshFlow.ts", import.meta.url));
assert(readFileSync(flowLibPath, "utf8").includes("applyMeshFlow"), "flow timing module documents shared applyMeshFlow");

if (failed > 0) {
	console.error(`validate-year-progress-mesh-flow: ${failed} failed, ${passed} passed`);
	process.exit(1);
}

console.log(`validate-year-progress-mesh-flow: ${passed} passed`);
