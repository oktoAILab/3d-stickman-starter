/**
 * The stickman, drawn as SVG. A face is a set of numbers and a pose is a set of points, so both can blend from one to the next.
 * Units: the head has radius 100 and (0, 0) is the middle of the head. The feet stand at y = 540.
 */
import React from 'react';
import {PI, lerp} from './maths';
import type {FaceName} from './types';

export const INK = '#1b1626';
const SKIN = '#fffdf5';

export type Face = {
	eye: 'dot' | 'wide';
	mouth: 'flat' | 'smile' | 'o';
	/** brow height above the eyes */
	browY: number;
	browArch: number;
	/** where the eyes look, -1 to 1 */
	lookX: number;
	lookY: number;
	eyeSize: number;
	mouthSize: number;
};

export const FACES: Record<FaceName, Face> = {
	neutral: {eye: 'dot', mouth: 'flat', browY: 36, browArch: 6, lookX: 0, lookY: 0, eyeSize: 1, mouthSize: 0.8},
	happy: {eye: 'dot', mouth: 'smile', browY: 38, browArch: 11, lookX: 0, lookY: 0, eyeSize: 1.1, mouthSize: 1.15},
	shocked: {eye: 'wide', mouth: 'o', browY: 50, browArch: 10, lookX: 0, lookY: 0, eyeSize: 1.2, mouthSize: 1.3},
};

export const mixFace = (a: Face, b: Face, k: number): Face => ({
	eye: k < 0.5 ? a.eye : b.eye,
	mouth: k < 0.5 ? a.mouth : b.mouth,
	browY: lerp(a.browY, b.browY, k),
	browArch: lerp(a.browArch, b.browArch, k),
	lookX: lerp(a.lookX, b.lookX, k),
	lookY: lerp(a.lookY, b.lookY, k),
	eyeSize: lerp(a.eyeSize, b.eyeSize, k),
	mouthSize: lerp(a.mouthSize, b.mouthSize, k),
});

type P = [number, number];
export type Pose = {handL: P; elbowL: P; handR: P; elbowR: P; footL: P; kneeL: P; footR: P; kneeR: P; lift: number; /** pointing finger: -1 left hand, 1 right hand, 0 none */ finger: number};

const LEGS = {footL: [-42, 540] as P, kneeL: [-34, 430] as P, footR: [42, 540] as P, kneeR: [34, 430] as P, lift: 0, finger: 0};
export const STAND: Pose = {...LEGS, handL: [-106, 300], elbowL: [-98, 222], handR: [106, 300], elbowR: [98, 222]};
const POINT_RIGHT: Pose = {...LEGS, handL: [-80, 290], elbowL: [-132, 220], handR: [202, 174], elbowR: [140, 168], finger: 1};
const POINT_LEFT: Pose = {...LEGS, handR: [80, 290], elbowR: [132, 220], handL: [-202, 174], elbowL: [-140, 168], finger: -1};
export const pointPose = (side: 'left' | 'right') => (side === 'left' ? POINT_LEFT : POINT_RIGHT);

