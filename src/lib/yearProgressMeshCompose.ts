/**
 * Year Progress 2.0 — 正式靜態 Mesh 的 Canvas 本地構圖。
 * 不接收 scrollY／viewport top；同一尺寸與 DPR 必須得到同一 destY。
 */

/** 與 Lab BATCH1_TEXTURE 相同的場解析度，不改配色或插值。 */
export const FIELD_TARGET_SHORT_DESKTOP = 112;
export const FIELD_TARGET_SHORT_MOBILE = 92;
export const FIELD_MAX_PIXELS = 24000;
export const FIELD_MIN_SIDE = 56;

export type YearProgressMeshComposeInput = {
	cssW: number;
	cssH: number;
	dpr: number;
	/** 首屏構圖高度。只用視窗高度，不用捲動位移。 */
	viewportHeight: number;
	/** 穩定的 Canvas 本地 Y 偏移，來自 stage CSS header-pull。 */
	headerPullPx: number;
};

export type YearProgressMeshComposeLayout = {
	cssW: number;
	cssH: number;
	dpr: number;
	composeH: number;
	composeOffsetY: number;
	canvasWidth: number;
	canvasHeight: number;
	destY: number;
	destH: number;
	destW: number;
	fieldW: number;
	fieldH: number;
};

/** 把 CSS header-pull（rem／px）轉成穩定像素，供 Canvas 本地 destY 使用。 */
export function parseHeaderPullCss(raw: string, rootFontSizePx: number): number {
	const trimmed = raw.trim();
	const value = Number.parseFloat(trimmed);
	if (!Number.isFinite(value) || value < 0) return 0;
	if (trimmed.endsWith("rem")) {
		const font =
			Number.isFinite(rootFontSizePx) && rootFontSizePx > 0 ? rootFontSizePx : 16;
		return Math.round(value * font);
	}
	return Math.round(value);
}

export function resolveYearProgressMeshCompose(
	input: YearProgressMeshComposeInput,
): YearProgressMeshComposeLayout {
	const cssW = Math.max(1, Math.round(input.cssW));
	const cssH = Math.max(1, Math.round(input.cssH));
	const dpr = Math.min(Math.max(input.dpr, 0.01), 2);
	const canvasWidth = Math.max(1, Math.round(cssW * dpr));
	const canvasHeight = Math.max(1, Math.round(cssH * dpr));
	const composeH = Math.max(1, Math.round(input.viewportHeight));
	const composeOffsetY = Math.max(0, Math.round(input.headerPullPx));

	const destY = Math.min(canvasHeight, Math.round(composeOffsetY * dpr));
	const destH = Math.max(1, Math.min(Math.round(composeH * dpr), canvasHeight - destY));
	const destW = canvasWidth;

	const short = Math.min(cssW, composeH);
	const targetShort = cssW >= 900 ? FIELD_TARGET_SHORT_DESKTOP : FIELD_TARGET_SHORT_MOBILE;
	const scale = targetShort / short;
	let fieldW = Math.max(FIELD_MIN_SIDE, Math.round(cssW * scale));
	let fieldH = Math.max(FIELD_MIN_SIDE, Math.round(composeH * scale));
	const pixels = fieldW * fieldH;
	if (pixels > FIELD_MAX_PIXELS) {
		const shrink = Math.sqrt(FIELD_MAX_PIXELS / pixels);
		fieldW = Math.max(48, Math.round(fieldW * shrink));
		fieldH = Math.max(48, Math.round(fieldH * shrink));
	}

	return {
		cssW,
		cssH,
		dpr,
		composeH,
		composeOffsetY,
		canvasWidth,
		canvasHeight,
		destY,
		destH,
		destW,
		fieldW,
		fieldH,
	};
}
