/**
 * Year Progress 2.0 B3 — 分享網址不再帶 theme。
 * 舊 ?theme= 由頁面靜默忽略，不在此解析、寫回或同步到 history。
 */

export function buildYearProgressShareUrl(origin: string, pathname: string): string {
	const url = new URL(pathname, origin);
	url.search = "";
	url.hash = "";
	return url.toString();
}

export function shareUrlHasThemeParam(shareUrl: string): boolean {
	return new URL(shareUrl).searchParams.has("theme");
}
