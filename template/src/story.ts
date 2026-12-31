/**
 * Your short. This is the only file you need to change to tell a new story.
 * All times are in seconds from the start of the video. Places are in metres: 0 is the middle, minus is left, plus is right. Left and right are always as the viewer sees them.
 */
import type {Story} from './types';

export const STORY: Story = {
	seconds: 9.5,
	stickman: {shirt: '#d9803a', hair: '#3a2a20'},
	// 1.5 metres or more from where he stops means that he walks into the picture from outside
	startAt: -1.5,

	// What the stickman does. Each line lasts until the next one starts.
	acts: [
		{from: 0, do: 'walk', to: 0, face: 'happy'},
		{from: 2.3, do: 'stand', face: 'neutral', look: 'left'},
		{from: 3.2, do: 'stand', face: 'neutral', look: 'right'},
		{from: 4.1, do: 'point', side: 'right', face: 'happy', look: 'right'},
		{from: 5.8, do: 'stand', face: 'neutral', look: 'right'},
		{from: 6.7, do: 'stand', face: 'neutral', look: 'camera'},
		{from: 7.4, do: 'stand', face: 'shocked', look: 'camera'},
	],

	// What the camera does. Each line is a cut to a new shot. Cut about 0.3 seconds after an act starts, so his arms have finished moving.
	shots: [
		{from: 0, camera: 'wide'},
		{from: 2.6, camera: 'push'},
		{from: 6.1, camera: 'closeup'},
	],

	// Words on the screen, for example: {from: 0.3, to: 2.5, text: 'A quiet day'}
	captions: [],

	// A sound file in the public folder, for example: 'voice.mp3'
	sound: null,
};
