export type FaceName = 'neutral' | 'happy' | 'shocked';
export type Look = 'left' | 'right' | 'up' | 'down' | 'camera';

export type Act = {
	/** second at which this starts */
	from: number;
	do: 'walk' | 'stand' | 'point';
	/** walk only: where to, in metres from the middle. He walks about 1.1 metres a second and stands still when he arrives. */
	to?: number;
	/** point only */
	side?: 'left' | 'right';
	face?: FaceName;
	/** where he looks. Left out: the way he walks or points, otherwise at the camera. */
	look?: Look;
};

export type Shot = {
	from: number;
	/** wide = whole body, waits for him to walk in. push = slow move from the whole body to the chest. closeup = head and shoulders. */
	camera: 'wide' | 'push' | 'closeup';
};

export type Caption = {from: number; to: number; text: string};

export type Story = {
	seconds: number;
	stickman: {shirt: string; hair: string};
	/** where he stands at second 0, in metres from the middle: minus is left, plus is right */
	startAt: number;
	acts: Act[];
	shots: Shot[];
	captions: Caption[];
	sound: string | null;
};
