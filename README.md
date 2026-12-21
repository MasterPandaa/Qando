<p align="center">
  <a href="https://github.com/MasterPandaa/Qando">
    <img src="assets/hero-banner.png" alt="Qando — Virtual QR Camera for Instant Browser Testing" width="100%">
  </a>
</p>

<h3 align="center">Type any text. Flip the switch. Stream a crisp 720p QR Code straight to any browser camera.</h3>

<p align="center">
  A free, private Manifest V3 browser extension for <b>Chrome, Opera, Edge, Brave, and Firefox</b>.<br>
  No phone. No printed barcodes. No OBS setup. 100% local &amp; offline in your browser.
</p>

<p align="center">
  <a href="https://github.com/MasterPandaa/Qando/releases/tag/v1.1.0"><img src="https://img.shields.io/github/v/release/MasterPandaa/Qando?style=flat-square&color=047857&label=release" alt="Release v1.1.0"></a>
  <a href="LICENSE"><img src="https://img.shields.io/github/license/MasterPandaa/Qando?style=flat-square&color=0f766e" alt="MIT License"></a>
  <a href="https://github.com/MasterPandaa/Qando/actions/workflows/ci.yml"><img src="https://github.com/MasterPandaa/Qando/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <img src="https://img.shields.io/badge/Chrome%20%7C%20Opera%20%7C%20Edge-supported-059669?style=flat-square" alt="Chromium Browsers">
  <img src="https://img.shields.io/badge/Firefox-supported-059669?style=flat-square" alt="Firefox">
  <img src="https://img.shields.io/badge/Privacy-100%25%20Local%20%26%20Offline-13171b?style=flat-square" alt="100% Local and Offline">
</p>

<p align="center">
  <a href="#download--install"><b>Download &amp; Install</b></a> &bull;
  <a href="#screenshots"><b>Screenshots</b></a> &bull;
  <a href="#who-is-qando-for"><b>Who It's For</b></a> &bull;
  <a href="#why-qando-vs-alternatives"><b>Comparison</b></a> &bull;
  <a href="#for-developers"><b>Developer Docs</b></a> &bull;
  <a href="#frequently-asked-questions-faq"><b>FAQ</b></a> &bull;
  <a href="#privacy--security"><b>Privacy</b></a>
</p>

---

## What is Qando?

**Qando** is a free, open-source **virtual QR camera browser extension** (Manifest V3) that intercepts `navigator.mediaDevices.getUserMedia()` locally and feeds a high-contrast **1280×720 @ 30 FPS QR Code video stream** into any web-based barcode or QR scanner. Instead of printing physical barcodes, holding a smartphone screen up to a laptop webcam, or installing heavy virtual camera drivers like OBS, QA testers, end-users, and developers can switch QR payloads in one click and test web scanners instantaneously.

---

## Who is Qando For?

| Audience | Daily Frustration Solved | What You Get in Qando |
| :--- | :--- | :--- |
| **QA Engineers & Testers** | Holding a phone in front of a webcam 50 times a day to test check-in, inventory, or ticket scanners. | One-click **Presets**, **10-item Quick History**, and real-time QR stream switching without reloading the page. |
| **End-Users & Demo Presenters** | Presenting a live QR scanning workflow on Zoom/Meet or testing a web portal on a desktop with no webcam. | Clean guided **Welcome Page**, 1-click **ON/OFF** switch, and built-in **Test Scanner** — zero command line needed. |
| **Frontend & WebRTC Developers** | Debugging `html5-qrcode`, `ZXing`, `vue-qrcode-reader`, `QuaggaJS`, or `jsQR` integration on localhost. | Transparent `MediaDevices.prototype.getUserMedia` + `enumerateDevices` hook with deterministic `720p @ 30 FPS` frames. |

---

## The 5 Pains Qando Solves

| Without Qando | With Qando |
| :--- | :--- |
| Generate QR on an external site → send image to phone → point phone at laptop camera → fight glare & autofocus. | Type text in the Qando popup → click **Generate & Activate** → scanner reads it in milliseconds. |
| Switching test payloads requires regenerating images or swapping paper printouts. | Click any item in **Quick History** or **Presets** — the live video feed updates immediately without reloading the tab. |
| Installing heavy virtual camera software (OBS / ManyCam) eats hundreds of MBs of RAM and needs OS drivers. | Pure browser Manifest V3 extension — zero OS drivers, zero external APIs, negligible memory footprint. |
| Hard to tell whether a page is using your real webcam or a virtual feed. | Optional **on-screen status pill** (`Qando: SAMPLE-QR-001`) + **toolbar ON/OFF badge** + **Living SVG mascot**. |
| Unsure if a scanner bug is in your app or your webcam feed. | Built-in **Qando Test Scanner** (`test/test-scanner.html`) verifies `BarcodeDetector` & virtual stream independently. |

