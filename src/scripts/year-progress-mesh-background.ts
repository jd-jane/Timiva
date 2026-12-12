/**
 * Year Progress 2.0 — 正式頁季節 Mesh 背景（B1 靜態＋B2 Flow Subtle）
 * 沿用 Lab 已驗證的低解析場取樣與高品質放大。
 * Flow 演算法只呼叫 yearProgressMeshField.applyMeshFlow，不另寫位移。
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
	type MeshFlowKind,
} from "../lib/yearProgressMeshField";

export type YearProgressMeshFlowPaint = {
	timeSec: number;
	amount: number;
	kind: MeshFlowKind;
};

function readStableHeaderPullPx(canvas: HTMLCanvasElement): number {
	const root = canvas.closest("[data-year-progress-v2]");
	if (!(root instanceof HTMLElement)) return 0;
	const raw = getComputedStyle(root).getPropertyValue("--ypv2-page-backdrop-header-pull");
	const rootFontSize = Number.parseFloat(getComputedStyle(document.documentElement).fontSize);
	return parseHeaderPullCss(raw, rootFontSize);
}

function layoutKeyOf(layout: YearProgressMeshComposeLayout): string {
	return [
		layout.canvasWidth,
		layout.canvasHeight,
		layout.fieldW,
		layout.fieldH,
		layout.destY,
		layout.destH,
		layout.destW,
		layout.dpr,
	].join(":");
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
	private lastLayout: YearProgressMeshComposeLayout | null = null;
	private lastLayoutKey = "";
	private lastSampleMs = 0;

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

	getLastSampleMs(): number {
		return this.lastSampleMs;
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

	/** 尺寸未變時不重設 canvas.width，避免每一幀清空畫面。 */
	private ensureLayout(): YearProgressMeshComposeLayout | null {
		const layout = this.measureLayout();
		if (layout.fieldW < 2 || layout.fieldH < 2) return null;
		const key = layoutKeyOf(layout);
		if (key !== this.lastLayoutKey) {
			this.applyLayout(layout);
			this.lastLayoutKey = key;
		}
		this.lastLayout = layout;
		return layout;
	}

	paint(date: Date, flow?: YearProgressMeshFlowPaint): "ok" | "skip" | "fail" {
		const ctx = this.ctx;
		const fieldCtx = this.fieldCtx;
		if (!ctx || !fieldCtx) return "fail";

		this.lastDate = date;
		const layout = this.ensureLayout();
		if (!layout) return "skip";

		const timeSec = flow?.timeSec ?? 0;
		const amount = flow?.amount ?? 0;
		const kind: MeshFlowKind = flow?.kind ?? "directional";

		prepareYearMesh(yearMeshProgress(date));
		applyMeshFlow(timeSec, amount, kind);

		const image = fieldCtx.createImageData(this.fieldW, this.fieldH);
		const { data } = image;
		const wMinus = Math.max(1, this.fieldW - 1);
		const hMinus = Math.max(1, this.fieldH - 1);
		const sampleStart = performance.now();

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

		this.lastSampleMs = performance.now() - sampleStart;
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