/** Metres covered by one full walk cycle (two steps). The feet only stay on the ground if the walk uses this number. */
export const CYCLE_METRES = 0.72;
/** Walking, seen from the side. phase 0 to 1 is two steps, dir 1 is to the right. */
export const walkPose = (phase: number, dir: 1 | -1): Pose => {
	const size = 0.56, hipY = 322, bone = 114;
	const leg = (q: number): {foot: P; knee: P} => {
		const p = q - Math.floor(q), down = p < 0.42;
		const k = down ? p / 0.42 : (p - 0.42) / 0.58;
		const x = (down ? 98 - 196 * k : -98 + 196 * k * k * (3 - 2 * k)) * size;
		const y = down ? 540 : 540 - Math.sin(PI * Math.pow(k, 0.8)) * 62 * size;
		const far = Math.hypot(x, y - hipY), d = Math.min(far, bone * 2 - 1), ux = x / far, uy = (y - hipY) / far;
		const h = Math.sqrt(Math.max(0, bone * bone - (d / 2) * (d / 2)));
		return {foot: [x * dir, y], knee: [((ux * d) / 2 + uy * h) * dir, hipY + (uy * d) / 2 - ux * h]};
	};
	const L = leg(phase), R = leg(phase + 0.5), swing = Math.cos(2 * PI * phase) * size;
	const arm = (s: number, side: number): {hand: P; elbow: P} => ({hand: [side * 88 + dir * (10 + s * 62), 290 - Math.abs(s) * 26], elbow: [side * 94 + dir * (s * 26 - 8), 220]});
	const l = arm(-swing, -1), r = arm(swing, 1);
	return {footL: L.foot, kneeL: L.knee, footR: R.foot, kneeR: R.knee, handL: l.hand, elbowL: l.elbow, handR: r.hand, elbowR: r.elbow, lift: Math.abs(Math.sin(2 * PI * phase)) * 8, finger: 0};
};

export const mixPose = (a: Pose, b: Pose, k: number): Pose => {
	const m = (p: P, q: P): P => [lerp(p[0], q[0], k), lerp(p[1], q[1], k)];
	return {handL: m(a.handL, b.handL), elbowL: m(a.elbowL, b.elbowL), handR: m(a.handR, b.handR), elbowR: m(a.elbowR, b.elbowR), footL: m(a.footL, b.footL), kneeL: m(a.kneeL, b.kneeL), footR: m(a.footR, b.footR), kneeR: m(a.kneeR, b.kneeR), lift: lerp(a.lift, b.lift, k), finger: lerp(a.finger, b.finger, k)};
};

const Eye: React.FC<{f: Face; side: -1 | 1; blink: number}> = ({f, side, blink}) => {
	const x = side * 34, y = -6, s = f.eyeSize, open = Math.max(0.08, 1 - blink);
	if (f.eye === 'wide')
		return (
			<g>
				<ellipse cx={x} cy={y} rx={23 * s} ry={24 * s * open} fill="#fff" stroke={INK} strokeWidth={6.5} />
				<ellipse cx={x + f.lookX * 9} cy={y + f.lookY * 8} rx={7} ry={7.5 * open} fill={INK} />
			</g>
		);
	return <ellipse cx={x + f.lookX * 11} cy={y + f.lookY * 11} rx={9.5 * s} ry={10.5 * s * open} fill={INK} />;
};

const Brow: React.FC<{f: Face; side: -1 | 1}> = ({f, side}) => {
	const y = -6 - f.browY, a = f.browArch;
	return <path d={`M ${side * 14 + f.lookX * 6} ${y + a * 0.2} Q ${side * 34 + f.lookX * 6} ${y - a} ${side * 54 + f.lookX * 6} ${y + a * 0.6}`} fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" />;
};

const Mouth: React.FC<{f: Face}> = ({f}) => {
	const line = {fill: 'none', stroke: INK, strokeWidth: 7.5, strokeLinecap: 'round' as const};
	return (
		<g transform={`translate(0 44) scale(${f.mouthSize})`}>
			{f.mouth === 'flat' ? <path d="M -18 2 L 18 0" {...line} /> : null}
			{f.mouth === 'smile' ? <path d="M -28 -6 Q 0 24 28 -6" {...line} /> : null}
			{f.mouth === 'o' ? <ellipse cx={0} cy={6} rx={11} ry={15} fill="#b8434a" stroke={INK} strokeWidth={6} /> : null}
		</g>
	);
};

