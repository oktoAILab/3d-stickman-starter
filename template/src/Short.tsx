/** The short: field, stickman, camera, captions and sound, all driven by story.ts. */
import {Audio} from '@remotion/media';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {DepthOfField, EffectComposer, N8AO, ToneMapping, Vignette} from '@react-three/postprocessing';
import {ToneMappingMode} from 'postprocessing';
import React from 'react';
import {AbsoluteFill, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import * as THREE from 'three';
import {drawingAt, placeAt, shotAt} from './acting';
import {Field, useFieldFiles, type FieldFiles} from './Field';
import {lerp, step} from './maths';
import {INK} from './Stickman';
import {StickmanInField} from './StickmanInField';
import {STORY} from './story';

/** a place evened out over a second, so that the camera starts and stops softly */
const calm = (place: (t: number) => number, t: number) => Array.from({length: 11}, (_, i) => place(Math.max(0, t - 0.5 + i * 0.1))).reduce((a, b) => a + b, 0) / 11;
/** the wide camera waits where he will arrive and lets him walk in; it only moves along when he is further away than this */
const WAIT = 1.9;

const Camera: React.FC<{t: number}> = ({t}) => {
	const cam = useThree((s) => s.camera) as THREE.PerspectiveCamera;
	const {camera, k, to} = shotAt(STORY, t);
	// a little room on the side he points to
	const x = calm((q) => placeAt(STORY, q), t) + 0.14 * drawingAt(STORY, t).drawing.pose.finger;
	if (camera === 'wide') {
		const end = placeAt(STORY, to - 0.01), at = calm((q) => { const p = placeAt(STORY, q); return Math.max(p - WAIT, Math.min(p + WAIT, end)); }, t);
		cam.fov = 40; cam.position.set(at + lerp(0.45, 0.2, k), 1.2, lerp(6.3, 5.8, k)); cam.lookAt(at, 1.22, 0);
	}
	if (camera === 'push') { const e = k * k * (3 - 2 * k); cam.fov = 40; cam.position.set(x + lerp(0.5, 0.2, e), lerp(1.15, 1.25, e), lerp(5.2, 3.7, e)); cam.lookAt(x + 0.08, lerp(1.08, 1.2, e), 0); }
	if (camera === 'closeup') { cam.fov = 38; cam.position.set(x + lerp(0.22, 0.08, k), 1.4, lerp(2.25, 1.9, k)); cam.lookAt(x, 1.42, 0); }
	cam.updateProjectionMatrix(); cam.updateMatrixWorld();
	return null;
};

const World: React.FC<{t: number; files: FieldFiles}> = ({t, files}) => {
	const man = drawingAt(STORY, t), close = shotAt(STORY, t).camera === 'closeup';
	return (
		<>
			<Camera t={t} />
			<Field t={t} files={files} centre={man.x} />
			<StickmanInField {...man} />
			<EffectComposer multisampling={4}>
				<N8AO aoRadius={0.35} intensity={1.1} distanceFalloff={1} />
				<DepthOfField target={[man.x, 1.1, 0]} focalLength={0.045} bokehScale={close ? 3.4 : 2.4} />
				<Vignette offset={0.32} darkness={0.38} />
				<ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
			</EffectComposer>
		</>
	);
};

const Captions: React.FC<{t: number}> = ({t}) => {
	const c = STORY.captions.find((q) => t >= q.from && t < q.to);
	if (!c) return null;
	return (
		<div style={{position: 'absolute', left: 70, right: 70, top: 1420, textAlign: 'center', fontFamily: 'Arial, Helvetica, sans-serif', fontWeight: 900, fontSize: 84, lineHeight: 1.1, color: '#fff', WebkitTextStroke: `16px ${INK}`, paintOrder: 'stroke fill', opacity: 1 - step(c.to - 0.12, c.to, t), transform: `scale(${0.92 + 0.08 * step(0, 0.1, t - c.from)})`}}>
			{c.text}
		</div>
	);
};

export const Short: React.FC = () => {
	const {fps, width, height} = useVideoConfig(), t = useCurrentFrame() / fps, files = useFieldFiles();
	return (
		<AbsoluteFill style={{background: '#9fd0f5'}}>
			{files ? (
				<ThreeCanvas width={width} height={height} shadows={{type: THREE.PCFSoftShadowMap}} style={{filter: 'brightness(1.08) saturate(1.16) contrast(1.03)'}} camera={{fov: 40, near: 0.05, far: 900, position: [0, 1, 6]}}>
					<World t={t} files={files} />
				</ThreeCanvas>
			) : null}
			<Captions t={t} />
			{STORY.sound ? <Audio src={staticFile(STORY.sound)} /> : null}
		</AbsoluteFill>
	);
};
