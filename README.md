# 3D stickman starter

Make your first 3D stickman short with Claude Code. You write one sentence, and Claude makes a vertical video of about 10 seconds.

![A stickman walks through a field, points at something, then gets a shock](media/preview.gif)

[Watch the example as a video](media/example.mp4)

## What you get

- One stickman who walks, stands and points
- Three emotions: neutral, happy and shocked
- A grass field with sky, sun and wind
- Three camera moves: wide, slow push and closeup
- Captions, and a place for your own sound
- [A guide in six steps](GUIDE.md), from idea to finished short

This is a starter. The Napoleon camp, the rabbits and the other characters from the video are not in it.

## What you need

- [Claude Code](https://claude.com/claude-code) with a paid Claude plan
- [Node.js](https://nodejs.org) 20 or higher
- A computer with a graphics card, or some patience

## Install

```bash
git clone https://github.com/oktoAILab/3d-stickman-starter ~/.claude/skills/3d-stickman-starter
```

You can also paste the address of this page into Claude Code and ask it to install the skill.

## Make your first short

Open Claude Code in an empty folder and type:

> Make my first stickman short.

The first time, it installs what it needs. Then tell it your story, for example:

> He walks in happy, stops, looks up at the sky and gets a shock.

## Change it

Everything that happens in the short is in one file, `src/story.ts`:

```ts
acts: [
	{from: 0, do: 'walk', to: 0, face: 'happy'},
	{from: 2.3, do: 'stand', face: 'neutral', look: 'left'},
	{from: 7.4, do: 'stand', face: 'shocked', look: 'camera'},
],
```

You can edit it yourself, or tell Claude what you don't like.

## Want more?

Full 3D worlds, a cast of characters, animals and all the emotions are in the paid Build with Okto community on Skool. The link is in the video description.

## Licence

The skill is free to use and to change for your own work and for client work. The videos you make are yours, and you can earn money with them. Please don't sell the skill, give out copies or upload it somewhere else. To share it, send people the link to this page. The full text is in [LICENSE](LICENSE).

The grass and sky pictures come from Poly Haven and are free for any use, see [CREDITS.md](CREDITS.md).

The videos are made with [Remotion](https://remotion.dev). It is free for individuals and companies of up to three people. Bigger companies need a [Remotion licence](https://remotion.dev/license).
