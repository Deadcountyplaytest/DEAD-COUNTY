# Dead County, desktop playtest

The same game as the phone version (same code, same art) with a keyboard and mouse. Needs a browser with WebGL 2.

- `desk.js` the desktop side: window, keyboard and mouse, loading, picture formats, quality, error report
- `tex.js`, `tex.wasm` read the game's ASTC pictures and turn them into S3TC, or plain RGBA when a card has neither
- Add `?quality=low|medium|high|ultra` or `?format=astc|s3tc|rgba` to the address to force one

`tex.wasm` contains astcenc, Copyright 2011-2025 Arm Limited, under the Apache License 2.0 (https://www.apache.org/licenses/LICENSE-2.0). Its source is at https://github.com/ARM-software/astc-encoder
