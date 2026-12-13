/**
 * Year Progress 2.0 — 正式 Download Image 繪製。
 * 1080×1350 PNG；靜態 Mesh＋F Refined Highlight Glass。
 * Preview 與正式頁必須走同一份核心，不截取 Flow 幀。
 */
import { calculateYearProgress } from "./yearProgressMath";
import {
	FIELD_MAX_PIXELS,
	FIELD_MIN_SIDE,
	FIELD_TARGET_SHORT_DESKTOP,
} from "./yearProgressMeshCompose";
import {
	applyMeshFlow,
	prepareYearMesh,
	samplePreparedMesh,
	setWinterMeshVariant,
	setWinterSpringSpatialMode,
	yearMeshProgress,
} from "./yearProgressMeshField";
import {
	YEAR_PROGRESS_DOWNLOAD_HEIGHT,
	YEAR_PROGRESS_DOWNLOAD_MARGIN,
	YEAR_PROGRESS_DOWNLOAD_PAD,
	YEAR_PROGRESS_DOWNLOAD_RADIUS,
	YEAR_PROGRESS_DOWNLOAD_WIDTH,
	formatYearProgressDownloadDate,
	formatYearProgressDownloadDays,
	yearProgressDownloadPanelRect,
	yearProgressElapsedRatio,
	type YearProgressDownloadLocale,
} from "./yearProgressDownloadMeta";

export {
	YEAR_PROGRESS_DOWNLOAD_HEIGHT,
	YEAR_PROGRESS_DOWNLOAD_MARGIN,
	YEAR_PROGRESS_DOWNLOAD_PAD,
	YEAR_PROGRESS_DOWNLOAD_RADIUS,
	YEAR_PROGRESS_DOWNLOAD_WIDTH,
	buildYearProgressDownloadFilename,
	formatYearProgressDownloadDate,
	formatYearProgressDownloadDays,
	yearProgressDownloadPanelRect,
	yearProgressElapsedRatio,
	type YearProgressDownloadLocale,
} from "./yearProgressDownloadMeta";

const TEXT = "rgb(248 250 252)";
const FONT =
	'"Manrope", -apple-system, BlinkMacSystemFont, "PingFang TC", "Noto Sans TC", sans-serif';

const GLASS_A_BLUR = 18;
const GLASS_A_FILL = "rgba(255, 255, 255, 0.06)";
const F_REFINED_STROKE = "rgba(255, 255, 255, 0.4)";

const FONT_SPECS = [
	`400 23px "Manrope"`,
	`500 23px "Manrope"`,
	`500 30px "Manrope"`,
	`400 64px "Manrope"`,
	`400 236px "Manrope"`,
] as const;

const FONT_WAIT_MS = 8000;

const fieldCanvas = createScratchCanvas();
const blurSource = createScratchCanvas();
const blurDest = createScratchCanvas();

function createScratchCanvas(): HTMLCanvasElement {
	if (typeof document === "undefined") {
		return { width: 0, height: 0 } as HTMLCanvasElement;
	}
	return document.createElement("canvas");
}

export async function waitYearProgressDownloadFonts(): Promise<boolean> {
	if (typeof document === "undefined" || !document.fonts) return false;

	try {
		await Promise.race([
			document.fonts.ready,
			new Promise<never>((_, reject) => {
				window.setTimeout(() => reject(new Error("font-timeout")), FONT_WAIT_MS);
			}),
		]);
		await Promise.all(FONT_SPECS.map((spec) => document.fonts.load(spec)));
		return FONT_SPECS.every((spec) => document.fonts.check(spec));
	} catch {
		return false;
	}
}

function resolveFieldSize(width: number, height: number): { fieldW: number; fieldH: number } {
	const short = Math.min(width, height);
	const scale = FIELD_TARGET_SHORT_DESKTOP / short;
	let fieldW = Math.max(FIELD_MIN_SIDE, Math.round(width * scale));
	let fieldH = Math.max(FIELD_MIN_SIDE, Math.round(height * scale));
	const pixels = fieldW * fieldH;
	if (pixels > FIELD_MAX_PIXELS) {
		const shrink = Math.sqrt(FIELD_MAX_PIXELS / pixels);
		fieldW = Math.max(48, Math.round(fieldW * shrink));
		fieldH = Math.max(48, Math.round(fieldH * shrink));
	}
	return { fieldW, fieldH };
}

function roundRect(
	ctx: CanvasRenderingContext2D,
	x: number,
	y: number,
	w: number,
	h: number,
	r: number,
): void {
	ctx.beginPath();
	ctx.roundRect(x, y, w, h, r);
}

function fillTracked(
	ctx: CanvasRenderingContext2D,
	text: string,
	x: number,
	y: number,
	tracking: number,
): void {
	let cursor = x;
	for (const char of text) {
		ctx.fillText(char, cursor, y);
		cursor += ctx.measureText(char).width + tracking;
	}
}

