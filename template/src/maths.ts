export const PI = Math.PI;
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
/** 0 before a, 1 after b, a soft change in between */
export const step = (a: number, b: number, x: number) => {
	const k = clamp01((x - a) / (b - a));
	return k * k * (3 - 2 * k);
};
/** Random numbers that are the same on every run, so every frame shows the same field. */
export const seeded = (seed: number) => () => {
	seed = (seed + 0x6d2b79f5) | 0;
	let x = Math.imul(seed ^ (seed >>> 15), 1 | seed);
	x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
	return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
};
