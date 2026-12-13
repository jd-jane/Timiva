/**
 * B3 — Year Progress Share URL 不再帶 theme；舊 ?theme= 靜默忽略。
 * Run: node scripts/validate-year-progress-theme-url.mjs
 */
import { readFileSync } from "node:fs";
import {
	buildYearProgressShareUrl,
	shareUrlHasThemeParam,
} from "../src/lib/yearProgressThemeUrl.ts";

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

console.log("validate-year-progress-theme-url");

const enShare = buildYearProgressShareUrl("https://timiva.app", "/en/year-progress/");
const zhShare = buildYearProgressShareUrl("https://timiva.app", "/zh/year-progress/");
assert(enShare === "https://timiva.app/en/year-progress/", "EN share URL has no query");
assert(zhShare === "https://timiva.app/zh/year-progress/", "ZH share URL has no query");
assert(!shareUrlHasThemeParam(enShare), "EN share URL has no theme param");
assert(!shareUrlHasThemeParam(zhShare), "ZH share URL has no theme param");

const dirtyShare = buildYearProgressShareUrl(
	"https://timiva.app",
	"/en/year-progress/?theme=forest&utm=1#faq",
);
assert(
	dirtyShare === "https://timiva.app/en/year-progress/",
	"share URL strips theme, unrelated query, and hash",
);

console.log("Share URL: pass");

const boot = read("../src/scripts/year-progress.ts");
const resultBoot = read("../src/scripts/year-progress-boot.ts");
const astro = read("../src/components/tools/year-progress-v2/YearProgressV2.astro");
const enPage = read("../src/pages/en/year-progress/index.astro");
const zhPage = read("../src/pages/zh/year-progress/index.astro");
const storage = read("../src/lib/yearProgressThemeStorage.ts");

assert(boot.includes("buildYearProgressShareUrl"), "production share uses theme-free helper");
assert(!boot.includes("buildThemeShareUrl"), "production no longer builds theme share URLs");
assert(!boot.includes("readYearProgressStoredTheme"), "production does not read theme storage");
assert(!boot.includes("writeYearProgressStoredTheme"), "production does not write theme storage");
assert(!boot.includes("localStorage"), "production does not touch localStorage");
assert(!boot.includes("data-ypv2-theme-button"), "production has no theme button handler");
assert(!boot.includes("history.replaceState"), "production does not rewrite URL for theme");
assert(!astro.includes("data-ypv2-theme-button"), "markup has no Theme button");
assert(!astro.includes("data-tool-theme"), "markup does not set a tool theme");
assert(!astro.includes("ypv2-theme-bootstrapped"), "markup has no theme bootstrap");
assert(!astro.includes("localStorage"), "inline boot does not read localStorage");
assert(!astro.includes("timiva.yearProgress.state"), "markup does not reference theme storage key");
assert(!enPage.includes("tool-theme-layer.css"), "EN page no longer imports YP theme layer");
assert(!zhPage.includes("tool-theme-layer.css"), "ZH page no longer imports YP theme layer");
assert(
	storage.includes("removeYearProgressStoredState"),
	"storage helper still exists but production must not call it",
);
assert(!boot.includes("removeYearProgressStoredState"), "production does not clear old storage");
assert(!resultBoot.includes("localStorage"), "result boot does not touch localStorage");
assert(!resultBoot.includes("theme"), "result boot does not handle theme");

console.log("Ignore-theme contract: pass");
console.log(`Results: ${passed} passed, ${failed} failed`);

if (failed > 0) {
	process.exitCode = 1;
}
