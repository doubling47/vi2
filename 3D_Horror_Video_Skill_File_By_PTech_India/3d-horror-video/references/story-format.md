# story.json

```
{ "size": "shorts" | "youtube",            required
  "quality": "hd" (default, 1080p) | "fast" (720p draft) | "max" (native 1080p, ~3x slower),
  "fps": 24,
  "set": "haveli", "mood": "diya",         defaults for all shots
  "ambience": "horror" | "village" | "comedy" | "none",
  "music": "bg.mp3", "music_volume": 0.12, optional user music inside the project folder
  "characters": { "<id>": {"type": ..., overrides} },
  "shots": [ one per spoken line, in audio order ] }
```

## Characters
`type`: old_man, old_woman, man, woman, girl, boy, churail (baby is a prop).
Overrides: `skin`, `cloth`, `headColor`, `hairColor` (hex), `headwear` (pagdi, dupatta, cap, none), `hair` (short, long, wild, braids, bun, none), `beard`, `moustache`, `nosepin`, `backward_feet` (true/false), `scale`.
Give each character in a story a different cloth colour so viewers can tell them apart.

## Shot
| field | meaning |
|---|---|
| `text` | the spoken line, exactly as recorded (needed for timing) |
| `caption` | on-screen text if different (e.g. Hinglish); "" hides it |
| `caption_pos` | "bottom" (default) or "top" |
| `speaker` | character id whose mouth moves, or "narrator" |
| `cast` | list of `{id, x, z, face, emotion, action, prop, pose}`; `[]` for none |
| `set` | haveli, village, jungle, room, wellinside (looks down a well), shadows |
| `mood` | diya, day, evening, night, blue, red |
| `camera` | `{type, move, target}` |
| `crowd` | `{count: 12, type: "girl", prop: "diya"}` rows of people |
| `shadows` | number of wall silhouettes (set "shadows"); the last is the strange one, `"odd": false` makes all alike |
| `cut` | true: the rope in the well snaps |
| `sfx` | sting, thud, payal, whoosh, boing, heartbeat (plays as the shot begins) |
| `start`, `end` | seconds; manual timing fix |

- `x`: left/right (about -3 to 3; in shorts keep two people at -1.5 and 1.5). `z`: toward camera.
- `emotion`: neutral, happy, sad, scared, angry, evil.
- `action`: idle, tremble, nod, no, look_left, look_right, turn_head, sleep, head_spin, approach, walk_left, walk_right, float, jump, fall, laugh, vanish, appear, to_hair, crawl, climb (crawl and climb are the all-fours churail; use them alone in a shot).
- `prop`: diya, baby, knife, stick. `pose`: rest, hold, raise, chest, reach, up.
- `camera.type`: extreme, close (default), medium, full, wide, feet, low, high.
- `camera.move`: push (default), pull, left, right, orbit, shake, static. `target`: character id to frame.
- A shot over 4.5 s with a medium or close camera cuts closer half way by itself.
