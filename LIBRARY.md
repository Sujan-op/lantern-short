# Episode library

## Make a new episode
1. Copy `src/videos/10_snow_knock` to `src/videos/11_yourname`, and make the folder `public/11_yourname`.
2. `script.txt`: your story. A `[word]` starts a new shot.
3. `episode.ts`: for each shot choose a place, camera, characters, moves, faces and props.
4. `music.txt`: a mood where the music changes, `+sound` for effects.
5. Optional voice: `public/11_yourname/voice_raw.mp3` (or .wav / .m4a).
6. GitHub -> Actions -> Render short -> video = `11_yourname`.

## Names you can use
- Places: snowVillage nightMarket harbour autumnStreet forestCamp graveyard desertTown farm cherryGarden castleRuins city schoolyard bedroom livingRoom classroom
- Characters: leo kid maya sam nina dad ollie mom mrsgreen icecream forever ava ben zara kai mia omar ruby finn ivy theo granny ranger
- Faces: neutral smile grin laugh wow shock scared worried sad cry angry determined suspicious smug love dizzy trance sleep blank
- Moves: idle walk run sneak sleepwalk wave point punch comboPunch guard block shove hurt dodge kickJump swing fall getUp jump cheer cry facepalm think shiver dance whisper carry sit lookAround scaredBack
- Music: calm happy mystery sneaky chase battle tension spooky sad dream night victory
- Sounds: whoosh boom hit crack riser knock step
- Props: see the picture sheets, or `src/library/props.tsx`

## A fight, as an example
    actors: [{who: 'kai', at: [-0.45, 0], face: 90, move: 'punch', expr: 'angry'},
             {who: 'omar', at: [0.45, 0], face: -90, move: 'hurt', delay: 0.35, expr: 'shock'}]

## Make it not feel like a template
Change the place, the cast, the object the story turns on, the first shot and the kind of ending every time.
