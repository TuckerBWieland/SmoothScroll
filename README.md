# Smooth Scroll

A Chrome extension that smoothly auto-scrolls any webpage — perfect for screen recordings, demos, and presentations.

## Features

- **Adjustable scroll speed** — dial in exactly how fast you want the page to scroll
- **Start delay** — up to 10 seconds, so you have time to close the popup and get your recording ready
- **Smart scrollable detection** — works on standard pages as well as apps with custom scroll containers (e.g. Tailwind `overflow-hidden`, Base UI ScrollArea, etc.)
- **iframe support** — scrolls content inside embedded frames too
- **Instant stop** — any scroll, click, touch, or keypress (`Esc`, arrow keys, `Space`, `Page Up/Down`) immediately halts scrolling

## Installation

This extension is not yet published to the Chrome Web Store. To load it manually:

1. Clone or download this repo
2. Open Chrome and go to `chrome://extensions`
3. Enable **Developer mode** (toggle in the top-right)
4. Click **Load unpacked** and select the `SmoothScroll` folder

## Usage

1. Navigate to the page you want to scroll
2. Click the **Smooth Scroll** icon in your toolbar
3. Set your desired **Scroll Speed** (1 = slow, 10 = fast)
4. Set a **Start Delay** if you need time to position your recording window
5. Click **Start Scroll** — the popup closes and scrolling begins automatically

To stop early, press `Esc` or interact with the page in any way (scroll wheel, click, swipe).

## Files

| File | Description |
|------|-------------|
| `manifest.json` | Extension manifest (Manifest V3) |
| `content.js` | Injected script that drives the scroll animation |
| `popup.html` | Extension popup UI |
| `popup.js` | Popup logic — reads controls and triggers scrolling |
| `popup.css` | Popup styles |
| `icons/` | Extension icons (16×16, 48×48, 128×128) |

## Permissions

- `activeTab` — to access the current tab
- `scripting` — to inject the scroll script into the page
