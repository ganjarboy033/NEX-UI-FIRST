# Nexora Cloud (Web)

Nexora Cloud is a unified multi-cloud file explorer and archive workspace built with **React 19, TypeScript, Vite, and Tailwind CSS v4**. It preserves the core features and business logic of the original Nexora Cloud client in a modern browser-first web application.

## Features

- **Unified Multi-Cloud Explorer & Gallery**: Browse, search, filter, sort, and batch-manage files across Telegram TDLib Cloud, Google Drive, Google Photos, GitHub Repositories, and Local Browser Storage (IndexedDB).
- **Immersive Viewer & Inline Editor**: Full-screen preview with zoomable images, HTML5 audio/video playback, PDF rendering, inline code/text editing, sibling filmstrip, offline session caching, and Web Share support.
- **Encrypted `.nexora` Backups**: Client-side PBKDF2-SHA256 + AES-256-GCM encrypted backup export/import with summary inspection and optional credential protection.
- **Duplicate Detection & Storage Analytics**: Detect duplicates via SHA-256 hash, name + size, cross-cloud overlap, or similar media, plus storage breakdown by provider, category, extension, and period.
- **Integrations**:
  - **Telegram App Configuration & Login Flow**: Factory client defaults (`TelegramAppConfiguration`), phone/OTP/2FA/registration steps, QR login (`qrcode`), proxy settings, and storage channel management.
  - **GitHub Repository Storage**: Browse trees, verify access, list/create repositories, and upload or sync local files via the GitHub Contents REST API.
  - **Nexora Link Bridge & Self-Hosted Backend**: PKCE OAuth bridge testing (`/health`, `/api/info`), Google Drive & Google Photos Picker API integration, Telegram Bot API proxy tester, and Backend QR device pairing & catalog sync.
- **Transfer Queue, Trash & Activity Logs**: Pause/resume/cancel/retry transfers, soft-delete to Trash with restore or permanent purge, and filterable activity history with UTF-8 BOM CSV export.

## Development

```bash
npm install
npm run dev
```

Runs on `http://0.0.0.0:3000`.

## Build & Lint

```bash
npm run build
npm run lint
```

## UI refinement (CSS-first hybrid / Capacitor retained)

This revision keeps Nexora Cloud on its existing **React + TypeScript + Vite + Capacitor WebView** architecture. Android-specific capabilities remain in the existing Java plugins and foreground transfer service; this is not a Jetpack Compose or native-only rewrite.

The UI revision includes:
- A compact universal header control hub for gallery sources, media/status filters, grid density, batch selection, upload, album creation, sync, backup status, transfer queue, duplicate detection, and cloud/API shortcuts.
- A four-destination floating bottom pill for Foto, Aman, Album, and Cari, with safe-area spacing and drawer/navigation layer ordering.
- A lavender tonal dark default for fresh installs, with the existing light/dark and customization settings retained. Existing saved user preferences continue to take precedence over defaults.
- Solid tonal card and header surfaces, reduced stacked blur effects, and Android-specific motion/background reductions for mid-range devices.
- Album collection cards surfaced near the top of the Album page.
- Custom HTML5 video controls for validated video media (play/pause, seek, mute, 1x/1.5x/2x speed, and fullscreen). Existing media validation remains the gate before displaying the video player.
- Safe-area-aware viewer action controls and more resilient detail/metadata text wrapping.

The existing feature logic and Android bridge implementation are intentionally retained. Video codec/container support still depends on the Android System WebView; a file can pass media validation but remain unplayable if that WebView does not support its codec.

## Capacitor Android build

The existing Capacitor setup is retained:

```bash
npm ci
npm run build
npx cap sync android
cd android
./gradlew assembleRelease
```

The Android shell still uses `com.nexoracloud.app`, the `MainActivity extends BridgeActivity` entry point, and the existing Nexora TDLib, device, cloud HTTP, and foreground transfer implementations. Keep the existing Android project and custom plugins when making future UI changes.
