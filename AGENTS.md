# Screen Recorder

## Packages

Install packages with pnpm. Other package managers are rejected.

## Files

Name source and test files in kebab-case, for example `audio-panel.tsx` and `file-writer.test.ts`.

Keep every source file at or under 200 lines.

## UI

Build renderer controls with React Aria Components from `react-aria-components`.

Theme the same controls per platform: Adwaita on Linux, Fluent on Windows, and compact system controls on macOS. Set `data-platform` on the app shell from `AppInfo.platform`.

## Commits

Use Conventional Commits, for example `feat: add pause`.
