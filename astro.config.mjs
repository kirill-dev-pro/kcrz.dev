// @ts-check

import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { defineConfig, fontProviders } from 'astro/config';
import { serializeSitemapItem, sitemapXmlIntegration } from './src/utils/sitemap';

// https://astro.build/config
export default defineConfig({
	site: 'https://kcrz.dev',
	integrations: [
		mdx(),
		sitemap({
			// The 404 page is served for every missing URL; it has no address of its own to list.
			filter: (page) => !page.endsWith('/404/'),
			serialize: serializeSitemapItem,
		}),
		sitemapXmlIntegration(),
	],
	markdown: {
		shikiConfig: {
			theme: 'dark-plus',
			wrap: false,
		},
	},
	fonts: [
		{
			provider: fontProviders.google(),
			name: 'Ubuntu Sans Mono',
			cssVariable: '--font-ubuntu-mono',
			weights: ['400 700'],
			styles: ['normal', 'italic'],
			subsets: ['latin', 'latin-ext', 'cyrillic'],
			fallbacks: ['Source Code Pro', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
		},
	],
});
