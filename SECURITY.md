# Security Policy

## Supported Versions

| Version | Supported |
| :--- | :---: |
| `1.1.x` | Yes |
| `< 1.1.0` | No |

## Security Architecture

- **100% Local Execution**: Qando makes zero external network requests. All QR rendering, fonts, and virtual video streams execute strictly inside browser memory.
- **Trusted Types Compliance**: Injected UI badges in `content/inject.js` use `document.createElement` and `textContent` without `innerHTML`.
- **User-Controlled Scope**: Webcam interception is only active when the master switch is turned ON.

## Reporting a Vulnerability

If you discover a security issue, please report it privately via [GitHub Security Advisories](https://github.com/MasterPandaa/Qando/security/advisories/new) instead of opening a public issue. We aim to acknowledge reports within 72 hours.
