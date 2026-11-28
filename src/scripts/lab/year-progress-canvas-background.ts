/**
 * Year Progress 2.0 — Canvas 多層背景系統（preview Lab only · Batch 16）
 * Mode A 為固定色彩基準。Mode E 全年循環日期插值，可疊 Batch 12／13 動態。
 * 四季 Anchor 凍結。春夏段沿用 Batch 11。
 */

import {
	applyMeshFlow,
	prepareYearMesh,
	samplePreparedMesh,
	type MeshAnchorId,
	type MeshFlowKind,
	type YearMeshProgress,
} from "./year-progress-canvas-mesh-field";

export type Rgb = readonly [number, number, number];
export type SeasonId = "spring" | "summer";
export type FieldLayer = "base" | "mist" | "veil";
export type TextureMode = "pure" | "warp" | "grain" | "smooth" | "mesh";
type WarpKind = "none" | "legacy" | "smooth";

export type FieldNode = {
	x: number;
	y: number;
	rx: number;
	ry: number;
	color: Rgb;
	weight: number;
	warp: number;
	breathe: number;
	phase: number;
	layer: FieldLayer;
};

export type SeasonAnchor = {
	id: SeasonId;
	label: string;
	dateLabel: string;
	isoDate: string;
	percent: number;
	passed: number;
	remaining: number;
	partialMonth: number;
	fullMonths: number;
	fill: Rgb;
	well: {
		x: number;
		y: number;
		rx: number;
		ry: number;
		color: Rgb;
		amount: number;
	};
	nodes: FieldNode[];
	grain: number;
	warpScale: number;
	veilMix: number;
};

export type CanvasSeasonRendererOptions = {
	canvas: HTMLCanvasElement;
	reducedMotion?: boolean;
};

function hsl(h: number, s: number, l: number): Rgb {
	const sl = s / 100;
	const ll = l / 100;
	const a = sl * Math.min(ll, 1 - ll);
	const f = (n: number) => {
		const k = (n + h / 30) % 12;
		return Math.round(255 * (ll - a * Math.max(Math.min(k - 3, 9 - k, 1), -1)));
	};
	return [f(0), f(8), f(4)];
}

function hash2(x: number, y: number): number {
	const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
	return n - Math.floor(n);
}

function fade(t: number): number {
	return t * t * (3 - 2 * t);
}

function valueNoise(x: number, y: number): number {
	const xi = Math.floor(x);
	const yi = Math.floor(y);
	const xf = x - xi;
	const yf = y - yi;
	const u = fade(xf);
	const v = fade(yf);
	const n00 = hash2(xi, yi);
	const n10 = hash2(xi + 1, yi);
	const n01 = hash2(xi, yi + 1);
	const n11 = hash2(xi + 1, yi + 1);
	const nx0 = n00 + (n10 - n00) * u;
	const nx1 = n01 + (n11 - n01) * u;
	return nx0 + (nx1 - nx0) * v;
}

function fbm(x: number, y: number): number {
	let amp = 0.5;
	let freq = 1;
	let sum = 0;
	let norm = 0;
	for (let i = 0; i < 3; i += 1) {
		sum += amp * valueNoise(x * freq, y * freq);
		norm += amp;
		amp *= 0.5;
		freq *= 2.03;
	}
	return sum / norm;
}

function nodeAt(
	nodes: FieldNode[],
	layer: FieldLayer,
	x: number,
	y: number,
	rx: number,
	ry: number,
	color: Rgb,
	weight: number,
	extra: Partial<Pick<FieldNode, "warp" | "breathe" | "phase">> = {},
): void {
	nodes.push({
		x,
		y,
		rx,
		ry,
		color,
		weight,
		warp: extra.warp ?? 0.08,
		breathe: extra.breathe ?? 0.014,
		phase: extra.phase ?? nodes.length * 1.37,
		layer,
	});
}

