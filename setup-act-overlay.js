// Registers (or refreshes) the SkillDisplay overlay in OverlayPlugin's config.
// Close ACT before running:  node setup-act-overlay.js
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const NAME = "SkillDisplay";
const BUILD = path.join(__dirname, "build", "index.html");
const CFG = path.join(
  process.env.APPDATA,
  "Advanced Combat Tracker",
  "Config",
  "RainbowMage.OverlayPlugin.config.json"
);

if (!fs.existsSync(BUILD)) {
  console.error("ERROR: build not found at " + BUILD + "\nRun: npm run build");
  process.exit(1);
}
if (!fs.existsSync(CFG)) {
  console.error("ERROR: OverlayPlugin config not found at " + CFG);
  process.exit(1);
}

// file:/// URL with the path segments percent-encoded, same style as the cactbot entry.
const url =
  "file:///" +
  BUILD.replace(/\\/g, "/")
    .split("/")
    .map((seg) => encodeURIComponent(seg))
    .join("/")
    .replace("%3A", ":");

const raw = fs.readFileSync(CFG, "utf8");
const cfg = JSON.parse(raw);
cfg.Overlays = cfg.Overlays || [];

// Reuse an existing entry's identity/geometry so re-running does not reset your layout.
const existing = cfg.Overlays.find((o) => o.Name === NAME);
const typeOf =
  (cfg.Overlays.find((o) => o["$type"]) || {})["$type"] ||
  "RainbowMage.OverlayPlugin.Overlays.MiniParseOverlayConfig, OverlayPlugin.Core, Version=0.19.114.0, Culture=neutral, PublicKeyToken=null";

const entry = {
  forceWhiteBackground: false,
  GlobalHotkeys: [],
  ActwsCompatibility: false, // must stay false: true suppresses the onLogLine event
  NoFocus: true,
  Zoom: 0,
  ForceWhiteBackground: false,
  MuteWhenHidden: false,
  Name: NAME,
  Uuid: existing ? existing.Uuid : crypto.randomUUID(),
  IsVisible: true,
  Disabled: false,
  IsClickThru: existing ? existing.IsClickThru : false,
  Position: existing ? existing.Position : "8, 320",
  Size: existing ? existing.Size : "1100, 220",
  Url: url,
  MaxFrameRate: 30,
  GlobalHotkeyEnabled: false,
  GlobalHotkey: 0,
  GlobalHotkeyModifiers: 0,
  GlobalHotkeyType: 0,
  IsLocked: existing ? existing.IsLocked : false,
  LogConsoleMessages: false,
  HideOutOfCombat: false,
  "$type": typeOf,
};

const backup = CFG + ".before-skilldisplay-" + Date.now() + ".bak";
fs.copyFileSync(CFG, backup);

if (existing) {
  cfg.Overlays[cfg.Overlays.indexOf(existing)] = entry;
} else {
  cfg.Overlays.push(entry);
}

fs.writeFileSync(CFG, JSON.stringify(cfg, null, 2));

console.log("backup   : " + backup);
console.log("config   : " + CFG);
console.log("action   : " + (existing ? "updated existing entry" : "added new entry"));
console.log("url      : " + url);
console.log("overlays : " + cfg.Overlays.map((o) => o.Name).join(", "));
