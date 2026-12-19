import fs from 'node:fs';
import path from 'node:path';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';

// Open Graph pictures in the site's own look: Allo on paper, the summer fields of the home page.
// Satori reads neither woff2 nor variable axes, so the fonts are static instances of Allo
// (src/assets/og-fonts: sharp bold for headings, rounded bold for the emphasised words,
// friendly regular for text), Latin and Cyrillic.

function readAsset(dir: string, filename: string): Buffer {
	const cwdPath = path.resolve(process.cwd(), 'src/assets', dir, filename);
	if (fs.existsSync(cwdPath)) return fs.readFileSync(cwdPath);
	return fs.readFileSync(new URL(`../assets/${dir}/${filename}`, import.meta.url));
}

const dataUri = (dir: string, filename: string, mime: string) =>
	`data:${mime};base64,${readAsset(dir, filename).toString('base64')}`;

const fonts = [
	{ name: 'Allo', data: readAsset('og-fonts', 'Allo-Bold.ttf'), weight: 700 as const, style: 'normal' as const },
	{ name: 'Allo Round', data: readAsset('og-fonts', 'Allo-BoldRound.ttf'), weight: 700 as const, style: 'normal' as const },
	{ name: 'Allo', data: readAsset('og-fonts', 'Allo-Regular.ttf'), weight: 400 as const, style: 'normal' as const },
];

const heroImage = dataUri('og', 'hero.jpg', 'image/jpeg');
const fieldsImage = dataUri('og', 'fields.jpg', 'image/jpeg');
const avatarImage = dataUri('og', 'kcrz.png', 'image/png');

const PAPER = '#f6f0e2';
const INK = '#22303a';
const INK_SOFT = '#3d4a53';
const MUTE = '#6c767b';
const GREEN = '#3f7a33';

type Node = { type: string; props: Record<string, unknown> };
const h = (type: string, style: Record<string, unknown>, children?: unknown, extra: Record<string, unknown> = {}): Node => ({
	type,
	props: { style, children, ...extra },
});

// Allo has no Chinese, Japanese or Korean: those letters come from Noto Sans SC, fetched from
// Google Fonts for exactly the characters a picture needs (the build is online for fonts anyway).
async function googleFont(family: string, weight: number, text: string): Promise<ArrayBuffer | null> {
	const css = await fetch(
		`https://fonts.googleapis.com/css2?family=${encodeURIComponent(family)}:wght@${weight}&text=${encodeURIComponent(text)}`,
	).then((r) => (r.ok ? r.text() : ''));
	const url = css.match(/src: url\((.+?)\) format\('(?:opentype|truetype)'\)/)?.[1];
	return url ? fetch(url).then((r) => (r.ok ? r.arrayBuffer() : null)) : null;
}

async function loadAdditionalAsset(code: string, segment: string) {
	if (code === 'emoji') return '';
	const loaded = await Promise.all(
		([400, 700] as const).map(async (weight) => {
			const data = await googleFont('Noto Sans SC', weight, segment).catch(() => null);
			return data ? { name: `Noto Sans SC ${code}`, data, weight, style: 'normal' as const } : null;
		}),
	);
	return loaded.filter((font) => font !== null);
}

/** Cut at a word, so a description never stops in the middle of one. */
function clip(text: string, max: number): string {
	if (text.length <= max) return text;
	const space = text.lastIndexOf(' ', max - 1);
	const cut = space > max * 0.6 ? space : max - 1;
	return `${text.slice(0, cut).replace(/[\s,.;:—–-]+$/u, '')}…`;
}

async function render(tree: Node): Promise<Buffer> {
	const svg = await satori(tree as Parameters<typeof satori>[0], {
		width: 1200,
		height: 630,
		fonts,
		loadAdditionalAsset,
	});
	return Buffer.from(new Resvg(svg, { fitTo: { mode: 'width', value: 1200 } }).render().asPng());
}