function buildSpringAnchor(): SeasonAnchor {
	const nodes: FieldNode[] = [];

	/* 主色底層：區域疊色，不用大範圍加權平均把畫面洗成單綠 */
	nodeAt(nodes, "base", 0.48, 0.5, 0.26, 0.22, hsl(86, 44, 36), 0.9, { phase: 0.2, breathe: 0.008 });
	nodeAt(nodes, "base", 0.3, 0.42, 0.28, 0.3, hsl(70, 56, 48), 0.78, { phase: 1.1, breathe: 0.01 });
	nodeAt(nodes, "base", 0.58, 0.7, 0.3, 0.24, hsl(98, 34, 38), 0.62, { phase: 2.4, breathe: 0.009 });
	nodeAt(nodes, "base", 0.66, 0.4, 0.24, 0.22, hsl(76, 46, 50), 0.5, { phase: 3.6 });

	/* 輔助色雲霧：色核夠清楚，可滲入中段，邊界交給 warp 揉開 */
	nodeAt(nodes, "mist", 0.3, 0.3, 0.24, 0.22, hsl(48, 82, 64), 1.45, { phase: 0.7, warp: 0.14 });
	nodeAt(nodes, "mist", 0.6, 0.26, 0.22, 0.2, hsl(20, 74, 66), 1.32, { phase: 1.8, warp: 0.13 });
	nodeAt(nodes, "mist", 0.48, 0.04, 0.46, 0.16, hsl(42, 52, 96), 0.82, { phase: 2.9, breathe: 0.006 });
	nodeAt(nodes, "mist", 0.66, 0.66, 0.22, 0.2, hsl(198, 42, 72), 1.18, { phase: 4.1, warp: 0.12 });
	nodeAt(nodes, "mist", 0.4, 0.56, 0.16, 0.15, hsl(64, 62, 54), 0.95, { phase: 5.2 });

	/* 柔光：很淡的奶白氣層，不洗成灰白霧 */
	nodeAt(nodes, "veil", 0.5, 0.16, 0.48, 0.22, hsl(40, 42, 97), 0.22, { phase: 0.4, breathe: 0.005 });
	nodeAt(nodes, "veil", 0.26, 0.7, 0.24, 0.2, hsl(48, 30, 94), 0.1, { phase: 2.2, breathe: 0.005 });

	return {
		id: "spring",
		label: "春季基準",
		dateLabel: "2026/04/15",
		isoDate: "2026-04-15",
		percent: 28,
		passed: 104,
		remaining: 261,
		fullMonths: 3,
		partialMonth: 50,
		fill: hsl(76, 46, 46),
		well: {
			x: 0.49,
			y: 0.48,
			rx: 0.22,
			ry: 0.18,
			color: hsl(88, 40, 32),
			amount: 0.24,
		},
		nodes,
		grain: 0.12,
		warpScale: 0.09,
		veilMix: 0.14,
	};
}

function buildSummerAnchor(): SeasonAnchor {
	const nodes: FieldNode[] = [];

	/* 主色底層：彈珠汽水／水藍／淺青分區疊，避免平均成同一青 */
	nodeAt(nodes, "base", 0.34, 0.62, 0.32, 0.26, hsl(166, 52, 44), 0.95, { phase: 0.3, breathe: 0.008 });
	nodeAt(nodes, "base", 0.64, 0.32, 0.34, 0.28, hsl(198, 54, 56), 0.92, { phase: 1.4, breathe: 0.01 });
	nodeAt(nodes, "base", 0.5, 0.5, 0.26, 0.22, hsl(184, 40, 40), 0.8, { phase: 2.6, breathe: 0.007 });
	nodeAt(nodes, "base", 0.7, 0.68, 0.28, 0.24, hsl(208, 44, 42), 0.7, { phase: 3.8, breathe: 0.008 });

	/* 輔助色：天空藍、清透水、少量黃與黃綠進入中上段 */
	nodeAt(nodes, "mist", 0.72, 0.26, 0.28, 0.24, hsl(202, 58, 74), 1.28, { phase: 0.8, warp: 0.14 });
	nodeAt(nodes, "mist", 0.3, 0.72, 0.26, 0.22, hsl(160, 56, 58), 1.15, { phase: 1.9, warp: 0.12 });
	nodeAt(nodes, "mist", 0.28, 0.24, 0.18, 0.16, hsl(48, 72, 66), 1.05, { phase: 3.1, warp: 0.1 });
	nodeAt(nodes, "mist", 0.2, 0.48, 0.16, 0.18, hsl(78, 52, 54), 0.92, { phase: 4.4 });
	nodeAt(nodes, "mist", 0.56, 0.58, 0.26, 0.2, hsl(188, 40, 80), 0.78, { phase: 5.5, breathe: 0.006 });

	nodeAt(nodes, "veil", 0.52, 0.14, 0.46, 0.2, hsl(190, 34, 96), 0.18, { phase: 0.5, breathe: 0.005 });
	nodeAt(nodes, "veil", 0.22, 0.38, 0.2, 0.18, hsl(48, 32, 94), 0.08, { phase: 2.7, breathe: 0.005 });

	return {
		id: "summer",
		label: "夏季基準",
		dateLabel: "2026/07/15",
		isoDate: "2026-07-15",
		percent: 53,
		passed: 195,
		remaining: 170,
		fullMonths: 6,
		partialMonth: 48,
		fill: hsl(174, 42, 48),
		well: {
			x: 0.48,
			y: 0.5,
			rx: 0.22,
			ry: 0.18,
			color: hsl(186, 38, 32),
			amount: 0.22,
		},
		nodes,
		grain: 0.11,
		warpScale: 0.1,
		veilMix: 0.12,
	};
}

