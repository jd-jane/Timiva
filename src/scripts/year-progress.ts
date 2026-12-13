import { revealYearProgressResult } from "../lib/yearProgressResultRender";
import { buildYearProgressShareUrl } from "../lib/yearProgressThemeUrl";
import {
	FLOW_FRAME_MS_DIR,
	flowFrameDeltaSec,
	resolveAdaptiveFlowInterval,
} from "../lib/yearProgressMeshFlow";
import { MESH_DIR } from "../lib/yearProgressMeshField";
import { YearProgressStaticMeshRenderer } from "./year-progress-mesh-background";

type MeshFlowSession = {
	root: HTMLElement;
	renderer: YearProgressStaticMeshRenderer;
	elapsed: number;
	lastFrame: number;
	raf: number;
	adaptiveInterval: number;
	reduced: boolean;
	offscreen: boolean;
	observer: IntersectionObserver | null;
};

type YearProgressLocale = "en" | "zh";

type YearProgressClientI18n = {
	locale: YearProgressLocale;
	yearHeadlineTemplate: string;
	daysPassedTemplate: string;
	daysRemainingTemplate: string;
	daysSeparator: string;
	noteFallback: string;
	share: string;
	shareTitle: string;
	copied: string;
	copyFailed: string;
	download: string;
	downloadFailed: string;
};

const initializedRoots = new WeakSet<HTMLElement>();
const shareBoundRoots = new WeakSet<HTMLElement>();
const downloadBoundRoots = new WeakSet<HTMLElement>();
const meshSessions = new Map<HTMLElement, MeshFlowSession>();
let globalListenersAttached = false;
let midnightTimer: ReturnType<typeof setTimeout> | null = null;
let shareFeedbackTimer: ReturnType<typeof setTimeout> | null = null;
let downloadFeedbackTimer: ReturnType<typeof setTimeout> | null = null;
let downloadInFlight = false;
let downloadObjectUrl: string | null = null;
let meshResizeTimer = 0;
let reducedQuery: MediaQueryList | null = null;

const SHARE_FEEDBACK_MS = 1200;
const DOWNLOAD_OBJECT_URL_MS = 2000;

function parseClientI18n(root: HTMLElement): YearProgressClientI18n | null {
	const raw = root.dataset.ypv2ClientI18n;
	if (!raw) return null;

	try {
		return JSON.parse(raw) as YearProgressClientI18n;
	} catch {
		return null;
	}
}

function renderYearProgressRoot(
	root: HTMLElement,
	now = new Date(),
	deferMesh = false,
): void {
	if (!revealYearProgressResult(root, now)) return;
	if (deferMesh) {
		requestAnimationFrame(() => {
			syncRootMesh(root, now);
		});
		return;
	}
	syncRootMesh(root, now);
}

function sameCalendarDay(a: Date | null, b: Date): boolean {
	if (!a) return false;
	return (
		a.getFullYear() === b.getFullYear() &&
		a.getMonth() === b.getMonth() &&
		a.getDate() === b.getDate()
	);
}

function ensureReducedQuery(): MediaQueryList | null {
	if (typeof window === "undefined") return null;
	if (!reducedQuery) {
		reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
	}
	return reducedQuery;
}

function prefersReducedMotion(): boolean {
	return Boolean(ensureReducedQuery()?.matches);
}

function shouldAnimateSession(session: MeshFlowSession): boolean {
	return (
		!session.reduced &&
		!session.offscreen &&
		!document.hidden &&
		session.renderer.isReady()
	);
}

function markMeshReady(root: HTMLElement): void {
	if (root.dataset.ypv2Mesh === "failed" || root.dataset.ypv2Mesh === "ready") return;

	/* 先讓瀏覽器提交 opacity 0 的一幀，再切 ready。
	   單次 rAF 仍可能與首個可見 paint 合併，Safari 會跳過 180ms fade。 */
	requestAnimationFrame(() => {
		requestAnimationFrame(() => {
			if (root.dataset.ypv2Mesh === "failed" || root.dataset.ypv2Mesh === "ready") return;
			const canvas = root.querySelector<HTMLCanvasElement>("[data-ypv2-mesh-canvas]");
			if (canvas) {
				void getComputedStyle(canvas).opacity;
			}
			root.dataset.ypv2Mesh = "ready";
		});
	});
}