/** The pill of the header: kcrz's round picture and a word. */
function mark(label: string): Node {
	return h(
		'div',
		{
			display: 'flex',
			alignItems: 'center',
			gap: '12px',
			padding: '9px 20px 9px 10px',
			borderRadius: '999px',
			backgroundColor: 'rgba(255, 255, 255, 0.72)',
			fontFamily: 'Allo Round',
			fontSize: '26px',
			color: INK,
		},
		[
			h('img', { width: '34px', height: '34px', borderRadius: '50%' }, undefined, { src: avatarImage, width: 34, height: 34 }),
			h('div', { display: 'flex' }, label),
		],
	);
}

export interface ArticleOgOptions {
	title: string;
	description?: string;
	date?: Date | string;
	category?: string;
	badge?: string;
}

function formatDate(d?: Date | string): string {
	if (!d) return '';
	const date = typeof d === 'string' ? new Date(d) : d;
	if (Number.isNaN(date.getTime())) return '';
	return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

/** A post: its title and description on the paper, the fields along the bottom. */
export async function generateArticleOgImage(options: ArticleOgOptions): Promise<Buffer> {
	const { title, description = '', date } = options;
	const formattedDate = formatDate(date);
	const text = clip(description, 116);
	const titleSize = title.length <= 36 ? 76 : title.length <= 64 ? 62 : 52;

	return render(
		h(
			'div',
			{
				display: 'flex',
				flexDirection: 'column',
				width: '100%',
				height: '100%',
				position: 'relative',
				backgroundColor: PAPER,
				fontFamily: 'Allo',
				color: INK,
			},
			[
				h('img', { position: 'absolute', left: 0, bottom: 0, width: '1200px', height: '260px' }, undefined, {
					src: fieldsImage,
					width: 1200,
					height: 260,
				}),
				h('div', {
					position: 'absolute',
					left: 0,
					bottom: '120px',
					width: '1200px',
					height: '140px',
					backgroundImage: `linear-gradient(to bottom, ${PAPER}, rgba(246, 240, 226, 0))`,
				}),
				h(
					'div',
					{ display: 'flex', flexDirection: 'column', padding: '60px 76px 0', width: '100%' },
					[
						h('div', { display: 'flex', alignItems: 'center', justifyContent: 'space-between' }, [
							mark('kcrz · Blog'),
							h('div', { display: 'flex', fontSize: '24px', color: MUTE }, formattedDate),
						]),
						h(
							'div',
							{
								display: 'flex',
								marginTop: '46px',
								maxWidth: '1000px',
								fontSize: `${titleSize}px`,
								fontWeight: 700,
								letterSpacing: `${-titleSize * 0.04}px`,
								lineHeight: 1.02,
							},
							title,
						),
						text
							? h(
									'div',
									{
										display: 'flex',
										marginTop: '22px',
										maxWidth: '900px',
										fontSize: '27px',
										fontWeight: 400,
										lineHeight: 1.4,
										color: INK_SOFT,
									},
									text,
								)
							: h('div', { display: 'flex' }),
					],
				),
			],
		),
	);
}

/** The site: the morning over the fields and the lake, the headline on the sky. */
export async function generateSiteOgImage(): Promise<Buffer> {
	return render(
		h(
			'div',
			{
				display: 'flex',
				flexDirection: 'column',
				justifyContent: 'space-between',
				width: '100%',
				height: '100%',
				position: 'relative',
				padding: '64px 76px 56px',
				fontFamily: 'Allo',
				color: INK,
			},
			[
				h('img', { position: 'absolute', left: 0, top: 0, width: '1200px', height: '630px' }, undefined, {
					src: heroImage,
					width: 1200,
					height: 630,
				}),
				h(
					'div',
					{
						display: 'flex',
						flexDirection: 'column',
						fontSize: '92px',
						fontWeight: 700,
						letterSpacing: '-4px',
						lineHeight: 0.95,
					},
					[
						h('div', { display: 'flex' }, 'kcrz, building'),
						h('div', { display: 'flex' }, 'agentic tools for'),
						h('div', { display: 'flex', fontFamily: 'Allo Round', color: GREEN }, 'peaceful work.'),
					],
				),
				h('div', { display: 'flex' }, [mark('kcrz.dev')]),
			],
		),
	);
}
