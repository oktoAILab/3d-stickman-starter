/** Puts the drawn stickman into the 3D field: he stands upright, faces the camera, takes the light and throws a shadow. */
import {useThree} from '@react-three/fiber';
import React, {useLayoutEffect, useMemo, useRef} from 'react';
// @ts-expect-error react-dom has no type files in this project
import {renderToStaticMarkup} from 'react-dom/server';
import {cancelRender, continueRender, delayRender} from 'remotion';
import * as THREE from 'three';
import {Stickman, type Drawing} from './Stickman';

/** the picture frame round the figure in drawing units, and how many metres one unit is */
const VIEW = {x: -270, y: -230, w: 540, h: 800}, METRES = 0.00275, GROUND = 548;
const PIXELS = {w: 1080, h: 1600};

export const StickmanInField: React.FC<{x: number; y: number; drawing: Drawing}> = ({x, y, drawing}) => {
	const advance = useThree((s) => s.advance), camera = useThree((s) => s.camera);
	const {canvas, texture, depth, blob} = useMemo(() => {
		const canvas = document.createElement('canvas');
		canvas.width = PIXELS.w; canvas.height = PIXELS.h;
		const texture = new THREE.CanvasTexture(canvas);
		texture.colorSpace = THREE.SRGBColorSpace; texture.anisotropy = 8;
		const soft = document.createElement('canvas');
		soft.width = soft.height = 128;
		const c = soft.getContext('2d')!, g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
		g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(0.5, 'rgba(0,0,0,0.45)'); g.addColorStop(1, 'rgba(0,0,0,0)');
		c.fillStyle = g; c.fillRect(0, 0, 128, 128);
		return {canvas, texture, depth: new THREE.MeshDepthMaterial({depthPacking: THREE.RGBADepthPacking, map: texture, alphaTest: 0.5}), blob: new THREE.CanvasTexture(soft)};
	}, []);
	const drawn = useRef('');
	const svg: string = renderToStaticMarkup(
		<svg xmlns="http://www.w3.org/2000/svg" width={PIXELS.w} height={PIXELS.h} viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}`}>
			<Stickman {...drawing} />
		</svg>,
	);
	// the video waits until this frame's drawing is on the figure
	useLayoutEffect(() => {
		if (drawn.current === svg) return;
		const handle = delayRender('drawing the stickman');
		let live = true, done = false;
		const finish = () => { if (!done) { done = true; continueRender(handle); } };
		const img = new Image();
		img.onload = () => {
			if (live) {
				const c = canvas.getContext('2d')!;
				c.clearRect(0, 0, PIXELS.w, PIXELS.h); c.drawImage(img, 0, 0, PIXELS.w, PIXELS.h);
				texture.needsUpdate = true; drawn.current = svg;
				advance(performance.now());
			}
			finish();
		};
		img.onerror = () => cancelRender(new Error('The stickman could not be drawn.'));
		img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
		return () => { live = false; finish(); };
	}, [svg, advance, canvas, texture]);

	const w = VIEW.w * METRES, h = VIEW.h * METRES, below = (VIEW.y + VIEW.h - GROUND) * METRES;
	return (
		<group position={[x, 0, 0]} rotation={[0, Math.atan2(camera.position.x - x, camera.position.z), 0]}>
			<mesh rotation={[-Math.PI / 2, 0, 0]} position={[-0.06, 0.03, -0.02]} scale={[1.15, 0.5, 1]} renderOrder={1}>
				<planeGeometry />
				<meshBasicMaterial map={blob} transparent opacity={0.62} depthWrite={false} depthTest={false} />
			</mesh>
			<mesh position={[0, h / 2 - below + y, 0]} castShadow customDepthMaterial={depth}>
				<planeGeometry args={[w, h]} />
				<meshLambertMaterial map={texture} emissiveMap={texture} emissive="#ffffff" emissiveIntensity={0.86} color="#c4b8a6" alphaTest={0.5} alphaToCoverage side={THREE.DoubleSide} />
			</mesh>
		</group>
	);
};
