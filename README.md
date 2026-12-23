## SkillDisplay

A simple no-frills overlay for FFXIV that shows the actions you press scrolling
across an overlay window, plus an expandable rotation list per encounter.

This is a patched fork of
[Rawrington/SkillDisplay](https://github.com/Rawrington/SkillDisplay), which has
been unmaintained since January 2022 and no longer works as published.

## Preview
![preview.png](./images/preview.png)

## What was fixed

**Icons never loaded.** Every action icon was fetched from XIVAPI v1, which has
since been retired and now answers every request with a deprecation error. The
component renders nothing when an icon is missing, so the overlay showed a
permanently empty bar. It now queries the XIVAPI v2 sheet endpoint and loads
hi-res icon textures, and caches misses so an unknown action id is not
refetched on every render.

**The OverlayPlugin path never worked.** The log line listener spread
`e.detail` straight into its callback, but OverlayPlugin's legacy `onLogLine`
event delivers `detail` as a JSON *string* rather than an array. The spread
therefore produced individual characters and no log code ever matched. It now
accepts either form. Upstream, only the ACTWebSocket path worked, and
ACTWebSocket is effectively dead.

The production build also uses relative asset paths now, so it can be loaded
straight off disk as a local overlay.

## Installation

### OverlayPlugin (recommended)

Build it first:

```
npm install
npm run build
```

Then in ACT, under Plugins and OverlayPlugin.dll, create a new **MiniParse**
overlay and set its URL to the built page:

```
file:///D:/path/to/SkillDisplay/build/index.html
```

On Windows, `node setup-act-overlay.js` will do that for you. Close ACT first.
It backs up the OverlayPlugin config before touching it, and re-running it
preserves your existing position, size, lock and click-thru settings.

Two settings will silently break the overlay:

- **Leave `ActwsCompatibility` off.** Turning it on makes OverlayPlugin deliver
  log lines as fake WebSocket messages, and it then never dispatches the
  `onLogLine` event this overlay listens for.
- **Do not call `startOverlayEvents()` or `callOverlayHandler()`** from the
  page. The first such call makes OverlayPlugin unsubscribe from the legacy
  event and the overlay goes silent.

### ACTWebSocket (legacy)

Make sure the 'Using BeforeLogLineRead' box is checked in ACTWebSocket, then
use 'Add URL' with the address of your built copy. Upstream only ever confirmed
this working on the QT5.8.0 variant of OverlayProc with ACTWebSocket 1.3.3.9.

## Usage

- Only your own actions are shown.
- The current rotation plus the last two encounters are kept; the buttons
  expand them.
- A new encounter starts on a zone change, a wipe, the end of a countdown, or
  120 seconds without an action.
- Each scrolling icon lives for ten seconds.

There is no settings UI; `src/Config.js` is empty upstream and still is.
Appearance lives in `src/css/` — GCD icons are `3rem` wide, oGCDs `2rem`, on a
translucent bar with gridlines. Edit it and rebuild.

[SETUP.md](./SETUP.md) has the fuller write-up, including how the overlay is
registered with OverlayPlugin.

## Credits

Original overlay by [Rawrington](https://github.com/Rawrington/SkillDisplay).
Action and icon data from [XIVAPI](https://v2.xivapi.com/).
