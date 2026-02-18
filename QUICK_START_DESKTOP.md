# Quick Start - Building Your Desktop App

Your SplitDox application is now configured to build as a Windows/Mac/Linux desktop executable using Tauri!

## What Was Set Up

✅ Tauri dependencies installed
✅ Rust backend configured
✅ Build scripts added to package.json
✅ Desktop app configuration ready
✅ Web build tested successfully

## Next Steps to Create Your EXE

### 1. Install Rust (One-Time Setup)

**On Windows:**
```bash
winget install --id=Rustlang.Rustup -e
```
Or download from: https://www.rust-lang.org/tools/install

**On Mac/Linux:**
```bash
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
```

### 2. Install System Dependencies

**Windows:** Install Visual Studio C++ Build Tools from:
https://visualstudio.microsoft.com/visual-cpp-build-tools/

**Mac:**
```bash
xcode-select --install
```

**Linux:**
```bash
sudo apt install libwebkit2gtk-4.0-dev build-essential curl wget file libssl-dev libgtk-3-dev libayatana-appindicator3-dev librsvg2-dev
```

### 3. Build Your Desktop App

**Development mode (with hot reload):**
```bash
npm run tauri:dev
```

**Production build (creates installer):**
```bash
npm run tauri:build
```

### 4. Find Your Executable

After building, your installer will be in:

- **Windows:** `src-tauri/target/release/bundle/msi/SplitDox_1.0.0_x64.msi`
- **Mac:** `src-tauri/target/release/bundle/dmg/SplitDox_1.0.0_x64.dmg`
- **Linux:** `src-tauri/target/release/bundle/deb/splitdox_1.0.0_amd64.deb`

## File Size

Your desktop app will be approximately:
- **10-20 MB** (much smaller than Electron!)
- Includes all dependencies
- Works completely offline

## Features Included

Your desktop app will have:
- All web features working offline
- Native file dialogs for opening/saving PDFs
- Fast performance (uses system webview)
- Small file size (Tauri is lightweight)
- Auto-updates support (can be configured)

## Important Notes

- The first build will take 5-10 minutes (Rust compiles dependencies)
- Subsequent builds are much faster
- The app still connects to your Supabase database for features like download tracking and comments
- Users can install the app without needing an internet connection after download

For detailed documentation, see `DESKTOP_BUILD.md`
