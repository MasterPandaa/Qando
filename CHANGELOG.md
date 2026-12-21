# Changelog

All notable changes to **Qando** are documented in this file.

## [1.1.0] - 2026-12-21

### Added
- Rebranded project to **Qando — Virtual QR Camera** with custom **Emerald Studio** visual identity (`icons/icon.svg`, `icon16.png`, `icon48.png`, `icon128.png`).
- Interactive **Living SVG Mascot** (`assets/qando-mascot.css`) with smooth zero-jump transitions across `OFF`, `LIVE`, and `SCAN` states.
- First-install **Welcome & Onboarding Page** (`welcome/welcome.html`) with visual 3-step guide, live interactive settings synced to `chrome.storage.local`, and authentic scannable QR stream preview.
- Interactive **Demo QR ↔ Kamera Normal** and **Buka Kamera ↔ Tutup Kamera** toggles in `test/test-scanner.html`.
- Self-hosted offline variable fonts (**Manrope** and **JetBrains Mono**) in `assets/fonts/` with shared design tokens (`assets/qando-tokens.css`).
- GitHub Actions CI workflow (`.github/workflows/ci.yml`) and full Community Health documentation (`CONTRIBUTING.md`, `SECURITY.md`, `CODE_OF_CONDUCT.md`, issue & PR templates).

### Changed
- Redesigned Popup UI (`popup/`) and Built-in Test Scanner (`test/`) in Emerald Studio Daylight Minimal styling with WCAG AA contrast and zero-slop verification.
- Aligned virtual stream watermark, emerald laser scanline, device label (`Qando (Virtual QR Camera)`), and floating on-screen status pill in `content/inject.js`.

### Fixed
- Eliminated duplicate laser scanline overlay on `test/test-scanner.html` so stream laser strictly reflects user settings.
- Fixed SVG `transform` collision and `prefers-reduced-motion` freeze so mascot and laser transitions stay centered and smooth.

## [1.0.3] - 2026-04-01

### Added
- Initial Manifest V3 virtual webcam bypass extension with `getUserMedia` interception, 720p @ 30 FPS canvas QR stream, quick presets, 10-item history, and built-in test scanner.
