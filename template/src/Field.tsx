/** The place: a plain field with grass that moves in the wind, a sky and one sun. */
import {useThree} from '@react-three/fiber';
import React, {useEffect, useLayoutEffect, useMemo, useState} from 'react';
import {cancelRender, continueRender, delayRender, staticFile} from 'remotion';
import * as THREE from 'three';
import {GLTFLoader, type GLTF} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {RGBELoader} from 'three/examples/jsm/loaders/RGBELoader.js';
import {PI, seeded} from './maths';

/** How much grass there is. Lower it (0.4) if your computer renders slowly. */
const GRASS = 1;
/** Where the sun stands: behind the camera, to the right. */
const SUN_ANGLE = 0.68;
/** Turns the sky picture, so another part of the landscape is behind him. */
const SKY_TURN = 2.6;

export type FieldFiles = {grass: GLTF; leaf: THREE.Texture; ground: {map: THREE.Texture; normalMap: THREE.Texture; roughnessMap: THREE.Texture}; sky: THREE.DataTexture; sun: THREE.Vector3};

/** The brightest spot of the sky picture is the sun. */
const findSun = (sky: THREE.DataTexture) => {
	const {data, width: w, height: h} = sky.image as unknown as {data: Float32Array; width: number; height: number};
	let best = -1, at = 0;
	for (let i = 0; i < w * h; i++) {
		const light = data[i * 4] + data[i * 4 + 1] + data[i * 4 + 2];
		if (light > best) { best = light; at = i; }
	}
	const around = (((at % w) + 0.5) / w - 0.5) * 2 * PI, up = Math.abs(0.5 - (Math.floor(at / w) + 0.5) / h) * PI;
	return new THREE.Vector3(Math.cos(up) * Math.cos(around), Math.sin(up), Math.cos(up) * Math.sin(around));
};

export const useFieldFiles = () => {
	const [files, setFiles] = useState<FieldFiles | null>(null);
	const [handle] = useState(() => delayRender('loading the field', {timeoutInMilliseconds: 240000}));
	useEffect(() => {
		(async () => {
			const pic = new THREE.TextureLoader();
			const [grass, leaf, map, normalMap, roughnessMap, sky] = await Promise.all([
				new GLTFLoader().loadAsync(staticFile('field/grass/grass_medium_01.gltf')),
				pic.loadAsync(staticFile('field/grass/textures/grass_medium_01_alpha_1k.jpg')),
				pic.loadAsync(staticFile('field/ground_diff.jpg')),
				pic.loadAsync(staticFile('field/ground_nor.jpg')),
				pic.loadAsync(staticFile('field/ground_rough.jpg')),
				new RGBELoader().setDataType(THREE.FloatType).loadAsync(staticFile('field/sky.hdr')),
			]);
			leaf.flipY = false;
			map.colorSpace = THREE.SRGBColorSpace;
			for (const x of [map, normalMap, roughnessMap]) { x.wrapS = x.wrapT = THREE.RepeatWrapping; x.repeat.set(110, 110); x.anisotropy = 8; }
			sky.mapping = THREE.EquirectangularReflectionMapping;
			setFiles({grass, leaf, ground: {map, normalMap, roughnessMap}, sky, sun: findSun(sky)});
			continueRender(handle);
		})().catch((e) => cancelRender(e));
	}, [handle]);
	return files;
};

type Clump = {x: number; z: number; size: number; turn: number};
const KINDS = ['small_a', 'mid_a', 'mid_b', 'mid_c', 'tall_a', 'tall_b'];