function blurCanvasPatch(
	source: HTMLCanvasElement,
	x: number,
	y: number,
	w: number,
	h: number,
	blurPx: number,
): { sx: number; sy: number } | null {
	const pad = Math.ceil(blurPx * 2);
	const sx = Math.max(0, x - pad);
	const sy = Math.max(0, y - pad);
	const sw = Math.min(source.width - sx, w + pad * 2);
	const sh = Math.min(source.height - sy, h + pad * 2);
	blurSource.width = sw;
	blurSource.height = sh;
	blurDest.width = sw;
	blurDest.height = sh;
	const srcCtx = blurSource.getContext("2d", { alpha: false });
	const destCtx = blurDest.getContext("2d", { alpha: false });
	if (!srcCtx || !destCtx) return null;
	srcCtx.drawImage(source, sx, sy, sw, sh, 0, 0, sw, sh);
	destCtx.filter = `blur(${blurPx}px)`;
	destCtx.drawImage(blurSource, 0, 0);
	destCtx.filter = "none";
	return { sx, sy };
}

export function paintYearProgressDownloadMesh(
	ctx: CanvasRenderingContext2D,
	date: Date,
): void {
	setWinterMeshVariant("wrb");
	setWinterSpringSpatialMode("b21");
	prepareYearMesh(yearMeshProgress(date));
	applyMeshFlow(0, 0, "directional");

	const { fieldW, fieldH } = resolveFieldSize(
		YEAR_PROGRESS_DOWNLOAD_WIDTH,
		YEAR_PROGRESS_DOWNLOAD_HEIGHT,
	);
	fieldCanvas.width = fieldW;
	fieldCanvas.height = fieldH;
	const fieldCtx = fieldCanvas.getContext("2d", { alpha: false });
	if (!fieldCtx) return;

	const image = fieldCtx.createImageData(fieldW, fieldH);
	const { data } = image;
	const wMinus = Math.max(1, fieldW - 1);
	const hMinus = Math.max(1, fieldH - 1);

	for (let y = 0; y < fieldH; y += 1) {
		const v = y / hMinus;
		for (let x = 0; x < fieldW; x += 1) {
			const rgb = samplePreparedMesh(x / wMinus, v);
			const i = (y * fieldW + x) * 4;
			data[i] = rgb[0];
			data[i + 1] = rgb[1];
			data[i + 2] = rgb[2];
			data[i + 3] = 255;
		}
	}

	fieldCtx.putImageData(image, 0, 0);
	ctx.imageSmoothingEnabled = true;
	ctx.imageSmoothingQuality = "high";
	ctx.drawImage(
		fieldCanvas,
		0,
		0,
		YEAR_PROGRESS_DOWNLOAD_WIDTH,
		YEAR_PROGRESS_DOWNLOAD_HEIGHT,
	);
}

function paintFRefinedGlass(ctx: CanvasRenderingContext2D): void {
	const { x, y, w, h } = yearProgressDownloadPanelRect();
	const origin = blurCanvasPatch(ctx.canvas, x, y, w, h, GLASS_A_BLUR);
	if (!origin) return;

	ctx.save();
	roundRect(ctx, x, y, w, h, YEAR_PROGRESS_DOWNLOAD_RADIUS);
	ctx.clip();
	ctx.drawImage(blurDest, origin.sx, origin.sy);
	ctx.fillStyle = GLASS_A_FILL;
	ctx.fill();

	const sheen = ctx.createRadialGradient(
		x + w * 0.2,
		y + h * 0.1,
		0,
		x + w * 0.2,
		y + h * 0.1,
		Math.hypot(w, h) * 0.58,
	);
	sheen.addColorStop(0, "rgba(255, 255, 255, 0.13)");
	sheen.addColorStop(0.32, "rgba(255, 255, 255, 0.048)");
	sheen.addColorStop(0.62, "rgba(255, 255, 255, 0.01)");
	sheen.addColorStop(1, "rgba(255, 255, 255, 0)");
	ctx.fillStyle = sheen;
	ctx.fillRect(x, y, w, h);

	const band = ctx.createLinearGradient(x + w * 0.04, y, x + w * 0.72, y + h * 0.52);
	band.addColorStop(0, "rgba(255, 255, 255, 0)");
	band.addColorStop(0.18, "rgba(255, 255, 255, 0.045)");
	band.addColorStop(0.32, "rgba(255, 255, 255, 0.085)");
	band.addColorStop(0.48, "rgba(255, 255, 255, 0.018)");
	band.addColorStop(0.7, "rgba(255, 255, 255, 0)");
	band.addColorStop(1, "rgba(255, 255, 255, 0)");
	ctx.fillStyle = band;
	ctx.fillRect(x, y, w, h);

	const lip = ctx.createLinearGradient(x, y, x, y + 40);
	lip.addColorStop(0, "rgba(255, 255, 255, 0.105)");
	lip.addColorStop(0.4, "rgba(255, 255, 255, 0.028)");
	lip.addColorStop(1, "rgba(255, 255, 255, 0)");
	ctx.fillStyle = lip;
	ctx.fillRect(x, y, w, 40);
	ctx.restore();

	ctx.save();
	roundRect(ctx, x, y, w, h, YEAR_PROGRESS_DOWNLOAD_RADIUS);
	ctx.strokeStyle = F_REFINED_STROKE;
	ctx.lineWidth = 1;
	ctx.stroke();
	ctx.restore();
}

