# Spatial Gallery - Standalone Demo

This is a **standalone implementation** of the Spatial Gallery that runs without requiring the PlayCanvas Editor or an account. It demonstrates how to build WebXR applications using only the open-source PlayCanvas Engine.

## 🚀 Quick Start

### Option 1: Simple CDN Version (Recommended for Testing)

1. **Serve the files** (HTTPS required for WebXR):
   ```bash
   # Using Python
   python -m http.server 8000 --bind 127.0.0.1

   # Using Node.js serve
   npx serve . --ssl-cert ./cert.pem --ssl-key ./key.pem

   # Using any other HTTPS server
   ```

2. **Open in browser**: `https://localhost:8000`

3. **Test features**:
   - Click "Place Art" to add objects
   - Try "Start AR" on mobile devices
   - Use keyboard shortcuts: A (AR), V (VR), P (Place), C (Clear)

### Option 2: Development Build

1. **Install dependencies**:
   ```bash
   npm install vite --save-dev
   ```

2. **Start development server**:
   ```bash
   npx vite --host 0.0.0.0 --https
   ```

3. **Access from mobile**: `https://your-ip:5173`

## 📱 Device Testing

### Desktop Testing
- **Works**: Basic 3D scene, object placement, keyboard controls
- **Limited**: No AR/VR capabilities (use WebXR Emulator for testing)

### Mobile AR Testing
- **iOS**: Safari 15.4+ with ARKit support
- **Android**: Chrome with ARCore support
- **Requires**: HTTPS connection and camera permissions

### VR Headset Testing
- **Meta Quest**: Built-in browser with WebXR
- **Other headsets**: Check WebXR compatibility

## 🎮 Controls

### Desktop
- **Mouse**: Click to place objects (in future versions)
- **Keyboard**:
  - `A` - Start AR (if available)
  - `V` - Start VR (if available)
  - `P` - Place random art object
  - `C` - Clear all placed objects

### Mobile/AR
- **Touch**: Tap screen to place objects (in AR mode)
- **UI Buttons**: Use on-screen controls

### VR
- **Controllers**: Point and click to place objects
- **Hand Tracking**: Natural gestures (if supported)

## 🏗️ Architecture

### Main Components

**`main.js`** - Application entry point and scene setup
- Initializes PlayCanvas application
- Sets up cameras, lighting, and basic scene
- Handles UI interactions and XR session management

**`modules/SpatialGalleryManager.js`** - Core gallery logic
- Manages art objects and spatial anchors
- Handles XR events and state transitions
- Coordinates between all subsystems

**`modules/QRCodeTracker.js`** - QR code detection (WebXR Image Tracking)
- Detects and tracks QR codes for spatial anchoring
- Manages spatial coordinate systems
- Handles tracking loss and recovery

**`modules/ArtObjectManager.js`** - Art asset management
- Loads and manages Gaussian Splat assets
- Object pooling for performance
- Animation and interaction systems

### Key Differences from Editor Version

**Editor Version**:
- Uses PlayCanvas Script Components
- Scene setup via visual editor
- Asset management through web interface
- Automatic script attachment and configuration

**Standalone Version**:
- Uses ES6 modules and classes
- Programmatic scene setup
- Manual asset loading and management
- Direct PlayCanvas Engine API usage

## 🔧 Customization

### Adding New Art Assets

1. **Place asset files** in `/assets/` directory
2. **Load in ArtObjectManager**:
   ```javascript
   await artManager.loadArtAsset('my-art', '/assets/my-splat.ply', 'ply');
   ```
3. **Create objects**:
   ```javascript
   artManager.createArtObject('my-art', new pc.Vec3(0, 1, 0));
   ```

### Adding QR Code Markers

1. **Generate QR codes** with unique identifiers
2. **Add to tracker**:
   ```javascript
   qrTracker.addQRCode('marker-01', '/assets/qr-codes/marker-01.png', 0.15);
   ```
3. **Handle detection**:
   ```javascript
   app.on('qr:detected', (qrData) => {
       console.log('QR detected:', qrData.id);
   });
   ```

### Extending Functionality

The modular architecture makes it easy to add features:

```javascript
// Example: Add custom gesture
app.on('gesture:pinch', function(data) {
    // Scale art object
    const scale = data.scale;
    currentArtObject.setLocalScale(scale, scale, scale);
});

// Example: Add voice commands
app.on('voice:command', function(command) {
    switch(command) {
        case 'place art':
            spatialGallery.placeRandomArt();
            break;
        case 'clear all':
            spatialGallery.clearAllArt();
            break;
    }
});
```

## 🔬 Debugging

### Enable Debug Mode
```javascript
// In main.js
const galleryManager = new SpatialGalleryManager(app, camera);
galleryManager.debugMode = true;
```

### Browser Developer Tools
- **Console**: Check for WebXR support and errors
- **WebXR Tab**: Use WebXR Emulator extension
- **Performance**: Monitor FPS and memory usage

### Common Issues

**WebXR not working:**
- Ensure HTTPS connection
- Check browser WebXR support
- Verify device AR/VR capabilities

**Assets not loading:**
- Check CORS policy for asset URLs
- Verify file paths and formats
- Monitor network requests in dev tools

**Performance issues:**
- Reduce number of active art objects
- Lower quality settings for mobile
- Use object pooling (already implemented)

## 📚 Learning Resources

### PlayCanvas Engine
- [Official Standalone Guide](https://developer.playcanvas.com/user-manual/engine/standalone/)
- [WebXR Documentation](https://developer.playcanvas.com/user-manual/xr/)
- [API Reference](https://api.playcanvas.com/)

### WebXR Development
- [WebXR Device API](https://immersive-web.github.io/webxr/)
- [WebXR Samples](https://immersive-web.github.io/webxr-samples/)
- [WebXR Emulator](https://github.com/MozillaReality/WebXR-emulator-extension)

### Gaussian Splatting
- [3D Gaussian Splatting Research](https://repo-sam.inria.fr/fungraph/3d-gaussian-splatting/)
- [SuperSplat Editor](https://supersplat.ai/)
- [PlayCanvas Gaussian Splatting Guide](../documentation/PlayCanvas_Gaussian_Splatting_Guide.md)

## 🤝 Contributing

This standalone demo serves as a foundation for building more complex spatial galleries. Contributions welcome:

1. **Performance optimizations**
2. **Additional asset format support**
3. **Enhanced gesture recognition**
4. **Better mobile UI/UX**
5. **Advanced spatial anchoring**

## ⚡ Performance Tips

1. **Use object pooling** (already implemented)
2. **Limit simultaneous art objects** (configurable in manager)
3. **Optimize asset sizes** (compress splat files)
4. **Test on target devices** regularly
5. **Use WebXR Emulator** for development

## 🔗 Integration with Editor

This standalone version can be used alongside the PlayCanvas Editor:

1. **Develop locally** using this setup
2. **Import assets** to Editor when ready
3. **Publish** through Editor for optimized delivery
4. **Maintain both** workflows as needed

The modular design ensures code can be easily adapted between standalone and editor environments.