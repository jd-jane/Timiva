/**
 * Year Progress Download Image — 與 Canvas 無關的尺寸、文案與檔名。
 * 供正式繪製模組與 Node validators 共用。
 */

export const YEAR_PROGRESS_DOWNLOAD_WIDTH = 1080;
export const YEAR_PROGRESS_DOWNLOAD_HEIGHT = 1350;
export const YEAR_PROGRESS_DOWNLOAD_MARGIN = 72;
export const YEAR_PROGRESS_DOWNLOAD_RADIUS = 56;
export const YEAR_PROGRESS_DOWNLOAD_PAD = 52;

export type YearProgressDownloadLocale = "en" | "zh";

export type YearProgressDownloadPanelRect = {
	x: number;
	y: number;
	w: number;
	h: number;
};

export function yearProgressDownloadPanelRect(): YearProgressDownloadPanelRect {
	return {
		x: YEAR_PROGRESS_DOWNLOAD_MARGIN,
		y: YEAR_PROGRESS_DOWNLOAD_MARGIN,
		w: YEAR_PROGRESS_DOWNLOAD_WIDTH - YEAR_PROGRESS_DOWNLOAD_MARGIN * 2,
		h: YEAR_PROGRESS_DOWNLOAD_HEIGHT - YEAR_PROGRESS_DOWNLOAD_MARGIN * 2,
	};
}

export function formatYearProgressDownloadDate(date: Date): string {
	const month = String(date.getMonth() + 1).padStart(2, "0");
	const day = String(date.getDate()).padStart(2, "0");
	return `${date.getFullYear()}/${month}/${day}`;
}

function englishDayUnit(count: number): string {
	return count === 1 ? "day" : "days";
}

export function formatYearProgressDownloadDays(
	locale: YearProgressDownloadLocale,
	passed: number,
	remaining: number,
): string {
	if (locale === "zh") {
		return `已過 ${passed} 天 / 剩餘 ${remaining} 天`;
	}
	return `${passed} ${englishDayUnit(passed)} passed / ${remaining} ${englishDayUnit(remaining)} remaining`;
}

/** 連續年度進度（0–1），不跟顯示百分比取整。 */
export function yearProgressElapsedRatio(date: Date): number {
	const year = date.getFullYear();
	const start = new Date(year, 0, 1).getTime();
	const end = new Date(year + 1, 0, 1).getTime();
	return Math.min(1, Math.max(0, (date.getTime() - start) / (end - start)));
}

export function buildYearProgressDownloadFilename(date: Date): string {
	const month = String(date.getMonth() + 1).padStart(2, "0");
	const day = String(date.getDate()).padStart(2, "0");
	return `timiva-year-progress-${date.getFullYear()}-${month}-${day}.png`;
}
