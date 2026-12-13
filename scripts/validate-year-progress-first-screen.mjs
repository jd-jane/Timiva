/**
 * Year Progress 首屏：主結果不得等待 Mesh／Download。
 * Run: node scripts/validate-year-progress-first-screen.mjs
 */
import { readFileSync } from "node:fs";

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

console.log("validate-year-progress-first-screen");

const astro = read("../src/components/tools/year-progress-v2/YearProgressV2.astro");
const boot = read("../src/scripts/year-progress-boot.ts");
const runtime = read("../src/scripts/year-progress.ts");
const reveal = read("../src/lib/yearProgressResultRender.ts");
const css = read("../src/styles/tools/year-progress-v2.css");

assert(astro.includes("year-progress-boot"), "formal page boots results before Mesh runtime");
assert(!astro.includes('import "../../../scripts/year-progress"'), "formal page does not eager-load Mesh runtime");
assert(astro.includes("is-pending"), "result stage stays pending until correct local numbers exist");
assert(astro.includes("data-ypv2-percent-value></span>"), "percent value is empty in HTML, not a fake number");
assert(!astro.includes("{m.staticPercentValue}"), "HTML does not render a build-time percent");

assert(boot.includes("revealYearProgressResult"), "boot reveals local results");
assert(boot.includes('import("./year-progress")'), "boot lazily loads Mesh runtime");
assert(!boot.includes("yearProgressDownloadImage"), "boot does not import Download Image");
assert(!boot.includes("year-progress-mesh-background"), "boot does not import Mesh renderer");
assert(!boot.includes("yearProgressMeshField"), "boot does not import Mesh field");
assert(!boot.includes("syncRootMesh"), "boot does not paint Canvas");

assert(reveal.includes("classList.remove(\"is-pending\")"), "reveal removes pending after filling numbers");
assert(!reveal.includes("canvas"), "result reveal has no Canvas work");
assert(!reveal.includes("yearProgressDownloadImage"), "result reveal has no Download Image");
assert(!reveal.includes("YearProgressStaticMeshRenderer"), "result reveal has no Mesh renderer");

assert(runtime.includes("deferMesh"), "first runtime init can defer Mesh paint");
assert(runtime.includes("requestAnimationFrame"), "deferred Mesh waits for the next frame");
assert(
	runtime.includes('import("../lib/yearProgressDownloadImage")'),
	"Download Image loads on click, not at boot",
);
assert(
	!runtime.includes('from "../lib/yearProgressDownloadImage"'),
	"runtime does not statically import Download Image",
);
assert(runtime.includes("bindShareButton"), "Share binding remains in runtime");
assert(css.includes("[data-ypv2-result-stage].is-pending"), "pending CSS still hides empty results");
assert(css.includes("visibility: hidden"), "pending results stay hidden until boot fills them");
assert(css.includes("transition: opacity 180ms ease"), "Mesh fade stays 180ms");
assert(
	css.indexOf("opacity: 0") < css.indexOf("transition: opacity 180ms ease"),
	"hidden canvas already has the fade transition",
);
assert(
	!css.includes('[data-ypv2-mesh="ready"] .ypv2-mesh-canvas {\n\topacity: 1;\n\ttransition:'),
	"ready state does not introduce the fade transition",
);
assert(runtime.includes("getComputedStyle"), "ready is set after opacity 0 is computed");
assert(
	(runtime.match(/requestAnimationFrame\(\(\) => \{\n\t\trequestAnimationFrame/g) || []).length >= 1,
	"first Mesh fade waits for a committed opacity-0 frame",
);

console.log(`Results: ${passed} passed, ${failed} failed`);

if (failed > 0) {
	process.exitCode = 1;
}