const Body: React.FC<{shirt: string}> = ({shirt}) => {
	const d = 'M -78 156 Q -78 96 0 96 Q 78 96 78 156 L 84 260 Q 84 330 0 330 Q -84 330 -84 260 Z';
	return (
		<g>
			<clipPath id="body"><path d={d} /></clipPath>
			<path d={d} fill={shirt} />
			<g clipPath="url(#body)">
				<path d="M 35 96 L 101 96 L 101 330 L 48 330 Z" fill="#000" opacity={0.14} />
				<path d="M -33 98 Q 0 140 33 98" fill="none" stroke={INK} strokeWidth={6} opacity={0.55} />
				<path d="M -67 150 Q -74 220 -70 290" fill="none" stroke="#fff" strokeWidth={9} strokeLinecap="round" opacity={0.22} />
			</g>
			<path d={d} fill="none" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
		</g>
	);
};

export type Drawing = {
	shirt: string;
	hair: string;
	face: Face;
	pose: Pose;
	/** 0 open, 1 shut */
	blink: number;
	/** head turned to a side, -1 to 1 */
	turn: number;
	/** body leaning, in degrees */
	lean: number;
};

export const Stickman: React.FC<Drawing> = ({shirt, hair, face, pose, blink, turn, lean}) => {
	const limb = (a: P, b: P, c: P, width: number) => <path d={`M ${a} L ${b} L ${c}`} fill="none" stroke={INK} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />;
	const toe = (side: number) => (Math.abs(turn) > 0.5 ? Math.sign(turn) * 12 : side * 10);
	return (
		<g transform={`translate(0 ${-pose.lift}) rotate(${lean} 0 330)`}>
			<g transform={`translate(0 ${pose.lift})`}>
				{limb([-12, 318], pose.kneeL, pose.footL, 12)}
				{limb([12, 318], pose.kneeR, pose.footR, 12)}
				<ellipse cx={pose.footL[0] + toe(-1)} cy={pose.footL[1]} rx={20} ry={8} fill={INK} />
				<ellipse cx={pose.footR[0] + toe(1)} cy={pose.footR[1]} rx={20} ry={8} fill={INK} />
			</g>
			<Body shirt={shirt} />
			{limb([-72, 140], pose.elbowL, pose.handL, 11)}
			{limb([72, 140], pose.elbowR, pose.handR, 11)}
			{pose.finger < 0 ? <path d={`M ${pose.handL} l ${36 * pose.finger} ${4 * pose.finger}`} stroke={INK} strokeWidth={10} strokeLinecap="round" /> : null}
			{pose.finger > 0 ? <path d={`M ${pose.handR} l ${36 * pose.finger} ${-4 * pose.finger}`} stroke={INK} strokeWidth={10} strokeLinecap="round" /> : null}
			<circle cx={pose.handL[0]} cy={pose.handL[1]} r={15} fill={INK} />
			<circle cx={pose.handR[0]} cy={pose.handR[1]} r={15} fill={INK} />
			<radialGradient id="skin" cx="36%" cy="30%" r="78%">
				<stop offset="0" stopColor={SKIN} />
				<stop offset="0.5" stopColor={SKIN} />
				<stop offset="1" stopColor="#b4c8e8" />
			</radialGradient>
			<clipPath id="head"><circle r={100} /></clipPath>
			<circle r={100} fill="url(#skin)" />
			<g clipPath="url(#head)">
				<path d="M -99 4 Q -106 -70 -52 -94 Q 0 -112 52 -94 Q 106 -70 99 4 Q 90 -14 82 -44 Q 46 -72 4 -74 Q -42 -74 -72 -52 Q -84 -18 -86 18 Q -94 18 -99 4 Z" fill={hair} />
			</g>
			<circle r={100} fill="none" stroke={INK} strokeWidth={10} />
			<g transform={`translate(${turn * 24} ${face.lookY * 13})`}>
				<Eye f={face} side={-1} blink={blink} />
				<Eye f={face} side={1} blink={blink} />
				<Brow f={face} side={-1} />
				<Brow f={face} side={1} />
				<Mouth f={face} />
			</g>
		</g>
	);
};