function paintSessionFrame(session: MeshFlowSession, now: Date): "ok" | "skip" | "fail" {
	const staticFrame = session.reduced;
	return session.renderer.paint(now, {
		timeSec: staticFrame ? 0 : session.elapsed,
		amount: staticFrame ? 0 : MESH_DIR.subtleAmount,
		kind: "directional",
	});
}

function stopSessionLoop(session: MeshFlowSession): void {
	if (session.raf) {
		window.cancelAnimationFrame(session.raf);
		session.raf = 0;
	}
	session.lastFrame = 0;
}

function tickSession(session: MeshFlowSession, nowMs: number): void {
	session.raf = 0;
	if (!shouldAnimateSession(session)) {
		stopSessionLoop(session);
		return;
	}

	const date = session.renderer.getLastDate() ?? new Date();
	if (session.lastFrame === 0 || nowMs - session.lastFrame >= session.adaptiveInterval) {
		session.elapsed += flowFrameDeltaSec(nowMs, session.lastFrame);
		session.lastFrame = nowMs;
		const result = paintSessionFrame(session, date);
		if (result === "fail") {
			session.root.dataset.ypv2Mesh = "failed";
			stopSessionLoop(session);
			return;
		}
		if (result === "ok") {
			const sampleMs = session.renderer.getLastSampleMs();
			session.adaptiveInterval = resolveAdaptiveFlowInterval(sampleMs, FLOW_FRAME_MS_DIR);
			// QA 觀測用；靜態退回 A／B 未接入正式 loop。
			session.root.dataset.ypv2MeshSampleMs = sampleMs.toFixed(1);
			session.root.dataset.ypv2MeshInterval = String(session.adaptiveInterval);
		}
	}

	session.raf = window.requestAnimationFrame((next) => tickSession(session, next));
}

function startSessionLoop(session: MeshFlowSession): void {
	if (session.raf || !shouldAnimateSession(session)) return;
	session.lastFrame = 0;
	session.raf = window.requestAnimationFrame((nowMs) => tickSession(session, nowMs));
}

function attachMeshObserver(session: MeshFlowSession, canvas: HTMLCanvasElement): void {
	if (session.observer || typeof IntersectionObserver !== "function") return;

	session.observer = new IntersectionObserver((entries) => {
		const entry = entries[entries.length - 1];
		session.offscreen = !entry?.isIntersecting;
		if (session.offscreen) {
			stopSessionLoop(session);
			return;
		}
		if (shouldAnimateSession(session)) startSessionLoop(session);
	});
	session.observer.observe(canvas);
}

function ensureMeshSession(root: HTMLElement): MeshFlowSession | null {
	if (root.dataset.ypv2Mesh === "failed") return null;

	const existing = meshSessions.get(root);
	if (existing) return existing;

	const canvas = root.querySelector<HTMLCanvasElement>("[data-ypv2-mesh-canvas]");
	if (!canvas) {
		root.dataset.ypv2Mesh = "failed";
		return null;
	}

	const renderer = new YearProgressStaticMeshRenderer(canvas);
	if (!renderer.isReady()) {
		root.dataset.ypv2Mesh = "failed";
		return null;
	}

	const session: MeshFlowSession = {
		root,
		renderer,
		elapsed: 0,
		lastFrame: 0,
		raf: 0,
		adaptiveInterval: FLOW_FRAME_MS_DIR,
		reduced: prefersReducedMotion(),
		offscreen: false,
		observer: null,
	};
	meshSessions.set(root, session);
	attachMeshObserver(session, canvas);
	return session;
}

function destroyMeshSession(root: HTMLElement): void {
	const session = meshSessions.get(root);
	if (!session) return;
	stopSessionLoop(session);
	session.observer?.disconnect();
	session.observer = null;
	meshSessions.delete(root);
}

/** 同步當地日期 Mesh：先畫目前幀，需要時再開單一 rAF。 */
function syncRootMesh(root: HTMLElement, now: Date): void {
	const session = ensureMeshSession(root);
	if (!session) return;

	session.reduced = prefersReducedMotion();
	if (session.reduced) {
		session.elapsed = 0;
		stopSessionLoop(session);
	} else if (!sameCalendarDay(session.renderer.getLastDate(), now)) {
		session.elapsed = 0;
	}

	try {
		const result = paintSessionFrame(session, now);
		if (result === "fail") {
			root.dataset.ypv2Mesh = "failed";
			stopSessionLoop(session);
			return;
		}
		if (result === "ok") markMeshReady(root);
	} catch {
		root.dataset.ypv2Mesh = "failed";
		stopSessionLoop(session);
		return;
	}

	if (shouldAnimateSession(session)) startSessionLoop(session);
	else stopSessionLoop(session);
}

