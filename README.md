# Screen Recorder

Record a display or an application window, with desktop audio and microphone mixed into the same file.

## Requirements

- Fedora or another Linux desktop with PipeWire or PulseAudio
- Node.js 22+ and pnpm

On Wayland, choosing a source opens the system share dialog. The app cannot list screens or windows itself.

## Develop

Install packages with pnpm. Other package managers are rejected.

```bash
pnpm install
pnpm dev
```

## Test

```bash
pnpm test
pnpm typecheck
pnpm lint
pnpm format:check
pnpm audit
```

Pre-commit runs `pnpm audit` and lint-staged. Commit messages must follow Conventional Commits, such as `feat: add pause`. Pre-push runs the tests.

## Package

```bash
pnpm dist
```

This writes an RPM and an AppImage to `release/`. Building the RPM needs `rpmbuild` (`rpm-build` on Fedora).

## Notes

- Desktop audio and the microphone are mixed into one track.
- Recording a single window still captures all desktop audio, not only that app.
- If the microphone can hear the speakers, turn on echo cancellation or use headphones.
- macOS and Windows use the same capture path, but this first version was tested on Fedora.
