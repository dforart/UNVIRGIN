# UNVIRGIN Air Hockey

Official game: https://arcade.nobodydiesavirgin.com

Fallback: https://unvirginarcade.vercel.app

Responsive, self-contained static browser game. First to seven; three opponent difficulties; touch/mouse or optional on-device MediaPipe camera controls. Paradise, Onyx and Silver have artwork clipped inside the rounded playing surface at 15% opacity and yellow, white/orange and black pucks respectively. Original soundtrack and logo intro are embedded.

Match Moment provides win/loss score cards and optional local camera photos. Camera access requires permission; photos are captured only after opting in, and can be saved or shared by the player. No microphone, account, analytics, database or server-side photo upload. MediaPipe model/runtime downloads use external CDNs.

## Development and release
Run `python3 -m http.server 8000` in the repository root, then open http://localhost:8000. Vercel deploys the `main` branch through its Git integration. Keep preview deployments protected and production public. Do not change the brand apex DNS; the arcade subdomain is already connected.

## Release smoke checks
- Verify the Git commit matches the Vercel READY production deployment and both live URLs return HTTPS 200.
- Start a pointer match; check all three stadiums and puck colors, countdown, pause/resume and replay.
- Complete a win and a loss; confirm score card, save image and share fallback.
- On a camera-capable phone, opt into hand control, verify permission denial fallback, gesture capture, cancel/remove photo, native sharing, and camera interruption.
- Check portrait and landscape layouts and music controls.
