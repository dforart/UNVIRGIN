# UNVIRGIN Arcade

Production: https://arcade.nobodydiesavirgin.com
Fallback: https://unvirginarcade.vercel.app

Static browser arcade. No installation, build command, database or account required.

## Routes
- `/` — game selection hub.
- `/hockey.html` — original Air Hockey, first to seven, three difficulties, three stadiums, 35% full-bleed floor artwork, existing intro and soundtrack.
- `/bowling.html` — Aerial Bowling, ten frames, strike/spare scoring, three lanes, ball classes, gloves, animated introduction and original synthesized soundtrack.

## Bowling controls
Touch/mouse: drag to aim, swipe upward to throw. Side controls set power and spin, then Roll. Keyboard: left/right arrows and Space (when focus is not on a control).
Hand mode: explicitly allow camera access; open hand aims, close fist to grip, swing upward/forward and open to release. Lateral movement influences spin. The live camera feed is hidden during play. Camera availability, tracking performance and gesture recognition depend on device/browser.
Ball classes: Chrome specializes in spin, Black in strength, White in speed. Glove finishes are cosmetic. Paradise, Onyx and Silver are visual lane themes.

## Match Moment
Both games support optional local photos when camera mode is active, four-second countdown, removal/retake, score card save and native sharing where supported. No camera photo is uploaded by the games. MediaPipe runtime/model are loaded from external CDNs. Camera requires HTTPS or localhost; microphone access is disabled.

## Run locally
From repository root: `python3 -m http.server 8000`, then open http://localhost:8000. Vercel serves the same static files; preserve vercel.json security headers.

## Release checks
- Verify both game links and return-to-arcade navigation.
- Complete hockey match and confirm original intro, floor/puck selections, camera/pointer controls, results and music.
- Bowl open frames, strikes, spares, gutters and tenth-frame bonus shots; perfect game scores 300.
- Test all ball classes and lanes, pause/resume, replay, menu and camera disconnect.
- On mobile and desktop, grant/deny camera permissions, test grip/release and swipe controls, check portrait/landscape and camera hidden during gameplay.
- Test optional photo countdown, cancel, remove, retake, save and native share.
- Real-device camera tests are required before claiming full gesture compatibility.