const plant = (files: FieldFiles, time: {value: number}) => {
	const r = seeded(21), spots: Clump[][] = KINDS.map(() => []);
	const put = (n: number, wide: number, z0: number, z1: number, size: (z: number) => number, tall: number) => {
		for (let i = 0; i < n * GRASS; i++) {
			const z = z0 + r() * (z1 - z0), u = r();
			const kind = u < 0.3 ? 0 : u < 0.55 ? 1 : u < 0.8 ? 2 : u < 1 - tall ? 3 : u < 1 - tall / 2 ? 4 : 5;
			spots[kind].push({x: (r() - 0.5) * wide, z, size: size(z) * (0.75 + 0.5 * r()), turn: r() * 2 * PI});
		}
	};
	put(24000, 22, -9, -0.3, (z) => 0.75 + Math.min(0.75, -z * 0.12), 0.05);   // behind him, higher with distance
	put(30000, 12, -0.3, 4.6, () => 0.6, 0);                                   // round his feet, short
	put(16000, 60, -40, -9, (z) => 1.6 - z * 0.03, 0.1);                       // far away
	put(9000, 64, -46, -33, () => 6 + 3 * r(), 0.5);                           // the uneven edge at the horizon
	return KINDS.map((kind, k) => {
		const src = files.grass.scene.getObjectByName(`grass_medium_01_${kind}_LOD0`) as THREE.Mesh;
		const mat = (src.material as THREE.MeshStandardMaterial).clone();
		mat.vertexColors = false; mat.normalMap = null; mat.alphaMap = files.leaf; mat.transparent = false; mat.alphaTest = 0.4; mat.depthWrite = true; mat.side = THREE.DoubleSide; mat.color.set('#f4ff7a').multiplyScalar(1.45);
		// wind: the higher a blade reaches, the further it bends
		mat.onBeforeCompile = (shader) => {
			shader.uniforms.uTime = time;
			shader.vertexShader = 'uniform float uTime;\n' + shader.vertexShader.replace('#include <beginnormal_vertex>', 'vec3 objectNormal = vec3(0.0, 1.0, 0.2);').replace('#include <project_vertex>', `
				vec4 mvPosition = modelMatrix * instanceMatrix * vec4(transformed, 1.0);
				float gust = sin(uTime * 1.7 + mvPosition.x * 0.9 + mvPosition.z * 0.6) + 0.5 * sin(uTime * 3.9 + mvPosition.x * 2.3 + mvPosition.z * 1.1) + 0.25 * sin(uTime * 7.3 + mvPosition.x * 5.1);
				mvPosition.x += gust * 1.6 * position.y * position.y;
				mvPosition.z += gust * 0.64 * position.y * position.y;
				mvPosition = viewMatrix * mvPosition;
				gl_Position = projectionMatrix * mvPosition;`);
			// both sides of a blade take the light from above
			shader.fragmentShader = shader.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal);\nvec3 nonPerturbedNormal = normal;');
		};
		const mesh = new THREE.InstancedMesh(src.geometry, mat, spots[k].length), o = new THREE.Object3D();
		spots[k].forEach((s, i) => { o.position.set(s.x, 0, s.z); o.rotation.set(0, s.turn, 0); o.scale.setScalar(s.size); o.updateMatrix(); mesh.setMatrixAt(i, o.matrix); });
		mesh.receiveShadow = true; mesh.frustumCulled = false;
		return mesh;
	});
};

export const Field: React.FC<{t: number; files: FieldFiles; centre: number}> = ({t, files, centre}) => {
	const scene = useThree((s) => s.scene);
	const time = useMemo(() => ({value: 0}), []);
	const grass = useMemo(() => plant(files, time), [files, time]);
	time.value = t;
	// turn the sky until its sun stands at SUN_ANGLE, then put the lamp in the same place
	const {sun, turn} = useMemo(() => {
		const angle = Math.atan2(files.sun.z, files.sun.x) - SUN_ANGLE;
		return {turn: angle, sun: files.sun.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), angle).multiplyScalar(16)};
	}, [files]);
	useLayoutEffect(() => {
		scene.background = files.sky; scene.environment = files.sky;
		scene.backgroundRotation.set(0, turn + SKY_TURN, 0); scene.environmentRotation.set(0, turn, 0);
		scene.backgroundIntensity = 1.15;
	}, [scene, files, turn]);
	const target = useMemo(() => new THREE.Object3D(), []);
	target.position.set(centre, 0, 0); target.updateMatrixWorld();
	return (
		<>
			<directionalLight position={[sun.x + centre, sun.y, sun.z]} target={target} intensity={5.2} color="#ffe2b0" castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} shadow-normalBias={0.02} shadow-radius={4}>
				<orthographicCamera attach="shadow-camera" args={[-6, 6, 6, -6, 0.5, 60]} />
			</directionalLight>
			<fog attach="fog" args={['#5f7d31', 12, 70]} />
			<mesh rotation={[-PI / 2, 0, 0]} receiveShadow>
				<planeGeometry args={[260, 260]} />
				<meshStandardMaterial {...files.ground} color="#6f9440" />
			</mesh>
			{grass.map((g, i) => <primitive key={i} object={g} />)}
		</>
	);
};