export function paintYearProgressDownloadCopy(
	ctx: CanvasRenderingContext2D,
	date: Date,
	locale: YearProgressDownloadLocale,
): void {
	const snap = calculateYearProgress(date);
	const left = YEAR_PROGRESS_DOWNLOAD_MARGIN + YEAR_PROGRESS_DOWNLOAD_PAD;
	const right = YEAR_PROGRESS_DOWNLOAD_WIDTH - YEAR_PROGRESS_DOWNLOAD_MARGIN - YEAR_PROGRESS_DOWNLOAD_PAD;
	const top = YEAR_PROGRESS_DOWNLOAD_MARGIN + YEAR_PROGRESS_DOWNLOAD_PAD;
	const lineY = YEAR_PROGRESS_DOWNLOAD_HEIGHT - YEAR_PROGRESS_DOWNLOAD_MARGIN - YEAR_PROGRESS_DOWNLOAD_PAD;
	const percentBaseline = lineY - 56;
	const dateBaseline = lineY - 90;
	const daysBaseline = lineY - 56;

	ctx.fillStyle = "rgba(248, 250, 252, 0.72)";
	ctx.font = `500 23px ${FONT}`;
	ctx.textAlign = "left";
	ctx.textBaseline = "top";
	fillTracked(ctx, "TIMIVA", left, top + 4, 3.2);

	ctx.fillStyle = TEXT;
	ctx.textAlign = "right";
	ctx.textBaseline = "alphabetic";
	const value = String(snap.percent);
	ctx.font = `400 64px ${FONT}`;
	const symbolW = ctx.measureText("%").width;
	ctx.font = `400 236px ${FONT}`;
	const valueW = ctx.measureText(value).width;
	ctx.fillText(value, right - symbolW - 10, percentBaseline);
	ctx.fillStyle = "rgba(248, 250, 252, 0.88)";
	ctx.font = `400 64px ${FONT}`;
	ctx.fillText("%", right, percentBaseline - 18);

	ctx.fillStyle = TEXT;
	ctx.font = `500 30px ${FONT}`;
	ctx.textAlign = "left";
	ctx.fillText(formatYearProgressDownloadDate(date), left, dateBaseline);

	ctx.fillStyle = "rgba(248, 250, 252, 0.7)";
	const days = formatYearProgressDownloadDays(locale, snap.daysPassed, snap.daysRemaining);
	const maxDaysW = right - valueW - symbolW - 48 - left;
	let daysFont = 23;
	ctx.font = `400 ${daysFont}px ${FONT}`;
	while (daysFont > 20 && ctx.measureText(days).width > maxDaysW) {
		daysFont -= 0.5;
		ctx.font = `400 ${daysFont}px ${FONT}`;
	}
	ctx.fillText(days, left, daysBaseline);

	const ratio = yearProgressElapsedRatio(date);
	const lineW = right - left;
	ctx.strokeStyle = "rgba(248, 250, 252, 0.2)";
	ctx.lineWidth = 2;
	ctx.lineCap = "round";
	ctx.beginPath();
	ctx.moveTo(left, lineY);
	ctx.lineTo(right, lineY);
	ctx.stroke();
	if (ratio > 0) {
		ctx.strokeStyle = "rgba(248, 250, 252, 0.92)";
		ctx.beginPath();
		ctx.moveTo(left, lineY);
		ctx.lineTo(left + lineW * ratio, lineY);
		ctx.stroke();
	}
}

export function paintYearProgressDownloadImage(
	canvas: HTMLCanvasElement,
	date: Date,
	locale: YearProgressDownloadLocale,
): boolean {
	const ctx = canvas.getContext("2d", { alpha: false });
	if (!ctx) return false;
	canvas.width = YEAR_PROGRESS_DOWNLOAD_WIDTH;
	canvas.height = YEAR_PROGRESS_DOWNLOAD_HEIGHT;
	paintYearProgressDownloadMesh(ctx, date);
	paintFRefinedGlass(ctx);
	paintYearProgressDownloadCopy(ctx, date, locale);
	return (
		canvas.width === YEAR_PROGRESS_DOWNLOAD_WIDTH &&
		canvas.height === YEAR_PROGRESS_DOWNLOAD_HEIGHT
	);
}

export function canvasToPngBlob(canvas: HTMLCanvasElement): Promise<Blob> {
	return new Promise((resolve, reject) => {
		if (typeof canvas.toBlob !== "function") {
			reject(new Error("toBlob-unsupported"));
			return;
		}
		canvas.toBlob((blob) => {
			if (!blob || blob.size === 0 || blob.type !== "image/png") {
				reject(new Error("png-blob"));
				return;
			}
			resolve(blob);
		}, "image/png");
	});
}

export function triggerPngDownload(blobUrl: string, filename: string): void {
	const anchor = document.createElement("a");
	anchor.href = blobUrl;
	anchor.download = filename;
	anchor.rel = "noopener";
	anchor.style.display = "none";
	document.body.appendChild(anchor);
	anchor.click();
	anchor.remove();
}
