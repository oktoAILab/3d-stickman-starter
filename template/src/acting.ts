/** Turns the story (what happens when) into one drawing per frame: place, pose, face and look. */
import {clamp01, lerp, step} from './maths';
import {CYCLE_METRES, FACES, STAND, mixFace, mixPose, pointPose, walkPose, type Drawing, type Face, type Pose} from './Stickman';
import type {Act, Story} from './types';

const SPEED = 1.1;   // metres a second

/** where he stands when act i begins, and how far his feet have walked by then */
const startOf = (s: Story, i: number) => {
	let x = s.startAt, walked = 0;
	for (let j = 0; j < i; j++) {
		const a = s.acts[j];
		if (a.do !== 'walk') continue;
		const way = (a.to ?? x) - x, far = Math.min(Math.abs(way), SPEED * (s.acts[j + 1].from - a.from));
		x += Math.sign(way) * far; walked += far;
	}
	return {x, walked};
};

const indexAt = (list: {from: number}[], t: number) => {
	let i = 0;
	while (i + 1 < list.length && t >= list[i + 1].from) i++;
	return i;
};

type Moment = {x: number; pose: Pose; face: Face; turn: number; lean: number};
const actAt = (s: Story, i: number, t: number): Moment => {
	const a: Act = s.acts[i], start = startOf(s, i), way = a.do === 'walk' ? (a.to ?? start.x) - start.x : 0;
	const dir = way < 0 ? -1 : 1, far = Math.min(Math.abs(way), SPEED * Math.max(0, t - a.from));
	const arrived = way === 0 ? 1 : step(0, 0.22, t - a.from - Math.abs(way) / SPEED);
	const pose = a.do === 'point' ? pointPose(a.side ?? 'right') : way === 0 ? STAND : mixPose(walkPose((start.walked + far) / CYCLE_METRES, dir), STAND, arrived);
	const ahead = a.do === 'point' ? (a.side === 'left' ? -1 : 1) : way === 0 ? 0 : dir * (1 - arrived);
	const lookX = a.look === 'left' ? -1 : a.look === 'right' ? 1 : a.look ? 0 : ahead;
	const lookY = a.look === 'up' ? -1 : a.look === 'down' ? 1 : 0;
	const face = {...FACES[a.face ?? 'neutral'], lookX, lookY};
	return {x: start.x + dir * far, pose, face, turn: a.do === 'walk' ? lerp(dir * 0.85, lookX * 0.85, arrived) : lookX * 0.85, lean: a.do === 'walk' ? dir * 2 * (1 - arrived) : 0};
};

export const placeAt = (s: Story, t: number) => actAt(s, indexAt(s.acts, t), t).x;

export const drawingAt = (s: Story, t: number): {x: number; y: number; drawing: Drawing} => {
	const i = indexAt(s.acts, t), now = actAt(s, i, t), since = t - s.acts[i].from;
	const shocked = s.acts[i].face === 'shocked';
	let {pose, face, turn, lean} = now, y = 0;
	if (i > 0) {
		const before = actAt(s, i - 1, s.acts[i].from), k = step(0, 0.26, since);
		pose = mixPose(before.pose, pose, k);
		turn = lerp(before.turn, turn, k);
		lean = lerp(before.lean, lean, k);
		face = mixFace(before.face, face, step(0, shocked ? 0.1 : 0.18, since));
		// a small jump when the shock hits
		if (shocked && s.acts[i - 1].face !== 'shocked') y = 0.09 * Math.sin(Math.PI * clamp01(since / 0.28));
	}
	const blink = shocked ? 0 : Math.max(0, 1 - Math.abs((t % 2.7) - 1.6) / 0.09);
	return {x: now.x, y, drawing: {...s.stickman, pose, face, turn, blink, lean: lean + 0.7 * Math.sin(t * 1.7)}};
};

export const shotAt = (s: Story, t: number) => {
	const i = indexAt(s.shots, t), from = s.shots[i].from, to = s.shots[i + 1]?.from ?? s.seconds;
	return {camera: s.shots[i].camera, to, k: clamp01((t - from) / Math.max(0.1, to - from))};
};
