// The hero's light. Two paintings of one place (morning, night) and their masks (sky, clouds, lake)
// are lit in a small shader by a sun and a moon, which can be dragged. The day follows from where
// the sun is: high it is noon, at the hills it is sunset, under them it is night. Changing the theme
// turns both around the lake, so one sets while the other comes up in its place.
// It draws only when something moves. Without WebGL the plain picture and a CSS disc stay.

const IMAGE = { width: 1536, height: 1024 };
/** The far shore, as a share of the picture's height. Under it a sun has set. */
const SHORE = 0.672;
/** The line of the hills against the sky, left to right, in the picture's pixels. */
const HILLS = [
	615, 609, 615, 626, 636, 627, 621, 625, 632, 635, 626, 624, 634, 631, 636, 626, 622, 622, 609, 601,
	588, 577, 576, 585, 588, 574, 562, 552, 559, 569, 579, 583, 583,
];
const SWAP_MS = 2200;

type Point = { x: number; y: number };

const vertex = `
attribute vec2 p;
varying vec2 v;
void main() { v = vec2(p.x * .5 + .5, .5 - p.y * .5); gl_Position = vec4(p, 0., 1.); }`;

// Positions are in picture heights: x 0..1.5, y 0..1 downwards.
const fragment = `
precision highp float;
varying vec2 v;
uniform sampler2D day, night, masks;
uniform vec4 crop;
uniform vec2 sun, moon;
uniform float radius, px;
const float SHORE = ${SHORE};

float mask(vec2 uv, float row) { return texture2D(masks, vec2(uv.x, (clamp(uv.y, .003, .997) + row) / 3.)).r; }
float cloudAt(vec2 q) { return mask(vec2(clamp(q.x / 1.5, 0., 1.), q.y), 1.); }
float luma(vec3 c) { return dot(c, vec3(.3, .59, .11)); }
float hash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
float noise(vec2 p) {
	vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
	return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y);
}
float altitude(vec2 body) { return (SHORE - body.y) / SHORE; }

// How much cloud lies between a point and the light: 0 on the lit rim, 1 deep behind.
float behind(vec2 q, vec2 light) {
	vec2 d = normalize(light - q + 1e-4) * .006;
	float sum = 0., shift = hash(gl_FragCoord.xy + 3.) - .5; // the shift hides the steps
	for (int i = 1; i < 14; i++) sum += cloudAt(q + d * (float(i) + shift)) * (1.1 - float(i) * .062);
	return clamp(sum / 8.6, 0., 1.);
}
// The painting's own relief, lit from the side the light is on.
float relief(sampler2D t, vec2 uv, vec2 q, vec2 light) {
	vec2 d = normalize(light - q + 1e-4) * .0032 / vec2(1.5, 1.);
	return luma(texture2D(t, uv - d).rgb) - luma(texture2D(t, uv + d).rgb);
}
// The broken path of light on the water under a body.
float glitter(vec2 q, vec2 light, float low) {
	float depth = max(q.y - .686, 0.);
	float width = mix(.016, .03, low) + depth * mix(.16, .3, low);
	float ripple = noise(vec2(q.x * (34. - depth * 50.) + 7., q.y * 210.));
	float across = exp(-pow((q.x - light.x) / width, 2.));
	return across * smoothstep(.36, .66, ripple + across * .16) * (1. - depth * 1.4);
}

void main() {
	vec2 uv = v * crop.xy + crop.zw;
	vec2 q = uv * vec2(1.5, 1.);
	vec3 d0 = texture2D(day, uv).rgb, n0 = texture2D(night, uv).rgb;
	float sky = mask(uv, 0.), cloud = mask(uv, 1.);
	float water = mask(uv, 2.) * smoothstep(-.05, .03, d0.b - d0.g);
	float land = (1. - sky) * (1. - water);
	float sunAlt = altitude(sun), moonAlt = altitude(moon);

	// ---------- the day ----------
	float low = 1. - smoothstep(.06, .72, sunAlt);         // 0 at noon, 1 at sunset
	vec2 seen = vec2(sun.x, min(sun.y, SHORE));            // the glow stays where the sun went down
	float far = distance(q, seen);
	vec3 c = d0;
	vec3 lightCol = mix(vec3(1., .97, .88), vec3(1., .66, .34), low);

	// the sky's colours at sunset: gold by the sun, rose above it, lilac at the top; the lake has them too
	float up = clamp((sky > .5 ? SHORE - q.y : (q.y - .686) * 1.7) / SHORE, 0., 1.);
	float near = exp(-pow(length((vec2(q.x, sky > .5 ? q.y : 1.372 - q.y) - seen) * vec2(.75, 1.25)) / .5, 2.));
	vec3 dusk = mix(vec3(.99, .74, .56), vec3(.93, .66, .68), smoothstep(.05, .42, up));
	dusk = mix(dusk, vec3(.62, .64, .85), smoothstep(.3, .95, up));
	dusk = mix(dusk, vec3(1., .82, .5), near * .85);
	float grain = luma(d0) / mix(.66, .84, smoothstep(.9, .1, up));
	c = mix(c, dusk * mix(1., grain, .75), low * .86 * max(sky * (1. - cloud * .55), water * .8));

	float shut = behind(q, seen);
	vec3 lit = mix(vec3(1.04, 1.03, 1.), vec3(1.12, .9, .7), low);
	vec3 shadow = mix(vec3(.86, .9, .98), vec3(.74, .6, .7), low);
	c *= mix(vec3(1.), mix(lit, shadow, shut), cloud * mix(.75, 1., low));

	float side = exp(-abs(q.x - seen.x) * 1.5);
	c *= mix(vec3(1.), mix(vec3(.93, .95, .98), vec3(1.07, 1.05, .98), side), land * .8);
	c *= mix(vec3(1.), mix(vec3(.62, .52, .56), vec3(1.02, .78, .56), side), land * low);
	c += relief(day, uv, q, seen) * lightCol * land * mix(.35, 1.1, low) * (.35 + side);

	float shineDay = smoothstep(-.14, .04, sunAlt);
	c += lightCol * (1. - c) * shineDay * (exp(-far * 13.) * .75 + exp(-far * 3.6) * mix(.2, .5, low)) * mix(.35, 1., max(sky, water * .5));
	c += lightCol * glitter(q, sun, low) * water * shineDay * mix(.55, .85, low);

	// ---------- the night ----------
	float moonLow = 1. - smoothstep(.04, .6, moonAlt);
	float shineNight = smoothstep(-.1, .12, moonAlt);
	vec3 moonCol = mix(vec3(.66, .76, .92), vec3(.95, .72, .5), moonLow * .8);
	float farM = distance(q, moon);
	float shutM = behind(q, moon);
	float sideM = exp(-abs(q.x - moon.x) * 1.7);
	vec3 n = n0 * mix(.62, mix(1.02, .8, moonLow), shineNight);
	n *= mix(1., mix(1.45, .66, shutM), cloud * shineNight);
	n += moonCol * cloud * (1. - shutM) * exp(-farM * 2.2) * .2 * shineNight;
	n *= mix(1., mix(.84, 1.22, sideM), land * shineNight);
	n += relief(night, uv, q, moon) * moonCol * land * (.25 + sideM) * 1.1 * shineNight;
	n += moonCol * shineNight * (exp(-farM * farM * 190.) * .36 + exp(-farM * 5.) * .22) * mix(.3, 1., max(sky, water * .4));
	n += mix(vec3(.8, .84, .84), vec3(.95, .76, .55), moonLow * .8) * glitter(q, moon, moonLow * .5) * water * shineNight * .8;

	// ---------- from one to the other, as the sun goes under ----------
	c = mix(c, n, 1. - smoothstep(-.2, .05, sunAlt));

	// the discs, behind the hills and veiled by the clouds
	float veil = sky * (1. - cloud * .8);
	float ds = distance(q, sun);
	c = mix(c, mix(vec3(1., .985, .9), mix(vec3(1., .97, .82), vec3(1., .92, .69), smoothstep(radius * .3, radius, ds)), low), smoothstep(radius + px, radius - px, ds) * veil);
	vec2 m = (q - moon) / radius;
	float seas = smoothstep(.35, .8, noise(m * 1.4 + 4.3) * .7 + noise(m * 3.1 + 1.7) * .3) * .13;
	vec3 face = mix(vec3(.99, .96, .86), vec3(1., .9, .7), moonLow * .8) * (1. - seas);
	c = mix(c, face, smoothstep(radius + px, radius - px, distance(q, moon)) * veil);

	c += (hash(gl_FragCoord.xy) - .5) / 200.;               // no bands in the gradients
	gl_FragColor = vec4(c, 1.);
}`;