function repaintAllMeshes(): void {
	document.querySelectorAll<HTMLElement>("[data-year-progress-v2]").forEach((root) => {
		const session = meshSessions.get(root);
		const date = session?.renderer.getLastDate() ?? new Date();
		syncRootMesh(root, date);
	});
}

function pauseAllMeshFlow(): void {
	meshSessions.forEach((session) => {
		stopSessionLoop(session);
	});
}

function destroyAllMeshSessions(): void {
	[...meshSessions.keys()].forEach(destroyMeshSession);
}

function refreshAllRoots(): void {
	document.querySelectorAll<HTMLElement>("[data-year-progress-v2]").forEach((root) => {
		renderYearProgressRoot(root);
	});
}

function scheduleMidnightRefresh(): void {
	if (midnightTimer !== null) {
		clearTimeout(midnightTimer);
		midnightTimer = null;
	}

	const now = new Date();
	const nextMidnight = new Date(
		now.getFullYear(),
		now.getMonth(),
		now.getDate() + 1,
		0,
		0,
		0,
		0,
	);
	const delayMs = Math.max(0, nextMidnight.getTime() - now.getTime());

	midnightTimer = setTimeout(() => {
		refreshAllRoots();
		scheduleMidnightRefresh();
	}, delayMs);
}

function onVisibilityChange(): void {
	if (document.hidden) {
		pauseAllMeshFlow();
		return;
	}
	refreshAllRoots();
	scheduleMidnightRefresh();
}

function onPageShow(): void {
	refreshAllRoots();
	scheduleMidnightRefresh();
}

function onReducedMotionChange(): void {
	document.querySelectorAll<HTMLElement>("[data-year-progress-v2]").forEach((root) => {
		const session = meshSessions.get(root);
		const date = session?.renderer.getLastDate() ?? new Date();
		syncRootMesh(root, date);
	});
}

function attachGlobalListeners(): void {
	if (globalListenersAttached) return;

	globalListenersAttached = true;
	document.addEventListener("visibilitychange", onVisibilityChange);
	window.addEventListener("pageshow", onPageShow);
	window.addEventListener("pagehide", () => {
		revokeDownloadObjectUrl();
		destroyAllMeshSessions();
	});
	const onMeshViewportChange = () => {
		window.clearTimeout(meshResizeTimer);
		meshResizeTimer = window.setTimeout(repaintAllMeshes, 80);
	};
	window.addEventListener("resize", onMeshViewportChange);
	window.visualViewport?.addEventListener("resize", onMeshViewportChange);

	const motionQuery = ensureReducedQuery();
	if (motionQuery && typeof motionQuery.addEventListener === "function") {
		motionQuery.addEventListener("change", onReducedMotionChange);
	} else if (motionQuery) {
		motionQuery.addListener(onReducedMotionChange);
	}
}

function canUseWebShare(): boolean {
	return typeof navigator.share === "function" && window.isSecureContext;
}

async function copyShareUrl(shareUrl: string): Promise<boolean> {
	if (!navigator.clipboard?.writeText) {
		return false;
	}

	try {
		await navigator.clipboard.writeText(shareUrl);
		return true;
	} catch {
		return false;
	}
}

function showShareButtonFeedback(
	shareButton: HTMLButtonElement,
	label: string,
	ariaLabel: string,
	defaultShareLabel: string,
): void {
	if (shareFeedbackTimer !== null) {
		clearTimeout(shareFeedbackTimer);
		shareFeedbackTimer = null;
	}

	shareButton.textContent = label;
	shareButton.setAttribute("aria-label", ariaLabel);

	shareFeedbackTimer = setTimeout(() => {
		shareButton.textContent = defaultShareLabel;
		shareButton.setAttribute("aria-label", defaultShareLabel);
		shareFeedbackTimer = null;
	}, SHARE_FEEDBACK_MS);
}

function revokeDownloadObjectUrl(): void {
	if (!downloadObjectUrl) return;
	URL.revokeObjectURL(downloadObjectUrl);
	downloadObjectUrl = null;
}

function showDownloadButtonFeedback(
	downloadButton: HTMLButtonElement,
	label: string,
	defaultDownloadLabel: string,
): void {
	if (downloadFeedbackTimer !== null) {
		clearTimeout(downloadFeedbackTimer);
		downloadFeedbackTimer = null;
	}

	downloadButton.textContent = label;
	downloadButton.setAttribute("aria-label", label);

	downloadFeedbackTimer = setTimeout(() => {
		downloadButton.textContent = defaultDownloadLabel;
		downloadButton.setAttribute("aria-label", defaultDownloadLabel);
		downloadFeedbackTimer = null;
	}, SHARE_FEEDBACK_MS);
}

