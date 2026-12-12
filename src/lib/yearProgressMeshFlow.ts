/**
 * Year Progress 2.0 — Flow Subtle 時間與降頻（Lab 與正式頁共用）
 * 動態核心仍是 yearProgressMeshField.applyMeshFlow（Batch 13 directional）。
 * 此檔只放已確認的間隔／fade 節奏，不另寫位移演算法。
 */

/** Lab Flow Subtle／Preview 目標間隔（約 12.5 fps）。 */
export const FLOW_FRAME_MS_DIR = 80;
/** 降頻下限，對齊 Lab FRAME_MS_NORMAL。 */
export const FLOW_FRAME_MS_MIN = 85;
export const FLOW_ADAPT_SAMPLE_MS = 22;
export const FLOW_ADAPT_MAX_MS = 200;
export const FLOW_ADAPT_MULT = 4;
/** 恢復／卡頓時單幀時間上限，避免 elapsed 大幅跳躍。 */
export const FLOW_DT_CAP_SEC = 0.2;

/**
 * 靜態退回候選 A／B（Owner 暫緩採用，不接入正式 rAF）。
 * A：連續 3 幀 lastSampleMs > 40
 * B：interval 已達 200ms 且連續 5 幀 lastSampleMs > 28
 */
export const FLOW_FALLBACK_FAST_MS = 40;
export const FLOW_FALLBACK_FAST_FRAMES = 3;
export const FLOW_FALLBACK_SLOW_MS = 28;
export const FLOW_FALLBACK_SLOW_FRAMES = 5;

export type FlowFallbackState = {
	fastCount: number;
	slowCount: number;
};

export function createFlowFallbackState(): FlowFallbackState {
	return { fastCount: 0, slowCount: 0 };
}

export function resolveAdaptiveFlowInterval(
	lastSampleMs: number,
	playingInterval = FLOW_FRAME_MS_DIR,
): number {
	if (lastSampleMs > FLOW_ADAPT_SAMPLE_MS) {
		return Math.min(
			FLOW_ADAPT_MAX_MS,
			Math.max(FLOW_FRAME_MS_MIN, Math.round(lastSampleMs * FLOW_ADAPT_MULT)),
		);
	}
	return playingInterval;
}

export function nextFlowFallbackState(
	state: FlowFallbackState,
	lastSampleMs: number,
	intervalMs: number,
): FlowFallbackState {
	const fastCount = lastSampleMs > FLOW_FALLBACK_FAST_MS ? state.fastCount + 1 : 0;
	const slowCount =
		intervalMs >= FLOW_ADAPT_MAX_MS && lastSampleMs > FLOW_FALLBACK_SLOW_MS
			? state.slowCount + 1
			: 0;
	return { fastCount, slowCount };
}

export function shouldFreezeFlow(state: FlowFallbackState): boolean {
	return (
		state.fastCount >= FLOW_FALLBACK_FAST_FRAMES ||
		state.slowCount >= FLOW_FALLBACK_SLOW_FRAMES
	);
}

export function flowFrameDeltaSec(nowMs: number, lastFrameMs: number): number {
	if (lastFrameMs <= 0) return 0;
	return Math.min(FLOW_DT_CAP_SEC, Math.max(0, (nowMs - lastFrameMs) / 1000));
}
