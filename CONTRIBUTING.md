# Contributing to Qando

Thank you for your interest in improving **Qando**!

## Development Setup

1. Fork and clone the repository:
   ```bash
   git clone https://github.com/MasterPandaa/Qando.git
   cd Qando
   ```
2. Load the folder as an unpacked extension in `chrome://extensions`, `opera://extensions`, or `edge://extensions`.
3. Open `test/test-scanner.html` from the extension popup to verify virtual camera stream interception and `BarcodeDetector` scanning.

## Verification Before Opening a Pull Request

Run the local syntax and manifest checks:

```bash
node --check popup/popup.js
node --check welcome/welcome.js
node --check test/test-scanner.js
node --check content/inject.js
node --check content/isolated.js
node --check background/service-worker.js
node -e "JSON.parse(require('fs').readFileSync('manifest.json','utf8')); console.log('manifest OK')"
```

## Guidelines
- Keep the extension **100% offline and dependency-free** (no external CDNs, analytics, or telemetry).
- Use safe DOM construction (`document.createElement` + `textContent`) rather than `innerHTML` to preserve Trusted Types compatibility.
- Keep pull requests focused and include before/after screenshots for UI changes.
