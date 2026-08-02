# PlayCanvas Standalone Development Guide

This guide explains how to develop PlayCanvas applications **without requiring the PlayCanvas Editor** or an online account, using only the open-source PlayCanvas Engine.

## 🎯 Overview

The PlayCanvas Engine is **open source** (MIT license) and can be used completely independently from the PlayCanvas Editor cloud service. This allows for:

- **Local development** with your preferred tools
- **No account required** - work entirely offline
- **Modern build workflows** with npm, TypeScript, and bundlers
- **Direct WebXR integration** for AR/VR applications
- **Full source control** over your entire project

## 🚀 Quick Start Options

### Option 1: NPM with Build Tools (Recommended)

**Prerequisites:**
- Node.js 18+ installed

**Setup:**
```bash
# Create your project
mkdir my-spatial-gallery
cd my-spatial-gallery

# Initialize npm project
npm init -y

# Install PlayCanvas engine and Vite build tool
npm install playcanvas vite --save-dev

# Optional: Add TypeScript support
npm install typescript @types/node --save-dev
```

**Project Structure:**
```
my-spatial-gallery/
├── index.html
├── main.js (or main.ts)
├── package.json
└── assets/
    ├── models/
    ├── textures/
    └── sounds/
```

**index.html:**
```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Spatial Gallery</title>
    <style>
        body {
            margin: 0;
            overflow: hidden;
            background: #000;
        }
        #application {
            width: 100vw;
            height: 100vh;
        }
    </style>
</head>
<body>
    <canvas id="application"></canvas>
    <script type="module" src="./main.js"></script>
</body>
</html>
```

**main.js:**
```javascript
import * as pc from 'playcanvas';

// Create PlayCanvas application
const canvas = document.getElementById('application');
const app = new pc.Application(canvas, {
    mouse: new pc.Mouse(canvas),
    touch: new pc.TouchDevice(canvas),
    keyboard: new pc.Keyboard(window),
    gamepads: new pc.GamePads()
});

// Set canvas resolution
app.setCanvasFillMode(pc.FILLMODE_FILL_WINDOW);
app.setCanvasResolution(pc.RESOLUTION_AUTO);

// Resize canvas when window resizes
window.addEventListener('resize', () => app.resizeCanvas());

// Start the application
app.start();

// Your spatial gallery code goes here...
console.log('Spatial Gallery Started!');
```

**Development Commands:**
```bash
# Start development server with hot reload
npx vite

# Build for production
npx vite build

# Preview production build
npx vite preview
```

### Option 2: CDN with Import Maps (No Build Step)

**index.html:**
```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Spatial Gallery</title>
    <script type="importmap">
    {
        "imports": {
            "playcanvas": "https://cdn.jsdelivr.net/npm/playcanvas@2.2.2/+esm"
        }
    }
    </script>
    <style>
        body { margin: 0; overflow: hidden; background: #000; }
        #application { width: 100vw; height: 100vh; }
    </style>
</head>
<body>
    <canvas id="application"></canvas>
    <script type="module" src="./main.js"></script>
</body>
</html>
```

**main.js:** (Same as above, but import becomes:)
```javascript
import * as pc from 'playcanvas';
// ... rest of code
```

**Serve locally:**
```bash
# Install serve globally
npm install -g serve

# Serve your project
serve .

# Or use Python
python -m http.server 8000
```

## 🥽 WebXR Integration

PlayCanvas has excellent **built-in WebXR support** for AR/VR without requiring the editor:

**WebXR Setup:**
```javascript
// Check WebXR support
if (app.xr.supported) {
    console.log('WebXR supported');

    // Enable image tracking for QR codes
    if (app.xr.imageTracking.supported) {
        app.xr.imageTracking.add('qr-marker', '/assets/qr-codes/marker.png');
    }
} else {
    console.log('WebXR not supported, using fallback mode');
}

// Start AR session (requires user interaction)
function startAR() {
    if (app.xr.isAvailable(pc.XRTYPE_AR)) {
        app.xr.start(camera, pc.XRTYPE_AR, pc.XRSPACE_LOCALFLOOR);
    }
}

// Add event listeners
app.xr.on('start', () => console.log('XR session started'));
app.xr.on('end', () => console.log('XR session ended'));
```

## 📁 Migrating from Editor-Based Scripts

The Spatial Gallery scripts can be adapted to work in standalone mode:

**1. Convert PlayCanvas Script Components to ES Modules:**

**Before (Editor format):**
```javascript
var SpatialGalleryManager = pc.createScript('spatialGalleryManager');

SpatialGalleryManager.prototype.initialize = function() {
    // initialization code
};
```

**After (Standalone format):**
```javascript
export class SpatialGalleryManager {
    constructor(app, entity) {
        this.app = app;
        this.entity = entity;
        this.initialize();
    }

    initialize() {
        // initialization code
    }
}
```

**2. Manual Entity Setup:**

