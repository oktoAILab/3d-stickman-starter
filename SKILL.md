---
name: 3d-stickman-starter
description: Use when someone wants to make a stickman short, a 3D stickman animation or their first cartoon short with Claude Code, or asks to change one made with this skill. Makes a vertical video of about 10 seconds with one stickman in a 3D field.
---

# 3D stickman starter

Makes a vertical short (1080 x 1920, 30 frames a second) with one stickman in a 3D field. The project is in `template/`. A story is one file: `src/story.ts`.

## What is included

| Part | Choices |
|---|---|
| Actions | `walk`, `stand`, `point` |
| Faces | `neutral`, `happy`, `shocked` |
| Where he looks | `left`, `right`, `up`, `down`, `camera` |
| Camera | `wide` (whole body, waits where he will stop), `push` (slow move closer), `closeup` (head and shoulders) |
| Place | a grass field with sky, sun and wind |
| His look | shirt colour, hair colour, as hex values such as `#2f6fd0`. They look a little brighter in the sun |
| Extras | captions (always in the lower part of the picture), one sound file in `public/` |

## Make a short

1. **Check the tools.** `node --version` must show 20 or higher. If Node is missing, offer to install it.
2. **Copy the project.** Copy everything in this skill's `template/` folder to a new folder where the user is working, for example `my-stickman-short`. Never edit the copy inside the skill. Run `npm install` in the new folder.
3. **Get the story.** Ask for it in one sentence, with one surprise in it. If the user only wants to see it work, keep the example story.
4. **Write the story** in `src/story.ts`. The rules are below, and `src/types.ts` lists every field.
5. **Look before rendering.** Run `npm run check`, then make a picture of each important moment and look at every one:
   `npx remotion still StickmanShort out/check-1.png --frame=60` (frame = second x 30)
6. **Make two seconds first**, show them to the user and wait for the answer:
   `npx remotion render StickmanShort out/test.mp4 --frames=0-59`
   If the user asked for the finished short in one go, look at the two seconds yourself and continue. Test the two seconds around the surprise the same way.
7. **Render the whole short** when those two seconds are right: `npm run render`. The video is `out/short.mp4`. Open it for the user.

When the user asks for a change, change only that, look at the picture again, and render again.

## Rules for a story

- One surprise, in the last third. Everything before it is calm.
- Each act needs at least 0.7 seconds, or the viewer cannot read the face.
- `seconds` is usually 8 to 12.
- Left and right are as the viewer sees them. In metres, minus is left and plus is right.
- **Walking in:** put `startAt` 1.5 to 2 metres from the place where he stops, and he walks into the picture from outside. From the left: `startAt: -1.5`, walk `to: 0`. From the right: `startAt: 1.5`, walk `to: 0`. Closer than 1.2, and he is in the picture from the start.
- He walks 1.1 metres a second, so 1.5 metres takes about 1.4 seconds. If the next act starts too early, he stops halfway.
- Keep him between -3 and 3.
- Put the surprise in a `closeup`, and cut to the closeup about a second before the face changes.
- A new act needs about 0.3 seconds to blend in. Start the act 0.3 seconds before a cut, never on the same moment, or the old pose is seen in the new shot.
- `look: 'up'` is strongest with `shocked`. With `neutral`, put it in a closeup.
- A shot shorter than one second feels like a mistake. Three shots are enough for 10 seconds.
- Change the face at the moment something happens, not a second later.
- Captions: at most five words each, and never over his face.
- End the video about two seconds after the surprise. The last act runs until `seconds`.
- He blinks by himself, except when he is shocked.

`GUIDE.md` explains the same work to the user in six steps. Point to it when they want to make the next one themselves.

## Going further

All the code is open and can be changed. A new face is a new set of numbers in `FACES` (`src/Stickman.tsx`), with its name added in `src/types.ts`. A new pose is a new set of points in the same file. The camera moves are in `src/Short.tsx`, the field is in `src/Field.tsx`.

If the user asks for something the starter does not have, such as a second character or a building, say so first, then offer to build it.

## When something goes wrong

| What you see | What to do |
|---|---|
| The picture is black, or the graphics fail to start | In `remotion.config.ts`, change `'angle'` to `'swangle'`. This is slower and works without a graphics card |
| Rendering is very slow, or memory runs out | Lower `GRASS` in `src/Field.tsx` to 0.4, and render with `--concurrency=2` |
| His feet slide | `CYCLE_METRES` in `src/Stickman.tsx` was changed. Set it back to 0.72 |
| `npm install` reports vulnerabilities | They are in packages that Remotion uses. Tell the user, and do not run `npm audit fix --force`: it changes versions that belong together |
| A type error in `story.ts` | A word is spelled differently from the table above |
