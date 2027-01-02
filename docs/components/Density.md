[CALMness](../../README.md) › [Docs](../README.md) › [Components](README.md) · [Live demo](https://ayansasmal.github.io/calmness/demo/)

# Density
One attribute per device changes control heights, tap targets, row heights, card padding and body size together.

```html
<html lang="en-AU" data-density="kiosk">   <!-- compact | comfortable | kiosk; leave it out to follow the device -->
```

| `data-density` | Device | Control | Tap | Row | Body |
|---|---|---|---|---|---|
| `compact` (default) | MacBook | 34px | 28px | 40px | 15px |
| `comfortable` (auto on touch) | iPhone, iPad | 44px | 44px | 52px | 16px |
| `kiosk` | Pi 7" | 72px | 72px | 80px | 20px |

A 7" 720 × 1280 screen packs about 210 pixels into an inch, so the kiosk also scales the small text styles: labels and captions are 18px, and nothing is smaller. 72px is about 8.7mm, a comfortable fingertip.
