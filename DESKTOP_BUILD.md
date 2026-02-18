# SplitDox Desktop Application

This document explains how to build the SplitDox desktop application using Tauri.

## Prerequisites

Before building the desktop app, you need to install Rust and system dependencies:

### Windows

1. Install [Microsoft Visual Studio C++ Build Tools](https://visualstudio.microsoft.com/visual-cpp-build-tools/)
2. Install [Rust](https://www.rust-lang.org/tools/install) using rustup:
   ```bash
   winget install --id=Rustlang.Rustup -e
   ```

### macOS

1. Install Xcode Command Line Tools:
   ```bash
   xcode-select --install
   ```
2. Install Rust:
   ```bash
   curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
   ```

### Linux

1. Install system dependencies:
   ```bash
   sudo apt update
   sudo apt install libwebkit2gtk-4.0-dev \
     build-essential \
     curl \
     wget \
     file \
     libssl-dev \
     libgtk-3-dev \
     libayatana-appindicator3-dev \
     librsvg2-dev
   ```
2. Install Rust:
   ```bash
   curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
   ```

## Building the Application

### Development Mode

Run the desktop app in development mode with hot-reload:

```bash
npm run tauri:dev
```

### Production Build

Build the desktop executable:

```bash
npm run tauri:build
```

The built application will be in `src-tauri/target/release/bundle/`:

- **Windows**: `src-tauri/target/release/bundle/msi/SplitDox_1.0.0_x64_en-US.msi`
- **macOS**: `src-tauri/target/release/bundle/dmg/SplitDox_1.0.0_x64.dmg`
- **Linux**: `src-tauri/target/release/bundle/deb/splitdox_1.0.0_amd64.deb` or `.AppImage`

## Application Icons

The app currently uses a placeholder icon. To create proper icons for all platforms:

1. Create a 1024x1024 PNG icon
2. Install tauricon:
   ```bash
   npm install -g @tauri-apps/tauricon
   ```
3. Generate icons:
   ```bash
   tauricon path/to/your/icon.png src-tauri/icons
   ```

## Features in Desktop App

The desktop version includes:

- Full document separation functionality
- Offline PDF processing
- File system access for saving split documents
- Native file dialogs
- Persistent window settings

## Configuration

Edit `src-tauri/tauri.conf.json` to customize:

- Window size and behavior
- Application name and version
- Bundle identifier
- Permissions and security settings
- Build targets

## Troubleshooting

### Build fails on Windows
- Ensure Visual Studio C++ Build Tools are installed
- Run from Visual Studio Developer Command Prompt

### Build fails on Linux
- Make sure all webkit2gtk dependencies are installed
- Check that Rust is in your PATH: `source $HOME/.cargo/env`

### App won't start
- Check console for errors
- Verify all environment variables are set in `.env`
- Ensure Supabase URLs are accessible

## Distribution

To distribute your application:

1. **Windows**: Use the generated `.msi` installer
2. **macOS**: Distribute the `.dmg` file (requires code signing for non-developer distribution)
3. **Linux**: Use `.deb`, `.AppImage`, or distribute via package managers

For production distribution, consider code signing your application for better user trust and security.
