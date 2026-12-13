/**
 * B5 — Year Progress Download Image：尺寸、F Refined 鎖定、英文單複數、
 * Preview／正式頁共用繪製模組。不在 Node 實際 rasterize Canvas。
 * Run: node scripts/validate-year-progress-download-image.mjs
 */
import { readFileSync } from "node:fs";
import {
	buildYearProgressDownloadFilename,
	formatYearProgressDownloadDate,
	formatYearProgressDownloadDays,
	YEAR_PROGRESS_DOWNLOAD_HEIGHT,
	YEAR_PROGRESS_DOWNLOAD_MARGIN,
	YEAR_PROGRESS_DOWNLOAD_PAD,
	YEAR_PROGRESS_DOWNLOAD_RADIUS,
	YEAR_PROGRESS_DOWNLOAD_WIDTH,
	yearProgressDownloadPanelRect,
	yearProgressElapsedRatio,
} from "../src/lib/yearProgressDownloadMeta.ts";
import { calculateYearProgress } from "../src/lib/yearProgressMath.ts";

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

console.log("validate-year-progress-download-image");

assert(YEAR_PROGRESS_DOWNLOAD_WIDTH === 1080, "canvas width is 1080");
assert(YEAR_PROGRESS_DOWNLOAD_HEIGHT === 1350, "canvas height is 1350");
assert(YEAR_PROGRESS_DOWNLOAD_MARGIN === 72, "panel margin is 72");
assert(YEAR_PROGRESS_DOWNLOAD_RADIUS === 56, "panel radius is 56");
assert(YEAR_PROGRESS_DOWNLOAD_PAD === 52, "copy pad is 52");

const panel = yearProgressDownloadPanelRect();
assert(panel.x === 72 && panel.y === 72, "panel origin is 72,72");
assert(panel.w === 936 && panel.h === 1206, "panel size is 936×1206");

const lib = read("../src/lib/yearProgressDownloadImage.ts");
const meta = read("../src/lib/yearProgressDownloadMeta.ts");
assert(lib.includes("blurCanvasPatch"), "F Refined uses canvas blur, not backdrop-filter");
assert(!lib.includes("backdrop-filter"), "production paint does not use CSS backdrop-filter");
assert(lib.includes('rgba(255, 255, 255, 0.13)'), "F Refined sheen 0.13");
assert(lib.includes('rgba(255, 255, 255, 0.048)'), "F Refined sheen 0.048");
assert(lib.includes('rgba(255, 255, 255, 0.01)'), "F Refined sheen 0.01");
assert(lib.includes('rgba(255, 255, 255, 0.085)'), "F Refined band 0.085");
assert(lib.includes('rgba(255, 255, 255, 0.105)'), "F Refined lip 0.105");
assert(lib.includes('rgba(255, 255, 255, 0.4)'), "F Refined stroke 40%");
assert(lib.includes("500 23px"), "TIMIVA 23px / 500");
assert(lib.includes("500 30px"), "date 30px / 500");
assert(lib.includes("400 236px"), "percent 236px / 400");
assert(lib.includes("400 64px"), "percent symbol 64px / 400");
assert(lib.includes("lineY - 90"), "date baseline lineY - 90");
assert(lib.includes("lineY - 56"), "days / percent baseline lineY - 56");
assert(lib.includes("percentBaseline - 18"), "% offset -18");
assert(lib.includes("applyMeshFlow(0, 0"), "download mesh is static amount 0");
assert(lib.includes("document.fonts.ready"), "font wait uses document.fonts.ready");
assert(lib.includes("canvas.toBlob"), "PNG uses canvas.toBlob");
assert(!lib.includes("html2canvas"), "no third-party screenshot library");
assert(!lib.includes("GlassId"), "production module has no A–G research glass ids");
assert(lib.includes('from "./yearProgressDownloadMeta"'), "paint module uses shared meta helpers");
assert(meta.includes("1 ? \"day\" : \"days\"") || meta.includes('count === 1 ? "day" : "days"'), "meta encodes EN singular day");

assert(
	formatYearProgressDownloadDate(new Date(2027, 0, 1, 12)) === "2027/01/01",
	"date format YYYY/MM/DD",
);
assert(
	formatYearProgressDownloadDays("en", 0, 365) === "0 days passed / 365 days remaining",
	"EN 0 uses plural days",
);
assert(
	formatYearProgressDownloadDays("en", 1, 364) === "1 day passed / 364 days remaining",
	"EN 1 day passed is singular",
);
assert(
	formatYearProgressDownloadDays("en", 364, 1) === "364 days passed / 1 day remaining",
	"EN 1 day remaining is singular",
);
assert(
	formatYearProgressDownloadDays("en", 2, 2) === "2 days passed / 2 days remaining",
	"EN 2 uses plural days",
);
assert(
	formatYearProgressDownloadDays("zh", 1, 1) === "已過 1 天 / 剩餘 1 天",
	"ZH day copy stays 天",
);
assert(
	!formatYearProgressDownloadDays("en", 1, 1).includes("1 days"),
	"EN never emits 1 days",
);