export const SEASON_ANCHORS: Record<SeasonId, SeasonAnchor> = {
	spring: buildSpringAnchor(),
	summer: buildSummerAnchor(),
};

/** Batch 1 凍結紀錄：色盤與色核見 SEASON_ANCHORS，本輪不得改動 */
export const BATCH1_TEXTURE = {
	fieldTargetShortDesktop: 112,
	fieldTargetShortMobile: 92,
	fieldMaxPixels: 24000,
	fieldMinSide: 56,
	smoothing: "high" as const,
	springWarpScale: 0.09,
	summerWarpScale: 0.1,
	springGrainAlpha: 0.12,
	summerGrainAlpha: 0.11,
	grainTile: 192,
	grainLumRange: 38,
	grainComposite: "soft-light" as const,
	warpFbmOctaves: 3,
	nodeWobbleHash: "hash2(px * 7.4, py * 6.8)",
	timeDefault: 0,
} as const;

/** Mode C 細緻 grain：固定種子、較低對比。非正式最終強度 */
export const FINE_GRAIN = {
	tile: 256,
	lumCenter: 128,
	lumSpan: 12,
	alpha: 0.055,
	composite: "soft-light" as const,
} as const;

/** Mode D：低頻連續變形。1–2 個平滑噪聲尺度，無 hash jitter */
export const SMOOTH_WARP = {
	amp: 0.058,
	freqA: 1.12,
	freqB: 1.86,
	mixB: 0.32,
} as const;

function influence(
	px: number,
	py: number,
	node: FieldNode,
	time: number,
	useLegacyWobble: boolean,
): number {
	const ox = Math.sin(time * 0.21 + node.phase) * node.breathe;
	const oy = Math.cos(time * 0.17 + node.phase * 1.13) * node.breathe * 0.82;
	const wobble = useLegacyWobble
		? (hash2(px * 7.4 + node.phase, py * 6.8) - 0.5) * node.warp
		: 0;
	const dx = (px - (node.x + ox) + wobble) / node.rx;
	const dy = (py - (node.y + oy) - wobble * 0.55) / node.ry;
	const pulse = 1 + Math.sin(time * 0.16 + node.phase * 0.9) * 0.07;
	return Math.exp(-(dx * dx + dy * dy)) * node.weight * pulse;
}

function warpPoint(
	u: number,
	v: number,
	time: number,
	scale: number,
): { x: number; y: number } {
	const n1 = fbm(u * 1.72 + time * 0.045, v * 1.46);
	const n2 = fbm(u * 1.28 + 4.2, v * 1.9 + time * 0.038);
	const u2 = u + (n1 - 0.5) * scale;
	const v2 = v + (n2 - 0.5) * scale;
	const n3 = fbm(u2 * 3.35 + time * 0.03, v2 * 3.05);
	const n4 = fbm(u2 * 2.82, v2 * 3.48 + time * 0.028);
	return {
		x: u2 + (n3 - 0.5) * scale * 0.42,
		y: v2 + (n4 - 0.5) * scale * 0.42,
	};
}

