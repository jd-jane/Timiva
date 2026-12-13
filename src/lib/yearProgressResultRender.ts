/**
 * Year Progress 首屏結果 hydration。
 * 只填正確當地日期數字並解除 is-pending，不碰 Canvas／Mesh／Download。
 */
import { calculateYearProgress } from "./yearProgressMath";
import {
	getYearProgressMonthlyNote,
	resolveYearProgressNotes,
	type YearProgressMonthlyNotesRegistry,
} from "./yearProgressMonthlyNotes";

type YearProgressLocale = "en" | "zh";

type YearProgressClientI18n = {
	locale: YearProgressLocale;
	yearHeadlineTemplate: string;
	daysPassedTemplate: string;
	daysRemainingTemplate: string;
	noteFallback: string;
};

function fillTemplate(template: string, values: Record<string, string | number>): string {
	return template.replace(/\{(\w+)\}/g, (_, key: string) => {
		const value = values[key];
		return value === undefined ? "" : String(value);
	});
}

function parseClientI18n(root: HTMLElement): YearProgressClientI18n | null {
	const raw = root.dataset.ypv2ClientI18n;
	if (!raw) return null;

	try {
		return JSON.parse(raw) as YearProgressClientI18n;
	} catch {
		return null;
	}
}

function parseMonthlyNotesRegistry(root: HTMLElement): YearProgressMonthlyNotesRegistry {
	const raw = root.dataset.ypv2MonthlyNotes;
	if (!raw) return {};

	try {
		const parsed = JSON.parse(raw) as YearProgressMonthlyNotesRegistry;
		return parsed && typeof parsed === "object" ? parsed : {};
	} catch {
		return {};
	}
}

function updateSegmentFills(root: HTMLElement, fills: number[]): void {
	const segments = root.querySelectorAll<HTMLElement>("[data-ypv2-segment-fill]");

	segments.forEach((fillEl, index) => {
		const fill = fills[index];
		if (typeof fill !== "number" || !Number.isFinite(fill)) return;

		fillEl.classList.remove("ypv2-segment-fill--full", "ypv2-segment-fill--partial");
		fillEl.style.setProperty("--ypv2-segment-fill", String(Math.min(1, Math.max(0, fill))));
	});
}

/** 寫入正確當地結果並顯示。不啟動 Mesh。 */
export function revealYearProgressResult(root: HTMLElement, now = new Date()): boolean {
	const i18n = parseClientI18n(root);
	if (!i18n) return false;

	const snapshot = calculateYearProgress(now);
	const registry = parseMonthlyNotesRegistry(root);
	const locale: YearProgressLocale = i18n.locale === "zh" ? "zh" : "en";
	const yearNotes = resolveYearProgressNotes(registry, snapshot.year, locale);

	const yearHeadline = root.querySelector<HTMLElement>("[data-ypv2-year-headline]");
	const percentValue = root.querySelector<HTMLElement>("[data-ypv2-percent-value]");
	const daysPassed = root.querySelector<HTMLElement>("[data-ypv2-days-passed]");
	const daysRemaining = root.querySelector<HTMLElement>("[data-ypv2-days-remaining]");
	const monthlyNote = root.querySelector<HTMLElement>("[data-ypv2-note]");

	if (yearHeadline) {
		yearHeadline.textContent = fillTemplate(i18n.yearHeadlineTemplate, {
			year: snapshot.year,
		});
	}

	if (percentValue) {
		percentValue.textContent = String(snapshot.percent);
	}

	if (daysPassed) {
		daysPassed.textContent = fillTemplate(i18n.daysPassedTemplate, {
			count: snapshot.daysPassed,
		});
	}

	if (daysRemaining) {
		daysRemaining.textContent = fillTemplate(i18n.daysRemainingTemplate, {
			count: snapshot.daysRemaining,
		});
	}

	if (monthlyNote) {
		monthlyNote.textContent = getYearProgressMonthlyNote(
			yearNotes,
			snapshot.monthIndex,
			i18n.noteFallback,
		);
	}

	if (snapshot.segmentFills.length === 12) {
		updateSegmentFills(root, snapshot.segmentFills);
	}

	const resultStage = root.querySelector<HTMLElement>("[data-ypv2-result-stage]");
	if (resultStage) {
		resultStage.classList.remove("is-pending");
		resultStage.setAttribute("aria-busy", "false");
	}

	root.dataset.ypv2Hydrated = "true";
	return true;
}
