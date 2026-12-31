import React from 'react';
import {Composition} from 'remotion';
import {Short} from './Short';
import {STORY} from './story';

export const Root: React.FC = () => (
	<Composition id="StickmanShort" component={Short} durationInFrames={Math.round(STORY.seconds * 30)} fps={30} width={1080} height={1920} />
);