function smoothWarp(u: number, v: number): { x: number; y: number } {
	const { amp, freqA, freqB, mixB } = SMOOTH_WARP;
	const x1 = u * freqA + v * 0.21;
	const y1 = v * 0.94 - u * 0.17;
	const dx1 = valueNoise(x1 + 2.15, y1 + 0.42) - 0.5;
	const dy1 = valueNoise(x1 + 5.61, y1 + 3.28) - 0.5;
	const x2 = u * freqB - v * 0.29;
	const y2 = v * 1.68 + u * 0.24;
	const dx2 = valueNoise(x2 + 8.14, y2 + 1.07) - 0.5;
	const dy2 = valueNoise(x2 + 1.38, y2 + 6.52) - 0.5;
	const mixA = 1 - mixB;
	return {
		x: u + (dx1 * mixA + dx2 * mixB) * amp,
		y: v + (dy1 * mixA + dy2 * mixB) * amp,
	};
}

function mixChannel(from: number, to: number, t: number): number {
	return from + (to - from) * t;
}

const FIELD_POWER = 2.35;
const FILL_BIAS = 0.05;

function samplePixel(
	u: number,
	v: number,
	time: number,
	anchor: SeasonAnchor,
	kind: WarpKind,
): Rgb {
	const warped =
		kind === "legacy"
			? warpPoint(u, v, time, anchor.warpScale)
			: kind === "smooth"
				? smoothWarp(u, v)
				: { x: u, y: v };
	const useLegacyWobble = kind === "legacy";
	let r = anchor.fill[0] * FILL_BIAS;
	let g = anchor.fill[1] * FILL_BIAS;
	let b = anchor.fill[2] * FILL_BIAS;
	let wsum = FILL_BIAS;

	for (const node of anchor.nodes) {
		if (node.layer === "veil") continue;
		const inf = influence(warped.x, warped.y, node, time, useLegacyWobble);
		const boost = node.layer === "mist" ? 1.25 : 1;
		const wgt = (inf + 0.0008) ** FIELD_POWER * boost;
		r += node.color[0] * wgt;
		g += node.color[1] * wgt;
		b += node.color[2] * wgt;
		wsum += wgt;
	}

	r /= wsum;
	g /= wsum;
	b /= wsum;

	for (const node of anchor.nodes) {
		if (node.layer !== "veil") continue;
		const cover =
			(1 - Math.exp(-influence(warped.x, warped.y, node, time, useLegacyWobble))) *
			anchor.veilMix;
		r = mixChannel(r, node.color[0], cover);
		g = mixChannel(g, node.color[1], cover);
		b = mixChannel(b, node.color[2], cover);
	}

	const wellN = fbm(u * 1.35 + 2.4, v * 1.22) - 0.5;
	const wdx = (warped.x - anchor.well.x + wellN * 0.04) / anchor.well.rx;
	const wdy = (warped.y - anchor.well.y) / anchor.well.ry;
	const wellAmt = Math.exp(-(wdx * wdx + wdy * wdy)) * anchor.well.amount;
	r = mixChannel(r, anchor.well.color[0], wellAmt);
	g = mixChannel(g, anchor.well.color[1], wellAmt);
	b = mixChannel(b, anchor.well.color[2], wellAmt);

	return [r, g, b];
}

function makeFineGrain(size: number): HTMLCanvasElement {
	const grain = document.createElement("canvas");
	grain.width = size;
	grain.height = size;
	const ctx = grain.getContext("2d");
	if (!ctx) return grain;
	const image = ctx.createImageData(size, size);
	const { data } = image;
	const { lumCenter, lumSpan } = FINE_GRAIN;
	for (let y = 0; y < size; y += 1) {
		for (let x = 0; x < size; x += 1) {
			const i = (y * size + x) * 4;
			const n = hash2(x + 0.5, y + 0.5);
			const lum = lumCenter + (n - 0.5) * lumSpan;
			data[i] = lum;
			data[i + 1] = lum;
			data[i + 2] = lum;
			data[i + 3] = 255;
		}
	}
	ctx.putImageData(image, 0, 0);
	return grain;
}