---

## Screenshots

<table>
  <tr>
    <td width="38%" align="center">
      <img src="assets/screenshots/popup.png" alt="Qando Extension Popup UI with Living Mascot and Live QR Stream Preview" width="100%">
      <br><sub><b>Extension Popup</b> — Master toggle, presets, live QR preview &amp; quick history</sub>
    </td>
    <td width="62%" align="center">
      <img src="assets/screenshots/welcome.png" alt="Qando Onboarding Welcome Page with 3 Visual Steps and Live Settings" width="100%">
      <br><sub><b>Welcome &amp; Onboarding</b> — Visual 3-step guide &amp; live stream settings preview</sub>
    </td>
  </tr>
  <tr>
    <td colspan="2" align="center">
      <img src="assets/screenshots/test-scanner.png" alt="Qando Built-in Test Scanner with Demo QR and Normal Camera Toggle" width="100%">
      <br><sub><b>Built-in Test Scanner</b> — Toggle <b>Buka/Tutup Kamera</b> &amp; switch <b>Demo QR ↔ Normal Camera</b> live</sub>
    </td>
  </tr>
</table>

---

## Download & Install

### Option A: End-Users (Fastest — No Git Required)
1. Download **`Qando-v1.1.0.zip`** from the [Latest Release](https://github.com/MasterPandaa/Qando/releases/latest) and extract the folder.
2. Open your browser's extensions page:
   - **Chrome / Brave**: `chrome://extensions`
   - **Opera / Opera GX**: `opera://extensions`
   - **Microsoft Edge**: `edge://extensions`
3. Turn on **Developer mode** (top-right toggle).
4. Click **Load unpacked** and select the extracted `Qando` folder.
5. The **Qando Welcome Page** opens automatically — pin the Qando icon to your toolbar and click **Coba Test Scanner**.

### Option B: Mozilla Firefox
1. Download and extract **`Qando-v1.1.0.zip`** (or clone the repo).
2. Open `about:debugging#/runtime/this-firefox`.
3. Click **Load Temporary Add-on...** and select `manifest.json`.

### Option C: Developers (Clone from Source)
```bash
git clone https://github.com/MasterPandaa/Qando.git
cd Qando
# Load this directory via "Load unpacked" in chrome://extensions
```

---

## Why Qando vs Alternatives

| Capability | **Qando (Browser Extension)** | Phone / Printed QR | OBS Virtual Camera |
| :--- | :---: | :---: | :---: |
| **Setup Time** | **< 30 seconds** | 2–5 minutes per code | 10–15 minutes + driver install |
| **Works Without Physical Webcam** | **Yes** | No | Yes |
| **Real-Time Text-to-QR Switch** | **Instant (1 click)** | Manual | Manual scene/image swap |
| **OS Drivers / Heavy App Needed** | **None (100% Browser)** | Physical phone/printer | Desktop app + virtual driver |
| **Offline & Zero Telemetry** | **Yes (100% Local)** | Depends on QR site | Yes |
| **Built-in QR Verifier Page** | **Included** | No | No |

---

## For Developers

### How It Works (Architecture)

```mermaid
flowchart LR
    Popup["Popup / Welcome UI\n(chrome.storage.local)"] --> Bridge["Isolated Bridge\n(content/isolated.js)"]
    Bridge --> Hook["MAIN World Hook\n(content/inject.js)"]
    Hook --> Canvas["HD Canvas Renderer\n(1280x720 @ 30 FPS)"]
    Canvas --> Stream["captureStream(30)\nMediaStreamTrack"]
    Stream --> App["Target Web Scanner\n(ZXing / html5-qrcode / jsQR)"]
```

- **Dual-World Injection**: `content/isolated.js` syncs extension configuration from `chrome.storage.local` to the page via DOM attributes and `CustomEvent` / `window.postMessage`, while `content/inject.js` runs in `"world": "MAIN"` at `document_start` to intercept both `MediaDevices.prototype.getUserMedia` and `navigator.mediaDevices.getUserMedia` (plus `enumerateDevices()`).
- **30 FPS Frame Heartbeat**: A 2×2 corner modulation pixel keeps `canvas.captureStream(30)` emitting active frames continuously so strict scanner libraries never stall on static frames.
- **Trusted Types Safe**: On-screen status badges are constructed strictly with `document.createElement` and `textContent` (zero `innerHTML`) to avoid TrustedHTML CSP errors on hardened sites.

### Codebase at a Glance
- `manifest.json` (~63 lines): Manifest V3 config for Chromium & Firefox Gecko (`>= 109.0`).
- `content/inject.js` (~488 lines): `getUserMedia` / `enumerateDevices` hook, 720p HD QR canvas renderer, laser scanline, and TrustedHTML-safe floating badge.
- `content/isolated.js` (~90 lines): Isolated-world storage bridge to MAIN world.
- `popup/popup.html`, `popup.css`, `popup.js`: Main popup UI, preset chips, 10-item history, copy/download PNG, and reactive Living SVG mascot.
- `welcome/welcome.html`, `welcome.css`, `welcome.js`: First-install onboarding page with visual steps and live stream settings preview.
- `test/test-scanner.html`, `test-scanner.css`, `test-scanner.js`: Built-in `BarcodeDetector` QA verifier with **Buka/Tutup Kamera** and **Demo QR ↔ Kamera Normal** toggles.
- `background/service-worker.js` (~76 lines): Toolbar `ON`/`OFF` badge manager and first-install welcome trigger.
- `assets/`: Self-hosted `Manrope` & `JetBrains Mono` WOFF2 fonts, shared design tokens (`qando-tokens.css`), and unified mascot motion (`qando-mascot.css`).

### Scope & Honest Caveats
- **Browser-scoped**: Qando intercepts browser `getUserMedia()` calls (web apps). It does not create an OS-level DirectShow/AVFoundation webcam for native desktop apps like Zoom Desktop.
- **Protected browser pages**: Chrome/Edge/Opera block content script injection on internal `chrome://`, `edge://`, `opera://`, and Web Store pages by browser security design.
- **Native `BarcodeDetector` availability**: The built-in Test Scanner uses the browser's native `BarcodeDetector` API when available (Chrome/Edge/Opera) and falls back to live video stream verification on browsers without native `BarcodeDetector`.

---

## Frequently Asked Questions (FAQ)

<details>
<summary><b>How do I test a QR code scanner in Chrome or Opera without a physical camera?</b></summary>
Install Qando, type any text or URL into the popup, and click <b>Generate &amp; Aktifkan</b>. Qando injects a virtual 720p QR code video stream into <code>getUserMedia()</code> so any web QR scanner reads it even on a desktop with no webcam attached.
</details>

<details>
<summary><b>Which JavaScript QR &amp; barcode scanner libraries work with Qando?</b></summary>
Qando works out of the box with <code>html5-qrcode</code>, <code>@zxing/browser</code> (ZXing), <code>vue-qrcode-reader</code>, <code>jsQR</code>, <code>QuaggaJS</code>, <code>qr-scanner</code>, and the browser's native <code>BarcodeDetector</code> API.
</details>

<details>
<summary><b>Does Qando disable my real webcam permanently?</b></summary>
No. Flip the master switch in the Qando popup to <b>OFF</b> (or click <b>Stop (Kamera Normal)</b> in Test Scanner) and your browser immediately returns to your physical webcam.
</details>

<details>
<summary><b>Is my QR data sent to any server?</b></summary>
Never. Qando runs 100% locally inside your browser with zero external network requests, zero analytics, and zero third-party APIs.
</details>

---

## Privacy & Security

- **Zero External Network Calls**: All QR generation (`qrcode.min.js`), self-hosted fonts (`assets/fonts/`), and canvas video streams run completely offline.
- **Minimal Permissions**: Uses only `storage`, `tabs`, `activeTab`, and `scripting` to sync settings and inject the virtual camera hook when enabled.
- Found a vulnerability? Please review [SECURITY.md](SECURITY.md).

---

## Contributing & License

Contributions, feedback, and issue reports are warmly welcome! See [CONTRIBUTING.md](CONTRIBUTING.md) and [CHANGELOG.md](CHANGELOG.md).

Distributed under the [MIT License](LICENSE) by **[@MasterPandaa](https://github.com/MasterPandaa)**.

<sub>*Disclaimer: Qando is an independent open-source project and is not affiliated with or endorsed by Google, Opera, Microsoft, or Mozilla.*</sub>
