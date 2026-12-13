/**
 * Year Progress 首屏 boot：先顯示正確主結果，再載入 Mesh／Share／Download。
 * 不靜態引入 Canvas、Mesh field 或 Download Image。
 */
import { revealYearProgressResult } from "../lib/yearProgressResultRender";

function bootYearProgressResults(): void {
	document.querySelectorAll<HTMLElement>("[data-year-progress-v2]").forEach((root) => {
		revealYearProgressResult(root);
	});
}

function loadYearProgressRuntime(): void {
	void import("./year-progress");
}

function startYearProgressBoot(): void {
	bootYearProgressResults();
	loadYearProgressRuntime();
}

if (typeof document !== "undefined") {
	if (document.readyState === "loading") {
		document.addEventListener("DOMContentLoaded", startYearProgressBoot, { once: true });
	} else {
		startYearProgressBoot();
	}
}
