# My Wireless Mic PWA

A local-first live microphone PWA intended for an iPhone and a MIVI Bluetooth soundbar.

## Important limitations

- iOS Safari chooses the active audio route. This app cannot force-select a particular Bluetooth speaker.
- Pair the MIVI soundbar in iPhone **Settings → Bluetooth** before starting the mic. If needed, use Control Centre's audio output picker to select MIVI.
- Bluetooth adds latency. A PWA cannot promise zero-delay monitoring.
- Echo cancellation, noise suppression and automatic gain are browser/OS capture constraints. Their availability and effectiveness vary by iOS version and audio route.
- Keep the phone away from the soundbar and start at low volume to reduce acoustic feedback.
- Microphone capture requires a secure context (HTTPS or localhost) and user permission.
- Audio is processed in the browser and is not recorded or uploaded.

## Run locally for development

Microphone permission is available on `localhost`:

```bash
python3 -m http.server 8000
```

Open `http://localhost:8000` on the same device. For iPhone testing from another device, deploy to an HTTPS static host (for example GitHub Pages, Cloudflare Pages, or Netlify).

## Install on iPhone

1. Host the folder on an HTTPS static host.
2. Open the HTTPS URL in Safari on iPhone.
3. Pair the MIVI soundbar in iOS Bluetooth settings.
4. Tap **Share → Add to Home Screen**.
5. Launch the installed app, allow microphone permission, then tap **START MIC**.
6. If audio comes from the iPhone, open Control Centre, use the audio output picker, and choose the MIVI soundbar.

## Controls

- **Start/Stop:** starts or stops live microphone monitoring.
- **Speaker volume:** adjusts the app's output gain. It does not change the soundbar's hardware volume.
- **Echo cancellation / Noise reduction / Automatic gain:** requests the corresponding browser microphone processing constraints. They may be ignored by the browser or OS.

## Privacy

No server component, analytics, accounts, recording, or upload is included. The service worker caches the app shell for offline loading. The microphone still requires permission and a supported browser audio stack.
