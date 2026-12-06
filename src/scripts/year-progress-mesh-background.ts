/**
 * Year Progress 2.0 — 正式頁靜態季節 Mesh 背景（B1）
 * 沿用 Lab 已驗證的低解析場取樣與高品質放大。amount=0，不開 rAF。
 *
 * 繪圖座標固定在 Canvas／stage 本地空間：
 * v=0＝header-pull 後的首屏頂（穩定 stage 幾何，不是捲動後的 viewport 頂）
 * v=1＝當下視窗高度（innerHeight）。捲動不得改變 destY。
 * 淡出由 CSS mask（H Early Dark）負責；本檔不畫深色 overlay。
 */
import {
	parseHeaderPullCss,
	resolveYearProgressMeshCompose,
	type YearProgressMeshComposeLayout,
} from "../lib/yearProgressMeshCompose";
import {
	applyMeshFlow,
	prepareYearMesh,
	samplePreparedMesh,
	setWinterMeshVariant,
	setWinterSpringSpatialMode,
	yearMeshProgress,
} from "../lib/yearProgressMeshField";

function readStableHeaderPullPx(canvas: HTMLCanvasElement): number {
	const root = canvas.closest("[data-year-progress-v2]");
	if (!(root instanceof HTMLElement)) return 0;
	const raw = getComputedStyle(root).getPropertyValue("--ypv2-page-backdrop-header-pull");
	const rootFontSize = Number.parseFloat(getComputedStyle(document.documentElement).fontSize);
	return parseHeaderPullCss(raw, rootFontSize);
}

export class YearProgressStaticMeshRenderer {
	private canvas: HTMLCanvasElement;
	private ctx: CanvasRenderingContext2D | null;
	private field: HTMLCanvasElement;
	private fieldCtx: CanvasRenderingContext2D | null;
	private fieldW = 0;
	private fieldH = 0;
	private cssW = 1;
	private cssH = 1;
	private composeH = 1;
	private composeOffsetY = 0;
	private dpr = 1;
	private lastDate: Date | null = null;

	constructor(canvas: HTMLCanvasElement) {
		this.canvas = canvas;
		this.ctx = canvas.getContext("2d", { alpha: false });
		this.field = document.createElement("canvas");
		this.fieldCtx = this.field.getContext("2d", { alpha: false });
		setWinterMeshVariant("wrb");
		setWinterSpringSpatialMode("b21");
	}

	isReady(): boolean {
		return Boolean(this.ctx && this.fieldCtx);
	}

	getLastDate(): Date | null {
		return this.lastDate;
	}

	private measureLayout(): YearProgressMeshComposeLayout {
		return resolveYearProgressMeshCompose({
			cssW: Math.max(1, this.canvas.clientWidth),
			cssH: Math.max(1, this.canvas.clientHeight),
			dpr: window.devicePixelRatio || 1,
			viewportHeight: window.innerHeight,
			headerPullPx: readStableHeaderPullPx(this.canvas),
		});
	}

	private applyLayout(layout: YearProgressMeshComposeLayout): void {
		this.cssW = layout.cssW;
		this.cssH = layout.cssH;
		this.dpr = layout.dpr;
		this.composeH = layout.composeH;
		this.composeOffsetY = layout.composeOffsetY;
		this.fieldW = layout.fieldW;
		this.fieldH = layout.fieldH;
		this.canvas.width = layout.canvasWidth;
		this.canvas.height = layout.canvasHeight;
		this.field.width = layout.fieldW;
		this.field.height = layout.fieldH;
	}

	paint(date: Date): "ok" | "skip" | "fail" {
		const ctx = this.ctx;
		const fieldCtx = this.fieldCtx;
		if (!ctx || !fieldCtx) return "fail";

		this.lastDate = date;
		const layout = this.measureLayout();
		if (layout.fieldW < 2 || layout.fieldH < 2) return "skip";

		this.applyLayout(layout);
		applyMeshFlow(0, 0);
		prepareYearMesh(yearMeshProgress(date));

		const image = fieldCtx.createImageData(this.fieldW, this.fieldH);
		const { data } = image;
		const wMinus = Math.max(1, this.fieldW - 1);
		const hMinus = Math.max(1, this.fieldH - 1);

		for (let y = 0; y < this.fieldH; y += 1) {
			const v = y / hMinus;
			for (let x = 0; x < this.fieldW; x += 1) {
				const rgb = samplePreparedMesh(x / wMinus, v);
				const i = (y * this.fieldW + x) * 4;
				data[i] = rgb[0];
				data[i + 1] = rgb[1];
				data[i + 2] = rgb[2];
				data[i + 3] = 255;
			}
		}

		fieldCtx.putImageData(image, 0, 0);
		ctx.imageSmoothingEnabled = true;
		ctx.imageSmoothingQuality = "high";

		const { destY, destH, destW } = layout;

		if (destY > 0) {
			ctx.drawImage(this.field, 0, 0, this.fieldW, 1, 0, 0, destW, destY);
		}
		ctx.drawImage(this.field, 0, destY, destW, destH);
		const belowY = destY + destH;
		if (belowY < this.canvas.height) {
			const restH = this.canvas.height - belowY;
			ctx.drawImage(
				this.field,
				0,
				this.fieldH - 1,
				this.fieldW,
				1,
				0,
				belowY,
				destW,
				restH,
			);
		}
		return "ok";
	}
}