**Before (Editor sets up scene):**
```javascript
// Editor handles entity creation and script attachment
```

**After (Manual setup):**
```javascript
// Create camera entity
const camera = new pc.Entity('Camera');
camera.addComponent('camera', {
    clearColor: new pc.Color(0, 0, 0),
    farClip: 100
});

// Add spatial gallery manager
const galleryManager = new SpatialGalleryManager(app, camera);
camera.galleryManager = galleryManager;

app.root.addChild(camera);
```

## 🔧 Advanced Development Setup

### TypeScript Configuration

**tsconfig.json:**
```json
{
    "compilerOptions": {
        "target": "ES2020",
        "module": "ESNext",
        "moduleResolution": "bundler",
        "allowSyntheticDefaultImports": true,
        "esModuleInterop": true,
        "strict": true,
        "skipLibCheck": true,
        "forceConsistentCasingInFileNames": true
    },
    "include": ["src/**/*"],
    "exclude": ["node_modules", "dist"]
}
```

### Vite Configuration

**vite.config.js:**
```javascript
import { defineConfig } from 'vite';

export default defineConfig({
    server: {
        https: true, // Required for WebXR
        host: '0.0.0.0' // Allow mobile testing
    },
    build: {
        target: 'es2020',
        rollupOptions: {
            output: {
                manualChunks: {
                    'playcanvas': ['playcanvas']
                }
            }
        }
    }
});
```

### Asset Loading

**Load assets programmatically:**
```javascript
const assetLoader = new pc.AssetRegistry(app);

// Load texture
const textureAsset = new pc.Asset('my-texture', 'texture', {
    url: '/assets/textures/my-texture.jpg'
});

assetLoader.add(textureAsset);
assetLoader.load(textureAsset, (err, asset) => {
    if (!err) {
        console.log('Texture loaded:', asset.resource);
    }
});
```

## 🔬 Testing and Development

### Local HTTPS Server (Required for WebXR)

**Using Vite (automatically provides HTTPS):**
```bash
npx vite --host 0.0.0.0
```

**Using serve with HTTPS:**
```bash
npx serve -s . --ssl-cert ./cert.pem --ssl-key ./key.pem
```

**Generate self-signed certificates:**
```bash
# Install mkcert
npm install -g mkcert

# Create certificates
mkcert localhost 127.0.0.1 ::1
```

### Mobile Testing

1. **Connect to same WiFi network**
2. **Find your local IP:** `ipconfig` (Windows) or `ifconfig` (Mac/Linux)
3. **Access via mobile browser:** `https://192.168.1.100:5173`
4. **Accept security warning** for self-signed certificates

### Debug Tools

**Enable PlayCanvas debugging:**
```javascript
// Enable debug mode
app.debug = true;

// Add performance stats
const stats = new pc.CpuTimer(app);
stats.enabled = true;

// Log XR events
app.xr.on('start', () => console.log('XR started'));
app.xr.on('imagetracking:add', (image) => console.log('Image tracked:', image));
```

## 📚 Resources

### Official Documentation
- [PlayCanvas Engine Standalone Guide](https://developer.playcanvas.com/user-manual/engine/standalone/)
- [PlayCanvas WebXR Documentation](https://developer.playcanvas.com/user-manual/xr/)
- [PlayCanvas API Reference](https://api.playcanvas.com/)

### Community Resources
- [PlayCanvas GitHub Repository](https://github.com/playcanvas/engine)
- [PlayCanvas Forum](https://forum.playcanvas.com/)
- [Awesome PlayCanvas](https://github.com/playcanvas/awesome-playcanvas)

### Build Tools Integration
- [Vite Documentation](https://vitejs.dev/)
- [Webpack PlayCanvas Integration](https://github.com/playcanvas/webpack-playcanvas)
- [TypeScript PlayCanvas Template](https://github.com/snowfrogdev/typescript-playcanvas-template)

## ⚡ Performance Tips

1. **Use import maps for faster development** (no bundling needed)
2. **Enable tree shaking in production** builds
3. **Load assets asynchronously** to avoid blocking
4. **Use WebXR Emulator** for development without AR device
5. **Test on actual devices** regularly for performance validation

## 🤝 Advantages vs Editor

**Standalone Development Benefits:**
- ✅ **No account required** - work completely offline
- ✅ **Full source control** - track every change in git
- ✅ **Modern tooling** - use any IDE, linter, formatter
- ✅ **Custom build pipeline** - integrate with any CI/CD
- ✅ **Better collaboration** - standard web development workflow
- ✅ **No vendor lock-in** - own your entire codebase

**When to Use Editor:**
- 🎨 **Visual scene composition** - drag-and-drop interface
- 🎯 **Rapid prototyping** - quick iterations
- 👥 **Non-technical team members** - designers, artists
- 🔧 **Asset pipeline** - automatic optimization and compression

Both approaches can be used together - develop locally and optionally import to Editor for final polish.