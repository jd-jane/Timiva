/**
 * Year Progress 2.0 — Canvas Season Lab boot（Batch 19）
 * Mode E 全年循環日期插值。四季 Anchor 凍結。春夏段沿用 Batch 11。
 * Batch 19：Winter 原版／WRB 可切換。Batch 23：冬春預設 B21、動態預設 Flow Subtle；原版／B20／Preview 可切回。
 */
import { calculateYearProgress } from "../../lib/yearProgressMath";
import {
	FLOW_FRAME_MS_DIR,
	FLOW_FRAME_MS_MIN,
	resolveAdaptiveFlowInterval,
} from "../../lib/yearProgressMeshFlow";
import {
	MESH_BLEND,
	MESH_DIR,
	MESH_FLOW,
	dateFromSliderIndex,
	setWinterMeshVariant,
	setWinterSpringSpatialMode,
	sliderIndexFromDate,
	yearMeshProgress,
	type MeshFlowKind,
	type WinterMeshVariant,
	type WinterSpringSpatialMode,
	type YearMeshProgress,
} from "./year-progress-canvas-mesh-field";
import {
	CanvasSeasonRenderer,
	type TextureMode,
} from "./year-progress-canvas-background";

const ROOT_SELECTOR = "[data-yp-canvas-lab]";
const MODE_LABEL: Record<TextureMode, string> = {
	pure: "Mode A｜Pure Color",
	mesh: "Mode E｜Mesh Color Field",
	smooth: "Mode D｜舊 Smooth Warp（不推薦）",
	warp: "Mode B｜舊 Warp（不推薦）",
	grain: "Mode C｜舊 Grain（不推薦）",
};

type FlowIntensity = "normal" | "debug" | "preview" | "subtle";

const YEAR = MESH_BLEND.year;
const FRAME_MS_NORMAL = FLOW_FRAME_MS_MIN;
const FRAME_MS_DEBUG = 70;
const FRAME_MS_DIR = FLOW_FRAME_MS_DIR;
const SLIDER_MAX = sliderIndexFromDate(new Date(YEAR, 11, 31));
const SPRING_INDEX = sliderIndexFromDate(new Date(YEAR, 3, 15));

function pad2(n: number): string {
	return String(n).padStart(2, "0");
}

function dateFromIndex(index: number): Date {
	return dateFromSliderIndex(YEAR, index);
}

function progressFromIndex(index: number): YearMeshProgress {
	return yearMeshProgress(dateFromIndex(index));
}

function formatDisplay(date: Date): string {
	return `${date.getFullYear()}/${pad2(date.getMonth() + 1)}/${pad2(date.getDate())}`;
}

function formatShort(date: Date): string {
	return `${pad2(date.getMonth() + 1)}/${pad2(date.getDate())}`;
}

function stageLabel(
	progress: YearMeshProgress,
	winter: WinterMeshVariant,
	spatial: WinterSpringSpatialMode,
): string {
	if (progress.t <= 0) {
		if (progress.from === "winter") {
			return winter === "wrb" ? "冬季試驗（右下暖）" : "冬季基準";
		}
		if (progress.from === "spring") return "春季基準";
		if (progress.from === "summer") return "夏季基準";
		return "秋季基準";
	}
	if (progress.segment === "winter-spring") {
		if (spatial === "b21") return "冬春過渡（B21 雙點）";
		if (spatial === "b20") return "冬春過渡（B20 單點）";
		return "冬春過渡";
	}
	if (progress.segment === "spring-summer") return "春夏過渡";
	if (progress.segment === "summer-autumn") return "夏秋過渡";
	return winter === "wrb" ? "秋冬過渡（WRB 試驗）" : "秋冬過渡";
}