export class CanvasSeasonRenderer {
	private canvas: HTMLCanvasElement;
	private ctx: CanvasRenderingContext2D | null;
	private field: HTMLCanvasElement;
	private fieldCtx: CanvasRenderingContext2D | null;
	private grain: HTMLCanvasElement;
	private grainPattern: CanvasPattern | null = null;
	private anchor: SeasonAnchor;
	private mode: TextureMode = "pure";
	private time = 0;
	private reducedMotion = false;
	private fieldW = 0;
	private fieldH = 0;
	private dpr = 1;
	private cssW = 1;
	private cssH = 1;
	private lastSampleMs = 0;
	private meshT = 0;
	private meshAnchor: MeshAnchorId = "mix";
	private yearProgress: YearMeshProgress = {
		from: "spring",
		to: "summer",
		t: 0,
		segment: "spring-summer",
	};
	private meshFlowTime = 0;
	private meshFlowAmount = 0;
	private meshFlowKind: MeshFlowKind = "pulse";

	constructor(options: CanvasSeasonRendererOptions) {
		this.canvas = options.canvas;
		this.ctx = this.canvas.getContext("2d", { alpha: false, desynchronized: true });
		this.field = document.createElement("canvas");
		this.fieldCtx = this.field.getContext("2d", { alpha: false });
		this.grain = makeFineGrain(FINE_GRAIN.tile);
		this.anchor = SEASON_ANCHORS.spring;
		this.reducedMotion = Boolean(options.reducedMotion);
		this.time = 0;
		if (this.ctx) {
			this.grainPattern = this.ctx.createPattern(this.grain, "repeat");
		}
	}

	setSeason(id: SeasonId): void {
		this.anchor = SEASON_ANCHORS[id];
	}

	/** Mode E 日期進度。0＝4/15 Spring Anchor，1＝7/15 Summer Anchor。秋季不走此路徑。 */
	setMeshMix(t: number): void {
		const x = t <= 0 ? 0 : t >= 1 ? 1 : t;
		this.meshT = x;
		this.yearProgress = { from: "spring", to: "summer", t: x, segment: "spring-summer" };
	}

	setYearMesh(progress: YearMeshProgress): void {
		this.yearProgress = progress;
		if (progress.segment === "spring-summer") this.meshT = progress.t;
		if (progress.t <= 0) {
			this.meshAnchor =
				progress.from === "autumn" || progress.from === "winter" ? progress.from : "mix";
		} else if (progress.t >= 1) {
			this.meshAnchor = progress.to === "autumn" || progress.to === "winter" ? progress.to : "mix";
		} else {
			this.meshAnchor = "mix";
		}
	}

	getYearMesh(): YearMeshProgress {
		return this.yearProgress;
	}

	setMeshAnchor(id: MeshAnchorId): void {
		this.meshAnchor = id === "autumn" || id === "winter" ? id : "mix";
		if (id === "autumn") {
			this.yearProgress = { from: "autumn", to: "winter", t: 0, segment: "autumn-winter" };
		} else if (id === "winter") {
			this.yearProgress = { from: "winter", to: "spring", t: 0, segment: "winter-spring" };
		}
	}

	getMeshAnchor(): MeshAnchorId {
		return this.meshAnchor;
	}

	getMeshMix(): number {
		return this.meshT;
	}

	getSeason(): SeasonAnchor {
		return this.anchor;
	}

	setMode(mode: TextureMode): void {
		this.mode = mode;
	}

	getMode(): TextureMode {
		return this.mode;
	}

	setReducedMotion(value: boolean): void {
		this.reducedMotion = value;
		this.time = 0;
	}

	setTime(_seconds: number): void {
		this.time = 0;
	}

	/** Mode E 微動態。amount=0 時關閉，畫面回到該日期靜態 Mesh。 */
	setMeshFlow(timeSec: number, amount: number, kind: MeshFlowKind = "pulse"): void {
		this.meshFlowTime = timeSec < 0 ? 0 : timeSec;
		this.meshFlowAmount = amount <= 0 ? 0 : amount;
		this.meshFlowKind = kind;
	}

	getMeshFlow(): { time: number; amount: number; kind: MeshFlowKind } {
		return { time: this.meshFlowTime, amount: this.meshFlowAmount, kind: this.meshFlowKind };
	}