async function downloadYearProgressPng(locale: YearProgressLocale): Promise<void> {
	const {
		buildYearProgressDownloadFilename,
		canvasToPngBlob,
		paintYearProgressDownloadImage,
		triggerPngDownload,
		waitYearProgressDownloadFonts,
	} = await import("../lib/yearProgressDownloadImage");

	const fontsOk = await waitYearProgressDownloadFonts();
	if (!fontsOk) {
		throw new Error("fonts");
	}

	const now = new Date();
	const canvas = document.createElement("canvas");
	const painted = paintYearProgressDownloadImage(canvas, now, locale);
	if (!painted) {
		throw new Error("canvas");
	}

	const blob = await canvasToPngBlob(canvas);
	revokeDownloadObjectUrl();
	downloadObjectUrl = URL.createObjectURL(blob);
	triggerPngDownload(downloadObjectUrl, buildYearProgressDownloadFilename(now));
	window.setTimeout(revokeDownloadObjectUrl, DOWNLOAD_OBJECT_URL_MS);
}

function bindDownloadButton(root: HTMLElement, i18n: YearProgressClientI18n): void {
	if (downloadBoundRoots.has(root)) return;

	const downloadButton = root.querySelector<HTMLButtonElement>("[data-ypv2-download-button]");
	if (!downloadButton) return;

	downloadBoundRoots.add(root);
	const defaultDownloadLabel = i18n.download;

	downloadButton.addEventListener("click", async (event) => {
		event.preventDefault();
		if (downloadInFlight || downloadButton.disabled) return;

		downloadInFlight = true;
		downloadButton.disabled = true;
		downloadButton.setAttribute("aria-busy", "true");

		try {
			await downloadYearProgressPng(i18n.locale === "zh" ? "zh" : "en");
		} catch {
			showDownloadButtonFeedback(
				downloadButton,
				i18n.downloadFailed,
				defaultDownloadLabel,
			);
		} finally {
			downloadButton.disabled = false;
			downloadButton.removeAttribute("aria-busy");
			downloadInFlight = false;
			const session = meshSessions.get(root);
			syncRootMesh(root, session?.renderer.getLastDate() ?? new Date());
		}
	});
}

function bindShareButton(root: HTMLElement, i18n: YearProgressClientI18n): void {
	if (shareBoundRoots.has(root)) return;

	const shareButton = root.querySelector<HTMLButtonElement>("[data-ypv2-share-button]");
	if (!shareButton) return;

	shareBoundRoots.add(root);
	const defaultShareLabel = i18n.share;

	shareButton.addEventListener("click", async (event) => {
		event.preventDefault();

		const shareUrl = buildYearProgressShareUrl(
			window.location.origin,
			window.location.pathname,
		);

		if (canUseWebShare()) {
			try {
				await navigator.share({
					title: i18n.shareTitle,
					url: shareUrl,
				});
				return;
			} catch (error) {
				if (error instanceof DOMException && error.name === "AbortError") {
					return;
				}
			}
		}

		const copied = await copyShareUrl(shareUrl);

		if (copied) {
			showShareButtonFeedback(
				shareButton,
				i18n.copied,
				i18n.copied,
				defaultShareLabel,
			);
			return;
		}

		showShareButtonFeedback(
			shareButton,
			i18n.copyFailed,
			i18n.copyFailed,
			defaultShareLabel,
		);
	});
}

function initYearProgressRoot(root: HTMLElement): void {
	if (initializedRoots.has(root)) return;

	const i18n = parseClientI18n(root);
	if (!i18n) return;

	initializedRoots.add(root);
	renderYearProgressRoot(root, new Date(), true);
	bindShareButton(root, i18n);
	bindDownloadButton(root, i18n);
	attachGlobalListeners();
	scheduleMidnightRefresh();
}

export function initYearProgress(): void {
	document.querySelectorAll<HTMLElement>("[data-year-progress-v2]").forEach((root) => {
		initYearProgressRoot(root);
	});
}

if (typeof document !== "undefined") {
	if (document.readyState === "loading") {
		document.addEventListener("DOMContentLoaded", initYearProgress, { once: true });
	} else {
		initYearProgress();
	}
}