function meshNote(
	progress: YearMeshProgress,
	winter: WinterMeshVariant,
	spatial: WinterSpringSpatialMode,
): string {
	const wrb = winter === "wrb";
	if (progress.t <= 0) {
		if (progress.from === "winter") {
			return wrb ? "Mode E｜Winter WRB 試驗 · 1/15" : "Mode E｜冬季 Mesh Anchor · 1/15";
		}
		if (progress.from === "spring") return "Mode E｜春季 Mesh Anchor · 4/15";
		if (progress.from === "summer") return "Mode E｜夏季 Mesh Anchor · 7/15";
		return "Mode E｜秋季 Mesh Anchor · 10/15";
	}
	const pct = Math.round(progress.t * 100);
	if (progress.segment === "winter-spring") {
		if (spatial === "b21") return `Mode E｜冬春 B21 雙點插值 · ${pct}%`;
		if (spatial === "b20") return `Mode E｜冬春 B20 單點插值 · ${pct}%`;
		return wrb
			? `Mode E｜冬春 WRB 試驗插值 · ${pct}%`
			: `Mode E｜冬春 Mesh 日期插值 · ${pct}%`;
	}
	if (progress.segment === "spring-summer") return `Mode E｜春夏 Mesh 日期插值 · ${pct}%`;
	if (progress.segment === "summer-autumn") return `Mode E｜夏秋 Mesh 日期插值 · ${pct}%`;
	return wrb
		? `Mode E｜秋冬 WRB 試驗插值 · ${pct}%`
		: `Mode E｜秋冬 Mesh 日期插值 · ${pct}%`;
}

function uiSeason(progress: YearMeshProgress): string {
	if (progress.t <= 0) return progress.from;
	if (progress.t >= 1) return progress.to;
	return "blend";
}