	getInfo(): {
		mode: TextureMode;
		season: SeasonId;
		fieldW: number;
		fieldH: number;
		dpr: number;
		cssW: number;
		cssH: number;
		warp: boolean;
		grain: boolean;
		mesh: boolean;
		meshReady: boolean;
		meshT: number;
		meshAnchor: MeshAnchorId;
		meshFlowTime: number;
		meshFlowAmount: number;
		meshFlowKind: MeshFlowKind;
		lastSampleMs: number;
	} {
		return {
			mode: this.mode,
			season: this.anchor.id,
			fieldW: this.fieldW,
			fieldH: this.fieldH,
			dpr: this.dpr,
			cssW: this.cssW,
			cssH: this.cssH,
			warp: this.mode === "warp" || this.mode === "smooth",
			grain: this.mode === "grain",
			mesh: this.mode === "mesh",
			meshReady: this.mode === "mesh",
			meshT: this.meshT,
			meshAnchor: this.meshAnchor,
			meshFlowTime: this.meshFlowTime,
			meshFlowAmount: this.meshFlowAmount,
			meshFlowKind: this.meshFlowKind,
			lastSampleMs: this.lastSampleMs,
		};
	}

	resize(): void {
		const rect = this.canvas.getBoundingClientRect();
		this.cssW = Math.max(1, Math.round(rect.width));
		this.cssH = Math.max(1, Math.round(rect.height));
		this.dpr = Math.min(window.devicePixelRatio || 1, 2);
		this.canvas.width = Math.round(this.cssW * this.dpr);
		this.canvas.height = Math.round(this.cssH * this.dpr);

		const short = Math.min(this.cssW, this.cssH);
		const targetShort =
			this.cssW >= 900
				? BATCH1_TEXTURE.fieldTargetShortDesktop
				: BATCH1_TEXTURE.fieldTargetShortMobile;
		const scale = targetShort / short;
		let fieldW = Math.max(BATCH1_TEXTURE.fieldMinSide, Math.round(this.cssW * scale));
		let fieldH = Math.max(BATCH1_TEXTURE.fieldMinSide, Math.round(this.cssH * scale));
		const pixels = fieldW * fieldH;
		if (pixels > BATCH1_TEXTURE.fieldMaxPixels) {
			const shrink = Math.sqrt(BATCH1_TEXTURE.fieldMaxPixels / pixels);
			fieldW = Math.max(48, Math.round(fieldW * shrink));
			fieldH = Math.max(48, Math.round(fieldH * shrink));
		}
		this.fieldW = fieldW;
		this.fieldH = fieldH;
		this.field.width = fieldW;
		this.field.height = fieldH;
	}

	draw(): void {
		const ctx = this.ctx;
		const fieldCtx = this.fieldCtx;
		if (!ctx || !fieldCtx || this.fieldW < 2 || this.fieldH < 2) return;

		const image = fieldCtx.createImageData(this.fieldW, this.fieldH);
		const { data } = image;
		const useMesh = this.mode === "mesh";
		const kind: WarpKind =
			this.mode === "pure" || this.mode === "mesh"
				? "none"
				: this.mode === "smooth"
					? "smooth"
					: "legacy";
		const wMinus = Math.max(1, this.fieldW - 1);
		const hMinus = Math.max(1, this.fieldH - 1);
		const sampleStart = performance.now();
		if (useMesh) {
			prepareYearMesh(this.yearProgress);
			applyMeshFlow(
				this.meshFlowTime,
				this.mode === "mesh" ? this.meshFlowAmount : 0,
				this.meshFlowKind,
			);
		} else {
			applyMeshFlow(0, 0);
		}

		for (let y = 0; y < this.fieldH; y += 1) {
			const v = y / hMinus;
			for (let x = 0; x < this.fieldW; x += 1) {
				const rgb = useMesh
					? samplePreparedMesh(x / wMinus, v)
					: samplePixel(x / wMinus, v, this.time, this.anchor, kind);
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
		ctx.drawImage(this.field, 0, 0, this.canvas.width, this.canvas.height);

		if (this.mode === "grain" && this.grainPattern) {
			ctx.save();
			ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
			ctx.globalAlpha = FINE_GRAIN.alpha;
			ctx.globalCompositeOperation = FINE_GRAIN.composite;
			ctx.fillStyle = this.grainPattern;
			ctx.fillRect(0, 0, this.cssW, this.cssH);
			ctx.restore();
		}
	}
}