const load = async (src: string) => {
	const image = new Image();
	image.src = src;
	await image.decode();
	return image;
};

function program(gl: WebGLRenderingContext) {
	const made = gl.createProgram()!;
	for (const [type, source] of [
		[gl.VERTEX_SHADER, vertex],
		[gl.FRAGMENT_SHADER, fragment],
	] as const) {
		const shader = gl.createShader(type)!;
		gl.shaderSource(shader, source);
		gl.compileShader(shader);
		gl.attachShader(made, shader);
	}
	gl.linkProgram(made);
	if (gl.getProgramParameter(made, gl.LINK_STATUS)) return made;
	if (import.meta.env.DEV) {
		for (const shader of gl.getAttachedShaders(made) ?? []) console.error(gl.getShaderInfoLog(shader));
	}
	return null;
}

export async function startSky(scene: HTMLElement, orb: HTMLElement) {
	const theme = window.kcrzTheme;
	const canvas = scene.querySelector('canvas');
	const gl = canvas?.getContext('webgl', { alpha: false, antialias: false });
	if (!theme || !canvas || !gl) return;
	const made = program(gl);
	if (!made) return;

	const pictures = await Promise.all(
		['/img/hero.webp', '/img/hero-night.webp', '/img/hero-masks.webp'].map(load),
	).catch(() => null);
	if (!pictures) return;

	gl.useProgram(made);
	gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
	gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
	gl.enableVertexAttribArray(gl.getAttribLocation(made, 'p'));
	gl.vertexAttribPointer(gl.getAttribLocation(made, 'p'), 2, gl.FLOAT, false, 0, 0);
	const at = (name: string) => gl.getUniformLocation(made, name);
	const uniform = {
		crop: at('crop'),
		sun: at('sun'),
		moon: at('moon'),
		radius: at('radius'),
		px: at('px'),
	};
	pictures.forEach((picture, unit) => {
		gl.activeTexture(gl.TEXTURE0 + unit);
		gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
		for (const wrap of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) {
			gl.texParameteri(gl.TEXTURE_2D, wrap, gl.CLAMP_TO_EDGE);
		}
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
		gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, picture);
		gl.uniform1i(at(['day', 'night', 'masks'][unit]), unit);
	});

	const still = matchMedia('(prefers-reduced-motion: reduce)');
	let dark = theme.dark();
	/** The box of the scene and how the picture covers it, in CSS pixels. */
	let box = { width: 1, height: 1, scale: 1, left: 0, top: 0 };
	/** Where the body in the sky is, as shares of the box; where it is going while dragged. */
	let place: Point = { x: 0, y: 0 };
	let goal: Point | null = null;
	let moved = false;
	let dragging = false;
	/** `way` is 1 clockwise, -1 back again. */
	let swap: { start: number; from: Point; to: Point; way: number } | null = null;
	let frame = 0;
	let visible = true;
	const hero = scene.parentElement!;

	/** Where the stylesheet puts the disc. */
	const home = (): Point => {
		orb.style.left = orb.style.top = '';
		return { x: orb.offsetLeft / box.width, y: orb.offsetTop / box.height };
	};
	/** The far shore on the screen, in shares of the box. */
	const shore = () => (box.top + SHORE * IMAGE.height * box.scale) / box.height;

	/** Whether a disc is behind the hills there, but for a rim. */
	const hasSet = (point: Point) => {
		const [x, y] = inPicture(point);
		const along = Math.min(Math.max((x / 1.5) * (HILLS.length - 1), 0), HILLS.length - 1.001);
		const i = Math.floor(along);
		const hill = HILLS[i] + (HILLS[i + 1] - HILLS[i]) * (along - i);
		return y > hill / IMAGE.height + (orb.offsetWidth / 7) / (IMAGE.height * box.scale);
	};

	const measure = () => {
		const width = scene.clientWidth;
		const height = scene.clientHeight;
		// As `object-fit: cover; object-position: 50% 100%` does.
		const scale = Math.max(width / IMAGE.width, height / IMAGE.height);
		box = {
			width,
			height,
			scale,
			left: (width - IMAGE.width * scale) / 2,
			top: height - IMAGE.height * scale,
		};
		// The picture is 1536 wide: more than about two million pixels show nothing new.
		const ratio = Math.min(devicePixelRatio, Math.sqrt(2.2e6 / (width * height)));
		canvas.width = Math.round(width * ratio);
		canvas.height = Math.round(height * ratio);
		gl.viewport(0, 0, canvas.width, canvas.height);
		if (!moved) place = home();
	};

	const inPicture = ({ x, y }: Point): [number, number] => {
		const unit = IMAGE.height * box.scale;
		return [(x * box.width - box.left) / unit, (y * box.height - box.top) / unit];
	};
	/** A place on the round trip about the lake: `turn` 0 is the place itself, 1 is under the lake. */
	const around = (point: Point, turn: number): Point => {
		const centre = { x: 0.5, y: shore() + 0.1 };
		const angle = turn * Math.PI;
		const ratio = box.width / box.height;
		const dx = (point.x - centre.x) * ratio;
		const dy = point.y - centre.y;
		return {
			x: centre.x + (dx * Math.cos(angle) - dy * Math.sin(angle)) / ratio,
			y: centre.y + dx * Math.sin(angle) + dy * Math.cos(angle),
		};
	};

	const draw = (now: number) => {
		frame = 0;
		let above = place;
		let below = around(place, 1);
		if (swap) {
			const t = Math.min((now - swap.start) / SWAP_MS, 1);
			const eased = t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;
			above = around(swap.to, (eased - 1) * swap.way);
			below = around(swap.from, eased * swap.way);
			if (t === 1) {
				swap = null;
				hero.removeAttribute('data-swap');
			}
		} else if (goal) {
			// The disc comes after the pointer, so the light changes smoothly.
			const dx = goal.x - place.x;
			const dy = goal.y - place.y;
			const step = still.matches ? 1 : 0.28;
			place = { x: place.x + dx * step, y: place.y + dy * step };
			above = place;
			below = around(place, 1);
			if (Math.abs(dx) + Math.abs(dy) < 0.0004) goal = null;
		}
		orb.style.left = `${above.x * 100}%`;
		orb.style.top = `${above.y * 100}%`;

		const unit = IMAGE.height * box.scale;
		const [sun, moon] = dark ? [below, above] : [above, below];
		gl.uniform4f(
			uniform.crop,
			box.width / (IMAGE.width * box.scale),
			box.height / unit,
			-box.left / (IMAGE.width * box.scale),
			-box.top / unit,
		);
		gl.uniform2f(uniform.sun, ...inPicture(sun));
		gl.uniform2f(uniform.moon, ...inPicture(moon));
		gl.uniform1f(uniform.radius, orb.offsetWidth / 4 / unit);
		gl.uniform1f(uniform.px, (0.75 * box.width) / canvas.width / unit);
		gl.drawArrays(gl.TRIANGLES, 0, 3);
		if (swap || goal) request();
	};
	const request = () => {
		frame ||= requestAnimationFrame(draw);
	};

	window.addEventListener('kcrz:theme', () => {
		if (theme.dark() === dark) return;
		dark = !dark;
		const turns = visible && !still.matches;
		// First of all, before anything asks for the layout: the page's colours wait for the sunset.
		hero.toggleAttribute('data-swap', turns);
		// A sun that was dragged under the hills has set: the moon comes up at the usual place.
		const from = place;
		if (hasSet(place)) {
			moved = false;
			place = home();
		}
		goal = null;
		dragging = false;
		// Switched back half-way, they return the way they came.
		const now = performance.now();
		const done = swap ? Math.min((now - swap.start) / SWAP_MS, 1) : 1;
		swap = turns
			? { start: now - (1 - done) * SWAP_MS, from, to: place, way: swap ? -swap.way : 1 }
			: null;
		request();
	});

	let grip: Point = { x: 0, y: 0 };
	orb.addEventListener('pointerdown', (event) => {
		if (event.button !== 0 || swap) return;
		event.preventDefault();
		orb.setPointerCapture(event.pointerId);
		dragging = moved = true;
		grip = {
			x: event.clientX - place.x * box.width,
			y: event.clientY - place.y * box.height,
		};
	});
	orb.addEventListener('pointermove', (event) => {
		if (!dragging) return;
		const clamp = (value: number, from: number, to: number) => Math.min(Math.max(value, from), to);
		goal = {
			x: clamp((event.clientX - grip.x) / box.width, 0.02, 0.98),
			y: clamp((event.clientY - grip.y) / box.height, 30 / box.height, shore() + 0.05),
		};
		request();
	});
	const drop = () => {
		if (!dragging) return;
		dragging = false;
		const end = goal ?? place;
		if (hasSet(end)) {
			place = end;
			theme.toggle();
		}
	};
	orb.addEventListener('pointerup', drop);
	orb.addEventListener('pointercancel', drop);

	canvas.addEventListener('webglcontextlost', () => hero.removeAttribute('data-lit'));
	new ResizeObserver(() => {
		measure();
		// At once: a resized canvas is empty until it is drawn.
		draw(performance.now());
	}).observe(scene);
	measure();
	draw(performance.now());
	new IntersectionObserver(([entry]) => (visible = entry.isIntersecting)).observe(scene);
	hero.setAttribute('data-lit', '');
}
