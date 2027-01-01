# The Forever It - render it on GitHub

## 1. Put the code on GitHub
1. Create a new repository.
2. Upload everything INSIDE this folder (GitHub Desktop is easiest). The folder `.github` is hidden on many computers.
3. Check the repo has `.github/workflows/render-short.yml`. If it is missing: Add file -> Create new file,
   type that exact path as the name, paste the file's text, commit.

## 2. Voice (already in)
`public/05_forever_it/voice_raw.wav` is your ElevenLabs recording. The run applies pitch x1.36 and speed x1.25
and times the captions, shots and mouths to it. Leave `voice_effect` on `auto`.
To change the voice, replace that file with a new recording of the same words.

## 3. Render
Actions tab -> Render short -> Run workflow.
1. `voice_test` first: download `voice` from the run and listen. It only makes the voice and timing.
2. Then `preview`, then `full`. Download `forever-it-preview` (or `-full`): `forever_it.mp4` and `contact_sheet.jpg`.

Public repositories render for free; private ones use your
monthly Actions minutes.

## Credit
ElevenLabs free plan: no commercial use (no monetising), and put "elevenlabs.io" in the title when you publish.

## More episodes, props and places
See `LIBRARY.md`.

## Good to know
- Delete voice_raw.wav to render with captions and sound effects only.
- One part failed? "Re-run failed jobs" renders only that part again.
- Story text: `src/videos/05_forever_it/script.txt` (the [words] in brackets mark where each shot starts; keep them).
- Camera: `src/videos/05_forever_it/shots.ts`.
