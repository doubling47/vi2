---
name: 3d-horror-video
description: Makes complete narrated 3D cartoon story videos in Hindi/Hinglish (horror, churail/bhoot, comedy, village, mystery, moral, folk tales) in a toy-like 3D style, YouTube 16:9 or Shorts 9:16, lip-synced to the user's own voice audio. Use this whenever this skill or its zip is shared, or the user asks for a 3D story video, horror short, churail kahani, gaon ki kahani or animated story reel, even if they only say "video banao". It first asks size, category, topic and length, writes the script, asks for the audio, then renders the MP4.
---

# 3D Horror / Story Video — by PTech India

A small 3D engine (three.js drawn in headless Chromium, encoded with ffmpeg) is bundled. You write a `story.json`; the scripts turn it and the user's voice audio into an MP4.

## When this skill is handed to you
If it arrived as a zip, extract it, read this whole file, then **ask Question 1 right away**. Do not install or render anything yet. Ask **one question per message** and wait for the answer. Use tappable option buttons if you have them, otherwise a numbered list. Talk in the user's language (the wording below is Hindi). Skip a question only if the user already answered it.

### 1. Size
"आप किस साइज़ में वीडियो बनाना चाहते हैं?"
1. YouTube (16:9 लंबा-चौड़ा) → `"size": "youtube"`
2. Shorts / Reels (9:16 खड़ा) → `"size": "shorts"`

### 2. Category
"किस कैटेगरी में वीडियो चाहिए?"
हॉरर · कॉमेडी · गाँव की कहानी · रहस्य/थ्रिलर · नैतिक (सीख वाली) कहानी · राजा-रानी / लोककथा

### 3. Topic
Offer 5-6 fresh, original topics for the chosen category, one line each, then add: "अगर आपके पास कोई और टॉपिक है तो आप मुझे बता सकते हैं।"
Flavour (invent new ones, don't just repeat these): हॉरर — उल्टे पैरों वाली मेहमान, आधी रात कुएँ से आवाज़, एक परछाईं ज़्यादा; कॉमेडी — कंजूस सेठ का भूत से सौदा; गाँव — सूखे कुएँ का राज़, दादी की आख़िरी पोटली; रहस्य — बंद हवेली का जलता दीया.

### 4. Length
"कितने मिनट या सेकंड का वीडियो चाहिए?"
One line = one shot = 2-4 s. 30 s ≈ 10 lines, 1 min ≈ 20 lines, 3 min ≈ 60 lines (about 2 Hindi words per second).
Rendering is slow without a graphics card: roughly 20-25 s of computer time for each second of video (measured on one CPU core at default quality), so 1 minute ≈ 25 minutes. Say this before starting anything over 1 minute, and suggest parts for anything over 3 minutes.

### 5. Script
Write it, then show:
1. A numbered list: speaker — line.
2. A second clean block with **only the spoken words**, one line per row, ready to paste into a voice tool.

A good script: a hook in line 1, a new turn every few lines, short spoken sentences (under 12 words), a shock or cliffhanger at the end. Characters and story are original; when the user shows someone else's video as a reference, borrow the style, not their characters, plot or dialogue.
Ask if they want changes.

### 6. Audio
"अब इस स्क्रिप्ट की आवाज़ बना लें (अपनी रिकॉर्डिंग या किसी भी टेक्स्ट-टू-स्पीच टूल से) और ऑडियो फ़ाइल यहाँ अपलोड कर दें। हर लाइन के बाद थोड़ा रुकें, और शब्द न बदलें।"
One file for the whole script, or one file per line in order (most exact). MP3, WAV, M4A all work; if the app refuses an audio file, an MP4 containing the audio works too.
**Stop here and wait for the file.**

### 7. Make the video (no more questions)
```bash
SKILL=/path/to/3d-horror-video        # this folder (may be read-only)
mkdir -p ~/project && cd ~/project    # all output goes here
bash $SKILL/scripts/setup.sh
# write story.json  (read $SKILL/references/story-format.md first; example in $SKILL/examples/)
python3 $SKILL/scripts/align.py . /path/to/voice.mp3     # or line1.mp3 line2.mp3 ...
python3 $SKILL/scripts/render.py . --preview             # then LOOK at preview.jpg
python3 $SKILL/scripts/render.py . --budget 270          # repeat until it prints DONE
```
- **Timing:** align.py prints each line's start and end. Lines marked CHECK may be mistimed; if so, add `"start"`/`"end"` (seconds) to that shot and run align.py again. One long file is matched by pauses, so a wrong or skipped word in the audio shifts later lines.
- **Preview:** open every preview sheet. Check that the right character is on screen, faces are not cut off or hidden by captions, each set and mood matches the line, and nothing is too dark to read on a phone. Fix story.json and preview again before the long render.
- **Render:** each run stops before the time limit and resumes where it left off. Change nothing between runs, or finished chunks are redone. If one call may run longer, raise `--budget`.
- **Deliver:** give the user `final.mp4` as a file. Say what you could not check (you cannot listen to the audio; lip movement follows loudness, not exact sounds).

## Directing so it looks good
- Change the camera or character almost every line; mix close, medium, wide, and inserts (feet, shadows, well).
- Only the character named in `speaker` moves its mouth. Narration lines use `"speaker": "narrator"`.
- Match mood to the beat: `diya` warm indoors, `day`/`evening` village, `night`, `blue` for the ghost, `red` for the attack.
- Churail moments: `feet` camera (backward feet), `head_spin`, `crawl`, `climb`, `to_hair`, `vanish`, `shadows` set, `sfx` sting/payal/thud.
- Comedy and village stories: `"ambience": "comedy"` or `"village"`, `happy`, `laugh`, `walk_left`, `boing`.
- Keep it frightening through suspense; no gore.

## If you cannot run code
Do steps 1-6, then say plainly that you cannot render video in this environment and that the script and this skill need an AI with code execution (for example Claude with code execution). Never claim a video was made.

## Limits (tell the user if they ask for these)
Toy-like 3D, not film-realistic. Simple lip movement. No hands picking things up, fights or vehicles. New kinds of scene can be added in `engine/` (characters in chars.js, places in sets.js, actions and cameras in main.js); preview after editing.
