interface Window {
	/** Set by the inline script in BaseHead.astro, before the first paint. */
	kcrzTheme?: { dark(): boolean; art(): void; toggle(): void };
}
