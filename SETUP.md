# SkillDisplay — patched fork, wired into ACT

Upstream: https://github.com/Rawrington/SkillDisplay (last commit 2022-01-13, unmaintained)

## Why it needed patching

Two separate things were broken:

1. **Dead API.** Every icon was fetched from XIVAPI **v1**
   (`https://xivapi.com/Action/{id}?columns=...`), which now returns a
   deprecation error instead of data. `Action.js` renders `null` when there is
   no icon, so the stock overlay showed a completely empty bar.
2. **Broken OverlayPlugin path.** `ACTListener.js` did `callback(...e.detail)`.
   OverlayPlugin's legacy `onLogLine` event delivers `detail` as a **JSON
   string**, not an array, so the spread produced individual *characters* and
   no log code ever matched. Only the (now largely dead) ACTWebSocket path
   worked upstream.

## What changed

- `src/Action.js` — fetches `https://v2.xivapi.com/api/sheet/Action/{id}?fields=Name,Icon,ActionCategory`
  and maps the v2 response back onto the shape the component already used.
  Icons come from the v2 asset endpoint using the hi-res (`path_hr1`) texture.
  Failures and unknown action ids are now cached as misses instead of
  retrying forever or throwing.
- `src/ACTListener.js` — accepts `e.detail` as either a JSON string or a real
  array, and ignores anything else.
- `package.json` — `homepage` set to `"."` so the build uses relative asset
  paths and can be loaded straight off disk via a `file:///` URL.

The GCD/oGCD split still works: XIVAPI v2's `ActionCategory.value` uses the
same numbering as v1's `ActionCategoryTargetID` (`4` = Ability = oGCD).

## Rebuilding after an edit

```
npm install        # once
npm run build
```

Then restart ACT (or just reload the overlay) to pick up the new bundle.

## How it is wired into ACT

Registered as an OverlayPlugin overlay named `SkillDisplay` in
`%APPDATA%\Advanced Combat Tracker\Config\RainbowMage.OverlayPlugin.config.json`,
pointing at `file:///D:/Coding/SkillDisplay/build/index.html`.

`setup-act-overlay.js` is what did it. It is idempotent — re-run it with ACT
closed if the entry ever gets lost, and it will keep your existing position,
size, lock and click-thru settings:

```
node setup-act-overlay.js
```

It writes a timestamped `.bak` of the config next to it every time.

### Important settings

- **`ActwsCompatibility` must stay `false`.** Counter-intuitively, turning it
  *on* makes OverlayPlugin send log lines as fake-WebSocket messages and it
  never dispatches the `onLogLine` DOM event this overlay listens for.
- Do not add anything to the page that calls `startOverlayEvents()` or
  `callOverlayHandler()` — the first such call makes OverlayPlugin
  unsubscribe from the legacy event and the overlay goes silent.
- It was added with click-thru **off** and lock **off** so you can drag and
  size it. Turn both on from ACT's overlay config once it is where you want it;
  note that click-thru also disables the clickable rotation buttons.

## Behaviour

- Shows only **your own** actions.
- Keeps the current rotation plus the last 2 encounters; the buttons expand them.
- Starts a new encounter on zone change, wipe, countdown end, or 120s idle.
- Each scrolling icon lives 10 seconds.

## Appearance

There is no config UI — `src/Config.js` is an empty file upstream. All sizing
and colour lives in `src/css/` (GCD icons `3rem`, oGCD `2rem`, 10s scroll,
`rgba(20,20,20,0.3)` bar with gridlines at 25/50/75%). Edit and rebuild.