function boot(): void {
	const root = document.querySelector<HTMLElement>(ROOT_SELECTOR);
	const canvas = root?.querySelector<HTMLCanvasElement>("[data-yp-csl-canvas]");
	if (!root || !canvas) return;

	const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
	const renderer = new CanvasSeasonRenderer({
		canvas,
		reducedMotion: reducedQuery.matches,
	});
	renderer.setTime(0);

	let mode: TextureMode = "pure";
	let dateIndex = SPRING_INDEX;
	let reduced = reducedQuery.matches;
	let playing = false;
	let intensity: FlowIntensity = "subtle";
	let elapsed = 0;
	let lastFrame = 0;
	let raf = 0;
	let resizeTimer = 0;
	let adaptiveInterval = FRAME_MS_DIR;

	const percentEl = root.querySelector("[data-yp-csl-percent]");
	const daysEl = root.querySelector("[data-yp-csl-days]");
	const yearEl = root.querySelector("[data-yp-csl-year-line]");
	const dateEl = root.querySelector("[data-yp-csl-date]");
	const stageEl = root.querySelector("[data-yp-csl-stage-label]");
	const modeEl = root.querySelector("[data-yp-csl-mode-label]");
	const reducedEl = root.querySelector("[data-yp-csl-reduced]");
	const meshNoteEl = root.querySelector("[data-yp-csl-mesh-note]");
	const flowNoteEl = root.querySelector("[data-yp-csl-flow-note]");
	const slider = root.querySelector<HTMLInputElement>("[data-yp-csl-slider]");
	const sliderValue = root.querySelector("[data-yp-csl-slider-value]");
	const panelToggle = root.querySelector<HTMLButtonElement>("[data-yp-csl-panel-toggle]");
	const seasonBtns = root.querySelectorAll<HTMLButtonElement>("[data-yp-csl-season]");
	const modeBtns = root.querySelectorAll<HTMLButtonElement>("[data-yp-csl-mode]");
	const playBtns = root.querySelectorAll<HTMLButtonElement>("[data-yp-csl-play]");
	const intensityBtns = root.querySelectorAll<HTMLButtonElement>("[data-yp-csl-intensity]");
	const resetBtn = root.querySelector<HTMLButtonElement>("[data-yp-csl-reset]");
	const dateJumpBtns = root.querySelectorAll<HTMLButtonElement>("[data-yp-csl-md]");
	const winterBtns = root.querySelectorAll<HTMLButtonElement>("[data-yp-csl-winter]");
	const spatialBtns = root.querySelectorAll<HTMLButtonElement>("[data-yp-csl-ws-spatial]");
	const segments = root.querySelectorAll<HTMLElement>("[data-yp-csl-segment]");
	let winterVariant: WinterMeshVariant = "wrb";
	let winterSpringSpatial: WinterSpringSpatialMode = "b21";
	setWinterMeshVariant(winterVariant);
	setWinterSpringSpatialMode(winterSpringSpatial);

	if (slider) slider.max = String(SLIDER_MAX);

	function flowKind(): MeshFlowKind {
		return intensity === "preview" || intensity === "subtle" ? "directional" : "pulse";
	}

	function flowAmount(): number {
		if (!playing || mode !== "mesh" || reduced) return 0;
		if (intensity === "debug") return MESH_FLOW.debugAmount;
		if (intensity === "preview") return MESH_DIR.previewAmount;
		if (intensity === "subtle") return MESH_DIR.subtleAmount;
		return MESH_FLOW.normalAmount;
	}

	function frameMs(): number {
		if (intensity === "debug") return FRAME_MS_DEBUG;
		if (intensity === "preview" || intensity === "subtle") return FRAME_MS_DIR;
		return FRAME_MS_NORMAL;
	}

	function shouldAnimate(): boolean {
		return playing && mode === "mesh" && !reduced && !document.hidden;
	}

	function applySeasonCopy(): void {
		const date = dateFromIndex(dateIndex);
		const progress = progressFromIndex(dateIndex);
		const snap = calculateYearProgress(date);
		if (percentEl) percentEl.textContent = String(snap.percent);
		if (daysEl) {
			daysEl.textContent = `${snap.daysPassed} days passed / ${snap.daysRemaining} days remaining`;
		}
		if (yearEl) yearEl.textContent = `${YEAR} has unfolded`;
		if (dateEl) dateEl.textContent = `模擬日期：${formatDisplay(date)}`;
		if (stageEl) stageEl.textContent = `目前階段：${stageLabel(progress, winterVariant, winterSpringSpatial)}`;
		if (modeEl) modeEl.textContent = MODE_LABEL[mode];
		if (sliderValue) sliderValue.textContent = formatShort(date);
		if (slider && Number(slider.value) !== dateIndex) slider.value = String(dateIndex);
		if (meshNoteEl instanceof HTMLElement) {
			if (mode !== "mesh") {
				meshNoteEl.hidden = true;
			} else {
				meshNoteEl.hidden = false;
				meshNoteEl.textContent = meshNote(progress, winterVariant, winterSpringSpatial);
			}
		}
		const partialIndex = snap.segmentFills.findIndex((fill) => fill > 0 && fill < 1);
		if (partialIndex >= 0) {
			root.style.setProperty(
				"--yp-csl-partial",
				`${Math.round(snap.segmentFills[partialIndex] * 100)}%`,
			);
		}
		segments.forEach((seg, index) => {
			const fill = snap.segmentFills[index] ?? 0;
			seg.classList.toggle("is-full", fill >= 1);
			seg.classList.toggle("is-partial", fill > 0 && fill < 1);
		});
		seasonBtns.forEach((btn) => {
			const id = btn.dataset.ypCslSeason;
			const pressed =
				progress.t <= 0 &&
				((id === "spring" && progress.from === "spring") ||
					(id === "summer" && progress.from === "summer") ||
					(id === "autumn" && progress.from === "autumn") ||
					(id === "winter" && progress.from === "winter"));
			btn.setAttribute("aria-pressed", pressed ? "true" : "false");
		});
		dateJumpBtns.forEach((btn) => {
			const md = btn.dataset.ypCslMd;
			const current = `${date.getMonth() + 1}-${date.getDate()}`;
			btn.setAttribute("aria-pressed", md === current ? "true" : "false");
		});
		winterBtns.forEach((btn) => {
			btn.setAttribute(
				"aria-pressed",
				btn.dataset.ypCslWinter === winterVariant ? "true" : "false",
			);
		});
		spatialBtns.forEach((btn) => {
			const id = parseSpatialMode(btn.dataset.ypCslWsSpatial);
			btn.setAttribute("aria-pressed", id === winterSpringSpatial ? "true" : "false");
		});
		modeBtns.forEach((btn) => {
			btn.setAttribute("aria-pressed", btn.dataset.ypCslMode === mode ? "true" : "false");
		});
		playBtns.forEach((btn) => {
			const want = btn.dataset.ypCslPlay === "play";
			btn.setAttribute("aria-pressed", want === playing ? "true" : "false");
			btn.disabled = reduced;
		});
		intensityBtns.forEach((btn) => {
			btn.setAttribute(
				"aria-pressed",
				btn.dataset.ypCslIntensity === intensity ? "true" : "false",
			);
		});
	}

	function applyUi(): void {
		const progress = progressFromIndex(dateIndex);
		const season = uiSeason(progress);
		root.dataset.ypCslSeason = season;
		root.dataset.ypCslMode = mode;
		root.dataset.ypCslMotion = playing && mode === "mesh" && !reduced ? "play" : "pause";
		root.dataset.ypCslIntensity = intensity;
		root.dataset.ypCslReduced = reduced ? "on" : "off";
		root.dataset.ypCslMesh = mode !== "mesh" ? "off" : season;
		root.dataset.ypCslDateIndex = String(dateIndex);
		root.dataset.ypCslWinter = winterVariant;
		root.dataset.ypCslWsSpatial = winterSpringSpatial;
		if (reducedEl) {
			reducedEl.hidden = false;
			if (reduced) {
				reducedEl.textContent = "系統偏好減少動態：背景維持靜態，已停用自動動畫";
			} else if (playing && mode === "mesh") {
				const label =
					intensity === "preview"
						? "Flow Preview"
						: intensity === "subtle"
							? "Flow Subtle"
							: intensity === "debug"
								? "Motion Debug（Batch 12）"
								: "Normal（Batch 12）";
				reducedEl.textContent = `Mode E 微動態播放中 · ${label}`;
			} else {
				reducedEl.textContent = "動畫暫停 · 畫面為該日期原始靜態 Mesh";
			}
		}
		if (flowNoteEl instanceof HTMLElement) {
			const info = renderer.getInfo();
			const ms = info.lastSampleMs;
			const fps = adaptiveInterval > 0 ? (1000 / adaptiveInterval).toFixed(1) : "0";
			flowNoteEl.hidden = mode !== "mesh";
			flowNoteEl.textContent = shouldAnimate()
				? `取樣 ${ms.toFixed(1)}ms · 目標 ${fps} fps · 場 ${info.fieldW}×${info.fieldH}`
				: `取樣 ${ms.toFixed(1)}ms · 靜態 · 場 ${info.fieldW}×${info.fieldH}`;
		}
	}

	function paintStatic(): void {
		renderer.setTime(0);
		renderer.setYearMesh(progressFromIndex(dateIndex));
		renderer.setMeshFlow(0, 0);
		renderer.draw();
		root.dataset.ypCslSampleMs = renderer.getInfo().lastSampleMs.toFixed(1);
		root.dataset.ypCslFlowTime = "0";
		applyUi();
	}

	function paintFlow(): void {
		renderer.setTime(0);
		renderer.setYearMesh(progressFromIndex(dateIndex));
		renderer.setMeshFlow(elapsed, flowAmount(), flowKind());
		renderer.draw();
		const ms = renderer.getInfo().lastSampleMs;
		root.dataset.ypCslSampleMs = ms.toFixed(1);
		root.dataset.ypCslFlowTime = elapsed.toFixed(2);
		adaptiveInterval = resolveAdaptiveFlowInterval(ms, frameMs());
		applyUi();
	}

	function stopLoop(): void {
		if (raf) {
			window.cancelAnimationFrame(raf);
			raf = 0;
		}
	}

	function tick(now: number): void {
		raf = 0;
		if (!shouldAnimate()) {
			stopLoop();
			return;
		}
		const interval = adaptiveInterval;
		if (lastFrame === 0 || now - lastFrame >= interval) {
			const dt = lastFrame === 0 ? 0 : Math.min(0.2, (now - lastFrame) / 1000);
			lastFrame = now;
			elapsed += dt;
			paintFlow();
		}
		raf = window.requestAnimationFrame(tick);
	}

	function startLoop(): void {
		if (raf || !shouldAnimate()) return;
		lastFrame = 0;
		raf = window.requestAnimationFrame(tick);
	}

	function setPlaying(next: boolean): void {
		if (reduced) {
			playing = false;
			elapsed = 0;
			stopLoop();
			paintStatic();
			applySeasonCopy();
			return;
		}
		playing = next;
		if (!playing) {
			elapsed = 0;
			stopLoop();
			applySeasonCopy();
			paintStatic();
			return;
		}
		if (mode !== "mesh") {
			mode = "mesh";
			renderer.setMode("mesh");
		}
		elapsed = 0;
		applySeasonCopy();
		paintFlow();
		startLoop();
	}

	function setIntensity(next: FlowIntensity): void {
		intensity = next;
		adaptiveInterval = frameMs();
		applySeasonCopy();
		if (shouldAnimate()) paintFlow();
		else {
			applyUi();
		}
	}

	function setDateIndex(next: number): void {
		dateIndex = Math.min(SLIDER_MAX, Math.max(0, Math.round(next)));
		const progress = progressFromIndex(dateIndex);
		if (progress.from === "summer" || progress.to === "summer") renderer.setSeason("summer");
		else renderer.setSeason("spring");
		applySeasonCopy();
		if (shouldAnimate()) paintFlow();
		else paintStatic();
	}

	function setSeasonAnchor(id: "spring" | "summer" | "autumn" | "winter"): void {
		mode = "mesh";
		renderer.setMode("mesh");
		if (id === "spring") {
			renderer.setSeason("spring");
			setDateIndex(sliderIndexFromDate(new Date(YEAR, 3, 15)));
			return;
		}
		if (id === "summer") {
			renderer.setSeason("summer");
			setDateIndex(sliderIndexFromDate(new Date(YEAR, 6, 15)));
			return;
		}
		if (id === "autumn") {
			setDateIndex(sliderIndexFromDate(new Date(YEAR, 9, 15)));
			return;
		}
		setDateIndex(sliderIndexFromDate(new Date(YEAR, 0, 15)));
	}

	function setMode(next: TextureMode): void {
		mode = next;
		renderer.setMode(next);
		applySeasonCopy();
		if (next !== "mesh") {
			stopLoop();
			paintStatic();
			return;
		}
		if (shouldAnimate()) {
			paintFlow();
			startLoop();
		} else {
			paintStatic();
		}
	}

	function setWinterVariant(next: WinterMeshVariant): void {
		winterVariant = next;
		setWinterMeshVariant(next);
		mode = "mesh";
		renderer.setMode("mesh");
		applySeasonCopy();
		if (shouldAnimate()) paintFlow();
		else paintStatic();
	}

	function reset(): void {
		mode = "pure";
		dateIndex = SPRING_INDEX;
		playing = false;
		intensity = "subtle";
		elapsed = 0;
		adaptiveInterval = FRAME_MS_DIR;
		winterVariant = "wrb";
		winterSpringSpatial = "b21";
		setWinterMeshVariant("wrb");
		setWinterSpringSpatialMode("b21");
		stopLoop();
		renderer.setSeason("spring");
		renderer.setMode("pure");
		renderer.setYearMesh(progressFromIndex(SPRING_INDEX));
		renderer.setMeshFlow(0, 0);
		renderer.setTime(0);
		applySeasonCopy();
		paintStatic();
	}

	function setReduced(next: boolean): void {
		reduced = next;
		renderer.setReducedMotion(next);
		renderer.setTime(0);
		if (reduced) {
			playing = false;
			elapsed = 0;
			stopLoop();
		}
		applySeasonCopy();
		if (shouldAnimate()) {
			paintFlow();
			startLoop();
		} else {
			paintStatic();
		}
	}

	function fit(): void {
		renderer.resize();
		if (shouldAnimate()) paintFlow();
		else paintStatic();
	}

	seasonBtns.forEach((btn) => {
		btn.addEventListener("click", () => {
			const id = btn.dataset.ypCslSeason;
			if (id === "spring" || id === "summer" || id === "autumn" || id === "winter") {
				setSeasonAnchor(id);
			}
		});
	});

	dateJumpBtns.forEach((btn) => {
		btn.addEventListener("click", () => {
			const md = btn.dataset.ypCslMd;
			if (!md) return;
			const [month, day] = md.split("-").map(Number);
			if (!month || !day) return;
			mode = "mesh";
			renderer.setMode("mesh");
			setDateIndex(sliderIndexFromDate(new Date(YEAR, month - 1, day)));
		});
	});

	winterBtns.forEach((btn) => {
		btn.addEventListener("click", () => {
			const id = btn.dataset.ypCslWinter;
			if (id === "original" || id === "wrb") setWinterVariant(id);
		});
	});

	function parseSpatialMode(value: string | undefined): WinterSpringSpatialMode {
		if (value === "b20" || value === "on") return "b20";
		if (value === "b21") return "b21";
		return "off";
	}

	function setSpatial(next: WinterSpringSpatialMode): void {
		winterSpringSpatial = next;
		setWinterSpringSpatialMode(next);
		mode = "mesh";
		renderer.setMode("mesh");
		applySeasonCopy();
		if (shouldAnimate()) paintFlow();
		else paintStatic();
	}

	spatialBtns.forEach((btn) => {
		btn.addEventListener("click", () => {
			setSpatial(parseSpatialMode(btn.dataset.ypCslWsSpatial));
		});
	});

	modeBtns.forEach((btn) => {
		btn.addEventListener("click", () => {
			const next = btn.dataset.ypCslMode;
			if (
				next === "pure" ||
				next === "warp" ||
				next === "grain" ||
				next === "smooth" ||
				next === "mesh"
			) {
				setMode(next);
			}
		});
	});

	playBtns.forEach((btn) => {
		btn.addEventListener("click", () => {
			setPlaying(btn.dataset.ypCslPlay === "play");
		});
	});

	intensityBtns.forEach((btn) => {
		btn.addEventListener("click", () => {
			const next = btn.dataset.ypCslIntensity;
			if (next === "normal" || next === "debug" || next === "preview" || next === "subtle") {
				setIntensity(next);
			}
		});
	});

	slider?.addEventListener("input", () => {
		setDateIndex(Number(slider.value));
	});

	resetBtn?.addEventListener("click", () => {
		reset();
	});

	panelToggle?.addEventListener("click", () => {
		const open = root.dataset.ypCslPanel !== "closed";
		root.dataset.ypCslPanel = open ? "closed" : "open";
		panelToggle.setAttribute("aria-expanded", open ? "false" : "true");
		panelToggle.textContent = open ? "顯示控制" : "隱藏控制";
	});

	const onReduced = () => setReduced(reducedQuery.matches);
	if (typeof reducedQuery.addEventListener === "function") {
		reducedQuery.addEventListener("change", onReduced);
	} else {
		reducedQuery.addListener(onReduced);
	}

	document.addEventListener("visibilitychange", () => {
		if (document.hidden) {
			stopLoop();
			return;
		}
		if (shouldAnimate()) {
			lastFrame = 0;
			startLoop();
		}
	});

	window.addEventListener("resize", () => {
		window.clearTimeout(resizeTimer);
		resizeTimer = window.setTimeout(fit, 80);
	});

	const compactPanel = window.matchMedia(
		"(max-width: 767px), (orientation: landscape) and (max-height: 700px)",
	);
	if (compactPanel.matches) {
		root.dataset.ypCslPanel = "closed";
		panelToggle?.setAttribute("aria-expanded", "false");
		if (panelToggle) panelToggle.textContent = "顯示控制";
	}

	applySeasonCopy();
	applyUi();
	fit();
}

if (document.readyState === "loading") {
	document.addEventListener("DOMContentLoaded", boot, { once: true });
} else {
	boot();
}
