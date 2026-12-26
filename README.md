# FocusDeck

Local-first Pomodoro productivity PWA: timer, task queue, session history and stats — entirely in your browser.

**Live:** https://focus.centavodev.bid

## Features
- Pomodoro cycles (focus / short / long break) plus a custom timer; configurable durations, auto-start next, sound
- Task queue with priorities, session estimates (🍅), reordering, active-task tracking and auto-completion
- Session history, today / 7-day / all-time stats, streak, 7-day chart
- Calendar export (.ics): completed sessions plus planned focus blocks for the open queue
- Offline PWA (installable, service worker), data in `localStorage`, JSON backup export/import
- Keyboard shortcuts: `Space` start/pause, `R` reset, `S` skip, `1/2/3` modes, `N` new task, `?` help
- Optional browser notifications

No account, no tracking, no server-side data.

## Run locally
```bash
npm run serve   # http://localhost:8080
npm test
```

## License
MIT