const jan1 = new Date(2027, 0, 1, 0, 0, 0, 0);
const jan1Noon = new Date(2027, 0, 1, 12);
const dec31 = new Date(2027, 11, 31, 23, 59, 0, 0);
const leap = new Date(2028, 1, 29, 12);
assert(calculateYearProgress(jan1).percent === 0, "1/1 is 0%");
assert(calculateYearProgress(dec31).percent === 99, "12/31 stays 99%");
assert(calculateYearProgress(leap).totalDays === 366, "leap year has 366 days");
assert(yearProgressElapsedRatio(jan1) === 0, "elapsed ratio at 1/1 00:00 is 0");
assert(yearProgressElapsedRatio(jan1Noon) > 0, "elapsed ratio at 1/1 noon is > 0");
assert(yearProgressElapsedRatio(dec31) < 1, "elapsed ratio on 12/31 is below 1");
assert(
	buildYearProgressDownloadFilename(new Date(2027, 3, 15, 12)) ===
		"timiva-year-progress-2027-04-15.png",
	"filename uses timiva-year-progress-YYYY-MM-DD.png",
);

const runtime = read("../src/scripts/year-progress.ts");
const astro = read("../src/components/tools/year-progress-v2/YearProgressV2.astro");
const lab = read("../src/scripts/lab/year-progress-download-image.ts");
const previewPage = read("../src/pages/preview/year-progress-download-image/index.astro");
const enI18n = read("../src/i18n/en.ts");
const zhI18n = read("../src/i18n/zh.ts");

assert(runtime.includes("paintYearProgressDownloadImage"), "formal page paints via shared module");
assert(runtime.includes("waitYearProgressDownloadFonts"), "formal download waits for fonts");
assert(runtime.includes("canvasToPngBlob"), "formal download uses toBlob helper");
assert(runtime.includes("bindDownloadButton"), "formal page binds Download");
assert(runtime.includes("buildYearProgressShareUrl"), "Share helper remains");
assert(!runtime.includes("html2canvas"), "formal download is not a DOM screenshot");
assert(runtime.includes("[data-ypv2-download-button]"), "download handler binds the Download button");
assert(runtime.includes("syncRootMesh(root"), "download restores live mesh after shared-field paint");
assert(
	runtime.includes('import("../lib/yearProgressDownloadImage")'),
	"Download Image is loaded only when downloading",
);
assert(
	!runtime.includes('from "../lib/yearProgressDownloadImage"'),
	"Download Image is not a static first-screen import",
);

assert(astro.includes("data-ypv2-share-button"), "Share button remains");
assert(astro.includes("data-ypv2-download-button"), "Download button is present");
assert(
	astro.indexOf("data-ypv2-share-button") < astro.indexOf("data-ypv2-download-button"),
	"button order is Share then Download",
);
assert(astro.includes("{m.share}"), "Share label uses i18n");
assert(astro.includes("{m.download}"), "Download label uses i18n");
assert(
	astro.includes("border border-white/10 bg-white/5") &&
		astro.includes("data-ypv2-download-button"),
	"Download uses the wireframe utility shell",
);

assert(lab.includes("paintYearProgressDownloadImage"), "Preview F Refined uses shared paint");
assert(lab.includes('glass === "fr"'), "Preview still routes F Refined to shared paint");
assert(lab.includes("E Local Frost") || lab.includes('"e"'), "Preview keeps research glass E");
assert(lab.includes("paintHighlightGlass"), "Preview keeps F Original research glass");
assert(lab.includes("paintEdgeGlass"), "Preview keeps G Edge research glass");
assert(!lab.includes("1 days passed"), "Preview no longer hardcodes plural-only EN days");

assert(previewPage.includes('robots="noindex, nofollow"'), "Download Preview stays noindex");
assert(previewPage.includes("data-yp-di-glass"), "A–G research controls remain on Preview");

assert(enI18n.includes('download: "Download"'), "EN Download label");
assert(enI18n.includes('downloadFailed: "Download failed"'), "EN download failed copy");
assert(zhI18n.includes('download: "下載"'), "ZH Download label");
assert(zhI18n.includes('downloadFailed: "下載失敗"'), "ZH download failed copy");
assert(!enI18n.includes("alert("), "EN i18n does not add alert copy");

console.log(`Results: ${passed} passed, ${failed} failed`);

if (failed > 0) {
	process.exitCode = 1;
}
